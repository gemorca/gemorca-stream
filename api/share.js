const DEFAULT_SHEET_ID = "11VogAqU5M_KMquCA3gpnIyHAt--_icOGRaWmKm-dUK4";

function parseCsv(text) {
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

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function youtubeId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    try {
        const u = new URL(s);
        const host = u.hostname.replace(/^www\./, "").toLowerCase();
        if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || "";
        if (
            host === "youtube.com" ||
            host === "youtube-nocookie.com" ||
            host === "m.youtube.com"
        ) {
            if (u.searchParams.get("v")) return u.searchParams.get("v");
            const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
            if (m) return m[2];
        }
    } catch (e) { }
    return "";
}

function optimizeOgImage(url) {
    const s = String(url || "").trim();
    if (!s) return "";
    if (s.includes("image.tmdb.org/t/p/original/")) {
        return s.replace("/t/p/original/", "/t/p/w780/");
    }
    return s;
}

export default async function handler(req, res) {
    const rawId = Array.isArray(req.query && req.query.id)
        ? req.query.id[0]
        : req.query && req.query.id;
    const idNum = Number(rawId);
    const proto = (req.headers["x-forwarded-proto"] || "https")
        .split(",")[0]
        .trim();
    const host = (req.headers["x-forwarded-host"] || req.headers.host || "")
        .split(",")[0]
        .trim();
    const origin = host ? `${proto}://${host}` : "";

    let title = "Gemorca Stream";
    let description = "Nonton film dan series pilihan di Gemorca Stream.";
    let image = origin ? `${origin}/assets/img/icon-512.png` : "";
    let targetPath = "/";

    if (Number.isFinite(idNum) && idNum >= 1) {
        try {
            const sheetId = (process.env.SPREADSHEET_ID || DEFAULT_SHEET_ID).trim();
            const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
            const resp = await fetch(csvUrl);
            if (resp.ok) {
                const csvText = await resp.text();
                const rows = parseCsv(csvText);
                if (rows.length >= 2) {
                    const head = rows[0].map((h) =>
                        String(h || "")
                            .trim()
                            .toLowerCase(),
                    );
                    const col = (names) => head.findIndex((h) => names.includes(h));
                    const idx = {
                        judul: col(["judul", "title"]),
                        tahun: col(["tahun", "year"]),
                        poster: col(["poster", "posterurl"]),
                        video: col(["video", "link", "url", "videourl", "videoembedurl"]),
                        deskripsi: col(["deskripsi", "sinopsis"]),
                        status: col(["status"]),
                    };
                    const row = rows[idNum];
                    if (row) {
                        const val = (k) =>
                            idx[k] >= 0 ? String(row[idx[k]] || "").trim() : "";
                        const judul = val("judul");
                        const tahun = val("tahun");
                        const poster = val("poster");
                        const video = val("video");
                        const deskripsi = val("deskripsi");
                        const segera = val("status").toLowerCase() === "segera";

                        if (judul) {
                            title =
                                judul + (tahun ? ` (${tahun})` : "") + " — Gemorca Stream";
                        }
                        if (deskripsi) {
                            description =
                                deskripsi.length > 200
                                    ? deskripsi.slice(0, 197) + "..."
                                    : deskripsi;
                        } else if (judul) {
                            description = `Tonton "${judul}" di Gemorca Stream.`;
                        }
                        const yt = youtubeId(video);
                        const resolvedPoster =
                            poster ||
                            (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : "");
                        if (resolvedPoster) {
                            image = optimizeOgImage(resolvedPoster);
                        }
                        if (!segera && video) {
                            targetPath = `/#film-${encodeURIComponent(String(idNum))}`;
                        }
                    }
                }
            }
        } catch (e) { }
    }

    const shareUrl = origin
        ? `${origin}/film/${encodeURIComponent(String(rawId || ""))}`
        : "";
    const targetUrl = origin ? `${origin}${targetPath}` : targetPath;

    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:site_name" content="Gemorca Stream">
  <meta property="og:type" content="video.movie">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  ${image ? `<meta property="og:image" content="${escapeHtml(image)}">` : ""}
  ${shareUrl ? `<meta property="og:url" content="${escapeHtml(shareUrl)}">` : ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  ${image ? `<meta name="twitter:image" content="${escapeHtml(image)}">` : ""}
  <meta http-equiv="refresh" content="0;url=${escapeHtml(targetUrl)}">
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</head>
<body style="background:#0f1013;color:#fff;font-family:sans-serif;padding:24px;">
  <p>Membuka <a href="${escapeHtml(targetUrl)}" style="color:#e50914;">${escapeHtml(title)}</a>...</p>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).send(html);
}
