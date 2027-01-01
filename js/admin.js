(function () {
    "use strict";

    var WEBAPP_URL = (window.GEMORCA_CONFIG && window.GEMORCA_CONFIG.GAS_URL) || "";
    var REQUEST_TIMEOUT_MS = 45000;
    var MIN_YEAR = 1900;
    var VIEW_TITLES = { login: "adminLoginTitle", list: "adminListTitle", form: "adminFormTitle", bulk: "adminBulkTitle" };
    var SESSION_PIN_KEY = "gemorcafilm_admin_pin";
    var ADMIN_PATH = "/panel-agil";
    var ITEMS_PER_PAGE = 10;

    function byId(id) {
        return document.getElementById(id);
    }

    var modal = byId("adminModal");
    var panel = byId("adminPanel");
    var closeBtn = byId("adminClose");
    var logoutBtn = byId("adminLogout");

    var loginForm = byId("adminLoginForm");
    var loginMsg = byId("adminLoginMsg");
    var loginSubmit = byId("adminLoginSubmit");
    var adminSplash = byId("adminSplash");
    var adminSplashBarFill = byId("adminSplashBarFill");
    var adminSplashTimer = null;
    var adminSplashRaf = 0;
    var adminSplashProgress = 0;
    var adminSplashFinishing = false;
    var adminSplashFinishStart = 0;
    var adminSplashFinishFrom = 0;
    var pinInput = byId("adminPin");
    var pinToggle = byId("adminPinToggle");

    var listView = byId("adminListView");
    var listBox = byId("adminList");
    var countEl = byId("adminCount");
    var searchInput = byId("adminSearch");
    var refreshCacheBtn = byId("adminRefreshCache");
    var maintBtn = byId("adminMaintBtn");
    var bulkDeleteBar = byId("adminBulkDeleteBar");
    var bulkSelectedCount = byId("adminBulkSelectedCount");
    var bulkClearBtn = byId("adminBulkClearBtn");
    var bulkDeleteBtn = byId("adminBulkDeleteBtn");
    var selectedRows = {};
    var headerSelectAllEl = null;
    var currentPageRows = [];
    var addNewBtn = byId("adminAddNew");
    var addBulkBtn = byId("adminAddBulk");
    var paginationBox = byId("adminPagination");

    var bulkForm = byId("adminBulkForm");
    var bulkList = byId("adminBulkList");
    var bulkCount = byId("adminBulkCount");
    var bulkAddRowBtn = byId("adminBulkAddRow");
    var bulkCancelBtn = byId("adminBulkCancel");
    var bulkSubmitBtn = byId("adminBulkSubmit");
    var bulkImportToggle = byId("adminBulkImportToggle");
    var bulkCopyPromptBtn = byId("adminBulkCopyPrompt");
    var bulkImportBox = byId("adminBulkImportBox");
    var bulkImportText = byId("adminBulkImportText");
    var bulkImportClose = byId("adminBulkImportClose");
    var bulkImportApply = byId("adminBulkImportApply");

    var form = byId("adminForm");
    var formTitle = byId("adminFormTitle");
    var tmdbQueryInput = byId("adminTmdbQuery");
    var tmdbBtn = byId("adminTmdbBtn");
    var tmdbResults = byId("adminTmdbResults");
    var rowInput = byId("adminRow");
    var submitBtn = byId("adminSubmit");
    var cancelBtn = byId("adminCancel");
    var videoInput = byId("adminVideo");
    var videoPasteBtn = byId("adminVideoPasteBtn");
    var trailerInput = byId("adminTrailer");
    var trailerPasteBtn = byId("adminTrailerPasteBtn");
    var movieboxBtn = byId("adminMovieboxBtn");
    var judulInput = byId("adminJudul");
    var genreInput = byId("adminGenre");
    var genreListBox = byId("adminGenreList");
    var tahunInput = byId("adminTahun");
    var negaraInput = byId("adminNegara");
    var tipeInput = byId("adminTipe");
    var seriInput = byId("adminSeri");
    var urutanInput = byId("adminUrutan");
    var seriDatalist = byId("adminSeriList");
    var negaraDatalist = byId("adminNegaraList");
    var posterInput = byId("adminPoster");
    var deskripsiInput = byId("adminDeskripsi");
    var statusInput = byId("adminStatus");
    var statusHint = byId("adminStatusHint");
    var posterPreview = byId("adminPosterPreview");
    var posterImg = byId("adminPosterImg");
    var posterPicker = byId("adminPosterPicker");
    var posterPickerList = byId("adminPosterPickerList");

    var currentPin = "";
    var currentMaint = false;
    var currentItems = [];
    var currentView = "login";
    var currentFilter = "all";
    var currentPage = 1;
    var editingOriginal = null;
    var formSnapshot = "";
    var saving = false;
    var lastFocus = null;
    var previewTimer = null;
    var draftSaveTimer = null;
    var DRAFT_SINGLE_KEY = "gemorcafilm_admin_draft_single";
    var DRAFT_BULK_KEY = "gemorcafilm_admin_draft_bulk";

    var GENRE_OPTIONS = [
        "Aksi",
        "Petualangan",
        "Animasi",
        "Komedi",
        "Drama",
        "Horor",
        "Romantis",
        "Fiksi Ilmiah",
        "Fantasi",
        "Thriller",
        "Misteri",
        "Kriminal / Kejahatan",
        "Sejarah",
        "Biografi",
        "Perang",
        "Musikal",
        "Western",
        "Keluarga",
        "Dokumenter"
    ];

    var GENRE_ALIAS_MAP = {
        "aksi": ["Aksi"],
        "action": ["Aksi"],
        "laga": ["Aksi"],
        "petualangan": ["Petualangan"],
        "adventure": ["Petualangan"],
        "action & adventure": ["Aksi", "Petualangan"],
        "animasi": ["Animasi"],
        "animation": ["Animasi"],
        "anime": ["Animasi"],
        "komedi": ["Komedi"],
        "comedy": ["Komedi"],
        "drama": ["Drama"],
        "horor": ["Horor"],
        "horror": ["Horor"],
        "romantis": ["Romantis"],
        "romance": ["Romantis"],
        "percintaan": ["Romantis"],
        "fiksi ilmiah": ["Fiksi Ilmiah"],
        "sains fiksi": ["Fiksi Ilmiah"],
        "sains fiksi (sci-fi)": ["Fiksi Ilmiah"],
        "science fiction": ["Fiksi Ilmiah"],
        "sci-fi": ["Fiksi Ilmiah"],
        "cerita fiksi": ["Fiksi Ilmiah"],
        "sci-fi & fantasy": ["Fiksi Ilmiah", "Fantasi"],
        "fantasi": ["Fantasi"],
        "fantasy": ["Fantasi"],
        "thriller": ["Thriller"],
        "cerita seru": ["Thriller"],
        "misteri": ["Misteri"],
        "mystery": ["Misteri"],
        "kriminal / kejahatan": ["Kriminal / Kejahatan"],
        "kriminal": ["Kriminal / Kejahatan"],
        "kejahatan": ["Kriminal / Kejahatan"],
        "crime": ["Kriminal / Kejahatan"],
        "sejarah": ["Sejarah"],
        "history": ["Sejarah"],
        "biografi": ["Biografi"],
        "biography": ["Biografi"],
        "biopic": ["Biografi"],
        "perang": ["Perang"],
        "war": ["Perang"],
        "war & politics": ["Perang"],
        "musikal": ["Musikal"],
        "musical": ["Musikal"],
        "musik": ["Musikal"],
        "music": ["Musikal"],
        "western": ["Western"],
        "barat": ["Western"],
        "keluarga": ["Keluarga"],
        "family": ["Keluarga"],
        "dokumenter": ["Dokumenter"],
        "documentary": ["Dokumenter"]
    };

    var Dialog = null;
    var Toast = null;

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function cssVar(name, fallback) {
        var value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return value || fallback;
    }

    function isHttps(value) {
        try {
            return new URL(String(value).trim()).protocol === "https:";
        } catch (err) {
            return false;
        }
    }

    function isValidVideo(value) {
        var api = window.GemorcaVideo;
        if (api && typeof api.buildEmbedUrl === "function") return !!api.buildEmbedUrl(value);
        return isHttps(value);
    }

    function isSoon(item) {
        return String(item.status || "").trim().toLowerCase() === "segera";
    }


    function sameItem(a, b) {
        return String(a.judul || "") === String(b.judul || "") && String(a.video || "") === String(b.video || "");
    }

    function thumbFor(item) {
        var poster = String(item.poster || "").trim();
        if (isHttps(poster)) return poster;
        var api = window.GemorcaVideo;
        var id = api && typeof api.youtubeId === "function" ? api.youtubeId(String(item.video || "")) : "";
        return id ? "https://img.youtube.com/vi/" + id + "/hqdefault.jpg" : "";
    }

    function isPastEstimate(val) {
        var s = String(val || "").trim();
        if (!s) return false;
        if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/.test(s)) {
            s = s.replace(" ", "T") + "+08:00";
        }
        var t = Date.parse(s);
        return !isNaN(t) && t <= Date.now();
    }

    function isMaintenanceOn(cfg) {
        return !!cfg && cfg.maintenance === true && !isPastEstimate(cfg.estimasi);
    }

    function formatForPicker(val) {
        if (!val) return "";
        var s = String(val).trim();
        if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(s)) {
            return s.replace(" ", "T").slice(0, 16);
        }
        return "";
    }

    function buildSwal() {
        if (!window.Swal) {
            Dialog = {
                fire: function (opts) {
                    opts = opts || {};
                    var body = opts.text || (opts.html && opts.html.textContent) || "";
                    var msg = (opts.title ? opts.title + (body ? "\n\n" : "") : "") + body;
                    if (opts.showCancelButton) {
                        if (!window.confirm(msg)) return Promise.resolve({ isConfirmed: false });
                        if (typeof opts.preConfirm === "function") {
                            return Promise.resolve()
                                .then(function () { return opts.preConfirm(); })
                                .then(function (val) { return { isConfirmed: true, value: val }; });
                        }
                        return Promise.resolve({ isConfirmed: true });
                    }
                    window.alert(msg);
                    return Promise.resolve({ isConfirmed: true });
                }
            };
            Toast = {
                fire: function (opts) {
                    opts = opts || {};
                    var node = el("div", "admin-fallback-toast");
                    node.setAttribute("role", "status");
                    node.style.cssText =
                        "position:fixed;top:1rem;left:50%;transform:translateX(-50%);z-index:9999;" +
                        "max-width:min(92vw,420px);padding:0.75rem 1rem;border-radius:12px;" +
                        "border:1px solid rgba(255,255,255,0.14);background:#171a20;color:#f3f4f6;" +
                        "box-shadow:0 12px 30px rgba(0,0,0,0.55);font-size:0.875rem;line-height:1.35;";
                    if (opts.title) node.appendChild(el("strong", "", opts.title));
                    if (opts.text) {
                        var sub = el("div", "", opts.text);
                        sub.style.opacity = "0.85";
                        sub.style.marginTop = opts.title ? "0.2rem" : "0";
                        node.appendChild(sub);
                    }
                    document.body.appendChild(node);
                    setTimeout(function () {
                        if (node.parentNode) node.parentNode.removeChild(node);
                    }, 3200);
                }
            };
            return;
        }
        var base = {
            background: cssVar("--surface", "#171a20"),
            color: cssVar("--text", "#f3f4f6"),
            confirmButtonColor: cssVar("--accent", "#d62839"),
            cancelButtonColor: cssVar("--surface-2", "#20242c"),
            heightAuto: false
        };
        Dialog = window.Swal.mixin(
            Object.assign({}, base, {
                reverseButtons: true,
                customClass: { popup: "admin-swal" }
            })
        );
        Toast = window.Swal.mixin(
            Object.assign({}, base, {
                toast: true,
                position: "top",
                showConfirmButton: false,
                timer: 3200,
                timerProgressBar: true,
                customClass: { popup: "admin-swal" },
                didOpen: function (node) {
                    node.addEventListener("mouseenter", window.Swal.stopTimer);
                    node.addEventListener("mouseleave", window.Swal.resumeTimer);
                }
            })
        );
    }

    function toast(icon, title, text) {
        Toast.fire({ icon: icon, title: title, text: text });
    }

    function dialogOpen() {
        if (!window.Swal || !window.Swal.isVisible()) return false;
        var popup = window.Swal.getPopup();
        return !(popup && popup.classList.contains("swal2-toast"));
    }

    function confirmDiscard() {
        return Dialog.fire({
            icon: "question",
            title: "Buang perubahan?",
            text: "Perubahan yang belum disimpan akan hilang.",
            showCancelButton: true,
            confirmButtonText: "Ya, buang",
            cancelButtonText: "Lanjut mengisi",
            focusCancel: true
        }).then(function (result) {
            return result.isConfirmed;
        });
    }

    function serverFail(message) {
        var err = new Error(message);
        err.isServer = true;
        return err;
    }

    function errMessage(err) {
        if (err && err.name === "AbortError") return "Server terlalu lama merespons. Periksa koneksi lalu coba lagi.";
        if (err && err.isServer) return err.message;
        return "Gagal terhubung ke server. Periksa koneksi lalu coba lagi.";
    }

    function request(query, payload) {
        var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        var timer = controller
            ? setTimeout(function () {
                controller.abort();
            }, REQUEST_TIMEOUT_MS)
            : null;
        var options = controller ? { signal: controller.signal } : {};
        var url = WEBAPP_URL;

        if (payload) {
            options.method = "POST";
            options.headers = { "Content-Type": "text/plain;charset=utf-8" };
            options.body = JSON.stringify(payload);
        } else {
            url += query;
        }

        return fetch(url, options)
            .then(function (res) {
                return res.text().then(function (text) {
                    try {
                        return JSON.parse(text);
                    } catch (e) {
                        var err = serverFail("Server balas format tak terduga. Coba lagi.");
                        err.badFormat = true;
                        throw err;
                    }
                });
            })
            .then(
                function (data) {
                    clearTimeout(timer);
                    return data;
                },
                function (err) {
                    clearTimeout(timer);
                    throw err;
                }
            );
    }

    var RETRY_MAX = 3;
    var RETRY_DELAY_MS = 900;

    function requestRetry(query, payload) {
        var attempt = 0;
        function run() {
            attempt++;
            return request(query, payload).catch(function (err) {
                var transient = err && (err.badFormat || err.name === "TypeError");
                if (!transient || attempt >= RETRY_MAX) throw err;
                return new Promise(function (resolve) {
                    setTimeout(resolve, RETRY_DELAY_MS * attempt);
                }).then(run);
            });
        }
        return run();
    }

    function listRequest(pin) {
        return requestRetry(null, { action: "list", pin: pin });
    }

    function pingServer() {
        request("?action=ping").catch(function () { });
    }

    function setLoading(btn, isLoading, loadingText) {
        var label = btn.querySelector(".btn__label");
        if (!btn.hasAttribute("data-label")) btn.setAttribute("data-label", label.textContent);
        label.textContent = isLoading ? loadingText : btn.getAttribute("data-label");
        btn.disabled = isLoading;
        btn.classList.toggle("is-loading", isLoading);
        btn.setAttribute("aria-busy", isLoading ? "true" : "false");
    }

    function setLoginBusy(isBusy) {
        setLoading(loginSubmit, isBusy, "Memproses...");
        pinInput.disabled = isBusy;
        pinToggle.disabled = isBusy;
    }

    function setSaving(isSaving) {
        saving = isSaving;
        setLoading(submitBtn, isSaving, "Menyimpan...");
        cancelBtn.disabled = isSaving;
    }

    function setBulkSaving(isSaving, labelText) {
        saving = isSaving;
        setLoading(bulkSubmitBtn, isSaving, labelText || "Menyimpan...");
        bulkCancelBtn.disabled = isSaving;
        bulkAddRowBtn.disabled = isSaving;
    }

    function showView(view) {
        currentView = view;
        loginForm.hidden = view !== "login";
        listView.hidden = view !== "list";
        form.hidden = view !== "form";
        bulkForm.hidden = view !== "bulk";

        logoutBtn.hidden = view === "login";

        modal.classList.toggle("is-wide", view !== "login");
        panel.setAttribute("aria-labelledby", VIEW_TITLES[view]);

        if (view === "login") {
            pinInput.focus();
            return;
        }

        var title = byId(VIEW_TITLES[view]);
        if (title) {
            title.setAttribute("tabindex", "-1");
            title.focus({ preventScroll: true });
        }
    }

    function readStorageJson(key) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function writeStorageJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) { }
    }

    function removeStorageKey(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) { }
    }

    function pasteToInput(inputEl) {
        if (!inputEl) return;
        var fallback = function () {
            inputEl.focus();
            toast("info", "Tempel manual", "Browser memblokir akses clipboard. Tekan lama lalu pilih Tempel.");
        };
        if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
            fallback();
            return;
        }
        navigator.clipboard.readText()
            .then(function (text) {
                var val = String(text || "").trim();
                if (!val) {
                    toast("info", "Clipboard kosong", "Salin URL video terlebih dahulu.");
                    inputEl.focus();
                    return;
                }
                inputEl.value = val;
                inputEl.dispatchEvent(new Event("input", { bubbles: true }));
                toast("success", "URL ditempel", "Tautan dari clipboard berhasil ditempel.");
            })
            .catch(fallback);
    }

    function performLogout() {
        currentPin = "";
        try {
            sessionStorage.removeItem(SESSION_PIN_KEY);
            localStorage.removeItem("gemorcafilm_dev_bypass");
            sessionStorage.removeItem("gemorcafilm_preview_maint");
        } catch (e) { }
        window.dispatchEvent(new CustomEvent("gemorca:dev-bypass-changed"));
        currentItems = [];
        showView("login");
        toast("info", "Berhasil keluar", "Sesi admin telah diakhiri.");
    }

    function logoutAdmin() {
        if (saving) return;
        flushActiveDraft();
        var hasUnsaved = (currentView === "form" && isDirty()) || (currentView === "bulk" && isBulkDirty());
        Dialog.fire({
            icon: hasUnsaved ? "warning" : "question",
            title: "Keluar dari Admin?",
            text: hasUnsaved
                ? "Anda sedang mengisi form. Isian tetap tersimpan sebagai draft, tetapi sesi admin akan diakhiri."
                : "Anda harus memasukkan password admin lagi untuk masuk kembali.",
            showCancelButton: true,
            confirmButtonText: "Ya, keluar",
            cancelButtonText: "Batal"
        }).then(function (result) {
            if (result.isConfirmed) performLogout();
        });
    }

    logoutBtn.addEventListener("click", logoutAdmin);

    function focusables() {
        var selector =
            'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
        return Array.prototype.filter.call(panel.querySelectorAll(selector), function (node) {
            return node.offsetParent !== null;
        });
    }

    function trapTab(e) {
        var nodes = focusables();
        if (!nodes.length) {
            e.preventDefault();
            panel.focus();
            return;
        }
        var first = nodes[0];
        var last = nodes[nodes.length - 1];
        var active = document.activeElement;
        if (!panel.contains(active)) {
            e.preventDefault();
            first.focus();
        } else if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
        }
    }

    function showLoginMsg(message) {
        loginMsg.hidden = false;
        loginMsg.textContent = message;
        loginMsg.className = "admin-modal__msg is-error";
        pinInput.setAttribute("aria-invalid", "true");
    }

    function hideLoginMsg() {
        loginMsg.hidden = true;
        loginMsg.textContent = "";
        pinInput.removeAttribute("aria-invalid");
    }

    function setPinVisible(visible) {
        pinInput.type = visible ? "text" : "password";
        pinToggle.setAttribute("aria-pressed", visible ? "true" : "false");
        pinToggle.setAttribute("aria-label", visible ? "Sembunyikan password" : "Tampilkan password");
        pinToggle.classList.toggle("is-on", visible);
    }

    function updateMaintButton(active) {
        currentMaint = Boolean(active);
        if (!maintBtn) return;
        maintBtn.classList.toggle("is-active", currentMaint);
        maintBtn.setAttribute("aria-pressed", currentMaint ? "true" : "false");
        maintBtn.textContent = currentMaint ? "Maintenance: ON" : "Maintenance: OFF";
        try {
            localStorage.setItem("gemorcafilm_maint_cache", currentMaint ? "1" : "0");
        } catch (e) { }
        window.dispatchEvent(new CustomEvent("gemorca:maintenance-changed", {
            detail: { maintenance: currentMaint }
        }));
    }

    function syncMaintenanceStatus() {
        if (!WEBAPP_URL) return;
        request("?action=status")
            .then(function (data) {
                if (data && data.ok) updateMaintButton(Boolean(data.maintenance));
            })
            .catch(function () { });
    }

    if (maintBtn) {
        maintBtn.addEventListener("click", function () {
            if (!currentPin || saving) return;
            var nextState = !currentMaint;
            var title = nextState ? "Aktifkan Mode Maintenance?" : "Matikan Mode Maintenance?";
            var text = nextState
                ? "Pengunjung akan melihat halaman perbaikan. Anda sebagai developer tetap bisa akses film."
                : "Website akan kembali terbuka untuk semua pengunjung.";
            Swal.fire({
                title: title,
                text: text,
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: nextState ? "Ya, Aktifkan" : "Ya, Matikan",
                cancelButtonText: "Batal",
                background: "#18191e",
                color: "#f5f5f7"
            }).then(function (res) {
                if (!res.isConfirmed) return;
                maintBtn.disabled = true;
                request(null, { pin: currentPin, action: "maintenance", enabled: nextState })
                    .then(function (data) {
                        if (!data || !data.ok) throw serverFail((data && data.error) || "Gagal mengubah mode maintenance.");
                        updateMaintButton(Boolean(data.maintenance));
                        toast("success", "Berhasil", nextState ? "Mode maintenance aktif." : "Mode maintenance dimatikan.");
                    })
                    .catch(function (err) {
                        toast("error", "Gagal", errMessage(err));
                    })
                    .finally(function () {
                        maintBtn.disabled = false;
                    });
            });
        });
    }

    function openAdmin() {
        lastFocus = document.activeElement;
        modal.hidden = false;
        document.documentElement.classList.add("no-scroll");
        document.body.classList.add("no-scroll");
        window.dispatchEvent(new CustomEvent("gemorca:scroll-lock-sync"));

        pingServer();
        syncMaintenanceStatus();

        try {
            var savedPin = sessionStorage.getItem(SESSION_PIN_KEY);
            if (savedPin) {
                currentPin = savedPin;
                try {
                    localStorage.setItem("gemorcafilm_dev_bypass", "1");
                } catch (e) { }
                window.dispatchEvent(new CustomEvent("gemorca:dev-bypass-changed"));
                currentItems = [];
                searchInput.value = "";
                showView("list");
                loadList();
                return;
            }
        } catch (e) { }

        currentPin = "";
        currentItems = [];
        editingOriginal = null;
        pinInput.value = "";
        searchInput.value = "";
        setPinVisible(false);
        hideLoginMsg();
        loginSubmit.disabled = false;
        showView("login");
    }

    function setAdminSplashScale(val) {
        adminSplashProgress = val;
        if (adminSplashBarFill) adminSplashBarFill.style.transform = "scaleX(" + val.toFixed(4) + ")";
    }

    function stopAdminSplashLoop() {
        if (adminSplashRaf) {
            cancelAnimationFrame(adminSplashRaf);
            adminSplashRaf = 0;
        }
    }

    function showAdminSplash() {
        if (!adminSplash) return;
        if (adminSplashTimer) {
            clearTimeout(adminSplashTimer);
            adminSplashTimer = null;
        }
        stopAdminSplashLoop();
        adminSplash.classList.remove("is-leaving");
        adminSplashFinishing = false;
        setAdminSplashScale(0);
        adminSplash.hidden = false;

        var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
            setAdminSplashScale(1);
            return;
        }
        var startMs = performance.now();
        function tick(now) {
            if (adminSplashFinishing) {
                var t = Math.min(1, (now - adminSplashFinishStart) / 300);
                var eased = 1 - Math.pow(1 - t, 3);
                setAdminSplashScale(adminSplashFinishFrom + (1 - adminSplashFinishFrom) * eased);
                if (t < 1) {
                    adminSplashRaf = requestAnimationFrame(tick);
                } else {
                    adminSplashRaf = 0;
                }
                return;
            }
            var elapsedSec = Math.max(0, (now - startMs) / 1000);
            setAdminSplashScale(0.9 * (1 - Math.exp(-elapsedSec * 1.45)));
            adminSplashRaf = requestAnimationFrame(tick);
        }
        adminSplashRaf = requestAnimationFrame(tick);
    }

    function hideAdminSplash(immediate) {
        if (!adminSplash || adminSplash.hidden) return;
        if (adminSplashTimer) {
            clearTimeout(adminSplashTimer);
            adminSplashTimer = null;
        }
        if (immediate) {
            stopAdminSplashLoop();
            adminSplash.classList.remove("is-leaving");
            setAdminSplashScale(0);
            adminSplash.hidden = true;
            return;
        }
        adminSplashFinishFrom = adminSplashProgress;
        adminSplashFinishStart = performance.now();
        adminSplashFinishing = true;
        adminSplashTimer = setTimeout(function () {
            stopAdminSplashLoop();
            adminSplash.classList.add("is-leaving");
            adminSplashTimer = setTimeout(function () {
                adminSplash.hidden = true;
                adminSplash.classList.remove("is-leaving");
                adminSplashTimer = null;
            }, 360);
        }, 380);
    }

    function closeAdmin() {
        hideAdminSplash(true);
        modal.hidden = true;
        document.documentElement.classList.remove("no-scroll");
        document.body.classList.remove("no-scroll");
        window.dispatchEvent(new CustomEvent("gemorca:scroll-lock-sync"));
        if (window.location.pathname === ADMIN_PATH && window.history && typeof window.history.replaceState === "function") {
            window.history.replaceState(null, "", "/");
        }
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
        lastFocus = null;
    }

    function requestClose() {
        if (saving) return;
        if ((currentView === "form" && isDirty()) || (currentView === "bulk" && isBulkDirty())) {
            confirmDiscard().then(function (ok) {
                if (ok) {
                    if (currentView === "form" && !rowInput.value) removeStorageKey(DRAFT_SINGLE_KEY);
                    if (currentView === "bulk") removeStorageKey(DRAFT_BULK_KEY);
                    closeAdmin();
                }
            });
            return;
        }
        closeAdmin();
    }

    function renderLoading() {
        listBox.textContent = "";
        listBox.setAttribute("aria-busy", "true");
        countEl.textContent = "";
        paginationBox.textContent = "";
        for (var i = 0; i < 4; i++) listBox.appendChild(el("div", "admin-skeleton"));
    }

    function renderListError(message) {
        listBox.textContent = "";
        listBox.removeAttribute("aria-busy");
        countEl.textContent = "";
        paginationBox.textContent = "";
        var box = el("div", "admin-state");
        box.appendChild(el("p", "", message));
        var retry = el("button", "btn btn-ghost", "Muat ulang");
        retry.type = "button";
        retry.addEventListener("click", loadList);
        box.appendChild(retry);
        listBox.appendChild(box);
    }

    function makeThumb(item) {
        var src = thumbFor(item);
        if (!src) return el("span", "admin-thumb admin-thumb--empty");
        var img = document.createElement("img");
        img.className = "admin-thumb";
        img.alt = "";
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.src = src;
        img.addEventListener("error", function () {
            img.replaceWith(el("span", "admin-thumb admin-thumb--empty"));
        });
        return img;
    }

    function quickToggle(item, key, newValue, btn) {
        btn.disabled = true;
        var payload = Object.assign({}, item, { pin: currentPin, action: "update" });
        payload[key] = newValue;

        verifyRow(item)
            .then(function (ok) {
                if (!ok) {
                    renderList();
                    toast("warning", "Data berubah", "Memuat ulang daftar terbaru...");
                    return;
                }
                return request(null, payload).then(function (data) {
                    if (!data.ok) throw serverFail(data.error || "Gagal memperbarui status.");
                    try {
                        sessionStorage.removeItem("gemorcafilm_sheet_cache");
                    } catch (e) { }
                    toast("success", "Berhasil diubah", "Status film diperbarui.");
                    loadList();
                });
            })
            .catch(function (err) {
                toast("error", "Gagal mengubah", errMessage(err));
                btn.disabled = false;
            });
    }

    function makeRow(item) {
        var name = item.judul || "(tanpa judul)";
        var tr = document.createElement("tr");
        var isChecked = !!selectedRows[item.row];
        if (isChecked) tr.classList.add("is-selected");

        var tdCheck = el("td", "admin-list__cell-check");
        var chk = document.createElement("input");
        chk.type = "checkbox";
        chk.className = "admin-list__check";
        chk.checked = isChecked;
        chk.setAttribute("aria-label", "Pilih " + name);
        chk.addEventListener("change", function () {
            if (chk.checked) selectedRows[item.row] = true;
            else delete selectedRows[item.row];
            tr.classList.toggle("is-selected", chk.checked);
            syncBulkSelectUI();
        });
        tdCheck.appendChild(chk);
        tr.appendChild(tdCheck);

        var tdThumb = el("td", "admin-list__cell-thumb");
        tdThumb.appendChild(makeThumb(item));
        tr.appendChild(tdThumb);

        var tdTitle = el("td", "admin-list__cell-title");
        var titleBox = el("div", "admin-list__titlebox");
        titleBox.appendChild(el("span", "admin-list__title", name));

        if (isSoon(item)) {
            var statusBtn = el("button", "admin-quick-btn is-active", "⚡ Segera");
            statusBtn.type = "button";
            statusBtn.setAttribute("aria-label", "Ubah film " + name + " menjadi Tayang");
            statusBtn.addEventListener("click", function () {
                if (isValidVideo(item.video)) {
                    quickToggle(item, "status", "", statusBtn);
                } else {
                    openForm(item);
                    videoInput.focus();
                    toast("info", "Isi URL Video", "Masukkan URL video untuk menayangkan film ini.");
                }
            });
            titleBox.appendChild(statusBtn);
        } else {
            titleBox.appendChild(el("span", "admin-quick-btn", "Tayang"));
        }

        if (normalizeTipe(item.tipe) === "series") {
            titleBox.appendChild(el("span", "admin-quick-btn", "Series"));
        }
        if (item.seri) {
            var orderLabel = item.urutan ? " #" + item.urutan : " (tanpa urutan)";
            titleBox.appendChild(el("span", "admin-quick-btn", item.seri + orderLabel));
        }

        tdTitle.appendChild(titleBox);
        tr.appendChild(tdTitle);

        tr.appendChild(el("td", "admin-list__cell-genre admin-list__muted", item.genre || ""));
        tr.appendChild(el("td", "admin-list__cell-year admin-list__muted", item.tahun || ""));

        var tdActions = el("td", "admin-list__cell-actions");
        var actions = el("div", "admin-list__actions");
        var editBtn = el("button", "btn btn-ghost admin-list__btn", "Ubah");
        editBtn.type = "button";
        editBtn.setAttribute("aria-label", "Ubah film " + name);
        editBtn.addEventListener("click", function () {
            openForm(item);
        });
        var delBtn = el("button", "btn btn-ghost admin-list__btn admin-list__btn--danger", "Hapus");
        delBtn.type = "button";
        delBtn.setAttribute("aria-label", "Hapus film " + name);
        delBtn.addEventListener("click", function () {
            deleteItem(item);
        });
        actions.append(editBtn, delBtn);
        tdActions.appendChild(actions);
        tr.appendChild(tdActions);

        return tr;
    }

    function buildPageList(current, total) {
        if (total <= 7) {
            var all = [];
            for (var n = 1; n <= total; n++) all.push(n);
            return all;
        }
        var pages = [1];
        var start = Math.max(2, current - 1);
        var end = Math.min(total - 1, current + 1);
        if (current <= 3) end = 4;
        if (current >= total - 2) start = total - 3;

        if (start > 2) pages.push("...");
        for (var i = start; i <= end; i++) pages.push(i);
        if (end < total - 1) pages.push("...");
        pages.push(total);
        return pages;
    }

    function renderPagination(totalItems) {
        paginationBox.textContent = "";
        var totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
        if (totalPages <= 1) return;

        var goToPage = function (p) {
            currentPage = p;
            renderList();
            if (listBox) listBox.scrollTop = 0;
        };

        var prevBtn = el("button", "admin-page-btn", "«");
        prevBtn.type = "button";
        prevBtn.setAttribute("aria-label", "Halaman sebelumnya");
        prevBtn.disabled = currentPage === 1;
        prevBtn.addEventListener("click", function () {
            if (currentPage > 1) goToPage(currentPage - 1);
        });
        paginationBox.appendChild(prevBtn);

        buildPageList(currentPage, totalPages).forEach(function (entry) {
            if (entry === "...") {
                var dots = el("span", "admin-page-ellipsis", "...");
                dots.setAttribute("aria-hidden", "true");
                paginationBox.appendChild(dots);
                return;
            }
            var btn = el("button", "admin-page-btn" + (entry === currentPage ? " is-active" : ""), String(entry));
            btn.type = "button";
            if (entry === currentPage) btn.setAttribute("aria-current", "page");
            btn.addEventListener("click", function () {
                goToPage(entry);
            });
            paginationBox.appendChild(btn);
        });

        var nextBtn = el("button", "admin-page-btn", "»");
        nextBtn.type = "button";
        nextBtn.setAttribute("aria-label", "Halaman berikutnya");
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.addEventListener("click", function () {
            if (currentPage < totalPages) goToPage(currentPage + 1);
        });
        paginationBox.appendChild(nextBtn);
    }

    function renderList() {
        listBox.textContent = "";
        listBox.removeAttribute("aria-busy");

        var query = searchInput.value.trim().toLowerCase();
        var items = currentItems.filter(function (item) {
            var matchQuery = !query || (String(item.judul || "") + " " + String(item.genre || "") + " " + String(item.negara || "")).toLowerCase().indexOf(query) !== -1;
            var matchStatus = true;
            if (currentFilter === "soon") matchStatus = isSoon(item);
            return matchQuery && matchStatus;
        });

        countEl.textContent = query || currentFilter !== "all"
            ? items.length + " dari " + currentItems.length + " film"
            : currentItems.length + " film";

        if (!currentItems.length) {
            var empty = el("div", "admin-state");
            empty.appendChild(el("p", "", "Belum ada film. Tambahkan film pertama dengan tombol di bawah."));
            listBox.appendChild(empty);
            paginationBox.textContent = "";
            return;
        }
        if (!items.length) {
            var none = el("div", "admin-state");
            none.appendChild(el("p", "", "Tidak ada film yang cocok dengan kriteria filter/pencarian."));
            listBox.appendChild(none);
            paginationBox.textContent = "";
            return;
        }

        var totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
        if (currentPage > totalPages) currentPage = totalPages || 1;

        var start = (currentPage - 1) * ITEMS_PER_PAGE;
        var paginatedItems = items.slice(start, start + ITEMS_PER_PAGE);
        currentPageRows = paginatedItems.map(function (it) { return it.row; });

        var existingSet = {};
        currentItems.forEach(function (it) { existingSet[it.row] = true; });
        Object.keys(selectedRows).forEach(function (r) {
            if (!existingSet[r]) delete selectedRows[r];
        });

        var table = el("table", "admin-list__table");
        var thead = document.createElement("thead");
        var headRow = document.createElement("tr");

        var thCheck = document.createElement("th");
        thCheck.scope = "col";
        thCheck.className = "admin-list__cell-check";
        var selectAllChk = document.createElement("input");
        selectAllChk.type = "checkbox";
        selectAllChk.className = "admin-list__check";
        selectAllChk.setAttribute("aria-label", "Pilih semua film di halaman ini");
        selectAllChk.addEventListener("change", function () {
            currentPageRows.forEach(function (r) {
                if (selectAllChk.checked) selectedRows[r] = true;
                else delete selectedRows[r];
            });
            renderList();
        });
        headerSelectAllEl = selectAllChk;
        thCheck.appendChild(selectAllChk);
        headRow.appendChild(thCheck);

        [["Poster", true], ["Judul"], ["Genre"], ["Tahun"], ["Aksi", true]].forEach(function (col) {
            var th = document.createElement("th");
            th.scope = "col";
            if (col[1]) th.appendChild(el("span", "admin-sr", col[0]));
            else th.textContent = col[0];
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        var tbody = document.createElement("tbody");
        paginatedItems.forEach(function (item) {
            tbody.appendChild(makeRow(item));
        });
        table.appendChild(tbody);
        listBox.appendChild(table);

        syncBulkSelectUI();
        renderPagination(items.length);
    }

    function syncBulkSelectUI() {
        var keys = Object.keys(selectedRows);
        var totalSelected = keys.length;
        if (bulkDeleteBar) bulkDeleteBar.hidden = totalSelected === 0;
        if (bulkSelectedCount) bulkSelectedCount.textContent = totalSelected + " film dipilih";
        if (headerSelectAllEl && currentPageRows.length) {
            var pageSelected = currentPageRows.filter(function (r) { return !!selectedRows[r]; }).length;
            headerSelectAllEl.checked = pageSelected === currentPageRows.length;
            headerSelectAllEl.indeterminate = pageSelected > 0 && pageSelected < currentPageRows.length;
        }
    }

    document.querySelectorAll(".admin-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
            document.querySelectorAll(".admin-chip").forEach(function (c) { c.classList.remove("is-active"); });
            chip.classList.add("is-active");
            currentFilter = chip.dataset.filter;
            currentPage = 1;
            renderList();
        });
    });

    function forceRefreshCache() {
        try {
            sessionStorage.removeItem("gemorcafilm_sheet_cache");
            localStorage.removeItem("gemorcafilm_status");
        } catch (e) { }
        toast("info", "Cache dibersihkan", "Memuat ulang data terbaru...");
        loadList();
    }

    refreshCacheBtn.addEventListener("click", forceRefreshCache);

    function loadList() {
        renderLoading();
        return listRequest(currentPin)
            .then(function (data) {
                if (!data.ok) throw serverFail(data.error || "Gagal memuat daftar film.");
                currentItems = data.items || [];
                renderList();
            })
            .catch(function (err) {
                renderListError(errMessage(err));
            });
    }

    function verifyRow(item) {
        return listRequest(currentPin).then(function (data) {
            if (!data.ok) throw serverFail(data.error || "Gagal memeriksa data terbaru.");
            currentItems = data.items || [];
            var fresh = null;
            currentItems.forEach(function (candidate) {
                if (Number(candidate.row) === Number(item.row)) fresh = candidate;
            });
            return !!fresh && sameItem(fresh, item);
        });
    }

    function isTimeout(err) {
        return !!(err && (err.name === "AbortError" || err.badFormat));
    }

    function verifySavedAfterTimeout(payload) {
        return listRequest(currentPin)
            .then(function (data) {
                if (!data.ok) return false;
                currentItems = data.items || [];
                return currentItems.some(function (candidate) {
                    if (payload.action === "update" && Number(candidate.row) !== Number(payload.row)) return false;
                    return sameItem(candidate, payload);
                });
            })
            .catch(function () {
                return false;
            });
    }

    function verifyDeletedAfterTimeout(row) {
        return listRequest(currentPin)
            .then(function (data) {
                if (!data.ok) return false;
                currentItems = data.items || [];
                return !currentItems.some(function (candidate) {
                    return Number(candidate.row) === Number(row);
                });
            })
            .catch(function () {
                return false;
            });
    }

    function deleteItem(item) {
        var name = item.judul || "(tanpa judul)";
        var box = el("div");
        box.appendChild(document.createTextNode("Film "));
        box.appendChild(el("strong", "", name));
        box.appendChild(document.createTextNode(" akan dihapus dari Google Sheet. Tindakan ini tidak bisa dibatalkan."));

        Dialog.fire({
            icon: "warning",
            title: "Hapus film ini?",
            html: box,
            showCancelButton: true,
            confirmButtonText: "Ya, hapus",
            cancelButtonText: "Batal",
            focusCancel: true,
            showLoaderOnConfirm: true,
            allowOutsideClick: function () {
                return !(window.Swal && window.Swal.isLoading());
            },
            preConfirm: function () {
                return verifyRow(item)
                    .then(function (ok) {
                        if (!ok) return { stale: true };
                        return request(null, { pin: currentPin, action: "delete", row: item.row })
                            .then(function (data) {
                                if (!data.ok) throw serverFail(data.error || "Film gagal dihapus.");
                                return { done: true };
                            })
                            .catch(function (err) {
                                if (!isTimeout(err)) throw err;
                                return verifyDeletedAfterTimeout(item.row).then(function (deleted) {
                                    if (deleted) return { done: true };
                                    throw err;
                                });
                            });
                    })
                    .catch(function (err) {
                        if (window.Swal && typeof window.Swal.showValidationMessage === "function") {
                            window.Swal.showValidationMessage(errMessage(err));
                        } else {
                            toast("error", "Gagal menghapus", errMessage(err));
                        }
                    });
            }
        }).then(function (result) {
            if (!result.isConfirmed || !result.value) return;
            if (result.value.stale) {
                renderList();
                toast("warning", "Data sudah berubah", "Daftar dimuat ulang. Ulangi hapus jika film ini masih perlu dihapus.");
                return;
            }
            toast("success", "Film dihapus", "Beranda diperbarui dalam beberapa menit.");
            try {
                sessionStorage.removeItem("gemorcafilm_sheet_cache");
            } catch (e) { }
            loadList();
        });
    }

    function bulkDeleteSelected() {
        var rows = Object.keys(selectedRows).map(Number).filter(function (n) { return n >= 2; });
        if (!rows.length) return;
        Dialog.fire({
            icon: "warning",
            title: "Hapus " + rows.length + " film terpilih?",
            text: "Semua film yang dicentang akan dihapus permanen dari Google Sheet. Tindakan ini tidak bisa dibatalkan.",
            showCancelButton: true,
            confirmButtonText: "Ya, hapus " + rows.length + " film",
            cancelButtonText: "Batal",
            focusCancel: true,
            showLoaderOnConfirm: true,
            allowOutsideClick: function () {
                return !(window.Swal && window.Swal.isLoading());
            },
            preConfirm: function () {
                return request(null, { pin: currentPin, action: "bulkDelete", rows: rows })
                    .then(function (data) {
                        if (!data.ok) throw serverFail(data.error || "Gagal menghapus film terpilih.");
                        return { deleted: data.deleted || rows.length };
                    })
                    .catch(function (err) {
                        if (window.Swal && typeof window.Swal.showValidationMessage === "function") {
                            window.Swal.showValidationMessage(errMessage(err));
                        } else {
                            toast("error", "Gagal menghapus", errMessage(err));
                        }
                    });
            }
        }).then(function (result) {
            if (!result.isConfirmed || !result.value) return;
            selectedRows = {};
            syncBulkSelectUI();
            toast("success", result.value.deleted + " film dihapus", "Beranda diperbarui dalam beberapa menit.");
            try {
                sessionStorage.removeItem("gemorcafilm_sheet_cache");
            } catch (e) { }
            loadList();
        });
    }

    if (bulkClearBtn) {
        bulkClearBtn.addEventListener("click", function () {
            selectedRows = {};
            renderList();
        });
    }
    if (bulkDeleteBtn) {
        bulkDeleteBtn.addEventListener("click", bulkDeleteSelected);
    }

    function normalizeTipe(raw) {
        var v = String(raw || "").trim().toLowerCase();
        return v === "series" || v === "serial" || v === "tv" ? "series" : "film";
    }

    function readForm() {
        var rawTipe = tipeInput ? normalizeTipe(tipeInput.value) : "film";
        return {
            video: videoInput.value.trim(),
            trailer: trailerInput ? trailerInput.value.trim() : "",
            judul: judulInput.value.trim(),
            genre: genreInput.value.trim(),
            tahun: tahunInput.value.trim(),
            negara: negaraInput ? negaraInput.value.trim() : "",
            tipe: rawTipe === "series" ? "series" : "",
            seri: seriInput.value.trim(),
            urutan: urutanInput.value.trim(),
            poster: posterInput.value.trim(),
            deskripsi: deskripsiInput.value.trim(),
            status: statusInput.value === "segera" ? "segera" : ""
        };
    }

    function syncStatusLock() {
        var wasReleased = editingOriginal && !isSoon(editingOriginal);
        if (wasReleased) {
            statusInput.value = "";
            statusInput.disabled = true;
            statusHint.textContent = "Status terkunci pada Tayang karena film sudah tayang.";
            statusHint.hidden = false;
            return;
        }
        if (isValidVideo(videoInput.value)) {
            statusInput.value = "";
            statusInput.disabled = true;
            statusHint.textContent = "Status otomatis menjadi Tayang karena URL video diisi.";
            statusHint.hidden = false;
            return;
        }
        statusInput.disabled = false;
        statusHint.textContent = "";
        statusHint.hidden = true;
    }

    function serializeForm() {
        return JSON.stringify(readForm());
    }

    function isDirty() {
        return serializeForm() !== formSnapshot;
    }

    function hasNonEmptySingleDraft(data) {
        if (!data) return false;
        return !!(
            data.judul ||
            data.genre ||
            data.tahun ||
            data.negara ||
            data.tipe === "series" ||
            data.seri ||
            data.urutan ||
            data.poster ||
            data.video ||
            data.trailer ||
            data.deskripsi ||
            data.status === "segera"
        );
    }

    function saveSingleDraftNow() {
        if (currentView !== "form" || rowInput.value) return;
        var data = readForm();
        if (hasNonEmptySingleDraft(data)) {
            writeStorageJson(DRAFT_SINGLE_KEY, { savedAt: Date.now(), data: data });
        } else {
            removeStorageKey(DRAFT_SINGLE_KEY);
        }
    }

    function scheduleSingleDraftSave() {
        if (currentView !== "form" || rowInput.value) return;
        clearTimeout(draftSaveTimer);
        draftSaveTimer = setTimeout(saveSingleDraftNow, 250);
    }

    function saveBulkDraftNow() {
        if (currentView !== "bulk") return;
        var rows = Array.prototype.map.call(bulkList.querySelectorAll(".admin-bulk-row"), readBulkRow).filter(function (item) {
            return !isBulkRowEmpty(item);
        });
        if (rows.length) {
            writeStorageJson(DRAFT_BULK_KEY, { savedAt: Date.now(), rows: rows });
        } else {
            removeStorageKey(DRAFT_BULK_KEY);
        }
    }

    function scheduleBulkDraftSave() {
        if (currentView !== "bulk") return;
        clearTimeout(draftSaveTimer);
        draftSaveTimer = setTimeout(saveBulkDraftNow, 250);
    }

    function flushActiveDraft() {
        clearTimeout(draftSaveTimer);
        if (currentView === "form" && !rowInput.value) saveSingleDraftNow();
        else if (currentView === "bulk") saveBulkDraftNow();
    }

    function applySingleFormValues(data) {
        if (!data) return;
        videoInput.value = data.video || "";
        if (trailerInput) trailerInput.value = data.trailer || "";
        judulInput.value = data.judul || "";
        setGenreChecklistValues(genreListBox, genreInput, data.genre || "");
        tahunInput.value = data.tahun || "";
        if (negaraInput) negaraInput.value = data.negara || "";
        if (tipeInput) tipeInput.value = normalizeTipe(data.tipe);
        seriInput.value = data.seri || "";
        urutanInput.value = data.urutan || "";
        posterInput.value = data.poster || "";
        deskripsiInput.value = data.deskripsi || "";
        statusInput.value = data.status === "segera" ? "segera" : "";
        updatePosterPreview();
        syncStatusLock();
    }

    function updatePosterPreview() {
        var url = posterInput.value.trim();
        if (!isHttps(url)) {
            posterPreview.hidden = true;
            posterImg.removeAttribute("src");
            return;
        }
        posterImg.onload = function () {
            posterPreview.hidden = false;
        };
        posterImg.onerror = function () {
            posterPreview.hidden = true;
        };
        posterImg.src = url;
    }

    function splitGenreText(text) {
        return String(text || "")
            .split(",")
            .map(function (g) {
                return g.trim();
            })
            .filter(Boolean);
    }

    function normalizeGenreList(raw) {
        var parts = Array.isArray(raw) ? raw : splitGenreText(raw);
        var selected = {};
        parts.forEach(function (part) {
            var key = String(part || "").trim().toLowerCase();
            if (!key) return;
            var mapped = GENRE_ALIAS_MAP[key];
            if (mapped) {
                mapped.forEach(function (g) { selected[g] = true; });
                return;
            }
            GENRE_OPTIONS.forEach(function (opt) {
                if (opt.toLowerCase() === key) selected[opt] = true;
            });
        });
        return GENRE_OPTIONS.filter(function (opt) {
            return !!selected[opt];
        });
    }

    function syncGenreChecklist(container, hiddenInput) {
        if (!container || !hiddenInput) return;
        var selected = [];
        var boxes = container.querySelectorAll("input[type='checkbox']");
        boxes.forEach(function (cb) {
            if (cb.checked) selected.push(cb.value);
        });
        hiddenInput.value = selected.join(", ");
    }

    function renderGenreChecklist(container, hiddenInput, compact) {
        if (!container) return;
        container.textContent = "";
        if (compact) container.classList.add("genre-checklist--compact");
        GENRE_OPTIONS.forEach(function (genre) {
            var label = el("label", "genre-check");
            var cb = document.createElement("input");
            cb.type = "checkbox";
            cb.value = genre;
            cb.addEventListener("change", function () {
                syncGenreChecklist(container, hiddenInput);
            });
            label.appendChild(cb);
            label.appendChild(document.createTextNode(genre));
            container.appendChild(label);
        });
    }

    function setGenreChecklistValues(container, hiddenInput, raw) {
        if (!container || !hiddenInput) return;
        var normalized = normalizeGenreList(raw);
        var active = {};
        normalized.forEach(function (g) { active[g] = true; });
        var boxes = container.querySelectorAll("input[type='checkbox']");
        boxes.forEach(function (cb) {
            cb.checked = !!active[cb.value];
        });
        hiddenInput.value = normalized.join(", ");
    }

    function collectKnownSeries() {
        var seen = {};
        var list = [];
        currentItems.forEach(function (item) {
            var s = String(item.seri || "").trim();
            if (!s) return;
            var key = s.toLowerCase();
            if (!seen[key]) {
                seen[key] = true;
                list.push(s);
            }
        });
        return list.sort(function (a, b) {
            return a.localeCompare(b, "id", { sensitivity: "base" });
        });
    }

    function refreshNegaraDatalist() {
        if (!negaraDatalist) return;
        var defaults = ["Indonesia", "Korea Selatan", "Amerika Serikat", "Thailand", "Jepang", "India", "China", "Inggris", "Malaysia", "Luar Negeri"];
        var seen = {};
        var list = [];
        defaults.concat(currentItems.map(function (it) { return it.negara; })).forEach(function (val) {
            var s = String(val || "").trim();
            if (!s) return;
            var key = s.toLowerCase();
            if (!seen[key]) {
                seen[key] = true;
                list.push(s);
            }
        });
        negaraDatalist.textContent = "";
        list.forEach(function (s) {
            var opt = document.createElement("option");
            opt.value = s;
            negaraDatalist.appendChild(opt);
        });
    }

    function refreshSeriDatalist() {
        refreshNegaraDatalist();
        if (!seriDatalist) return;
        seriDatalist.textContent = "";
        collectKnownSeries().forEach(function (s) {
            var opt = document.createElement("option");
            opt.value = s;
            seriDatalist.appendChild(opt);
        });
    }

    function openForm(item) {
        form.reset();
        posterPreview.hidden = true;
        posterImg.removeAttribute("src");
        if (tmdbQueryInput) tmdbQueryInput.value = "";
        if (tmdbResults) {
            tmdbResults.textContent = "";
            tmdbResults.hidden = true;
        }
        if (posterPicker && posterPickerList) {
            posterPickerList.textContent = "";
            posterPicker.hidden = true;
        }
        refreshSeriDatalist();
        editingOriginal = null;

        if (item) {
            formTitle.textContent = "Ubah Film";
            rowInput.value = item.row;
            videoInput.value = item.video || "";
            if (trailerInput) trailerInput.value = item.trailer || "";
            judulInput.value = item.judul || "";
            setGenreChecklistValues(genreListBox, genreInput, item.genre);
            tahunInput.value = item.tahun || "";
            if (negaraInput) negaraInput.value = item.negara || "";
            if (tipeInput) tipeInput.value = normalizeTipe(item.tipe);
            seriInput.value = item.seri || "";
            urutanInput.value = item.urutan !== undefined && item.urutan !== null ? String(item.urutan) : "";
            posterInput.value = item.poster || "";
            deskripsiInput.value = item.deskripsi || "";
            statusInput.value = isSoon(item) ? "segera" : "";
            editingOriginal = item;
            updatePosterPreview();
        } else {
            formTitle.textContent = "Tambah Film";
            rowInput.value = "";
            setGenreChecklistValues(genreListBox, genreInput, "");
        }
        syncStatusLock();
        formSnapshot = serializeForm();
        showView("form");

        if (!item) {
            var draft = readStorageJson(DRAFT_SINGLE_KEY);
            if (draft && draft.data && hasNonEmptySingleDraft(draft.data)) {
                var draftTitle = draft.data.judul ? ' "' + draft.data.judul + '"' : "";
                Dialog.fire({
                    icon: "question",
                    title: "Lanjutkan draft?",
                    text: "Ada draft isian" + draftTitle + " yang belum disimpan.",
                    showCancelButton: true,
                    confirmButtonText: "Lanjutkan draft",
                    cancelButtonText: "Mulai baru"
                }).then(function (res) {
                    if (res.isConfirmed) {
                        applySingleFormValues(draft.data);
                        toast("info", "Draft dipulihkan", "Silakan lanjutkan pengisian.");
                    } else {
                        removeStorageKey(DRAFT_SINGLE_KEY);
                    }
                });
            }
        }
    }

    function leaveForm() {
        if (saving) return;
        if (!isDirty()) {
            if (!rowInput.value) removeStorageKey(DRAFT_SINGLE_KEY);
            showView("list");
            return;
        }
        confirmDiscard().then(function (ok) {
            if (ok) {
                if (!rowInput.value) removeStorageKey(DRAFT_SINGLE_KEY);
                showView("list");
            }
        });
    }

    function validateFilmValues(values) {
        var soon = values.status === "segera";
        if (soon && !values.judul) return { key: "judul", message: "Isi judul untuk film Segera hadir." };
        if (!values.video && !soon) return { key: "video", message: "Isi URL video terlebih dahulu." };
        if (values.video && !isValidVideo(values.video)) {
            return {
                key: "video",
                message: "URL video harus tautan https dari YouTube atau Google Drive. Tautan lain tidak akan tampil di beranda."
            };
        }
        if (values.poster && !isHttps(values.poster)) {
            return { key: "poster", message: "URL poster harus diawali https://." };
        }
        if (values.tahun) {
            var maxYear = new Date().getFullYear() + 1;
            var year = Number(values.tahun);
            if (!/^\d{4}$/.test(values.tahun) || year < MIN_YEAR || year > maxYear) {
                return { key: "tahun", message: "Tahun harus 4 digit, antara " + MIN_YEAR + " dan " + maxYear + "." };
            }
        }
        if (values.urutan) {
            if (!values.seri) {
                return { key: "seri", message: "Isi Nama Seri jika Urutan Seri diisi." };
            }
            if (!/^\d+$/.test(values.urutan) || Number(values.urutan) < 1) {
                return { key: "urutan", message: "Urutan Seri harus angka bulat minimal 1." };
            }
        }
        return null;
    }

    function findDuplicateSeriesOrder(values, excludeRow) {
        if (!values.seri || !values.urutan) return null;
        var key = values.seri.toLowerCase();
        var num = Number(values.urutan);
        for (var i = 0; i < currentItems.length; i++) {
            var item = currentItems[i];
            if (excludeRow && Number(item.row) === Number(excludeRow)) continue;
            if (String(item.seri || "").trim().toLowerCase() === key && Number(item.urutan) === num) {
                return item;
            }
        }
        return null;
    }

    function validateForm() {
        var values = readForm();
        var problem = validateFilmValues(values);
        if (!problem) {
            var conflict = findDuplicateSeriesOrder(values, rowInput.value);
            if (conflict) {
                problem = {
                    key: "urutan",
                    message: "Urutan " + values.urutan + " sudah dipakai oleh \"" + (conflict.judul || "film lain") + "\" di seri ini."
                };
            }
        }
        if (!problem) return null;
        var firstGenreBox = genreListBox ? genreListBox.querySelector("input[type='checkbox']") : null;
        var fieldMap = { judul: judulInput, genre: firstGenreBox, video: videoInput, poster: posterInput, tahun: tahunInput, seri: seriInput, urutan: urutanInput };
        return { field: fieldMap[problem.key] || judulInput, message: problem.message };
    }

    function makeBulkField(labelText, tag, type, attrs) {
        var wrap = el("div", "admin-field");
        if (attrs && attrs.full) wrap.classList.add("admin-field--full");
        var lbl = el("label", "", labelText);
        var ctrl = document.createElement(tag);
        if (tag === "input" && type) ctrl.type = type;
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                if (k !== "full") ctrl.setAttribute(k, attrs[k]);
            });
        }
        wrap.append(lbl, ctrl);
        return { wrap: wrap, ctrl: ctrl };
    }

    function reindexBulkRows() {
        var rows = bulkList.querySelectorAll(".admin-bulk-row");
        rows.forEach(function (row, idx) {
            var num = row.querySelector(".admin-bulk-row__num");
            if (num) num.textContent = "Film #" + (idx + 1);
            var del = row.querySelector("[data-bulk-remove]");
            if (del) del.disabled = rows.length <= 1;
        });
        bulkCount.textContent = rows.length + " baris";
    }

    function readBulkRow(row) {
        return {
            judul: row.querySelector("[data-field='judul']").value.trim(),
            genre: row.querySelector("[data-field='genre']").value.trim(),
            tahun: row.querySelector("[data-field='tahun']").value.trim(),
            negara: row.querySelector("[data-field='negara']").value.trim(),
            tipe: row.querySelector("[data-field='tipe']").value === "series" ? "series" : "",
            seri: row.querySelector("[data-field='seri']").value.trim(),
            urutan: row.querySelector("[data-field='urutan']").value.trim(),
            poster: row.querySelector("[data-field='poster']").value.trim(),
            video: row.querySelector("[data-field='video']").value.trim(),
            trailer: (row.querySelector("[data-field='trailer']") && row.querySelector("[data-field='trailer']").value.trim()) || "",
            deskripsi: row.querySelector("[data-field='deskripsi']").value.trim(),
            status: row.querySelector("[data-field='status']").value === "segera" ? "segera" : ""
        };
    }

    function isBulkRowEmpty(values) {
        return !values.judul && !values.genre && !values.tahun && !values.negara && !values.seri && !values.urutan && !values.poster && !values.video && !values.trailer && !values.deskripsi;
    }

    function isBulkDirty() {
        var rows = bulkList.querySelectorAll(".admin-bulk-row");
        for (var i = 0; i < rows.length; i++) {
            if (!isBulkRowEmpty(readBulkRow(rows[i]))) return true;
        }
        return false;
    }

    function addBulkRow(initial) {
        var card = el("div", "admin-bulk-row");
        var head = el("div", "admin-bulk-row__head");
        head.appendChild(el("span", "admin-bulk-row__num", "Film"));

        var acts = el("div", "admin-bulk-row__actions");
        var tmdbRowBtn = el("button", "btn btn-ghost admin-list__btn", "TMDB");
        tmdbRowBtn.type = "button";
        tmdbRowBtn.addEventListener("click", function () {
            lookupTmdbForBulkRow(card, tmdbRowBtn);
        });
        var movieboxRowBtn = el("button", "btn btn-ghost admin-list__btn", "Moviebox");
        movieboxRowBtn.type = "button";
        movieboxRowBtn.addEventListener("click", function () {
            openMovieboxSearch(fJudul.ctrl.value);
        });
        var dupBtn = el("button", "btn btn-ghost admin-list__btn", "Duplikat");
        dupBtn.type = "button";
        dupBtn.addEventListener("click", function () {
            var copied = readBulkRow(card);
            if (copied.seri && /^\d+$/.test(copied.urutan)) {
                copied.urutan = String(Number(copied.urutan) + 1);
            }
            addBulkRow(copied);
        });
        var remBtn = el("button", "btn btn-ghost admin-list__btn admin-list__btn--danger", "Hapus");
        remBtn.type = "button";
        remBtn.setAttribute("data-bulk-remove", "1");
        remBtn.addEventListener("click", function () {
            if (bulkList.querySelectorAll(".admin-bulk-row").length <= 1) return;
            card.remove();
            reindexBulkRows();
            scheduleBulkDraftSave();
        });
        acts.append(tmdbRowBtn, movieboxRowBtn, dupBtn, remBtn);
        head.appendChild(acts);

        var grid = el("div", "admin-bulk-row__grid");
        var fJudul = makeBulkField("Judul", "input", "text", { "data-field": "judul", placeholder: "Judul film", full: true });
        var bulkGenreWrap = el("div", "admin-field admin-field--full");
        bulkGenreWrap.appendChild(el("span", "admin-label", "Genre"));
        var bulkGenreBox = el("div", "genre-checklist genre-checklist--compact");
        bulkGenreBox.setAttribute("role", "group");
        bulkGenreBox.setAttribute("aria-label", "Pilih genre film");
        var bulkGenreHidden = document.createElement("input");
        bulkGenreHidden.type = "hidden";
        bulkGenreHidden.setAttribute("data-field", "genre");
        renderGenreChecklist(bulkGenreBox, bulkGenreHidden, true);
        bulkGenreWrap.append(bulkGenreBox, bulkGenreHidden);
        var fTahun = makeBulkField("Tahun", "input", "number", { "data-field": "tahun", inputmode: "numeric", min: String(MIN_YEAR), step: "1", placeholder: "2025" });
        var fNegara = makeBulkField("Negara", "input", "text", { "data-field": "negara", list: "adminNegaraList", placeholder: "Indonesia, Korea Selatan, ..." });
        var fTipe = makeBulkField("Tipe", "select", "", { "data-field": "tipe" });
        fTipe.ctrl.append(el("option", "", "Film"), el("option", "", "Series"));
        fTipe.ctrl.options[0].value = "film";
        fTipe.ctrl.options[1].value = "series";
        var fSeri = makeBulkField("Nama Seri", "input", "text", { "data-field": "seri", list: "adminSeriList", placeholder: "Nama Seri (opsional)" });
        var fUrutan = makeBulkField("Urutan Seri", "input", "number", { "data-field": "urutan", inputmode: "numeric", min: "1", step: "1", placeholder: "1, 2, ..." });
        var fPoster = makeBulkField("URL Poster", "input", "url", { "data-field": "poster", inputmode: "url", placeholder: "https://...", full: true });
        var fVideo = makeBulkField("URL Video", "input", "url", { "data-field": "video", inputmode: "url", placeholder: "https://youtube.com/... atau drive.google.com/...", full: true });
        var videoWrap = el("div", "admin-video-wrap");
        var fVideoPasteBtn = el("button", "btn btn-ghost admin-paste-btn", "Tempel");
        fVideoPasteBtn.type = "button";
        fVideoPasteBtn.title = "Tempel URL Video dari clipboard";
        fVideoPasteBtn.addEventListener("click", function () {
            pasteToInput(fVideo.ctrl);
        });
        videoWrap.append(fVideo.ctrl, fVideoPasteBtn);
        fVideo.wrap.appendChild(videoWrap);
        var fTrailer = makeBulkField("URL Trailer (Opsional)", "input", "url", { "data-field": "trailer", inputmode: "url", placeholder: "https://www.youtube.com/watch?v=...", full: true });
        var fStatus = makeBulkField("Status", "select", "", { "data-field": "status" });
        fStatus.ctrl.append(el("option", "", "Tayang"), el("option", "", "Segera Hadir"));
        fStatus.ctrl.options[0].value = "";
        fStatus.ctrl.options[1].value = "segera";
        var fDesk = makeBulkField("Deskripsi / Sinopsis", "textarea", "", { "data-field": "deskripsi", rows: "2", full: true });

        fVideo.ctrl.addEventListener("input", function () {
            if (isValidVideo(fVideo.ctrl.value)) {
                fStatus.ctrl.value = "";
                fStatus.ctrl.disabled = true;
            } else {
                fStatus.ctrl.disabled = false;
            }
        });

        if (initial) {
            fJudul.ctrl.value = initial.judul || "";
            setGenreChecklistValues(bulkGenreBox, bulkGenreHidden, initial.genre || "");
            fTahun.ctrl.value = initial.tahun || "";
            fNegara.ctrl.value = initial.negara || "";
            fTipe.ctrl.value = normalizeTipe(initial.tipe);
            fSeri.ctrl.value = initial.seri || "";
            fUrutan.ctrl.value = initial.urutan !== undefined && initial.urutan !== null ? String(initial.urutan) : "";
            fPoster.ctrl.value = initial.poster || "";
            fVideo.ctrl.value = initial.video || "";
            fTrailer.ctrl.value = initial.trailer || "";
            fDesk.ctrl.value = initial.deskripsi || "";
            fStatus.ctrl.value = initial.status === "segera" ? "segera" : "";
            if (isValidVideo(fVideo.ctrl.value)) {
                fStatus.ctrl.value = "";
                fStatus.ctrl.disabled = true;
            }
        }

        grid.append(fJudul.wrap, bulkGenreWrap, fTahun.wrap, fNegara.wrap, fTipe.wrap, fSeri.wrap, fUrutan.wrap, fPoster.wrap, fVideo.wrap, fTrailer.wrap, fStatus.wrap, fDesk.wrap);
        var bulkPicker = el("div", "admin-poster-picker admin-field--full");
        bulkPicker.hidden = true;
        var bulkPickerLabel = el("span", "admin-hint", "Pilih poster TMDB (Original):");
        var bulkPickerList = el("div", "admin-poster-picker__list");
        bulkPicker.append(bulkPickerLabel, bulkPickerList);
        grid.appendChild(bulkPicker);
        card.append(head, grid);
        bulkList.appendChild(card);
        reindexBulkRows();
        scheduleBulkDraftSave();
    }

    function openBulk() {
        refreshSeriDatalist();
        bulkList.textContent = "";
        if (bulkImportBox) bulkImportBox.hidden = true;
        if (bulkImportText) bulkImportText.value = "";
        addBulkRow(null);
        addBulkRow(null);
        showView("bulk");
        var first = bulkList.querySelector("[data-field='judul']");
        if (first) first.focus();

        var draft = readStorageJson(DRAFT_BULK_KEY);
        if (draft && Array.isArray(draft.rows) && draft.rows.length) {
            Dialog.fire({
                icon: "question",
                title: "Lanjutkan draft?",
                text: "Ada " + draft.rows.length + " baris film di draft yang belum disimpan.",
                showCancelButton: true,
                confirmButtonText: "Lanjutkan draft",
                cancelButtonText: "Mulai baru"
            }).then(function (res) {
                if (res.isConfirmed) {
                    bulkList.textContent = "";
                    draft.rows.forEach(function (r) {
                        addBulkRow(r);
                    });
                    toast("info", "Draft dipulihkan", draft.rows.length + " baris film dikembalikan.");
                } else {
                    removeStorageKey(DRAFT_BULK_KEY);
                }
            });
        }
    }

    function openMovieboxSearch(judul) {
        var query = String(judul || "").trim();
        if (!query) {
            toast("info", "Judul masih kosong", "Isi judul film terlebih dahulu untuk mencari di Moviebox.");
            return;
        }
        var url = "https://movieboxonline.net/search-result?keyword=" + encodeURIComponent(query);
        window.open(url, "_blank", "noopener,noreferrer");
    }

    function tmdbRequest(payload) {
        return fetch("/api/tmdb", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.assign({ pin: currentPin }, payload || {}))
        })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                if (!data || !data.ok) throw new Error((data && data.error) || "Gagal mengambil data TMDB.");
                return data;
            });
    }

    function renderPosterPicker(posters, selectedUrl) {
        if (!posterPicker || !posterPickerList) return;
        posterPickerList.textContent = "";
        if (!posters || posters.length < 2) {
            posterPicker.hidden = true;
            return;
        }
        posters.forEach(function (p) {
            var btn = el("button", "admin-poster-choice" + (p.url === selectedUrl ? " is-selected" : ""));
            btn.type = "button";
            btn.title = p.lang ? "Bahasa: " + p.lang.toUpperCase() : "No Language";
            var img = document.createElement("img");
            img.src = p.thumb;
            img.alt = "Pilihan poster";
            img.loading = "lazy";
            btn.appendChild(img);
            btn.addEventListener("click", function () {
                posterInput.value = p.url;
                updatePosterPreview();
                Array.prototype.forEach.call(posterPickerList.children, function (c) {
                    c.classList.toggle("is-selected", c === btn);
                });
            });
            posterPickerList.appendChild(btn);
        });
        posterPicker.hidden = false;
    }

    function applyTmdbItemToForm(item) {
        if (!item) return;
        if (item.judul && !judulInput.value.trim()) judulInput.value = item.judul;
        if (item.genre && !genreInput.value.trim()) setGenreChecklistValues(genreListBox, genreInput, item.genre);
        if (item.tahun && !tahunInput.value.trim()) tahunInput.value = String(item.tahun);
        if (negaraInput && item.negara && !negaraInput.value.trim()) negaraInput.value = item.negara;
        if (tipeInput && item.type) tipeInput.value = item.type === "tv" ? "series" : "film";
        if (item.poster) {
            posterInput.value = item.poster;
            updatePosterPreview();
        }
        renderPosterPicker(item.posters || [], item.poster || "");
        if (item.deskripsi && !deskripsiInput.value.trim()) deskripsiInput.value = item.deskripsi;
        if (item.seri && !seriInput.value.trim()) seriInput.value = item.seri;
        if (trailerInput && item.trailer && !trailerInput.value.trim()) trailerInput.value = item.trailer;
        if (tmdbResults) {
            tmdbResults.textContent = "";
            tmdbResults.hidden = true;
        }
        toast("success", "Data TMDB diterapkan", item.judul || "Berhasil diisi.");
    }

    function appendTmdbResultItems(listEl, results, onPick) {
        results.forEach(function (r) {
            var li = document.createElement("li");
            var btn = el("button", "admin-tmdb-item");
            btn.type = "button";
            if (r.poster) {
                var img = document.createElement("img");
                img.src = r.poster;
                img.alt = "";
                img.loading = "lazy";
                btn.appendChild(img);
            }
            var meta = el("span", "admin-tmdb-item__meta");
            meta.appendChild(el("span", "admin-tmdb-item__title", r.judul || "(tanpa judul)"));
            var sub = (r.type === "tv" ? "Serial" : "Film")
                + (r.tahun ? " • " + r.tahun : "")
                + (r.judulAsli && r.judulAsli !== r.judul ? " • " + r.judulAsli : "");
            meta.appendChild(el("span", "admin-tmdb-item__sub", sub));
            btn.appendChild(meta);
            btn.addEventListener("click", function () {
                onPick(r, btn);
            });
            li.appendChild(btn);
            listEl.appendChild(li);
        });
    }

    function renderTmdbResults(results) {
        if (!tmdbResults) return;
        tmdbResults.textContent = "";
        if (!results || !results.length) {
            tmdbResults.hidden = true;
            toast("info", "Tidak ditemukan", "Coba kata kunci atau tempel link TMDB langsung.");
            return;
        }
        appendTmdbResultItems(tmdbResults, results, function (r, btn) {
            btn.disabled = true;
            tmdbRequest({ id: r.id, type: r.type })
                .then(function (data) { applyTmdbItemToForm(data.item); })
                .catch(function (err) { toast("error", "Gagal TMDB", err.message); })
                .finally(function () { btn.disabled = false; });
        });
        tmdbResults.hidden = false;
    }

    function runSingleTmdbSearch() {
        if (!tmdbQueryInput || !tmdbBtn) return;
        var q = tmdbQueryInput.value.trim();
        if (!q) {
            tmdbQueryInput.focus();
            return;
        }
        tmdbBtn.disabled = true;
        tmdbBtn.textContent = "Mencari...";
        tmdbRequest({ query: q })
            .then(function (data) {
                if (data.item) applyTmdbItemToForm(data.item);
                else renderTmdbResults(data.results || []);
            })
            .catch(function (err) {
                toast("error", "Gagal TMDB", err.message);
            })
            .finally(function () {
                tmdbBtn.disabled = false;
                tmdbBtn.textContent = "Ambil TMDB";
            });
    }

    function applyTmdbItemToBulkRow(card, item) {
        if (!item) return;
        function setIfEmpty(field, val) {
            if (!val) return;
            var elField = card.querySelector("[data-field='" + field + "']");
            if (elField && !elField.value.trim()) elField.value = String(val);
        }
        setIfEmpty("judul", item.judul);
        var bulkGenreBox = card.querySelector(".genre-checklist");
        var bulkGenreHidden = card.querySelector("[data-field='genre']");
        if (item.genre && bulkGenreBox && bulkGenreHidden && !bulkGenreHidden.value.trim()) {
            setGenreChecklistValues(bulkGenreBox, bulkGenreHidden, item.genre);
        }
        setIfEmpty("tahun", item.tahun);
        setIfEmpty("negara", item.negara);
        if (item.type) {
            var tipeEl = card.querySelector("[data-field='tipe']");
            if (tipeEl) tipeEl.value = item.type === "tv" ? "series" : "film";
        }
        setIfEmpty("deskripsi", item.deskripsi);
        setIfEmpty("seri", item.seri);
        setIfEmpty("trailer", item.trailer);
        var posterEl = card.querySelector("[data-field='poster']");
        if (posterEl && item.poster) posterEl.value = item.poster;

        var picker = card.querySelector(".admin-poster-picker");
        var pickerList = card.querySelector(".admin-poster-picker__list");
        if (picker && pickerList) {
            pickerList.textContent = "";
            var posters = item.posters || [];
            if (posters.length >= 2) {
                posters.forEach(function (p) {
                    var btn = el("button", "admin-poster-choice" + (p.url === item.poster ? " is-selected" : ""));
                    btn.type = "button";
                    btn.title = p.lang ? "Bahasa: " + p.lang.toUpperCase() : "No Language";
                    var img = document.createElement("img");
                    img.src = p.thumb;
                    img.alt = "Pilihan poster";
                    img.loading = "lazy";
                    btn.appendChild(img);
                    btn.addEventListener("click", function () {
                        if (posterEl) posterEl.value = p.url;
                        Array.prototype.forEach.call(pickerList.children, function (c) {
                            c.classList.toggle("is-selected", c === btn);
                        });
                    });
                    pickerList.appendChild(btn);
                });
                picker.hidden = false;
            } else {
                picker.hidden = true;
            }
        }
        toast("success", "TMDB diterapkan", item.judul || "Baris diperbarui.");
    }

    function lookupTmdbForBulkRow(card, btn) {
        var titleEl = card.querySelector("[data-field='judul']");
        var initialQ = titleEl ? titleEl.value.trim() : "";
        var askQuery = initialQ
            ? Promise.resolve(initialQ)
            : (window.Swal
                ? Dialog.fire({
                    title: "Cari di TMDB",
                    input: "text",
                    inputPlaceholder: "Judul film atau link TMDB...",
                    showCancelButton: true,
                    confirmButtonText: "Cari",
                    cancelButtonText: "Batal"
                }).then(function (r) { return r.isConfirmed ? String(r.value || "").trim() : ""; })
                : Promise.resolve(window.prompt("Masukkan judul film atau link TMDB:") || ""));

        askQuery.then(function (q) {
            q = String(q || "").trim();
            if (!q) return;
            btn.disabled = true;
            btn.textContent = "...";
            tmdbRequest({ query: q })
                .then(function (data) {
                    if (data.item) {
                        applyTmdbItemToBulkRow(card, data.item);
                        return;
                    }
                    var list = data.results || [];
                    if (!list.length) {
                        toast("info", "TMDB kosong", "Judul tidak ditemukan.");
                        return;
                    }
                    if (list.length === 1 || !window.Swal) {
                        return tmdbRequest({ id: list[0].id, type: list[0].type }).then(function (d) {
                            applyTmdbItemToBulkRow(card, d.item);
                        });
                    }
                    return new Promise(function (resolve) {
                        var chosen = null;
                        var pickerUl = el("ul", "admin-tmdb-results");
                        pickerUl.style.maxHeight = "52vh";
                        appendTmdbResultItems(pickerUl, list, function (r) {
                            chosen = r;
                            window.Swal.close();
                        });
                        Dialog.fire({
                            title: "Pilih hasil TMDB",
                            html: pickerUl,
                            showConfirmButton: false,
                            showCancelButton: true,
                            cancelButtonText: "Batal"
                        }).then(function () {
                            resolve(chosen);
                        });
                    }).then(function (chosen) {
                        if (!chosen) return;
                        return tmdbRequest({ id: chosen.id, type: chosen.type }).then(function (d) {
                            applyTmdbItemToBulkRow(card, d.item);
                        });
                    });
                })
                .catch(function (err) {
                    toast("error", "Gagal TMDB", err.message);
                })
                .finally(function () {
                    btn.disabled = false;
                    btn.textContent = "TMDB";
                });
        });
    }

    function parseDelimitedRows(text, delimiter) {
        var rows = [];
        var row = [];
        var field = "";
        var inQuotes = false;
        for (var i = 0; i < text.length; i++) {
            var ch = text[i];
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
            } else if (ch === delimiter) {
                row.push(field.trim());
                field = "";
            } else if (ch === "\n" || ch === "\r") {
                if (ch === "\r" && text[i + 1] === "\n") i++;
                row.push(field.trim());
                if (row.some(function (c) { return c !== ""; })) rows.push(row);
                row = [];
                field = "";
            } else {
                field += ch;
            }
        }
        if (field !== "" || row.length) {
            row.push(field.trim());
            if (row.some(function (c) { return c !== ""; })) rows.push(row);
        }
        return rows;
    }

    function mapImportedObject(obj) {
        var lower = {};
        Object.keys(obj || {}).forEach(function (k) {
            lower[String(k).trim().toLowerCase()] = obj[k];
        });
        function pick(keys) {
            for (var i = 0; i < keys.length; i++) {
                if (lower[keys[i]] !== undefined && lower[keys[i]] !== null && String(lower[keys[i]]).trim() !== "") {
                    return String(lower[keys[i]]).trim();
                }
            }
            return "";
        }
        var rawGenre = lower.genre;
        if (Array.isArray(rawGenre)) rawGenre = rawGenre.join(", ");
        return {
            judul: pick(["judul", "title"]),
            genre: rawGenre ? String(rawGenre).trim() : "",
            tahun: pick(["tahun", "year"]),
            negara: pick(["negara", "country"]),
            tipe: normalizeTipe(pick(["tipe", "type", "jenis"])),
            seri: pick(["seri", "series", "koleksi"]),
            urutan: pick(["urutan", "part", "bagian", "order"]),
            poster: pick(["poster", "posterurl"]),
            video: pick(["video", "url", "link", "videourl"]),
            deskripsi: pick(["deskripsi", "sinopsis", "overview"]),
            status: pick(["status"]).toLowerCase() === "segera" ? "segera" : ""
        };
    }

    function parseBulkImportText(raw) {
        var cleaned = String(raw || "").trim()
            .replace(/^```(?:json|csv|tsv)?\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();
        if (!cleaned) return [];

        if (cleaned[0] === "[" || cleaned[0] === "{") {
            var parsed = JSON.parse(cleaned);
            var arr = Array.isArray(parsed) ? parsed : [parsed];
            return arr.map(mapImportedObject).filter(function (item) {
                return !isBulkRowEmpty(item);
            });
        }

        var delimiter = cleaned.indexOf("\t") !== -1 ? "\t" : ",";
        var rows = parseDelimitedRows(cleaned, delimiter);
        if (!rows.length) return [];

        var firstLower = rows[0].map(function (c) { return c.toLowerCase(); });
        var hasHeader = firstLower.some(function (c) {
            return c === "judul" || c === "title" || c === "genre" || c === "tahun";
        });

        var header = hasHeader ? firstLower : ["judul", "genre", "tahun", "negara", "tipe", "seri", "urutan", "poster", "video", "deskripsi", "status"];
        var dataRows = hasHeader ? rows.slice(1) : rows;
        return dataRows.map(function (r) {
            var obj = {};
            header.forEach(function (h, idx) {
                obj[h] = r[idx] || "";
            });
            return mapImportedObject(obj);
        }).filter(function (item) {
            return !isBulkRowEmpty(item);
        });
    }

    function leaveBulk() {
        if (saving) return;
        if (!isBulkDirty()) {
            removeStorageKey(DRAFT_BULK_KEY);
            showView("list");
            return;
        }
        confirmDiscard().then(function (ok) {
            if (ok) {
                removeStorageKey(DRAFT_BULK_KEY);
                showView("list");
            }
        });
    }

    function showSaveError(message) {
        Dialog.fire({
            icon: "error",
            title: "Film belum tersimpan",
            text: message,
            showCancelButton: true,
            confirmButtonText: "Coba lagi",
            cancelButtonText: "Tutup"
        }).then(function (result) {
            if (result.isConfirmed) submitBtn.click();
        });
    }

    function finishSave() {
        formSnapshot = serializeForm();
        if (!rowInput.value) removeStorageKey(DRAFT_SINGLE_KEY);
        try {
            sessionStorage.removeItem("gemorcafilm_sheet_cache");
        } catch (e) { }

        showView("list");
        toast("success", "Film disimpan", "Beranda berhasil diperbarui.");
        loadList();
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (saving) return;

        var problem = validateForm();
        if (problem) {
            Dialog.fire({ icon: "warning", title: "Periksa kembali isian", text: problem.message }).then(function () {
                problem.field.focus();
            });
            return;
        }

        var payload = readForm();
        payload.pin = currentPin;
        payload.action = rowInput.value ? "update" : "create";
        if (rowInput.value) payload.row = Number(rowInput.value);

        setSaving(true);

        var saveRequest = function () {
            return request(null, payload).catch(function (err) {
                if (!isTimeout(err)) throw err;
                return verifySavedAfterTimeout(payload).then(function (saved) {
                    if (saved) return { ok: true };
                    throw err;
                });
            });
        };

        var job = rowInput.value
            ? verifyRow(editingOriginal).then(function (ok) {
                return ok ? saveRequest() : { stale: true };
            })
            : saveRequest();

        job.then(function (data) {
            if (data.stale) {
                showView("list");
                renderList();
                Dialog.fire({
                    icon: "warning",
                    title: "Data sudah berubah",
                    text: "Film ini berubah di tempat lain, jadi perubahan Anda tidak disimpan. Daftar sudah dimuat ulang. Buka lagi film yang ingin diubah."
                });
                return;
            }
            if (data.ok) {
                finishSave();
                return;
            }
            showSaveError(data.error || "Server menolak permintaan. Coba lagi.");
        })
            .catch(function (err) {
                showSaveError(errMessage(err));
            })
            .finally(function () {
                setSaving(false);
            });
    });

    buildSwal();

    if (window.location.pathname === ADMIN_PATH) {
        openAdmin();
    }

    window.addEventListener("popstate", function () {
        if (window.location.pathname === ADMIN_PATH && modal.hidden) {
            openAdmin();
        }
    });

    var headerLogo = document.querySelector(".site-header .logo");
    if (headerLogo) {
        var logoTapCount = 0;
        var logoTapTimer = null;
        headerLogo.addEventListener("click", function () {
            logoTapCount++;
            clearTimeout(logoTapTimer);
            if (logoTapCount >= 5) {
                logoTapCount = 0;
                if (modal.hidden) openAdmin();
                return;
            }
            logoTapTimer = setTimeout(function () {
                logoTapCount = 0;
            }, 2500);
        });
    }

    var mobileHomeBtn = document.querySelector('#mobileNav [data-mnav="home"]');
    if (mobileHomeBtn) {
        var holdTimer = null;
        var holdFired = false;
        mobileHomeBtn.addEventListener("pointerdown", function () {
            holdFired = false;
            clearTimeout(holdTimer);
            holdTimer = setTimeout(function () {
                holdFired = true;
                if (modal.hidden) openAdmin();
            }, 800);
        });
        ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
            mobileHomeBtn.addEventListener(ev, function () {
                clearTimeout(holdTimer);
            });
        });
        mobileHomeBtn.addEventListener("click", function (e) {
            if (holdFired) {
                e.preventDefault();
                e.stopPropagation();
                holdFired = false;
            }
        }, true);
    }

    var mainSearch = byId("searchInput");
    if (mainSearch) {
        mainSearch.addEventListener("input", function () {
            if (mainSearch.value.trim().toLowerCase() === "/adm") {
                mainSearch.value = "";
                mainSearch.dispatchEvent(new Event("input", { bubbles: true }));
                mainSearch.blur();
                if (modal.hidden) openAdmin();
            }
        });
    }

    closeBtn.addEventListener("click", requestClose);
    modal.addEventListener("click", function (e) {
        if (e.target.hasAttribute("data-admin-close")) requestClose();
    });
    document.addEventListener("keydown", function (e) {
        if (modal.hidden || dialogOpen()) return;
        if (e.key === "Escape") requestClose();
        else if (e.key === "Tab") trapTab(e);
    });

    pinToggle.addEventListener("click", function () {
        setPinVisible(pinInput.type === "password");
        pinInput.focus();
    });
    pinInput.addEventListener("input", hideLoginMsg);

    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var pin = pinInput.value.trim();
        hideLoginMsg();
        if (!pin) {
            showLoginMsg("Isi password terlebih dahulu.");
            pinInput.focus();
            return;
        }

        setLoginBusy(true);

        fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pin: pin })
        })
            .then(function (res) {
                return res.json();
            })
            .then(function (data) {
                if (data.ok) {
                    hideLoginMsg();
                    currentPin = pin;
                    try {
                        sessionStorage.setItem(SESSION_PIN_KEY, pin);
                        localStorage.setItem("gemorcafilm_dev_bypass", "1");
                        sessionStorage.removeItem("gemorcafilm_preview_maint");
                    } catch (e) { }
                    window.dispatchEvent(new CustomEvent("gemorca:dev-bypass-changed"));
                    syncMaintenanceStatus();
                    currentItems = [];
                    searchInput.value = "";
                    showAdminSplash();
                    showView("list");
                    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    var minDelay = new Promise(function (resolve) {
                        setTimeout(resolve, reduced ? 0 : 1600);
                    });
                    Promise.all([loadList(), minDelay]).finally(function () {
                        hideAdminSplash(reduced);
                    });
                } else {
                    showLoginMsg(data.error || "Password salah. Periksa lalu coba lagi.");
                }
            })
            .catch(function () {
                showLoginMsg("Gagal terhubung ke server Vercel. Periksa koneksi.");
            })
            .finally(function () {
                setLoginBusy(false);
                if (!modal.hidden && currentView === "login") {
                    pinInput.focus();
                    pinInput.select();
                }
            });
    });

    searchInput.addEventListener("input", function () {
        if (listBox.getAttribute("aria-busy") === "true") return;
        currentPage = 1;
        renderList();
    });
    addNewBtn.addEventListener("click", function () {
        openForm(null);
    });
    addBulkBtn.addEventListener("click", openBulk);
    bulkAddRowBtn.addEventListener("click", function () {
        addBulkRow(null);
    });
    if (tmdbBtn) tmdbBtn.addEventListener("click", runSingleTmdbSearch);
    if (movieboxBtn) {
        movieboxBtn.addEventListener("click", function () {
            openMovieboxSearch(judulInput.value);
        });
    }
    if (tmdbQueryInput) {
        tmdbQueryInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                runSingleTmdbSearch();
            }
        });
    }
    if (bulkImportToggle && bulkImportBox) {
        bulkImportToggle.addEventListener("click", function () {
            bulkImportBox.hidden = !bulkImportBox.hidden;
            if (!bulkImportBox.hidden && bulkImportText) bulkImportText.focus();
        });
    }
    if (bulkImportClose && bulkImportBox) {
        bulkImportClose.addEventListener("click", function () {
            bulkImportBox.hidden = true;
        });
    }
    if (bulkCopyPromptBtn) {
        bulkCopyPromptBtn.addEventListener("click", function () {
            var basePrompt =
                'Buatkan daftar film/series dalam format JSON array murni (tanpa penjelasan) dengan key: ' +
                '"judul", "genre" (pisahkan koma, WAJIB pilih hanya dari daftar ini: ' + GENRE_OPTIONS.join(", ") + '), "tahun" (4 digit), ' +
                '"negara" (nama negara asal dalam bahasa Indonesia, misal: "Indonesia", "Korea Selatan", "Amerika Serikat", "Thailand", "Jepang", "India", "China", "Inggris"), "tipe" ("film" atau "series"), "seri" (opsional), "urutan" (angka opsional), ' +
                '"deskripsi" (sinopsis singkat bahasa Indonesia). Daftar judul:\n';
            Dialog.fire({
                title: "Salin Prompt Claude",
                input: "textarea",
                inputLabel: "Masukkan daftar judul film/series (satu per baris, opsional)",
                inputPlaceholder: "Contoh:\nInception (2010)\nParasite\nBreaking Bad",
                showCancelButton: true,
                confirmButtonText: "Salin Prompt",
                cancelButtonText: "Batal"
            }).then(function (res) {
                if (!res.isConfirmed) return;
                var titles = (res.value || "").trim();
                var promptText = basePrompt + titles;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(promptText).then(function () {
                        toast(
                            "success",
                            "Prompt disalin",
                            titles ? "Langsung tempel ke Claude." : "Tempel ke Claude lalu tambahkan daftar judul filmnya."
                        );
                    }).catch(function () {
                        window.prompt("Salin prompt ini:", promptText);
                    });
                } else {
                    window.prompt("Salin prompt ini:", promptText);
                }
            });
        });
    }
    if (bulkImportApply && bulkImportText) {
        bulkImportApply.addEventListener("click", function () {
            var items = [];
            try {
                items = parseBulkImportText(bulkImportText.value);
            } catch (err) {
                Dialog.fire({ icon: "error", title: "Format tidak valid", text: "Pastikan JSON atau CSV/TSV dari Claude valid." });
                return;
            }
            if (!items.length) {
                Dialog.fire({ icon: "warning", title: "Data kosong", text: "Tempel minimal 1 data film." });
                return;
            }
            if (!isBulkDirty()) {
                bulkList.textContent = "";
            }
            items.forEach(function (item) {
                addBulkRow(item);
            });
            bulkImportText.value = "";
            if (bulkImportBox) bulkImportBox.hidden = true;
            toast("success", items.length + " film diimpor", "Tinggal isi URL Video lalu Simpan Semua.");
        });
    }
    bulkCancelBtn.addEventListener("click", leaveBulk);
    bulkForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (saving) return;

        var rows = Array.prototype.slice.call(bulkList.querySelectorAll(".admin-bulk-row"));
        var queue = [];
        for (var i = 0; i < rows.length; i++) {
            var values = readBulkRow(rows[i]);
            if (isBulkRowEmpty(values)) continue;
            var problem = validateFilmValues(values);
            if (problem) {
                var target = rows[i].querySelector("[data-field='" + problem.key + "']");
                Dialog.fire({
                    icon: "warning",
                    title: "Periksa Baris #" + (i + 1),
                    text: problem.message
                }).then(function () {
                    if (target) target.focus();
                });
                return;
            }
            queue.push({ rowEl: rows[i], values: values });
        }

        if (!queue.length) {
            Dialog.fire({ icon: "warning", title: "Belum ada data", text: "Isi minimal satu baris film terlebih dahulu." });
            return;
        }

        var total = queue.length;
        var savedCount = 0;
        setBulkSaving(true, "Menyimpan 1/" + total + "...");

        function next(idx) {
            if (idx >= total) {
                setBulkSaving(false);
                removeStorageKey(DRAFT_BULK_KEY);
                try {
                    sessionStorage.removeItem("gemorcafilm_sheet_cache");
                } catch (err) { }
                showView("list");
                toast("success", total + " film disimpan", "Beranda berhasil diperbarui.");
                loadList();
                return;
            }

            setLoading(bulkSubmitBtn, true, "Menyimpan " + (idx + 1) + "/" + total + "...");
            var item = queue[idx];
            var payload = Object.assign({ pin: currentPin, action: "create" }, item.values);

            request(null, payload)
                .then(function (data) {
                    if (!data.ok) throw serverFail(data.error || "Server menolak permintaan.");
                    savedCount++;
                    item.rowEl.remove();
                    reindexBulkRows();
                    next(idx + 1);
                })
                .catch(function (err) {
                    setBulkSaving(false);
                    saveBulkDraftNow();
                    if (savedCount > 0) {
                        try {
                            sessionStorage.removeItem("gemorcafilm_sheet_cache");
                        } catch (e2) { }
                    }
                    Dialog.fire({
                        icon: "error",
                        title: savedCount > 0 ? savedCount + " tersimpan, sisanya gagal" : "Gagal menyimpan",
                        text: errMessage(err) + (savedCount > 0 ? " Baris yang sudah tersimpan dihapus agar tidak ganda." : "")
                    });
                });
        }

        next(0);
    });
    cancelBtn.addEventListener("click", leaveForm);
    videoInput.addEventListener("input", syncStatusLock);
    if (videoPasteBtn) {
        videoPasteBtn.addEventListener("click", function () {
            pasteToInput(videoInput);
        });
    }
    if (trailerPasteBtn && trailerInput) {
        trailerPasteBtn.addEventListener("click", function () {
            pasteToInput(trailerInput);
        });
    }

    form.addEventListener("input", scheduleSingleDraftSave);
    form.addEventListener("change", scheduleSingleDraftSave);
    bulkList.addEventListener("input", scheduleBulkDraftSave);
    bulkList.addEventListener("change", scheduleBulkDraftSave);
    window.addEventListener("pagehide", flushActiveDraft);
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") flushActiveDraft();
    });

    posterInput.addEventListener("input", function () {
        clearTimeout(previewTimer);
        previewTimer = setTimeout(updatePosterPreview, 350);
    });

    renderGenreChecklist(genreListBox, genreInput, false);
})();
