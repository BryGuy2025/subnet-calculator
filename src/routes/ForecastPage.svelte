<script lang="ts">
	import { forecastSettings, forecastResult, activeTab } from '$lib/stores';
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

			points.push({
				month,
				date: dateStr,
				used: Math.round(used),
				capacity: s.totalCapacity,
				utilization
			});

			if (s.growthMode === 'percent') {
				used *= 1 + s.growthRatePercent / 100;
			} else {
				used += s.devicesPerMonth;
			}
		}

		const thresholdDates = s.thresholds.map((threshold) => {
			const point = points.find((p) => p.utilization >= threshold);
			return { threshold, date: point?.date || 'Beyond 3 years', month: point?.month ?? -1 };
		});

		const exhaustionPoint = points.find((p) => p.used >= s.totalCapacity);

		const suggestions: string[] = [];
		const currentUtil = s.totalCapacity > 0 ? (s.currentUsed / s.totalCapacity) * 100 : 0;
		if (currentUtil > 80) {
			suggestions.push('CRITICAL: Expand to a larger subnet immediately');
			suggestions.push('Split subnet and redistribute hosts across VLANs');
			suggestions.push('Implement stricter DHCP lease times to reclaim unused IPs');
		} else if (currentUtil > 60) {
			suggestions.push('Plan for growth: consider expanding subnet size');
			suggestions.push('Add a secondary DHCP scope on a new subnet');
			suggestions.push('Review for stale leases and unused reservations');
		} else {
			suggestions.push('Current utilization is healthy');
			suggestions.push('Consider reserving address blocks for future growth');
		}
		if (exhaustionPoint && exhaustionPoint.month < 12) {
			suggestions.unshift('URGENT: Exhaustion within 12 months - take action now');
		}

		forecastResult.set({
			points,
			thresholdDates,
			exhaustionDate: exhaustionPoint?.date || null,
			exhaustionMonth: exhaustionPoint?.month ?? null,
			suggestions
		});
	}

	// Chart dimensions
	const chartW = 800;
	const chartH = 350;
	const pad = { top: 30, right: 40, bottom: 50, left: 60 };
	const innerW = chartW - pad.left - pad.right;
	const innerH = chartH - pad.top - pad.bottom;

	function getX(month: number): number {
		return pad.left + (month / 36) * innerW;
	}

	function getY(utilization: number): number {
		return pad.top + innerH - (Math.min(utilization, 120) / 120) * innerH;
	}

	function getLinePath(points: ForecastPoint[]): string {
		return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${getX(p.month)},${getY(p.utilization)}`).join(' ');
	}

	function getAreaPath(points: ForecastPoint[]): string {
		const line = getLinePath(points);
		return `${line} L${getX(36)},${getY(0)} L${getX(0)},${getY(0)} Z`;
	}

	let utilPct = $derived(
		$forecastSettings.totalCapacity > 0
			? ($forecastSettings.currentUsed / $forecastSettings.totalCapacity) * 100
			: 0
	);

	$effect(() => {
		runForecast();
	});
</script>

<div class="max-w-[1600px] mx-auto p-4">
	<div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
		<!-- Left: Controls -->
		<div class="panel">
			<div class="panel-title">
				<svg viewBox="0 0 24 24" class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" stroke-width="2">
					<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
				</svg>
				Forecast Settings
			</div>

			<div class="space-y-4">
				<div>
					<label class="text-sm text-gray-600 block mb-1">Current Used IPs</label>
					<input type="number" class="input" bind:value={$forecastSettings.currentUsed} onchange={runForecast} />
				</div>

				<div>
					<label class="text-sm text-gray-600 block mb-1">Total Capacity</label>
					<input type="number" class="input" bind:value={$forecastSettings.totalCapacity} onchange={runForecast} />
					<p class="text-xs text-gray-400 mt-1">For /24 = 254, /23 = 510, /22 = 1022</p>
				</div>

				<div>
					<label class="text-sm text-gray-600 block mb-1">Reserved IPs</label>
					<input type="number" class="input" bind:value={$forecastSettings.reservedIps} onchange={runForecast} />
				</div>

				<hr class="border-gray-200" />

				<div>
					<label class="text-sm text-gray-600 block mb-1">Growth Mode</label>
					<select class="input" bind:value={$forecastSettings.growthMode} onchange={runForecast}>
						<option value="percent">Percentage per month</option>
						<option value="devices">Fixed devices per month</option>
					</select>
				</div>

				{#if $forecastSettings.growthMode === 'percent'}
					<div>
						<label class="text-sm text-gray-600 block mb-1">Growth Rate (%/month)</label>
						<input type="number" class="input" step="0.5" min="0" bind:value={$forecastSettings.growthRatePercent} onchange={runForecast} />
					</div>
				{:else}
					<div>
						<label class="text-sm text-gray-600 block mb-1">New Devices/Month</label>
						<input type="number" class="input" min="0" bind:value={$forecastSettings.devicesPerMonth} onchange={runForecast} />
					</div>
				{/if}

				<hr class="border-gray-200" />

				<div>
					<label class="text-sm text-gray-600 block mb-1">Alert Thresholds (%)</label>
					<div class="flex gap-2">
						{#each $forecastSettings.thresholds as _, i}
							<input type="number" class="input text-center" min="1" max="100" bind:value={$forecastSettings.thresholds[i]} onchange={runForecast} />
						{/each}
					</div>
				</div>

				<button class="btn btn-primary w-full" onclick={runForecast}>Update Forecast</button>
			</div>
		</div>

		<!-- Right: Chart & Results -->
		<div class="lg:col-span-3 space-y-4">
			{#if $forecastResult}
				<!-- Warning Banner -->
				{@const urgent = $forecastResult.thresholdDates.find(t => t.month >= 0 && t.month <= 12)}
				{#if urgent}
					<div class="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-center gap-3">
						<svg viewBox="0 0 24 24" class="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
							<line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
						</svg>
						<div>
							<div class="font-bold text-red-800">Capacity Warning</div>
							<div class="text-sm text-red-700">Projected {urgent.threshold}% utilization by {urgent.date}</div>
						</div>
						<button class="btn btn-sm bg-red-600 text-white ml-auto" onclick={() => activeTab.set('planner')}>Plan: Expand Subnets</button>
					</div>
				{/if}

				<!-- Chart -->
				<div class="panel">
					<div class="panel-title">Utilization Over Time (36 months)</div>
					<svg viewBox="0 0 {chartW} {chartH}" class="w-full" preserveAspectRatio="xMidYMid meet">
						<!-- Background -->
						<rect x={pad.left} y={pad.top} width={innerW} height={innerH} fill="#fafbfc" rx="4"/>

						<!-- Grid lines -->
						{#each [0, 20, 40, 60, 80, 100] as pct}
							{@const y = getY(pct)}
							<line x1={pad.left} y1={y} x2={pad.left + innerW} y2={y} stroke="#e5e7eb" stroke-width="0.5" />
							<text x={pad.left - 8} y={y + 4} text-anchor="end" fill="#9ca3af" font-size="10">{pct}%</text>
						{/each}

						<!-- Threshold lines -->
						{#each $forecastSettings.thresholds as threshold}
							{@const y = getY(threshold)}
							{@const color = threshold >= 90 ? '#ef4444' : threshold >= 80 ? '#f59e0b' : '#3b82f6'}
							<line x1={pad.left} y1={y} x2={pad.left + innerW} y2={y} stroke={color} stroke-width="1.5" stroke-dasharray="6,4" />
							<text x={pad.left + innerW + 5} y={y + 4} fill={color} font-size="9" font-weight="600">{threshold}%</text>
						{/each}

						<!-- Area -->
						<defs>
							<linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" stop-color="#3b82f6" stop-opacity="0.3"/>
								<stop offset="100%" stop-color="#3b82f6" stop-opacity="0.02"/>
							</linearGradient>
						</defs>
						<path d={getAreaPath($forecastResult.points)} fill="url(#chartGrad)" />

						<!-- Line -->
						<path d={getLinePath($forecastResult.points)} fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />

						<!-- Data points (every 3 months) -->
						{#each $forecastResult.points.filter((_, i) => i % 3 === 0) as point}
							<circle cx={getX(point.month)} cy={getY(point.utilization)} r="3.5" fill="white" stroke="#3b82f6" stroke-width="2" />
						{/each}

						<!-- X-axis labels -->
						{#each [0, 6, 12, 18, 24, 30, 36] as m}
							<text x={getX(m)} y={chartH - 15} text-anchor="middle" fill="#9ca3af" font-size="10">
								{$forecastResult.points[m]?.date || ''}
							</text>
						{/each}

						<!-- Axis labels -->
						<text x={chartW / 2} y={chartH - 2} text-anchor="middle" fill="#6b7280" font-size="11">Month</text>
						<text x={12} y={chartH / 2} text-anchor="middle" fill="#6b7280" font-size="11" transform="rotate(-90 12 {chartH / 2})">Utilization %</text>
					</svg>
				</div>

				<!-- Summary Cards -->
				<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
					<!-- Threshold Dates -->
					<div class="panel">
						<div class="panel-title text-sm">Threshold Projections</div>
						<div class="space-y-2">
							{#each $forecastResult.thresholdDates as td}
								{@const color = td.month >= 0 && td.month <= 6 ? 'text-red-600' : td.month >= 0 && td.month <= 12 ? 'text-yellow-600' : 'text-gray-700'}
								<div class="flex justify-between items-center py-1 border-b border-gray-100">
									<span class="text-sm text-gray-600">{td.threshold}%</span>
									<span class="text-sm font-semibold {color}">{td.date}</span>
								</div>
							{/each}
							{#if $forecastResult.exhaustionDate}
								<div class="flex justify-between items-center py-1 bg-red-50 px-2 rounded -mx-2">
									<span class="text-sm font-bold text-red-700">100% (Full)</span>
									<span class="text-sm font-bold text-red-700">{$forecastResult.exhaustionDate}</span>
								</div>
							{/if}
						</div>
					</div>

					<!-- Current Status -->
					<div class="panel">
						<div class="panel-title text-sm">Current Status</div>
						<div class="text-3xl font-bold text-center mb-2 {utilPct > 80 ? 'text-red-600' : utilPct > 60 ? 'text-yellow-600' : 'text-green-600'}">
							{utilPct.toFixed(1)}%
						</div>
						<div class="w-full bg-gray-200 rounded-full h-4 mb-3">
							<div
								class="h-4 rounded-full transition-all {utilPct > 80 ? 'bg-red-500' : utilPct > 60 ? 'bg-yellow-500' : 'bg-green-500'}"
								style="width: {Math.min(utilPct, 100)}%"
							></div>
						</div>
						<div class="text-xs text-gray-500 space-y-1">
							<div class="flex justify-between"><span>Used:</span><strong>{$forecastSettings.currentUsed}</strong></div>
							<div class="flex justify-between"><span>Reserved:</span><strong>{$forecastSettings.reservedIps}</strong></div>
							<div class="flex justify-between"><span>Available:</span><strong>{$forecastSettings.totalCapacity - $forecastSettings.currentUsed - $forecastSettings.reservedIps}</strong></div>
							<div class="flex justify-between"><span>Capacity:</span><strong>{$forecastSettings.totalCapacity}</strong></div>
						</div>
					</div>

					<!-- Suggestions -->
					<div class="panel">
						<div class="panel-title text-sm">Recommendations</div>
						<div class="space-y-2">
							{#each $forecastResult.suggestions as suggestion}
								<div class="flex items-start gap-2 text-sm">
									<span class="text-blue-500 mt-0.5 shrink-0">
										{#if suggestion.includes('URGENT') || suggestion.includes('CRITICAL')}
											<svg viewBox="0 0 24 24" class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" stroke-width="2">
												<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
												<line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
											</svg>
										{:else}
											<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2">
												<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
											</svg>
										{/if}
									</span>
									<span class:text-red-700={suggestion.includes('URGENT')} class:font-bold={suggestion.includes('URGENT')}>
										{suggestion}
									</span>
								</div>
							{/each}
						</div>
						<button class="btn btn-primary w-full mt-4" onclick={() => activeTab.set('planner')}>
							Plan: Expand Subnets
						</button>
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>
