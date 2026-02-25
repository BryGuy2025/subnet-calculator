<script lang="ts">
	import { configText, parsedNetworks, analysisResult, summaryInput } from '$lib/stores';
	import { extractNetworks, analyzeNetworks, EXAMPLE_CONFIG } from '$lib/parser';

	function parseConfig() {
		const networks = extractNetworks($configText);
		parsedNetworks.set(networks);
		analysisResult.set(null);
	}

	function analyzeAll() {
		if ($parsedNetworks.length === 0) parseConfig();
		if ($parsedNetworks.length > 0) {
			const result = analyzeNetworks($parsedNetworks);
			analysisResult.set(result);
			// Also populate summary input
			summaryInput.set($parsedNetworks.map((n) => n.cidr));
		}
	}

	function loadExample() {
		configText.set(EXAMPLE_CONFIG);
	}
</script>

<div class="panel h-full flex flex-col">
	<div class="panel-title">
		<svg viewBox="0 0 24 24" class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" stroke-width="2">
			<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
			<polyline points="14 2 14 8 20 8"/>
			<line x1="16" y1="13" x2="8" y2="13"/>
			<line x1="16" y1="17" x2="8" y2="17"/>
		</svg>
		Paste Config & Analyze
	</div>

	<textarea
		class="input flex-1 min-h-[100px] resize-none mono text-xs mb-3"
		placeholder="Paste router/firewall config here..."
		bind:value={$configText}
	></textarea>

	<div class="flex gap-2 mb-3">
		<button class="btn btn-primary btn-sm flex-1" onclick={parseConfig}>Parse Config</button>
		<button class="btn btn-primary btn-sm flex-1" onclick={analyzeAll}>Analyze Networks</button>
		<button class="btn btn-secondary btn-sm" onclick={loadExample}>Load Example</button>
	</div>

	{#if $parsedNetworks.length > 0}
		<div class="overflow-y-auto text-xs">
			<div class="text-gray-500 mb-2 font-medium">{$parsedNetworks.length} networks found</div>
			<div class="table-wrapper">
				<table>
					<thead>
						<tr>
							<th>CIDR</th>
							<th>Type</th>
							<th>Tags</th>
						</tr>
					</thead>
					<tbody>
						{#each $parsedNetworks as net}
							<tr>
								<td class="mono font-medium">{net.cidr}</td>
								<td>
									<span class="tag {net.addressType === 'RFC1918' ? 'tag-blue' : net.addressType === 'CGNAT' ? 'tag-yellow' : 'tag-green'}">
										{net.addressType}
									</span>
								</td>
								<td>
									{#each net.tags as tag}
										<span class="tag tag-gray mr-1">{tag}</span>
									{/each}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			{#if $analysisResult}
				{#if $analysisResult.overlaps.length > 0}
					<div class="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs">
						<strong class="text-red-700">Overlaps Detected:</strong>
						{#each $analysisResult.overlaps as [a, b]}
							<div class="mono text-red-600 mt-1">{a.cidr} <span class="text-red-400">overlaps</span> {b.cidr}</div>
						{/each}
					</div>
				{:else}
					<div class="mt-3 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
						No overlapping networks detected.
					</div>
				{/if}

				<div class="mt-2 flex gap-3 text-xs text-gray-500">
					<span>Private: <strong>{$analysisResult.summary.private}</strong></span>
					<span>Public: <strong>{$analysisResult.summary.public}</strong></span>
					<span>Hosts: <strong>{$analysisResult.summary.hosts}</strong></span>
					<span>Subnets: <strong>{$analysisResult.summary.subnets}</strong></span>
				</div>
			{/if}
		</div>
	{:else if $configText}
		<div class="text-center text-gray-400 text-xs py-4">
			Click "Parse Config" to extract networks
		</div>
	{:else}
		<div class="text-center text-gray-400 text-xs py-4">
			Paste a router or firewall config to extract network information
		</div>
	{/if}
</div>
