<script lang="ts">
	import { summaryInput, summaryResults, aclOutputs, selectedSummaryMode, selectedAclVendor } from '$lib/stores';
	import { copyToClipboard } from '$lib/stores';
	import { summarizeNetworks, generateAllAcl } from '$lib/summarize';
	import { downloadFile } from '$lib/projects';
	import { EXAMPLE_SUBNETS } from '$lib/parser';

	function runSummarize() {
		if ($summaryInput.length === 0) return;
		const results = summarizeNetworks($summaryInput);
		summaryResults.set(results);
		// Generate ACL for the selected mode
		updateAcl();
	}

	function updateAcl() {
		const selected = $summaryResults.find((r) => r.mode === $selectedSummaryMode);
		if (selected) {
			aclOutputs.set(generateAllAcl(selected.cidrs));
		}
	}

	function loadExample() {
		summaryInput.set([...EXAMPLE_SUBNETS]);
	}

	let currentSummary = $derived($summaryResults.find((r) => r.mode === $selectedSummaryMode));
	let currentAcl = $derived($aclOutputs.find((a) => a.vendor === $selectedAclVendor));

	$effect(() => {
		if ($selectedSummaryMode && $summaryResults.length > 0) {
			updateAcl();
		}
	});

	const aclTabs = [
		{ id: 'cisco-acl', label: 'Cisco ACL' },
		{ id: 'cisco-prefix', label: 'Cisco Prefix-list' },
		{ id: 'junos', label: 'JunOS' },
		{ id: 'paloalto', label: 'Palo Alto' }
	];
</script>

<div class="panel h-full flex flex-col">
	<div class="panel-title">
		<svg viewBox="0 0 24 24" class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" stroke-width="2">
			<polyline points="4 7 4 4 20 4 20 7"/>
			<line x1="9" y1="20" x2="15" y2="20"/>
			<line x1="12" y1="4" x2="12" y2="20"/>
		</svg>
		Summary & ACL Generator
	</div>

	{#if $summaryInput.length === 0}
		<div class="flex-1 flex flex-col items-center justify-center text-gray-400 text-sm gap-2">
			<p>Parse a config or enter subnets to summarize</p>
			<button class="btn btn-secondary btn-sm" onclick={loadExample}>Load Example Subnets</button>
		</div>
	{:else}
		<div class="mb-2 text-xs text-gray-500">
			{$summaryInput.length} subnets loaded
			<button class="text-blue-600 hover:text-blue-800 ml-2" onclick={runSummarize}>Summarize</button>
			<button class="text-blue-600 hover:text-blue-800 ml-2" onclick={loadExample}>Load Example</button>
		</div>

		{#if $summaryResults.length > 0}
			<!-- Summary Mode Tabs -->
			<div class="flex gap-1 mb-3">
				{#each $summaryResults as result}
					<button
						class="btn btn-sm flex-1 {$selectedSummaryMode === result.mode ? 'btn-primary' : 'btn-secondary'}"
						onclick={() => selectedSummaryMode.set(result.mode)}
					>
						{result.label.split('(')[0].trim()}
					</button>
				{/each}
			</div>

			{#if currentSummary}
				<div class="mb-3 text-xs">
					<div class="font-medium text-gray-700 mb-1">Suggested Summary ({currentSummary.cidrs.length} CIDRs):</div>
					<div class="flex flex-wrap gap-1 mb-2">
						{#each currentSummary.cidrs as cidr}
							<span class="tag tag-blue mono">{cidr}</span>
						{/each}
					</div>
					{#if currentSummary.wastePercentage > 0}
						<div class="text-gray-500">
							Extra coverage: <span class="text-yellow-600">{currentSummary.wastePercentage.toFixed(1)}%</span>
							({currentSummary.totalSummaryAddresses - currentSummary.totalOriginalAddresses} addresses)
						</div>
					{/if}
				</div>
			{/if}

			<!-- ACL Vendor Tabs -->
			<div class="flex gap-1 mb-2 overflow-x-auto">
				{#each aclTabs as tab}
					<button
						class="btn btn-sm whitespace-nowrap {$selectedAclVendor === tab.id ? 'bg-gray-700 text-white' : 'btn-secondary'}"
						onclick={() => selectedAclVendor.set(tab.id)}
					>
						{tab.label}
					</button>
				{/each}
			</div>

			{#if currentAcl}
				<div class="flex-1 overflow-y-auto">
					<pre class="bg-gray-900 text-green-400 p-3 rounded text-xs mono overflow-x-auto whitespace-pre">{currentAcl.content}</pre>
					<div class="flex gap-2 mt-2">
						<button class="btn btn-secondary btn-sm flex-1" onclick={() => copyToClipboard(currentAcl?.content || '', 'ACL copied!')}>
							Copy
						</button>
						<button class="btn btn-secondary btn-sm flex-1" onclick={() => downloadFile(currentAcl?.content || '', `${currentAcl?.vendor}.txt`)}>
							Download .txt
						</button>
					</div>
				</div>
			{/if}
		{:else}
			<div class="flex-1 flex items-center justify-center">
				<button class="btn btn-primary" onclick={runSummarize}>Generate Summary</button>
			</div>
		{/if}
	{/if}
</div>
