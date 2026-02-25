<script lang="ts">
	import { subnetInput, subnetResult, subnetError, advancedOpen, advancedFields, copyFeedback } from '$lib/stores';
	import { copyToClipboard } from '$lib/stores';
	import { parseSubnetInput, calculateSubnet, formatSubnetResultText } from '$lib/ip';

	function calculate() {
		subnetError.set('');
		subnetResult.set(null);
		try {
			const parsed = parseSubnetInput($subnetInput);
			const result = calculateSubnet(parsed.ip, parsed.prefix);
			// Attach advanced fields
			result.gateway = $advancedFields.gateway || undefined;
			result.reservedRange = $advancedFields.reservedRange || undefined;
			result.dhcpScope = $advancedFields.dhcpScope || undefined;
			result.notes = $advancedFields.notes || undefined;
			subnetResult.set(result);
		} catch (e: any) {
			subnetError.set(e.message);
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') calculate();
	}

	function copyResults() {
		if ($subnetResult) {
			copyToClipboard(formatSubnetResultText($subnetResult), 'Results copied!');
		}
	}

	const resultRows = [
		{ label: 'Network Address', key: 'networkAddress' },
		{ label: 'Broadcast Address', key: 'broadcastAddress' },
		{ label: 'First Host', key: 'firstHost' },
		{ label: 'Last Host', key: 'lastHost' },
		{ label: 'Usable Hosts', key: 'usableHosts', format: 'number' },
		{ label: 'Subnet Mask', key: 'subnetMask' },
		{ label: 'Wildcard Mask', key: 'wildcardMask' },
		{ label: 'CIDR', key: 'cidr' },
		{ label: 'Binary IP', key: 'binaryIp', mono: true },
		{ label: 'Binary Mask', key: 'binaryMask', mono: true },
		{ label: 'Hex IP', key: 'hexIp', mono: true },
		{ label: 'Hex Mask', key: 'hexMask', mono: true },
		{ label: 'IP Class', key: 'ipClass' },
		{ label: 'Private', key: 'isPrivate', format: 'bool' },
	] as const;
</script>

<div class="panel h-full flex flex-col">
	<div class="panel-title">
		<svg viewBox="0 0 24 24" class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" stroke-width="2">
			<rect x="4" y="4" width="16" height="16" rx="2"/>
			<line x1="4" y1="10" x2="20" y2="10"/>
			<line x1="10" y1="4" x2="10" y2="20"/>
		</svg>
		Subnet Calculator
	</div>

	<!-- Input -->
	<div class="flex gap-2 mb-3">
		<input
			type="text"
			class="input flex-1 mono"
			placeholder='192.168.10.0/24 or 192.168.10.0 255.255.255.0'
			bind:value={$subnetInput}
			onkeydown={handleKeydown}
		/>
		<button class="btn btn-primary shrink-0" onclick={calculate}>Calculate</button>
	</div>

	{#if $subnetError}
		<p class="error-text mb-2">{$subnetError}</p>
	{/if}

	<!-- Advanced Input -->
	<div class="mb-3">
		<button class="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1" onclick={() => advancedOpen.update(v => !v)}>
			<svg viewBox="0 0 24 24" class="w-3 h-3 transition-transform {$advancedOpen ? 'rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2">
				<polyline points="9,6 15,12 9,18"/>
			</svg>
			Advanced Input
		</button>
		{#if $advancedOpen}
			<div class="grid grid-cols-2 gap-2 mt-2">
				<input class="input text-xs" placeholder="Gateway (e.g., 192.168.10.1)" bind:value={$advancedFields.gateway} />
				<input class="input text-xs" placeholder="Reserved range" bind:value={$advancedFields.reservedRange} />
				<input class="input text-xs" placeholder="DHCP scope" bind:value={$advancedFields.dhcpScope} />
				<input class="input text-xs" placeholder="Notes" bind:value={$advancedFields.notes} />
			</div>
		{/if}
	</div>

	<!-- Results -->
	{#if $subnetResult}
		<div class="flex-1 overflow-y-auto">
			<div class="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
				{#each resultRows as row}
					<div class="flex justify-between py-1 border-b border-gray-100">
						<span class="text-gray-500 text-xs font-medium">{row.label}</span>
						<span class="font-medium {row.mono ? 'mono text-xs' : ''}" class:text-green-600={row.key === 'usableHosts'}>
							{#if row.format === 'number'}
								{($subnetResult as any)[row.key].toLocaleString()}
							{:else if row.format === 'bool'}
								{($subnetResult as any)[row.key] ? 'Yes (RFC1918)' : 'No (Public)'}
							{:else}
								{($subnetResult as any)[row.key]}
							{/if}
						</span>
					</div>
				{/each}
			</div>

			{#if $subnetResult.gateway || $subnetResult.notes}
				<div class="mt-3 p-2 bg-blue-50 rounded text-xs">
					{#if $subnetResult.gateway}<div><strong>Gateway:</strong> {$subnetResult.gateway}</div>{/if}
					{#if $subnetResult.dhcpScope}<div><strong>DHCP:</strong> {$subnetResult.dhcpScope}</div>{/if}
					{#if $subnetResult.notes}<div><strong>Notes:</strong> {$subnetResult.notes}</div>{/if}
				</div>
			{/if}

			<button class="btn btn-secondary btn-sm mt-3 w-full" onclick={copyResults}>
				<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2">
					<rect x="9" y="9" width="13" height="13" rx="2"/>
					<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
				</svg>
				Copy Results
			</button>
		</div>
	{:else if !$subnetError}
		<div class="flex-1 flex items-center justify-center text-gray-400 text-sm">
			Enter a subnet to see results
		</div>
	{/if}
</div>
