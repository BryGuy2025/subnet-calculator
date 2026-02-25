<script lang="ts">
	import { activeTab, showSaveModal, showProjectModal, type TabId } from '$lib/stores';

	const tabs: { id: TabId; label: string }[] = [
		{ id: 'dashboard', label: 'Dashboard' },
		{ id: 'planner', label: 'Subnet Planner' },
		{ id: 'summarize', label: 'Summarization Tool' },
		{ id: 'forecast', label: 'Growth Forecast' }
	];

	function setTab(id: TabId) {
		activeTab.set(id);
	}
</script>

<nav class="bg-[var(--color-navy)] text-white shadow-lg sticky top-0 z-40">
	<div class="max-w-[1600px] mx-auto px-4">
		<div class="flex items-center h-14 gap-1">
			<!-- Logo / App Name -->
			<div class="flex items-center gap-2 mr-6 shrink-0">
				<svg viewBox="0 0 24 24" class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" stroke-width="2">
					<rect x="3" y="3" width="18" height="18" rx="3"/>
					<line x1="3" y1="9" x2="21" y2="9"/>
					<line x1="3" y1="15" x2="21" y2="15"/>
					<line x1="9" y1="3" x2="9" y2="21"/>
					<line x1="15" y1="3" x2="15" y2="21"/>
				</svg>
				<span class="font-bold text-sm whitespace-nowrap">Ultimate Subnet Calculator</span>
			</div>

			<!-- Tabs -->
			<div class="flex items-center gap-1 overflow-x-auto">
				{#each tabs as tab}
					<button
						class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap {$activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'}"
						onclick={() => setTab(tab.id)}
					>
						{tab.label}
					</button>
				{/each}
			</div>

			<div class="flex-1"></div>

			<!-- Actions -->
			<div class="flex items-center gap-2 shrink-0">
				<button class="btn btn-sm text-white bg-white/10 hover:bg-white/20" onclick={() => showProjectModal.set(true)}>
					Load
				</button>
				<button class="btn btn-sm bg-blue-500 text-white hover:bg-blue-600" onclick={() => showSaveModal.set(true)}>
					Save Project
				</button>
				<!-- User icon placeholder -->
				<div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
					<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="12" cy="8" r="4"/>
						<path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
					</svg>
				</div>
			</div>
		</div>
	</div>
</nav>
