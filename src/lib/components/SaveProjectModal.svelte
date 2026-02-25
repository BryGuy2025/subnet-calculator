<script lang="ts">
	import { showSaveModal, currentProject, subnetResult, vlsmPlan, parsedNetworks, summaryInput, forecastSettings, vizRoot } from '$lib/stores';
	import { createProject, saveProject, createEmptyProjectData, exportProjectJson, downloadFile } from '$lib/projects';
	import type { ProjectData } from '$lib/projects';

	let projectName = $state($currentProject?.name || 'My Network Plan');
	let snapshotLabel = $state('');

	function gatherCurrentData(): ProjectData {
		const data = createEmptyProjectData();

		if ($subnetResult) {
			data.parentBlocks = [$subnetResult.cidr];
		}
		if ($vlsmPlan) {
			data.vlsmPlans = [{
				parentBlock: $vlsmPlan.parentBlock,
				requirements: $vlsmPlan.allocations.map(a => ({ id: a.id, label: a.label, hostsNeeded: a.hostsNeeded }))
			}];
		}
		if ($parsedNetworks.length > 0) {
			data.parsedNetworks = $parsedNetworks.map(n => n.cidr);
		}
		if ($summaryInput.length > 0) {
			data.summaries = [...$summaryInput];
		}
		data.forecastSettings = { ...$forecastSettings };
		data.subnetVisualization = $vizRoot;

		return data;
	}

	function handleSave() {
		const data = gatherCurrentData();

		if ($currentProject) {
			$currentProject.currentData = data;
			$currentProject.name = projectName;
			saveProject($currentProject, snapshotLabel || undefined);
		} else {
			const project = createProject(projectName, data);
			currentProject.set(project);
		}
		showSaveModal.set(false);
	}

	function handleExport() {
		if ($currentProject) {
			$currentProject.currentData = gatherCurrentData();
			const json = exportProjectJson($currentProject);
			downloadFile(json, `${projectName.replace(/\s+/g, '-')}.json`, 'application/json');
		} else {
			const tempProject = createProject(projectName, gatherCurrentData());
			const json = exportProjectJson(tempProject);
			downloadFile(json, `${projectName.replace(/\s+/g, '-')}.json`, 'application/json');
		}
	}
</script>

{#if $showSaveModal}
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onclick={() => showSaveModal.set(false)}>
		<div class="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4" onclick={(e) => e.stopPropagation()}>
			<h2 class="text-lg font-bold mb-4">Save Project</h2>

			<div class="space-y-3">
				<div>
					<label class="text-sm text-gray-600 block mb-1">Project Name</label>
					<input class="input" bind:value={projectName} />
				</div>

				<div>
					<label class="text-sm text-gray-600 block mb-1">Snapshot Label (optional)</label>
					<input class="input" placeholder="e.g., 'Initial plan' or 'After VLAN changes'" bind:value={snapshotLabel} />
				</div>
			</div>

			<div class="flex gap-2 mt-6">
				<button class="btn btn-primary flex-1" onclick={handleSave}>Save to Browser</button>
				<button class="btn btn-secondary flex-1" onclick={handleExport}>Export JSON</button>
			</div>

			<button class="btn btn-secondary w-full mt-2" onclick={() => showSaveModal.set(false)}>Cancel</button>
		</div>
	</div>
{/if}
