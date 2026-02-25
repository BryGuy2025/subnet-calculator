// App-wide Svelte stores

import { writable, derived } from 'svelte/store';
import type { SubnetResult } from '$lib/ip';
import type { VlsmPlan } from '$lib/vlsm';
import type { ParsedNetwork, AnalysisResult } from '$lib/parser';
import type { SummaryResult, AclOutput } from '$lib/summarize';
import type { Project, ProjectData, ForecastSettings, VisualizationNode } from '$lib/projects';

// ==================== Navigation ====================
export type TabId = 'dashboard' | 'planner' | 'summarize' | 'forecast';
export const activeTab = writable<TabId>('dashboard');

// ==================== Subnet Calculator ====================
export const subnetInput = writable<string>('');
export const subnetResult = writable<SubnetResult | null>(null);
export const subnetError = writable<string>('');
export const advancedOpen = writable(false);
export const advancedFields = writable({
	gateway: '',
	reservedRange: '',
	dhcpScope: '',
	notes: ''
});

// ==================== VLSM Planner ====================
export interface VlsmRow {
	id: string;
	label: string;
	hosts: string;
}

export const vlsmParentBlock = writable<string>('');
export const vlsmRows = writable<VlsmRow[]>([
	{ id: '1', label: 'Subnet 1', hosts: '' },
	{ id: '2', label: 'Subnet 2', hosts: '' }
]);
export const vlsmPlan = writable<VlsmPlan | null>(null);
export const vlsmError = writable<string>('');

// ==================== Config Parser ====================
export const configText = writable<string>('');
export const parsedNetworks = writable<ParsedNetwork[]>([]);
export const analysisResult = writable<AnalysisResult | null>(null);

// ==================== Summarization ====================
export const summaryInput = writable<string[]>([]);
export const summaryResults = writable<SummaryResult[]>([]);
export const aclOutputs = writable<AclOutput[]>([]);
export const selectedSummaryMode = writable<'tight' | 'balanced' | 'broad'>('tight');
export const selectedAclVendor = writable<string>('cisco-acl');

// ==================== Visualization ====================
export const vizRoot = writable<VisualizationNode | null>(null);

// ==================== Growth Forecast ====================
export const forecastSettings = writable<ForecastSettings>({
	currentUsed: 100,
	totalCapacity: 254,
	reservedIps: 10,
	growthRatePercent: 5,
	growthMode: 'percent',
	devicesPerMonth: 10,
	thresholds: [70, 80, 90]
});

export interface ForecastPoint {
	month: number;
	date: string;
	used: number;
	capacity: number;
	utilization: number;
}

export interface ForecastResult {
	points: ForecastPoint[];
	thresholdDates: { threshold: number; date: string; month: number }[];
	exhaustionDate: string | null;
	exhaustionMonth: number | null;
	suggestions: string[];
}

export const forecastResult = writable<ForecastResult | null>(null);

// ==================== Projects ====================
export const currentProject = writable<Project | null>(null);
export const projectList = writable<Project[]>([]);
export const showProjectModal = writable(false);
export const showSaveModal = writable(false);

// ==================== UI State ====================
export const copyFeedback = writable<string>('');

let copyTimeout: ReturnType<typeof setTimeout>;
export function showCopyFeedback(message: string = 'Copied to clipboard!') {
	clearTimeout(copyTimeout);
	copyFeedback.set(message);
	copyTimeout = setTimeout(() => copyFeedback.set(''), 2000);
}

export async function copyToClipboard(text: string, message?: string) {
	try {
		await navigator.clipboard.writeText(text);
		showCopyFeedback(message);
	} catch {
		// Fallback
		const textarea = document.createElement('textarea');
		textarea.value = text;
		document.body.appendChild(textarea);
		textarea.select();
		document.execCommand('copy');
		document.body.removeChild(textarea);
		showCopyFeedback(message);
	}
}
