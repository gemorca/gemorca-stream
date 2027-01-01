const CFG = window.GEMORCA_CONFIG || {};
const SPREADSHEET_ID = CFG.SPREADSHEET_ID || "";
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&headers=1`;
let FILMS = [];

(function () {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  const header = $("#siteHeader");
  const hero = $("#top");
  const heroBgA = $("#heroBg");
  const heroBgB = $("#heroBgB");
  const heroInner = $("#heroInner");
  const heroDots = $("#heroDots");
  const heroFav = $("#heroFav");
  const heroFavLabel = $("#heroFavLabel");
  const grid = $("#movieGrid");
  const pagination = $("#pagination");
  const chipsBox = $("#genre");
  const navFilm = $("#navFilm");
  const navSeries = $("#navSeries");
  const navGenre = $("#navGenre");
  const navFav = $("#navFav");
  const navFavBadge = $("#navFavBadge");
  const emptyState = $("#emptyState");
  const emptyTitle = $("#emptyTitle");
  const emptyText = $("#emptyText");
  const resetButton = $("#resetFilter");
  const sectionTitle = $("#sectionTitle");
  const resultCount = $("#resultCount");
  const typeBox = $("#typeBox");
  const typeSelect = $("#typeSelect");
  const sortBox = $("#sortBox");
  const sortSelect = $("#sortSelect");
  const countryBox = $("#countryBox");
  const countrySelect = $("#countrySelect");
  const searchInput = $("#searchInput");
  const searchClear = $("#searchClear");
  const searchSuggest = $("#searchSuggest");
  const backTop = $("#backTop");
  const mobileNav = $("#mobileNav");
  const mobileFavBadge = $("#mobileFavBadge");
  const mobileInstall = $("#mobileInstall");
  const modal = $("#playerModal");
  const modalClose = $("#modalClose");
  const modalFav = $("#modalFav");
  const modalShare = $("#modalShare");
  const modalModeSwitch = $("#modalModeSwitch");
  const modeTrailerBtn = $("#modeTrailerBtn");
  const modeFilmBtn = $("#modeFilmBtn");
  const modalMeta = $("#modalMeta");
  const modalDesc = $("#modalDesc");
  const playerWrap = $("#playerWrap");
  const playerHost = $("#playerHost");
  const mbFormatBar = $("#mbFormatBar");
  const mbFormatToggle = $("#mbFormatToggle");
  const mbFormatLabel = $("#mbFormatLabel");
  const mbFormatTip = $("#mbFormatTip");
  const playerSurface = $("#playerSurface");
  const playerCover = $("#playerCover");
  const coverButton = $("#coverButton");
  const coverLabel = $("#coverLabel");
  const seekToast = $("#seekToast");
  const playerError = $("#playerError");
  const controls = $("#playerControls");
  const btnPlay = $("#btnPlay");
  const seekBar = $("#seekBar");
  const timeLabel = $("#timeLabel");
  const btnMute = $("#btnMute");
  const volumeBar = $("#volumeBar");
  const btnSpeed = $("#btnSpeed");
  const btnFullscreen = $("#btnFullscreen");
  const historySection = $("#historySection");
  const historyList = $("#historyList");
  const historyClear = $("#historyClear");
  const modalInfo = $(".modal-info");
  const modalSeries = $("#modalSeries");
  const seriesTitle = $("#seriesTitle");
  const seriesNextBtn = $("#seriesNextBtn");
  const seriesList = $("#seriesList");
  const modalRelated = $("#modalRelated");
  const relatedList = $("#relatedList");
  const navInstall = $("#navInstall");
  const installCard = $("#installCard");
  const installDesc = $("#installDesc");
  const installCardBtn = $("#installCardBtn");
  const installClose = $("#installClose");

  const ALL_GENRES = "Semua";
  const FAVORITE_GENRE = "__FAVORITE__";
  const FAVORITES_KEY = "gemorcafilm_favorites";
  const HISTORY_KEY = "gemorcafilm_history";
  const HISTORY_MAX = 8;
  const HISTORY_SAVE_INTERVAL_MS = 5000;
  const IFRAME_LOAD_TIMEOUT_MS = 7500;
  const MB_CROP = Object.assign({
    VIRTUAL_WIDTH: 486,
    VIRTUAL_HEIGHT: 656,
    COMPACT_MAX: 600,
    CROP_TOP: 88,
    PLAYER_HEIGHT: 241,
    OVERLAY_HEIGHT: 113,
    OPEN_HEIGHT: 568
  }, CFG.MOVIEBOX_CROP || {});
  const MB_CROP_SERIES = Object.assign({}, MB_CROP, {
    VIRTUAL_HEIGHT: 740,
    OPEN_HEIGHT: 652
  }, CFG.MOVIEBOX_CROP_SERIES || {});
  const HLS_CDN_URL = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";
  const SPEED_RATES = [1, 1.25, 1.5, 2, 0.75];
  const SHEET_CACHE_KEY = "gemorcafilm_sheet_cache_v2";
  const SHEET_CACHE_TTL_MS = 5 * 60 * 1000;
  const STATS_URL = CFG.GAS_URL || "";
  const VIEWS_CACHE_KEY = "gemorcafilm_views_cache";
  const VIEWED_KEY = "gemorcafilm_viewed";
  const RELATED_MAX = 6;
  const INSTALL_DISMISSED_KEY = "gemorcafilm_install_dismissed";
  const REQUEST_TIMEOUT_MS = 6000;
  const SEEK_STEP_SECONDS = 10;
  const VOLUME_STEP = 10;
  const AUTOPLAY_GRACE_MS = 1800;
  const PROGRESS_INTERVAL_MS = 250;
  const UI_IDLE_MS = 2500;
  const HERO_SLIDE_INTERVAL_MS = 6000;
  const HERO_MAX_SLIDES = 6;
  const YT_ENDED = 0;
  const YT_PLAYING = 1;
  const YT_PAUSED = 2;
  const YT_BUFFERING = 3;
  const ITEMS_PER_PAGE = 12;
  const HEART_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-10-9.2C.5 7.8 2.3 4.5 5.8 4c2-.3 3.9.6 5 2.2.2.3.5.4.8.4s.6-.1.8-.4c1.1-1.6 3-2.5 5-2.2 3.5.5 5.3 3.8 3.8 7.3-2.5 4.6-10 9.2-10 9.2z"/></svg>';
  const PREV_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  const NEXT_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

  const state = { query: "", genre: ALL_GENRES, type: "", country: "", sort: "random", page: 1, loadFailed: false };

  function normalizeTipe(raw) {
    const v = String(raw || "").trim().toLowerCase();
    return v === "series" || v === "serial" || v === "tv" ? "series" : "film";
  }
  const player = {
    yt: null,
    video: null,
    hls: null,
    mode: "",
    sourceMode: "film",
    rate: 1,
    lastSavedAt: 0,
    session: 0,
    ready: false,
    seeking: false,
    timer: null,
    graceTimer: null,
    uiTimer: null,
    uiHover: false,
    film: null
  };
  let lastFocused = null;
  let ytApiPromise = null;
  let hlsApiPromise = null;
  let seekToastTimer = null;
  let viewCounts = {};
  let installEvent = null;
  let installed = false;

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function splitGenre(text) {
    return String(text || "")
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean);
  }

  function findFilm(id) {
    return FILMS.find((f) => String(f.id) === String(id));
  }

  function readFavorites() {
    try {
      const list = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
      return Array.isArray(list) ? list.map(String) : [];
    } catch (e) {
      return [];
    }
  }

  function writeFavorites(ids) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch (e) {
      return;
    }
  }

  let favoriteIds = readFavorites();

  function isFavorite(id) {
    return favoriteIds.includes(String(id));
  }

  function setFavButtonState(btn, active) {
    if (!btn) return;
    btn.classList.toggle("is-fav", active);
    btn.setAttribute("aria-pressed", String(active));
    btn.setAttribute("aria-label", active ? "Hapus dari favorit" : "Tambah ke favorit");
    if (btn === heroFav && heroFavLabel) {
      heroFavLabel.textContent = active ? "Tersimpan" : "Favorit";
    }
  }

  function triggerFavPop(btn) {
    if (!btn) return;
    btn.classList.remove("is-popping");
    void btn.offsetWidth;
    btn.classList.add("is-popping");
  }

  function syncFavBadges() {
    const count = favoriteIds.length;
    const text = count > 99 ? "99+" : String(count);
    [mobileFavBadge, navFavBadge].forEach((badge) => {
      if (!badge) return;
      badge.hidden = count === 0;
      badge.textContent = text;
    });
  }

  function setMobileNavActive(name) {
    if (!mobileNav) return;
    mobileNav.querySelectorAll("[data-mnav]").forEach((btn) => {
      const active = btn.dataset.mnav === name;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }

  function toggleFavorite(id) {
    const key = String(id);
    const active = favoriteIds.includes(key);
    favoriteIds = active ? favoriteIds.filter((f) => f !== key) : favoriteIds.concat(key);
    writeFavorites(favoriteIds);
    syncFavBadges();
    grid.querySelectorAll('.card-fav[data-fav-id="' + key + '"]').forEach((btn) => {
      setFavButtonState(btn, !active);
      triggerFavPop(btn);
    });
    if (player.film && String(player.film.id) === key) {
      setFavButtonState(modalFav, !active);
      triggerFavPop(modalFav);
    }
    const currentHero = heroSlides[heroIndex];
    if (heroFav && currentHero && String(currentHero.id) === key) {
      setFavButtonState(heroFav, !active);
      triggerFavPop(heroFav);
    }
    if (state.genre === FAVORITE_GENRE) renderGrid();
  }

  function readSheetCache() {
    try {
      const raw = sessionStorage.getItem(SHEET_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.films)) return null;
      if (Date.now() - parsed.savedAt > SHEET_CACHE_TTL_MS) return null;
      return parsed.films;
    } catch (e) {
      return null;
    }
  }

  function writeSheetCache(films) {
    try {
      sessionStorage.setItem(SHEET_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), films }));
    } catch (e) {
      return;
    }
  }

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function youtubeId(raw) {
    const valid = (v) => (/^[\w-]{11}$/.test(v || "") ? v : "");
    try {
      const u = new URL(String(raw).trim());
      const host = u.hostname.replace(/^(www|m)\./, "");
      if (host === "youtu.be") return valid(u.pathname.slice(1));
      if (host === "youtube.com" || host === "youtube-nocookie.com") {
        if (u.pathname === "/watch") return valid(u.searchParams.get("v"));
        const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);
        return m ? valid(m[1]) : "";
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  function isDriveUrl(raw) {
    try {
      const u = new URL(String(raw).trim());
      return u.protocol === "https:" && u.hostname.replace(/^www\./, "") === "drive.google.com";
    } catch (e) {
      return false;
    }
  }

  function isMovieboxUrl(raw) {
    try {
      const u = new URL(String(raw).trim());
      const host = u.hostname.replace(/^www\./, "");
      return (
        u.protocol === "https:" &&
        (host === "movieboxonline.net" ||
          host.endsWith(".movieboxonline.net") ||
          host === "moviesstreaming.site" ||
          host.endsWith(".moviesstreaming.site"))
      );
    } catch (e) {
      return false;
    }
  }

  function isDirectVideoUrl(raw) {
    try {
      const u = new URL(String(raw).trim());
      if (u.protocol !== "https:") return false;
      return /\.(mp4|webm|ogv|m3u8)$/i.test(u.pathname) || /\.(mp4|webm|m3u8)(?:[&#?]|$)/i.test(u.search);
    } catch (e) {
      return false;
    }
  }

  function isHlsUrl(raw) {
    return /\.m3u8(?:[?#&]|$)/i.test(String(raw || "").trim());
  }

  function readHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    } catch (e) {
      return;
    }
  }

  function historyKeyOf(item) {
    return String((item && (item.judul || item.id)) || "").trim().toLowerCase();
  }

  function findHistoryEntry(film) {
    const key = historyKeyOf(film);
    if (!key) return null;
    return readHistory().find((entry) => historyKeyOf(entry) === key) || null;
  }

  function findFilmFromHistory(entry) {
    if (!entry) return null;
    const titleKey = String(entry.judul || "").trim().toLowerCase();
    if (titleKey) {
      const byTitle = FILMS.find((f) => !f.segera && String(f.judul || "").trim().toLowerCase() === titleKey);
      if (byTitle) return byTitle;
    }
    const byId = findFilm(entry.id);
    return byId && !byId.segera ? byId : null;
  }

  function recordHistory(film, progress, duration, silent) {
    if (!film || film.segera || (player.film === film && player.sourceMode === "trailer" && silent)) return;
    const key = historyKeyOf(film);
    if (!key) return;
    const list = readHistory();
    const prev = list.find((entry) => historyKeyOf(entry) === key);
    let nextProgress = typeof progress === "number" ? Math.max(0, Math.floor(progress)) : prev ? prev.progress || 0 : 0;
    const nextDuration = typeof duration === "number" && duration > 0 ? Math.floor(duration) : prev ? prev.duration || 0 : 0;
    if (nextDuration > 0 && nextProgress >= nextDuration - 15) {
      nextProgress = 0;
    }
    const updated = [
      {
        id: String(film.id),
        judul: film.judul || "",
        progress: nextProgress,
        duration: nextDuration,
        updatedAt: Date.now()
      }
    ].concat(list.filter((entry) => historyKeyOf(entry) !== key)).slice(0, HISTORY_MAX);
    writeHistory(updated);
    if (!silent) renderHistory();
  }

  function removeHistoryEntry(key) {
    const filtered = readHistory().filter((entry) => historyKeyOf(entry) !== key);
    writeHistory(filtered);
    renderHistory();
  }

  function clearHistory() {
    writeHistory([]);
    renderHistory();
  }

  function renderHistory() {
    if (!historySection || !historyList) return;
    if (state.query.trim() !== "" || state.genre !== ALL_GENRES || FILMS.length === 0) {
      historySection.hidden = true;
      return;
    }
    const entries = readHistory()
      .map((entry) => ({ entry: entry, film: findFilmFromHistory(entry) }))
      .filter((item) => !!item.film);

    historyList.replaceChildren();
    if (entries.length === 0) {
      historySection.hidden = true;
      return;
    }

    entries.forEach(({ entry, film }) => {
      const li = makeEl("li", "history-item");
      const btn = makeEl("button", "history-card");
      btn.type = "button";
      btn.setAttribute("aria-label", "Lanjutkan menonton " + film.judul);

      const poster = makeEl("div", "history-poster");
      const src = film.posterUrl || film.bannerUrl;
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          img.remove();
          poster.prepend(makeEl("span", "poster-fallback", film.judul));
        });
        poster.appendChild(img);
      } else {
        poster.appendChild(makeEl("span", "poster-fallback", film.judul));
      }

      const hasProgress = entry.duration > 0 && entry.progress > 5;
      if (hasProgress) {
        const track = makeEl("span", "history-progress");
        const bar = makeEl("span", "history-progress__bar");
        const pct = Math.min(98, Math.max(4, Math.round((entry.progress / entry.duration) * 100)));
        bar.style.width = pct + "%";
        track.appendChild(bar);
        poster.appendChild(track);
      }

      const subText = hasProgress
        ? formatTime(entry.progress) + " / " + formatTime(entry.duration)
        : [splitGenre(film.genre)[0], film.tahun].filter(Boolean).join(" \u2022 ") || "Terakhir dibuka";

      btn.append(poster, makeEl("span", "history-name", film.judul), makeEl("span", "history-sub", subText));
      btn.addEventListener("click", () => openModal(film));

      const removeBtn = makeEl("button", "history-remove", "\u00D7");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", "Hapus " + film.judul + " dari riwayat");
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeHistoryEntry(historyKeyOf(entry));
      });

      li.append(btn, removeBtn);
      historyList.appendChild(li);
    });

    historySection.hidden = false;
  }

  function buildEmbedUrl(raw) {
    let url;
    try {
      url = new URL(String(raw).trim());
    } catch (e) {
      return "";
    }
    if (url.protocol !== "https:") return "";

    const id = youtubeId(url.href);
    if (id) {
      const embed = new URL("https://www.youtube.com/embed/" + id);
      embed.searchParams.set("autoplay", "1");
      embed.searchParams.set("rel", "0");
      return embed.toString();
    }

    if (url.hostname.replace(/^www\./, "") === "drive.google.com") {
      url.pathname = url.pathname.replace(/\/(view|edit)$/, "/preview");
      return url.toString();
    }
    return url.toString();
  }

  window.GemorcaVideo = { buildEmbedUrl: buildEmbedUrl, youtubeId: youtubeId };

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
    if (field !== "" || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function rowsToFilms(rows) {
    if (rows.length < 2) return [];

    const head = rows[0].map((h) => h.trim().toLowerCase());
    const col = (names) => head.findIndex((h) => names.includes(h));
    const idx = {
      video: col(["video", "link", "url", "videourl", "videoembedurl"]),
      trailer: col(["trailer", "trailerurl"]),
      judul: col(["judul", "title"]),
      genre: col(["genre"]),
      tahun: col(["tahun", "year"]),
      poster: col(["poster", "posterurl"]),
      deskripsi: col(["deskripsi", "sinopsis"]),
      status: col(["status"]),
      seri: col(["seri", "series", "koleksi"]),
      urutan: col(["urutan", "part", "bagian", "order"]),
      negara: col(["negara", "country"]),
      tipe: col(["tipe", "type", "jenis"])
    };
    const val = (row, key) => (idx[key] >= 0 ? (row[idx[key]] || "").trim() : "");

    return rows
      .slice(1)
      .map((row, i) => {
        const video = val(row, "video");
        const segera = val(row, "status").toLowerCase() === "segera";

        if (!video && !segera) return null;

        const ytId = youtubeId(video);
        const poster = val(row, "poster");
        const orderMatch = val(row, "urutan").match(/\d+/);
        const rawOrder = orderMatch ? parseInt(orderMatch[0], 10) : 0;
        const film = {
          id: i + 1,
          judul: val(row, "judul"),
          genre: val(row, "genre"),
          tahun: val(row, "tahun"),
          negara: val(row, "negara"),
          tipe: normalizeTipe(val(row, "tipe")),
          seri: val(row, "seri"),
          urutan: Number.isFinite(rawOrder) && rawOrder > 0 ? rawOrder : 0,
          posterUrl: poster || (ytId ? "https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg" : ""),
          videoEmbedUrl: video,
          trailerUrl: val(row, "trailer"),
          segera: segera,
          deskripsi: val(row, "deskripsi")
        };
        if (!poster && ytId) film.bannerUrl = "https://img.youtube.com/vi/" + ytId + "/maxresdefault.jpg";
        return film;
      })
      .filter(Boolean);
  }

  function fillTitles(films) {
    films.forEach((film) => {
      if (!film.judul) film.judul = "Film " + film.id;
    });
  }

  async function loadFromSheet() {
    const res = await fetch(SHEET_CSV_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = (await res.text()).replace(/^\uFEFF/, "");
    return rowsToFilms(parseCSV(text));
  }

  let heroSlides = [];
  let heroIndex = 0;
  let heroTimer = null;
  let heroActiveLayer = heroBgA;

  function setHeroLayerImage(el, src) {
    el.style.backgroundImage = "url(" + JSON.stringify(src) + ")";
  }

  function applyHeroContent(film) {
    $("#heroTitle").textContent = film.judul;

    const heroDesc = $("#heroDesc");
    heroDesc.textContent = film.deskripsi || "";
    heroDesc.hidden = !film.deskripsi;

    const meta = $("#heroMeta");
    meta.textContent = "";
    splitGenre(film.genre).forEach((g) => meta.appendChild(makeEl("span", "tag", g)));
    if (film.tahun) meta.appendChild(makeEl("span", "", String(film.tahun)));

    $("#heroPlay").onclick = () => openModal(film);
    if (heroFav) {
      setFavButtonState(heroFav, isFavorite(film.id));
      heroFav.onclick = () => toggleFavorite(film.id);
    }
  }

  function buildHeroDots() {
    heroDots.textContent = "";
    const show = heroSlides.length > 1;
    heroDots.hidden = !show;
    if (!show) return;
    heroSlides.forEach((_, i) => {
      const dot = makeEl("button", "hero-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", "Slide " + (i + 1) + " dari " + heroSlides.length);
      dot.addEventListener("click", () => {
        showHeroSlide(i);
        startHeroSlideshow();
      });
      heroDots.appendChild(dot);
    });
  }

  function upgradeHeroBg(layer, src) {
    layer.classList.add("is-upgrading");
    layer.classList.remove("is-active");
    setTimeout(() => {
      setHeroLayerImage(layer, src);
      requestAnimationFrame(() => layer.classList.add("is-active"));
      setTimeout(() => layer.classList.remove("is-upgrading"), 250);
    }, 250);
  }

  function showHeroSlide(index, immediate) {
    const film = heroSlides[index];
    if (!film) return;
    heroIndex = index;

    Array.prototype.forEach.call(heroDots.children, (dot, i) => {
      if (i === index && dot.getAttribute("aria-current") === "true") {
        dot.removeAttribute("aria-current");
        void dot.offsetWidth;
      }
      dot.setAttribute("aria-current", String(i === index));
    });

    if (immediate) {
      applyHeroContent(film);
    } else {
      heroInner.classList.add("is-fading");
      setTimeout(() => {
        if (heroSlides[heroIndex] !== film) return;
        applyHeroContent(film);
        heroInner.classList.remove("is-fading");
      }, 250);
    }

    const base = film.posterUrl || film.bannerUrl;
    const nextLayer = heroActiveLayer === heroBgA ? heroBgB : heroBgA;
    if (base) setHeroLayerImage(nextLayer, base);
    nextLayer.classList.add("is-active");
    heroActiveLayer.classList.remove("is-active");
    heroActiveLayer = nextLayer;

    if (film.bannerUrl && film.bannerUrl !== base) {
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 320 && heroSlides[heroIndex] === film) {
          upgradeHeroBg(heroActiveLayer, film.bannerUrl);
        }
      };
      probe.src = film.bannerUrl;
    }
  }

  function stopHeroSlideshow() {
    hero.classList.add("is-paused");
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function startHeroSlideshow() {
    stopHeroSlideshow();
    hero.classList.remove("is-paused");
    if (heroSlides.length < 2) return;
    heroTimer = setInterval(() => {
      showHeroSlide((heroIndex + 1) % heroSlides.length);
    }, HERO_SLIDE_INTERVAL_MS);
  }

  let heroTouchX = 0;
  let heroTouchY = 0;

  hero.addEventListener(
    "touchstart",
    (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      heroTouchX = e.touches[0].clientX;
      heroTouchY = e.touches[0].clientY;
    },
    { passive: true }
  );

  hero.addEventListener(
    "touchend",
    (e) => {
      if (heroSlides.length < 2 || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - heroTouchX;
      const dy = e.changedTouches[0].clientY - heroTouchY;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      const next = dx < 0
        ? (heroIndex + 1) % heroSlides.length
        : (heroIndex - 1 + heroSlides.length) % heroSlides.length;
      showHeroSlide(next);
      startHeroSlideshow();
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopHeroSlideshow();
    else startHeroSlideshow();
  });

  hero.addEventListener("mouseenter", stopHeroSlideshow);
  hero.addEventListener("mouseleave", startHeroSlideshow);
  hero.addEventListener("focusin", stopHeroSlideshow);
  hero.addEventListener("focusout", startHeroSlideshow);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderHero() {
    const candidates = FILMS.filter((f) => !f.segera && (f.posterUrl || f.bannerUrl));
    hero.hidden = false;
    document.body.classList.remove("no-hero");

    if (!candidates.length) {
      hero.hidden = true;
      document.body.classList.add("no-hero");
      stopHeroSlideshow();
      return;
    }

    heroSlides = shuffle(candidates).slice(0, HERO_MAX_SLIDES);

    buildHeroDots();
    showHeroSlide(0, true);
    startHeroSlideshow();
  }

  function renderChips() {
    chipsBox.hidden = false;
    if (navGenre) navGenre.hidden = false;
    chipsBox.textContent = "";
    const uniqueGenres = [...new Set(FILMS.flatMap((f) => splitGenre(f.genre)))].sort((a, b) =>
      a.localeCompare(b, "id", { sensitivity: "base" })
    );
    const genres = [FAVORITE_GENRE, ALL_GENRES, ...uniqueGenres];
    genres.forEach((g) => {
      const chip = makeEl("button", "chip", g === FAVORITE_GENRE ? "\u2665 Favorit" : g);
      chip.type = "button";
      chip.dataset.genre = g;
      chip.setAttribute("aria-pressed", String(g === state.genre));
      chipsBox.appendChild(chip);
    });
  }

  function syncChips() {
    chipsBox.querySelectorAll(".chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.genre === state.genre));
    });
    if (navFav) navFav.setAttribute("aria-pressed", String(state.genre === FAVORITE_GENRE));
    if (state.genre === FAVORITE_GENRE) setMobileNavActive("fav");
    else if (window.scrollY > 180) setMobileNavActive("film");
  }

  function createCard(film, index) {
    const wrap = makeEl("div", "card-wrap");
    wrap.dataset.id = film.id;
    wrap.style.setProperty("--card-i", String(Math.min(index || 0, 11)));

    const card = makeEl("button", "card" + (film.segera ? " card--soon" : ""));
    card.type = "button";
    card.setAttribute("aria-label", (film.segera ? "Segera hadir: " : "Tonton ") + film.judul);

    const poster = makeEl("div", "card-poster");
    if (film.posterUrl) {
      const img = new Image();
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      const markLoaded = () => {
        img.classList.add("is-loaded");
        poster.classList.add("is-loaded");
      };
      img.addEventListener("load", markLoaded);
      img.addEventListener("error", () => {
        img.remove();
        poster.classList.add("is-loaded");
        poster.prepend(makeEl("span", "poster-fallback", film.judul));
      });
      img.src = film.posterUrl;
      if (img.complete && img.naturalWidth > 0) markLoaded();
      poster.appendChild(img);
    } else {
      poster.classList.add("is-loaded");
      poster.appendChild(makeEl("span", "poster-fallback", film.judul));
    }

    if (film.segera) {
      poster.appendChild(makeEl("span", "card-soon", "Segera Hadir"));
    }

    const meta = makeEl("div", "card-meta");
    meta.appendChild(makeEl("span", "card-genre", film.genre || ""));
    if (film.tahun) meta.appendChild(makeEl("span", "card-year", String(film.tahun)));

    card.append(poster, makeEl("span", "card-title", film.judul), meta);

    if (film.segera) {
      wrap.append(card);
      return wrap;
    }

    const fav = makeEl("button", "card-fav");
    fav.type = "button";
    fav.dataset.favId = film.id;
    fav.innerHTML = HEART_ICON;
    setFavButtonState(fav, isFavorite(film.id));

    wrap.append(card, fav);
    return wrap;
  }

  function getFilteredFilms() {
    const q = state.query.trim().toLowerCase();
    if (state.genre === FAVORITE_GENRE) {
      const matches = FILMS.filter((film) => favoriteIds.includes(String(film.id)));
      return sortFilms(matches, state.sort);
    }
    const matches = FILMS.filter((film) => {
      if (state.type === "soon") {
        if (!film.segera) return false;
      } else {
        if (film.segera && !q) return false;
      }
      const typeOk = !state.type || state.type === "soon" || film.tipe === state.type;
      const genreOk =
        state.genre === ALL_GENRES || splitGenre(film.genre).includes(state.genre);
      const countryOk =
        !state.country || String(film.negara || "").trim().toLowerCase() === state.country.toLowerCase();
      const text = (film.judul + " " + film.genre + " " + (film.negara || "") + " " + (film.tahun || "")).toLowerCase();
      return typeOk && genreOk && countryOk && (!q || text.includes(q));
    });
    return sortFilms(matches, state.sort);
  }

  function buildPageItems(current, total) {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 4) {
      return [1, 2, 3, 4, 5, "\u2026", total];
    }
    if (current >= total - 3) {
      return [1, "\u2026", total - 4, total - 3, total - 2, total - 1, total];
    }
    return [1, "\u2026", current - 1, current, current + 1, "\u2026", total];
  }

  function renderPagination(totalItems) {
    if (!pagination) return;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    if (totalPages <= 1) {
      pagination.hidden = true;
      pagination.replaceChildren();
      return;
    }

    const prevBtn = makeEl("button", "page-btn page-btn--nav");
    prevBtn.type = "button";
    prevBtn.dataset.page = String(state.page - 1);
    prevBtn.disabled = state.page <= 1;
    prevBtn.setAttribute("aria-label", "Halaman sebelumnya");
    prevBtn.innerHTML = PREV_ICON;

    const jumpWrap = makeEl("label", "page-jump");
    const jumpSelect = document.createElement("select");
    jumpSelect.className = "page-jump__select";
    jumpSelect.setAttribute("aria-label", "Pilih halaman");
    for (let p = 1; p <= totalPages; p++) {
      const opt = document.createElement("option");
      opt.value = String(p);
      opt.textContent = "Hal " + p + " / " + totalPages;
      if (p === state.page) opt.selected = true;
      jumpSelect.appendChild(opt);
    }
    jumpWrap.appendChild(jumpSelect);

    const list = makeEl("div", "page-list");
    buildPageItems(state.page, totalPages).forEach((item) => {
      if (typeof item !== "number") {
        const dots = makeEl("span", "page-ellipsis", item);
        dots.setAttribute("aria-hidden", "true");
        list.appendChild(dots);
        return;
      }
      const btn = makeEl("button", "page-btn", String(item));
      btn.type = "button";
      btn.dataset.page = String(item);
      btn.setAttribute("aria-label", "Halaman " + item);
      if (item === state.page) btn.setAttribute("aria-current", "page");
      list.appendChild(btn);
    });

    const nextBtn = makeEl("button", "page-btn page-btn--nav");
    nextBtn.type = "button";
    nextBtn.dataset.page = String(state.page + 1);
    nextBtn.disabled = state.page >= totalPages;
    nextBtn.setAttribute("aria-label", "Halaman berikutnya");
    nextBtn.innerHTML = NEXT_ICON;

    pagination.replaceChildren(prevBtn, jumpWrap, list, nextBtn);
    pagination.hidden = false;
  }

  const soonSection = $("#soonSection");
  const soonList = $("#soonList");
  const soonViewAll = $("#soonViewAll");
  const SOON_NOTIFY_KEY = "gemorca_soon_notify";

  function readSoonNotify() {
    try {
      const raw = JSON.parse(localStorage.getItem(SOON_NOTIFY_KEY) || "[]");
      return Array.isArray(raw) ? raw.map(String) : [];
    } catch (e) {
      return [];
    }
  }

  function writeSoonNotify(ids) {
    try {
      localStorage.setItem(SOON_NOTIFY_KEY, JSON.stringify(ids));
    } catch (e) { }
  }

  function renderSoonSection() {
    if (!soonSection || !soonList) return;
    const soonFilms = FILMS.filter((f) => f.segera);
    const show =
      soonFilms.length > 0 &&
      state.type !== "soon" &&
      state.genre !== FAVORITE_GENRE &&
      !state.query.trim();
    soonSection.hidden = !show;
    if (!show) {
      soonList.replaceChildren();
      return;
    }
    soonList.replaceChildren(...soonFilms.map(createCard));
  }

  function checkReleasedSoonFilms() {
    const watched = readSoonNotify();
    if (!watched.length || !FILMS.length) return;
    const released = [];
    const remaining = [];
    watched.forEach((id) => {
      const film = FILMS.find((f) => String(f.id) === id);
      if (film && !film.segera) released.push(film);
      else remaining.push(id);
    });
    if (!released.length) return;
    writeSoonNotify(remaining);
    const names = released.slice(0, 2).map((f) => f.judul).join(", ");
    const extra = released.length > 2 ? " +" + (released.length - 2) + " lainnya" : "";
    if (window.Swal) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "info",
        title: names + extra + " sudah rilis!",
        showConfirmButton: false,
        timer: 4500,
        background: "#171a20",
        color: "#f3f4f6"
      });
    }
  }

  function renderGrid() {
    const films = getFilteredFilms();
    const total = films.length;
    const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;

    const start = (state.page - 1) * ITEMS_PER_PAGE;
    const pagedFilms = films.slice(start, start + ITEMS_PER_PAGE);

    grid.replaceChildren(...pagedFilms.map(createCard));
    grid.hidden = total === 0;
    emptyState.hidden = total > 0;
    renderPagination(total);

    const noData = FILMS.length === 0;
    if (state.genre === FAVORITE_GENRE && total === 0 && !noData) {
      setText(emptyTitle, "Belum ada film favorit");
      setText(emptyText, "Belum ada film favorit. Klik ikon hati pada film untuk menyimpannya di sini.");
    } else if (noData && state.loadFailed) {
      setText(emptyTitle, "Daftar film gagal dimuat");
      setText(emptyText, "Periksa koneksi internet, lalu muat ulang halaman.");
    } else if (noData) {
      setText(emptyTitle, "Belum ada film");
      setText(emptyText, "Isi kolom video di Google Sheet dengan link YouTube.");
    } else {
      setText(emptyTitle, "Film tidak ditemukan");
      setText(emptyText, "Coba kata kunci lain atau pilih genre berbeda.");
    }
    if (resetButton) resetButton.hidden = noData;
    const hasSeries = FILMS.some((f) => !f.segera && f.tipe === "series");
    const hasFilm = FILMS.some((f) => !f.segera && f.tipe === "film");
    const hasSoon = FILMS.some((f) => f.segera);
    if (typeBox) typeBox.hidden = !((hasSeries && hasFilm) || hasSoon);
    if (typeSelect) {
      const soonOpt = typeSelect.querySelector('option[value="soon"]');
      if (soonOpt) soonOpt.hidden = !hasSoon;
      typeSelect.value = state.type;
    }
    if (navFilm) navFilm.setAttribute("aria-pressed", String(state.type === "film"));
    if (navSeries) navSeries.setAttribute("aria-pressed", String(state.type === "series"));
    if (countryBox) countryBox.hidden = !FILMS.some((f) => !!f.negara);
    sortBox.hidden = FILMS.length < 2;

    const q = state.query.trim();
    if (state.genre === FAVORITE_GENRE) sectionTitle.textContent = "\u2665 Favorit Saya";
    else if (q) sectionTitle.textContent = "Hasil untuk \u201C" + q + "\u201D";
    else if (state.genre !== ALL_GENRES) sectionTitle.textContent = state.genre;
    else if (state.type === "soon") sectionTitle.textContent = "Segera Hadir";
    else if (state.type === "series") sectionTitle.textContent = "Semua Series";
    else if (state.type === "film") sectionTitle.textContent = "Semua Film";
    else sectionTitle.textContent = hasSeries ? "Semua Katalog" : "Semua Film";

    if (totalPages > 1) {
      const end = Math.min(start + ITEMS_PER_PAGE, total);
      resultCount.textContent = start + 1 + "\u2013" + end + " dari " + total + " tayangan";
    } else {
      resultCount.textContent = total + " tayangan";
    }
    renderHistory();
    renderSoonSection();
  }

  function scrollToCatalog(calm) {
    const target = $(".section-head") || $("#film");
    if (!target) return;
    const reduce = calm !== undefined
      ? calm
      : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function resetFilter() {
    state.query = "";
    state.genre = ALL_GENRES;
    state.type = "";
    state.country = "";
    state.page = 1;
    searchInput.value = "";
    if (typeSelect) typeSelect.value = "";
    if (countrySelect) countrySelect.value = "";
    if (searchClear) searchClear.hidden = true;
    closeSuggestions();
    syncChips();
    renderGrid();
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = String(total % 60).padStart(2, "0");
    if (h > 0) return h + ":" + String(m).padStart(2, "0") + ":" + sec;
    return m + ":" + sec;
  }

  function setCover(name, labelText) {
    if (name === "hidden") {
      playerCover.hidden = true;
      return;
    }
    if (coverLabel) coverLabel.textContent = labelText || "Memuat video...";
    playerCover.hidden = false;
    playerCover.dataset.state = name;
  }

  function setCoverImage(film) {
    const apply = (src) => {
      playerCover.style.backgroundImage = src ? "url(" + JSON.stringify(src) + ")" : "";
    };
    apply(film.posterUrl || film.bannerUrl);
    if (film.bannerUrl && film.bannerUrl !== film.posterUrl) {
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 320 && player.film === film) apply(film.bannerUrl);
      };
      probe.src = film.bannerUrl;
    }
  }

  function showPlayerError(message) {
    playerError.textContent = message;
    playerError.hidden = false;
    playerCover.hidden = true;
    controls.hidden = true;
    playerSurface.hidden = true;
    playerWrap.classList.add("ui-on");
  }

  function isMediaPlaying() {
    return (!!player.yt || !!player.video) && player.ready && playerWrap.classList.contains("is-playing");
  }

  function showUi() {
    playerWrap.classList.add("ui-on");
    clearTimeout(player.uiTimer);
    if (!isMediaPlaying() || player.uiHover) return;
    player.uiTimer = setTimeout(hideUi, UI_IDLE_MS);
  }

  function hideUi(force) {
    clearTimeout(player.uiTimer);
    if (force) {
      player.uiHover = false;
    } else {
      if (!isMediaPlaying() || player.uiHover) return;
      if (playerWrap.contains(document.activeElement) && document.activeElement.matches(":focus-visible")) return;
    }
    playerWrap.classList.remove("ui-on");
  }

  function setPlaying(isPlaying) {
    playerWrap.classList.toggle("is-playing", isPlaying);
    btnPlay.setAttribute("aria-label", isPlaying ? "Jeda" : "Putar");
    showUi();
  }

  function getMediaCurrentTime() {
    if (player.mode === "video" && player.video) return player.video.currentTime || 0;
    if (player.yt) return player.yt.getCurrentTime() || 0;
    return 0;
  }

  function getMediaDuration() {
    if (player.mode === "video" && player.video) {
      const d = player.video.duration;
      return Number.isFinite(d) && d > 0 ? d : 0;
    }
    if (player.yt) return player.yt.getDuration() || 0;
    return 0;
  }

  function seekMediaTo(seconds) {
    if (player.mode === "video" && player.video) {
      player.video.currentTime = seconds;
      return;
    }
    if (player.yt) player.yt.seekTo(seconds, true);
  }

  function saveCurrentProgress(force) {
    if (!player.film || !player.ready) return;
    if (player.mode !== "video" && player.mode !== "yt") return;
    const now = Date.now();
    if (!force && now - player.lastSavedAt < HISTORY_SAVE_INTERVAL_MS) return;
    const current = getMediaCurrentTime();
    const duration = getMediaDuration();
    if (current < 3 && !force) return;
    player.lastSavedAt = now;
    recordHistory(player.film, current, duration, true);
  }

  function flashSeekToast(side, text) {
    if (!seekToast) return;
    clearTimeout(seekToastTimer);
    seekToast.dataset.side = side;
    seekToast.textContent = text;
    seekToast.hidden = false;
    seekToastTimer = setTimeout(() => {
      seekToast.hidden = true;
    }, 650);
  }

  function cyclePlaybackSpeed() {
    const idx = SPEED_RATES.indexOf(player.rate);
    const next = SPEED_RATES[(idx + 1) % SPEED_RATES.length];
    player.rate = next;
    if (btnSpeed) btnSpeed.textContent = next + "x";
    if (player.mode === "video" && player.video) {
      player.video.playbackRate = next;
    } else if (player.yt && typeof player.yt.setPlaybackRate === "function") {
      player.yt.setPlaybackRate(next);
    }
  }

  function updateProgress() {
    if (!player.ready || player.seeking) return;
    const current = getMediaCurrentTime();
    const duration = getMediaDuration();
    const ratio = duration > 0 ? Math.min(current / duration, 1) : 0;
    seekBar.value = String(Math.round(ratio * 1000));
    seekBar.style.setProperty("--progress", ratio * 100 + "%");
    timeLabel.textContent = formatTime(current) + " / " + formatTime(duration);
    if (player.mode === "yt") saveCurrentProgress(false);
  }

  function syncVolume() {
    if (!player.ready) return;
    let volume = 100;
    if (player.mode === "video" && player.video) {
      volume = player.video.muted ? 0 : Math.round((player.video.volume || 0) * 100);
    } else if (player.yt) {
      volume = player.yt.isMuted() ? 0 : player.yt.getVolume();
    }
    volumeBar.value = String(volume);
    volumeBar.style.setProperty("--progress", volume + "%");
    playerWrap.classList.toggle("is-muted", volume === 0);
    btnMute.setAttribute("aria-label", volume === 0 ? "Aktifkan suara" : "Bisukan");
  }

  function togglePlay() {
    if (!player.ready) return;
    if (player.mode === "video" && player.video) {
      if (!player.video.paused && !player.video.ended) {
        player.video.pause();
        return;
      }
      if (player.video.ended) player.video.currentTime = 0;
      player.video.play().catch(() => { });
      return;
    }
    if (!player.yt) return;
    const st = player.yt.getPlayerState();
    if (st === YT_PLAYING || st === YT_BUFFERING) {
      player.yt.pauseVideo();
      return;
    }
    if (st === YT_ENDED) player.yt.seekTo(0, true);
    player.yt.playVideo();
  }

  function seekBy(delta) {
    if (!player.ready) return;
    const current = getMediaCurrentTime();
    const duration = getMediaDuration();
    const target = Math.max(0, current + delta);
    seekMediaTo(duration > 0 ? Math.min(target, duration) : target);
    updateProgress();
  }

  function setVolume(value) {
    if (!player.ready) return;
    const volume = Math.min(100, Math.max(0, value));
    if (player.mode === "video" && player.video) {
      player.video.volume = volume / 100;
      player.video.muted = volume === 0;
      syncVolume();
      return;
    }
    if (!player.yt) return;
    player.yt.setVolume(volume);
    if (volume > 0 && player.yt.isMuted()) player.yt.unMute();
    if (volume === 0) player.yt.mute();
    syncVolume();
  }

  function toggleMute() {
    if (!player.ready) return;
    if (player.mode === "video" && player.video) {
      const silent = player.video.muted || player.video.volume === 0;
      if (silent) {
        player.video.muted = false;
        if (player.video.volume === 0) player.video.volume = 0.5;
      } else {
        player.video.muted = true;
      }
      syncVolume();
      return;
    }
    if (!player.yt) return;
    const silent = player.yt.isMuted() || player.yt.getVolume() === 0;
    if (silent) {
      player.yt.unMute();
      if (player.yt.getVolume() === 0) player.yt.setVolume(50);
    } else {
      player.yt.mute();
    }
    syncVolume();
  }

  const requestFullscreenFn = playerWrap.requestFullscreen || playerWrap.webkitRequestFullscreen;
  const exitFullscreenFn = document.exitFullscreen || document.webkitExitFullscreen;

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function lockLandscapeOrientation() {
    try {
      if (screen.orientation && typeof screen.orientation.lock === "function") {
        const res = screen.orientation.lock("landscape");
        if (res && typeof res.catch === "function") res.catch(() => { });
      }
    } catch (e) { }
  }

  function unlockOrientation() {
    try {
      if (screen.orientation && typeof screen.orientation.unlock === "function") {
        screen.orientation.unlock();
      }
    } catch (e) { }
  }

  function exitFullscreen() {
    if (!fullscreenElement() || !exitFullscreenFn) return;
    unlockOrientation();
    const result = exitFullscreenFn.call(document);
    if (result && typeof result.catch === "function") result.catch(() => { });
  }

  function toggleFullscreen() {
    if (!requestFullscreenFn) return;
    if (fullscreenElement()) {
      exitFullscreen();
      return;
    }
    const result = requestFullscreenFn.call(playerWrap);
    if (result && typeof result.then === "function") {
      result.then(() => lockLandscapeOrientation()).catch(() => { });
    } else {
      lockLandscapeOrientation();
    }
  }

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (!ytApiPromise) {
      ytApiPromise = new Promise((resolve, reject) => {
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof previous === "function") previous();
          resolve(window.YT);
        };
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.onerror = () => {
          ytApiPromise = null;
          reject(new Error("Gagal memuat YouTube API"));
        };
        document.head.appendChild(tag);
      });
    }
    return ytApiPromise;
  }

  function loadHlsJs() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (!hlsApiPromise) {
      hlsApiPromise = new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = HLS_CDN_URL;
        tag.onload = () => (window.Hls ? resolve(window.Hls) : reject(new Error("HLS tidak tersedia")));
        tag.onerror = () => {
          hlsApiPromise = null;
          reject(new Error("Gagal memuat pustaka HLS"));
        };
        document.head.appendChild(tag);
      });
    }
    return hlsApiPromise;
  }

  function teardownPlayer() {
    saveCurrentProgress(true);
    player.session += 1;
    clearInterval(player.timer);
    clearTimeout(player.graceTimer);
    clearTimeout(player.uiTimer);
    clearTimeout(seekToastTimer);
    player.uiHover = false;
    if (player.yt && typeof player.yt.destroy === "function") {
      try {
        player.yt.destroy();
      } catch (e) {
        player.yt = null;
      }
    }
    if (player.hls && typeof player.hls.destroy === "function") {
      try {
        player.hls.destroy();
      } catch (e) {
        player.hls = null;
      }
    }
    if (player.video) {
      try {
        player.video.pause();
        player.video.removeAttribute("src");
        player.video.load();
      } catch (e) {
        player.video = null;
      }
    }
    player.yt = null;
    player.video = null;
    player.hls = null;
    player.mode = "";
    player.rate = 1;
    player.lastSavedAt = 0;
    player.ready = false;
    player.seeking = false;
    player.film = null;
    playerHost.textContent = "";
    playerHost.classList.remove("is-yt");
    playerWrap.classList.remove(
      "is-playing",
      "is-paused",
      "is-muted",
      "ui-on",
      "is-external",
      "is-moviebox",
      "is-mb-compact",
      "is-mb-format-open",
      "is-iframe-fs-mask"
    );
    clearTimeout(fsMaskTimer);
    playerWrap.style.removeProperty("--mb-scale");
    ["--mb-vwidth", "--mb-vheight", "--mb-crop-top", "--mb-player-h", "--mb-overlay-h", "--mb-open-h"].forEach((p) => {
      playerWrap.style.removeProperty(p);
    });
    const modalBox = modal ? modal.querySelector(".modal-box") : null;
    if (modalBox) modalBox.classList.remove("has-mb-format-open");
    if (mbFormatBar) mbFormatBar.hidden = true;
    if (mbFormatToggle) mbFormatToggle.setAttribute("aria-expanded", "false");
    playerError.hidden = true;
    playerError.textContent = "";
    playerCover.hidden = true;
    if (seekToast) seekToast.hidden = true;
    playerSurface.hidden = false;
    controls.hidden = true;
    if (btnSpeed) {
      btnSpeed.hidden = true;
      btnSpeed.textContent = "1x";
    }
    seekBar.value = "0";
    seekBar.style.setProperty("--progress", "0%");
    timeLabel.textContent = "0:00 / 0:00";
    btnPlay.setAttribute("aria-label", "Putar");
  }

  function buildDriveLinkBlocker() {
    const blocker = makeEl("div", "drive-link-blocker");
    blocker.setAttribute("aria-hidden", "true");
    blocker.addEventListener("contextmenu", (e) => e.preventDefault());
    return blocker;
  }

  function buildMovieboxOverlay() {
    const overlay = makeEl("div", "mb-middle-overlay");
    overlay.setAttribute("aria-hidden", "true");
    overlay.addEventListener("contextmenu", (e) => e.preventDefault());
    return overlay;
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  }

  function showDriveRedirect(rawUrl) {
    controls.hidden = true;
    playerSurface.hidden = true;
    playerCover.hidden = true;
    playerError.hidden = true;
    playerHost.textContent = "";
    playerWrap.classList.add("ui-on");

    const wrap = makeEl("div", "player-external");
    wrap.appendChild(makeEl("p", "player-external-text", "Video ini diputar lewat Google Drive."));
    const link = document.createElement("a");
    link.className = "btn btn-primary";
    link.href = rawUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Buka video";
    wrap.appendChild(link);
    playerHost.appendChild(wrap);

    const opened = window.open(rawUrl, "_blank", "noopener");
    if (opened) {
      wrap.querySelector(".player-external-text").textContent =
        "Video dibuka di tab baru lewat Google Drive.";
    }
  }

  async function startDirectVideo(film, session, sourceUrl) {
    const src = String(sourceUrl || film.videoEmbedUrl || "").trim();
    player.mode = "video";
    controls.hidden = false;
    playerSurface.hidden = false;
    if (btnSpeed) {
      btnSpeed.hidden = false;
      btnSpeed.textContent = "1x";
    }
    setCoverImage(film);
    setCover("loading", "Memuat video...");

    const video = document.createElement("video");
    video.playsInline = true;
    video.preload = "metadata";
    playerHost.appendChild(video);
    player.video = video;

    video.addEventListener("loadedmetadata", () => {
      if (session !== player.session) return;
      player.ready = true;
      const saved = findHistoryEntry(film);
      if (saved && saved.progress > 15 && (!video.duration || video.duration - saved.progress > 20)) {
        video.currentTime = saved.progress;
      }
      syncVolume();
      updateProgress();
      video.play().catch(() => {
        if (session === player.session) setCover("idle");
      });
    });

    video.addEventListener("playing", () => {
      if (session !== player.session) return;
      setCover("hidden");
      setPlaying(true);
      playerWrap.classList.remove("is-paused");
    });

    video.addEventListener("pause", () => {
      if (session !== player.session || video.ended) return;
      setPlaying(false);
      playerWrap.classList.add("is-paused");
      showUi();
      saveCurrentProgress(true);
    });

    video.addEventListener("ended", () => {
      if (session !== player.session) return;
      setPlaying(false);
      playerWrap.classList.remove("is-paused");
      setCover("ended");
      recordHistory(film, 0, getMediaDuration(), true);
    });

    video.addEventListener("timeupdate", () => {
      if (session !== player.session) return;
      updateProgress();
      saveCurrentProgress(false);
    });

    video.addEventListener("volumechange", () => {
      if (session === player.session) syncVolume();
    });

    video.addEventListener("error", () => {
      if (session === player.session) {
        showPlayerError("Video tidak dapat diputar. Periksa link video atau koneksi internet.");
      }
    });

    if (isHlsUrl(src) && !video.canPlayType("application/vnd.apple.mpegurl")) {
      try {
        const Hls = await loadHlsJs();
        if (session !== player.session) return;
        if (!Hls.isSupported()) {
          showPlayerError("Browser ini belum mendukung format streaming HLS (.m3u8).");
          return;
        }
        const hls = new Hls({ maxBufferLength: 30 });
        player.hls = hls;
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (session !== player.session || !data || !data.fatal) return;
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
          else showPlayerError("Stream video terputus atau tidak dapat dimuat.");
        });
        hls.loadSource(src);
        hls.attachMedia(video);
      } catch (e) {
        if (session === player.session) showPlayerError("Gagal memuat modul pemutar HLS.");
      }
      return;
    }

    video.src = src;
  }

  function syncMovieboxScale() {
    if (!playerWrap.classList.contains("is-moviebox")) return;
    const width = playerHost.clientWidth;
    if (width <= 0) return;
    const crop = player.film && player.film.tipe === "series" ? MB_CROP_SERIES : MB_CROP;
    playerWrap.style.setProperty("--mb-scale", (width / crop.VIRTUAL_WIDTH).toFixed(6));
    playerWrap.style.setProperty("--mb-vwidth", crop.VIRTUAL_WIDTH + "px");
    playerWrap.style.setProperty("--mb-vheight", crop.VIRTUAL_HEIGHT + "px");
    playerWrap.style.setProperty("--mb-crop-top", crop.CROP_TOP + "px");
    playerWrap.style.setProperty("--mb-player-h", crop.PLAYER_HEIGHT + "px");
    playerWrap.style.setProperty("--mb-overlay-h", crop.OVERLAY_HEIGHT + "px");
    playerWrap.style.setProperty("--mb-open-h", crop.OPEN_HEIGHT + "px");
    playerWrap.classList.toggle("is-mb-compact", width < crop.COMPACT_MAX);
  }

  if ("ResizeObserver" in window) {
    const mbObserver = new ResizeObserver(() => syncMovieboxScale());
    mbObserver.observe(playerHost);
  } else {
    window.addEventListener("resize", syncMovieboxScale);
  }

  function startFallback(film, sourceUrl) {
    const rawUrl = sourceUrl || film.videoEmbedUrl;
    const src = buildEmbedUrl(rawUrl);
    if (!src) {
      showPlayerError("Link video tidak valid. Periksa kolom video di Google Sheet.");
      return;
    }

    player.mode = "iframe";
    const isDrive = isDriveUrl(rawUrl);
    const isMoviebox = isMovieboxUrl(rawUrl);
    if (isDrive && isMobileDevice()) {
      showDriveRedirect(rawUrl);
      return;
    }

    controls.hidden = true;
    playerSurface.hidden = true;
    playerWrap.classList.add("ui-on");
    setCoverImage(film);
    setCover("loading", "Memuat server video...");

    const session = player.session;
    const hideLoader = () => {
      if (session !== player.session) return;
      clearTimeout(player.graceTimer);
      setCover("hidden");
    };
    player.graceTimer = setTimeout(hideLoader, IFRAME_LOAD_TIMEOUT_MS);

    const iframe = document.createElement("iframe");
    iframe.title = "Pemutar video: " + film.judul;
    iframe.allowFullscreen = true;
    iframe.setAttribute("allowfullscreen", "");
    iframe.allow =
      "accelerometer *; autoplay *; clipboard-write *; encrypted-media *; gyroscope *; picture-in-picture *; fullscreen *";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.addEventListener("load", hideLoader, { once: true });
    if (!isDrive) {
      playerWrap.classList.add("is-external");
      if (isMoviebox) {
        playerWrap.classList.add("is-moviebox");
        iframe.scrolling = "no";
        syncMovieboxScale();
      }
      iframe.sandbox = "allow-scripts allow-same-origin allow-forms allow-presentation allow-orientation-lock";
    }
    iframe.src = src;

    playerHost.appendChild(iframe);
    if (isDrive) {
      playerHost.appendChild(buildDriveLinkBlocker());
    }
    if (isMoviebox) {
      playerHost.appendChild(buildMovieboxOverlay());
      if (mbFormatLabel) {
        mbFormatLabel.textContent = film.tipe === "series" ? "Episode & Format" : "Ganti Format";
      }
      if (mbFormatBar) mbFormatBar.hidden = false;
    }
  }

  function lockIframe() {
    try {
      const frame = player.yt.getIframe();
      frame.tabIndex = -1;
      frame.style.pointerEvents = "none";
      frame.setAttribute("aria-hidden", "true");
      frame.removeAttribute("title");
    } catch (e) {
      return;
    }
  }

  function onPlayerReady(session) {
    if (session !== player.session) return;
    player.ready = true;
    lockIframe();
    const saved = player.film ? findHistoryEntry(player.film) : null;
    const duration = player.yt.getDuration() || 0;
    if (saved && saved.progress > 15 && (!duration || duration - saved.progress > 20)) {
      player.yt.seekTo(saved.progress, true);
    }
    showUi();
    syncVolume();
    updateProgress();
    player.timer = setInterval(updateProgress, PROGRESS_INTERVAL_MS);
    player.yt.playVideo();
    player.graceTimer = setTimeout(() => {
      if (session !== player.session || !player.ready) return;
      const st = player.yt.getPlayerState();
      if (st !== YT_PLAYING && st !== YT_BUFFERING) setCover("idle");
    }, AUTOPLAY_GRACE_MS);
  }

  function onPlayerState(session, st) {
    if (session !== player.session) return;
    if (st === YT_PLAYING) {
      setCover("hidden");
      setPlaying(true);
      playerWrap.classList.remove("is-paused");
    } else if (st === YT_PAUSED) {
      setPlaying(false);
      playerWrap.classList.add("is-paused");
      showUi();
      saveCurrentProgress(true);
    } else if (st === YT_ENDED) {
      setPlaying(false);
      playerWrap.classList.remove("is-paused");
      setCover("ended");
      if (player.film) recordHistory(player.film, 0, getMediaDuration(), true);
    }
    updateProgress();
  }

  function onPlayerError(session, code) {
    if (session !== player.session) return;
    if (code === 100) {
      showPlayerError("Video tidak ditemukan atau bersifat privat.");
    } else if (code === 101 || code === 150) {
      showPlayerError("Pemilik video tidak mengizinkan video ini diputar di website lain.");
    } else {
      showPlayerError("Video tidak dapat diputar. Coba muat ulang halaman.");
    }
  }

  async function startYouTube(film, videoId, session) {
    player.mode = "yt";
    if (btnSpeed) {
      btnSpeed.hidden = false;
      btnSpeed.textContent = "1x";
    }
    setCover("loading", "Memuat video...");
    playerHost.classList.add("is-yt");
    let api;
    try {
      api = await loadYouTubeApi();
    } catch (e) {
      if (session === player.session) startFallback(film);
      return;
    }
    if (session !== player.session) return;

    const target = document.createElement("div");
    playerHost.appendChild(target);
    const vars = {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      rel: 0,
      playsinline: 1,
      modestbranding: 1
    };
    if (/^https?:$/.test(window.location.protocol)) vars.origin = window.location.origin;

    player.yt = new api.Player(target, {
      videoId: videoId,
      playerVars: vars,
      events: {
        onReady: () => onPlayerReady(session),
        onStateChange: (e) => onPlayerState(session, e.data),
        onError: (e) => onPlayerError(session, e.data)
      }
    });
  }

  let modalCloseTimer = null;

  function syncModalModeSwitch(film, activeMode) {
    if (!modalModeSwitch) return;
    const hasTrailer = !!(film && film.trailerUrl);
    const hasFilm = !!(film && !film.segera && film.videoEmbedUrl);
    modalModeSwitch.hidden = !(hasTrailer && hasFilm);
    if (modeTrailerBtn) {
      modeTrailerBtn.classList.toggle("is-active", activeMode === "trailer");
      modeTrailerBtn.setAttribute("aria-pressed", activeMode === "trailer" ? "true" : "false");
    }
    if (modeFilmBtn) {
      modeFilmBtn.classList.toggle("is-active", activeMode === "film");
      modeFilmBtn.setAttribute("aria-pressed", activeMode === "film" ? "true" : "false");
    }
  }

  function playSourceUrl(film, rawUrl) {
    const videoId = youtubeId(rawUrl);
    if (videoId) {
      controls.hidden = false;
      setCoverImage(film);
      startYouTube(film, videoId, player.session);
    } else if (isDirectVideoUrl(rawUrl)) {
      startDirectVideo(film, player.session, rawUrl);
    } else {
      startFallback(film, rawUrl);
    }
  }

  function switchModalSource(nextMode) {
    const film = player.film;
    if (!film) return;
    const targetUrl = nextMode === "trailer" ? film.trailerUrl : film.videoEmbedUrl;
    if (!targetUrl || player.sourceMode === nextMode) return;
    if (fullscreenElement() === playerWrap) {
      exitFullscreen();
    }
    teardownPlayer();
    player.film = film;
    player.sourceMode = nextMode;
    syncModalModeSwitch(film, nextMode);
    playSourceUrl(film, targetUrl);
  }

  function syncScrollLock() {
    const isVisible = (el) => !!(el && !el.hidden && !el.classList.contains("is-closing") && !el.classList.contains("is-leaving"));
    const adminModal = $("#adminModal");
    const maintOverlay = $("#maintenanceOverlay");
    const splashEl = $("#splashScreen");
    const locked =
      isVisible(modal) ||
      isVisible(soonModal) ||
      isVisible(devModal) ||
      isVisible(adminModal) ||
      isVisible(maintOverlay) ||
      isVisible(splashEl);
    document.documentElement.classList.toggle("no-scroll", locked);
    document.body.classList.toggle("no-scroll", locked);
  }

  window.addEventListener("gemorca:scroll-lock-sync", syncScrollLock);

  function openModal(film, options) {
    if (modalCloseTimer) {
      clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    modal.classList.remove("is-closing");
    if (modal.hidden) lastFocused = document.activeElement;
    teardownPlayer();
    player.film = film;
    const wantTrailer = !!(options && options.mode === "trailer" && film.trailerUrl) || !!(film.segera && film.trailerUrl);
    const activeMode = wantTrailer ? "trailer" : "film";
    player.sourceMode = activeMode;
    if (!film.segera) {
      trackView(film);
      recordHistory(film);
    }

    $("#modalTitle").textContent = film.judul;
    modalDesc.textContent = film.deskripsi || "";
    modalDesc.hidden = !film.deskripsi;
    const views = viewsOf(film);
    const viewsText = views > 0 ? views.toLocaleString("id-ID") + " tayangan" : "";
    const metaText = [film.genre, film.negara, film.tahun, viewsText].filter(Boolean).join(" \u2022 ");
    modalMeta.textContent = metaText;
    modalMeta.hidden = !metaText;
    if (modalFav) {
      modalFav.dataset.favId = film.id;
      setFavButtonState(modalFav, isFavorite(film.id));
    }

    renderSeries(film);
    renderRelated(film);
    if (modalInfo) modalInfo.scrollTop = 0;

    modal.hidden = false;
    playerWrap.classList.add("ui-on");
    syncScrollLock();

    const targetHash = "#film-" + encodeURIComponent(film.id);
    if (!film.segera && window.location.hash !== targetHash) {
      history.pushState({ filmId: film.id }, "", targetHash);
    }

    syncModalModeSwitch(film, activeMode);
    const initialUrl = activeMode === "trailer" ? film.trailerUrl : film.videoEmbedUrl;
    playSourceUrl(film, initialUrl);
    modalClose.focus();
  }

  if (modeTrailerBtn) {
    modeTrailerBtn.addEventListener("click", () => switchModalSource("trailer"));
  }
  if (modeFilmBtn) {
    modeFilmBtn.addEventListener("click", () => switchModalSource("film"));
  }

  function closeModal() {
    if (modal.hidden || modalCloseTimer) return;
    exitFullscreen();
    teardownPlayer();
    renderHistory();
    modal.classList.add("is-closing");
    syncScrollLock();
    if (window.location.hash.indexOf("#film-") === 0) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    const finishClose = () => {
      modalCloseTimer = null;
      modal.classList.remove("is-closing");
      modal.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    };
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      finishClose();
    } else {
      modal.classList.add("is-closing");
      modalCloseTimer = setTimeout(finishClose, 180);
    }
  }

  function applyHashRoute() {
    const match = /^#film-(.+)$/.exec(window.location.hash);
    if (!match) {
      if (!modal.hidden) closeModal();
      return;
    }
    const film = findFilm(decodeURIComponent(match[1]));
    if (film && !film.segera) openModal(film);
  }

  window.addEventListener("popstate", applyHashRoute);

  function onPlayerKey(e) {
    if (modal.hidden || !player.ready) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target.tagName;
    if (e.key === " ") {
      if (tag === "BUTTON" || tag === "INPUT") return;
      e.preventDefault();
      togglePlay();
      return;
    }
    if (tag === "INPUT" && e.key.startsWith("Arrow")) return;

    const key = e.key.toLowerCase();
    if (key === "arrowleft") seekBy(-SEEK_STEP_SECONDS);
    else if (key === "arrowright") seekBy(SEEK_STEP_SECONDS);
    else if (key === "arrowup") setVolume((player.yt.isMuted() ? 0 : player.yt.getVolume()) + VOLUME_STEP);
    else if (key === "arrowdown") setVolume((player.yt.isMuted() ? 0 : player.yt.getVolume()) - VOLUME_STEP);
    else if (key === "m") toggleMute();
    else if (key === "f") toggleFullscreen();
    else if (key === "k") togglePlay();
    else return;
    e.preventDefault();
  }

  const soonModal = $("#soonModal");
  const soonModalClose = $("#soonModalClose");
  const soonModalPoster = $("#soonModalPoster");
  const soonModalTitle = $("#soonModalTitle");
  const soonModalMeta = $("#soonModalMeta");
  const soonModalDesc = $("#soonModalDesc");
  const soonFavBtn = $("#soonFavBtn");
  const soonTrailerBtn = $("#soonTrailerBtn");
  let activeSoonFilm = null;
  let soonModalTimer = null;

  function syncSoonFavBtn() {
    if (!soonFavBtn || !activeSoonFilm) return;
    const fav = isFavorite(activeSoonFilm.id);
    soonFavBtn.textContent = fav ? "Sudah di Favorit (Ingatkan Aktif)" : "Ingatkan Saya (Favorit)";
    soonFavBtn.classList.toggle("btn-glass", fav);
    soonFavBtn.classList.toggle("btn-primary", !fav);
  }

  function openSoonModal(film) {
    if (!soonModal || !film) return;
    activeSoonFilm = film;
    if (soonModalTimer) {
      clearTimeout(soonModalTimer);
      soonModalTimer = null;
    }
    soonModal.classList.remove("is-closing");
    if (soonModalPoster) {
      if (film.posterUrl) {
        soonModalPoster.src = film.posterUrl;
        soonModalPoster.alt = "Poster " + film.judul;
        soonModalPoster.hidden = false;
      } else {
        soonModalPoster.hidden = true;
      }
    }
    if (soonModalTitle) soonModalTitle.textContent = film.judul;
    if (soonModalMeta) {
      const parts = [
        film.tahun,
        film.tipe === "series" ? "Series" : "Film",
        film.negara,
        film.genre
      ].filter(Boolean);
      soonModalMeta.textContent = parts.join(" \u2022 ");
    }
    if (soonModalDesc) {
      soonModalDesc.textContent = film.deskripsi || "Sinopsis belum tersedia.";
    }
    if (soonTrailerBtn) {
      soonTrailerBtn.hidden = !film.trailerUrl;
    }
    syncSoonFavBtn();
    soonModal.hidden = false;
    syncScrollLock();
    if (soonModalClose) soonModalClose.focus();
  }

  function closeSoonModal() {
    if (!soonModal || soonModal.hidden) return;
    soonModal.classList.add("is-closing");
    syncScrollLock();
    soonModalTimer = setTimeout(() => {
      soonModal.hidden = true;
      soonModal.classList.remove("is-closing");
      soonModalTimer = null;
      activeSoonFilm = null;
    }, 180);
  }

  if (soonModal) {
    if (soonModalClose) soonModalClose.addEventListener("click", closeSoonModal);
    soonModal.addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-soon-close")) closeSoonModal();
    });
    if (soonTrailerBtn) {
      soonTrailerBtn.addEventListener("click", () => {
        const film = activeSoonFilm;
        if (!film || !film.trailerUrl) return;
        closeSoonModal();
        openModal(film, { mode: "trailer" });
      });
    }
    if (soonFavBtn) {
      soonFavBtn.addEventListener("click", () => {
        if (!activeSoonFilm) return;
        const id = String(activeSoonFilm.id);
        toggleFavorite(id);
        const nowFav = isFavorite(id);
        let notify = readSoonNotify();
        notify = nowFav
          ? (notify.includes(id) ? notify : notify.concat(id))
          : notify.filter((x) => x !== id);
        writeSoonNotify(notify);
        syncSoonFavBtn();
      });
    }
  }

  if (soonViewAll) {
    soonViewAll.addEventListener("click", () => {
      state.type = "soon";
      state.page = 1;
      renderGrid();
      scrollToCatalog();
    });
  }

  if (soonList) {
    soonList.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const film = findFilm(card.closest(".card-wrap").dataset.id);
      if (film) openSoonModal(film);
    });
  }

  grid.addEventListener("click", (e) => {
    const favBtn = e.target.closest(".card-fav");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.favId);
      return;
    }
    const card = e.target.closest(".card");
    if (!card) return;
    const film = findFilm(card.closest(".card-wrap").dataset.id);
    if (!film) return;
    if (film.segera) openSoonModal(film);
    else openModal(film);
  });

  function shareFilm(film) {
    const shareUrl = window.location.origin + "/film/" + encodeURIComponent(film.id);
    const shareData = {
      title: film.judul,
      text: "Tonton \"" + film.judul + "\" di Gemorca Stream",
      url: shareUrl
    };

    if (navigator.share) {
      navigator.share(shareData).catch(() => { });
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => {
          if (window.Swal) {
            Swal.fire({
              toast: true,
              position: "top-end",
              icon: "success",
              title: "Tautan berhasil disalin ke clipboard!",
              showConfirmButton: false,
              timer: 2200,
              timerProgressBar: true
            });
          }
        })
        .catch(() => { });
    }
  }

  if (modalFav) {
    modalFav.addEventListener("click", () => {
      if (player.film) toggleFavorite(player.film.id);
    });
  }

  if (modalShare) {
    modalShare.addEventListener("click", () => {
      if (player.film) shareFilm(player.film);
    });
  }

  chipsBox.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.genre = chip.dataset.genre;
    state.page = 1;
    syncChips();
    renderGrid();
    if (chipsBox.scrollWidth > chipsBox.clientWidth) {
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const left = chip.offsetLeft - chipsBox.clientWidth / 2 + chip.offsetWidth / 2;
      chipsBox.scrollTo({ left: Math.max(0, left), behavior: calm ? "auto" : "smooth" });
    }
  });

  if (pagination) {
    pagination.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-page]");
      if (!btn || btn.disabled) return;
      const next = Number(btn.dataset.page);
      if (!Number.isFinite(next) || next === state.page) return;
      state.page = next;
      renderGrid();
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollToCatalog(calm);
    });

    pagination.addEventListener("change", (e) => {
      if (!e.target.matches(".page-jump__select")) return;
      const next = Number(e.target.value);
      if (!Number.isFinite(next) || next === state.page) return;
      state.page = next;
      renderGrid();
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollToCatalog(calm);
    });
  }

  let suggestIndex = -1;

  function closeSuggestions() {
    if (!searchSuggest) return;
    searchSuggest.hidden = true;
    searchSuggest.textContent = "";
    searchInput.setAttribute("aria-expanded", "false");
    suggestIndex = -1;
  }

  function syncSearchClear() {
    if (searchClear) searchClear.hidden = searchInput.value.length === 0;
  }

  function renderSuggestions(query) {
    if (!searchSuggest) return;
    const q = query.trim().toLowerCase();
    searchSuggest.textContent = "";
    if (!q) {
      closeSuggestions();
      return;
    }
    const matches = FILMS.filter(
      (f) => f.judul.toLowerCase().includes(q) || (f.genre && f.genre.toLowerCase().includes(q))
    ).slice(0, 6);
    if (!matches.length) {
      closeSuggestions();
      return;
    }
    matches.forEach((film) => {
      const li = makeEl("li", "suggest-item");
      li.setAttribute("role", "option");
      li.dataset.id = film.id;
      li.dataset.title = film.judul;

      const thumb = makeEl("span", "suggest-thumb");
      if (film.posterUrl) {
        const img = new Image();
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.src = film.posterUrl;
        img.addEventListener("error", () => {
          img.remove();
          thumb.textContent = film.judul.slice(0, 1).toUpperCase();
        });
        thumb.appendChild(img);
      } else {
        thumb.textContent = film.judul.slice(0, 1).toUpperCase();
      }

      const info = makeEl("span", "suggest-info");
      info.appendChild(makeEl("span", "suggest-title", film.judul));
      const metaParts = [film.genre, film.tahun].filter(Boolean).join(" \u2022 ");
      if (metaParts) info.appendChild(makeEl("span", "suggest-meta", metaParts));

      li.append(thumb, info);
      searchSuggest.appendChild(li);
    });
    suggestIndex = -1;
    searchSuggest.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
  }

  function pickSuggestion(li) {
    if (!li) return;
    const title = li.dataset.title || li.textContent;
    searchInput.value = title;
    syncSearchClear();
    state.query = title;
    state.page = 1;
    renderGrid();
    closeSuggestions();
  }

  searchInput.addEventListener("input", () => {
    syncSearchClear();
    state.query = searchInput.value;
    state.page = 1;
    renderGrid();
    renderSuggestions(searchInput.value);
  });

  if (searchClear) {
    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      syncSearchClear();
      state.query = "";
      state.page = 1;
      closeSuggestions();
      renderGrid();
      searchInput.focus();
    });
  }

  searchInput.addEventListener("keydown", (e) => {
    const items = searchSuggest && !searchSuggest.hidden ? Array.from(searchSuggest.children) : [];
    if (e.key === "Enter") {
      if (items.length && suggestIndex >= 0 && items[suggestIndex]) {
        e.preventDefault();
        pickSuggestion(items[suggestIndex]);
        return;
      }
      closeSuggestions();
      scrollToCatalog(false);
      return;
    }
    if (e.key === "Escape") {
      closeSuggestions();
      return;
    }
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      suggestIndex = (suggestIndex + 1) % items.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      suggestIndex = (suggestIndex - 1 + items.length) % items.length;
    } else {
      return;
    }
    items.forEach((li, i) => li.classList.toggle("is-active", i === suggestIndex));
    items[suggestIndex].scrollIntoView({ block: "nearest" });
  });

  if (searchSuggest) {
    searchSuggest.addEventListener("click", (e) => {
      pickSuggestion(e.target.closest("li"));
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search")) closeSuggestions();
    });
  }

  resetButton.addEventListener("click", resetFilter);

  document.querySelectorAll("[data-home]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      resetFilter();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  const devContactBtn = $("#devContactBtn");
  const devModal = $("#devModal");
  const devModalClose = $("#devModalClose");
  let devModalTimer = null;

  function openDevModal() {
    if (!devModal) return;
    if (devModalTimer) {
      clearTimeout(devModalTimer);
      devModalTimer = null;
    }
    devModal.classList.remove("is-closing");
    devModal.hidden = false;
    syncScrollLock();
    if (devModalClose) devModalClose.focus();
  }

  function closeDevModal() {
    if (!devModal || devModal.hidden) return;
    devModal.classList.add("is-closing");
    syncScrollLock();
    devModalTimer = setTimeout(() => {
      devModal.hidden = true;
      devModal.classList.remove("is-closing");
      devModalTimer = null;
      if (devContactBtn) devContactBtn.focus();
    }, 180);
  }

  if (devContactBtn && devModal) {
    devContactBtn.addEventListener("click", openDevModal);
    if (devModalClose) devModalClose.addEventListener("click", closeDevModal);
    devModal.addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-dev-close")) closeDevModal();
    });
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (soonModal && !soonModal.hidden) {
        closeSoonModal();
        return;
      }
      if (devModal && !devModal.hidden) {
        closeDevModal();
        return;
      }
      if (installModal && !installModal.hidden) {
        closeInstallModal();
        return;
      }
      closeModal();
    } else onPlayerKey(e);
  });

  if (mbFormatToggle) {
    mbFormatToggle.addEventListener("click", () => {
      const isOpen = playerWrap.classList.toggle("is-mb-format-open");
      mbFormatToggle.setAttribute("aria-expanded", String(isOpen));
      const modalBox = modal ? modal.querySelector(".modal-box") : null;
      const isDesktop = !playerWrap.classList.contains("is-mb-compact");
      if (modalBox) {
        modalBox.classList.toggle("has-mb-format-open", isOpen && isDesktop);
        if (isDesktop) {
          requestAnimationFrame(() => {
            if (isOpen && mbFormatBar) {
              mbFormatBar.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
              modalBox.scrollTo({ top: 0, behavior: "smooth" });
            }
          });
        }
      }
    });
    if (mbFormatTip) {
      mbFormatTip.addEventListener("click", () => mbFormatToggle.click());
    }
  }

  let lastTouchTime = 0;

  playerWrap.addEventListener("contextmenu", (e) => e.preventDefault());
  playerWrap.addEventListener("mousemove", () => {
    if (Date.now() - lastTouchTime < 600) return;
    showUi();
  });
  playerWrap.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") lastTouchTime = Date.now();
    if (player.sourceMode === "trailer" && playerSurface.contains(e.target)) return;
    showUi();
  });
  playerWrap.addEventListener("focusin", (e) => {
    if (player.sourceMode === "trailer" && playerSurface.contains(e.target)) return;
    showUi();
  });
  playerWrap.addEventListener("mouseleave", () => {
    player.uiHover = false;
    hideUi();
  });
  [$(".modal-bar"), controls].forEach((el) => {
    if (!el) return;
    el.addEventListener("mouseenter", () => {
      player.uiHover = true;
      showUi();
    });
    el.addEventListener("mouseleave", () => {
      player.uiHover = false;
      showUi();
    });
  });

  let lastSurfaceTap = { time: 0, side: "" };
  let suppressNextClick = false;

  function surfaceSide(clientX) {
    const rect = playerSurface.getBoundingClientRect();
    if (!rect.width) return "center";
    const ratio = (clientX - rect.left) / rect.width;
    if (ratio < 0.35) return "left";
    if (ratio > 0.65) return "right";
    return "center";
  }

  playerSurface.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "touch" || !player.ready) return;
    const now = Date.now();
    const side = surfaceSide(e.clientX);
    if (side !== "center" && side === lastSurfaceTap.side && now - lastSurfaceTap.time < 280) {
      e.preventDefault();
      suppressNextClick = true;
      lastSurfaceTap = { time: 0, side: "" };
      if (side === "left") {
        seekBy(-SEEK_STEP_SECONDS);
        flashSeekToast("left", "-" + SEEK_STEP_SECONDS + " dtk");
      } else {
        seekBy(SEEK_STEP_SECONDS);
        flashSeekToast("right", "+" + SEEK_STEP_SECONDS + " dtk");
      }
      return;
    }
    lastSurfaceTap = { time: now, side: side };
  });

  playerSurface.addEventListener("click", (e) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (player.sourceMode === "trailer" && e.detail > 0) {
      const icon = playerSurface.querySelector(".surface-icon");
      if (icon) {
        const rect = icon.getBoundingClientRect();
        const inCenter =
          rect.width > 0 &&
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (!inCenter) {
          if (playerWrap.classList.contains("ui-on")) hideUi(true);
          else showUi();
          return;
        }
      }
    }
    togglePlay();
  });

  playerSurface.addEventListener("dblclick", (e) => {
    const side = surfaceSide(e.clientX);
    if (side === "left" && player.ready) {
      seekBy(-SEEK_STEP_SECONDS);
      flashSeekToast("left", "-" + SEEK_STEP_SECONDS + " dtk");
    } else if (side === "right" && player.ready) {
      seekBy(SEEK_STEP_SECONDS);
      flashSeekToast("right", "+" + SEEK_STEP_SECONDS + " dtk");
    } else {
      toggleFullscreen();
    }
  });

  btnPlay.addEventListener("click", togglePlay);
  btnMute.addEventListener("click", toggleMute);
  if (btnSpeed) btnSpeed.addEventListener("click", cyclePlaybackSpeed);
  btnFullscreen.addEventListener("click", toggleFullscreen);
  btnFullscreen.hidden = !requestFullscreenFn;
  if (historyClear) historyClear.addEventListener("click", clearHistory);

  coverButton.addEventListener("click", () => {
    if (!player.ready) return;
    if (player.mode === "video" && player.video) {
      if (player.video.ended) player.video.currentTime = 0;
      player.video.play().catch(() => { });
      return;
    }
    if (!player.yt) return;
    if (player.yt.getPlayerState() === YT_ENDED) player.yt.seekTo(0, true);
    player.yt.playVideo();
  });

  seekBar.addEventListener("input", () => {
    player.seeking = true;
    const ratio = Number(seekBar.value) / 1000;
    seekBar.style.setProperty("--progress", ratio * 100 + "%");
    if (player.ready) {
      const duration = getMediaDuration();
      timeLabel.textContent = formatTime(duration * ratio) + " / " + formatTime(duration);
    }
  });

  seekBar.addEventListener("change", () => {
    if (player.ready) {
      const duration = getMediaDuration();
      seekMediaTo((duration * Number(seekBar.value)) / 1000);
    }
    player.seeking = false;
  });

  volumeBar.addEventListener("input", () => setVolume(Number(volumeBar.value)));

  let fsMaskTimer = null;

  const syncFullscreenClass = () => {
    const fsEl = fullscreenElement();
    const isFs = fsEl === playerWrap;
    const isIframeFs = !!(fsEl && fsEl.tagName === "IFRAME" && playerHost.contains(fsEl));

    playerWrap.classList.toggle("is-fullscreen", isFs);
    if (isFs || isIframeFs) lockLandscapeOrientation();
    else unlockOrientation();

    if (isIframeFs) {
      clearTimeout(fsMaskTimer);
      playerWrap.classList.add("is-iframe-fs-mask");
    } else if (playerWrap.classList.contains("is-iframe-fs-mask")) {
      clearTimeout(fsMaskTimer);
      syncMovieboxScale();
      fsMaskTimer = setTimeout(() => {
        syncMovieboxScale();
        playerWrap.classList.remove("is-iframe-fs-mask");
      }, 450);
    }

    requestAnimationFrame(() => syncMovieboxScale());
  };
  document.addEventListener("fullscreenchange", syncFullscreenClass);
  document.addEventListener("webkitfullscreenchange", syncFullscreenClass);

  document.addEventListener("focusin", (e) => {
    if (!modal.hidden && !modal.contains(e.target)) modalClose.focus();
  });

  let backTopTimer = null;

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 20);
    if (mobileNav && document.activeElement !== searchInput) {
      if (state.genre === FAVORITE_GENRE && y > 120) setMobileNavActive("fav");
      else if (y > 220) setMobileNavActive(state.type === "series" ? "series" : "film");
      else setMobileNavActive("home");
    }
    if (!backTop) return;
    const show = y > 420;
    if (show) {
      if (backTopTimer) {
        clearTimeout(backTopTimer);
        backTopTimer = null;
      }
      if (backTop.hidden) {
        backTop.hidden = false;
        requestAnimationFrame(() => backTop.classList.add("is-visible"));
      } else {
        backTop.classList.add("is-visible");
      }
    } else if (!backTop.hidden && backTop.classList.contains("is-visible")) {
      backTop.classList.remove("is-visible");
      backTopTimer = setTimeout(() => {
        backTop.hidden = true;
        backTopTimer = null;
      }, 250);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  if (backTop) {
    backTop.addEventListener("click", () => {
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    });
  }

  if (navFav) {
    navFav.addEventListener("click", () => {
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      state.genre = state.genre === FAVORITE_GENRE ? ALL_GENRES : FAVORITE_GENRE;
      state.page = 1;
      syncChips();
      renderGrid();
      scrollToCatalog(calm);
    });
  }

  if (mobileNav) {
    mobileNav.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mnav]");
      if (!btn) return;
      const action = btn.dataset.mnav;
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (action === "home") {
        resetFilter();
        setMobileNavActive("home");
        window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
      } else if (action === "film" || action === "series") {
        if (state.genre === FAVORITE_GENRE) state.genre = ALL_GENRES;
        state.type = action;
        state.page = 1;
        syncChips();
        renderGrid();
        setMobileNavActive(action);
        scrollToCatalog(calm);
      } else if (action === "fav") {
        state.genre = FAVORITE_GENRE;
        state.page = 1;
        syncChips();
        renderGrid();
        setMobileNavActive("fav");
        scrollToCatalog(calm);
      } else if (action === "search") {
        setMobileNavActive("search");
        searchInput.focus();
      } else if (action === "install" && navInstall) {
        navInstall.click();
      }
    });

    searchInput.addEventListener("focus", () => setMobileNavActive("search"));
    searchInput.addEventListener("blur", () => onScroll());
  }

  const titleCollator = new Intl.Collator("id", { numeric: true, sensitivity: "base" });

  function yearOf(film) {
    const y = parseInt(String(film.tahun || "").trim(), 10);
    return Number.isFinite(y) ? y : -Infinity;
  }

  function assignRandomOrder(films) {
    const order = films.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    films.forEach((film, i) => {
      film._rand = order[i];
    });
  }

  function compareFilms(mode) {
    return (a, b) => {
      if (mode === "random") return (a._rand || 0) - (b._rand || 0);
      if (mode === "az") return titleCollator.compare(a.judul, b.judul) || a.id - b.id;
      if (mode === "popular") {
        const diff = viewsOf(b) - viewsOf(a);
        if (diff !== 0) return diff;
      }
      const ya = yearOf(a);
      const yb = yearOf(b);
      if (ya !== yb) {
        if (ya === -Infinity) return 1;
        if (yb === -Infinity) return -1;
        return mode === "oldest" ? ya - yb : yb - ya;
      }
      return a.id - b.id;
    };
  }

  function sortFilms(films, mode) {
    return films.slice().sort(compareFilms(mode));
  }

  function viewKey(film) {
    return String(film && film.judul ? film.judul : "").trim().toLowerCase();
  }

  function viewsOf(film) {
    return viewCounts[viewKey(film)] || 0;
  }

  function normalizeViews(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    Object.keys(raw).forEach((k) => {
      const n = Number(raw[k]);
      if (Number.isFinite(n) && n > 0) out[String(k).trim().toLowerCase()] = n;
    });
    return out;
  }

  function ensurePopularOption() {
    if (!sortSelect || sortSelect.querySelector('option[value="popular"]')) return;
    const hasViews = Object.keys(viewCounts).length > 0;
    if (!hasViews) return;
    const opt = document.createElement("option");
    opt.value = "popular";
    opt.textContent = "Terpopuler";
    const newestOpt = sortSelect.querySelector('option[value="newest"]');
    sortSelect.insertBefore(opt, newestOpt || null);
    sortSelect.value = state.sort;
  }

  async function loadViews() {
    try {
      const raw = sessionStorage.getItem(VIEWS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.savedAt < SHEET_CACHE_TTL_MS) {
          viewCounts = normalizeViews(parsed.views);
          ensurePopularOption();
          return;
        }
      }
    } catch (e) {
      viewCounts = {};
    }

    const controller = "AbortController" in window ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;
    try {
      const res = await fetch(STATS_URL + "?action=views", {
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!data || data.ok === false) throw new Error("Respons views tidak valid");
      viewCounts = normalizeViews(data.views);
      try {
        sessionStorage.setItem(VIEWS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), views: viewCounts }));
      } catch (e) {
        
      }
      ensurePopularOption();
      if (state.sort === "popular") renderGrid();
    } catch (err) {
      console.warn("Data tayangan tidak tersedia.", err);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function trackView(film) {
    const key = viewKey(film);
    if (!key) return;
    let seen = [];
    try {
      seen = JSON.parse(sessionStorage.getItem(VIEWED_KEY) || "[]");
    } catch (e) {
      seen = [];
    }
    if (seen.includes(key)) return;
    seen.push(key);
    try {
      sessionStorage.setItem(VIEWED_KEY, JSON.stringify(seen));
    } catch (e) {
      
    }
    viewCounts[key] = (viewCounts[key] || 0) + 1;
    try {
      sessionStorage.removeItem(VIEWS_CACHE_KEY);
    } catch (e) {
      
    }
    fetch(STATS_URL + "?action=view&title=" + encodeURIComponent(film.judul), {
      mode: "no-cors",
      keepalive: true
    }).catch(() => { });
  }

  function seriesKey(film) {
    return String((film && film.seri) || "").trim().toLowerCase();
  }

  function seriesFilms(film) {
    const key = seriesKey(film);
    if (!key) return [];
    const list = FILMS.filter((f) => seriesKey(f) === key && ((!f.segera && f.videoEmbedUrl) || f.id === film.id || f.segera));
    const compareSeriesOrder = (a, b) => {
      if (a.urutan && b.urutan && a.urutan !== b.urutan) return a.urutan - b.urutan;
      if (a.urutan !== b.urutan) return a.urutan ? -1 : 1;
      const ya = yearOf(a);
      const yb = yearOf(b);
      if (ya !== yb) {
        if (ya === -Infinity) return 1;
        if (yb === -Infinity) return -1;
        return ya - yb;
      }
      return titleCollator.compare(a.judul, b.judul) || a.id - b.id;
    };
    list.sort(compareSeriesOrder);

    const used = new Set();
    list.forEach((f) => {
      if (f.urutan > 0) used.add(f.urutan);
    });
    let nextFree = 1;
    const entries = list.map((f) => {
      let partNum = f.urutan;
      if (!(partNum > 0)) {
        while (used.has(nextFree)) nextFree++;
        partNum = nextFree;
        used.add(partNum);
      }
      return { film: f, partNum: partNum };
    });

    entries.sort((a, b) => {
      if (a.partNum !== b.partNum) return a.partNum - b.partNum;
      return compareSeriesOrder(a.film, b.film);
    });
    return entries;
  }

  function renderSeries(film) {
    if (!modalSeries || !seriesList) return;
    const entries = seriesFilms(film);
    seriesList.replaceChildren();
    if (entries.length < 2) {
      modalSeries.hidden = true;
      if (seriesNextBtn) seriesNextBtn.hidden = true;
      return;
    }

    modalSeries.hidden = false;
    if (seriesTitle) seriesTitle.textContent = "Seri " + String(film.seri).trim();

    const curIdx = entries.findIndex((e) => e.film.id === film.id);
    const nextEntry = curIdx >= 0 ? entries.slice(curIdx + 1).find((e) => !e.film.segera && e.film.videoEmbedUrl) : null;
    if (seriesNextBtn) {
      if (nextEntry) {
        seriesNextBtn.textContent = "Lanjut Bagian " + nextEntry.partNum + ": " + nextEntry.film.judul;
        seriesNextBtn.hidden = false;
        seriesNextBtn.onclick = () => openModal(nextEntry.film);
      } else {
        seriesNextBtn.hidden = true;
        seriesNextBtn.onclick = null;
      }
    }

    entries.forEach(({ film: f, partNum }) => {
      const li = document.createElement("li");
      const btn = makeEl("button", "related-item");
      btn.type = "button";
      const isCurrent = f.id === film.id;
      const isSoon = !!(f.segera || !f.videoEmbedUrl);

      if (isCurrent) {
        btn.classList.add("is-current");
        btn.disabled = true;
        btn.setAttribute("aria-current", "true");
      } else if (isSoon) {
        btn.disabled = true;
      } else {
        btn.setAttribute("aria-label", "Tonton Bagian " + partNum + ": " + f.judul);
        btn.addEventListener("click", () => openModal(f));
      }

      const poster = makeEl("div", "related-poster");
      const src = f.posterUrl || f.bannerUrl;
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        poster.appendChild(img);
      }
      btn.appendChild(poster);

      const badgeText = isCurrent
        ? "Bagian " + partNum + " \u2022 Diputar"
        : isSoon
          ? "Bagian " + partNum + " \u2022 Segera"
          : "Bagian " + partNum;
      btn.appendChild(makeEl("span", "series-badge", badgeText));
      btn.appendChild(makeEl("span", "related-name", f.judul));
      li.appendChild(btn);
      seriesList.appendChild(li);
    });
  }

  function relatedFilms(film) {
    const genres = splitGenre(film.genre).map((g) => g.toLowerCase());
    if (!genres.length) return [];
    const curSeries = seriesKey(film);
    const newest = compareFilms("newest");
    return FILMS.filter((f) => {
      if (f.id === film.id || f.segera || !f.videoEmbedUrl) return false;
      if (curSeries && seriesKey(f) === curSeries) return false;
      return true;
    })
      .map((f) => {
        const shared = splitGenre(f.genre).filter((g) => genres.includes(g.toLowerCase())).length;
        return { film: f, shared: shared };
      })
      .filter((x) => x.shared > 0)
      .sort((a, b) => b.shared - a.shared || newest(a.film, b.film))
      .slice(0, RELATED_MAX)
      .map((x) => x.film);
  }

  function renderRelated(film) {
    if (!modalRelated || !relatedList) return;
    const films = relatedFilms(film);
    relatedList.replaceChildren();
    modalRelated.hidden = films.length === 0;
    films.forEach((f) => {
      const li = document.createElement("li");
      const btn = makeEl("button", "related-item");
      btn.type = "button";
      btn.setAttribute("aria-label", "Tonton " + f.judul);
      const poster = makeEl("div", "related-poster");
      const src = f.posterUrl || f.bannerUrl;
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        poster.appendChild(img);
      }
      btn.appendChild(poster);
      btn.appendChild(makeEl("span", "related-name", f.judul));
      btn.addEventListener("click", () => openModal(f));
      li.appendChild(btn);
      relatedList.appendChild(li);
    });
  }

  function isStandalone() {
    return (
      installed ||
      window.navigator.standalone === true ||
      /Electron/i.test(navigator.userAgent || "") ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
    );
  }

  function isIos() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent || "") ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function installDismissed() {
    try {
      return localStorage.getItem(INSTALL_DISMISSED_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function refreshInstallUi() {
    if (!navInstall || !installCard) return;
    if (isStandalone()) {
      navInstall.hidden = true;
      if (mobileInstall) mobileInstall.hidden = true;
      installCard.hidden = true;
      return;
    }
    const canPrompt = !!installEvent;
    const ios = isIos();
    navInstall.hidden = false;
    if (mobileInstall) mobileInstall.hidden = false;
    installCardBtn.hidden = !canPrompt;
    if (canPrompt) {
      installDesc.textContent = "Buka lebih cepat dari layar utama, tampil layar penuh, tanpa mengetik alamat situs.";
    } else if (ios) {
      installDesc.textContent = "Ketuk ikon Bagikan di Safari, lalu pilih Tambah ke Layar Utama.";
    } else {
      installDesc.textContent = "Buka menu browser Anda, lalu pilih Instal aplikasi atau Tambahkan ke layar utama.";
    }
    installCard.hidden = installDismissed() || !(canPrompt || ios);
  }

  async function promptInstall() {
    if (!installEvent) return;
    const promptEvent = installEvent;
    installEvent = null;
    try {
      promptEvent.prompt();
      await promptEvent.userChoice;
    } catch (e) {
      
    }
    refreshInstallUi();
  }

  const installModal = $("#installModal");
  const installModalClose = $("#installModalClose");
  const installAndroidLink = $("#installAndroidLink");
  const installAndroidBadge = $("#installAndroidBadge");
  const installAndroidSub = $("#installAndroidSub");
  const installWindowsLink = $("#installWindowsLink");
  const installWindowsBadge = $("#installWindowsBadge");
  const installWindowsSub = $("#installWindowsSub");
  const installIosHint = $("#installIosHint");
  let installModalTimer = null;

  function isAndroid() {
    return /Android/i.test(navigator.userAgent || "");
  }

  function isWindows() {
    return /Windows/i.test(navigator.userAgent || "");
  }

  function updateInstallModal() {
    if (!installModal) return;
    const downloads = (window.GEMORCA_CONFIG && window.GEMORCA_CONFIG.APP_DOWNLOADS) || {};
    const apkUrl = String(downloads.ANDROID_APK_URL || "").trim();
    const exeUrl = String(downloads.WINDOWS_EXE_URL || "").trim();
    const android = isAndroid();
    const windows = isWindows();

    if (installAndroidLink) {
      installAndroidLink.classList.toggle("is-recommended", android);
      if (installAndroidBadge) installAndroidBadge.hidden = !android;
      if (apkUrl) {
        installAndroidLink.href = apkUrl;
        installAndroidLink.classList.remove("is-disabled");
        installAndroidLink.removeAttribute("aria-disabled");
        if (installAndroidSub) installAndroidSub.textContent = "Download file .apk";
      } else {
        installAndroidLink.removeAttribute("href");
        installAndroidLink.classList.add("is-disabled");
        installAndroidLink.setAttribute("aria-disabled", "true");
        if (installAndroidSub) installAndroidSub.textContent = "Segera tersedia";
      }
    }

    if (installWindowsLink) {
      installWindowsLink.classList.toggle("is-recommended", windows);
      if (installWindowsBadge) installWindowsBadge.hidden = !windows;
      if (exeUrl) {
        installWindowsLink.href = exeUrl;
        installWindowsLink.classList.remove("is-disabled");
        installWindowsLink.removeAttribute("aria-disabled");
        if (installWindowsSub) installWindowsSub.textContent = "Download file .exe";
      } else {
        installWindowsLink.removeAttribute("href");
        installWindowsLink.classList.add("is-disabled");
        installWindowsLink.setAttribute("aria-disabled", "true");
        if (installWindowsSub) installWindowsSub.textContent = "Segera tersedia";
      }
    }

    if (installIosHint) {
      installIosHint.hidden = !isIos();
    }
  }

  function openInstallModal() {
    if (!installModal) return;
    if (installModalTimer) {
      clearTimeout(installModalTimer);
      installModalTimer = null;
    }
    updateInstallModal();
    installModal.classList.remove("is-closing");
    installModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (installModalClose) installModalClose.focus();
  }

  function closeInstallModal() {
    if (!installModal || installModal.hidden) return;
    installModal.classList.add("is-closing");
    if (modal.hidden) document.body.style.overflow = "";
    installModalTimer = setTimeout(() => {
      installModal.hidden = true;
      installModal.classList.remove("is-closing");
      installModalTimer = null;
      if (navInstall && !navInstall.hidden) navInstall.focus();
    }, 180);
  }

  if (installModal) {
    if (installModalClose) installModalClose.addEventListener("click", closeInstallModal);
    installModal.addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-install-close")) closeInstallModal();
    });
    if (installAndroidLink) {
      installAndroidLink.addEventListener("click", (e) => {
        if (installAndroidLink.classList.contains("is-disabled")) e.preventDefault();
      });
    }
    if (installWindowsLink) {
      installWindowsLink.addEventListener("click", (e) => {
        if (installWindowsLink.classList.contains("is-disabled")) e.preventDefault();
      });
    }
  }

  if (navInstall && installCard) {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      installEvent = e;
      refreshInstallUi();
      updateInstallModal();
    });
    window.addEventListener("appinstalled", () => {
      installEvent = null;
      installed = true;
      refreshInstallUi();
      updateInstallModal();
    });
    navInstall.addEventListener("click", () => {
      if (installModal) {
        openInstallModal();
        return;
      }
      if (installEvent) {
        promptInstall();
        return;
      }
      refreshInstallUi();
      installCard.hidden = false;
      const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      installCard.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    });
    installCardBtn.addEventListener("click", promptInstall);
    installClose.addEventListener("click", () => {
      try {
        localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
      } catch (e) {
        
      }
      installCard.hidden = true;
    });
    refreshInstallUi();
  }

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    state.page = 1;
    renderGrid();
  });

  function applyTypeNav(targetType) {
    if (state.genre === FAVORITE_GENRE) state.genre = ALL_GENRES;
    state.type = state.type === targetType ? "" : targetType;
    state.page = 1;
    syncChips();
    renderGrid();
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollToCatalog(calm);
  }

  if (navFilm) navFilm.addEventListener("click", () => applyTypeNav("film"));
  if (navSeries) navSeries.addEventListener("click", () => applyTypeNav("series"));

  if (typeSelect) {
    typeSelect.addEventListener("change", () => {
      state.type = typeSelect.value;
      state.page = 1;
      renderGrid();
    });
  }

  if (countrySelect) {
    countrySelect.addEventListener("change", () => {
      state.country = countrySelect.value;
      state.page = 1;
      renderGrid();
    });
  }

  function renderCountryOptions() {
    if (!countrySelect) return;
    const seen = new Map();
    FILMS.forEach((f) => {
      const raw = String(f.negara || "").trim();
      if (!raw) return;
      const key = raw.toLowerCase();
      if (!seen.has(key)) seen.set(key, raw);
    });
    const list = Array.from(seen.values()).sort((a, b) => {
      const la = a.toLowerCase();
      const lb = b.toLowerCase();
      if (la === "indonesia" && lb !== "indonesia") return -1;
      if (lb === "indonesia" && la !== "indonesia") return 1;
      if (la === "luar negeri" && lb !== "luar negeri") return 1;
      if (lb === "luar negeri" && la !== "luar negeri") return -1;
      return titleCollator.compare(a, b);
    });
    const prev = state.country;
    countrySelect.replaceChildren();
    const allOpt = document.createElement("option");
    allOpt.value = "";
    allOpt.textContent = "Semua";
    countrySelect.appendChild(allOpt);
    list.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      countrySelect.appendChild(opt);
    });
    if (prev && list.some((n) => n.toLowerCase() === prev.toLowerCase())) {
      const match = list.find((n) => n.toLowerCase() === prev.toLowerCase());
      countrySelect.value = match;
      state.country = match;
    } else {
      countrySelect.value = "";
      state.country = "";
    }
  }

  function syncHeaderHeight() {
    document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  }

  if ("ResizeObserver" in window) new ResizeObserver(syncHeaderHeight).observe(header);
  else window.addEventListener("resize", syncHeaderHeight);

  function skeletonCount() {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length || 2;
    return Math.min(Math.max(cols * 2, 4), 12);
  }

  function renderSkeletonGrid() {
    grid.hidden = false;
    emptyState.hidden = true;
    if (pagination) pagination.hidden = true;
    grid.setAttribute("aria-busy", "true");
    const skeletons = Array.from({ length: skeletonCount() }, () => {
      const card = makeEl("div", "card card-skeleton");
      card.setAttribute("aria-hidden", "true");
      card.appendChild(makeEl("div", "card-poster"));
      card.appendChild(makeEl("span", "card-title skel-line"));
      const meta = makeEl("div", "card-meta");
      meta.appendChild(makeEl("span", "skel-line skel-line--sm"));
      meta.appendChild(makeEl("span", "skel-line skel-line--sm"));
      card.appendChild(meta);
      return card;
    });
    grid.replaceChildren(...skeletons);
  }

  function renderChipSkeleton() {
    chipsBox.setAttribute("aria-hidden", "true");
    chipsBox.replaceChildren(
      ...[5, 4, 6, 4, 5].map((rem) => {
        const chip = makeEl("span", "chip skel-chip");
        chip.style.width = rem + "rem";
        return chip;
      })
    );
  }

  const DEV_BYPASS_KEY = "gemorcafilm_dev_bypass";
  const PREVIEW_MAINT_KEY = "gemorcafilm_preview_maint";
  const MAINT_CACHE_KEY = "gemorcafilm_maint_cache";
  const maintOverlay = $("#maintenanceOverlay");
  const maintExitPreviewBtn = $("#maintExitPreview");
  const devMaintBanner = $("#devMaintBanner");
  const devMaintPreviewBtn = $("#devMaintPreviewBtn");
  let isMaintenanceActive = false;

  function isDevBypass() {
    try {
      return (
        localStorage.getItem(DEV_BYPASS_KEY) === "1" ||
        Boolean(sessionStorage.getItem("gemorcafilm_admin_pin"))
      );
    } catch {
      return false;
    }
  }

  function isPreviewingMaintenance() {
    try {
      return sessionStorage.getItem(PREVIEW_MAINT_KEY) === "1";
    } catch {
      return false;
    }
  }

  function applyMaintenanceUI(active) {
    isMaintenanceActive = Boolean(active);
    const dev = isDevBypass();
    const preview = dev && isPreviewingMaintenance();
    const showOverlay = isMaintenanceActive && (!dev || preview);

    if (maintOverlay) maintOverlay.hidden = !showOverlay;
    if (maintExitPreviewBtn) maintExitPreviewBtn.hidden = !(showOverlay && preview);
    if (devMaintBanner) devMaintBanner.hidden = !(isMaintenanceActive && dev && !preview);

    if (showOverlay) {
      syncScrollLock();
      if (modal && !modal.hidden) closeModal();
    } else {
      syncScrollLock();
    }
  }

  async function checkMaintenance() {
    try {
      const cached = localStorage.getItem(MAINT_CACHE_KEY);
      if (cached === "1" || cached === "0") {
        applyMaintenanceUI(cached === "1");
      }
    } catch {}

    if (!STATS_URL) return;
    try {
      const res = await fetch(STATS_URL + "?action=status", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        const active = Boolean(data.maintenance);
        try {
          localStorage.setItem(MAINT_CACHE_KEY, active ? "1" : "0");
        } catch {}
        applyMaintenanceUI(active);
      }
    } catch {}
  }

  if (devMaintPreviewBtn) {
    devMaintPreviewBtn.addEventListener("click", () => {
      try {
        sessionStorage.setItem(PREVIEW_MAINT_KEY, "1");
      } catch {}
      applyMaintenanceUI(isMaintenanceActive);
    });
  }

  if (maintExitPreviewBtn) {
    maintExitPreviewBtn.addEventListener("click", () => {
      try {
        sessionStorage.removeItem(PREVIEW_MAINT_KEY);
      } catch {}
      applyMaintenanceUI(isMaintenanceActive);
    });
  }

  window.addEventListener("gemorca:maintenance-changed", (e) => {
    const active = Boolean(e && e.detail && e.detail.maintenance);
    applyMaintenanceUI(active);
  });

  window.addEventListener("gemorca:dev-bypass-changed", () => {
    applyMaintenanceUI(isMaintenanceActive);
  });

  const splashEl = $("#splashScreen");
  const splashBarFill = $("#splashBarFill");
  const splashStatus = $("#splashStatus");
  const SPLASH_MESSAGES = [
    "Siapkan camilan, layar segera menyala...",
    "Lampu diredupkan, film segera dimulai...",
    "Kursi terbaik sudah siap...",
    "Menghubungkan ke proyektor...",
    "Menyiapkan maraton tontonan...",
    "Memasuki ruang nonton..."
  ];
  let splashDismissed = !splashEl || splashEl.hidden;
  let splashRaf = 0;
  let splashProgress = 0;
  let splashFinishing = false;
  let splashFinishStart = 0;
  let splashFinishFrom = 0;

  if (!splashDismissed && splashStatus) {
    splashStatus.textContent = SPLASH_MESSAGES[Math.floor(Math.random() * SPLASH_MESSAGES.length)];
  }

  function setSplashScale(val) {
    splashProgress = val;
    if (splashBarFill) splashBarFill.style.transform = "scaleX(" + val.toFixed(4) + ")";
  }

  function startSplashLoop() {
    if (splashDismissed || !splashBarFill) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSplashScale(1);
      return;
    }
    const startMs = performance.now();
    const tick = (now) => {
      if (splashFinishing) {
        const t = Math.min(1, (now - splashFinishStart) / 300);
        const eased = 1 - Math.pow(1 - t, 3);
        setSplashScale(splashFinishFrom + (1 - splashFinishFrom) * eased);
        if (t < 1) {
          splashRaf = requestAnimationFrame(tick);
        } else {
          splashRaf = 0;
        }
        return;
      }
      const elapsedSec = Math.max(0, (now - startMs) / 1000);
      const next = 0.9 * (1 - Math.exp(-elapsedSec * 1.35));
      setSplashScale(next);
      splashRaf = requestAnimationFrame(tick);
    };
    splashRaf = requestAnimationFrame(tick);
  }

  if (!splashDismissed) {
    startSplashLoop();
  }

  function dismissSplash() {
    if (splashDismissed || !splashEl) return;
    splashDismissed = true;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = window.__gemorcaSplashStart || Date.now();
    const minWait = reduced ? 0 : Math.max(0, 1800 - (Date.now() - start));

    const finish = () => {
      try {
        sessionStorage.setItem("gemorca_splash_seen", "1");
      } catch {}
      const closeOut = () => {
        if (splashRaf) {
          cancelAnimationFrame(splashRaf);
          splashRaf = 0;
        }
        if (reduced) {
          splashEl.hidden = true;
          syncScrollLock();
          return;
        }
        splashEl.classList.add("is-leaving");
        syncScrollLock();
        setTimeout(() => {
          splashEl.hidden = true;
        }, 360);
      };
      if (reduced) {
        setSplashScale(1);
        closeOut();
        return;
      }
      splashFinishFrom = splashProgress;
      splashFinishStart = performance.now();
      splashFinishing = true;
      setTimeout(closeOut, 380);
    };

    if (minWait > 0) setTimeout(finish, minWait);
    else finish();
  }

  if (!splashDismissed) {
    setTimeout(dismissSplash, 5000);
  }

  async function init() {
    checkMaintenance();
    $("#year").textContent = new Date().getFullYear();
    syncFavBadges();
    onScroll();
    syncHeaderHeight();

    if (SHEET_CSV_URL) {
      hero.hidden = true;
      document.body.classList.add("no-hero");
      resultCount.textContent = "";
      let films = readSheetCache();
      if (!films) {
        renderChipSkeleton();
        renderSkeletonGrid();
      }
      try {
        if (!films) {
          films = await loadFromSheet();
          fillTitles(films);
          writeSheetCache(films);
        }
        FILMS = sortFilms(films, "newest");
        assignRandomOrder(FILMS);
      } catch (err) {
        state.loadFailed = true;
        console.warn("Gagal memuat Google Sheet.", err);
      } finally {
        grid.removeAttribute("aria-busy");
        chipsBox.removeAttribute("aria-hidden");
      }
    }

    renderHero();
    renderChips();
    renderCountryOptions();
    renderGrid();
    checkReleasedSoonFilms();
    applyHashRoute();
    loadViews();
    dismissSplash();
  }

  init();

  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("service-worker.js")
        .then((reg) => reg.update())
        .catch(() => { });
    });
  }
})();
