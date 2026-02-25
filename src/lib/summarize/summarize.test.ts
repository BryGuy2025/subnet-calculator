import { describe, it, expect } from 'vitest';
import {
	summarizeNetworks,
	generateCiscoAcl,
	generateCiscoPrefixList,
	generateJunosPrefixList,
	generatePaloAlto
} from './index';

describe('summarizeNetworks', () => {
	it('returns 3 modes', () => {
		const results = summarizeNetworks(['192.168.1.0/24', '192.168.2.0/24']);
		expect(results).toHaveLength(3);
		expect(results.map((r) => r.mode)).toEqual(['tight', 'balanced', 'broad']);
	});

	it('tight mode: contiguous /24s can merge', () => {
		const results = summarizeNetworks(['192.168.0.0/24', '192.168.1.0/24']);
		const tight = results.find((r) => r.mode === 'tight')!;
		// Two contiguous /24s should merge into /23
		expect(tight.cidrs).toContain('192.168.0.0/23');
	});

	it('tight mode: non-contiguous stay separate', () => {
		const results = summarizeNetworks(['192.168.0.0/24', '192.168.10.0/24']);
		const tight = results.find((r) => r.mode === 'tight')!;
		expect(tight.cidrs.length).toBe(2);
	});

	it('broad mode: single supernet', () => {
		const results = summarizeNetworks([
			'192.168.0.0/24',
			'192.168.1.0/24',
			'192.168.2.0/24',
			'192.168.3.0/24'
		]);
		const broad = results.find((r) => r.mode === 'broad')!;
		expect(broad.cidrs).toContain('192.168.0.0/22');
	});

	it('computes extra coverage for broad mode', () => {
		const results = summarizeNetworks(['192.168.0.0/24', '192.168.3.0/24']);
		const broad = results.find((r) => r.mode === 'broad')!;
		// A /22 covers .0, .1, .2, .3 - but we only have .0 and .3
		expect(broad.wastePercentage).toBeGreaterThan(0);
		expect(broad.extraCoverage.length).toBeGreaterThan(0);
	});

	it('returns empty for empty input', () => {
		const results = summarizeNetworks([]);
		expect(results).toHaveLength(0);
	});
});

describe('ACL generators', () => {
	const cidrs = ['10.0.0.0/24', '192.168.1.0/24'];

	it('generates Cisco ACL', () => {
		const output = generateCiscoAcl(cidrs);
		expect(output).toContain('access-list 101 permit ip 10.0.0.0 0.0.0.255 any');
		expect(output).toContain('access-list 101 permit ip 192.168.1.0 0.0.0.255 any');
	});

	it('generates Cisco prefix-list', () => {
		const output = generateCiscoPrefixList(cidrs);
		expect(output).toContain('ip prefix-list NETS permit 10.0.0.0/24');
		expect(output).toContain('ip prefix-list NETS permit 192.168.1.0/24');
	});

	it('generates JunOS prefix-list', () => {
		const output = generateJunosPrefixList(cidrs);
		expect(output).toContain('set policy-options prefix-list NETS 10.0.0.0/24');
		expect(output).toContain('set policy-options prefix-list NETS 192.168.1.0/24');
	});

	it('generates Palo Alto config', () => {
		const output = generatePaloAlto(cidrs);
		expect(output).toContain('set address');
		expect(output).toContain('ip-netmask');
		expect(output).toContain('address-group NETS');
	});
});
