// Project Storage & Versioning - localStorage-based

export interface ProjectSnapshot {
	timestamp: number;
	label: string;
	data: ProjectData;
}

export interface ProjectData {
	parentBlocks: string[];
	vlsmPlans: VlsmPlanData[];
	reservedRanges: { cidr: string; label: string }[];
	parsedNetworks: string[];
	notes: string;
	summaries: string[];
	forecastSettings: ForecastSettings;
	subnetVisualization: VisualizationNode | null;
}

export interface VlsmPlanData {
	parentBlock: string;
	requirements: { id: string; label: string; hostsNeeded: number }[];
}

export interface ForecastSettings {
	currentUsed: number;
	totalCapacity: number;
	reservedIps: number;
	growthRatePercent: number;
	growthMode: 'percent' | 'devices';
	devicesPerMonth: number;
	thresholds: number[];
}

export interface VisualizationNode {
	cidr: string;
	label: string;
	reserved: boolean;
	children: VisualizationNode[];
}

export interface Project {
	id: string;
	name: string;
	createdAt: number;
	updatedAt: number;
	currentData: ProjectData;
	snapshots: ProjectSnapshot[];
}

const STORAGE_KEY = 'subnet-calc-projects';

/** Create empty project data */
export function createEmptyProjectData(): ProjectData {
	return {
		parentBlocks: [],
		vlsmPlans: [],
		reservedRanges: [],
		parsedNetworks: [],
		notes: '',
		summaries: [],
		forecastSettings: {
			currentUsed: 0,
			totalCapacity: 254,
			reservedIps: 0,
			growthRatePercent: 5,
			growthMode: 'percent',
			devicesPerMonth: 10,
			thresholds: [70, 80, 90]
		},
		subnetVisualization: null
	};
}

/** Generate unique ID */
function generateId(): string {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Load all projects from localStorage */
export function loadProjects(): Project[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		return JSON.parse(raw);
	} catch {
		return [];
	}
}

/** Save all projects to localStorage */
function saveProjects(projects: Project[]): void {
	if (typeof window === 'undefined') return;
	localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

/** Create a new project */
export function createProject(name: string, data?: ProjectData): Project {
	const now = Date.now();
	const project: Project = {
		id: generateId(),
		name,
		createdAt: now,
		updatedAt: now,
		currentData: data || createEmptyProjectData(),
		snapshots: []
	};

	const projects = loadProjects();
	projects.push(project);
	saveProjects(projects);
	return project;
}

/** Save/update an existing project (creates snapshot) */
export function saveProject(project: Project, snapshotLabel?: string): void {
	const projects = loadProjects();
	const index = projects.findIndex((p) => p.id === project.id);

	// Create snapshot of current state before updating
	const snapshot: ProjectSnapshot = {
		timestamp: Date.now(),
		label: snapshotLabel || `Snapshot ${new Date().toLocaleString()}`,
		data: JSON.parse(JSON.stringify(project.currentData))
	};

	project.snapshots.push(snapshot);
	// Keep max 50 snapshots
	if (project.snapshots.length > 50) {
		project.snapshots = project.snapshots.slice(-50);
	}

	project.updatedAt = Date.now();

	if (index >= 0) {
		projects[index] = project;
	} else {
		projects.push(project);
	}
	saveProjects(projects);
}

/** Delete a project */
export function deleteProject(id: string): void {
	const projects = loadProjects().filter((p) => p.id !== id);
	saveProjects(projects);
}

/** Load a single project by ID */
export function loadProject(id: string): Project | null {
	return loadProjects().find((p) => p.id === id) || null;
}

/** Export project as JSON string */
export function exportProjectJson(project: Project): string {
	return JSON.stringify(project, null, 2);
}

/** Import project from JSON string */
export function importProjectJson(json: string): Project {
	const project = JSON.parse(json) as Project;
	if (!project.id || !project.name || !project.currentData) {
		throw new Error('Invalid project format');
	}
	// Assign new ID to avoid conflicts
	project.id = generateId();
	project.name = project.name + ' (Imported)';

	const projects = loadProjects();
	projects.push(project);
	saveProjects(projects);
	return project;
}

/** Export data as CSV */
export function exportCsv(headers: string[], rows: string[][]): string {
	const escape = (v: string) => {
		if (v.includes(',') || v.includes('"') || v.includes('\n')) {
			return `"${v.replace(/"/g, '""')}"`;
		}
		return v;
	};
	return [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
}

/** Trigger file download in browser */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}
