const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_THUMB_BASE = "https://image.tmdb.org/t/p/w342";
const TMDB_ORIG_BASE = "https://image.tmdb.org/t/p/original";

const NON_LATIN_RE = /[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Thai}\p{Script=Devanagari}]/u;

function extractTitle(item, type) {
    return type === "tv"
        ? (item.name || item.original_name || "")
        : (item.title || item.original_title || "");
}

function needsEnglishTitle(title, originalLanguage) {
    if (originalLanguage === "id") return false;
    const t = String(title || "").trim();
    return !t || NON_LATIN_RE.test(t);
}

function parseTmdbUrlOrId(raw) {
    const s = String(raw || "").trim();
    const urlMatch = s.match(/themoviedb\.org\/(movie|tv)\/(\d+)/i);
    if (urlMatch) {
        return { type: urlMatch[1].toLowerCase(), id: urlMatch[2] };
    }
    const prefixMatch = s.match(/^(movie|tv)[:/](\d+)$/i);
    if (prefixMatch) {
        return { type: prefixMatch[1].toLowerCase(), id: prefixMatch[2] };
    }
    return null;
}

async function tmdbFetch(path, params, auth) {
    const url = new URL(TMDB_BASE + path);
    Object.keys(params || {}).forEach((k) => {
        if (params[k] !== undefined && params[k] !== "") {
            url.searchParams.set(k, String(params[k]));
        }
    });
    const headers = { Accept: "application/json" };
    if (auth.readToken) {
        headers.Authorization = "Bearer " + auth.readToken;
    } else {
        url.searchParams.set("api_key", auth.apiKey);
    }

    const res = await fetch(url.toString(), { headers });
    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error("TMDB HTTP " + res.status + (text ? ": " + text.slice(0, 120) : ""));
    }
    return res.json();
}

function pickTrailerUrl(videosData) {
    const list = videosData && Array.isArray(videosData.results) ? videosData.results : [];
    const yt = list.filter((v) => v && v.site === "YouTube" && v.key);
    if (!yt.length) return "";
    const langRank = (lang) => (lang === "id" ? 0 : lang === "en" ? 1 : 2);
    const typeRank = (t) => (t === "Trailer" ? 0 : t === "Teaser" ? 1 : 2);
    yt.sort((a, b) => {
        const td = typeRank(a.type) - typeRank(b.type);
        if (td !== 0) return td;
        const od = (b.official ? 1 : 0) - (a.official ? 1 : 0);
        if (od !== 0) return od;
        return langRank(a.iso_639_1) - langRank(b.iso_639_1);
    });
    return "https://www.youtube.com/watch?v=" + yt[0].key;
}

function mapDetailToFilm(detail, type, fallbackOverview, fallbackTitle, images, videos) {
    const rawJudul = extractTitle(detail, type);
    const judul = (fallbackTitle && needsEnglishTitle(rawJudul, detail.original_language))
        ? fallbackTitle
        : rawJudul;
    const dateStr = type === "tv" ? (detail.first_air_date || "") : (detail.release_date || "");
    const tahun = dateStr && /^\d{4}/.test(dateStr) ? dateStr.slice(0, 4) : "";
    const genres = Array.isArray(detail.genres) ? detail.genres.map((g) => g.name).filter(Boolean) : [];
    const origin = Array.isArray(detail.origin_country) ? detail.origin_country : [];
    const prod = Array.isArray(detail.production_countries) ? detail.production_countries.map((c) => c.iso_3166_1) : [];
    const isIndo = origin.includes("ID") || prod.includes("ID");
    const deskripsi = String(detail.overview || fallbackOverview || "").trim();
    const rawPosters = images && Array.isArray(images.posters)
        ? images.posters.slice()
        : (detail.images && Array.isArray(detail.images.posters) ? detail.images.posters.slice() : []);
    const origLang = detail.original_language || "";
    const langPriority = ["id", "en"];
    if (origLang && !langPriority.includes(origLang)) langPriority.push(origLang);
    langPriority.push(null);
    rawPosters.sort((a, b) => {
        const la = a && a.iso_639_1 ? a.iso_639_1 : null;
        const lb = b && b.iso_639_1 ? b.iso_639_1 : null;
        const pa = langPriority.indexOf(la);
        const pb = langPriority.indexOf(lb);
        const ra = pa === -1 ? 99 : pa;
        const rb = pb === -1 ? 99 : pb;
        if (ra !== rb) return ra - rb;
        return (b.vote_average || 0) - (a.vote_average || 0);
    });

    const seenPaths = new Set();
    const posters = [];
    for (const p of rawPosters) {
        if (!p || !p.file_path || seenPaths.has(p.file_path)) continue;
        seenPaths.add(p.file_path);
        posters.push({
            thumb: TMDB_THUMB_BASE + p.file_path,
            url: TMDB_ORIG_BASE + p.file_path,
            lang: p.iso_639_1 || ""
        });
        if (posters.length >= 24) break;
    }
    if (!posters.length && detail.poster_path) {
        posters.push({
            thumb: TMDB_THUMB_BASE + detail.poster_path,
            url: TMDB_ORIG_BASE + detail.poster_path,
            lang: detail.original_language || ""
        });
    }
    const poster = posters.length ? posters[0].url : (detail.poster_path ? TMDB_ORIG_BASE + detail.poster_path : "");

    return {
        id: detail.id,
        type,
        judul,
        genre: genres.join(", "),
        tahun,
        negara: isIndo ? "Indonesia" : "Luar Negeri",
        poster,
        posters,
        trailer: pickTrailerUrl(videos),
        deskripsi,
        seri: type === "tv" ? judul : ""
    };
}

async function fetchDetailWithFallback(type, id, auth) {
    const [detail, images, videos] = await Promise.all([
        tmdbFetch("/" + type + "/" + id, { language: "id-ID" }, auth),
        tmdbFetch("/" + type + "/" + id + "/images", {}, auth).catch(() => null),
        tmdbFetch("/" + type + "/" + id + "/videos", {}, auth).catch(() => null)
    ]);
    let fallbackOverview = "";
    let fallbackTitle = "";
    const idTitle = extractTitle(detail, type);
    if (!detail.overview || needsEnglishTitle(idTitle, detail.original_language)) {
        try {
            const en = await tmdbFetch("/" + type + "/" + id, { language: "en-US" }, auth);
            fallbackOverview = en.overview || "";
            fallbackTitle = extractTitle(en, type);
        } catch (e) { }
    }
    return mapDetailToFilm(detail, type, fallbackOverview, fallbackTitle, images, videos);
}

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ ok: false, error: "Metode tidak diizinkan." });
    }

    try {
        const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
        const adminPin = process.env.ADMIN_PASSWORD || process.env.ADMIN_PIN;
        if (!adminPin || String(body.pin || "").trim() !== String(adminPin).trim()) {
            return res.status(401).json({ ok: false, error: "Sesi admin tidak valid." });
        }

        const readToken = (process.env.TMDB_READ_TOKEN || process.env.TMDB_ACCESS_TOKEN || "").trim();
        const apiKey = (process.env.TMDB_API_KEY || "").trim();
        if (!readToken && !apiKey) {
            return res.status(500).json({
                ok: false,
                error: "TMDB_READ_TOKEN atau TMDB_API_KEY belum diatur di Environment Variables Vercel."
            });
        }
        const auth = { readToken, apiKey };

        if (body.id && (body.type === "movie" || body.type === "tv")) {
            const item = await fetchDetailWithFallback(body.type, String(body.id).trim(), auth);
            return res.status(200).json({ ok: true, item });
        }

        const query = String(body.query || "").trim();
        if (!query) {
            return res.status(400).json({ ok: false, error: "Masukkan judul atau URL TMDB." });
        }

        const parsed = parseTmdbUrlOrId(query);
        if (parsed) {
            const item = await fetchDetailWithFallback(parsed.type, parsed.id, auth);
            return res.status(200).json({ ok: true, item });
        }

        const data = await tmdbFetch("/search/multi", {
            query,
            language: "id-ID",
            include_adult: "false"
        }, auth);

        const rawItems = (data.results || [])
            .filter((r) => r.media_type === "movie" || r.media_type === "tv")
            .slice(0, 8);

        const needEn = rawItems.some((r) => needsEnglishTitle(extractTitle(r, r.media_type), r.original_language));
        const enTitles = new Map();
        if (needEn) {
            try {
                const enData = await tmdbFetch("/search/multi", {
                    query,
                    language: "en-US",
                    include_adult: "false"
                }, auth);
                (enData.results || []).forEach((r) => {
                    if (r.media_type === "movie" || r.media_type === "tv") {
                        enTitles.set(r.media_type + ":" + r.id, extractTitle(r, r.media_type));
                    }
                });
            } catch (e) { }
        }

        const results = rawItems.map((r) => {
            const type = r.media_type;
            const idJudul = extractTitle(r, type);
            const enJudul = enTitles.get(type + ":" + r.id);
            const judul = (enJudul && needsEnglishTitle(idJudul, r.original_language)) ? enJudul : idJudul;
            const dateStr = type === "tv" ? (r.first_air_date || "") : (r.release_date || "");
            return {
                id: r.id,
                type,
                judul,
                tahun: dateStr && /^\d{4}/.test(dateStr) ? dateStr.slice(0, 4) : "",
                poster: r.poster_path ? TMDB_THUMB_BASE + r.poster_path : "",
                deskripsi: String(r.overview || "").trim()
            };
        });

        return res.status(200).json({ ok: true, results });
    } catch (err) {
        return res.status(500).json({ ok: false, error: err.message || "Gagal mengambil data dari TMDB." });
    }
}
