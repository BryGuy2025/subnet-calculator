<script lang="ts">
	import SubnetCalculator from '$lib/components/SubnetCalculator.svelte';
	import VlsmPlanner from '$lib/components/VlsmPlanner.svelte';
	import ConfigParser from '$lib/components/ConfigParser.svelte';
	import SummaryAcl from '$lib/components/SummaryAcl.svelte';
	import SubnetVisualization from '$lib/components/SubnetVisualization.svelte';
	import GrowthForecast from '$lib/components/GrowthForecast.svelte';
</script>

<div class="max-w-[1600px] mx-auto p-4">
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
		<!-- Row 1 -->
		<div class="min-h-[400px]">
			<SubnetCalculator />
		</div>
		<div class="min-h-[400px]">
			<VlsmPlanner />
		</div>

		<!-- Row 2 -->
		<div class="min-h-[400px]">
			<ConfigParser />
		</div>
		<div class="min-h-[400px]">
			<SummaryAcl />
		</div>

		<!-- Row 3 -->
		<div class="min-h-[380px]">
			<SubnetVisualization />
		</div>
		<div class="min-h-[380px]">
			<GrowthForecast />
		</div>
	</div>
</div>
