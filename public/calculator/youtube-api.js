/* =========================================================================
   Sekata Creative KOL Calculator — YouTube Data API v3 Client
   Uses official public YouTube Data API v3 (user-supplied API key stored
   only in localStorage). Pure browser Fetch API, zero external packages.
   ========================================================================= */

(function (global) {
  'use strict';

  const API_BASE = 'https://www.googleapis.com/youtube/v3';

  /**
   * Parse ISO 8601 duration (e.g., "PT1M5S", "PT48S", "PT1H2M3S") into seconds.
   */
  function parseIsoDuration(iso) {
    if (!iso || typeof iso !== 'string') return 0;
    const m = iso.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i);
    if (!m) return 0;
    const days = Number(m[1] || 0);
    const hours = Number(m[2] || 0);
    const mins = Number(m[3] || 0);
    const secs = Number(m[4] || 0);
    return days * 86400 + hours * 3600 + mins * 60 + secs;
  }

  /**
   * Parse a YouTube URL, handle, or bare ID into a structured target descriptor.
   */
  function parseYouTubeUrl(raw) {
    const input = String(raw || '').trim();
    if (!input) return { kind: 'unknown', value: '' };

    // Bare @handle
    if (/^@[a-zA-Z0-9._-]{2,40}$/.test(input)) {
      return { kind: 'channel', subtype: 'handle', value: input };
    }
    // Bare channel ID (UC...)
    if (/^UC[a-zA-Z0-9_-]{22}$/.test(input)) {
      return { kind: 'channel', subtype: 'id', value: input };
    }
    // Bare 11-character video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
      return { kind: 'video', id: input, isShortsHint: false };
    }

    let url;
    try {
      const normalized = /^https?:\/\//i.test(input) ? input : 'https://' + input;
      url = new URL(normalized);
    } catch (e) {
      return { kind: 'unknown', value: input };
    }

    const host = url.hostname.toLowerCase().replace(/^www\.|^m\./, '');
    const path = url.pathname.replace(/\/+$/, '');

    // youtu.be/VIDEO_ID
    if (host === 'youtu.be') {
      const id = path.slice(1).split('/')[0];
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return { kind: 'video', id, isShortsHint: false };
      }
      return { kind: 'unknown', value: input };
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'studio.youtube.com') {
      // /shorts/VIDEO_ID
      const shortsMatch = path.match(/^\/shorts\/([a-zA-Z0-9_-]{11})/);
      if (shortsMatch) {
        return { kind: 'video', id: shortsMatch[1], isShortsHint: true };
      }
      // /watch?v=VIDEO_ID
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return { kind: 'video', id: vParam, isShortsHint: false };
      }
      // /embed/VIDEO_ID or /live/VIDEO_ID
      const embedMatch = path.match(/^\/(?:embed|live|v)\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) {
        return { kind: 'video', id: embedMatch[1], isShortsHint: false };
      }
      // /@handle (with optional /shorts, /videos, etc.)
      const handleMatch = path.match(/^\/(@[^/]+)/);
      if (handleMatch) {
        return { kind: 'channel', subtype: 'handle', value: decodeURIComponent(handleMatch[1]) };
      }
      // /channel/UC...
      const chanIdMatch = path.match(/^\/channel\/(UC[a-zA-Z0-9_-]{22})/);
      if (chanIdMatch) {
        return { kind: 'channel', subtype: 'id', value: chanIdMatch[1] };
      }
      // /c/CustomName or /user/Username
      const customMatch = path.match(/^\/(?:c|user)\/([^/]+)/);
      if (customMatch) {
        return { kind: 'channel', subtype: 'query', value: decodeURIComponent(customMatch[1]) };
      }
      // /CustomName fallback
      if (path.length > 1 && !path.startsWith('/playlist') && !path.startsWith('/results')) {
        const seg = path.slice(1).split('/')[0];
        if (seg) return { kind: 'channel', subtype: 'query', value: decodeURIComponent(seg) };
      }
    }

    return { kind: 'unknown', value: input };
  }

  /* -------------------- HTTP Helper -------------------- */

  function translateApiError(status, payload) {
    const err = payload && payload.error;
    const reason = err && err.errors && err.errors[0] && err.errors[0].reason;
    const msg = (err && err.message) || '';

    if (reason === 'keyInvalid' || /API key not valid/i.test(msg)) {
      return 'API Key YouTube tidak valid. Periksa kembali key dari Google Cloud Console.';
    }
    if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') {
      return 'Kuota harian YouTube Data API v3 telah habis. Coba lagi besok atau gunakan project lain.';
    }
    if (reason === 'accessNotConfigured' || /has not been used in project|is disabled/i.test(msg)) {
      return 'YouTube Data API v3 belum diaktifkan di project Google Cloud kamu.';
    }
    if (reason === 'commentsDisabled') {
      return 'Komentar pada video ini dinonaktifkan.';
    }
    if (reason === 'ipRefererBlocked' || reason === 'forbidden') {
      return 'Akses ditolak oleh pembatasan API Key (HTTP referrer/IP). Jika membuka dari file:// lokal, jangan batasi HTTP referrer.';
    }
    if (status === 403) {
      return msg ? `Akses API ditolak (403): ${msg}` : 'Akses API ditolak (403). Periksa API Key dan izin YouTube Data API v3.';
    }
    if (status === 404) {
      return 'Video atau channel YouTube tidak ditemukan.';
    }
    return msg ? `Gagal mengambil data YouTube: ${msg}` : `Gagal menghubungi YouTube API (HTTP ${status}).`;
  }

  async function ytGet(endpoint, params, apiKey) {
    const cleanKey = String(apiKey || '').trim();
    if (!cleanKey) {
      throw new Error('API Key YouTube belum diisi. Klik "Atur API Key" untuk memasukkan API Key gratis dari Google Cloud Console.');
    }
    const qs = new URLSearchParams({ ...params, key: cleanKey });
    const url = `${API_BASE}/${endpoint}?${qs.toString()}`;
    let res;
    try {
      res = await fetch(url);
    } catch (e) {
      throw new Error('Tidak dapat terhubung ke server Google/YouTube API. Periksa koneksi internet kamu.');
    }
    let data = {};
    try {
      data = await res.json();
    } catch (e) { /* ignore */ }
    if (!res.ok) {
      const error = new Error(translateApiError(res.status, data));
      error.status = res.status;
      error.reason = data && data.error && data.error.errors && data.error.errors[0] && data.error.errors[0].reason;
      throw error;
    }
    return data;
  }

  /* -------------------- Comments Helper -------------------- */

  function sanitizeCommentText(text) {
    return String(text || '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function fetchVideoComments(videoId, apiKey, maxResults = 35) {
    try {
      const data = await ytGet('commentThreads', {
        part: 'snippet',
        videoId,
        maxResults: String(Math.min(100, Math.max(1, maxResults))),
        order: 'relevance',
        textFormat: 'plainText'
      }, apiKey);

      const items = data.items || [];
      const lines = items.map((item) => {
        const top = item.snippet && item.snippet.topLevelComment && item.snippet.topLevelComment.snippet;
        if (!top) return '';
        const author = String(top.authorDisplayName || 'user').replace(/^@/, '').replace(/:/g, '');
        const text = sanitizeCommentText(top.textDisplay || top.textOriginal || '');
        return text ? `${author}: ${text}` : '';
      }).filter(Boolean);

      return { lines, disabled: false };
    } catch (e) {
      if (e.reason === 'commentsDisabled' || /commentsDisabled|disabled comments/i.test(e.message)) {
        return { lines: [], disabled: true };
      }
      // Don't abort whole video/channel fetch if just comment endpoint fails
      return { lines: [], disabled: false, error: e.message };
    }
  }

  /* -------------------- Single Video / Shorts Fetch -------------------- */

  async function fetchVideoDetails(videoIdOrUrl, apiKey, options = {}) {
    const parsed = parseYouTubeUrl(videoIdOrUrl);
    if (parsed.kind !== 'video' || !parsed.id) {
      throw new Error('Link video / YouTube Shorts tidak dikenali. Contoh: https://www.youtube.com/shorts/XXXX atau https://youtu.be/XXXX');
    }

    const vidData = await ytGet('videos', {
      part: 'snippet,statistics,contentDetails',
      id: parsed.id
    }, apiKey);

    const item = vidData.items && vidData.items[0];
    if (!item) {
      throw new Error('Video tidak ditemukan (mungkin privat atau telah dihapus).');
    }

    const snippet = item.snippet || {};
    const stats = item.statistics || {};
    const durationSec = parseIsoDuration(item.contentDetails && item.contentDetails.duration);
    const isShort = Boolean(parsed.isShortsHint || (durationSec > 0 && durationSec <= 180));
    const publishedAt = snippet.publishedAt || '';
    const ageHours = publishedAt ? (Date.now() - Date.parse(publishedAt)) / 3600000 : null;

    // Fetch channel subscriber count for views-to-followers ratio
    let subscribers = 0;
    let channelHandle = snippet.channelTitle || '';
    if (snippet.channelId) {
      try {
        const chData = await ytGet('channels', {
          part: 'snippet,statistics',
          id: snippet.channelId
        }, apiKey);
        const ch = chData.items && chData.items[0];
        if (ch) {
          subscribers = Number(ch.statistics && ch.statistics.subscriberCount) || 0;
          channelHandle = (ch.snippet && (ch.snippet.customUrl || ch.snippet.title)) || channelHandle;
        }
      } catch (e) { /* optional enrichment */ }
    }

    const commentMax = options.maxComments || 40;
    const commentsRes = options.includeComments === false
      ? { lines: [], disabled: false }
      : await fetchVideoComments(parsed.id, apiKey, commentMax);

    return {
      videoId: parsed.id,
      title: snippet.title || `YouTube ${isShort ? 'Shorts' : 'Video'}`,
      channelId: snippet.channelId || '',
      channelHandle,
      subscribers,
      publishedAt,
      ageHours,
      isTooNew: ageHours !== null && ageHours < 48,
      durationSec,
      isShort,
      platform: isShort ? 'yt_shorts' : 'yt_long',
      views: Number(stats.viewCount) || 0,
      likes: Number(stats.likeCount) || 0,
      comments: Number(stats.commentCount) || 0,
      shares: 0,
      saves: 0,
      commentsDisabled: commentsRes.disabled,
      commentsText: commentsRes.lines.join('\n'),
      commentsFetchedCount: commentsRes.lines.length
    };
  }

  /* -------------------- Channel Fetch (Batch Posts + Comments) -------------------- */

  async function resolveChannelItem(parsed, apiKey) {
    if (parsed.subtype === 'id') {
      const d = await ytGet('channels', {
        part: 'snippet,statistics,contentDetails',
        id: parsed.value
      }, apiKey);
      return d.items && d.items[0];
    }

    if (parsed.subtype === 'handle') {
      const handle = parsed.value.startsWith('@') ? parsed.value : '@' + parsed.value;
      const d = await ytGet('channels', {
        part: 'snippet,statistics,contentDetails',
        forHandle: handle
      }, apiKey);
      if (d.items && d.items[0]) return d.items[0];
    }

    // Fallback search for legacy /c/ or /user/ URLs
    const s = await ytGet('search', {
      part: 'snippet',
      type: 'channel',
      maxResults: '1',
      q: parsed.value
    }, apiKey);
    const hit = s.items && s.items[0];
    const cid = hit && hit.snippet && hit.snippet.channelId;
    if (!cid) return null;

    const d = await ytGet('channels', {
      part: 'snippet,statistics,contentDetails',
      id: cid
    }, apiKey);
    return d.items && d.items[0];
  }

  async function fetchChannelData(channelInput, apiKey, options = {}) {
    const parsed = parseYouTubeUrl(channelInput);
    if (parsed.kind === 'video') {
      // Allow pasting a video URL into the channel bar to inspect that video's channel automatically
      const vid = await ytGet('videos', { part: 'snippet', id: parsed.id }, apiKey);
      const cid = vid.items && vid.items[0] && vid.items[0].snippet && vid.items[0].snippet.channelId;
      if (!cid) throw new Error('Video tidak ditemukan.');
      return fetchChannelData(cid, apiKey, options);
    }
    if (parsed.kind !== 'channel') {
      throw new Error('Link channel YouTube tidak dikenali. Contoh: https://www.youtube.com/@namachannel atau @namachannel');
    }

    const ch = await resolveChannelItem(parsed, apiKey);
    if (!ch) {
      throw new Error('Channel YouTube tidak ditemukan. Periksa kembali @handle atau URL channel.');
    }

    const uploadsId = ch.contentDetails && ch.contentDetails.relatedPlaylists && ch.contentDetails.relatedPlaylists.uploads;
    if (!uploadsId) {
      throw new Error('Playlist video unggahan channel tidak dapat diakses.');
    }

    const targetCount = Math.min(20, Math.max(3, Number(options.limit) || 12));
    const filter = options.filter || 'all'; // 'all' | 'shorts' | 'long'

    // Fetch slightly more items when filtering by shorts/long
    const fetchPoolSize = filter === 'all' ? targetCount : Math.min(40, targetCount * 3);
    const pl = await ytGet('playlistItems', {
      part: 'contentDetails',
      playlistId: uploadsId,
      maxResults: String(fetchPoolSize)
    }, apiKey);

    const videoIds = (pl.items || [])
      .map((i) => i.contentDetails && i.contentDetails.videoId)
      .filter(Boolean);

    if (!videoIds.length) {
      throw new Error('Channel ini belum memiliki video publik.');
    }

    const vidData = await ytGet('videos', {
      part: 'snippet,statistics,contentDetails',
      id: videoIds.join(',')
    }, apiKey);

    const nowMs = Date.now();
    let posts = (vidData.items || []).map((item) => {
      const sn = item.snippet || {};
      const st = item.statistics || {};
      const durationSec = parseIsoDuration(item.contentDetails && item.contentDetails.duration);
      const isShort = durationSec > 0 && durationSec <= 180;
      const ageHours = sn.publishedAt ? (nowMs - Date.parse(sn.publishedAt)) / 3600000 : null;
      return {
        videoId: item.id,
        label: sn.title || item.id,
        type: 'organic',
        isPinned: false,
        isTooNew: ageHours !== null && ageHours < 48,
        isBoosted: false,
        views: Number(st.viewCount) || 0,
        likes: Number(st.likeCount) || 0,
        comments: Number(st.commentCount) || 0,
        shares: 0,
        saves: 0,
        durationSec,
        isShort,
        publishedAt: sn.publishedAt || ''
      };
    });

    if (filter === 'shorts') {
      posts = posts.filter((p) => p.isShort);
    } else if (filter === 'long') {
      posts = posts.filter((p) => !p.isShort);
    }

    posts = posts.slice(0, targetCount);

    if (!posts.length) {
      throw new Error(
        filter === 'shorts'
          ? 'Tidak ditemukan video Shorts (≤ 3 menit) di unggahan terbaru channel ini.'
          : 'Tidak ditemukan video panjang (> 3 menit) di unggahan terbaru channel ini.'
      );
    }

    // Fetch real comment samples from up to 3 most-recent videos that have comments
    const commentTargets = posts.filter((p) => p.comments > 0).slice(0, 3);
    const commentBuckets = await Promise.all(
      commentTargets.map((p) => fetchVideoComments(p.videoId, apiKey, 20))
    );
    const commentLines = commentBuckets.flatMap((b) => b.lines);

    const shortsCount = posts.filter((p) => p.isShort).length;
    const detectedPlatform = filter === 'shorts'
      ? 'yt_shorts'
      : filter === 'long'
        ? 'yt_long'
        : (shortsCount >= posts.length / 2 ? 'yt_shorts' : 'yt_long');

    const chStats = ch.statistics || {};
    const chSnip = ch.snippet || {};

    return {
      channelId: ch.id,
      title: chSnip.title || '',
      handle: chSnip.customUrl || chSnip.title || parsed.value,
      subscribers: Number(chStats.subscriberCount) || 0,
      hiddenSubscriberCount: Boolean(chStats.hiddenSubscriberCount),
      platform: detectedPlatform,
      posts,
      shortsCount,
      longCount: posts.length - shortsCount,
      commentsText: commentLines.join('\n'),
      commentsFetchedCount: commentLines.length
    };
  }

  global.YouTubeAPI = {
    parseIsoDuration,
    parseYouTubeUrl,
    fetchVideoDetails,
    fetchChannelData
  };
})(typeof window !== 'undefined' ? window : globalThis);
