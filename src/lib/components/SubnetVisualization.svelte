<script lang="ts">
	import { vizRoot } from '$lib/stores';
	import { ipToUint32, uint32ToIp, prefixToMask } from '$lib/ip';
	import type { VisualizationNode } from '$lib/projects';

	let rootCidr = $state('192.168.1.0/24');
	let error = $state('');

	function initTree() {
		error = '';
		try {
			const [ipStr, prefixStr] = rootCidr.split('/');
			const prefix = parseInt(prefixStr);
			if (prefix < 0 || prefix > 30) throw new Error('Prefix must be 0-30 for splitting');
			const ip = ipToUint32(ipStr);
			const mask = prefixToMask(prefix);
			const network = (ip & mask) >>> 0;
			vizRoot.set({
				cidr: `${uint32ToIp(network)}/${prefix}`,
				label: 'Root',
				reserved: false,
				children: []
			});
		} catch (e: any) {
			error = e.message;
		}
	}

	function splitNode(node: VisualizationNode) {
		const [ipStr, prefixStr] = node.cidr.split('/');
		const prefix = parseInt(prefixStr);
		if (prefix >= 31) return; // Can't split further
		const newPrefix = prefix + 1;
		const ip = ipToUint32(ipStr);
		const halfSize = Math.pow(2, 32 - newPrefix);

		node.children = [
			{ cidr: `${uint32ToIp(ip)}/${newPrefix}`, label: '', reserved: false, children: [] },
			{ cidr: `${uint32ToIp((ip + halfSize) >>> 0)}/${newPrefix}`, label: '', reserved: false, children: [] }
		];
		vizRoot.set($vizRoot); // trigger reactivity
	}

	function joinNode(node: VisualizationNode) {
		node.children = [];
		vizRoot.set($vizRoot);
	}

	function toggleReserve(node: VisualizationNode) {
		node.reserved = !node.reserved;
		vizRoot.set($vizRoot);
	}

	function renameNode(node: VisualizationNode, name: string) {
		node.label = name;
		vizRoot.set($vizRoot);
	}

	function getHostCount(cidr: string): number {
		const prefix = parseInt(cidr.split('/')[1]);
		if (prefix === 32) return 1;
		if (prefix === 31) return 2;
		return Math.pow(2, 32 - prefix) - 2;
	}
</script>

<div class="panel h-full flex flex-col">
	<div class="panel-title">
		<svg viewBox="0 0 24 24" class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" stroke-width="2">
			<circle cx="12" cy="5" r="3"/>
			<line x1="12" y1="8" x2="12" y2="13"/>
			<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/>
			<line x1="12" y1="13" x2="6" y2="15"/><line x1="12" y1="13" x2="18" y2="15"/>
		</svg>
		Subnet Visualization
	</div>

	{#if !$vizRoot}
		<div class="flex gap-2 mb-3">
			<input class="input mono text-sm flex-1" placeholder="192.168.1.0/24" bind:value={rootCidr} />
			<button class="btn btn-primary btn-sm" onclick={initTree}>Create Tree</button>
		</div>
		{#if error}
			<p class="error-text">{error}</p>
		{/if}
		<div class="flex-1 flex items-center justify-center text-gray-400 text-sm">
			Enter a parent network to start visualizing
		</div>
	{:else}
		<div class="flex justify-between items-center mb-3">
			<span class="text-xs text-gray-500">Root: <span class="mono font-medium">{$vizRoot.cidr}</span></span>
			<button class="btn btn-secondary btn-sm" onclick={() => vizRoot.set(null)}>Reset</button>
		</div>
		<div class="flex-1 overflow-y-auto">
			{#snippet nodeView(node: VisualizationNode, depth: number)}
				<div class="ml-{Math.min(depth * 3, 12)}" style="margin-left: {depth * 16}px">
					<div class="flex items-center gap-1.5 py-1 group">
						<!-- Expand indicator -->
						{#if node.children.length > 0}
							<span class="text-gray-400 text-xs">&#9660;</span>
						{:else}
							<span class="text-gray-300 text-xs">&#9654;</span>
						{/if}

						<!-- CIDR -->
						<span class="mono text-xs font-medium {node.reserved ? 'text-yellow-600' : 'text-gray-800'}">
							{node.cidr}
						</span>

						<!-- Label -->
						{#if node.label}
							<span class="tag tag-blue text-xs">{node.label}</span>
						{/if}

						<!-- Host count -->
						<span class="text-xs text-gray-400">{getHostCount(node.cidr)} hosts</span>

						{#if node.reserved}
							<span class="tag tag-yellow">Reserved</span>
						{/if}

						<!-- Actions -->
						<div class="hidden group-hover:flex items-center gap-1 ml-auto">
							{#if node.children.length === 0}
								<button class="btn btn-sm btn-secondary py-0 text-xs" onclick={() => splitNode(node)}>Split</button>
								<button class="btn btn-sm py-0 text-xs {node.reserved ? 'bg-yellow-100' : 'btn-secondary'}" onclick={() => toggleReserve(node)}>
									{node.reserved ? 'Unreserve' : 'Reserve'}
								</button>
							{:else}
								<button class="btn btn-sm btn-secondary py-0 text-xs" onclick={() => joinNode(node)}>Join</button>
							{/if}
							<input
								class="input text-xs w-24 py-0"
								placeholder="Name"
								value={node.label}
								oninput={(e) => renameNode(node, (e.target as HTMLInputElement).value)}
							/>
						</div>
					</div>
					{#each node.children as child}
						{@render nodeView(child, depth + 1)}
					{/each}
				</div>
			{/snippet}
			{@render nodeView($vizRoot, 0)}
		</div>
	{/if}
</div>
