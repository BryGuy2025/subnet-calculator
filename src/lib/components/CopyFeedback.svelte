<script lang="ts">
	import { copyFeedback } from '$lib/stores';
</script>

{#if $copyFeedback}
	<div class="copy-feedback">{$copyFeedback}</div>
{/if}
