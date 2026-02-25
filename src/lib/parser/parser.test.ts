import { describe, it, expect } from 'vitest';
import { extractNetworks, detectOverlaps, analyzeNetworks, EXAMPLE_CONFIG } from './index';

describe('extractNetworks', () => {
	it('extracts CIDR notation', () => {
		const networks = extractNetworks('interface eth0\n  ip 192.168.1.0/24');
		expect(networks.length).toBe(1);
		expect(networks[0].cidr).toBe('192.168.1.0/24');
	});

	it('extracts "mask" keyword format', () => {
		const networks = extractNetworks('ip address 10.0.0.1 mask 255.255.255.0');
		expect(networks.length).toBe(1);
		expect(networks[0].prefix).toBe(24);
	});

	it('extracts multiple networks', () => {
		const text = `
			network 192.168.10.0/24
			network 10.0.20.0/24
			network 172.16.30.0/25
		`;
		const networks = extractNetworks(text);
		expect(networks.length).toBe(3);
	});

	it('deduplicates networks', () => {
		const text = `
			192.168.1.0/24
			192.168.1.0/24
			192.168.1.0/24
		`;
		const networks = extractNetworks(text);
		expect(networks.length).toBe(1);
	});

	it('handles host routes (/32)', () => {
		const networks = extractNetworks('10.0.0.5/32');
		expect(networks.length).toBe(1);
		expect(networks[0].prefix).toBe(32);
		expect(networks[0].tags).toContain('Host');
	});

	it('tags private networks correctly', () => {
		const networks = extractNetworks('10.0.0.0/8 192.168.1.0/24 8.8.8.0/24');
		const private10 = networks.find((n) => n.cidr === '10.0.0.0/8');
		const private192 = networks.find((n) => n.cidr === '192.168.1.0/24');
		const public8 = networks.find((n) => n.cidr === '8.8.8.0/24');

		expect(private10?.addressType).toBe('RFC1918');
		expect(private192?.addressType).toBe('RFC1918');
		expect(public8?.addressType).toBe('Public');
	});

	it('tags CGNAT correctly', () => {
		const networks = extractNetworks('100.64.0.0/10');
		expect(networks[0].addressType).toBe('CGNAT');
	});

	it('parses the example config', () => {
		const networks = extractNetworks(EXAMPLE_CONFIG);
		expect(networks.length).toBeGreaterThanOrEqual(5);
	});

	it('skips invalid entries', () => {
		const networks = extractNetworks('300.0.0.0/24 192.168.1.0/33');
		// 300.x is invalid IP; /33 is invalid prefix
		expect(networks.length).toBe(0);
	});
});

describe('detectOverlaps', () => {
	it('detects overlapping subnets', () => {
		const networks = extractNetworks('10.0.0.0/24 10.0.0.128/25');
		const overlaps = detectOverlaps(networks);
		expect(overlaps.length).toBe(1);
	});

	it('does not flag non-overlapping subnets', () => {
		const networks = extractNetworks('10.0.0.0/25 10.0.0.128/25');
		const overlaps = detectOverlaps(networks);
		expect(overlaps.length).toBe(0);
	});

	it('detects supernet overlap', () => {
		const networks = extractNetworks('10.0.0.0/16 10.0.1.0/24');
		const overlaps = detectOverlaps(networks);
		expect(overlaps.length).toBe(1);
	});
});

describe('analyzeNetworks', () => {
	it('produces correct summary counts', () => {
		const networks = extractNetworks('10.0.0.0/24 192.168.1.0/24 8.8.8.8/32');
		const result = analyzeNetworks(networks);
		expect(result.summary.total).toBe(3);
		expect(result.summary.private).toBe(2);
		expect(result.summary.public).toBe(1);
		expect(result.summary.hosts).toBe(1);
		expect(result.summary.subnets).toBe(2);
	});
});
