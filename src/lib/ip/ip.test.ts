import { describe, it, expect } from 'vitest';
import {
	ipToUint32,
	uint32ToIp,
	prefixToMask,
	maskToPrefix,
	dottedMaskToPrefix,
	uint32ToBinary,
	uint32ToHex,
	getIpClass,
	isPrivateIp,
	isCgnatIp,
	getAddressType,
	parseSubnetInput,
	calculateSubnet,
	cidrToRange,
	rangesOverlap
} from './index';

describe('ipToUint32', () => {
	it('converts 0.0.0.0', () => {
		expect(ipToUint32('0.0.0.0')).toBe(0);
	});

	it('converts 255.255.255.255', () => {
		expect(ipToUint32('255.255.255.255')).toBe(4294967295);
	});

	it('converts 192.168.1.1', () => {
		expect(ipToUint32('192.168.1.1')).toBe(3232235777);
	});

	it('converts 10.0.0.1', () => {
		expect(ipToUint32('10.0.0.1')).toBe(167772161);
	});

	it('throws on invalid IP', () => {
		expect(() => ipToUint32('256.0.0.0')).toThrow();
		expect(() => ipToUint32('1.2.3')).toThrow();
		expect(() => ipToUint32('abc')).toThrow();
	});
});

describe('uint32ToIp', () => {
	it('converts 0 to 0.0.0.0', () => {
		expect(uint32ToIp(0)).toBe('0.0.0.0');
	});

	it('converts 4294967295 to 255.255.255.255', () => {
		expect(uint32ToIp(4294967295)).toBe('255.255.255.255');
	});

	it('roundtrips correctly', () => {
		const ips = ['10.0.0.1', '172.16.30.1', '192.168.10.0', '203.0.113.5'];
		for (const ip of ips) {
			expect(uint32ToIp(ipToUint32(ip))).toBe(ip);
		}
	});
});

describe('prefixToMask', () => {
	it('/0 = 0.0.0.0', () => {
		expect(uint32ToIp(prefixToMask(0))).toBe('0.0.0.0');
	});

	it('/8 = 255.0.0.0', () => {
		expect(uint32ToIp(prefixToMask(8))).toBe('255.0.0.0');
	});

	it('/16 = 255.255.0.0', () => {
		expect(uint32ToIp(prefixToMask(16))).toBe('255.255.0.0');
	});

	it('/24 = 255.255.255.0', () => {
		expect(uint32ToIp(prefixToMask(24))).toBe('255.255.255.0');
	});

	it('/32 = 255.255.255.255', () => {
		expect(uint32ToIp(prefixToMask(32))).toBe('255.255.255.255');
	});

	it('/25 = 255.255.255.128', () => {
		expect(uint32ToIp(prefixToMask(25))).toBe('255.255.255.128');
	});

	it('throws for invalid prefix', () => {
		expect(() => prefixToMask(33)).toThrow();
		expect(() => prefixToMask(-1)).toThrow();
	});
});

describe('maskToPrefix', () => {
	it('converts common masks', () => {
		expect(maskToPrefix(ipToUint32('255.255.255.0'))).toBe(24);
		expect(maskToPrefix(ipToUint32('255.255.0.0'))).toBe(16);
		expect(maskToPrefix(ipToUint32('255.0.0.0'))).toBe(8);
		expect(maskToPrefix(ipToUint32('255.255.255.128'))).toBe(25);
	});

	it('throws for non-contiguous mask', () => {
		expect(() => maskToPrefix(ipToUint32('255.0.255.0'))).toThrow();
	});
});

describe('parseSubnetInput', () => {
	it('parses CIDR format', () => {
		const result = parseSubnetInput('192.168.10.0/24');
		expect(result.prefix).toBe(24);
	});

	it('parses space mask format', () => {
		const result = parseSubnetInput('192.168.10.0 255.255.255.0');
		expect(result.prefix).toBe(24);
	});

	it('parses "mask" keyword format', () => {
		const result = parseSubnetInput('192.168.10.0 mask 255.255.255.0');
		expect(result.prefix).toBe(24);
	});

	it('throws on empty input', () => {
		expect(() => parseSubnetInput('')).toThrow();
	});

	it('throws on invalid format', () => {
		expect(() => parseSubnetInput('not-an-ip')).toThrow();
	});

	it('throws on invalid prefix', () => {
		expect(() => parseSubnetInput('192.168.1.0/33')).toThrow();
	});
});

describe('calculateSubnet', () => {
	it('calculates /24 correctly', () => {
		const ip = ipToUint32('192.168.10.0');
		const result = calculateSubnet(ip, 24);
		expect(result.networkAddress).toBe('192.168.10.0');
		expect(result.broadcastAddress).toBe('192.168.10.255');
		expect(result.firstHost).toBe('192.168.10.1');
		expect(result.lastHost).toBe('192.168.10.254');
		expect(result.usableHosts).toBe(254);
		expect(result.subnetMask).toBe('255.255.255.0');
		expect(result.wildcardMask).toBe('0.0.0.255');
		expect(result.cidr).toBe('192.168.10.0/24');
	});

	it('calculates /25 correctly', () => {
		const ip = ipToUint32('10.0.0.0');
		const result = calculateSubnet(ip, 25);
		expect(result.networkAddress).toBe('10.0.0.0');
		expect(result.broadcastAddress).toBe('10.0.0.127');
		expect(result.usableHosts).toBe(126);
	});

	it('handles /32 (single host)', () => {
		const ip = ipToUint32('10.0.0.5');
		const result = calculateSubnet(ip, 32);
		expect(result.networkAddress).toBe('10.0.0.5');
		expect(result.broadcastAddress).toBe('10.0.0.5');
		expect(result.firstHost).toBe('10.0.0.5');
		expect(result.lastHost).toBe('10.0.0.5');
		expect(result.usableHosts).toBe(1);
	});

	it('handles /31 (point-to-point)', () => {
		const ip = ipToUint32('10.0.0.4');
		const result = calculateSubnet(ip, 31);
		expect(result.networkAddress).toBe('10.0.0.4');
		expect(result.broadcastAddress).toBe('10.0.0.5');
		expect(result.firstHost).toBe('10.0.0.4');
		expect(result.lastHost).toBe('10.0.0.5');
		expect(result.usableHosts).toBe(2);
	});

	it('normalizes non-aligned IP to network address', () => {
		const ip = ipToUint32('192.168.10.50');
		const result = calculateSubnet(ip, 24);
		expect(result.networkAddress).toBe('192.168.10.0');
	});

	it('classifies IP class correctly', () => {
		expect(calculateSubnet(ipToUint32('10.0.0.0'), 8).ipClass).toBe('A');
		expect(calculateSubnet(ipToUint32('172.16.0.0'), 12).ipClass).toBe('B');
		expect(calculateSubnet(ipToUint32('192.168.0.0'), 16).ipClass).toBe('C');
	});

	it('detects private IPs', () => {
		expect(calculateSubnet(ipToUint32('10.0.0.0'), 8).isPrivate).toBe(true);
		expect(calculateSubnet(ipToUint32('172.16.0.0'), 12).isPrivate).toBe(true);
		expect(calculateSubnet(ipToUint32('192.168.0.0'), 16).isPrivate).toBe(true);
		expect(calculateSubnet(ipToUint32('8.8.8.0'), 24).isPrivate).toBe(false);
	});
});

describe('binary and hex', () => {
	it('binary format is correct', () => {
		const binary = uint32ToBinary(ipToUint32('192.168.1.1'));
		expect(binary).toBe('11000000.10101000.00000001.00000001');
	});

	it('hex format is correct', () => {
		const hex = uint32ToHex(ipToUint32('192.168.1.1'));
		expect(hex).toBe('0xC0A80101');
	});
});

describe('getAddressType', () => {
	it('identifies RFC1918', () => {
		expect(getAddressType(ipToUint32('10.0.0.1'))).toBe('RFC1918');
		expect(getAddressType(ipToUint32('172.16.0.1'))).toBe('RFC1918');
		expect(getAddressType(ipToUint32('192.168.1.1'))).toBe('RFC1918');
	});

	it('identifies CGNAT', () => {
		expect(getAddressType(ipToUint32('100.64.0.1'))).toBe('CGNAT');
	});

	it('identifies Public', () => {
		expect(getAddressType(ipToUint32('8.8.8.8'))).toBe('Public');
	});
});

describe('cidrToRange', () => {
	it('/24 range', () => {
		const [start, end] = cidrToRange(ipToUint32('192.168.1.0'), 24);
		expect(uint32ToIp(start)).toBe('192.168.1.0');
		expect(uint32ToIp(end)).toBe('192.168.1.255');
	});
});

describe('rangesOverlap', () => {
	it('detects overlap', () => {
		const a: [number, number] = [100, 200];
		const b: [number, number] = [150, 250];
		expect(rangesOverlap(a, b)).toBe(true);
	});

	it('detects contained range', () => {
		const a: [number, number] = [100, 300];
		const b: [number, number] = [150, 250];
		expect(rangesOverlap(a, b)).toBe(true);
	});

	it('detects non-overlap', () => {
		const a: [number, number] = [100, 200];
		const b: [number, number] = [300, 400];
		expect(rangesOverlap(a, b)).toBe(false);
	});

	it('detects adjacent (non-overlapping)', () => {
		const a: [number, number] = [100, 200];
		const b: [number, number] = [201, 300];
		expect(rangesOverlap(a, b)).toBe(false);
	});
});
