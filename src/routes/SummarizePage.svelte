<script lang="ts">
	import { summaryInput, summaryResults, aclOutputs, selectedSummaryMode, selectedAclVendor, configText, parsedNetworks, analysisResult } from '$lib/stores';
	import { copyToClipboard } from '$lib/stores';
	import { summarizeNetworks, generateAllAcl } from '$lib/summarize';
	import { extractNetworks, analyzeNetworks, EXAMPLE_CONFIG, EXAMPLE_SUBNETS } from '$lib/parser';
	import { downloadFile } from '$lib/projects';

	let manualInput = $state('');

	function loadExample() {
		configText.set(EXAMPLE_CONFIG);
		summaryInput.set([...EXAMPLE_SUBNETS]);
		parseAndAnalyze();
		runSummarize();
	}

	function parseAndAnalyze() {
		if ($configText) {
			const networks = extractNetworks($configText);
			parsedNetworks.set(networks);
			analysisResult.set(analyzeNetworks(networks));
			summaryInput.set(networks.map((n) => n.cidr));
		}
	}

	function addManualSubnets() {
		const lines = manualInput.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
		summaryInput.update(existing => [...existing, ...lines]);
		manualInput = '';
	}

	function removeSubnet(index: number) {
		summaryInput.update(list => list.filter((_, i) => i !== index));
	}

	function clearAll() {
		summaryInput.set([]);
		summaryResults.set([]);
		aclOutputs.set([]);
	}

	function runSummarize() {
		if ($summaryInput.length === 0) return;
		const results = summarizeNetworks($summaryInput);
		summaryResults.set(results);
		updateAcl();
	}

	function updateAcl() {
		const selected = $summaryResults.find((r) => r.mode === $selectedSummaryMode);
		if (selected) {
			aclOutputs.set(generateAllAcl(selected.cidrs));
		}
	}

	let currentSummary = $derived($summaryResults.find((r) => r.mode === $selectedSummaryMode));
	let currentAcl = $derived($aclOutputs.find((a) => a.vendor === $selectedAclVendor));

	$effect(() => {
		if ($selectedSummaryMode && $summaryResults.length > 0) updateAcl();
	});

	const aclTabs = [
		{ id: 'cisco-acl', label: 'Cisco ACL' },
		{ id: 'cisco-prefix', label: 'Cisco Prefix-list' },
		{ id: 'junos', label: 'JunOS' },
		{ id: 'paloalto', label: 'Palo Alto' }
	];
</script>

<div class="max-w-[1600px] mx-auto p-4">
	<div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
		<!-- Left: Input -->
		<div class="space-y-4">
			<!-- Paste Config -->
			<div class="panel">
				<div class="panel-title">
					<svg viewBox="0 0 24 24" class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
						<polyline points="14 2 14 8 20 8"/>
					</svg>
					Paste Config
				</div>
				<textarea
					class="input min-h-[150px] resize-none mono text-xs mb-2"
					placeholder="Paste router/firewall config..."
					bind:value={$configText}
				></textarea>
				<div class="flex gap-2">
					<button class="btn btn-primary btn-sm flex-1" onclick={parseAndAnalyze}>Parse & Analyze</button>
					<button class="btn btn-secondary btn-sm" onclick={loadExample}>Load Example</button>
				</div>
			</div>

			<!-- Manual Subnet Input -->
			<div class="panel">
				<div class="panel-title">Manual Subnet Input</div>
				<textarea
					class="input min-h-[80px] resize-none mono text-xs mb-2"
					placeholder="One CIDR per line:&#10;192.168.1.0/24&#10;10.0.0.0/16"
					bind:value={manualInput}
				></textarea>
				<button class="btn btn-secondary btn-sm w-full" onclick={addManualSubnets}>Add Subnets</button>
			</div>

			<!-- Subnet List -->
			<div class="panel">
				<div class="panel-title">
					Subnets ({$summaryInput.length})
					{#if $summaryInput.length > 0}
						<button class="ml-auto text-xs text-red-500 hover:text-red-700" onclick={clearAll}>Clear all</button>
					{/if}
				</div>
				{#if $summaryInput.length === 0}
					<p class="text-xs text-gray-400 text-center py-4">No subnets loaded yet</p>
				{:else}
					<div class="max-h-[200px] overflow-y-auto space-y-1">
						{#each $summaryInput as cidr, i}
							<div class="flex items-center justify-between py-0.5 group">
								<span class="mono text-xs">{cidr}</span>
								<button class="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100" onclick={() => removeSubnet(i)}>
									<svg viewBox="0 0 24 24" class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2">
										<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
									</svg>
								</button>
							</div>
						{/each}
					</div>
					<button class="btn btn-primary w-full mt-3" onclick={runSummarize}>Summarize & Generate ACL</button>
				{/if}
			</div>
		</div>

		<!-- Right: Results -->
		<div class="lg:col-span-2 space-y-4">
			<!-- Analysis Results -->
			{#if $analysisResult}
				<div class="panel">
					<div class="panel-title">Analysis Results</div>
					<div class="flex gap-4 text-sm mb-3">
						<span>Total: <strong>{$analysisResult.summary.total}</strong></span>
						<span>Private: <strong class="text-blue-600">{$analysisResult.summary.private}</strong></span>
						<span>Public: <strong class="text-green-600">{$analysisResult.summary.public}</strong></span>
						{#if $analysisResult.summary.cgnat > 0}
							<span>CGNAT: <strong class="text-yellow-600">{$analysisResult.summary.cgnat}</strong></span>
						{/if}
					</div>
					{#if $analysisResult.overlaps.length > 0}
						<div class="p-3 bg-red-50 border border-red-200 rounded mb-3">
							<strong class="text-red-700 text-sm">Overlaps Detected:</strong>
							{#each $analysisResult.overlaps as [a, b]}
								<div class="mono text-xs text-red-600 mt-1">{a.cidr} &#8596; {b.cidr}</div>
							{/each}
						</div>
					{:else}
						<div class="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700 mb-3">
							No overlapping networks detected.
						</div>
					{/if}
					<div class="table-wrapper">
						<table>
							<thead><tr><th>CIDR</th><th>Type</th><th>Tags</th></tr></thead>
							<tbody>
								{#each $analysisResult.networks as net}
									<tr>
										<td class="mono">{net.cidr}</td>
										<td><span class="tag {net.addressType === 'RFC1918' ? 'tag-blue' : net.addressType === 'CGNAT' ? 'tag-yellow' : 'tag-green'}">{net.addressType}</span></td>
										<td>{#each net.tags as tag}<span class="tag tag-gray mr-1">{tag}</span>{/each}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{/if}

			<!-- Summarization Results -->
			{#if $summaryResults.length > 0}
				<div class="panel">
					<div class="panel-title">Summarization</div>

					<div class="flex gap-2 mb-4">
						{#each $summaryResults as result}
							<button
								class="btn flex-1 {$selectedSummaryMode === result.mode ? 'btn-primary' : 'btn-secondary'}"
								onclick={() => selectedSummaryMode.set(result.mode)}
							>
								<div class="text-left">
									<div class="font-medium">{result.label}</div>
									<div class="text-xs opacity-75">{result.cidrs.length} CIDRs &middot; {result.wastePercentage.toFixed(1)}% extra</div>
								</div>
							</button>
						{/each}
					</div>

					{#if currentSummary}
						<div class="mb-4">
							<h4 class="text-sm font-medium mb-2">Summary CIDRs:</h4>
							<div class="flex flex-wrap gap-2">
								{#each currentSummary.cidrs as cidr}
									<span class="tag tag-blue mono text-sm px-3 py-1">{cidr}</span>
								{/each}
							</div>
							{#if currentSummary.extraCoverage.length > 0}
								<div class="mt-3 p-2 bg-yellow-50 rounded text-xs">
									<strong class="text-yellow-700">Extra coverage ranges:</strong>
									{#each currentSummary.extraCoverage as extra}
										<div class="mono text-yellow-600">{extra.start} - {extra.end} ({extra.size} addr)</div>
									{/each}
								</div>
							{/if}
						</div>
					{/if}

					<!-- ACL/Policy Output -->
					<div class="panel-title mt-4">ACL / Policy Output</div>
					<div class="flex gap-1 mb-3">
						{#each aclTabs as tab}
							<button
								class="btn btn-sm {$selectedAclVendor === tab.id ? 'bg-gray-700 text-white' : 'btn-secondary'}"
								onclick={() => selectedAclVendor.set(tab.id)}
							>
								{tab.label}
							</button>
						{/each}
					</div>

					{#if currentAcl}
						<pre class="bg-gray-900 text-green-400 p-4 rounded-lg mono text-sm overflow-x-auto whitespace-pre max-h-[300px] overflow-y-auto">{currentAcl.content}</pre>
						<div class="flex gap-2 mt-3">
							<button class="btn btn-secondary flex-1" onclick={() => copyToClipboard(currentAcl?.content || '', 'ACL copied!')}>
								<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
									<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
								</svg>
								Copy to Clipboard
							</button>
							<button class="btn btn-secondary flex-1" onclick={() => downloadFile(currentAcl?.content || '', `${currentAcl?.vendor || 'acl'}.txt`)}>
								Download .txt
							</button>
						</div>
					{/if}
				</div>
			{:else if $summaryInput.length > 0}
				<div class="panel text-center text-gray-400 py-12">
					<p>Click "Summarize & Generate ACL" to see results</p>
				</div>
			{:else}
				<div class="panel text-center text-gray-400 py-16">
					<svg viewBox="0 0 24 24" class="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" stroke-width="1">
						<polyline points="4 7 4 4 20 4 20 7"/>
						<line x1="9" y1="20" x2="15" y2="20"/>
						<line x1="12" y1="4" x2="12" y2="20"/>
					</svg>
					<p>Paste a config or enter subnets to summarize</p>
					<button class="btn btn-secondary mt-3" onclick={loadExample}>Load Example</button>
				</div>
			{/if}
		</div>
	</div>
</div>
