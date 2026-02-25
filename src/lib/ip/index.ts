// IPv4 Math Library - Core subnet calculation engine

export interface SubnetResult {
	input: string;
	networkAddress: string;
	broadcastAddress: string;
	firstHost: string;
	lastHost: string;
	usableHosts: number;
	totalAddresses: number;
	subnetMask: string;
	wildcardMask: string;
	prefix: number;
	binaryIp: string;
	binaryMask: string;
	hexIp: string;
	hexMask: string;
	ipClass: string;
	isPrivate: boolean;
	cidr: string;
	// Advanced fields
	gateway?: string;
	reservedRange?: string;
	dhcpScope?: string;
	notes?: string;
}

/** Convert dotted-quad IP string to uint32 */
export function ipToUint32(ip: string): number {
	const parts = ip.split('.').map(Number);
	if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
		throw new Error(`Invalid IP address: ${ip}`);
	}
	return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

/** Convert uint32 to dotted-quad IP string */
export function uint32ToIp(n: number): string {
	return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff].join('.');
}

/** Convert prefix length to uint32 mask */
export function prefixToMask(prefix: number): number {
	if (prefix < 0 || prefix > 32) throw new Error(`Invalid prefix: /${prefix}`);
	if (prefix === 0) return 0;
	return (~0 << (32 - prefix)) >>> 0;
}

/** Convert uint32 mask to prefix length */
export function maskToPrefix(mask: number): number {
	// Validate it's a contiguous mask
	const inverted = ~mask >>> 0;
	if ((inverted & (inverted + 1)) !== 0) {
		throw new Error(`Invalid subnet mask: ${uint32ToIp(mask)}`);
	}
	let prefix = 0;
	let m = mask;
	while (m) {
		prefix += m & 1;
		m >>>= 1;
	}
	return prefix;
}

/** Convert dotted-quad mask to prefix length */
export function dottedMaskToPrefix(mask: string): number {
	return maskToPrefix(ipToUint32(mask));
}

/** Convert uint32 to binary string (32 bits with dots) */
export function uint32ToBinary(n: number): string {
	const bin = n.toString(2).padStart(32, '0');
	return `${bin.slice(0, 8)}.${bin.slice(8, 16)}.${bin.slice(16, 24)}.${bin.slice(24, 32)}`;
}

/** Convert uint32 to hex string */
export function uint32ToHex(n: number): string {
	return '0x' + n.toString(16).padStart(8, '0').toUpperCase();
}

/** Determine IP class */
export function getIpClass(ip: number): string {
	const firstOctet = (ip >>> 24) & 0xff;
	if (firstOctet < 128) return 'A';
	if (firstOctet < 192) return 'B';
	if (firstOctet < 224) return 'C';
	if (firstOctet < 240) return 'D';
	return 'E';
}

/** Check if IP is in RFC1918 private range */
export function isPrivateIp(ip: number): boolean {
	const first = (ip >>> 24) & 0xff;
	const second = (ip >>> 16) & 0xff;
	// 10.0.0.0/8
	if (first === 10) return true;
	// 172.16.0.0/12
	if (first === 172 && second >= 16 && second <= 31) return true;
	// 192.168.0.0/16
	if (first === 192 && second === 168) return true;
	return false;
}

/** Check if IP is CGNAT (100.64.0.0/10) */
export function isCgnatIp(ip: number): boolean {
	return (ip & 0xffc00000) >>> 0 === 0x64400000;
}

/** Check if IP is link-local (169.254.0.0/16) */
export function isLinkLocal(ip: number): boolean {
	return (ip & 0xffff0000) >>> 0 === 0xa9fe0000;
}

/** Check if IP is public */
export function isPublicIp(ip: number): boolean {
	return !isPrivateIp(ip) && !isCgnatIp(ip) && !isLinkLocal(ip);
}

/** Get address type tag */
export function getAddressType(ip: number): string {
	if (isPrivateIp(ip)) return 'RFC1918';
	if (isCgnatIp(ip)) return 'CGNAT';
	if (isLinkLocal(ip)) return 'Link-Local';
	return 'Public';
}

export interface ParsedInput {
	ip: number;
	prefix: number;
}

/** Parse various input formats into IP + prefix */
export function parseSubnetInput(input: string): ParsedInput {
	const trimmed = input.trim();
	if (!trimmed) throw new Error('Input is empty');

	// Format: x.x.x.x/yy
	const cidrMatch = trimmed.match(/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\/(\d{1,2})$/);
	if (cidrMatch) {
		const ip = ipToUint32(cidrMatch[1]);
		const prefix = parseInt(cidrMatch[2], 10);
		if (prefix < 0 || prefix > 32) throw new Error(`Invalid prefix length: /${prefix}`);
		return { ip, prefix };
	}

	// Format: x.x.x.x mask y.y.y.y
	const maskWordMatch = trimmed.match(
		/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s+mask\s+(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i
	);
	if (maskWordMatch) {
		const ip = ipToUint32(maskWordMatch[1]);
		const prefix = dottedMaskToPrefix(maskWordMatch[2]);
		return { ip, prefix };
	}

	// Format: x.x.x.x y.y.y.y (two IPs separated by space, second is mask)
	const spaceMaskMatch = trimmed.match(
		/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s+(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/
	);
	if (spaceMaskMatch) {
		const ip = ipToUint32(spaceMaskMatch[1]);
		const prefix = dottedMaskToPrefix(spaceMaskMatch[2]);
		return { ip, prefix };
	}

	throw new Error(
		'Invalid format. Use: "192.168.1.0/24", "192.168.1.0 255.255.255.0", or "192.168.1.0 mask 255.255.255.0"'
	);
}

/** Calculate all subnet details from IP and prefix */
export function calculateSubnet(ip: number, prefix: number): SubnetResult {
	const mask = prefixToMask(prefix);
	const network = (ip & mask) >>> 0;
	const wildcard = (~mask) >>> 0;
	const broadcast = (network | wildcard) >>> 0;
	const totalAddresses = Math.pow(2, 32 - prefix);

	let firstHost: number;
	let lastHost: number;
	let usableHosts: number;

	if (prefix === 32) {
		firstHost = network;
		lastHost = network;
		usableHosts = 1;
	} else if (prefix === 31) {
		// RFC 3021 point-to-point
		firstHost = network;
		lastHost = broadcast;
		usableHosts = 2;
	} else {
		firstHost = network + 1;
		lastHost = broadcast - 1;
		usableHosts = totalAddresses - 2;
	}

	return {
		input: `${uint32ToIp(ip)}/${prefix}`,
		networkAddress: uint32ToIp(network),
		broadcastAddress: uint32ToIp(broadcast),
		firstHost: uint32ToIp(firstHost),
		lastHost: uint32ToIp(lastHost),
		usableHosts,
		totalAddresses,
		subnetMask: uint32ToIp(mask),
		wildcardMask: uint32ToIp(wildcard),
		prefix,
		binaryIp: uint32ToBinary(ip),
		binaryMask: uint32ToBinary(mask),
		hexIp: uint32ToHex(ip),
		hexMask: uint32ToHex(mask),
		ipClass: getIpClass(ip),
		isPrivate: isPrivateIp(ip),
		cidr: `${uint32ToIp(network)}/${prefix}`
	};
}

/** Format subnet result as copyable text */
export function formatSubnetResultText(result: SubnetResult): string {
	const lines = [
		`Subnet Calculator Results`,
		`========================`,
		`Input:             ${result.input}`,
		``,
		`Network Address:   ${result.networkAddress}`,
		`Broadcast Address: ${result.broadcastAddress}`,
		`First Host:        ${result.firstHost}`,
		`Last Host:         ${result.lastHost}`,
		`Usable Hosts:      ${result.usableHosts.toLocaleString()}`,
		`Total Addresses:   ${result.totalAddresses.toLocaleString()}`,
		``,
		`Subnet Mask:       ${result.subnetMask}`,
		`Wildcard Mask:     ${result.wildcardMask}`,
		`CIDR Notation:     ${result.cidr}`,
		``,
		`Binary IP:         ${result.binaryIp}`,
		`Binary Mask:       ${result.binaryMask}`,
		`Hex IP:            ${result.hexIp}`,
		`Hex Mask:          ${result.hexMask}`,
		``,
		`IP Class:          ${result.ipClass}`,
		`Private:           ${result.isPrivate ? 'Yes (RFC1918)' : 'No (Public)'}`
	];
	return lines.join('\n');
}

/** Get CIDR range as [start, end] uint32 values */
export function cidrToRange(network: number, prefix: number): [number, number] {
	const mask = prefixToMask(prefix);
	const start = (network & mask) >>> 0;
	const end = (start | (~mask >>> 0)) >>> 0;
	return [start, end];
}

/** Check if two CIDR ranges overlap */
export function rangesOverlap(a: [number, number], b: [number, number]): boolean {
	return a[0] <= b[1] && b[0] <= a[1];
}
