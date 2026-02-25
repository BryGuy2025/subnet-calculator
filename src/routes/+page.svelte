<script lang="ts">
	import { activeTab } from '$lib/stores';
	import Dashboard from './Dashboard.svelte';
	import PlannerPage from './PlannerPage.svelte';
	import SummarizePage from './SummarizePage.svelte';
	import ForecastPage from './ForecastPage.svelte';
</script>

<svelte:head>
	<title>Ultimate Subnet Calculator</title>
	<meta name="description" content="The best subnet calculator on the internet. Fast, powerful, and practical for real network operations." />
</svelte:head>

{#if $activeTab === 'dashboard'}
	<Dashboard />
{:else if $activeTab === 'planner'}
	<PlannerPage />
{:else if $activeTab === 'summarize'}
	<SummarizePage />
{:else if $activeTab === 'forecast'}
	<ForecastPage />
{/if}
