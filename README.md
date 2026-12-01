# Date-Night Map · Lake Hills, Bellevue & Seattle

Interactive, mobile-friendly map of **22 curated date-night venues** within a 30-minute evening drive of **Lake Hills, Bellevue, WA** — spanning live music lounges, cabaret & dine-in cinemas, theatrical speakeasies & skyline bars, and interactive game/social spots.

**Live site:** https://eitan-shteinberg.github.io/date-night/

## Highlights
- **Zero API keys required:** Self-hosted Leaflet 1.9.4 + Esri ArcGIS Dark Gray & World Street Map basemaps with automatic World Topo failover (zero watermarks, zero OpenStreetMap 418 blocks).
- **22 verified venues across 4 categories:**
  - **Live Music (9):** Bake's Place, Vino Bella, The Fireside Room (Hotel Sorrento), The Triple Door, Dimitriou's Jazz Alley, The Rabbit Box, Fireside Lounge at Willows Lodge, The Royal Room, Sea Monster Lounge.
  - **Theater & Cinema (5):** Can Can Culinary Cabaret, The Rendezvous & Jewelbox Theater, Central Cinema, Cinemark Reserve 21+, The Pink Door.
  - **Speakeasy & Views (6):** Inside Passage, Deep Dive, Needle & Thread, Bathtub Gin & Co., Civility & Unrest, Ascend Prime Lounge (31st Floor).
  - **Games & Social (2):** Mox Boarding House, Forum Social House.
- **Smart filters:** Filter by **Type of Place**, **Day of Week** (with one-tap Tonight), **Time Closed (Open Until)** (`10 PM+`, `11 PM+`, `12 AM+`, `2 AM`), **Region** (Eastside/Seattle), **Max Drive**, **Live Music / Shows Only**, and **Picks (♥)** shortlist.
- **Laptop & mobile UX:** Full split-view map + sidebar on desktop; native-feeling `List | Map` switcher, collapsible filters, map peek card, and bottom-sheet drawer on mobile.
- **Shareable deep links:** Share button preserves active filters, type, closing-time cutoff, day selection, shortlist picks, and open venue (`?type=speakeasy&until=24&venue=16`).
- **One-tap directions:** Universal Google Maps (from Lake Hills or current location) + Apple Maps links.

## Structure
- `index.html` — Main GitHub Pages entry point
- `css/styles.css` — Responsive dark-lounge stylesheet
- `js/app.js` — Interactive map, filters, shortlist, deep-linking, and tile failover
- `js/venues-data.js` — Embedded JS dataset synced from `data/venues_data.json`
- `data/venues_data.json` — Clean structured venue dataset
- `vendor/leaflet/` — Self-hosted Leaflet 1.9.4 JS & CSS
