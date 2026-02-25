<script lang="ts">
	import '../app.css';
	import Navbar from '$lib/components/Navbar.svelte';
	import SaveProjectModal from '$lib/components/SaveProjectModal.svelte';
	import LoadProjectModal from '$lib/components/LoadProjectModal.svelte';
	import CopyFeedback from '$lib/components/CopyFeedback.svelte';

	let { children } = $props();
</script>

<div class="min-h-screen flex flex-col">
	<Navbar />
	<main class="flex-1">
		{@render children()}
	</main>
</div>

<SaveProjectModal />
<LoadProjectModal />
<CopyFeedback />
