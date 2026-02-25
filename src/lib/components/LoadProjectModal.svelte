<script lang="ts">
	import { showProjectModal, currentProject, projectList, subnetInput, vlsmParentBlock, vlsmRows, configText, summaryInput, forecastSettings, vizRoot, parsedNetworks } from '$lib/stores';
	import { loadProjects, deleteProject, importProjectJson, loadProject } from '$lib/projects';
	import type { Project } from '$lib/projects';

	let importError = $state('');
	let fileInput: HTMLInputElement;

	$effect(() => {
		if ($showProjectModal) {
			projectList.set(loadProjects());
		}
	});

	function loadSelectedProject(project: Project) {
		currentProject.set(project);
		const data = project.currentData;

		// Populate stores from project data
		if (data.parentBlocks.length > 0) {
			subnetInput.set(data.parentBlocks[0]);
		}
		if (data.vlsmPlans.length > 0) {
			const plan = data.vlsmPlans[0];
			vlsmParentBlock.set(plan.parentBlock);
			vlsmRows.set(plan.requirements.map(r => ({ id: r.id, label: r.label, hosts: String(r.hostsNeeded) })));
		}
		if (data.parsedNetworks.length > 0) {
			summaryInput.set(data.parsedNetworks);
		}
		if (data.forecastSettings) {
			forecastSettings.set(data.forecastSettings);
		}
		if (data.subnetVisualization) {
			vizRoot.set(data.subnetVisualization);
		}

		showProjectModal.set(false);
	}

	function handleDelete(id: string) {
		deleteProject(id);
		projectList.set(loadProjects());
	}

	function handleImport() {
		fileInput?.click();
	}

	function onFileSelected(e: Event) {
		const target = e.target as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;
		importError = '';

		const reader = new FileReader();
		reader.onload = (ev) => {
			try {
				const json = ev.target?.result as string;
				const project = importProjectJson(json);
				projectList.set(loadProjects());
				loadSelectedProject(project);
			} catch (err: any) {
				importError = err.message;
			}
		};
		reader.readAsText(file);
	}

	function formatDate(timestamp: number): string {
		return new Date(timestamp).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

{#if $showProjectModal}
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onclick={() => showProjectModal.set(false)}>
		<div class="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg mx-4 max-h-[80vh] flex flex-col" onclick={(e) => e.stopPropagation()}>
			<div class="flex justify-between items-center mb-4">
				<h2 class="text-lg font-bold">Load Project</h2>
				<button class="btn btn-secondary btn-sm" onclick={handleImport}>Import JSON</button>
				<input type="file" accept=".json" class="hidden" bind:this={fileInput} onchange={onFileSelected} />
			</div>

			{#if importError}
				<p class="error-text mb-2">{importError}</p>
			{/if}

			<div class="flex-1 overflow-y-auto">
				{#if $projectList.length === 0}
					<div class="text-center text-gray-400 py-12">
						<p class="mb-2">No saved projects yet</p>
						<p class="text-xs">Save your current work or import a project file</p>
					</div>
				{:else}
					<div class="space-y-2">
						{#each $projectList as project (project.id)}
							<div class="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
								<div class="flex justify-between items-start">
									<div class="flex-1 cursor-pointer" onclick={() => loadSelectedProject(project)}>
										<div class="font-medium text-sm">{project.name}</div>
										<div class="text-xs text-gray-500 mt-1">
											Updated: {formatDate(project.updatedAt)}
											&middot; {project.snapshots.length} snapshots
										</div>
										<div class="flex gap-2 mt-1">
											{#if project.currentData.parentBlocks.length > 0}
												<span class="tag tag-blue">{project.currentData.parentBlocks.length} blocks</span>
											{/if}
											{#if project.currentData.vlsmPlans.length > 0}
												<span class="tag tag-green">VLSM</span>
											{/if}
											{#if project.currentData.parsedNetworks.length > 0}
												<span class="tag tag-gray">{project.currentData.parsedNetworks.length} networks</span>
											{/if}
										</div>
									</div>
									<button class="text-red-400 hover:text-red-600 p-1" onclick={() => handleDelete(project.id)}>
										<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
											<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
										</svg>
									</button>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<button class="btn btn-secondary w-full mt-4" onclick={() => showProjectModal.set(false)}>Close</button>
		</div>
	</div>
{/if}
