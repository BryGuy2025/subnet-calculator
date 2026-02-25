# Ultimate Subnet Calculator

A production-ready, full-featured subnet calculator built with SvelteKit, TypeScript, and Tailwind CSS. Designed for network engineers, IT admins, and anyone who needs fast, powerful subnet calculations.

## Features

- **Subnet Calculator** - Parse CIDR, dotted-mask, and keyword formats. Compute network/broadcast/hosts/wildcard/binary/hex. Handles /31 and /32 edge cases.
- **VLSM Planner** - Enter host requirements, auto-allocate subnets from a parent block with proper alignment. Export to CSV.
- **Config Parser** - Paste router/firewall configs, auto-extract IPv4 CIDRs. Detect overlaps, classify RFC1918/CGNAT/Public.
- **Summarization & ACL Generator** - Three summarization modes (Tight/Balanced/Broad). Generate Cisco ACL, Cisco Prefix-list, JunOS, and Palo Alto configs. Copy or download.
- **Subnet Visualization** - Interactive tree view. Split/join/reserve/rename subnet blocks.
- **Growth Forecast** - Project utilization over 36 months with threshold alerts and recommendations. SVG chart visualization.
- **Project Management** - Save/load projects in localStorage. Version history with snapshots. Import/export JSON.

## Tech Stack

- **Framework:** SvelteKit 2 + Svelte 5 (runes mode)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Charts:** Custom SVG (zero dependencies)
- **Storage:** localStorage (no backend required)
- **Deployment:** Cloudflare Pages (adapter-cloudflare)
- **Testing:** Vitest

## Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test

# Type-check
npm run check
```

The dev server runs at `http://localhost:5173`.

## Build

```bash
npm run build
```

Output goes to `.svelte-kit/cloudflare/`.

## Preview Production Build

```bash
npm run preview
```

## Deploy to Cloudflare Pages

### Option A: Cloudflare Dashboard

1. Push your repo to GitHub/GitLab
2. Go to [Cloudflare Pages](https://dash.cloudflare.com/pages)
3. Create a new project, connect your repo
4. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `.svelte-kit/cloudflare`
   - **Node.js version:** 18+
5. Deploy

### Option B: Wrangler CLI

```bash
# Install wrangler globally (if not already)
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Deploy
npm run deploy
```

### Workers Compatibility

The same `adapter-cloudflare` output works with Cloudflare Workers. The `wrangler.toml` is already configured. For Workers-specific deployment:

```bash
wrangler deploy
```

## Project Structure

```
src/
  lib/
    ip/           # IPv4 math: parsing, uint32 conversions, subnet calculations
    vlsm/         # VLSM allocation algorithm
    parser/       # Config text extraction and network analysis
    summarize/    # Aggregation, extra coverage, ACL/policy generation
    projects/     # localStorage persistence, import/export, versioning
    stores/       # Svelte writable/derived stores for app state
    components/   # UI components (panels, modals, charts)
  routes/
    +layout.svelte   # Root layout with navbar and modals
    +page.svelte     # Tab router
    Dashboard.svelte # 6-panel dashboard view
    PlannerPage.svelte
    SummarizePage.svelte
    ForecastPage.svelte
```

## Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch
```

76 unit tests covering:
- IPv4 parsing and known computation vectors
- Subnet calculation outputs (including /31, /32 edge cases)
- VLSM allocation sanity
- Config parser extraction and deduplication
- Overlap detection
- Summarization modes and ACL generation

## No Login Required

All data is stored in the browser's `localStorage`. Projects can be exported as JSON and imported on any machine. No accounts, no backend, no tracking.
