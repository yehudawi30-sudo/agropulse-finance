// ============================================================
// שרת סטטי לאתר השיווקי.
//
// למה בכלל שרת, ולא pm2 serve כמו קודם: pm2 serve מגיש את הקבצים
// בלי דחיסה ובלי Cache-Control בכלל - 24KB של HTML גולמי בכל כניסה,
// ובלי כותרת cache גם Cloudflare לא ישמור את הדף בקצה.
// הקובץ הזה בלי שום תלות (אין npm install, אין build): הוא קורא את
// התיקייה פעם אחת לזיכרון, דוחס מראש ב-brotli וב-gzip, ומגיש מהזיכרון.
// ============================================================
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const ROOT = __dirname;
const PORT = process.env.PORT || 8080;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

// מה שווה לדחוס. תמונות ו-woff2 כבר דחוסים - דחיסה שנייה רק שורפת CPU.
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt', '.xml']);

// HTML משתנה מדי פרסום, ולכן max-age קצר בדפדפן אבל s-maxage ארוך בקצה:
// Cloudflare מחזיק עותק ומגיש אותו מיד, ו-stale-while-revalidate מונע
// המתנה לרענון. הנכסים (לוגו, פונט) מקבלים שנה + immutable - השם שלהם
// קבוע, וכשמחליפים קובץ מחליפים גם את השם.
const CC_HTML = 'public, max-age=60, s-maxage=86400, stale-while-revalidate=604800';
const CC_ASSET = 'public, max-age=31536000, immutable';

const files = new Map();

function loadDir(dir, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    const url = prefix + '/' + entry.name;
    if (entry.isDirectory()) { loadDir(full, url); continue; }
    const ext = path.extname(entry.name).toLowerCase();
    if (!TYPES[ext]) continue;                         // README.md וכד' לא מוגשים
    const raw = fs.readFileSync(full);
    const rec = {
      raw,
      type: TYPES[ext],
      cc: ext === '.html' ? CC_HTML : CC_ASSET,
      etag: '"' + crypto.createHash('sha1').update(raw).digest('base64').slice(0, 20) + '"',
    };
    if (COMPRESSIBLE.has(ext) && raw.length > 512) {
      rec.br = zlib.brotliCompressSync(raw, {
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length },
      });
      rec.gz = zlib.gzipSync(raw, { level: 9 });
    }
    files.set(url, rec);
  }
}
// ההאזנה לפני קריאת הקבצים: Azure בודק שהפורט נפתח, ובדיקה שנכשלת
// מסתיימת ב"failed to start within the allotted time" גם כשהאפליקציה תקינה.
// הטעינה עצמה סינכרונית (~100ms), כך שאף בקשה לא תיפול על מפה ריקה.

function pick(req, rec) {
  const ae = String(req.headers['accept-encoding'] || '');
  if (rec.br && /\bbr\b/.test(ae)) return ['br', rec.br];
  if (rec.gz && /\bgzip\b/.test(ae)) return ['gzip', rec.gz];
  return [null, rec.raw];
}

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  if (!path.extname(p)) {
    // /demos -> /demos.html, כדי שקישור בלי סיומת לא ייפול
    if (files.has(p + '.html')) p += '.html';
  }

  let rec = files.get(p);
  if (!rec) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end('<!doctype html><meta charset="utf-8"><title>404</title>' +
      '<body style="font-family:system-ui;text-align:center;padding:80px">' +
      '<h1>הדף לא נמצא</h1><p><a href="/">חזרה לאתר</a></p>');
  }

  const headers = {
    'Content-Type': rec.type,
    'Cache-Control': rec.cc,
    'ETag': rec.etag,
    'Vary': 'Accept-Encoding',
    'X-Content-Type-Options': 'nosniff',
  };

  if (req.headers['if-none-match'] === rec.etag) {
    res.writeHead(304, headers);
    return res.end();
  }

  const [enc, body] = pick(req, rec);
  if (enc) headers['Content-Encoding'] = enc;
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  res.end(body);
});

server.listen(PORT, () => {
  loadDir(ROOT, '');
  console.log(`agropulse site on :${PORT} (${files.size} files in memory)`);
});
