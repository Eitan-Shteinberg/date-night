(function () {
  "use strict";

  const DATA = window.DATE_NIGHT_DATA;
  if (!DATA || !Array.isArray(DATA.venues)) {
    console.error("DATE_NIGHT_DATA is missing.");
    return;
  }

  const HOME = DATA.home;
  const VENUES = DATA.venues;
  const LAST_VERIFIED = DATA.last_verified || "2026-12-01";
  const DAYS = ["All", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const TODAY_DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
  const STORAGE_PICKS_KEY = "date_night_music_picks_v1";

  // Verified zero-API-key Esri ArcGIS basemaps (no API key, no watermark, no OSM 418 block)
  const TILE_LAYERS = {
    dark: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
          options: {
            maxNativeZoom: 16,
            maxZoom: 19,
            attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, FAO, NOAA, USGS"
          }
        },
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
          options: {
            maxNativeZoom: 16,
            maxZoom: 19,
            opacity: 0.92
          }
        }
      ]
    },
    light: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
          options: {
            maxNativeZoom: 18,
            maxZoom: 19,
            attribution: "Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, TomTom"
          }
        }
      ]
    },
    topo: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
          options: {
            maxNativeZoom: 18,
            maxZoom: 19,
            attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN"
          }
        }
      ]
    }
  };

  const ICONS = {
    music: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    phone: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    parking: '<svg class="info-card-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
    ticket: '<svg class="info-card-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
    cocktail: '<svg class="info-card-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22h8"/><path d="M12 11v11"/><path d="m19 3-7 8-7-8Z"/></svg>'
  };

  function isMobileViewport() {
    return window.matchMedia("(max-width: 860px)").matches;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStoredPicks() {
    try {
      const raw = localStorage.getItem(STORAGE_PICKS_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed.map(Number).filter(Boolean) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveStoredPicks(picksSet) {
    try {
      localStorage.setItem(STORAGE_PICKS_KEY, JSON.stringify([...picksSet]));
    } catch (_) {
      // Ignore storage quota / private mode errors
    }
  }

  const TYPE_LABELS = {
    All: "All Types",
    live_music: "Live Music",
    theater_cinema: "Theater & Cinema",
    speakeasy: "Speakeasy & Views",
    games_social: "Games & Social"
  };

  const CLOSE_LABELS = {
    0: "Any Time",
    22: "10:00 PM+",
    23: "11:00 PM+",
    24: "12:00 AM+",
    26: "2:00 AM"
  };

  function formatCloseHour(h) {
    if (h === null || h === undefined) return "Closed";
    const totalMin = Math.round(h * 60);
    const hrs24 = Math.floor(totalMin / 60) % 24;
    const mins = totalMin % 60;
    const suffix = hrs24 >= 12 ? "PM" : "AM";
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    return mins === 0 ? `${hrs12} ${suffix}` : `${hrs12}:${String(mins).padStart(2, "0")} ${suffix}`;
  }

  function getVenueCloseSummary(venue) {
    const ch = venue.close_hours || {};
    if (state.day !== "All") {
      const h = ch[state.day];
      return h == null ? `Closed ${state.day}` : `Closes ${formatCloseHour(h)} (${state.day})`;
    }
    const todayH = ch[TODAY_DAY];
    const allOpen = Object.values(ch).filter(v => v != null);
    const maxH = allOpen.length ? Math.max(...allOpen) : null;
    if (todayH != null) {
      if (maxH != null && maxH > todayH) {
        return `Closes ${formatCloseHour(todayH)} today · Until ${formatCloseHour(maxH)} wknd`;
      }
      return `Closes ${formatCloseHour(todayH)}`;
    }
    return maxH != null ? `Closed today · Until ${formatCloseHour(maxH)}` : "";
  }

  const state = {
    search: "",
    placeType: "All",
    day: "All",
    minClose: 0,
    onlyLive: false,
    region: "All",
    maxDrive: 30,
    sort: "drive",
    picksOnly: false,
    picks: loadStoredPicks(),
    selectedId: null,
    drawerOpen: false,
    mapStyle: "dark",
    mobileView: "list",
    mobileFiltersOpen: false
  };

  // DOM refs
  const appShell = document.getElementById("appShell");
  const sidebar = document.getElementById("sidebar");
  const filtersPanel = document.getElementById("filtersPanel");
  const searchInput = document.getElementById("searchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const selectedTypeLabel = document.getElementById("selectedTypeLabel");
  const selectedCloseLabel = document.getElementById("selectedCloseLabel");
  const dayPillsEl = document.getElementById("dayPills");
  const selectedDayLabel = document.getElementById("selectedDayLabel");
  const onlyLiveToggle = document.getElementById("onlyLiveToggle");
  const picksOnlyBtn = document.getElementById("picksOnlyBtn");
  const picksCountEl = document.getElementById("picksCount");
  const driveSlider = document.getElementById("driveSlider");
  const driveValEl = document.getElementById("driveVal");
  const sortSelect = document.getElementById("sortSelect");
  const resultsCountEl = document.getElementById("resultsCount");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const venueListEl = document.getElementById("venueList");
  const detailDrawer = document.getElementById("detailDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerCategory = document.getElementById("drawerCategory");
  const drawerTitle = document.getElementById("drawerTitle");
  const drawerSub = document.getElementById("drawerSub");
  const drawerBody = document.getElementById("drawerBody");
  const drawerHeartBtn = document.getElementById("drawerHeartBtn");
  const drawerShareBtn = document.getElementById("drawerShareBtn");
  const drawerClose = document.getElementById("drawerClose");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const homeBtn = document.getElementById("homeBtn");
  const fitAllBtn = document.getElementById("fitAllBtn");
  const mapPeekCard = document.getElementById("mapPeekCard");
  const toastEl = document.getElementById("toast");

  // Mobile DOM refs
  const mobileFilterToggle = document.getElementById("mobileFilterToggle");
  const mobileFilterDot = document.getElementById("mobileFilterDot");
  const mobileListCount = document.getElementById("mobileListCount");
  const mobileTonightBtn = document.getElementById("mobileTonightBtn");
  const mobileTonightLabel = document.getElementById("mobileTonightLabel");
  const desktopTonightBtn = document.getElementById("desktopTonightBtn");
  const tabListBtn = document.getElementById("tabListBtn");
  const tabMapBtn = document.getElementById("tabMapBtn");

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // ==================== URL DEEP-LINKING ====================
  function hydrateFromUrl() {
    const params = new URLSearchParams(window.location.search);

    const type = params.get("type");
    if (type && Object.prototype.hasOwnProperty.call(TYPE_LABELS, type)) {
      state.placeType = type;
    }

    const day = params.get("day");
    if (day && DAYS.includes(day)) state.day = day;

    const until = Number(params.get("until"));
    if (Object.prototype.hasOwnProperty.call(CLOSE_LABELS, until)) {
      state.minClose = until;
    }

    if (params.get("shows") === "1" || params.get("live") === "1") state.onlyLive = true;

    const region = params.get("region");
    if (region && ["All", "Eastside", "Seattle"].includes(region)) state.region = region;

    const drive = Number(params.get("drive"));
    if (drive >= 15 && drive <= 30) state.maxDrive = drive;

    const sort = params.get("sort");
    if (sort && ["drive", "rating", "reviews"].includes(sort)) state.sort = sort;

    const q = params.get("q");
    if (q) state.search = q;

    const picksParam = params.get("picks");
    if (picksParam) {
      picksParam.split(",").map(Number).filter(Boolean).forEach(id => state.picks.add(id));
      if (params.get("picksOnly") === "1") state.picksOnly = true;
    }

    const view = params.get("view");
    if (view === "map" || view === "list") state.mobileView = view;

    const venueId = Number(params.get("venue"));
    if (venueId && VENUES.some(v => v.id === venueId)) {
      state.selectedId = venueId;
      state.drawerOpen = true;
    }
  }

  function buildShareUrl(overrideVenueId) {
    const url = new URL(window.location.href);
    const params = new URLSearchParams();

    const venueId = overrideVenueId !== undefined ? overrideVenueId : (state.drawerOpen ? state.selectedId : null);
    if (venueId) params.set("venue", String(venueId));
    if (state.placeType !== "All") params.set("type", state.placeType);
    if (state.day !== "All") params.set("day", state.day);
    if (state.minClose > 0) params.set("until", String(state.minClose));
    if (state.onlyLive) params.set("shows", "1");
    if (state.region !== "All") params.set("region", state.region);
    if (state.maxDrive !== 30) params.set("drive", String(state.maxDrive));
    if (state.sort !== "drive") params.set("sort", state.sort);
    if (state.search.trim()) params.set("q", state.search.trim());
    if (state.picksOnly && state.picks.size > 0) {
      params.set("picks", [...state.picks].join(","));
      params.set("picksOnly", "1");
    }

    const qs = params.toString();
    url.search = qs ? `?${qs}` : "";
    url.hash = "";
    return url.toString();
  }

  function syncUrl() {
    try {
      const nextUrl = buildShareUrl();
      window.history.replaceState(null, "", nextUrl);
    } catch (_) {
      // Ignore when opened via restrictive origins
    }
  }

  async function shareLink(overrideVenueId) {
    const shareUrl = buildShareUrl(overrideVenueId);
    const venue = overrideVenueId ? VENUES.find(v => v.id === overrideVenueId) : (state.selectedId ? VENUES.find(v => v.id === state.selectedId) : null);
    const title = venue
      ? `${venue.name} · Date-Night Map`
      : "Date-Night Map · Lake Hills, Bellevue & Seattle";
    const text = venue
      ? `${venue.name} (${venue.city}) — ${venue.drive_min} min drive, ★${venue.rating}. Check hours, tips & directions:`
      : "Interactive map of 22 Bellevue & Seattle date-night spots (live music, cabaret, cinemas, speakeasies & games):";

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(venue ? `Link to ${venue.short_name} copied!` : "Shareable link copied!");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Shareable link copied!");
    }
  }

  // ==================== LEAFLET MAP (ZERO API KEY + AUTO FAILOVER) ====================
  let map = null;
  let activeTileLayer = null;
  let routeLine = null;
  const markers = {};

  function setTileLayer(styleKey) {
    if (!map) return;
    if (activeTileLayer) {
      map.removeLayer(activeTileLayer);
    }
    const cfg = TILE_LAYERS[styleKey] || TILE_LAYERS.dark;
    let errorCount = 0;
    let failedOver = false;

    const group = L.layerGroup();
    cfg.layers.forEach((layerDef, idx) => {
      const tl = L.tileLayer(layerDef.url, layerDef.options);
      if (idx === 0) {
        tl.on("tileerror", () => {
          errorCount += 1;
          if (errorCount >= 4 && !failedOver && styleKey !== "topo") {
            failedOver = true;
            state.mapStyle = "topo";
            setTileLayer("topo");
            updateThemeButton();
            showToast("Switched to backup street map tiles");
          }
        });
      }
      group.addLayer(tl);
    });

    group.addTo(map);
    activeTileLayer = group;
  }

  function updateThemeButton() {
    if (state.mapStyle === "dark") {
      themeToggleBtn.textContent = "Street Map";
    } else {
      themeToggleBtn.textContent = "Dark Map";
    }
  }

  function initMap() {
    if (typeof L === "undefined") {
      document.getElementById("map").innerHTML =
        '<div style="padding:32px;text-align:center;color:#94a3b8;">Map library could not load. Please refresh the page.</div>';
      return;
    }

    map = L.map("map", {
      zoomControl: true,
      tapTolerance: 20
    }).setView([47.61, -122.21], 11);

    setTileLayer(state.mapStyle);
    updateThemeButton();

    const homeIcon = L.divIcon({
      className: "",
      html: `<div class="home-pin" title="Home: ${escapeHtml(HOME.address)}">&#8962;</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    L.marker([HOME.lat, HOME.lng], { icon: homeIcon, zIndexOffset: 500 })
      .addTo(map)
      .bindPopup(`<strong>Home</strong><br/>${escapeHtml(HOME.address)}`);

    L.circle([HOME.lat, HOME.lng], {
      radius: 21500,
      color: "#f59e0b",
      weight: 1.5,
      dashArray: "6 8",
      fillColor: "#f59e0b",
      fillOpacity: 0.035,
      interactive: false
    }).addTo(map);

    map.on("click", () => {
      if (isMobileViewport()) {
        hideMobilePeek();
      }
    });
  }

  function createPinIcon(venue, isActive) {
    const typeClass = venue.place_type ? ` pin-${venue.place_type}` : "";
    const savedClass = state.picks.has(venue.id) ? " saved" : "";
    const activeClass = isActive ? " active" : "";
    return L.divIcon({
      className: "",
      html: `<div class="custom-pin${typeClass}${activeClass}${savedClass}">${venue.id}</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  }

  function updateRouteLine(venue) {
    if (!map) return;
    if (routeLine) {
      map.removeLayer(routeLine);
      routeLine = null;
    }
    if (!venue) return;
    routeLine = L.polyline(
      [
        [HOME.lat, HOME.lng],
        [venue.lat, venue.lng]
      ],
      {
        color: "#10b981",
        weight: 2.5,
        opacity: 0.75,
        dashArray: "6 8",
        interactive: false
      }
    ).addTo(map);
  }

  function fitVisibleBounds(animate) {
    if (!map) return;
    const filtered = getFilteredVenues();
    const pts = [[HOME.lat, HOME.lng], ...filtered.map(v => [v.lat, v.lng])];
    if (pts.length > 1) {
      map.fitBounds(pts, {
        padding: isMobileViewport() ? [36, 36] : [50, 50],
        animate: animate !== false
      });
    } else {
      map.setView([HOME.lat, HOME.lng], 12, { animate: animate !== false });
    }
  }

  // ==================== FILTERING & SORTING ====================
  function hasActiveFilters() {
    return (
      state.search.trim() !== "" ||
      state.placeType !== "All" ||
      state.day !== "All" ||
      state.minClose > 0 ||
      state.region !== "All" ||
      state.maxDrive !== 30 ||
      state.picksOnly ||
      state.onlyLive
    );
  }

  function getFilteredVenues() {
    const filtered = VENUES.filter(v => {
      if (state.placeType !== "All" && v.place_type !== state.placeType) return false;
      if (state.region !== "All" && v.region !== state.region) return false;
      if (v.drive_min > state.maxDrive) return false;
      if (state.picksOnly && !state.picks.has(v.id)) return false;

      if (state.day !== "All") {
        // Hide spots closed on the selected day
        if (v.schedule[state.day].status === "closed") return false;
        if (state.onlyLive && v.schedule[state.day].status !== "live") return false;
      } else if (state.onlyLive) {
        // On All Days, require at least one live music / live show night per week
        const hasAnyLive = WEEK_DAYS.some(d => v.schedule[d].status === "live");
        if (!hasAnyLive) return false;
      }

      if (state.minClose > 0) {
        const ch = v.close_hours || {};
        if (state.day !== "All") {
          const dayClose = ch[state.day];
          if (dayClose == null || dayClose < state.minClose) return false;
        } else {
          const openHours = Object.values(ch).filter(h => h != null);
          const maxClose = openHours.length ? Math.max(...openHours) : 0;
          if (maxClose < state.minClose) return false;
        }
      }

      if (state.search.trim()) {
        const q = state.search.trim().toLowerCase();
        const hay = [
          v.name,
          v.city,
          v.region,
          v.category,
          v.place_type_label,
          v.summary,
          v.parking_and_transit,
          v.food_and_drink,
          v.insider_tip,
          ...(v.genres || []),
          ...(v.vibe_tags || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (state.sort === "rating") {
        return b.rating - a.rating || b.reviews - a.reviews || a.drive_min - b.drive_min;
      }
      if (state.sort === "reviews") {
        return b.reviews - a.reviews || b.rating - a.rating;
      }
      return a.drive_min - b.drive_min || a.id - b.id;
    });

    return filtered;
  }

  // ==================== PICKS / SHORTLIST ====================
  function togglePick(venueId) {
    const v = VENUES.find(item => item.id === venueId);
    if (!v) return;
    if (state.picks.has(venueId)) {
      state.picks.delete(venueId);
      showToast(`Removed ${v.short_name} from Picks`);
    } else {
      state.picks.add(venueId);
      showToast(`Saved ${v.short_name} to Picks`);
    }
    saveStoredPicks(state.picks);
    if (state.picks.size === 0 && state.picksOnly) {
      state.picksOnly = false;
    }
    renderApp();
    if (state.drawerOpen && state.selectedId === venueId) {
      updateDrawerHeart(venueId);
    }
    syncUrl();
  }

  function updateDrawerHeart(venueId) {
    const saved = state.picks.has(venueId);
    drawerHeartBtn.innerHTML = saved ? "&#9829;" : "&#9825;";
    drawerHeartBtn.classList.toggle("saved", saved);
    drawerHeartBtn.setAttribute("aria-label", saved ? "Remove from Picks" : "Save to Picks");
  }

  // ==================== MOBILE PEEK & VIEW SWITCHING ====================
  function showMobilePeek(venue) {
    if (!isMobileViewport()) return;
    const focusDay = state.day !== "All" ? state.day : TODAY_DAY;
    const dayInfo = venue.schedule[focusDay];
    const badgeLabel = state.day !== "All" ? `${focusDay}` : `Today (${focusDay})`;

    mapPeekCard.innerHTML = `
      <div class="peek-top">
        <div>
          <div class="peek-title">${venue.id}. ${escapeHtml(venue.name)}</div>
          <div class="peek-meta">${escapeHtml(venue.city)} &bull; <strong style="color:#34d399;">${venue.drive_min} min</strong> &bull; &#9733; ${venue.rating} (${venue.reviews.toLocaleString()}) &bull; ${escapeHtml(venue.price)}</div>
        </div>
        <button type="button" class="peek-close" id="peekCloseBtn" aria-label="Dismiss">&times;</button>
      </div>
      <div class="day-banner ${dayInfo.status}" style="margin:0;">
        <strong>${escapeHtml(badgeLabel)}: ${escapeHtml(dayInfo.label)}</strong> &mdash; ${escapeHtml(dayInfo.detail)}
      </div>
      <div class="peek-actions">
        <button type="button" class="action-btn primary" id="peekOpenDrawerBtn">Full Details &amp; Schedule</button>
        <a class="action-btn" href="${venue.directions_url}" target="_blank" rel="noopener noreferrer">Directions</a>
      </div>
    `;
    mapPeekCard.hidden = false;

    document.getElementById("peekCloseBtn").addEventListener("click", hideMobilePeek);
    document.getElementById("peekOpenDrawerBtn").addEventListener("click", () => {
      openDrawer(venue);
    });
  }

  function hideMobilePeek() {
    mapPeekCard.hidden = true;
  }

  function setMobileView(view) {
    state.mobileView = view;
    appShell.setAttribute("data-mobile-view", view);
    tabListBtn.classList.toggle("active", view === "list");
    tabListBtn.setAttribute("aria-selected", String(view === "list"));
    tabMapBtn.classList.toggle("active", view === "map");
    tabMapBtn.setAttribute("aria-selected", String(view === "map"));

    if (view === "map" && map) {
      setTimeout(() => {
        map.invalidateSize();
        if (state.selectedId) {
          const v = VENUES.find(item => item.id === state.selectedId);
          if (v) {
            map.setView([v.lat, v.lng], 13, { animate: true });
            showMobilePeek(v);
          }
        } else {
          fitVisibleBounds(false);
        }
      }, 60);
    }
  }

  function syncMobileTopbarHeight() {
    const bar = document.querySelector(".mobile-topbar");
    if (bar && bar.offsetHeight > 0) {
      document.documentElement.style.setProperty("--mobile-topbar-h", `${bar.offsetHeight}px`);
    }
  }

  function setMobileFiltersOpen(open) {
    syncMobileTopbarHeight();
    state.mobileFiltersOpen = open;
    filtersPanel.classList.toggle("mobile-open", open);
    sidebar.classList.toggle("filters-showing", open);
    mobileFilterToggle.setAttribute("aria-expanded", String(open));
  }

  // ==================== DETAIL DRAWER ====================
  function openDrawer(venue, options) {
    const opts = options || {};
    state.selectedId = venue.id;
    state.drawerOpen = true;
    hideMobilePeek();

    drawerCategory.textContent = `${venue.place_type_label} · ${venue.category} · ${venue.city}`;
    drawerTitle.textContent = venue.name;
    const closePillText = getVenueCloseSummary(venue);
    drawerSub.innerHTML = `
      <span class="meta-pill gold">&#9733; ${venue.rating} (${venue.reviews.toLocaleString()})</span>
      <span class="meta-pill green">${venue.drive_min} min (${venue.distance_mi} mi)</span>
      <span class="meta-pill">${escapeHtml(venue.price)}</span>
      <span class="meta-pill">${escapeHtml(venue.age_policy)}</span>
      ${closePillText ? `<span class="meta-pill" style="color:#bae6fd;">${escapeHtml(closePillText)}</span>` : ""}
    `;
    updateDrawerHeart(venue.id);

    const scheduleRows = WEEK_DAYS.map(day => {
      const item = venue.schedule[day];
      const hours = venue.hours[day];
      const isHighlight = state.day === day || (state.day === "All" && day === TODAY_DAY);
      const todayHtml = day === TODAY_DAY ? '<span class="today-badge">Today</span>' : "";
      return `
        <tr class="${isHighlight ? "row-highlight" : ""}">
          <td class="schedule-day">${day}${todayHtml}</td>
          <td>
            <span class="status-pill ${item.status}">${escapeHtml(item.label)}</span>
            <div class="schedule-detail-text">${escapeHtml(item.detail)}</div>
            <div class="schedule-hours-text">Hours: ${escapeHtml(hours)}</div>
          </td>
        </tr>
      `;
    }).join("");

    const reservationBtnHtml = venue.reservations_url
      ? `<a class="action-btn" href="${venue.reservations_url}" target="_blank" rel="noopener noreferrer">${escapeHtml(venue.reservations_label)}</a>`
      : `<a class="action-btn" href="${venue.website}" target="_blank" rel="noopener noreferrer">Official Website</a>`;

    const genresHtml = venue.genres
      .map(g => `<span class="genre-chip">${escapeHtml(g)}</span>`)
      .join("");

    drawerBody.innerHTML = `
      <div class="action-grid">
        <a class="action-btn emerald" href="${venue.calendar_url}" target="_blank" rel="noopener noreferrer">
          ${ICONS.music} Music Calendar
        </a>
        ${reservationBtnHtml}
        <a class="action-btn" href="tel:${escapeHtml(venue.phone_tel)}">
          ${ICONS.phone} ${escapeHtml(venue.phone)}
        </a>
        <a class="action-btn" href="${venue.website}" target="_blank" rel="noopener noreferrer">
          Website ${ICONS.ext}
        </a>
      </div>

      <button type="button" class="action-btn mobile-map-jump-btn" id="jumpToMapBtn">
        ${ICONS.pin} Show Pin on Map
      </button>

      <div class="insider-tip-box">
        <div class="insider-tip-label">Date-Night Insider Tip</div>
        <div class="insider-tip-text">${escapeHtml(venue.insider_tip)}</div>
      </div>

      <div>
        <div class="drawer-section-title">Vibe &amp; What People Say</div>
        <p style="color:#e5e7eb;">${escapeHtml(venue.summary)}</p>
        <div class="genre-chips">${genresHtml}</div>
      </div>

      <div>
        <div class="drawer-section-title">Good to Know</div>
        <div class="info-cards">
          <div class="info-card">
            <div class="info-card-heading">${ICONS.parking} Parking &amp; Getting There</div>
            <div class="info-card-body">${escapeHtml(venue.parking_and_transit)}</div>
          </div>
          <div class="info-card">
            <div class="info-card-heading">${ICONS.ticket} Cover, Minimums &amp; Seating</div>
            <div class="info-card-body">${escapeHtml(venue.cover_and_min)}</div>
          </div>
          <div class="info-card">
            <div class="info-card-heading">${ICONS.cocktail} Drinks, Food &amp; Happy Hour</div>
            <div class="info-card-body"><strong>${escapeHtml(venue.happy_hour)}.</strong> ${escapeHtml(venue.food_and_drink)}</div>
          </div>
        </div>
      </div>

      <div>
        <div class="drawer-section-title">Weekly Live Music &amp; Hours</div>
        <table class="schedule-table">${scheduleRows}</table>
      </div>

      <div class="directions-box">
        <div class="drawer-section-title">Directions &amp; Address</div>
        <div class="address-row">
          <span>${escapeHtml(venue.address)}</span>
          <button type="button" class="copy-mini-btn" id="copyAddressBtn">Copy</button>
        </div>
        <a class="action-btn primary" href="${venue.directions_url}" target="_blank" rel="noopener noreferrer">
          Directions from Lake Hills (${venue.drive_min} min · ${venue.distance_mi} mi)
        </a>
        <div class="directions-subrow">
          <a class="action-btn" href="${venue.directions_from_here_url}" target="_blank" rel="noopener noreferrer">From My Location</a>
          <a class="action-btn" href="${venue.apple_maps_url}" target="_blank" rel="noopener noreferrer">Open in Apple Maps</a>
        </div>
      </div>

      <div class="verified-note">Details &amp; links verified ${escapeHtml(LAST_VERIFIED)} &middot; Check music calendar before heading out</div>
    `;

    detailDrawer.classList.add("open");
    detailDrawer.setAttribute("aria-hidden", "false");
    drawerBackdrop.hidden = false;
    drawerBody.scrollTop = 0;

    document.getElementById("copyAddressBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(venue.address);
        showToast("Address copied!");
      } catch (_) {
        showToast(venue.address);
      }
    });

    const jumpBtn = document.getElementById("jumpToMapBtn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        closeDrawer({ keepSelection: true });
        setMobileView("map");
      });
    }

    updateRouteLine(venue);
    if (map && !opts.skipPan) {
      const targetZoom = Math.max(map.getZoom(), 13);
      // Slight horizontal offset on desktop so pin isn't hidden under the open left drawer
      if (!isMobileViewport()) {
        const pt = map.project([venue.lat, venue.lng], targetZoom);
        pt.x -= 175;
        const offsetLatLng = map.unproject(pt, targetZoom);
        map.setView(offsetLatLng, targetZoom, { animate: true });
      } else {
        map.setView([venue.lat, venue.lng], targetZoom, { animate: true });
      }
    }

    renderApp();
    syncUrl();
  }

  function closeDrawer(options) {
    const opts = options || {};
    state.drawerOpen = false;
    if (!opts.keepSelection) {
      state.selectedId = null;
      updateRouteLine(null);
    }
    detailDrawer.classList.remove("open");
    detailDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.hidden = true;
    renderApp();
    syncUrl();
  }

  // ==================== RENDERING ====================
  function renderDayPills() {
    dayPillsEl.innerHTML = "";
    DAYS.forEach(d => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "day-pill" +
        (state.day === d ? " active" : "") +
        (d === TODAY_DAY ? " today" : "");
      btn.textContent = d;
      btn.title = d === TODAY_DAY ? `${d} (Today)` : d;
      btn.addEventListener("click", () => {
        state.day = d;
        renderDayPills();
        renderApp();
        syncUrl();
      });
      dayPillsEl.appendChild(btn);
    });

    const isTonightActive = state.day === TODAY_DAY;
    selectedDayLabel.textContent =
      state.day === "All"
        ? "All Days"
        : state.day === TODAY_DAY
        ? `${state.day} (Today)`
        : state.day;
    mobileTonightLabel.textContent = `Tonight (${TODAY_DAY})`;
    mobileTonightBtn.classList.toggle("active", isTonightActive);
    desktopTonightBtn.textContent = isTonightActive ? "Show All" : `Tonight (${TODAY_DAY})`;
  }

  function renderFilterControlsState() {
    searchInput.value = state.search;
    searchClearBtn.hidden = !state.search;
    onlyLiveToggle.checked = state.onlyLive;
    driveSlider.value = String(state.maxDrive);
    driveValEl.textContent = `${state.maxDrive} min`;
    sortSelect.value = state.sort;
    picksCountEl.textContent = String(state.picks.size);
    picksOnlyBtn.classList.toggle("active", state.picksOnly);
    picksOnlyBtn.setAttribute("aria-pressed", String(state.picksOnly));

    selectedTypeLabel.textContent = TYPE_LABELS[state.placeType] || "All Types";
    document.querySelectorAll(".type-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.type === state.placeType);
    });

    selectedCloseLabel.textContent = CLOSE_LABELS[state.minClose] || "Any Time";
    document.querySelectorAll(".close-pill").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.close) === state.minClose);
    });

    document.querySelectorAll(".region-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.region === state.region);
    });

    const active = hasActiveFilters();
    resetFiltersBtn.hidden = !active;
    mobileFilterDot.hidden = !active;
  }

  function renderApp() {
    renderFilterControlsState();
    const filtered = getFilteredVenues();

    resultsCountEl.textContent = `Showing ${filtered.length} of ${VENUES.length} spots`;
    mobileListCount.textContent = String(filtered.length);

    // Update markers on map
    if (map) {
      Object.values(markers).forEach(m => map.removeLayer(m));
      Object.keys(markers).forEach(k => delete markers[k]);

      filtered.forEach(v => {
        const isActive = state.selectedId === v.id;
        const marker = L.marker([v.lat, v.lng], {
          icon: createPinIcon(v, isActive),
          zIndexOffset: isActive ? 400 : 100
        }).addTo(map);

        marker.bindTooltip(`${v.id}. ${v.short_name} · ${v.drive_min} min`, {
          direction: "top",
          offset: [0, -16],
          className: "custom-tooltip"
        });

        marker.on("click", () => {
          if (isMobileViewport()) {
            state.selectedId = v.id;
            updateRouteLine(v);
            map.panTo([v.lat, v.lng], { animate: true });
            renderApp();
            showMobilePeek(v);
          } else {
            openDrawer(v);
          }
        });

        markers[v.id] = marker;
      });
    }

    // Render venue list cards
    venueListEl.innerHTML = "";
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `
        <p>No lounges match your current filters. Try widening the drive time, switching days, or clearing your search.</p>
        <button type="button" class="primary-btn" id="emptyResetBtn">Reset All Filters</button>
      `;
      venueListEl.appendChild(empty);
      document.getElementById("emptyResetBtn").addEventListener("click", resetFilters);
      return;
    }

    filtered.forEach(v => {
      const card = document.createElement("article");
      card.className = "venue-card" + (state.selectedId === v.id ? " selected" : "");
      card.setAttribute("role", "listitem");

      const isSaved = state.picks.has(v.id);
      const focusDay = state.day !== "All" ? state.day : null;

      let dayBannerHtml = "";
      if (focusDay) {
        const dayInfo = v.schedule[focusDay];
        dayBannerHtml = `<div class="day-banner ${dayInfo.status}"><strong>${focusDay}: ${escapeHtml(dayInfo.label)}</strong> &mdash; ${escapeHtml(dayInfo.detail)}</div>`;
      }

      const vibeHtml = (v.vibe_tags || [])
        .map(tag => `<span class="vibe-tag">${escapeHtml(tag)}</span>`)
        .join("");

      const miniGridHtml = WEEK_DAYS.map(d => {
        const st = v.schedule[d].status;
        const icon = st === "live" ? " &#9834;" : "";
        const hi = d === state.day || (state.day === "All" && d === TODAY_DAY) ? " highlight-day" : "";
        return `<div class="mini-day ${st}${hi}" title="${d}: ${escapeHtml(v.schedule[d].label)}">${d}${icon}</div>`;
      }).join("");

      const closeLabel = getVenueCloseSummary(v);

      card.innerHTML = `
        <div class="card-top">
          <div class="card-title-wrap">
            <div class="venue-num num-${escapeHtml(v.place_type)}">${v.id}</div>
            <div class="venue-name">${escapeHtml(v.name)}</div>
          </div>
          <div class="card-right-badges">
            <span class="rating-badge">&#9733; ${v.rating}</span>
            <button type="button" class="card-heart-btn${isSaved ? " saved" : ""}" data-heart="${v.id}" aria-label="${isSaved ? "Remove from Picks" : "Save to Picks"}" title="${isSaved ? "Saved in Picks" : "Save to Picks"}">${isSaved ? "&#9829;" : "&#9825;"}</button>
          </div>
        </div>
        <div class="venue-meta">
          <span class="type-badge type-${escapeHtml(v.place_type)}">${escapeHtml(v.place_type_label)}</span>
          <span>${escapeHtml(v.city)}</span>
          <span>&bull;</span>
          <span class="drive-highlight">${v.drive_min} min</span>
          <span>&bull;</span>
          <span>${escapeHtml(v.price)}</span>
          ${closeLabel ? `<span>&bull;</span><span class="close-time-chip">${escapeHtml(closeLabel)}</span>` : ""}
        </div>
        <div class="vibe-tags">${vibeHtml}</div>
        ${dayBannerHtml}
        <div class="mini-grid">${miniGridHtml}</div>
      `;

      const heartBtn = card.querySelector("[data-heart]");
      heartBtn.addEventListener("click", e => {
        e.stopPropagation();
        togglePick(v.id);
      });

      card.addEventListener("click", () => {
        openDrawer(v);
      });

      venueListEl.appendChild(card);
    });
  }

  function resetFilters() {
    state.search = "";
    state.placeType = "All";
    state.day = "All";
    state.minClose = 0;
    state.onlyLive = false;
    state.region = "All";
    state.maxDrive = 30;
    state.picksOnly = false;
    renderDayPills();
    renderApp();
    fitVisibleBounds();
    syncUrl();
  }

  function toggleTonight() {
    if (state.day === TODAY_DAY) {
      state.day = "All";
    } else {
      state.day = TODAY_DAY;
    }
    renderDayPills();
    renderApp();
    fitVisibleBounds();
    syncUrl();
  }

  // ==================== EVENT BINDINGS ====================
  document.querySelectorAll(".type-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      state.placeType = btn.dataset.type;
      renderApp();
      fitVisibleBounds();
      syncUrl();
    });
  });

  document.querySelectorAll(".close-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      state.minClose = Number(btn.dataset.close);
      renderApp();
      fitVisibleBounds();
      syncUrl();
    });
  });
  searchInput.addEventListener("input", e => {
    state.search = e.target.value;
    renderApp();
    syncUrl();
  });

  searchClearBtn.addEventListener("click", () => {
    state.search = "";
    searchInput.focus();
    renderApp();
    syncUrl();
  });

  onlyLiveToggle.addEventListener("change", e => {
    state.onlyLive = e.target.checked;
    renderDayPills();
    renderApp();
    syncUrl();
  });

  picksOnlyBtn.addEventListener("click", () => {
    if (!state.picksOnly && state.picks.size === 0) {
      showToast("Tap the heart on any lounge to build your Picks shortlist");
      return;
    }
    state.picksOnly = !state.picksOnly;
    renderApp();
    fitVisibleBounds();
    syncUrl();
  });

  document.querySelectorAll(".region-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      state.region = btn.dataset.region;
      renderApp();
      fitVisibleBounds();
      syncUrl();
    });
  });

  driveSlider.addEventListener("input", e => {
    state.maxDrive = Number(e.target.value);
    renderApp();
    syncUrl();
  });

  sortSelect.addEventListener("change", e => {
    state.sort = e.target.value;
    renderApp();
    syncUrl();
  });

  resetFiltersBtn.addEventListener("click", resetFilters);
  desktopTonightBtn.addEventListener("click", toggleTonight);
  mobileTonightBtn.addEventListener("click", toggleTonight);

  document.getElementById("desktopShareBtn").addEventListener("click", () => shareLink());
  document.getElementById("mobileShareBtn").addEventListener("click", () => shareLink());

  drawerHeartBtn.addEventListener("click", () => {
    if (state.selectedId) togglePick(state.selectedId);
  });

  drawerShareBtn.addEventListener("click", () => {
    if (state.selectedId) shareLink(state.selectedId);
  });

  drawerClose.addEventListener("click", () => closeDrawer());
  drawerBackdrop.addEventListener("click", () => closeDrawer());

  themeToggleBtn.addEventListener("click", () => {
    state.mapStyle = state.mapStyle === "dark" ? "light" : "dark";
    setTileLayer(state.mapStyle);
    updateThemeButton();
  });

  homeBtn.addEventListener("click", () => {
    if (map) map.setView([HOME.lat, HOME.lng], 13, { animate: true });
  });

  fitAllBtn.addEventListener("click", () => fitVisibleBounds(true));

  // Mobile navigation & filter drawer controls
  tabListBtn.addEventListener("click", () => {
    setMobileFiltersOpen(false);
    setMobileView("list");
  });

  tabMapBtn.addEventListener("click", () => {
    setMobileFiltersOpen(false);
    setMobileView("map");
  });

  mobileFilterToggle.addEventListener("click", () => {
    setMobileFiltersOpen(!state.mobileFiltersOpen);
  });

  document.getElementById("mobileApplyFiltersBtn").addEventListener("click", () => {
    setMobileFiltersOpen(false);
    if (state.mobileView === "map") fitVisibleBounds(true);
  });

  document.getElementById("mobileResetFiltersBtn").addEventListener("click", () => {
    resetFilters();
    setMobileFiltersOpen(false);
  });

  // Keyboard shortcuts on desktop
  window.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (state.mobileFiltersOpen) setMobileFiltersOpen(false);
      else if (state.drawerOpen) closeDrawer();
    } else if (e.key === "/" && document.activeElement !== searchInput && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (map) map.invalidateSize();
    if (!isMobileViewport() && state.mobileFiltersOpen) {
      setMobileFiltersOpen(false);
    }
  });

  // ==================== BOOT ====================
  hydrateFromUrl();
  initMap();
  renderDayPills();
  renderApp();

  if (isMobileViewport()) {
    setMobileView(state.mobileView);
  }

  if (state.selectedId && state.drawerOpen) {
    const initialVenue = VENUES.find(v => v.id === state.selectedId);
    if (initialVenue) {
      openDrawer(initialVenue);
    }
  } else {
    fitVisibleBounds(false);
  }

  window.addEventListener("load", () => {
    if (map) setTimeout(() => map.invalidateSize(), 180);
  });
})();
