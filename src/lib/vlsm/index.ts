// VLSM Allocation Library

import { uint32ToIp, prefixToMask, ipToUint32, cidrToRange } from '$lib/ip';

export interface VlsmRequirement {
	id: string;
	label: string;
	hostsNeeded: number;
}

export interface VlsmAllocation {
	id: string;
	label: string;
	hostsNeeded: number;
	prefix: number;
	networkAddress: string;
	firstHost: string;
	lastHost: string;
	broadcastAddress: string;
	usableHosts: number;
	networkUint32: number;
}

export interface VlsmPlan {
	parentBlock: string;
	parentPrefix: number;
	allocations: VlsmAllocation[];
	leftoverRanges: { start: string; end: string; cidr: string; size: number }[];
	totalAddresses: number;
	allocatedAddresses: number;
	remainingAddresses: number;
}

/** Calculate the smallest prefix that fits N hosts */
export function prefixForHosts(hosts: number): number {
	if (hosts <= 0) return 32;
	if (hosts === 1) return 32;
	if (hosts === 2) return 31;
	// Need hosts + 2 addresses (network + broadcast)
	const needed = hosts + 2;
	const bits = Math.ceil(Math.log2(needed));
	return 32 - bits;
}

/** Find the smallest RFC1918 block that fits all requirements */
export function findSmallestRfc1918Block(totalHosts: number): string[] {
	const options: string[] = [];
	// Calculate total addresses needed
	// We need to account for network/broadcast overhead per subnet
	// But for parent block, just need total capacity
	const bitsNeeded = Math.ceil(Math.log2(totalHosts + 2));
	const prefix = Math.max(8, 32 - bitsNeeded);

	// Offer choices from each RFC1918 range
	if (prefix >= 8) options.push(`10.0.0.0/${prefix}`);
	if (prefix >= 12) options.push(`172.16.0.0/${prefix}`);
	if (prefix >= 16) options.push(`192.168.0.0/${prefix}`);

	// If nothing fits well, offer the largest blocks
	if (options.length === 0) {
		options.push('10.0.0.0/8');
	}

	return options;
}

/** Generate VLSM allocation plan */
export function generateVlsmPlan(
	parentCidr: string,
	requirements: VlsmRequirement[]
): VlsmPlan {
	// Parse parent block
	const parts = parentCidr.split('/');
	const parentIp = ipToUint32(parts[0]);
	const parentPrefix = parseInt(parts[1], 10);
	const parentMask = prefixToMask(parentPrefix);
	const parentNetwork = (parentIp & parentMask) >>> 0;
	const parentBroadcast = (parentNetwork | (~parentMask >>> 0)) >>> 0;
	const totalAddresses = Math.pow(2, 32 - parentPrefix);

	// Sort requirements largest to smallest
	const sorted = [...requirements].sort((a, b) => b.hostsNeeded - a.hostsNeeded);

	const allocations: VlsmAllocation[] = [];
	let currentAddress = parentNetwork;
	let allocatedAddresses = 0;

	for (const req of sorted) {
		const prefix = prefixForHosts(req.hostsNeeded);
		const blockSize = Math.pow(2, 32 - prefix);

		// Align to block boundary
		const alignedAddress = (Math.ceil(currentAddress / blockSize) * blockSize) >>> 0;

		// Check if this allocation fits within parent
		if (alignedAddress + blockSize - 1 > parentBroadcast) {
			throw new Error(
				`Cannot fit ${req.hostsNeeded} hosts (/${prefix}) in remaining space of ${parentCidr}`
			);
		}

		const mask = prefixToMask(prefix);
		const networkAddr = alignedAddress;
		const broadcastAddr = (networkAddr | (~mask >>> 0)) >>> 0;

		let firstHost: number, lastHost: number, usableHosts: number;
		if (prefix === 32) {
			firstHost = networkAddr;
			lastHost = networkAddr;
			usableHosts = 1;
		} else if (prefix === 31) {
			firstHost = networkAddr;
			lastHost = broadcastAddr;
			usableHosts = 2;
		} else {
			firstHost = networkAddr + 1;
			lastHost = broadcastAddr - 1;
			usableHosts = blockSize - 2;
		}

		allocations.push({
			id: req.id,
			label: req.label,
			hostsNeeded: req.hostsNeeded,
			prefix,
			networkAddress: uint32ToIp(networkAddr),
			firstHost: uint32ToIp(firstHost),
			lastHost: uint32ToIp(lastHost),
			broadcastAddress: uint32ToIp(broadcastAddr),
			usableHosts,
			networkUint32: networkAddr
		});

		currentAddress = broadcastAddr + 1;
		allocatedAddresses += blockSize;
	}

	// Compute leftover ranges
	const leftoverRanges: VlsmPlan['leftoverRanges'] = [];
	if (currentAddress <= parentBroadcast) {
		// Find the largest CIDR blocks that fit in the remaining space
		let addr = currentAddress;
		while (addr <= parentBroadcast) {
			// Find largest power of 2 block starting at addr that fits
			let maxBits = 0;
			for (let bits = 0; bits <= 32; bits++) {
				const blockSize = Math.pow(2, bits);
				// Must be aligned to blockSize
				if (addr % blockSize !== 0) break;
				// Must not exceed parent
				if (addr + blockSize - 1 > parentBroadcast) break;
				maxBits = bits;
			}
			const blockSize = Math.pow(2, maxBits);
			const endAddr = addr + blockSize - 1;
			leftoverRanges.push({
				start: uint32ToIp(addr),
				end: uint32ToIp(endAddr),
				cidr: `${uint32ToIp(addr)}/${32 - maxBits}`,
				size: blockSize
			});
			addr = endAddr + 1;
			if (addr === 0) break; // Wrapped around
		}
	}

	return {
		parentBlock: `${uint32ToIp(parentNetwork)}/${parentPrefix}`,
		parentPrefix,
		allocations,
		leftoverRanges,
		totalAddresses,
		allocatedAddresses,
		remainingAddresses: totalAddresses - allocatedAddresses
	};
}

/** Export VLSM plan to CSV format */
export function vlsmPlanToCsv(plan: VlsmPlan): string {
	const headers = [
		'Label',
		'Hosts Needed',
		'Network',
		'Prefix',
		'First Host',
		'Last Host',
		'Broadcast',
		'Usable Hosts'
	];
	const rows = plan.allocations.map((a) => [
		a.label,
		a.hostsNeeded,
		a.networkAddress,
		`/${a.prefix}`,
		a.firstHost,
		a.lastHost,
		a.broadcastAddress,
		a.usableHosts
	]);

	return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
