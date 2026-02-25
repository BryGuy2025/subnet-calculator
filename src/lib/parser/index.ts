// Config Parser - Extract and analyze network information from pasted text

import {
	ipToUint32,
	uint32ToIp,
	prefixToMask,
	dottedMaskToPrefix,
	cidrToRange,
	rangesOverlap,
	getAddressType,
	isPrivateIp,
	isCgnatIp
} from '$lib/ip';

export interface ParsedNetwork {
	cidr: string;
	networkAddress: string;
	prefix: number;
	networkUint32: number;
	broadcastUint32: number;
	addressType: string;
	tags: string[];
	originalText: string;
}

export interface AnalysisResult {
	networks: ParsedNetwork[];
	overlaps: [ParsedNetwork, ParsedNetwork][];
	summary: {
		total: number;
		private: number;
		public: number;
		cgnat: number;
		hosts: number;
		subnets: number;
	};
}

/** Extract all IPv4 CIDR patterns from arbitrary text */
export function extractNetworks(text: string): ParsedNetwork[] {
	const networks: ParsedNetwork[] = [];
	const seen = new Set<string>();

	// Pattern 1: x.x.x.x/yy
	const cidrRegex = /\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\/(\d{1,2})\b/g;
	let match;
	while ((match = cidrRegex.exec(text)) !== null) {
		try {
			const ip = ipToUint32(match[1]);
			const prefix = parseInt(match[2], 10);
			if (prefix > 32) continue;
			const mask = prefixToMask(prefix);
			const network = (ip & mask) >>> 0;
			const cidr = `${uint32ToIp(network)}/${prefix}`;
			if (!seen.has(cidr)) {
				seen.add(cidr);
				const [start, end] = cidrToRange(network, prefix);
				networks.push({
					cidr,
					networkAddress: uint32ToIp(network),
					prefix,
					networkUint32: start,
					broadcastUint32: end,
					addressType: getAddressType(network),
					tags: generateTags(network, prefix),
					originalText: match[0]
				});
			}
		} catch {
			// skip invalid
		}
	}

	// Pattern 2: x.x.x.x mask y.y.y.y
	const maskWordRegex =
		/\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s+mask\s+(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/gi;
	while ((match = maskWordRegex.exec(text)) !== null) {
		try {
			const ip = ipToUint32(match[1]);
			const prefix = dottedMaskToPrefix(match[2]);
			const mask = prefixToMask(prefix);
			const network = (ip & mask) >>> 0;
			const cidr = `${uint32ToIp(network)}/${prefix}`;
			if (!seen.has(cidr)) {
				seen.add(cidr);
				const [start, end] = cidrToRange(network, prefix);
				networks.push({
					cidr,
					networkAddress: uint32ToIp(network),
					prefix,
					networkUint32: start,
					broadcastUint32: end,
					addressType: getAddressType(network),
					tags: generateTags(network, prefix),
					originalText: match[0]
				});
			}
		} catch {
			// skip invalid
		}
	}

	// Pattern 3: "network x.x.x.x y.y.y.y" or "ip address x.x.x.x y.y.y.y" (Cisco-style with wildcard or mask)
	const ipAddrRegex =
		/(?:network|ip\s+address|ip\s+route)\s+(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s+(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/gi;
	while ((match = ipAddrRegex.exec(text)) !== null) {
		try {
			const ip = ipToUint32(match[1]);
			const maskOrWildcard = ipToUint32(match[2]);

			// Detect if it's a wildcard or mask
			let prefix: number;
			try {
				prefix = dottedMaskToPrefix(match[2]);
			} catch {
				// Might be a wildcard mask; convert: mask = ~wildcard
				const asMask = (~maskOrWildcard) >>> 0;
				try {
					prefix = dottedMaskToPrefix(uint32ToIp(asMask));
				} catch {
					continue;
				}
			}

			const mask = prefixToMask(prefix);
			const network = (ip & mask) >>> 0;
			const cidr = `${uint32ToIp(network)}/${prefix}`;
			if (!seen.has(cidr)) {
				seen.add(cidr);
				const [start, end] = cidrToRange(network, prefix);
				networks.push({
					cidr,
					networkAddress: uint32ToIp(network),
					prefix,
					networkUint32: start,
					broadcastUint32: end,
					addressType: getAddressType(network),
					tags: generateTags(network, prefix),
					originalText: match[0]
				});
			}
		} catch {
			// skip invalid
		}
	}

	return networks;
}

/** Generate tags for a network */
function generateTags(network: number, prefix: number): string[] {
	const tags: string[] = [];

	if (prefix === 32) {
		tags.push('Host');
	} else if (prefix === 31) {
		tags.push('Point-to-Point');
	} else if (prefix >= 30) {
		tags.push('Small Subnet');
	}

	if (isPrivateIp(network)) {
		const first = (network >>> 24) & 0xff;
		if (first === 10) tags.push('10.x Private');
		else if (first === 172) tags.push('172.16.x Private');
		else tags.push('192.168.x Private');
	} else if (isCgnatIp(network)) {
		tags.push('CGNAT');
	} else {
		tags.push('Public');
	}

	return tags;
}

/** Detect overlapping networks */
export function detectOverlaps(networks: ParsedNetwork[]): [ParsedNetwork, ParsedNetwork][] {
	const overlaps: [ParsedNetwork, ParsedNetwork][] = [];

	// Sort by start address
	const sorted = [...networks].sort((a, b) => a.networkUint32 - b.networkUint32);

	for (let i = 0; i < sorted.length; i++) {
		for (let j = i + 1; j < sorted.length; j++) {
			const rangeA: [number, number] = [sorted[i].networkUint32, sorted[i].broadcastUint32];
			const rangeB: [number, number] = [sorted[j].networkUint32, sorted[j].broadcastUint32];
			if (rangesOverlap(rangeA, rangeB)) {
				overlaps.push([sorted[i], sorted[j]]);
			}
		}
	}

	return overlaps;
}

/** Full analysis of parsed networks */
export function analyzeNetworks(networks: ParsedNetwork[]): AnalysisResult {
	const overlaps = detectOverlaps(networks);

	let privateCount = 0;
	let publicCount = 0;
	let cgnatCount = 0;
	let hostCount = 0;
	let subnetCount = 0;

	for (const net of networks) {
		if (net.prefix === 32) hostCount++;
		else subnetCount++;

		if (net.addressType === 'RFC1918') privateCount++;
		else if (net.addressType === 'CGNAT') cgnatCount++;
		else publicCount++;
	}

	return {
		networks,
		overlaps,
		summary: {
			total: networks.length,
			private: privateCount,
			public: publicCount,
			cgnat: cgnatCount,
			hosts: hostCount,
			subnets: subnetCount
		}
	};
}

/** Sample config text for "Load Example" */
export const EXAMPLE_CONFIG = `! Sample Router Configuration
hostname R1-CORE
!
interface GigabitEthernet0/0
 description WAN Uplink
 ip address 203.0.113.1 255.255.255.252
!
interface GigabitEthernet0/1
 description VLAN 10 - Users
 ip address 192.168.10.1 255.255.255.0
!
interface GigabitEthernet0/2
 description VLAN 20 - Servers
 ip address 10.0.20.1 255.255.255.0
!
interface GigabitEthernet0/3
 description VLAN 30 - Guest WiFi
 ip address 172.16.30.1 255.255.255.128
!
ip route 0.0.0.0 0.0.0.0 203.0.113.2
ip route 10.0.50.0 255.255.255.0 10.0.20.254
!
access-list 101 permit ip 192.168.10.0 0.0.0.255 any
access-list 101 permit ip 10.0.20.0 0.0.0.255 any
access-list 101 deny ip 100.64.0.0 0.63.255.255 any
!
router ospf 1
 network 192.168.10.0/24 area 0
 network 10.0.20.0/24 area 0
 network 172.16.30.0/25 area 1
!`;

/** Sample subnet list for examples */
export const EXAMPLE_SUBNETS = [
	'192.168.10.0/24',
	'192.168.11.0/24',
	'192.168.12.0/24',
	'192.168.13.0/24',
	'10.0.20.0/24',
	'10.0.21.0/24',
	'172.16.30.0/25'
];
