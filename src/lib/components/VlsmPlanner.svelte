<script lang="ts">
	import { vlsmRows, vlsmParentBlock, vlsmPlan, vlsmError, type VlsmRow } from '$lib/stores';
	import { copyToClipboard } from '$lib/stores';
	import { generateVlsmPlan, vlsmPlanToCsv, findSmallestRfc1918Block } from '$lib/vlsm';
	import { downloadFile } from '$lib/projects';

	function addRow() {
		vlsmRows.update((rows) => [
			...rows,
			{ id: String(Date.now()), label: `Subnet ${rows.length + 1}`, hosts: '' }
		]);
	}

	function removeRow(id: string) {
		vlsmRows.update((rows) => rows.filter((r) => r.id !== id));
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
			// Auto-pick smallest RFC1918 block
			const totalHosts = reqs.reduce((sum, r) => sum + r.hostsNeeded, 0);
			const options = findSmallestRfc1918Block(totalHosts * 2); // 2x headroom
			parent = options[0];
			vlsmParentBlock.set(parent);
		}

		try {
			const plan = generateVlsmPlan(parent, reqs);
			vlsmPlan.set(plan);
		} catch (e: any) {
			vlsmError.set(e.message);
		}
	}

	function exportCsv() {
		if ($vlsmPlan) {
			const csv = vlsmPlanToCsv($vlsmPlan);
			downloadFile(csv, 'vlsm-plan.csv', 'text/csv');
		}
	}
</script>

<div class="panel h-full flex flex-col">
	<div class="panel-title">
		<svg viewBox="0 0 24 24" class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" stroke-width="2">
			<path d="M12 2L2 7l10 5 10-5-10-5z"/>
			<path d="M2 17l10 5 10-5"/>
			<path d="M2 12l10 5 10-5"/>
		</svg>
		Quick VLSM Planner
	</div>

	<div class="mb-3">
		<label class="text-xs text-gray-500 font-medium block mb-1">Parent Block (leave empty for auto)</label>
		<input class="input mono text-sm" placeholder="e.g., 10.0.0.0/16" bind:value={$vlsmParentBlock} />
	</div>

	<div class="flex-1 overflow-y-auto space-y-2 mb-3">
		{#each $vlsmRows as row, i (row.id)}
			<div class="flex items-center gap-2">
				<input class="input text-xs w-28" placeholder="Label" bind:value={row.label} />
				<span class="text-xs text-gray-500 whitespace-nowrap">Need:</span>
				<input
					class="input text-xs w-20 mono"
					type="number"
					placeholder="hosts"
					min="1"
					bind:value={row.hosts}
				/>
				<span class="text-xs text-gray-400">hosts</span>
				{#if $vlsmRows.length > 1}
					<button class="text-red-400 hover:text-red-600 p-1" onclick={() => removeRow(row.id)} title="Remove">
						<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2">
							<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
						</svg>
					</button>
				{/if}
			</div>
		{/each}
	</div>

	<div class="flex gap-2 mb-3">
		<button class="btn btn-secondary btn-sm flex-1" onclick={addRow}>+ Add Row</button>
		<button class="btn btn-primary btn-sm flex-1" onclick={generatePlan}>Generate Plan</button>
	</div>

	{#if $vlsmError}
		<p class="error-text">{$vlsmError}</p>
	{/if}

	{#if $vlsmPlan}
		<div class="overflow-y-auto text-xs">
			<div class="text-gray-500 mb-1">
				Parent: <span class="mono font-medium text-gray-700">{$vlsmPlan.parentBlock}</span>
				&middot; {$vlsmPlan.allocatedAddresses}/{$vlsmPlan.totalAddresses} allocated
			</div>
			<div class="table-wrapper">
				<table>
					<thead>
						<tr>
							<th>Label</th>
							<th>Network</th>
							<th>Usable</th>
						</tr>
					</thead>
					<tbody>
						{#each $vlsmPlan.allocations as alloc}
							<tr>
								<td class="font-medium">{alloc.label}</td>
								<td class="mono">{alloc.networkAddress}/{alloc.prefix}</td>
								<td>{alloc.usableHosts}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if $vlsmPlan.leftoverRanges.length > 0}
				<div class="mt-2 text-gray-500">
					<strong>Free:</strong>
					{#each $vlsmPlan.leftoverRanges.slice(0, 3) as lr}
						<span class="mono tag tag-green ml-1">{lr.cidr}</span>
					{/each}
					{#if $vlsmPlan.leftoverRanges.length > 3}
						<span class="text-gray-400">+{$vlsmPlan.leftoverRanges.length - 3} more</span>
					{/if}
				</div>
			{/if}
			<button class="btn btn-secondary btn-sm mt-2 w-full" onclick={exportCsv}>Export CSV</button>
		</div>
	{/if}
</div>
