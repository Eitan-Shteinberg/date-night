# Date-Night Cocktails & Live Music Map

Interactive, mobile-friendly map of 9 verified cocktail lounges and live music venues within a 30-minute evening drive of Bellevue, WA.

**Live site:** https://eitan-shteinberg.github.io/date-night/

## Highlights
- **Zero API keys required:** Self-hosted Leaflet 1.9.4 + Esri ArcGIS Dark Gray & World Street Map basemaps with automatic World Topo failover (zero watermarks, zero OpenStreetMap 418 blocks).
- **Verified venue details:** Official websites, live music calendars, reservation/ticket links, phone numbers, updated opening hours, parking & transit tips, cover/minimum policies, and happy hour notes.
- **Laptop & mobile UX:** Full split-view map + sidebar on desktop; native-feeling `List | Map` switcher, collapsible filters, map peek card, and bottom-sheet drawer on mobile.
- **Shareable deep links:** Share button (native share sheet on mobile, clipboard copy on desktop) preserves active filters, day selection, shortlist picks, and the currently open venue (`?venue=5`, `?day=Fri`, etc.).
- **One-tap directions:** Universal Google Maps (from Home or from current location) + Apple Maps links.

## Structure
- `index.html` — Main GitHub Pages entry point
- `css/styles.css` — Responsive dark-lounge stylesheet
- `js/app.js` — Interactive map, filters, shortlist, deep-linking, and tile failover
- `js/venues-data.js` — Embedded JS dataset synced from `data/venues_data.json`
- `data/venues_data.json` — Clean structured venue dataset
- `vendor/leaflet/` — Self-hosted Leaflet 1.9.4 JS & CSS
