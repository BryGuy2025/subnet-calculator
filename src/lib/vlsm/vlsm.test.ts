import { describe, it, expect } from 'vitest';
import { prefixForHosts, generateVlsmPlan, vlsmPlanToCsv, findSmallestRfc1918Block } from './index';

describe('prefixForHosts', () => {
	it('returns /32 for 1 host', () => {
		expect(prefixForHosts(1)).toBe(32);
	});

	it('returns /31 for 2 hosts', () => {
		expect(prefixForHosts(2)).toBe(31);
	});

	it('returns /24 for up to 254 hosts', () => {
		expect(prefixForHosts(254)).toBe(24);
	});

	it('returns /25 for up to 126 hosts', () => {
		expect(prefixForHosts(100)).toBe(25);
	});

	it('returns /28 for 10 hosts', () => {
		// 10 hosts + 2 = 12 addresses, need 16 = 2^4, so /28
		expect(prefixForHosts(10)).toBe(28);
	});

	it('returns /26 for 60 hosts', () => {
		// 60 + 2 = 62, need 64 = 2^6, so /26
		expect(prefixForHosts(60)).toBe(26);
	});

	it('returns /27 for 30 hosts', () => {
		// 30 + 2 = 32 = 2^5, so /27
		expect(prefixForHosts(30)).toBe(27);
	});
});

describe('generateVlsmPlan', () => {
	it('allocates multiple subnets from /24', () => {
		const plan = generateVlsmPlan('192.168.1.0/24', [
			{ id: '1', label: 'Subnet A', hostsNeeded: 60 },
			{ id: '2', label: 'Subnet B', hostsNeeded: 30 },
			{ id: '3', label: 'Subnet C', hostsNeeded: 10 }
		]);

		expect(plan.allocations).toHaveLength(3);
		// Sorted by size: 60 first, then 30, then 10
		expect(plan.allocations[0].label).toBe('Subnet A');
		expect(plan.allocations[0].prefix).toBe(26);
		expect(plan.allocations[0].usableHosts).toBe(62);

		expect(plan.allocations[1].label).toBe('Subnet B');
		expect(plan.allocations[1].prefix).toBe(27);
		expect(plan.allocations[1].usableHosts).toBe(30);

		expect(plan.allocations[2].label).toBe('Subnet C');
		expect(plan.allocations[2].prefix).toBe(28);
		expect(plan.allocations[2].usableHosts).toBe(14);

		// Total allocated: 64 + 32 + 16 = 112 out of 256
		expect(plan.allocatedAddresses).toBe(112);
		expect(plan.remainingAddresses).toBe(144);
		expect(plan.leftoverRanges.length).toBeGreaterThan(0);
	});

	it('throws when parent is too small', () => {
		expect(() =>
			generateVlsmPlan('192.168.1.0/28', [
				{ id: '1', label: 'A', hostsNeeded: 100 }
			])
		).toThrow();
	});

	it('handles single allocation', () => {
		const plan = generateVlsmPlan('10.0.0.0/24', [
			{ id: '1', label: 'Only', hostsNeeded: 200 }
		]);
		expect(plan.allocations).toHaveLength(1);
		expect(plan.allocations[0].prefix).toBe(24);
	});

	it('generates valid CSV', () => {
		const plan = generateVlsmPlan('10.0.0.0/24', [
			{ id: '1', label: 'A', hostsNeeded: 50 },
			{ id: '2', label: 'B', hostsNeeded: 20 }
		]);
		const csv = vlsmPlanToCsv(plan);
		const lines = csv.split('\n');
		expect(lines[0]).toContain('Label');
		expect(lines.length).toBe(3); // header + 2 rows
	});
});

describe('findSmallestRfc1918Block', () => {
	it('suggests blocks for small requirements', () => {
		const options = findSmallestRfc1918Block(100);
		expect(options.length).toBeGreaterThan(0);
		expect(options.some((o) => o.startsWith('192.168'))).toBe(true);
	});

	it('suggests 10.x for large requirements', () => {
		const options = findSmallestRfc1918Block(100000);
		expect(options.some((o) => o.startsWith('10.'))).toBe(true);
	});
});
