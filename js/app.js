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

  const TYPE_LABELS = {
    All: "All Places",
    live_music: "Live Music",
    theater_cinema: "Theater & Cinema",
    speakeasy: "Speakeasy & Views",
    games_social: "Games & Social"
  };

  const CLOSE_LABELS = {
    0: "Any",
    22: "10 PM+",
    23: "11 PM+",
    24: "12 AM+",
    26: "2 AM"
  };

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
            attribution: "Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN"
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
            attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, USGS"
          }
        }
      ]
    }
  };

  const ICONS = {
    music: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    phone: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    ext: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    parking: '<svg class="fact-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
    ticket: '<svg class="fact-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
    cocktail: '<svg class="fact-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22h8"/><path d="M12 11v11"/><path d="m19 3-7 8-7-8Z"/></svg>',
    address: '<svg class="fact-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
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

  function formatCloseHour(h) {
    if (h === null || h === undefined) return "Closed";
    const totalMin = Math.round(h * 60);
    const hrs24 = Math.floor(totalMin / 60) % 24;
    const mins = totalMin % 60;
    const suffix = hrs24 >= 12 ? "PM" : "AM";
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    return mins === 0 ? `${hrs12} ${suffix}` : `${hrs12}:${String(mins).padStart(2, "0")} ${suffix}`;
  }

  function getMaxCloseHour(venue) {
    const vals = Object.values(venue.close_hours || {}).filter(v => v != null);
    return vals.length ? Math.max(...vals) : 0;
  }

  function getRelevantCloseHour(venue) {
    const ch = venue.close_hours || {};
    if (state.day !== "All") return ch[state.day] ?? null;
    return getMaxCloseHour(venue) || null;
  }

  function getCardCloseLabel(venue) {
    const ch = venue.close_hours || {};
    if (state.day !== "All") {
      const h = ch[state.day];
      return h == null ? `Closed ${state.day}` : `Until ${formatCloseHour(h)}`;
    }
    const maxH = getMaxCloseHour(venue);
    const todayH = ch[TODAY_DAY];
    if (state.minClose > 0 && maxH) {
      const lateDays = WEEK_DAYS.filter(d => ch[d] != null && ch[d] >= state.minClose);
      if (lateDays.length === 7) return `Until ${formatCloseHour(maxH)} nightly`;
      if (lateDays.length <= 2) return `Until ${formatCloseHour(maxH)} (${lateDays.join("/")})`;
      return `Until ${formatCloseHour(maxH)}`;
    }
    if (todayH != null) {
      return maxH && maxH > todayH
        ? `Closes ${formatCloseHour(todayH)} today (${formatCloseHour(maxH)} wknd)`
        : `Closes ${formatCloseHour(todayH)}`;
    }
    return maxH ? `Until ${formatCloseHour(maxH)}` : "";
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
    } catch (_) {}
  }

  const state = {
    search: "",
    region: "All",
    placeType: "All",
    day: "All",
    minClose: 0,
    maxDrive: 30,
    onlyLive: false,
    sort: "drive",
    picksOnly: false,
    picks: loadStoredPicks(),
    selectedId: null,
    drawerOpen: false,
    filterSheetOpen: false,
    mapStyle: "dark",
    mobileView: "list"
  };

  // DOM refs
  const appShell = document.getElementById("appShell");
  const searchInput = document.getElementById("searchInput");
  const mobileSearchInput = document.getElementById("mobileSearchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const picksOnlyBtn = document.getElementById("picksOnlyBtn");
  const picksCountEl = document.getElementById("picksCount");
  const headerGmapsLink = document.getElementById("headerGmapsLink");
  const shareBtn = document.getElementById("shareBtn");
  const DEFAULT_GMAPS_URL = "https://www.google.com/maps/@47.6042,-122.195,12z";

  // Lightbox refs
  const lightboxEl = document.getElementById("lightbox");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxGmapsLink = document.getElementById("lightboxGmapsLink");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxStrip = document.getElementById("lightboxStrip");
  const lightboxStage = document.getElementById("lightboxStage");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxClose = document.getElementById("lightboxClose");

  const lightboxState = {
    open: false,
    venue: null,
    images: [],
    index: 0
  };

  function updateHeaderGmapsLink(venue) {
    if (!headerGmapsLink) return;
    if (venue && venue.google_maps_url) {
      headerGmapsLink.href = venue.google_maps_url;
      headerGmapsLink.title = `Open ${venue.short_name} on Google Maps`;
    } else {
      headerGmapsLink.href = DEFAULT_GMAPS_URL;
      headerGmapsLink.title = "Open Bellevue & Seattle on Google Maps";
    }
  }

  function renderLightboxFrame() {
    const imgs = lightboxState.images;
    if (!imgs.length) return;
    const idx = ((lightboxState.index % imgs.length) + imgs.length) % imgs.length;
    lightboxState.index = idx;
    lightboxImg.src = imgs[idx];
    lightboxImg.alt = `${lightboxState.venue.name} photo ${idx + 1}`;
    lightboxCounter.textContent = `${idx + 1} / ${imgs.length}`;
    lightboxStrip.querySelectorAll(".gallery-thumb").forEach((btn, i) => {
      btn.classList.toggle("active", i === idx);
      if (i === idx) btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
  }

  function openLightbox(venue, startIndex, activeImages) {
    const imgs = (activeImages && activeImages.length ? activeImages : venue.images || []).slice();
    if (!imgs.length) return;
    lightboxState.open = true;
    lightboxState.venue = venue;
    lightboxState.images = imgs;
    lightboxState.index = startIndex || 0;
    lightboxTitle.textContent = venue.name;
    lightboxGmapsLink.href = venue.google_maps_url || venue.directions_url;

    lightboxStrip.innerHTML = "";
    imgs.forEach((url, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-thumb" + (i === lightboxState.index ? " active" : "");
      btn.setAttribute("aria-label", `View photo ${i + 1}`);
      btn.innerHTML = `<img src="${escapeHtml(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`;
      btn.addEventListener("click", () => {
        lightboxState.index = i;
        renderLightboxFrame();
      });
      lightboxStrip.appendChild(btn);
    });

    lightboxEl.hidden = false;
    renderLightboxFrame();
  }

  function closeLightbox() {
    lightboxState.open = false;
    lightboxEl.hidden = true;
    lightboxImg.src = "";
  }
  const sortSelect = document.getElementById("sortSelect");
  const resultsCountEl = document.getElementById("resultsCount");
  const activeChipsBar = document.getElementById("activeChipsBar");
  const venueListEl = document.getElementById("venueList");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  // Desktop popover triggers & panels
  const dayTrigger = document.getElementById("dayTrigger");
  const dayTriggerText = document.getElementById("dayTriggerText");
  const dayPopover = document.getElementById("dayPopover");
  const desktopDayGrid = document.getElementById("desktopDayGrid");
  const closeTrigger = document.getElementById("closeTrigger");
  const closeTriggerText = document.getElementById("closeTriggerText");
  const closePopover = document.getElementById("closePopover");
  const driveTrigger = document.getElementById("driveTrigger");
  const driveTriggerText = document.getElementById("driveTriggerText");
  const drivePopover = document.getElementById("drivePopover");
  const desktopShowsToggle = document.getElementById("desktopShowsToggle");

  // Mobile refs
  const mobileFiltersBtn = document.getElementById("mobileFiltersBtn");
  const mobileFilterCount = document.getElementById("mobileFilterCount");
  const mobileTonightChip = document.getElementById("mobileTonightChip");
  const mobileLateChip = document.getElementById("mobileLateChip");
  const mobileDayGrid = document.getElementById("mobileDayGrid");
  const mobileShowsToggle = document.getElementById("mobileShowsToggle");
  const filterSheet = document.getElementById("filterSheet");
  const filterBackdrop = document.getElementById("filterBackdrop");
  const sheetApplyBtn = document.getElementById("sheetApplyBtn");
  const mobileViewToggleBtn = document.getElementById("mobileViewToggleBtn");
  const fabIconMap = document.getElementById("fabIconMap");
  const fabIconList = document.getElementById("fabIconList");
  const fabLabel = document.getElementById("fabLabel");
  const mapPeekCard = document.getElementById("mapPeekCard");

  // Drawer refs
  const detailDrawer = document.getElementById("detailDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerEyebrow = document.getElementById("drawerEyebrow");
  const drawerTitle = document.getElementById("drawerTitle");
  const drawerSub = document.getElementById("drawerSub");
  const drawerBody = document.getElementById("drawerBody");
  const drawerFooter = document.getElementById("drawerFooter");
  const drawerHeartBtn = document.getElementById("drawerHeartBtn");
  const drawerShareBtn = document.getElementById("drawerShareBtn");
  const drawerClose = document.getElementById("drawerClose");

  // Map control refs
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const homeBtn = document.getElementById("homeBtn");
  const fitAllBtn = document.getElementById("fitAllBtn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2500);
  }

  // ==================== POPOVERS ====================
  const popovers = [
    { trigger: dayTrigger, panel: dayPopover },
    { trigger: closeTrigger, panel: closePopover },
    { trigger: driveTrigger, panel: drivePopover }
  ];

  function closeAllPopovers() {
    popovers.forEach(({ trigger, panel }) => {
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    });
  }

  function togglePopover(targetTrigger, targetPanel) {
    const isOpen = !targetPanel.hidden;
    closeAllPopovers();
    if (!isOpen) {
      targetPanel.hidden = false;
      targetTrigger.setAttribute("aria-expanded", "true");
    }
  }

  // ==================== URL DEEP-LINKING ====================
  function hydrateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const region = params.get("region");
    if (region && ["All", "Eastside", "Seattle"].includes(region)) state.region = region;

    const type = params.get("type");
    if (type && Object.prototype.hasOwnProperty.call(TYPE_LABELS, type)) state.placeType = type;

    const day = params.get("day");
    if (day && DAYS.includes(day)) state.day = day;

    const until = Number(params.get("until"));
    if (Object.prototype.hasOwnProperty.call(CLOSE_LABELS, until)) state.minClose = until;

    const drive = Number(params.get("drive"));
    if ([15, 20, 25, 30].includes(drive)) state.maxDrive = drive;

    if (params.get("shows") === "1" || params.get("live") === "1") state.onlyLive = true;

    const sort = params.get("sort");
    if (sort && ["drive", "rating", "close", "reviews"].includes(sort)) state.sort = sort;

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
    if (state.region !== "All") params.set("region", state.region);
    if (state.placeType !== "All") params.set("type", state.placeType);
    if (state.day !== "All") params.set("day", state.day);
    if (state.minClose > 0) params.set("until", String(state.minClose));
    if (state.maxDrive !== 30) params.set("drive", String(state.maxDrive));
    if (state.onlyLive) params.set("shows", "1");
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
      window.history.replaceState(null, "", buildShareUrl());
    } catch (_) {}
  }

  async function shareLink(overrideVenueId) {
    const shareUrl = buildShareUrl(overrideVenueId);
    const venue = overrideVenueId
      ? VENUES.find(v => v.id === overrideVenueId)
      : state.drawerOpen && state.selectedId
      ? VENUES.find(v => v.id === state.selectedId)
      : null;

    const title = venue ? `${venue.name} · Date-Night Map` : "Date-Night Map · Lake Hills, Bellevue & Seattle";
    const text = venue
      ? `${venue.name} (${venue.city}) — ${venue.drive_min} min drive, ★${venue.rating}. Hours, parking & directions:`
      : "22 Bellevue & Seattle date-night spots — live music, cabaret, cinemas, speakeasies & games:";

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

  // ==================== MAP & SMART PIN SEPARATION ====================
  let map = null;
  let activeTileLayer = null;
  let routeLine = null;
  let markers = {};

  function setTileLayer(styleKey) {
    if (!map) return;
    if (activeTileLayer) map.removeLayer(activeTileLayer);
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
    themeToggleBtn.textContent = state.mapStyle === "dark" ? "Street Map" : "Dark Map";
  }

  function initMap() {
    if (typeof L === "undefined") return;
    map = L.map("map", { zoomControl: true, tapTolerance: 20 }).setView([47.61, -122.21], 11);
    setTileLayer(state.mapStyle);
    updateThemeButton();

    const homeIcon = L.divIcon({
      className: "",
      html: `<div class="home-pin" title="${escapeHtml(HOME.address)}">&#8962;</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    L.marker([HOME.lat, HOME.lng], { icon: homeIcon, zIndexOffset: 500 })
      .addTo(map)
      .bindPopup(`<strong>Start</strong><br/>${escapeHtml(HOME.address)}`);

    L.circle([HOME.lat, HOME.lng], {
      radius: 21500,
      color: "#f59e0b",
      weight: 1.25,
      dashArray: "6 8",
      fillColor: "#f59e0b",
      fillOpacity: 0.03,
      interactive: false
    }).addTo(map);

    map.on("click", () => {
      closeAllPopovers();
      if (isMobileViewport()) hideMobilePeek();
    });

    // Re-compute gentle spiderfy offsets on zoom so clustered pins separate cleanly at every zoom level
    map.on("zoomend", () => {
      renderMapMarkers(getFilteredVenues());
    });
  }

  function createPinIcon(venue, isActive) {
    const typeClass = venue.place_type ? ` pin-${venue.place_type}` : "";
    const savedClass = state.picks.has(venue.id) ? " saved" : "";
    const activeClass = isActive ? " active" : "";
    return L.divIcon({
      className: "",
      html: `<div class="custom-pin${typeClass}${activeClass}${savedClass}">${venue.id}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  }

  /**
   * Computes non-overlapping display coordinates for pins that collide in screen space
   * (e.g., 4 Lincoln Square Bellevue venues or dense Pike Place / Belltown spots).
   * At zoom >= 16 pins return to exact rooftop coordinates.
   */
  function computeSeparatedLatLngs(venuesList) {
    const coords = new Map();
    if (!map) {
      venuesList.forEach(v => coords.set(v.id, [v.lat, v.lng]));
      return coords;
    }

    const zoom = map.getZoom();
    if (zoom >= 16) {
      venuesList.forEach(v => coords.set(v.id, [v.lat, v.lng]));
      return coords;
    }

    const projected = venuesList.map(v => ({
      v,
      pt: map.project([v.lat, v.lng], zoom)
    }));

    const visited = new Set();
    const THRESHOLD_PX = 24;

    for (let i = 0; i < projected.length; i++) {
      if (visited.has(i)) continue;
      const cluster = [i];
      visited.add(i);

      for (let c = 0; c < cluster.length; c++) {
        const base = projected[cluster[c]];
        for (let j = 0; j < projected.length; j++) {
          if (visited.has(j)) continue;
          const dx = base.pt.x - projected[j].pt.x;
          const dy = base.pt.y - projected[j].pt.y;
          if (Math.hypot(dx, dy) < THRESHOLD_PX) {
            visited.add(j);
            cluster.push(j);
          }
        }
      }

      if (cluster.length === 1) {
        const item = projected[cluster[0]].v;
        coords.set(item.id, [item.lat, item.lng]);
      } else {
        const cx = cluster.reduce((sum, idx) => sum + projected[idx].pt.x, 0) / cluster.length;
        const cy = cluster.reduce((sum, idx) => sum + projected[idx].pt.y, 0) / cluster.length;
        const radius = Math.min(20 + cluster.length * 4, 38);
        cluster.forEach((idx, k) => {
          const angle = (2 * Math.PI * k) / cluster.length - Math.PI / 2;
          const nx = cx + Math.cos(angle) * radius;
          const ny = cy + Math.sin(angle) * radius;
          const ll = map.unproject(L.point(nx, ny), zoom);
          coords.set(projected[idx].v.id, [ll.lat, ll.lng]);
        });
      }
    }

    return coords;
  }

  function renderMapMarkers(filtered) {
    if (!map) return;
    Object.values(markers).forEach(m => map.removeLayer(m));
    markers = {};

    const separated = computeSeparatedLatLngs(filtered);

    filtered.forEach(v => {
      const isActive = state.selectedId === v.id;
      const pos = separated.get(v.id) || [v.lat, v.lng];
      const marker = L.marker(pos, {
        icon: createPinIcon(v, isActive),
        zIndexOffset: isActive ? 450 : 100
      }).addTo(map);

      marker.bindTooltip(`${v.id}. ${v.short_name} · ${v.drive_min} min`, {
        direction: "top",
        offset: [0, -14],
        className: "custom-tooltip"
      });

      marker.on("click", () => {
        if (isMobileViewport()) {
          state.selectedId = v.id;
          updateRouteLine(v);
          map.panTo([v.lat, v.lng], { animate: true });
          renderMapMarkers(getFilteredVenues());
          showMobilePeek(v);
        } else {
          openDrawer(v);
        }
      });

      markers[v.id] = marker;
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
        weight: 2.25,
        opacity: 0.72,
        dashArray: "6 8",
        interactive: false
      }
    ).addTo(map);
  }

  /**
   * Smart viewport framing:
   * - When a specific region (e.g. Seattle or Eastside) or narrow filter is active,
   *   frame ONLY the matching venues so Seattle actually zooms cleanly into Seattle!
   * - When viewing All regions unfiltered (or explicitly clicking Fit View), include Lake Hills Home.
   */
  function fitVisibleBounds(animate, includeHomeOverride) {
    if (!map) return;
    const filtered = getFilteredVenues();
    if (filtered.length === 0) {
      map.setView([HOME.lat, HOME.lng], 12, { animate: animate !== false });
      return;
    }

    const shouldIncludeHome =
      includeHomeOverride !== undefined
        ? includeHomeOverride
        : state.region === "All" && filtered.length > 6;

    const pts = filtered.map(v => [v.lat, v.lng]);
    if (shouldIncludeHome) pts.push([HOME.lat, HOME.lng]);

    if (pts.length === 1) {
      map.setView(pts[0], 14, { animate: animate !== false });
    } else {
      map.fitBounds(pts, {
        padding: isMobileViewport() ? [38, 38] : [54, 54],
        maxZoom: 14,
        animate: animate !== false
      });
    }
  }

  // ==================== FILTERING & SORTING ====================
  function getActiveFilterCount() {
    let n = 0;
    if (state.region !== "All") n++;
    if (state.placeType !== "All") n++;
    if (state.day !== "All") n++;
    if (state.minClose > 0) n++;
    if (state.maxDrive !== 30) n++;
    if (state.onlyLive) n++;
    if (state.picksOnly) n++;
    if (state.search.trim()) n++;
    return n;
  }

  function venueMatchesBaseFilters(v, ignoreRegion) {
    if (!ignoreRegion && state.region !== "All" && v.region !== state.region) return false;
    if (state.placeType !== "All" && v.place_type !== state.placeType) return false;
    if (v.drive_min > state.maxDrive) return false;
    if (state.picksOnly && !state.picks.has(v.id)) return false;

    if (state.day !== "All") {
      if (v.schedule[state.day].status === "closed") return false;
      if (state.onlyLive && v.schedule[state.day].status !== "live") return false;
    } else if (state.onlyLive) {
      const hasAnyLive = WEEK_DAYS.some(d => v.schedule[d].status === "live");
      if (!hasAnyLive) return false;
    }

    if (state.minClose > 0) {
      const ch = v.close_hours || {};
      if (state.day !== "All") {
        const dayClose = ch[state.day];
        if (dayClose == null || dayClose < state.minClose) return false;
      } else {
        if (getMaxCloseHour(v) < state.minClose) return false;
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
  }

  function getFilteredVenues() {
    const filtered = VENUES.filter(v => venueMatchesBaseFilters(v, false));

    filtered.sort((a, b) => {
      if (state.sort === "rating") {
        return b.rating - a.rating || b.reviews - a.reviews || a.drive_min - b.drive_min;
      }
      if (state.sort === "close") {
        const ca = getRelevantCloseHour(a) || 0;
        const cb = getRelevantCloseHour(b) || 0;
        return cb - ca || a.drive_min - b.drive_min;
      }
      if (state.sort === "reviews") {
        return b.reviews - a.reviews || b.rating - a.rating;
      }
      return a.drive_min - b.drive_min || a.id - b.id;
    });

    return filtered;
  }

  /**
   * Ensure stale selection / drawer / route line never stay open after a filter hides that venue.
   */
  function reconcileSelectionWithFiltered(filtered) {
    if (!state.selectedId) return;
    const stillVisible = filtered.some(v => v.id === state.selectedId);
    if (!stillVisible) {
      state.selectedId = null;
      updateHeaderGmapsLink(null);
      updateRouteLine(null);
      hideMobilePeek();
      if (state.drawerOpen) {
        state.drawerOpen = false;
        detailDrawer.classList.remove("open");
        detailDrawer.setAttribute("aria-hidden", "true");
        drawerBackdrop.hidden = true;
        updateShellModalClasses();
      }
    }
  }

  // ==================== PICKS ====================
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
    if (state.picks.size === 0 && state.picksOnly) state.picksOnly = false;
    renderApp();
    if (state.drawerOpen && state.selectedId === venueId) updateDrawerHeart(venueId);
    syncUrl();
  }

  function updateDrawerHeart(venueId) {
    const saved = state.picks.has(venueId);
    drawerHeartBtn.innerHTML = saved ? "&#9829;" : "&#9825;";
    drawerHeartBtn.classList.toggle("saved", saved);
    drawerHeartBtn.setAttribute("aria-label", saved ? "Remove from Picks" : "Save to Picks");
  }

  // ==================== MOBILE VIEWS & SHEETS ====================
  function updateShellModalClasses() {
    appShell.classList.toggle("sheet-open", state.drawerOpen || state.filterSheetOpen);
    appShell.classList.toggle("peek-open", !mapPeekCard.hidden);
  }

  function showMobilePeek(venue) {
    if (!isMobileViewport()) return;
    const closeText = getCardCloseLabel(venue);
    const focusDay = state.day !== "All" ? state.day : TODAY_DAY;
    const dayInfo = venue.schedule[focusDay];

    const heroImg = (venue.images && venue.images[0]) || "";
    const thumbHtml = heroImg
      ? `<img class="peek-thumb" src="${escapeHtml(heroImg)}" alt="${escapeHtml(venue.short_name)}" loading="lazy" referrerpolicy="no-referrer" />`
      : "";

    mapPeekCard.innerHTML = `
      <div class="peek-top">
        <div class="peek-head-left">
          ${thumbHtml}
          <div style="min-width:0;">
            <div class="peek-title">${venue.id}. ${escapeHtml(venue.name)}</div>
            <div class="peek-meta">${escapeHtml(venue.place_type_label)} &middot; ${escapeHtml(venue.city)} &middot; <strong style="color:#34d399;">${venue.drive_min} min</strong> &middot; &#9733; ${venue.rating}</div>
          </div>
        </div>
        <button type="button" class="icon-btn" id="peekCloseBtn" aria-label="Dismiss">&times;</button>
      </div>
      <div style="font-size:12.2px; color:#cbd5e1;">
        ${dayInfo.status === "live" ? `<span class="live-tag">${escapeHtml(dayInfo.label)}</span> ` : ""}
        ${escapeHtml(closeText)}${dayInfo.detail ? ` &mdash; ${escapeHtml(dayInfo.detail)}` : ""}
      </div>
      <div class="peek-actions">
        <button type="button" class="primary-btn" id="peekOpenDrawerBtn">Details &amp; Hours</button>
        <a class="ghost-btn" href="${venue.directions_url}" target="_blank" rel="noopener noreferrer">Directions</a>
      </div>
    `;
    mapPeekCard.hidden = false;
    updateShellModalClasses();

    document.getElementById("peekCloseBtn").addEventListener("click", hideMobilePeek);
    document.getElementById("peekOpenDrawerBtn").addEventListener("click", () => openDrawer(venue));
  }

  function hideMobilePeek() {
    mapPeekCard.hidden = true;
    updateShellModalClasses();
  }

  function setMobileView(view) {
    state.mobileView = view;
    appShell.setAttribute("data-mobile-view", view);
    const isMap = view === "map";
    fabIconMap.hidden = isMap;
    fabIconList.hidden = !isMap;
    fabLabel.textContent = isMap ? "List" : "Map";

    if (isMap && map) {
      setTimeout(() => {
        map.invalidateSize();
        if (state.selectedId) {
          const v = VENUES.find(item => item.id === state.selectedId);
          if (v) {
            map.setView([v.lat, v.lng], 13, { animate: true });
            showMobilePeek(v);
            return;
          }
        }
        fitVisibleBounds(false);
      }, 60);
    } else {
      hideMobilePeek();
    }
  }

  function openFilterSheet() {
    state.filterSheetOpen = true;
    filterSheet.classList.add("open");
    filterSheet.setAttribute("aria-hidden", "false");
    filterBackdrop.hidden = false;
    mobileFiltersBtn.setAttribute("aria-expanded", "true");
    updateShellModalClasses();
  }

  function closeFilterSheet() {
    state.filterSheetOpen = false;
    filterSheet.classList.remove("open");
    filterSheet.setAttribute("aria-hidden", "true");
    filterBackdrop.hidden = true;
    mobileFiltersBtn.setAttribute("aria-expanded", "false");
    updateShellModalClasses();
  }

  // ==================== DETAIL DRAWER ====================
  function openDrawer(venue, options) {
    const opts = options || {};
    closeAllPopovers();
    state.selectedId = venue.id;
    state.drawerOpen = true;
    updateHeaderGmapsLink(venue);
    hideMobilePeek();

    drawerEyebrow.innerHTML = `<span class="dot dot-${escapeHtml(venue.place_type)}"></span><span>${escapeHtml(venue.place_type_label)} &middot; ${escapeHtml(venue.city)}</span>`;
    drawerTitle.textContent = venue.name;

    const closeLabel = getCardCloseLabel(venue);
    drawerSub.innerHTML = `
      <span style="color:#fbbf24;font-weight:700;">&#9733; ${venue.rating}</span>
      <span>(${venue.reviews.toLocaleString()})</span>
      <span>&middot;</span>
      <span style="color:#34d399;font-weight:700;">${venue.drive_min} min</span>
      <span>&middot;</span>
      <span>${escapeHtml(venue.price)}</span>
      <span>&middot;</span>
      <span>${escapeHtml(venue.age_policy)}</span>
      ${closeLabel ? `<span>&middot;</span><span style="color:#bae6fd;">${escapeHtml(closeLabel)}</span>` : ""}
    `;
    updateDrawerHeart(venue.id);

    const scheduleRows = WEEK_DAYS.map(day => {
      const item = venue.schedule[day];
      const hours = venue.hours[day];
      const isHighlight = state.day === day || (state.day === "All" && day === TODAY_DAY);
      const todayHtml = day === TODAY_DAY ? '<span class="today-tag">Today</span>' : "";
      return `
        <tr class="${isHighlight ? "row-highlight" : ""}">
          <td class="sched-day">${day}${todayHtml}</td>
          <td>
            <span class="sched-status ${item.status}">${escapeHtml(item.label)}</span>
            <div class="sched-detail">${escapeHtml(item.detail)}</div>
            <div class="sched-hours">${escapeHtml(hours)}</div>
          </td>
        </tr>
      `;
    }).join("");

    const secondaryActionHref = venue.reservations_url || venue.calendar_url || venue.website;
    const secondaryActionLabel = venue.reservations_url ? venue.reservations_label : "Official Site";
    const gmapsHref = venue.google_maps_url || venue.directions_url;
    const venueImages = Array.isArray(venue.images) ? venue.images : [];

    const galleryHtml = venueImages.length
      ? `
        <div class="gallery-block" id="drawerGallery">
          <div class="gallery-hero-wrap">
            <div class="gallery-track" id="galleryTrack">
              ${venueImages
                .map(
                  (url, idx) => `
                  <div class="gallery-slide" data-slide-idx="${idx}">
                    <img src="${escapeHtml(url)}" alt="${escapeHtml(venue.name)} photo ${idx + 1}" loading="${idx < 2 ? "eager" : "lazy"}" referrerpolicy="no-referrer" />
                  </div>
                `
                )
                .join("")}
            </div>
            <button type="button" class="gallery-arrow prev" id="galleryPrev" aria-label="Previous photo">&#8249;</button>
            <button type="button" class="gallery-arrow next" id="galleryNext" aria-label="Next photo">&#8250;</button>
            <button type="button" class="gallery-counter-btn" id="galleryCounterBtn">1 / ${venueImages.length} &middot; View all</button>
          </div>
          <div class="gallery-thumbs" id="galleryThumbs">
            ${venueImages
              .map(
                (url, idx) => `
                <button type="button" class="gallery-thumb${idx === 0 ? " active" : ""}" data-thumb-idx="${idx}" aria-label="Show photo ${idx + 1}">
                  <img src="${escapeHtml(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" />
                </button>
              `
              )
              .join("")}
            <a class="gallery-thumb-more" href="${gmapsHref}" target="_blank" rel="noopener noreferrer">Google Maps &#8599;</a>
          </div>
        </div>
      `
      : "";

    drawerBody.innerHTML = `
      ${galleryHtml}

      <div class="quick-links-row">
        <a class="link-pill gmaps-pill" href="${gmapsHref}" target="_blank" rel="noopener noreferrer">${ICONS.pin} Google Maps</a>
        <a class="link-pill" href="${venue.calendar_url}" target="_blank" rel="noopener noreferrer">${ICONS.music} Calendar</a>
        <a class="link-pill" href="tel:${escapeHtml(venue.phone_tel)}">${ICONS.phone} ${escapeHtml(venue.phone)}</a>
        <a class="link-pill" href="${venue.website}" target="_blank" rel="noopener noreferrer">Website ${ICONS.ext}</a>
        <button type="button" class="link-pill mobile-map-jump" id="jumpToMapBtn">${ICONS.pin} On Map</button>
      </div>

      <div class="tip-callout">
        <div class="tip-label">Insider Tip</div>
        <div class="tip-text">${escapeHtml(venue.insider_tip)}</div>
      </div>

      <div>
        <div class="section-heading">The Vibe</div>
        <p class="vibe-copy">${escapeHtml(venue.summary)}</p>
        <div class="genre-line">${venue.genres.map(escapeHtml).join(" &middot; ")}</div>
      </div>

      <div>
        <div class="section-heading">Plan Your Night</div>
        <div class="facts-list">
          <div class="fact-item">
            ${ICONS.parking}
            <div>
              <div class="fact-title">Parking &amp; Transit</div>
              <div class="fact-text">${escapeHtml(venue.parking_and_transit)}</div>
            </div>
          </div>
          <div class="fact-item">
            ${ICONS.ticket}
            <div>
              <div class="fact-title">Cover, Reservations &amp; Seating</div>
              <div class="fact-text">${escapeHtml(venue.cover_and_min)}</div>
            </div>
          </div>
          <div class="fact-item">
            ${ICONS.cocktail}
            <div>
              <div class="fact-title">Drinks, Food &amp; Happy Hour</div>
              <div class="fact-text"><strong>${escapeHtml(venue.happy_hour)}.</strong> ${escapeHtml(venue.food_and_drink)}</div>
            </div>
          </div>
          <div class="fact-item">
            ${ICONS.address}
            <div class="address-inline">
              <div>
                <div class="fact-title">Address</div>
                <div class="fact-text">${escapeHtml(venue.address)}</div>
              </div>
              <button type="button" class="copy-mini" id="copyAddressBtn">Copy</button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div class="section-heading">Weekly Hours &amp; Schedule</div>
        <table class="schedule-table">${scheduleRows}</table>
      </div>

      <div class="verified-note">Verified ${escapeHtml(LAST_VERIFIED)} &middot; Check official calendar before heading out</div>
    `;

    drawerFooter.innerHTML = `
      <div class="footer-primary-row">
        <a class="primary-btn" href="${venue.directions_url}" target="_blank" rel="noopener noreferrer">Directions (${venue.drive_min} min)</a>
        <a class="ghost-btn" href="${secondaryActionHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(secondaryActionLabel)}</a>
      </div>
      <div class="footer-alt-links">
        <a href="${venue.directions_from_here_url}" target="_blank" rel="noopener noreferrer">From My Location</a>
        <a href="${venue.apple_maps_url}" target="_blank" rel="noopener noreferrer">Open in Apple Maps</a>
      </div>
    `;

    detailDrawer.classList.add("open");
    detailDrawer.setAttribute("aria-hidden", "false");
    drawerBackdrop.hidden = false;
    drawerBody.scrollTop = 0;
    updateShellModalClasses();

    // Wire up interactive swipe/arrow photo carousel + resilient broken-image removal + lightbox
    if (venueImages.length) {
      const track = document.getElementById("galleryTrack");
      const thumbsWrap = document.getElementById("galleryThumbs");
      const counterBtn = document.getElementById("galleryCounterBtn");
      const prevBtn = document.getElementById("galleryPrev");
      const nextBtn = document.getElementById("galleryNext");
      let currentIdx = 0;

      const getActiveSlides = () => [...track.querySelectorAll(".gallery-slide:not([hidden])")];
      const getActiveUrls = () => getActiveSlides().map(s => s.querySelector("img").src);

      const syncGalleryState = (newIdx) => {
        const slides = getActiveSlides();
        if (!slides.length) {
          const block = document.getElementById("drawerGallery");
          if (block) block.hidden = true;
          return;
        }
        currentIdx = Math.max(0, Math.min(newIdx, slides.length - 1));
        counterBtn.textContent = `${currentIdx + 1} / ${slides.length} · View all`;
        const activeThumbs = [...thumbsWrap.querySelectorAll(".gallery-thumb:not([hidden])")];
        activeThumbs.forEach((btn, i) => {
          btn.classList.toggle("active", i === currentIdx);
          if (i === currentIdx) btn.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        });
      };

      const scrollToSlide = (idx) => {
        const slides = getActiveSlides();
        if (!slides.length) return;
        const wrapped = ((idx % slides.length) + slides.length) % slides.length;
        const target = slides[wrapped];
        track.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
        syncGalleryState(wrapped);
      };

      prevBtn.addEventListener("click", e => {
        e.stopPropagation();
        scrollToSlide(currentIdx - 1);
      });
      nextBtn.addEventListener("click", e => {
        e.stopPropagation();
        scrollToSlide(currentIdx + 1);
      });
      counterBtn.addEventListener("click", () => openLightbox(venue, currentIdx, getActiveUrls()));

      let scrollTick = null;
      track.addEventListener("scroll", () => {
        clearTimeout(scrollTick);
        scrollTick = setTimeout(() => {
          const slides = getActiveSlides();
          if (!slides.length) return;
          const approx = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
          syncGalleryState(approx);
        }, 70);
      });

      track.querySelectorAll(".gallery-slide").forEach(slide => {
        const img = slide.querySelector("img");
        const origIdx = slide.dataset.slideIdx;
        slide.addEventListener("click", () => {
          const visibleIdx = getActiveSlides().indexOf(slide);
          openLightbox(venue, Math.max(visibleIdx, 0), getActiveUrls());
        });
        img.addEventListener("error", () => {
          slide.hidden = true;
          const matchingThumb = thumbsWrap.querySelector(`[data-thumb-idx="${origIdx}"]`);
          if (matchingThumb) matchingThumb.hidden = true;
          syncGalleryState(currentIdx);
        });
      });

      thumbsWrap.querySelectorAll(".gallery-thumb").forEach(btn => {
        btn.addEventListener("click", () => {
          const visibleThumbs = [...thumbsWrap.querySelectorAll(".gallery-thumb:not([hidden])")];
          const idx = visibleThumbs.indexOf(btn);
          if (idx >= 0) scrollToSlide(idx);
        });
      });
    }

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
      if (!isMobileViewport()) {
        const pt = map.project([venue.lat, venue.lng], targetZoom);
        pt.x -= 175;
        const offsetLatLng = map.unproject(pt, targetZoom);
        map.setView(offsetLatLng, targetZoom, { animate: true });
      } else {
        map.setView([venue.lat, venue.lng], targetZoom, { animate: true });
      }
    }

    renderMapMarkers(getFilteredVenues());
    updateCardSelectionClasses();
    syncUrl();
  }

  function updateCardSelectionClasses() {
    venueListEl.querySelectorAll(".venue-card").forEach(card => {
      const cid = Number(card.dataset.venueId);
      card.classList.toggle("selected", cid === state.selectedId);
    });
  }

  function closeDrawer(options) {
    const opts = options || {};
    state.drawerOpen = false;
    if (!opts.keepSelection) {
      state.selectedId = null;
      updateHeaderGmapsLink(null);
      updateRouteLine(null);
    }
    detailDrawer.classList.remove("open");
    detailDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.hidden = true;
    updateShellModalClasses();
    renderMapMarkers(getFilteredVenues());
    updateCardSelectionClasses();
    syncUrl();
  }

  // ==================== RENDERING ====================
  function renderDayGrids() {
    [desktopDayGrid, mobileDayGrid].forEach(container => {
      container.innerHTML = "";
      DAYS.forEach(d => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "day-btn" + (state.day === d ? " active" : "") + (d === TODAY_DAY ? " today" : "");
        btn.textContent = d === "All" ? "Any" : d;
        btn.title = d === TODAY_DAY ? `${d} (Today)` : d;
        btn.addEventListener("click", () => {
          state.day = d;
          closeAllPopovers();
          applyFilterChange(true);
        });
        container.appendChild(btn);
      });
    });

    const tonightLabel = `Tonight (${TODAY_DAY})`;
    document.getElementById("popoverTonightBtn").textContent = state.day === TODAY_DAY ? "Any Day" : tonightLabel;
    document.getElementById("sheetTonightBtn").textContent = state.day === TODAY_DAY ? "Any Day" : tonightLabel;
    mobileTonightChip.textContent = tonightLabel;
    mobileTonightChip.classList.toggle("active", state.day === TODAY_DAY);
  }

  function renderActiveChips() {
    const chips = [];
    if (state.region !== "All") chips.push({ label: state.region, clear: () => { state.region = "All"; } });
    if (state.placeType !== "All") chips.push({ label: TYPE_LABELS[state.placeType], clear: () => { state.placeType = "All"; } });
    if (state.day !== "All") chips.push({ label: state.day === TODAY_DAY ? `Tonight (${TODAY_DAY})` : state.day, clear: () => { state.day = "All"; } });
    if (state.minClose > 0) chips.push({ label: `Open ${CLOSE_LABELS[state.minClose]}`, clear: () => { state.minClose = 0; } });
    if (state.maxDrive < 30) chips.push({ label: `≤ ${state.maxDrive} min`, clear: () => { state.maxDrive = 30; } });
    if (state.onlyLive) chips.push({ label: "Live Shows", clear: () => { state.onlyLive = false; } });
    if (state.picksOnly) chips.push({ label: "♥ Picks", clear: () => { state.picksOnly = false; } });
    if (state.search.trim()) chips.push({ label: `"${state.search.trim()}"`, clear: () => { state.search = ""; } });

    activeChipsBar.innerHTML = "";
    if (!chips.length) {
      activeChipsBar.hidden = true;
      return;
    }

    chips.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "active-chip";
      btn.innerHTML = `<span>${escapeHtml(c.label)}</span><span aria-hidden="true">&times;</span>`;
      btn.addEventListener("click", () => {
        c.clear();
        applyFilterChange(true);
      });
      activeChipsBar.appendChild(btn);
    });
    activeChipsBar.hidden = false;
  }

  function renderControlsState(filtered) {
    if (searchInput.value !== state.search) searchInput.value = state.search;
    if (mobileSearchInput.value !== state.search) mobileSearchInput.value = state.search;
    searchClearBtn.hidden = !state.search;

    // Live region counts respecting other active filters
    const allBase = VENUES.filter(v => venueMatchesBaseFilters(v, true));
    const eastCount = allBase.filter(v => v.region === "Eastside").length;
    const seaCount = allBase.filter(v => v.region === "Seattle").length;
    document.getElementById("regCountAll").textContent = String(allBase.length);
    document.getElementById("regCountEastside").textContent = String(eastCount);
    document.getElementById("regCountSeattle").textContent = String(seaCount);

    document.querySelectorAll("[data-region]").forEach(btn => {
      const r = btn.dataset.region;
      btn.classList.toggle("active", r === state.region);
      if (btn.classList.contains("sheet-pill")) {
        const cnt = r === "All" ? allBase.length : r === "Eastside" ? eastCount : seaCount;
        btn.textContent = `${r} (${cnt})`;
      }
    });

    document.querySelectorAll("[data-mobile-region]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mobileRegion === state.region);
    });

    document.querySelectorAll("[data-type]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.type === state.placeType);
    });

    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.close) === state.minClose);
    });

    document.querySelectorAll("[data-drive]").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.drive) === state.maxDrive);
    });

    dayTriggerText.textContent = state.day === "All" ? "Any Day" : state.day === TODAY_DAY ? `Tonight (${TODAY_DAY})` : state.day;
    dayTrigger.classList.toggle("active", state.day !== "All");

    closeTriggerText.textContent = state.minClose === 0 ? "Closes: Any" : `Open ${CLOSE_LABELS[state.minClose]}`;
    closeTrigger.classList.toggle("active", state.minClose > 0);

    driveTriggerText.textContent = state.maxDrive === 30 ? "Drive: ≤ 30m" : `Drive: ≤ ${state.maxDrive}m`;
    driveTrigger.classList.toggle("active", state.maxDrive < 30);

    desktopShowsToggle.classList.toggle("active", state.onlyLive);
    desktopShowsToggle.setAttribute("aria-pressed", String(state.onlyLive));
    mobileShowsToggle.checked = state.onlyLive;

    mobileLateChip.classList.toggle("active", state.minClose >= 24);

    picksCountEl.textContent = String(state.picks.size);
    picksOnlyBtn.classList.toggle("active", state.picksOnly);
    picksOnlyBtn.setAttribute("aria-pressed", String(state.picksOnly));

    sortSelect.value = state.sort;

    const filterCount = getActiveFilterCount();
    resetFiltersBtn.hidden = filterCount === 0;
    mobileFilterCount.hidden = filterCount === 0;
    mobileFilterCount.textContent = String(filterCount);
    sheetApplyBtn.textContent = `Show ${filtered.length} ${filtered.length === 1 ? "place" : "places"}`;

    renderDayGrids();
    renderActiveChips();
  }

  function renderApp() {
    const filtered = getFilteredVenues();
    reconcileSelectionWithFiltered(filtered);
    renderControlsState(filtered);

    resultsCountEl.textContent =
      filtered.length === VENUES.length
        ? `${filtered.length} places`
        : `${filtered.length} of ${VENUES.length} places`;

    renderMapMarkers(filtered);

    venueListEl.innerHTML = "";
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `
        <h3>No spots match these filters</h3>
        <p>Try switching regions, widening the closing time or drive distance, or clearing filters.</p>
        <button type="button" class="primary-btn" id="emptyResetBtn">Clear all filters</button>
      `;
      venueListEl.appendChild(empty);
      document.getElementById("emptyResetBtn").addEventListener("click", resetFilters);
      return;
    }

    filtered.forEach(v => {
      const card = document.createElement("article");
      card.className = "venue-card" + (state.selectedId === v.id ? " selected" : "");
      card.dataset.venueId = String(v.id);
      card.setAttribute("role", "listitem");

      const isSaved = state.picks.has(v.id);
      const closeLabel = getCardCloseLabel(v);

      let row3Html = "";
      if (state.day !== "All") {
        const dayInfo = v.schedule[state.day];
        const tag = dayInfo.status === "live" ? `<span class="live-tag">${escapeHtml(dayInfo.label)}</span>` : "";
        row3Html = `${tag}<span>${escapeHtml(dayInfo.detail)}</span>`;
      } else {
        const hasTodayLive = v.schedule[TODAY_DAY] && v.schedule[TODAY_DAY].status === "live";
        const tag = hasTodayLive ? `<span class="live-tag">Live tonight</span>` : "";
        const hook = (v.vibe_tags || []).slice(0, 2).join(" · ") || v.category;
        row3Html = `${tag}<span>${escapeHtml(hook)}</span>`;
      }

      const heroImg = (v.images && v.images[0]) || "";
      const thumbBlock = heroImg
        ? `
          <div class="card-thumb-wrap">
            <img class="card-thumb" src="${escapeHtml(heroImg)}" alt="${escapeHtml(v.short_name)}" loading="lazy" referrerpolicy="no-referrer" />
            <div class="card-num type-${escapeHtml(v.place_type)}">${v.id}</div>
          </div>
        `
        : `<div class="card-num type-${escapeHtml(v.place_type)}">${v.id}</div>`;

      card.innerHTML = `
        ${thumbBlock}
        <div class="card-content">
          <div class="card-row-1">
            <div class="card-identity">
              <div class="card-title">${escapeHtml(v.name)}</div>
            </div>
            <div class="card-right">
              <span class="card-rating">&#9733; ${v.rating}</span>
              <button type="button" class="card-heart${isSaved ? " saved" : ""}" data-heart="${v.id}" aria-label="${isSaved ? "Remove from Picks" : "Save to Picks"}">${isSaved ? "&#9829;" : "&#9825;"}</button>
            </div>
          </div>
          <div class="card-row-2">
            <span>${escapeHtml(v.place_type_label)}</span>
            <span>&middot;</span>
            <span>${escapeHtml(v.city)}</span>
            <span>&middot;</span>
            <span class="card-drive">${v.drive_min} min</span>
            ${closeLabel ? `<span>&middot;</span><span class="card-close">${escapeHtml(closeLabel)}</span>` : ""}
          </div>
          <div class="card-row-3">${row3Html}</div>
        </div>
      `;

      const cardThumbImg = card.querySelector(".card-thumb");
      if (cardThumbImg) {
        cardThumbImg.addEventListener("error", () => {
          cardThumbImg.style.display = "none";
        });
      }

      card.querySelector("[data-heart]").addEventListener("click", e => {
        e.stopPropagation();
        togglePick(v.id);
      });

      card.addEventListener("click", () => openDrawer(v));
      venueListEl.appendChild(card);
    });
  }

  function applyFilterChange(shouldFitMap) {
    renderApp();
    if (shouldFitMap) fitVisibleBounds(true);
    syncUrl();
  }

  function resetFilters() {
    state.search = "";
    state.region = "All";
    state.placeType = "All";
    state.day = "All";
    state.minClose = 0;
    state.maxDrive = 30;
    state.onlyLive = false;
    state.picksOnly = false;
    closeAllPopovers();
    applyFilterChange(true);
  }

  // ==================== EVENT BINDINGS ====================
  document.querySelectorAll("[data-region]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.region = btn.dataset.region;
      applyFilterChange(true);
    });
  });

  document.querySelectorAll("[data-mobile-region]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.mobileRegion;
      state.region = state.region === target ? "All" : target;
      applyFilterChange(true);
    });
  });

  document.querySelectorAll("[data-type]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.type;
      if (btn.classList.contains("rail-chip") && state.placeType === target) {
        state.placeType = "All";
      } else {
        state.placeType = target;
      }
      applyFilterChange(true);
    });
  });

  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.minClose = Number(btn.dataset.close);
      closeAllPopovers();
      applyFilterChange(true);
    });
  });

  document.querySelectorAll("[data-drive]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.maxDrive = Number(btn.dataset.drive);
      closeAllPopovers();
      applyFilterChange(true);
    });
  });

  function toggleTonight() {
    state.day = state.day === TODAY_DAY ? "All" : TODAY_DAY;
    closeAllPopovers();
    applyFilterChange(true);
  }
  document.getElementById("popoverTonightBtn").addEventListener("click", toggleTonight);
  document.getElementById("sheetTonightBtn").addEventListener("click", toggleTonight);
  mobileTonightChip.addEventListener("click", toggleTonight);

  mobileLateChip.addEventListener("click", () => {
    state.minClose = state.minClose >= 24 ? 0 : 24;
    applyFilterChange(true);
  });

  desktopShowsToggle.addEventListener("click", () => {
    state.onlyLive = !state.onlyLive;
    applyFilterChange(true);
  });
  mobileShowsToggle.addEventListener("change", e => {
    state.onlyLive = e.target.checked;
    applyFilterChange(true);
  });

  searchInput.addEventListener("input", e => {
    state.search = e.target.value;
    applyFilterChange(false);
  });
  mobileSearchInput.addEventListener("input", e => {
    state.search = e.target.value;
    applyFilterChange(false);
  });
  searchClearBtn.addEventListener("click", () => {
    state.search = "";
    searchInput.focus();
    applyFilterChange(true);
  });

  picksOnlyBtn.addEventListener("click", () => {
    if (!state.picksOnly && state.picks.size === 0) {
      showToast("Tap ♥ on any spot to build your date-night shortlist");
      return;
    }
    state.picksOnly = !state.picksOnly;
    applyFilterChange(true);
  });

  sortSelect.addEventListener("change", e => {
    state.sort = e.target.value;
    applyFilterChange(false);
  });
  resetFiltersBtn.addEventListener("click", resetFilters);
  document.getElementById("sheetResetBtn").addEventListener("click", resetFilters);

  dayTrigger.addEventListener("click", e => {
    e.stopPropagation();
    togglePopover(dayTrigger, dayPopover);
  });
  closeTrigger.addEventListener("click", e => {
    e.stopPropagation();
    togglePopover(closeTrigger, closePopover);
  });
  driveTrigger.addEventListener("click", e => {
    e.stopPropagation();
    togglePopover(driveTrigger, drivePopover);
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(".popover-anchor")) closeAllPopovers();
  });

  shareBtn.addEventListener("click", () => shareLink());
  drawerShareBtn.addEventListener("click", () => shareLink(state.selectedId));
  drawerHeartBtn.addEventListener("click", () => {
    if (state.selectedId) togglePick(state.selectedId);
  });
  drawerClose.addEventListener("click", () => closeDrawer());
  drawerBackdrop.addEventListener("click", () => closeDrawer());

  mobileFiltersBtn.addEventListener("click", openFilterSheet);
  document.getElementById("filterSheetClose").addEventListener("click", closeFilterSheet);
  filterBackdrop.addEventListener("click", closeFilterSheet);
  sheetApplyBtn.addEventListener("click", () => {
    closeFilterSheet();
    if (state.mobileView === "map") fitVisibleBounds(true);
  });
  mobileViewToggleBtn.addEventListener("click", () => {
    setMobileView(state.mobileView === "list" ? "map" : "list");
  });

  themeToggleBtn.addEventListener("click", () => {
    state.mapStyle = state.mapStyle === "dark" ? "light" : "dark";
    setTileLayer(state.mapStyle);
    updateThemeButton();
  });
  homeBtn.addEventListener("click", () => {
    if (map) map.setView([HOME.lat, HOME.lng], 13, { animate: true });
  });
  fitAllBtn.addEventListener("click", () => fitVisibleBounds(true, true));

  // Lightbox controls (desktop keyboard + mobile touch swipe)
  lightboxPrev.addEventListener("click", () => {
    lightboxState.index -= 1;
    renderLightboxFrame();
  });
  lightboxNext.addEventListener("click", () => {
    lightboxState.index += 1;
    renderLightboxFrame();
  });
  lightboxClose.addEventListener("click", closeLightbox);
  lightboxEl.addEventListener("click", e => {
    if (e.target === lightboxStage) closeLightbox();
  });

  let touchStartX = null;
  lightboxStage.addEventListener("touchstart", e => {
    if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightboxStage.addEventListener("touchend", e => {
    if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 40) {
      lightboxState.index += dx < 0 ? 1 : -1;
      renderLightboxFrame();
    }
  }, { passive: true });

  window.addEventListener("keydown", e => {
    if (lightboxState.open) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") { lightboxState.index += 1; renderLightboxFrame(); }
      else if (e.key === "ArrowLeft") { lightboxState.index -= 1; renderLightboxFrame(); }
      return;
    }
    if (e.key === "Escape") {
      closeAllPopovers();
      if (state.filterSheetOpen) closeFilterSheet();
      else if (state.drawerOpen) closeDrawer();
    } else if (e.key === "/" && document.activeElement !== searchInput && !e.metaKey && !e.ctrlKey && !isMobileViewport()) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  function syncTopbarHeight() {
    const bar = document.getElementById("topbar");
    if (bar && bar.offsetHeight > 0) {
      document.documentElement.style.setProperty("--topbar-h", `${bar.offsetHeight}px`);
    }
  }

  window.addEventListener("resize", () => {
    syncTopbarHeight();
    if (map) map.invalidateSize();
    if (!isMobileViewport() && state.filterSheetOpen) closeFilterSheet();
  });

  // ==================== BOOT ====================
  syncTopbarHeight();
  hydrateFromUrl();
  initMap();
  renderApp();

  if (isMobileViewport()) {
    setMobileView(state.mobileView);
  }

  if (state.selectedId && state.drawerOpen) {
    const initialVenue = VENUES.find(v => v.id === state.selectedId);
    if (initialVenue) openDrawer(initialVenue);
  } else {
    fitVisibleBounds(false);
  }

  window.addEventListener("load", () => {
    if (map) setTimeout(() => map.invalidateSize(), 180);
  });
})();
