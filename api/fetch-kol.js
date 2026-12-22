/* =========================================================================
   Sekata Creative — Live KOL Data Serverless Endpoint (Vercel Function)
   Reads APIFY_TOKEN from server Environment Variables (never exposed to browser).
   POST /api/fetch-kol  { handle: "@username", platform: "tiktok"|"ig_reels"|"ig_feed", limit: 4|8|15|"all" }
   ========================================================================= */

const DEFAULT_ACTORS = {
  tiktok: 'clockworks/tiktok-scraper',
  instagram: 'apify/instagram-scraper',
};

// Lightweight in-memory cache (15 minutes) to conserve Apify credits
const CACHE_TTL_MS = 15 * 60 * 1000;
const cache = new Map();

function cleanLine(s) {
  return String(s || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function isYoungerThan48h(isoOrUnix) {
  if (!isoOrUnix) return false;
  let ms = NaN;
  if (typeof isoOrUnix === 'number') {
    ms = isoOrUnix < 1e12 ? isoOrUnix * 1000 : isoOrUnix;
  } else {
    ms = Date.parse(String(isoOrUnix));
  }
  if (!Number.isFinite(ms)) return false;
  return (Date.now() - ms) / 3600000 < 48;
}

function extractComments(items) {
  return (items || [])
    .map((c) => {
      const user = String(
        c.ownerUsername || c.uniqueId || (c.user && c.user.username) || c.author || 'user',
      )
        .replace(/^@/, '')
        .replace(/:/g, '');
      const text = cleanLine(c.text || c.comment || '');
      return text ? `${user}: ${text}` : '';
    })
    .filter(Boolean);
}

function parseHandleAndPlatform(rawHandle, rawPlatform) {
  const input = String(rawHandle || '').trim();
  const ttMatch = input.match(/tiktok\.com\/@([A-Za-z0-9._-]+)/i);
  if (ttMatch) return { platform: 'tiktok', username: ttMatch[1] };

  const igMatch = input.match(/instagram\.com\/(?!reel|reels|p|tv|explore|stories)([A-Za-z0-9._]+)/i);
  if (igMatch) return { platform: 'ig_reels', username: igMatch[1] };

  const username = input.replace(/^@+/, '').trim();
  if (!/^[A-Za-z0-9._-]{2,50}$/.test(username)) {
    return null;
  }
  const allowed = new Set(['tiktok', 'ig_reels', 'ig_feed']);
  const platform = allowed.has(rawPlatform) ? rawPlatform : 'tiktok';
  return { platform, username };
}

function translateApifyError(status, bodyText) {
  let msg = bodyText || '';
  try {
    const parsed = JSON.parse(bodyText);
    if (parsed?.error?.message) msg = parsed.error.message;
  } catch {
    // keep raw text
  }
  if (status === 401 || /token.*invalid|unauthorized|user was not found/i.test(msg)) {
    return 'APIFY_TOKEN tidak valid atau sudah kedaluwarsa.';
  }
  if (status === 402 || /monthly usage|hard limit|credit|insufficient/i.test(msg)) {
    return 'Kuota kredit Apify bulanan sudah habis. Cek console.apify.com.';
  }
  if (status === 404) {
    return 'Actor Apify tidak ditemukan. Periksa pengaturan ID Actor.';
  }
  if (status === 408 || /timeout|timed out/i.test(msg)) {
    return 'Waktu tarik data Apify habis. Coba kurangi Sampel Video ke 4 atau 8 video.';
  }
  return msg ? `Gagal memanggil Apify (${status}): ${msg}` : `Gagal memanggil Apify (HTTP ${status}).`;
}

async function runApifySync(actorId, inputPayload, token, timeoutSec = 95) {
  const slug = String(actorId || '').trim().replace(/\//g, '~');
  const endpoint = `https://api.apify.com/v2/acts/${encodeURIComponent(slug)}/run-sync-get-dataset-items?timeout=${timeoutSec}&clean=true`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(inputPayload),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(translateApifyError(res.status, text));
  const data = JSON.parse(text);
  return Array.isArray(data) ? data : [];
}

function normalizeTikTok(items) {
  const posts = [];
  let handle = '';
  let followers = 0;
  const commentLines = [];

  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    if (it.error && !it.playCount && !it.diggCount) continue;

    const author = it.authorMeta || {};
    if (!handle && author.uniqueId) handle = '@' + author.uniqueId;
    if (!followers && Number(author.fans) > 0) followers = Number(author.fans);
    if (!followers && Number(author.followerCount) > 0) followers = Number(author.followerCount);

    const views = Number(it.playCount ?? it.stats?.playCount ?? 0) || 0;
    const likes = Number(it.diggCount ?? it.stats?.diggCount ?? 0) || 0;
    const comments = Number(it.commentCount ?? it.stats?.commentCount ?? 0) || 0;
    const shares = Number(it.shareCount ?? it.stats?.shareCount ?? 0) || 0;
    const saves = Number(it.collectCount ?? it.stats?.collectCount ?? 0) || 0;
    const ts = it.createTimeISO || it.createTime || null;
    const labelRaw = cleanLine(it.text || it.desc || '');
    const label = labelRaw ? labelRaw.slice(0, 80) : `TikTok ${it.id || posts.length + 1}`;
    if (Array.isArray(it.comments)) commentLines.push(...extractComments(it.comments));

    posts.push({
      label,
      type: it.isAd || it.isSponsored || it.sponsored ? 'branded' : 'organic',
      isPinned: Boolean(it.isPinned || it.isTop),
      isTooNew: isYoungerThan48h(ts),
      isBoosted: false,
      views,
      likes,
      comments,
      shares,
      saves,
      url: it.webVideoUrl || '',
    });
  }

  return {
    platform: 'tiktok',
    handle,
    followers,
    posts,
    commentsText: commentLines.slice(0, 60).join('\n'),
  };
}

function normalizeInstagram(items, profileDetail, targetPlatform) {
  const posts = [];
  let handle = profileDetail?.username ? '@' + profileDetail.username : '';
  let followers = Number(profileDetail?.followersCount ?? profileDetail?.followers ?? 0) || 0;
  const commentLines = [];

  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    if (it.error && !it.playCount && !it.likesCount) continue;

    if (!handle && it.ownerUsername) handle = '@' + it.ownerUsername;
    if (!followers && Number(it.ownerFollowersCount) > 0) followers = Number(it.ownerFollowersCount);

    const views = Number(it.videoPlayCount ?? it.playCount ?? it.videoViewCount ?? it.viewsCount ?? 0) || 0;
    const likes = Math.max(0, Number(it.likesCount ?? it.likeCount ?? 0) || 0);
    const comments = Number(it.commentsCount ?? it.commentCount ?? 0) || 0;
    const ts = it.timestamp || it.takenAt || null;
    const labelRaw = cleanLine(it.caption || '');
    const label = labelRaw ? labelRaw.slice(0, 80) : `IG ${it.shortCode || it.id || posts.length + 1}`;
    if (Array.isArray(it.latestComments)) commentLines.push(...extractComments(it.latestComments));

    posts.push({
      label,
      type: it.isSponsored || it.isPaidPartnership || it.paidPartnership ? 'branded' : 'organic',
      isPinned: Boolean(it.isPinned || (Array.isArray(it.pinnedByUsers) && it.pinnedByUsers.length)),
      isTooNew: isYoungerThan48h(ts),
      isBoosted: false,
      views,
      likes,
      comments,
      shares: 0,
      saves: 0,
      url: it.url || '',
    });
  }

  return {
    platform: targetPlatform === 'ig_feed' ? 'ig_feed' : 'ig_reels',
    handle,
    followers,
    posts,
    commentsText: commentLines.slice(0, 60).join('\n'),
  };
}

export async function fetchKolWithApify(body, env = process.env) {
  const token = String(env.APIFY_TOKEN || '').trim();
  if (!token) {
    return {
      status: 501,
      payload: {
        error: 'APIFY_TOKEN belum diatur di server Environment Variables / .env.local.',
        code: 'TOKEN_MISSING',
      },
    };
  }

  const parsed = parseHandleAndPlatform(body?.handle, body?.platform);
  if (!parsed) {
    return {
      status: 400,
      payload: {
        error: 'Username atau link profil tidak valid untuk TikTok / Instagram.',
      },
    };
  }

  // Cap "all" safely at 30 recent videos to prevent timeouts & excessive credit drain
  const rawLimit = body?.limit;
  const limit =
    rawLimit === 'all' || !rawLimit
      ? 30
      : Math.min(30, Math.max(1, Number(rawLimit) || 8));

  const cacheKey = `${parsed.platform}:${parsed.username.toLowerCase()}:${limit}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { status: 200, payload: { ...cached.data, cached: true } };
  }

  const tiktokActor = String(env.APIFY_TIKTOK_ACTOR || DEFAULT_ACTORS.tiktok).trim();
  const instagramActor = String(env.APIFY_INSTAGRAM_ACTOR || DEFAULT_ACTORS.instagram).trim();

  let result;
  if (parsed.platform === 'tiktok') {
    const items = await runApifySync(
      tiktokActor,
      {
        profiles: [parsed.username],
        resultsPerPage: limit,
        shouldDownloadVideos: false,
        shouldDownloadCovers: false,
        proxyCountryCode: 'None',
      },
      token,
    );
    result = normalizeTikTok(items);
  } else {
    const profileUrl = `https://www.instagram.com/${parsed.username}/`;
    const reelsUrl =
      parsed.platform === 'ig_feed'
        ? profileUrl
        : `https://www.instagram.com/${parsed.username}/reels/`;

    const [mediaItems, profItems] = await Promise.all([
      runApifySync(
        instagramActor,
        {
          directUrls: [reelsUrl],
          resultsType: parsed.platform === 'ig_feed' ? 'posts' : 'reels',
          resultsLimit: limit,
        },
        token,
      ),
      runApifySync(
        instagramActor,
        {
          directUrls: [profileUrl],
          resultsType: 'details',
          resultsLimit: 1,
        },
        token,
        55,
      ).catch(() => []),
    ]);
    result = normalizeInstagram(mediaItems, profItems?.[0] || null, parsed.platform);
  }

  if (!result.posts.length) {
    return {
      status: 404,
      payload: {
        error: `Tidak ditemukan video publik untuk @${parsed.username}. Pastikan akun bersifat publik.`,
      },
    };
  }

  if (!result.handle) {
    result.handle = `@${parsed.username}`;
  }

  cache.set(cacheKey, { ts: Date.now(), data: result });
  return { status: 200, payload: result };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { status, payload } = await fetchKolWithApify(body, process.env);
    res.setHeader('Cache-Control', 'no-store');
    res.status(status).json(payload);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Gagal mengambil data live dari Apify.',
    });
  }
}
