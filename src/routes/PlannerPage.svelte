<script lang="ts">
	import { vlsmRows, vlsmParentBlock, vlsmPlan, vlsmError, type VlsmRow } from '$lib/stores';
	import { copyToClipboard } from '$lib/stores';
	import { generateVlsmPlan, vlsmPlanToCsv, findSmallestRfc1918Block, prefixForHosts } from '$lib/vlsm';
	import { downloadFile, exportCsv } from '$lib/projects';
	import SubnetVisualization from '$lib/components/SubnetVisualization.svelte';

	let showRfc1918Options = $state(false);
	let rfc1918Options = $state<string[]>([]);

	function addRow() {
		vlsmRows.update((rows) => [
			...rows,
			{ id: String(Date.now()), label: `Subnet ${rows.length + 1}`, hosts: '' }
		]);
	}

	function removeRow(id: string) {
		vlsmRows.update((rows) => rows.filter((r) => r.id !== id));
	}

	function suggestParent() {
		const reqs = $vlsmRows.filter((r) => r.hosts && parseInt(r.hosts) > 0);
		if (reqs.length === 0) return;
		const totalHosts = reqs.reduce((sum, r) => sum + parseInt(r.hosts), 0);
		rfc1918Options = findSmallestRfc1918Block(totalHosts * 2);
		showRfc1918Options = true;
	}

	function selectParent(cidr: string) {
		vlsmParentBlock.set(cidr);
		showRfc1918Options = false;
	}

	function generatePlan() {
		vlsmError.set('');
		vlsmPlan.set(null);

		const reqs = $vlsmRows
			.filter((r) => r.hosts && parseInt(r.hosts) > 0)
			.map((r) => ({ id: r.id, label: r.label, hostsNeeded: parseInt(r.hosts) }));

		if (reqs.length === 0) {
			vlsmError.set('Add at least one host requirement');
			return;
		}

		let parent = $vlsmParentBlock.trim();
		if (!parent) {
			suggestParent();
			return;
		}

		try {
			const plan = generateVlsmPlan(parent, reqs);
			vlsmPlan.set(plan);
		} catch (e: any) {
			vlsmError.set(e.message);
		}
	}

	function exportPlanCsv() {
		if ($vlsmPlan) {
			downloadFile(vlsmPlanToCsv($vlsmPlan), 'vlsm-plan.csv', 'text/csv');
		}
	}
</script>

<div class="max-w-[1600px] mx-auto p-4">
	<div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
		<!-- Left: Configuration -->
		<div class="panel lg:col-span-1">
			<div class="panel-title">
				<svg viewBox="0 0 24 24" class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M12 2L2 7l10 5 10-5-10-5z"/>
					<path d="M2 17l10 5 10-5"/>
					<path d="M2 12l10 5 10-5"/>
				</svg>
				VLSM Subnet Planner
			</div>

			<div class="mb-4">
				<label class="text-sm text-gray-600 block mb-1 font-medium">Parent Block</label>
				<div class="flex gap-2">
					<input class="input mono" placeholder="e.g., 10.0.0.0/16" bind:value={$vlsmParentBlock} />
					<button class="btn btn-secondary btn-sm shrink-0" onclick={suggestParent}>Suggest</button>
				</div>
				{#if showRfc1918Options}
					<div class="mt-2 p-2 bg-blue-50 rounded">
						<p class="text-xs text-blue-700 mb-2">Suggested RFC1918 blocks:</p>
						<div class="flex flex-wrap gap-2">
							{#each rfc1918Options as opt}
								<button class="tag tag-blue cursor-pointer hover:bg-blue-200 mono" onclick={() => selectParent(opt)}>
									{opt}
								</button>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<div class="mb-4">
				<label class="text-sm text-gray-600 block mb-2 font-medium">Subnet Requirements</label>
				<div class="space-y-2">
					{#each $vlsmRows as row, i (row.id)}
						<div class="flex items-center gap-2 p-2 bg-gray-50 rounded">
							<span class="text-xs text-gray-400 w-6">{i + 1}.</span>
							<input class="input text-sm flex-1" placeholder="Label" bind:value={row.label} />
							<input class="input text-sm w-24 mono" type="number" placeholder="Hosts" min="1" bind:value={row.hosts} />
							{#if row.hosts}
								<span class="text-xs text-gray-400 whitespace-nowrap">/{prefixForHosts(parseInt(row.hosts) || 0)}</span>
							{/if}
							{#if $vlsmRows.length > 1}
								<button class="text-red-400 hover:text-red-600" onclick={() => removeRow(row.id)}>
									<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
										<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
									</svg>
								</button>
							{/if}
						</div>
					{/each}
				</div>
				<button class="btn btn-secondary btn-sm w-full mt-2" onclick={addRow}>+ Add Subnet</button>
			</div>

			{#if $vlsmError}
				<p class="error-text mb-3">{$vlsmError}</p>
			{/if}

			<button class="btn btn-primary w-full" onclick={generatePlan}>Generate VLSM Plan</button>
		</div>

		<!-- Right: Results -->
		<div class="lg:col-span-2 space-y-4">
			{#if $vlsmPlan}
				<div class="panel">
					<div class="panel-title">
						Allocation Results
						<span class="ml-auto text-xs font-normal text-gray-500">
							Parent: {$vlsmPlan.parentBlock} &middot;
							{$vlsmPlan.allocatedAddresses}/{$vlsmPlan.totalAddresses} allocated &middot;
							{$vlsmPlan.remainingAddresses} remaining
						</span>
					</div>

					<!-- Utilization bar -->
					<div class="mb-4">
						<div class="w-full bg-gray-200 rounded-full h-3">
							<div
								class="h-3 rounded-full transition-all {($vlsmPlan.allocatedAddresses / $vlsmPlan.totalAddresses) > 0.9 ? 'bg-red-500' : ($vlsmPlan.allocatedAddresses / $vlsmPlan.totalAddresses) > 0.7 ? 'bg-yellow-500' : 'bg-green-500'}"
								style="width: {Math.min(($vlsmPlan.allocatedAddresses / $vlsmPlan.totalAddresses) * 100, 100)}%"
							></div>
						</div>
						<div class="text-xs text-gray-500 mt-1 text-right">
							{(($vlsmPlan.allocatedAddresses / $vlsmPlan.totalAddresses) * 100).toFixed(1)}% utilized
						</div>
					</div>

					<div class="table-wrapper">
						<table>
							<thead>
								<tr>
									<th>Label</th>
									<th>Network</th>
									<th>First Host</th>
									<th>Last Host</th>
									<th>Broadcast</th>
									<th>Usable</th>
									<th>Needed</th>
								</tr>
							</thead>
							<tbody>
								{#each $vlsmPlan.allocations as alloc}
									<tr>
										<td class="font-medium">{alloc.label}</td>
										<td class="mono">{alloc.networkAddress}/{alloc.prefix}</td>
										<td class="mono text-gray-600">{alloc.firstHost}</td>
										<td class="mono text-gray-600">{alloc.lastHost}</td>
										<td class="mono text-gray-600">{alloc.broadcastAddress}</td>
										<td class="text-green-600 font-medium">{alloc.usableHosts}</td>
										<td class="text-gray-500">{alloc.hostsNeeded}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					{#if $vlsmPlan.leftoverRanges.length > 0}
						<div class="mt-4">
							<h4 class="text-sm font-medium text-gray-700 mb-2">Remaining Free Space</h4>
							<div class="flex flex-wrap gap-2">
								{#each $vlsmPlan.leftoverRanges as lr}
									<span class="tag tag-green mono">{lr.cidr} ({lr.size} addr)</span>
								{/each}
							</div>
						</div>
					{/if}

					<div class="flex gap-2 mt-4">
						<button class="btn btn-secondary btn-sm" onclick={exportPlanCsv}>Export CSV</button>
						<button class="btn btn-secondary btn-sm" onclick={() => {
							if ($vlsmPlan) copyToClipboard(vlsmPlanToCsv($vlsmPlan), 'Plan copied!');
						}}>Copy</button>
					</div>
				</div>
			{:else}
				<div class="panel">
					<div class="text-center text-gray-400 py-16">
						<svg viewBox="0 0 24 24" class="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" stroke-width="1">
							<path d="M12 2L2 7l10 5 10-5-10-5z"/>
							<path d="M2 17l10 5 10-5"/>
							<path d="M2 12l10 5 10-5"/>
						</svg>
						<p>Configure your subnet requirements and generate a plan</p>
						<p class="text-xs mt-1">Add host counts for each subnet you need</p>
					</div>
				</div>
			{/if}

			<!-- Visualization below results -->
			<SubnetVisualization />
		</div>
	</div>
</div>
