<script lang="ts">
	import { forecastSettings, forecastResult } from '$lib/stores';
	import type { ForecastResult, ForecastPoint } from '$lib/stores';

	function runForecast() {
		const s = $forecastSettings;
		const points: ForecastPoint[] = [];
		const now = new Date();
		let used = s.currentUsed;

		for (let month = 0; month <= 36; month++) {
			const date = new Date(now);
			date.setMonth(date.getMonth() + month);
			const dateStr = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
			const utilization = s.totalCapacity > 0 ? (used / s.totalCapacity) * 100 : 0;

			points.push({ month, date: dateStr, used: Math.round(used), capacity: s.totalCapacity, utilization });

			if (s.growthMode === 'percent') {
				used *= 1 + s.growthRatePercent / 100;
			} else {
				used += s.devicesPerMonth;
			}
		}

		// Find threshold dates
		const thresholdDates = s.thresholds.map((threshold) => {
			const point = points.find((p) => p.utilization >= threshold);
			return {
				threshold,
				date: point?.date || 'Beyond 3 years',
				month: point?.month ?? -1
			};
		});

		// Exhaustion
		const exhaustionPoint = points.find((p) => p.used >= s.totalCapacity);

		// Suggestions
		const suggestions: string[] = [];
		const currentUtil = s.totalCapacity > 0 ? (s.currentUsed / s.totalCapacity) * 100 : 0;
		if (currentUtil > 80) {
			suggestions.push('Expand to a larger subnet (e.g., from /24 to /23)');
			suggestions.push('Split subnet and redistribute hosts');
		} else if (currentUtil > 60) {
			suggestions.push('Plan for growth: consider expanding subnet size');
			suggestions.push('Add a secondary DHCP scope');
		}
		if (exhaustionPoint && exhaustionPoint.month < 12) {
			suggestions.push('URGENT: Exhaustion within 12 months - immediate action needed');
		}

		forecastResult.set({
			points,
			thresholdDates,
			exhaustionDate: exhaustionPoint?.date || null,
			exhaustionMonth: exhaustionPoint?.month ?? null,
			suggestions
		});
	}

	// SVG Chart dimensions
	const chartW = 500;
	const chartH = 200;
	const pad = { top: 20, right: 20, bottom: 30, left: 45 };
	const innerW = chartW - pad.left - pad.right;
	const innerH = chartH - pad.top - pad.bottom;

	function getChartPath(points: ForecastPoint[]): string {
		if (points.length === 0) return '';
		const maxMonth = points[points.length - 1].month || 1;
		return points
			.map((p, i) => {
				const x = pad.left + (p.month / maxMonth) * innerW;
				const y = pad.top + innerH - (Math.min(p.utilization, 100) / 100) * innerH;
				return `${i === 0 ? 'M' : 'L'}${x},${y}`;
			})
			.join(' ');
	}

	function getAreaPath(points: ForecastPoint[]): string {
		if (points.length === 0) return '';
		const maxMonth = points[points.length - 1].month || 1;
		const linePath = points
			.map((p, i) => {
				const x = pad.left + (p.month / maxMonth) * innerW;
				const y = pad.top + innerH - (Math.min(p.utilization, 100) / 100) * innerH;
				return `${i === 0 ? 'M' : 'L'}${x},${y}`;
			})
			.join(' ');
		const lastX = pad.left + innerW;
		const firstX = pad.left;
		const bottomY = pad.top + innerH;
		return `${linePath} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
	}

	// Auto-run on mount
	$effect(() => {
		runForecast();
	});
</script>

<div class="panel h-full flex flex-col">
	<div class="panel-title">
		<svg viewBox="0 0 24 24" class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" stroke-width="2">
			<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
		</svg>
		Growth Forecast
	</div>

	<!-- Warning Banner -->
	{#if $forecastResult}
		{@const nearThreshold = $forecastResult.thresholdDates.find(t => t.month >= 0 && t.month <= 6)}
		{#if nearThreshold}
			<div class="bg-red-50 border border-red-200 rounded p-2 mb-3 text-xs text-red-700 flex items-center gap-2">
				<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
					<line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
				</svg>
				<span><strong>{nearThreshold.threshold}% utilization projected by {nearThreshold.date}</strong></span>
			</div>
		{/if}
	{/if}

	<!-- Input Controls -->
	<div class="grid grid-cols-2 gap-2 mb-3 text-xs">
		<div>
			<label class="text-gray-500 block mb-0.5">Used IPs</label>
			<input type="number" class="input text-xs" bind:value={$forecastSettings.currentUsed} onchange={runForecast} />
		</div>
		<div>
			<label class="text-gray-500 block mb-0.5">Total Capacity</label>
			<input type="number" class="input text-xs" bind:value={$forecastSettings.totalCapacity} onchange={runForecast} />
		</div>
		<div>
			<label class="text-gray-500 block mb-0.5">Growth Mode</label>
			<select class="input text-xs" bind:value={$forecastSettings.growthMode} onchange={runForecast}>
				<option value="percent">% per month</option>
				<option value="devices">Devices/month</option>
			</select>
		</div>
		<div>
			<label class="text-gray-500 block mb-0.5">
				{$forecastSettings.growthMode === 'percent' ? 'Growth %/mo' : 'Devices/mo'}
			</label>
			{#if $forecastSettings.growthMode === 'percent'}
				<input type="number" class="input text-xs" step="0.5" bind:value={$forecastSettings.growthRatePercent} onchange={runForecast} />
			{:else}
				<input type="number" class="input text-xs" bind:value={$forecastSettings.devicesPerMonth} onchange={runForecast} />
			{/if}
		</div>
	</div>

	<!-- Chart -->
	{#if $forecastResult}
		<div class="flex-1 min-h-0">
			<svg viewBox="0 0 {chartW} {chartH}" class="w-full h-full max-h-[220px]" preserveAspectRatio="xMidYMid meet">
				<!-- Grid lines -->
				{#each [0, 25, 50, 75, 100] as pct}
					{@const y = pad.top + innerH - (pct / 100) * innerH}
					<line x1={pad.left} y1={y} x2={pad.left + innerW} y2={y} stroke="#e5e7eb" stroke-width="0.5" />
					<text x={pad.left - 5} y={y + 3} text-anchor="end" fill="#9ca3af" font-size="8">{pct}%</text>
				{/each}

				<!-- Threshold lines -->
				{#each $forecastSettings.thresholds as threshold}
					{@const y = pad.top + innerH - (threshold / 100) * innerH}
					<line x1={pad.left} y1={y} x2={pad.left + innerW} y2={y} stroke={threshold >= 90 ? '#ef4444' : threshold >= 80 ? '#f59e0b' : '#3b82f6'} stroke-width="1" stroke-dasharray="4,4" />
				{/each}

				<!-- Area fill -->
				<path d={getAreaPath($forecastResult.points)} fill="url(#gradient)" opacity="0.3" />

				<!-- Line -->
				<path d={getChartPath($forecastResult.points)} fill="none" stroke="#3b82f6" stroke-width="2" />

				<!-- Gradient -->
				<defs>
					<linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stop-color="#3b82f6" />
						<stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
					</linearGradient>
				</defs>

				<!-- X-axis labels -->
				{#each [0, 6, 12, 18, 24, 30, 36] as m}
					{@const x = pad.left + (m / 36) * innerW}
					<text x={x} y={chartH - 5} text-anchor="middle" fill="#9ca3af" font-size="7">
						{$forecastResult.points[m]?.date || ''}
					</text>
				{/each}
			</svg>
		</div>

		<!-- Threshold dates -->
		<div class="mt-2 space-y-1 text-xs">
			{#each $forecastResult.thresholdDates as td}
				<div class="flex justify-between">
					<span class="text-gray-500">{td.threshold}% utilization:</span>
					<span class="font-medium {td.month >= 0 && td.month <= 6 ? 'text-red-600' : td.month <= 12 ? 'text-yellow-600' : 'text-gray-700'}">{td.date}</span>
				</div>
			{/each}
			{#if $forecastResult.exhaustionDate}
				<div class="flex justify-between font-bold">
					<span class="text-red-600">Exhaustion:</span>
					<span class="text-red-600">{$forecastResult.exhaustionDate}</span>
				</div>
			{/if}
		</div>

		<!-- Suggestions -->
		{#if $forecastResult.suggestions.length > 0}
			<div class="mt-2 p-2 bg-blue-50 rounded text-xs">
				<div class="font-medium text-blue-800 mb-1">Suggestions:</div>
				{#each $forecastResult.suggestions as suggestion}
					<div class="text-blue-700">&bull; {suggestion}</div>
				{/each}
			</div>
			<button class="btn btn-primary btn-sm mt-2 w-full" onclick={() => {/* could navigate to planner */}}>
				Plan: Expand Subnets
			</button>
		{/if}
	{/if}
</div>
