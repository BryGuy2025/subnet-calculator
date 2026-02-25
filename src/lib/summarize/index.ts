// Summarization & ACL/Policy Generator

import { ipToUint32, uint32ToIp, prefixToMask, cidrToRange } from '$lib/ip';

export interface SummaryResult {
	mode: 'tight' | 'balanced' | 'broad';
	label: string;
	cidrs: string[];
	extraCoverage: { start: string; end: string; size: number }[];
	totalOriginalAddresses: number;
	totalSummaryAddresses: number;
	wastePercentage: number;
}

interface CidrRange {
	start: number;
	end: number;
	prefix: number;
	network: string;
}

/** Parse CIDR string to range */
function parseCidr(cidr: string): CidrRange {
	const [ipStr, prefixStr] = cidr.split('/');
	const prefix = parseInt(prefixStr, 10);
	const ip = ipToUint32(ipStr);
	const mask = prefixToMask(prefix);
	const network = (ip & mask) >>> 0;
	const broadcast = (network | (~mask >>> 0)) >>> 0;
	return { start: network, end: broadcast, prefix, network: uint32ToIp(network) };
}

/** Merge adjacent/overlapping ranges */
function mergeRanges(ranges: { start: number; end: number }[]): { start: number; end: number }[] {
	if (ranges.length === 0) return [];
	const sorted = [...ranges].sort((a, b) => a.start - b.start || a.end - b.end);
	const merged: { start: number; end: number }[] = [sorted[0]];

	for (let i = 1; i < sorted.length; i++) {
		const last = merged[merged.length - 1];
		if (sorted[i].start <= last.end + 1) {
			last.end = Math.max(last.end, sorted[i].end);
		} else {
			merged.push({ ...sorted[i] });
		}
	}
	return merged;
}

/** Find the largest CIDR block that starts at `start` and doesn't exceed `end` */
function largestCidrInRange(start: number, end: number): { cidr: string; blockEnd: number } {
	const size = end - start + 1;
	// Find largest power of 2 that:
	// 1. Is <= size
	// 2. start is aligned to it
	let bestBits = 0;
	for (let bits = 0; bits <= 32; bits++) {
		const blockSize = Math.pow(2, bits);
		if (blockSize > size) break;
		if (start % blockSize !== 0) break;
		bestBits = bits;
	}
	const blockSize = Math.pow(2, bestBits);
	return {
		cidr: `${uint32ToIp(start)}/${32 - bestBits}`,
		blockEnd: start + blockSize - 1
	};
}

/** Convert a contiguous range to minimal CIDR blocks */
function rangeToCidrs(start: number, end: number): string[] {
	const cidrs: string[] = [];
	let current = start;
	while (current <= end) {
		const { cidr, blockEnd } = largestCidrInRange(current, end);
		cidrs.push(cidr);
		current = blockEnd + 1;
		if (current === 0) break; // uint32 wrap
	}
	return cidrs;
}

/** Tight summarization - minimal exact cover */
function tightSummary(ranges: CidrRange[]): SummaryResult {
	// Merge overlapping, then convert each merged range to minimal CIDRs
	const merged = mergeRanges(ranges);
	const cidrs: string[] = [];
	for (const range of merged) {
		cidrs.push(...rangeToCidrs(range.start, range.end));
	}

	const totalOriginal = ranges.reduce((sum, r) => sum + (r.end - r.start + 1), 0);
	const totalSummary = cidrs.reduce((sum, c) => {
		const p = parseCidr(c);
		return sum + (p.end - p.start + 1);
	}, 0);

	return {
		mode: 'tight',
		label: 'Tight (Exact Cover)',
		cidrs,
		extraCoverage: computeExtraCoverage(ranges, cidrs),
		totalOriginalAddresses: totalOriginal,
		totalSummaryAddresses: totalSummary,
		wastePercentage: totalSummary > 0 ? ((totalSummary - totalOriginal) / totalSummary) * 100 : 0
	};
}

/** Balanced summarization - fewer CIDRs with limited waste */
function balancedSummary(ranges: CidrRange[]): SummaryResult {
	const merged = mergeRanges(ranges);

	// Try to combine adjacent merged ranges into larger blocks
	const cidrs: string[] = [];
	let i = 0;
	while (i < merged.length) {
		// Try combining with next range
		if (i + 1 < merged.length) {
			const combinedStart = merged[i].start;
			const combinedEnd = merged[i + 1].end;
			const combinedSize = combinedEnd - combinedStart + 1;
			const originalSize =
				merged[i].end - merged[i].start + 1 + (merged[i + 1].end - merged[i + 1].start + 1);

			// If waste is < 50%, combine them
			const wasteRatio = (combinedSize - originalSize) / combinedSize;
			if (wasteRatio < 0.5) {
				cidrs.push(...rangeToCidrs(combinedStart, combinedEnd));
				i += 2;
				continue;
			}
		}
		cidrs.push(...rangeToCidrs(merged[i].start, merged[i].end));
		i++;
	}

	const totalOriginal = ranges.reduce((sum, r) => sum + (r.end - r.start + 1), 0);
	const totalSummary = cidrs.reduce((sum, c) => {
		const p = parseCidr(c);
		return sum + (p.end - p.start + 1);
	}, 0);

	return {
		mode: 'balanced',
		label: 'Balanced (Fewer CIDRs)',
		cidrs,
		extraCoverage: computeExtraCoverage(ranges, cidrs),
		totalOriginalAddresses: totalOriginal,
		totalSummaryAddresses: totalSummary,
		wastePercentage: totalSummary > 0 ? ((totalSummary - totalOriginal) / totalSummary) * 100 : 0
	};
}

/** Broad summarization - single supernet if possible */
function broadSummary(ranges: CidrRange[]): SummaryResult {
	if (ranges.length === 0)
		return {
			mode: 'broad',
			label: 'Broad (Single Supernet)',
			cidrs: [],
			extraCoverage: [],
			totalOriginalAddresses: 0,
			totalSummaryAddresses: 0,
			wastePercentage: 0
		};

	const minStart = Math.min(...ranges.map((r) => r.start));
	const maxEnd = Math.max(...ranges.map((r) => r.end));

	// Find smallest single CIDR that covers the entire range
	const totalSize = maxEnd - minStart + 1;
	let bits = Math.ceil(Math.log2(totalSize));
	// Ensure alignment
	while (bits < 32) {
		const blockSize = Math.pow(2, bits);
		const alignedStart = Math.floor(minStart / blockSize) * blockSize;
		const alignedEnd = alignedStart + blockSize - 1;
		if (alignedStart <= minStart && alignedEnd >= maxEnd) {
			const cidr = `${uint32ToIp(alignedStart >>> 0)}/${32 - bits}`;
			const totalOriginal = ranges.reduce((sum, r) => sum + (r.end - r.start + 1), 0);
			return {
				mode: 'broad',
				label: 'Broad (Single Supernet)',
				cidrs: [cidr],
				extraCoverage: computeExtraCoverage(ranges, [cidr]),
				totalOriginalAddresses: totalOriginal,
				totalSummaryAddresses: blockSize,
				wastePercentage: ((blockSize - totalOriginal) / blockSize) * 100
			};
		}
		bits++;
	}

	// Fallback: just return tight summary
	return { ...tightSummary(ranges), mode: 'broad', label: 'Broad (Single Supernet)' };
}

/** Compute extra coverage ranges (addresses in summary but not in original) */
function computeExtraCoverage(
	originalRanges: CidrRange[],
	summaryCidrs: string[]
): { start: string; end: string; size: number }[] {
	// Build sorted list of original ranges
	const origMerged = mergeRanges(originalRanges);
	// Build sorted list of summary ranges
	const summaryRanges = summaryCidrs.map((c) => {
		const p = parseCidr(c);
		return { start: p.start, end: p.end };
	});
	const summaryMerged = mergeRanges(summaryRanges);

	// Find gaps: addresses in summary but not in original
	const extras: { start: string; end: string; size: number }[] = [];

	for (const sumRange of summaryMerged) {
		let pos = sumRange.start;
		for (const origRange of origMerged) {
			if (origRange.end < pos) continue;
			if (origRange.start > sumRange.end) break;

			if (origRange.start > pos) {
				// Gap before this original range
				const gapEnd = Math.min(origRange.start - 1, sumRange.end);
				extras.push({
					start: uint32ToIp(pos),
					end: uint32ToIp(gapEnd),
					size: gapEnd - pos + 1
				});
			}
			pos = Math.max(pos, origRange.end + 1);
		}
		// Trailing gap
		if (pos <= sumRange.end) {
			extras.push({
				start: uint32ToIp(pos),
				end: uint32ToIp(sumRange.end),
				size: sumRange.end - pos + 1
			});
		}
	}

	return extras;
}

/** Generate all three summary modes */
export function summarizeNetworks(cidrList: string[]): SummaryResult[] {
	const ranges = cidrList.map(parseCidr);
	if (ranges.length === 0) return [];
	return [tightSummary(ranges), balancedSummary(ranges), broadSummary(ranges)];
}

// ==================== ACL/Policy Generators ====================

export interface AclOutput {
	vendor: string;
	label: string;
	content: string;
}

/** Generate Cisco ACL wildcard lines */
export function generateCiscoAcl(cidrs: string[]): string {
	return cidrs
		.map((cidr) => {
			const p = parseCidr(cidr);
			const mask = prefixToMask(p.prefix);
			const wildcard = (~mask) >>> 0;
			return `access-list 101 permit ip ${p.network} ${uint32ToIp(wildcard)} any`;
		})
		.join('\n');
}

/** Generate Cisco prefix-list */
export function generateCiscoPrefixList(cidrs: string[]): string {
	return cidrs.map((cidr) => `ip prefix-list NETS permit ${cidr}`).join('\n');
}

/** Generate JunOS prefix-list */
export function generateJunosPrefixList(cidrs: string[]): string {
	return cidrs.map((cidr) => `set policy-options prefix-list NETS ${cidr}`).join('\n');
}

/** Generate Palo Alto address objects and group */
export function generatePaloAlto(cidrs: string[]): string {
	const objects = cidrs.map((cidr, i) => {
		const name = `NET-${cidr.replace(/[./]/g, '_')}`;
		return `set address ${name} ip-netmask ${cidr}`;
	});

	const names = cidrs.map((cidr) => `NET-${cidr.replace(/[./]/g, '_')}`);
	const group = `set address-group NETS static [ ${names.join(' ')} ]`;

	return [...objects, '', group].join('\n');
}

/** Generate all vendor outputs */
export function generateAllAcl(cidrs: string[]): AclOutput[] {
	return [
		{ vendor: 'cisco-acl', label: 'Cisco ACL', content: generateCiscoAcl(cidrs) },
		{
			vendor: 'cisco-prefix',
			label: 'Cisco Prefix-list',
			content: generateCiscoPrefixList(cidrs)
		},
		{ vendor: 'junos', label: 'JunOS', content: generateJunosPrefixList(cidrs) },
		{ vendor: 'paloalto', label: 'Palo Alto', content: generatePaloAlto(cidrs) }
	];
}
