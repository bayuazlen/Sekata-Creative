/* =========================================================================
   Sekata Creative KOL Calculator — Calculation & Fake Engagement Engine
   Pure, testable functions (zero DOM dependencies).
   ========================================================================= */

(function (global) {
  'use strict';

  const PLATFORM_BENCHMARKS = {
    tiktok: {
      label: 'TikTok',
      defaultTargetCpv: 50,
      erViewsGood: 6.0,
      erViewsGreat: 10.0,
      erFollowersGood: 4.0,
      erFollowersGreat: 7.0,
      expectedViewsToFollowers: { min: 0.15, healthy: 0.35, maxNormal: 5.0 },
      likeRate: { suspiciousLow: 0.015, healthyMin: 0.03, healthyMax: 0.16, suspiciousHigh: 0.25 },
      commentToLike: { suspiciousLow: 0.003, healthyMin: 0.008, healthyMax: 0.08, suspiciousHigh: 0.15 },
      saveShareRate: { suspiciousLow: 0.002, healthyMin: 0.008 }
    },
    ig_reels: {
      label: 'Instagram Reels',
      defaultTargetCpv: 65,
      erViewsGood: 4.0,
      erViewsGreat: 7.5,
      erFollowersGood: 2.5,
      erFollowersGreat: 5.0,
      expectedViewsToFollowers: { min: 0.12, healthy: 0.25, maxNormal: 4.0 },
      likeRate: { suspiciousLow: 0.012, healthyMin: 0.025, healthyMax: 0.14, suspiciousHigh: 0.22 },
      commentToLike: { suspiciousLow: 0.003, healthyMin: 0.008, healthyMax: 0.09, suspiciousHigh: 0.18 },
      saveShareRate: { suspiciousLow: 0.002, healthyMin: 0.007 }
    },
    ig_feed: {
      label: 'Instagram Feed',
      defaultTargetCpv: 100,
      erViewsGood: 3.0,
      erViewsGreat: 6.0,
      erFollowersGood: 2.0,
      erFollowersGreat: 4.5,
      expectedViewsToFollowers: { min: 0.10, healthy: 0.22, maxNormal: 2.0 },
      likeRate: { suspiciousLow: 0.015, healthyMin: 0.03, healthyMax: 0.15, suspiciousHigh: 0.24 },
      commentToLike: { suspiciousLow: 0.005, healthyMin: 0.01, healthyMax: 0.10, suspiciousHigh: 0.20 },
      saveShareRate: { suspiciousLow: 0.002, healthyMin: 0.006 }
    },
    yt_shorts: {
      label: 'YouTube Shorts',
      defaultTargetCpv: 45,
      erViewsGood: 3.5,
      erViewsGreat: 6.5,
      erFollowersGood: 1.5,
      erFollowersGreat: 3.5,
      expectedViewsToFollowers: { min: 0.10, healthy: 0.25, maxNormal: 6.0 },
      likeRate: { suspiciousLow: 0.012, healthyMin: 0.025, healthyMax: 0.12, suspiciousHigh: 0.20 },
      commentToLike: { suspiciousLow: 0.002, healthyMin: 0.005, healthyMax: 0.06, suspiciousHigh: 0.12 },
      saveShareRate: { suspiciousLow: 0.0, healthyMin: 0.002 }
    },
    yt_long: {
      label: 'YouTube Long-form',
      defaultTargetCpv: 180,
      erViewsGood: 4.0,
      erViewsGreat: 7.0,
      erFollowersGood: 2.5,
      erFollowersGreat: 5.5,
      expectedViewsToFollowers: { min: 0.08, healthy: 0.20, maxNormal: 2.5 },
      likeRate: { suspiciousLow: 0.015, healthyMin: 0.03, healthyMax: 0.12, suspiciousHigh: 0.20 },
      commentToLike: { suspiciousLow: 0.01, healthyMin: 0.02, healthyMax: 0.15, suspiciousHigh: 0.28 },
      saveShareRate: { suspiciousLow: 0.0, healthyMin: 0.003 }
    }
  };

  const MANUAL_CHECKS = [
    {
      id: 'generic_comments',
      label: 'Komentar didominasi pujian generik / hanya emoji',
      hint: 'Contoh: "keren kak", "mantap", "nice", "🔥🔥🔥" berulang tanpa bahas isi video.',
      penalty: 18
    },
    {
      id: 'bot_accounts',
      label: 'Banyak komentator/liker terlihat seperti akun bot',
      hint: 'Akun tanpa foto profil, username acak angka, rasio following ribuan tapi followers minim.',
      penalty: 20
    },
    {
      id: 'engagement_pod',
      label: 'Ada pola engagement pod / saling komen akun yang sama',
      hint: 'Kelompok akun tertentu selalu muncul & berkomentar template di setiap postingan.',
      penalty: 14
    },
    {
      id: 'sudden_spike',
      label: 'Ada lonjakan followers/views mendadak tanpa alasan viral',
      hint: 'Tidak ada konten viral/kolaborasi besar tapi grafik naik drastis lalu turun tajam.',
      penalty: 12
    },
    {
      id: 'audience_mismatch',
      label: 'Demografi / lokasi audiens tidak relevan dengan niche',
      hint: 'Misal konten bahasa Indonesia tapi banyak komentar/followers bahasa asing tak relevan.',
      penalty: 14
    },
    {
      id: 'no_insight_proof',
      label: 'Influencer menolak/menghindari kirim screenshot Insight resmi',
      hint: 'Tidak mau membagikan data Reach, Saves, Shares, dan Audience Demographics.',
      penalty: 10
    }
  ];

  const GENERIC_COMMENT_WORDS = new Set([
    'keren', 'mantap', 'mantul', 'bagus', 'nice', 'good', 'cool', 'wow', 'kece',
    'cantik', 'ganteng', 'gemes', 'lucu', 'seru', 'asik', 'asyik', 'rame',
    'top', 'oke', 'ok', 'sip', 'siap', 'gas', 'gass', 'semangat', 'sukses',
    'selalu', 'kak', 'ka', 'kaka', 'sis', 'bro', 'min', 'bang', 'bng', 'om', 'mbak', 'mas',
    'suka', 'love', 'lovely', 'amazing', 'awesome', 'great', 'fire', 'lit', 'slay', 'real',
    'valid', 'bener', 'betul', 'setuju', 'relate', 'same', 'first', 'pertamax', 'hadir',
    'absen', 'lanjut', 'part', 'next', 'follback', 'folback', 'fb', 'lb', 'lfl', 'fff',
    'cek', 'bio', 'dm', 'promo', 'order', 'mampir', 'dong', 'ya', 'yah', 'deh', 'sih', 'nih',
    'banget', 'bgt', 'bngt', 'parah', 'gila', 'anjir', 'jir', 'wkwk', 'wkwkwk', 'haha', 'hehe',
    'makasih', 'terimakasih', 'thanks', 'thank', 'you', 'info', 'harga', 'spill', 'link',
    'kerenbanget', 'mantapbanget', 'cantikbanget', 'bagusbanget', 'semangatkak', 'kerenkak'
  ]);

  const PRESETS = {
    healthy: {
      name: 'Sehat & Organik',
      profile: {
        handle: '@nadia.skincare',
        platform: 'tiktok',
        followers: 120000,
        rateCard: 4500000,
        targetCpv: 55,
        brandedDiscount: 80,
        useBrandedDiscount: false,
        actualCost: 4200000,
        actualViews: 89000
      },
      posts: [
        { label: 'Morning Routine Kulit Berminyak', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 68400, likes: 4520, comments: 215, shares: 390, saves: 940 },
        { label: 'Review Sunscreen Lokal SPF 50', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 84200, likes: 5890, comments: 304, shares: 610, saves: 1520 },
        { label: 'Serum Niacinamide 5% vs 10%', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 92500, likes: 6210, comments: 288, shares: 540, saves: 1410 },
        { label: 'Collab Brand A - Cleanser', type: 'branded', isPinned: false, isTooNew: false, isBoosted: false, views: 61300, likes: 3820, comments: 162, shares: 245, saves: 680 },
        { label: '3 Kesalahan Double Cleansing', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 112000, likes: 7940, comments: 410, shares: 820, saves: 2110 },
        { label: 'GRWM Ngantor Natural Look', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 59800, likes: 3960, comments: 174, shares: 210, saves: 530 },
        { label: 'Retinol Pemula Biar Gak Purging', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 76500, likes: 5110, comments: 256, shares: 480, saves: 1290 },
        { label: 'Collab Brand B - Moisturizer', type: 'branded', isPinned: false, isTooNew: false, isBoosted: false, views: 54200, likes: 3250, comments: 138, shares: 195, saves: 590 },
        { label: 'Skincare Budget Pelajar 100rb', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 98400, likes: 6880, comments: 365, shares: 740, saves: 1860 },
        { label: 'Unboxing PR Package (Baru 12 Jam)', type: 'organic', isPinned: false, isTooNew: true, isBoosted: false, views: 11200, likes: 890, comments: 54, shares: 42, saves: 120 }
      ],
      manualChecks: {},
      commentsSample: ''
    },
    viral_bias: {
      name: 'Bias 1 Video Viral',
      profile: {
        handle: '@rafi.kuliner',
        platform: 'tiktok',
        followers: 100000,
        rateCard: 5000000,
        targetCpv: 60,
        brandedDiscount: 80,
        useBrandedDiscount: true,
        actualCost: 0,
        actualViews: 0
      },
      posts: [
        { label: 'Pinned: Video Viral Ramen Pedas', type: 'organic', isPinned: true, isTooNew: false, isBoosted: false, views: 500000, likes: 38200, comments: 1620, shares: 4200, saves: 8100 },
        { label: 'Bakso Urat Deket Stasiun', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 55000, likes: 2200, comments: 150, shares: 200, saves: 450 },
        { label: 'Nasi Goreng Tektek Malam', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 45000, likes: 1950, comments: 118, shares: 165, saves: 380 },
        { label: 'Kopi Susu Gula Aren Hidden Gem', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 60000, likes: 2810, comments: 164, shares: 240, saves: 610 },
        { label: 'Mie Ayam Jamur Legendaris', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 50000, likes: 2140, comments: 132, shares: 185, saves: 410 },
        { label: 'Endorse Cafe Baru Jaksel', type: 'branded', isPinned: false, isTooNew: false, isBoosted: false, views: 30000, likes: 1180, comments: 64, shares: 78, saves: 190 },
        { label: 'Sate Taichan Jumbo', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 70000, likes: 3250, comments: 198, shares: 310, saves: 740 },
        { label: 'Martabak Manis Tebal', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 40000, likes: 1720, comments: 96, shares: 120, saves: 290 },
        { label: 'Review Dimsum Mentai Viral', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 100000, likes: 5400, comments: 312, shares: 580, saves: 1420 },
        { label: 'Endorse Minuman Kekinian', type: 'branded', isPinned: false, isTooNew: false, isBoosted: false, views: 50000, likes: 1920, comments: 98, shares: 110, saves: 280 }
      ],
      manualChecks: {},
      commentsSample: ''
    },
    fake_suspect: {
      name: 'Indikasi Fake / Bot',
      profile: {
        handle: '@dina.lifestyle88',
        platform: 'ig_reels',
        followers: 250000,
        rateCard: 8000000,
        targetCpv: 65,
        brandedDiscount: 80,
        useBrandedDiscount: false,
        actualCost: 0,
        actualViews: 0
      },
      posts: [
        { label: 'Reels OOTD Weekend', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 15200, likes: 2150, comments: 3, shares: 4, saves: 6 },
        { label: 'Reels Cafe Hopping', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 15100, likes: 2120, comments: 2, shares: 3, saves: 5 },
        { label: 'Reels Staycation Bali', type: 'branded', isPinned: false, isTooNew: false, isBoosted: false, views: 14950, likes: 2090, comments: 4, shares: 2, saves: 4 },
        { label: 'Reels Skincare Malam', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 15080, likes: 2115, comments: 2, shares: 3, saves: 5 },
        { label: 'Reels Unboxing Tas', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 15140, likes: 2130, comments: 1, shares: 2, saves: 3 },
        { label: 'Reels Paid Promote (Ads Suspect)', type: 'branded', isPinned: false, isTooNew: false, isBoosted: false, views: 145000, likes: 480, comments: 5, shares: 4, saves: 12 },
        { label: 'Reels Morning Coffee', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 15020, likes: 2100, comments: 3, shares: 2, saves: 4 },
        { label: 'Reels Tips Produktif', type: 'organic', isPinned: false, isTooNew: false, isBoosted: false, views: 15190, likes: 2145, comments: 2, shares: 3, saves: 5 }
      ],
      manualChecks: {
        generic_comments: true,
        bot_accounts: true,
        no_insight_proof: true
      },
      commentsSample: [
        'user_9921: 🔥🔥🔥',
        'budi.2391: Keren kak',
        'maya_01: Mantap!!',
        'user_9921: Nice post',
        'rani.shop88: Keren banget kak',
        'alex_772: 😍😍😍',
        'sinta.id: Bagus banget',
        'user_9921: Keren kak',
        'promo.murah: Cek bio kak',
        'dedi_45: Mantap kak'
      ].join('\n')
    }
  };

  /* -------------------- Math Helpers -------------------- */

  function safeNum(v) {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  function mean(arr) {
    if (!arr.length) return 0;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  function median(arr) {
    if (!arr.length) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  function trimmedMean(arr) {
    if (!arr.length) return 0;
    if (arr.length <= 2) return mean(arr);
    const sorted = [...arr].sort((a, b) => a - b);
    // Drop 1 lowest & 1 highest for 3..9 items; 15% each side for larger samples
    const trimCount = arr.length >= 12 ? Math.floor(arr.length * 0.15) : 1;
    const sliced = sorted.slice(trimCount, sorted.length - trimCount);
    return sliced.length ? mean(sliced) : mean(sorted);
  }

  function stdDev(arr) {
    if (arr.length < 2) return 0;
    const m = mean(arr);
    const variance = arr.reduce((sum, x) => sum + Math.pow(x - m, 2), 0) / arr.length;
    return Math.sqrt(variance);
  }

  function coefficientOfVariation(arr) {
    const m = mean(arr);
    if (m <= 0 || arr.length < 2) return 0;
    return stdDev(arr) / m;
  }

  function quartile(sorted, q) {
    if (!sorted.length) return 0;
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
  }

  function detectOutlierBounds(values) {
    if (values.length < 4) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const q1 = quartile(sorted, 0.25);
    const q3 = quartile(sorted, 0.75);
    const iqr = q3 - q1;
    const med = median(sorted);
    // Combine IQR fence with a ratio cap against median so flat-ish samples still catch viral spikes
    const upperFence = iqr > 0 ? Math.min(q3 + 1.5 * iqr, Math.max(med * 3.0, q3 + 1.5 * iqr)) : med * 3.0;
    const lowerFence = iqr > 0 ? Math.max(0, q1 - 1.5 * iqr) : med * 0.2;
    return {
      q1,
      q3,
      iqr,
      upper: Math.max(q3 + 1.5 * iqr, med * 2.5),
      lower: lowerFence
    };
  }

  /* -------------------- Single Content Injection Detector -------------------- */

  const INJECTION_PRESETS = {
    suntik_views: {
      label: 'Contoh Suntik Views',
      platform: 'tiktok',
      contentType: 'organic',
      views: 150000,
      likes: 420,
      comments: 4,
      shares: 3,
      saves: 8,
      followers: 25000,
      baselineViews: 6500,
      savesSharesUnknown: false,
      signals: { roundNumbers: false, instantSpikeFlat: true, botLikers: false, offTopicComments: false },
      commentsText: ''
    },
    suntik_likes: {
      label: 'Contoh Suntik Likes',
      platform: 'ig_reels',
      contentType: 'organic',
      views: 8200,
      likes: 3400,
      comments: 6,
      shares: 5,
      saves: 11,
      followers: 40000,
      baselineViews: 7800,
      savesSharesUnknown: false,
      signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: true, offTopicComments: false },
      commentsText: ''
    },
    suntik_comments: {
      label: 'Contoh Suntik Comment',
      platform: 'tiktok',
      contentType: 'organic',
      views: 12400,
      likes: 380,
      comments: 290,
      shares: 4,
      saves: 9,
      followers: 30000,
      baselineViews: 11000,
      savesSharesUnknown: false,
      signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: true },
      commentsText: [
        'akun_8821: Keren kak 🔥🔥',
        'budi.2391: Mantap!!',
        'maya_01: Nice post',
        'akun_8821: Keren kak',
        'sinta.90: Bagus banget',
        'raka_112: 😍😍😍',
        'promo.store: Cek bio kak',
        'akun_8821: Mantap kak'
      ].join('\n')
    },
    organik: {
      label: 'Contoh Organik',
      platform: 'tiktok',
      contentType: 'organic',
      views: 45200,
      likes: 2910,
      comments: 145,
      shares: 260,
      saves: 610,
      followers: 55000,
      baselineViews: 38000,
      savesSharesUnknown: false,
      signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: false },
      commentsText: [
        'nadine: Kak ini cocok buat kulit sensitif gak ya?',
        'putri_a: Aku udah coba yang versi ini, beneran cepet nyerap di kulit',
        'dimas: Spill harga dong kak, kemarin nyari di toko lagi habis',
        'fira.r: Tips urutan pakainya membantu banget, makasih kak!'
      ].join('\n')
    }
  };

  const SHORT_FORM_THRESHOLDS = {
    tiktok: {
      label: 'TikTok',
      likeLow: 0.015,
      likeHealthyMin: 0.03,
      likeHealthyMax: 0.16,
      likeHigh: 0.22,
      likeExtremeHigh: 0.32,
      ctlLow: 0.003,
      ctlHealthyMin: 0.008,
      ctlHigh: 0.14,
      ctlExtremeHigh: 0.25,
      ssLow: 0.002,
      ssHealthyMin: 0.008,
      supportsSaves: true
    },
    ig_reels: {
      label: 'Instagram Reels',
      likeLow: 0.012,
      likeHealthyMin: 0.025,
      likeHealthyMax: 0.14,
      likeHigh: 0.20,
      likeExtremeHigh: 0.30,
      ctlLow: 0.003,
      ctlHealthyMin: 0.008,
      ctlHigh: 0.15,
      ctlExtremeHigh: 0.28,
      ssLow: 0.002,
      ssHealthyMin: 0.007,
      supportsSaves: true
    },
    yt_shorts: {
      label: 'YouTube Shorts',
      likeLow: 0.012,
      likeHealthyMin: 0.025,
      likeHealthyMax: 0.12,
      likeHigh: 0.18,
      likeExtremeHigh: 0.28,
      ctlLow: 0.002,
      ctlHealthyMin: 0.005,
      ctlHigh: 0.11,
      ctlExtremeHigh: 0.22,
      ssLow: 0.0005,
      ssHealthyMin: 0.002,
      supportsSaves: false
    }
  };

  function detectContentInjection(input) {
    const platform = SHORT_FORM_THRESHOLDS[input.platform] ? input.platform : 'tiktok';
    const th = SHORT_FORM_THRESHOLDS[platform];
    const views = safeNum(input.views);
    const likes = safeNum(input.likes);
    const comments = safeNum(input.comments);
    const shares = safeNum(input.shares);
    const saves = safeNum(input.saves);
    const followers = safeNum(input.followers);
    const baselineViews = safeNum(input.baselineViews);
    const contentType = input.contentType || 'organic';
    const savesSharesUnknown = Boolean(input.savesSharesUnknown);
    const signals = input.signals || {};
    const commentAudit = analyzeCommentText(input.commentsText || '');

    // Branded content naturally receives lower interaction ratios
    const lowScale = contentType === 'branded' ? 0.75 : 1.0;
    const likeLow = th.likeLow * lowScale;
    const likeHealthyMin = th.likeHealthyMin * lowScale;
    const ssLow = th.ssLow * lowScale;

    const likeRate = views > 0 ? likes / views : 0;
    const commentToLike = likes > 0 ? comments / likes : 0;
    const commentToViews = views > 0 ? comments / views : 0;
    const saveShareRate = views > 0 ? (saves + shares) / views : 0;
    const saveShareToLikes = likes > 0 ? (saves + shares) / likes : 0;
    const ratioToBaseline = baselineViews > 0 && views > 0 ? views / baselineViews : null;
    const ratioToFollowers = followers > 0 && views > 0 ? views / followers : null;
    const erByViews = views > 0 ? ((likes + comments + shares + saves) / views) * 100 : 0;

    if (views < 100 && likes < 10 && comments < 5) {
      return {
        platformLabel: th.label,
        verdict: 'Belum Cukup Data',
        shortTag: 'Data Minim',
        tone: 'neutral',
        primaryType: 'none',
        viewsRisk: 0,
        likesRisk: 0,
        commentsRisk: 0,
        overallRisk: 0,
        reasons: { views: [], likes: [], comments: [] },
        metrics: { likeRate, commentToLike, commentToViews, saveShareRate, erByViews, ratioToBaseline, ratioToFollowers },
        thresholds: th,
        commentAudit,
        actions: ['Masukkan minimal Views dan Likes (idealnya beserta Comments, Shares, dan Saves) untuk menganalisis indikasi suntikan.']
      };
    }

    let viewsRisk = 0;
    let likesRisk = 0;
    let commentsRisk = 0;
    const reasons = { views: [], likes: [], comments: [] };

    /* --- 1. Views Injection Signals --- */
    if (views >= 3000 && likeRate < likeLow * 0.5) {
      viewsRisk += 45;
      reasons.views.push(`Like Rate sangat rendah (${(likeRate * 100).toFixed(2)}% vs normal ≥${(likeHealthyMin * 100).toFixed(1)}%). Views melonjak tapi interaksi nyaris kosong.`);
    } else if (views >= 3000 && likeRate < likeLow) {
      viewsRisk += 28;
      reasons.views.push(`Like Rate di bawah ambang wajar (${(likeRate * 100).toFixed(2)}% vs minimum wajar ${(likeLow * 100).toFixed(1)}%). Waspadai suntik views atau ads boost.`);
    } else if (views >= 10000 && likeRate < likeHealthyMin) {
      viewsRisk += 12;
      reasons.views.push(`Like Rate agak tipis (${(likeRate * 100).toFixed(2)}%) untuk ${th.label}.`);
    }

    if (!savesSharesUnknown && th.supportsSaves && views >= 5000) {
      if (saveShareRate < 0.0008) {
        viewsRisk += 25;
        reasons.views.push(`Saves + Shares terhadap Views nyaris nol (${(saveShareRate * 100).toFixed(3)}%). Pola khas auto-views / bot views.`);
      } else if (saveShareRate < ssLow) {
        viewsRisk += 14;
        reasons.views.push(`Saves + Shares rendah (${(saveShareRate * 100).toFixed(2)}%) dibanding tingginya Views.`);
      }
    }

    if (views >= 10000 && commentToViews < 0.0003) {
      viewsRisk += 14;
      reasons.views.push(`Rasio komentar terhadap Views sangat kecil (${(commentToViews * 100).toFixed(3)}%).`);
    }

    if (ratioToBaseline !== null && ratioToBaseline >= 4.0 && likeRate < likeHealthyMin && contentType !== 'viral') {
      viewsRisk += 20;
      reasons.views.push(`Views melonjak ${ratioToBaseline.toFixed(1)}× dari median akun, namun Like Rate justru lemah — indikasi kuat boost/suntik.`);
    }

    if (ratioToFollowers !== null && ratioToFollowers >= 5.0 && likeRate < likeLow) {
      viewsRisk += 15;
      reasons.views.push(`Views ${ratioToFollowers.toFixed(1)}× melebihi followers dengan interaksi rendah.`);
    }

    if (views >= 10000 && views % 5000 === 0) {
      viewsRisk += 10;
      reasons.views.push(`Jumlah Views bulat pas (${Math.round(views).toLocaleString('id-ID')}) — cek apakah pembelian paket views bulat.`);
    }

    if (signals.instantSpikeFlat) {
      viewsRisk += 20;
      reasons.views.push('Pengamatan manual: views melonjak tajam di jam awal lalu mendadak berhenti total.');
    }

    /* --- 2. Likes Injection Signals --- */
    if (likes > views && views > 0) {
      likesRisk += 90;
      reasons.likes.push('Likes melebihi jumlah Views — secara organik mustahil (indikasi manipulasi berat).');
    } else if (views >= 500 && likeRate > th.likeExtremeHigh) {
      likesRisk += 52;
      reasons.likes.push(`Like Rate ekstrem tinggi (${(likeRate * 100).toFixed(1)}% vs wajar ≤${(th.likeHealthyMax * 100).toFixed(0)}%). Sangat jarang terjadi organik.`);
    } else if (views >= 500 && likeRate > th.likeHigh) {
      likesRisk += 32;
      reasons.likes.push(`Like Rate di atas batas wajar ${th.label} (${(likeRate * 100).toFixed(1)}%). Cek sumber likes.`);
    }

    if (likes >= 1000 && commentToLike < th.ctlLow * 0.5) {
      likesRisk += 38;
      reasons.likes.push(`Likes sangat besar (${Math.round(likes).toLocaleString('id-ID')}) namun komentar nyaris nihil (${(commentToLike * 100).toFixed(2)}%). Ciri khas panel bot likes.`);
    } else if (likes >= 300 && commentToLike < th.ctlLow) {
      likesRisk += 26;
      reasons.likes.push(`Rasio komentar terhadap Likes sangat tipis (${(commentToLike * 100).toFixed(2)}%).`);
    }

    if (!savesSharesUnknown && th.supportsSaves && likes >= 500 && saveShareToLikes < 0.015) {
      likesRisk += 24;
      reasons.likes.push(`Saves + Shares sangat rendah terhadap Likes (${(saveShareToLikes * 100).toFixed(2)}%). Bot likes biasanya tidak menyentuh Save/Share.`);
    }

    if (likes >= 1000 && likes % 500 === 0) {
      likesRisk += 10;
      reasons.likes.push(`Jumlah Likes bulat pas (${Math.round(likes).toLocaleString('id-ID')}) — cek potensi paket likes.`);
    }

    if (signals.botLikers) {
      likesRisk += 26;
      reasons.likes.push('Pengamatan manual: banyak akun liker tanpa foto profil / username acak / following ribuan.');
    }

    /* --- 3. Comments Injection Signals --- */
    if (comments >= 20 && commentToLike > th.ctlExtremeHigh) {
      commentsRisk += 48;
      reasons.comments.push(`Rasio komentar terhadap Likes ekstrem (${(commentToLike * 100).toFixed(1)}% vs wajar ≤${(th.ctlHigh * 100).toFixed(0)}%). Indikasi bot komentar / engagement pod.`);
    } else if (comments >= 15 && commentToLike > th.ctlHigh) {
      commentsRisk += 28;
      reasons.comments.push(`Rasio komentar sangat tinggi dibanding Likes (${(commentToLike * 100).toFixed(1)}%). Cek apakah giveaway atau komentar spam.`);
    }

    if (comments >= 30 && likes > 0 && comments > likes * 0.6 && contentType !== 'viral') {
      commentsRisk += 24;
      reasons.comments.push('Jumlah komentar mendekati atau melampaui 60% jumlah Likes (tidak lazim kecuali giveaway/kontroversi).');
    }

    if (!savesSharesUnknown && th.supportsSaves && comments >= 50 && (saves + shares) < comments * 0.15) {
      commentsRisk += 20;
      reasons.comments.push('Komentar sangat ramai, namun nyaris tidak ada yang menyimpan atau membagikan konten.');
    }

    if (commentAudit.total >= 4) {
      if (commentAudit.riskScore >= 65) {
        commentsRisk += 40;
        reasons.comments.push(`Audit teks komentar berisiko tinggi (${commentAudit.riskScore}/100): dominan emoji, pujian generik, atau akun/teks duplikat.`);
      } else if (commentAudit.riskScore >= 40) {
        commentsRisk += 22;
        reasons.comments.push(`Audit teks komentar cukup generik (skor risiko ${commentAudit.riskScore}/100).`);
      }
    }

    if (comments >= 100 && comments % 50 === 0) {
      commentsRisk += 8;
      reasons.comments.push(`Jumlah komentar bulat pas (${Math.round(comments).toLocaleString('id-ID')}).`);
    }

    if (signals.offTopicComments) {
      commentsRisk += 26;
      reasons.comments.push('Pengamatan manual: komentar tidak nyambung dengan isi video / bahasa asing / pola pod.');
    }

    if (signals.roundNumbers) {
      if (views >= 1000) viewsRisk += 8;
      if (likes >= 100) likesRisk += 8;
      if (comments >= 20) commentsRisk += 8;
    }

    viewsRisk = Math.max(0, Math.min(100, Math.round(viewsRisk)));
    likesRisk = Math.max(0, Math.min(100, Math.round(likesRisk)));
    commentsRisk = Math.max(0, Math.min(100, Math.round(commentsRisk)));

    const highFlags = [];
    if (viewsRisk >= 55) highFlags.push('views');
    if (likesRisk >= 55) highFlags.push('likes');
    if (commentsRisk >= 55) highFlags.push('comments');

    const maxRisk = Math.max(viewsRisk, likesRisk, commentsRisk);
    const highestKey = viewsRisk >= likesRisk && viewsRisk >= commentsRisk
      ? 'views'
      : likesRisk >= commentsRisk
        ? 'likes'
        : 'comments';
    const typeLabels = {
      views: 'Suntik Views',
      likes: 'Suntik Likes',
      comments: 'Suntik Comments'
    };

    let verdict = 'Terlihat Organik / Wajar';
    let shortTag = 'Organik';
    let tone = 'good';
    let primaryType = 'organic';

    if (highFlags.length >= 2) {
      verdict = 'Indikasi Manipulasi Campuran';
      shortTag = 'Campuran';
      tone = 'danger';
      primaryType = 'mixed';
    } else if (viewsRisk >= 55) {
      verdict = 'Indikasi Kuat Suntik Views / Ads Boost';
      shortTag = 'Suntik Views';
      tone = 'danger';
      primaryType = 'views';
    } else if (likesRisk >= 55) {
      verdict = 'Indikasi Kuat Suntik Likes';
      shortTag = 'Suntik Likes';
      tone = 'danger';
      primaryType = 'likes';
    } else if (commentsRisk >= 55) {
      verdict = 'Indikasi Kuat Suntik Comments / Pod';
      shortTag = 'Suntik Comments';
      tone = 'danger';
      primaryType = 'comments';
    } else if (maxRisk >= 35) {
      verdict = `Perlu Verifikasi (${typeLabels[highestKey]})`;
      shortTag = `Cek ${highestKey === 'views' ? 'Views' : highestKey === 'likes' ? 'Likes' : 'Comment'}`;
      tone = 'warn';
      primaryType = highestKey;
    }

    // Actionable Specialist Checklist
    const actions = [];
    if (primaryType === 'views' || viewsRisk >= 35) {
      actions.push('Minta screenshot Insight bagian "Traffic Source / Sumber Trafik" (cek persentase "For You/Reels" vs "Others/Direct" atau promosi berbayar).');
      actions.push('Periksa Average Watch Time & grafik retensi—bot views biasanya menghasilkan drop retensi ke 1–2 detik pertama.');
    }
    if (primaryType === 'likes' || likesRisk >= 35) {
      actions.push('Buka daftar Likes secara acak (minimal 15–20 akun)—cek apakah dominan akun tanpa foto profil, minim postingan, atau username angka acak.');
      actions.push('Bandingkan jumlah Likes video ini dengan 3–5 video sebelum & sesudahnya untuk melihat apakah ada lonjakan janggal.');
    }
    if (primaryType === 'comments' || commentsRisk >= 35) {
      actions.push('Tempel 15–30 komentar ke Penganalisis Komentar di samping untuk melihat % komentar generik, hanya emoji, dan akun berulang.');
      actions.push('Pastikan tidak sedang mengadakan giveaway/comment-bait sebelum menyimpulkan ini bot atau engagement pod.');
    }
    if (tone === 'good') {
      actions.push('Proporsi Views, Likes, Comments, Shares & Saves tampak sinkron. Tetap cek kesesuaian demografi audiens sebelum booking.');
    }

    return {
      platformLabel: th.label,
      verdict,
      shortTag,
      tone,
      primaryType,
      viewsRisk,
      likesRisk,
      commentsRisk,
      overallRisk: maxRisk,
      reasons,
      metrics: { likeRate, commentToLike, commentToViews, saveShareRate, erByViews, ratioToBaseline, ratioToFollowers },
      thresholds: th,
      commentAudit,
      actions
    };
  }

  /* -------------------- Core Metrics -------------------- */

  function analyzeCampaign(profile, posts, manualChecks, commentsText) {
    const bench = PLATFORM_BENCHMARKS[profile.platform] || PLATFORM_BENCHMARKS.tiktok;
    const followers = safeNum(profile.followers);
    const rateCard = safeNum(profile.rateCard);
    const targetCpv = safeNum(profile.targetCpv) || bench.defaultTargetCpv;
    const brandedDiscountPct = Math.min(100, Math.max(30, safeNum(profile.brandedDiscount) || 80));
    const useBrandedDiscount = Boolean(profile.useBrandedDiscount);

    // Enrich posts with per-post metrics
    const enrichedAll = (posts || []).map((p, idx) => {
      const views = safeNum(p.views);
      const likes = safeNum(p.likes);
      const comments = safeNum(p.comments);
      const shares = safeNum(p.shares);
      const saves = safeNum(p.saves);
      const interactions = likes + comments + shares + saves;
      const excluded = Boolean(p.isPinned || p.isTooNew || p.isBoosted || p.manualExclude);
      const erByViews = views > 0 ? (interactions / views) * 100 : 0;
      const erByFollowers = followers > 0 ? (interactions / followers) * 100 : 0;
      const likeRate = views > 0 ? likes / views : 0;
      const commentToLike = likes > 0 ? comments / likes : 0;
      const saveShareRate = views > 0 ? (saves + shares) / views : 0;

      const flags = [];
      if (likes > views && views > 0) {
        flags.push({ level: 'danger', text: 'Likes > Views (data tidak valid / anomali berat)' });
      }
      if (views >= 5000 && likeRate < bench.likeRate.suspiciousLow) {
        flags.push({ level: 'warn', text: `Like rate sangat rendah (${(likeRate * 100).toFixed(2)}%) — indikasi ads boost / bot views` });
      }
      if (views >= 1000 && likeRate > bench.likeRate.suspiciousHigh && likes <= views) {
        flags.push({ level: 'warn', text: `Like rate sangat tinggi (${(likeRate * 100).toFixed(1)}%) — indikasi beli likes` });
      }
      if (likes >= 300 && commentToLike < bench.commentToLike.suspiciousLow) {
        flags.push({ level: 'warn', text: `Rasio komentar sangat kecil (${(commentToLike * 100).toFixed(2)}% dari likes)` });
      }
      if (likes >= 300 && commentToLike > bench.commentToLike.suspiciousHigh) {
        flags.push({ level: 'warn', text: `Rasio komentar ekstrem (${(commentToLike * 100).toFixed(1)}% dari likes) — cek pod/spam` });
      }
      if (views >= 5000 && likes >= 500 && profile.platform !== 'yt_long' && profile.platform !== 'yt_shorts' && saveShareRate < bench.saveShareRate.suspiciousLow) {
        flags.push({ level: 'warn', text: `Saves+Shares nyaris nol (${(saveShareRate * 100).toFixed(2)}% dari views)` });
      }

      return {
        ...p,
        _idx: idx,
        views,
        likes,
        comments,
        shares,
        saves,
        interactions,
        excluded,
        erByViews,
        erByFollowers,
        likeRate,
        commentToLike,
        saveShareRate,
        flags
      };
    });

    // Outlier tagging on active posts with views > 0
    const activeWithViews = enrichedAll.filter((p) => !p.excluded && p.views > 0);
    const baselineMed = median(activeWithViews.map((p) => p.views));
    const bounds = detectOutlierBounds(activeWithViews.map((p) => p.views));
    if (bounds) {
      enrichedAll.forEach((p) => {
        if (!p.excluded && p.views > 0 && p.views > bounds.upper) {
          p.isOutlier = true;
          p.outlierType = 'high';
        } else if (!p.excluded && p.views > 0 && bounds.lower > 0 && p.views < bounds.lower) {
          p.isOutlier = true;
          p.outlierType = 'low';
        } else {
          p.isOutlier = false;
          p.outlierType = null;
        }
      });
    } else {
      enrichedAll.forEach((p) => {
        p.isOutlier = false;
        p.outlierType = null;
      });
    }

    // Attach specific content injection diagnosis (views / likes / comments)
    const shortFormPlat = SHORT_FORM_THRESHOLDS[profile.platform] ? profile.platform : 'tiktok';
    enrichedAll.forEach((p) => {
      p.injection = detectContentInjection({
        platform: shortFormPlat,
        views: p.views,
        likes: p.likes,
        comments: p.comments,
        shares: p.shares,
        saves: p.saves,
        followers,
        baselineViews: baselineMed,
        contentType: p.type === 'branded' ? 'branded' : 'organic',
        savesSharesUnknown: false
      });
    });

    const active = activeWithViews;
    const viewsArr = active.map((p) => p.views);
    const organic = active.filter((p) => p.type !== 'branded');
    const branded = active.filter((p) => p.type === 'branded');

    const totalViews = viewsArr.reduce((a, b) => a + b, 0);
    const totalLikes = active.reduce((a, p) => a + p.likes, 0);
    const totalComments = active.reduce((a, p) => a + p.comments, 0);
    const totalShares = active.reduce((a, p) => a + p.shares, 0);
    const totalSaves = active.reduce((a, p) => a + p.saves, 0);
    const totalInteractions = totalLikes + totalComments + totalShares + totalSaves;

    const avgViewsMean = mean(viewsArr);
    const avgViewsMedian = median(viewsArr);
    const avgViewsTrimmed = trimmedMean(viewsArr);

    // Compare including excluded posts (shows how much cleaning mattered!)
    const allViewsArr = enrichedAll.filter((p) => p.views > 0).map((p) => p.views);
    const rawMeanViews = mean(allViewsArr);

    const organicMedian = median(organic.map((p) => p.views));
    const brandedMedian = median(branded.map((p) => p.views));
    const brandedDropPct = organicMedian > 0 && brandedMedian > 0
      ? ((organicMedian - brandedMedian) / organicMedian) * 100
      : null;

    // ER Calculations
    const erByViewsAggregate = totalViews > 0 ? (totalInteractions / totalViews) * 100 : 0;
    const erByViewsMedian = median(active.map((p) => p.erByViews));
    const avgInteractions = active.length ? totalInteractions / active.length : 0;
    const erByFollowersAggregate = followers > 0 ? (avgInteractions / followers) * 100 : 0;
    const erByFollowersMedian = median(active.map((p) => p.erByFollowers));

    // Conservative views basis for CPV & fair price
    const effectiveProjectedViews = useBrandedDiscount
      ? avgViewsMedian * (brandedDiscountPct / 100)
      : avgViewsMedian;

    const cpvMean = avgViewsMean > 0 && rateCard > 0 ? rateCard / avgViewsMean : 0;
    const cpvTrimmed = avgViewsTrimmed > 0 && rateCard > 0 ? rateCard / avgViewsTrimmed : 0;
    const cpvMedian = avgViewsMedian > 0 && rateCard > 0 ? rateCard / avgViewsMedian : 0;
    const cpvConservative = effectiveProjectedViews > 0 && rateCard > 0 ? rateCard / effectiveProjectedViews : 0;

    // Fair price recommendation based on Target CPV
    const fairPriceMedian = Math.round(avgViewsMedian * targetCpv);
    const fairPriceConservative = Math.round(effectiveProjectedViews * targetCpv);

    // Actual post-campaign CPV
    const actualCost = safeNum(profile.actualCost);
    const actualViews = safeNum(profile.actualViews);
    const actualCpv = actualCost > 0 && actualViews > 0 ? actualCost / actualViews : 0;

    // Engagement quality breakdown
    const hasSharesOrSaves = totalShares > 0 || totalSaves > 0;
    const saveSharePctOfTotalEng = totalInteractions > 0 ? ((totalSaves + totalShares) / totalInteractions) * 100 : 0;

    // Comment text analysis
    const commentAudit = analyzeCommentText(commentsText);

    // Fake Engagement Audit
    const fakeAudit = runFakeEngagementAudit({
      bench,
      followers,
      active,
      totalViews,
      totalLikes,
      totalComments,
      totalShares,
      totalSaves,
      totalInteractions,
      avgViewsMedian,
      manualChecks: manualChecks || {},
      commentAudit
    });

    // ER rating label
    let erStatus = { label: 'Belum Ada Data', tone: 'neutral' };
    if (active.length) {
      if (erByViewsAggregate >= bench.erViewsGreat) erStatus = { label: 'Sangat Baik', tone: 'good' };
      else if (erByViewsAggregate >= bench.erViewsGood) erStatus = { label: 'Baik / Wajar', tone: 'good' };
      else if (erByViewsAggregate >= bench.erViewsGood * 0.6) erStatus = { label: 'Cukup', tone: 'warn' };
      else erStatus = { label: 'Rendah', tone: 'danger' };
    }

    // Negotiation insight
    const negotiation = buildNegotiationInsight({
      rateCard,
      targetCpv,
      cpvMedian,
      cpvConservative,
      useBrandedDiscount,
      brandedDiscountPct,
      fairPriceMedian,
      fairPriceConservative,
      avgViewsMean,
      avgViewsMedian,
      rawMeanViews,
      fakeAudit
    });

    return {
      benchmark: bench,
      posts: enrichedAll,
      activeCount: active.length,
      excludedCount: enrichedAll.length - active.length,
      outlierCount: enrichedAll.filter((p) => p.isOutlier).length,
      totalViews,
      totalLikes,
      totalComments,
      totalShares,
      totalSaves,
      totalInteractions,
      avgInteractions,
      avgViewsMean,
      avgViewsMedian,
      avgViewsTrimmed,
      rawMeanViews,
      effectiveProjectedViews,
      organicCount: organic.length,
      brandedCount: branded.length,
      organicMedian,
      brandedMedian,
      brandedDropPct,
      erByViewsAggregate,
      erByViewsMedian,
      erByFollowersAggregate,
      erByFollowersMedian,
      erStatus,
      hasSharesOrSaves,
      saveSharePctOfTotalEng,
      cpvMean,
      cpvTrimmed,
      cpvMedian,
      cpvConservative,
      fairPriceMedian,
      fairPriceConservative,
      targetCpv,
      actualCost,
      actualViews,
      actualCpv,
      commentAudit,
      fakeAudit,
      negotiation
    };
  }

  /* -------------------- Fake Engagement Audit -------------------- */

  function runFakeEngagementAudit(ctx) {
    const {
      bench,
      followers,
      active,
      totalViews,
      totalLikes,
      totalComments,
      totalShares,
      totalSaves,
      totalInteractions,
      avgViewsMedian,
      manualChecks,
      commentAudit
    } = ctx;

    const checks = [];
    let score = 100;

    if (!active.length || totalViews === 0) {
      return {
        score: null,
        verdict: 'Belum Ada Data',
        tone: 'neutral',
        checks: [],
        manualPenalty: 0,
        commentPenalty: 0,
        flaggedPostsCount: 0,
        summary: 'Masukkan minimal 3–5 konten aktif untuk menjalankan audit keaslian engagement.'
      };
    }

    // 1. Data Validity (Likes > Views or extreme impossible ratios)
    const invalidPosts = active.filter((p) => p.likes > p.views && p.views > 0);
    if (invalidPosts.length > 0) {
      const penalty = 35;
      score -= penalty;
      checks.push({
        id: 'data_validity',
        title: 'Validitas Angka (Likes vs Views)',
        value: `${invalidPosts.length} konten tidak valid`,
        status: 'danger',
        penalty,
        note: 'Ada konten dengan jumlah Likes melebihi Views. Periksa ulang input atau indikasi manipulasi berat.'
      });
    } else {
      checks.push({
        id: 'data_validity',
        title: 'Validitas Angka (Likes vs Views)',
        value: 'Semua valid',
        status: 'good',
        penalty: 0,
        note: 'Seluruh sampel memiliki jumlah Likes lebih kecil atau wajar dibanding Views.'
      });
    }

    // 2. Views-to-Followers Ratio (Ghost/bought followers check)
    if (followers > 0) {
      const vtf = avgViewsMedian / followers;
      const vtfPct = (vtf * 100).toFixed(1) + '%';
      if (vtf < bench.expectedViewsToFollowers.min * 0.5) {
        const penalty = 22;
        score -= penalty;
        checks.push({
          id: 'views_to_followers',
          title: 'Rasio Views terhadap Followers',
          value: vtfPct,
          status: 'danger',
          penalty,
          note: `Sangat rendah untuk ${bench.label} (normalnya ≥ ${(bench.expectedViewsToFollowers.min * 100).toFixed(0)}%). Indikasi ghost followers atau followers beli.`
        });
      } else if (vtf < bench.expectedViewsToFollowers.min) {
        const penalty = 10;
        score -= penalty;
        checks.push({
          id: 'views_to_followers',
          title: 'Rasio Views terhadap Followers',
          value: vtfPct,
          status: 'warn',
          penalty,
          note: `Di bawah rata-rata wajar ${bench.label} (${(bench.expectedViewsToFollowers.min * 100).toFixed(0)}%+). Cek apakah jangkauan sedang turun.`
        });
      } else if (vtf > bench.expectedViewsToFollowers.maxNormal) {
        checks.push({
          id: 'views_to_followers',
          title: 'Rasio Views terhadap Followers',
          value: vtfPct,
          status: 'good',
          penalty: 0,
          note: 'Views jauh melampaui jumlah followers (konten sering masuk FYP/Explore atau akun sedang naik daun).'
        });
      } else {
        checks.push({
          id: 'views_to_followers',
          title: 'Rasio Views terhadap Followers',
          value: vtfPct,
          status: 'good',
          penalty: 0,
          note: `Jangkauan sehat dan proporsional terhadap basis followers ${bench.label}.`
        });
      }
    }

    // 3. Like Rate (Likes / Views)
    const overallLikeRate = totalViews > 0 ? totalLikes / totalViews : 0;
    const likeRatePct = (overallLikeRate * 100).toFixed(2) + '%';
    if (overallLikeRate < bench.likeRate.suspiciousLow) {
      const penalty = 20;
      score -= penalty;
      checks.push({
        id: 'like_rate',
        title: 'Like Rate (Likes ÷ Views)',
        value: likeRatePct,
        status: 'danger',
        penalty,
        note: `Sangat rendah (wajar: ${(bench.likeRate.healthyMin * 100).toFixed(1)}%–${(bench.likeRate.healthyMax * 100).toFixed(0)}%). Indikasi kuat bot views atau ads boost.`
      });
    } else if (overallLikeRate < bench.likeRate.healthyMin) {
      const penalty = 8;
      score -= penalty;
      checks.push({
        id: 'like_rate',
        title: 'Like Rate (Likes ÷ Views)',
        value: likeRatePct,
        status: 'warn',
        penalty,
        note: `Agak rendah untuk ${bench.label}. Pastikan tidak ada konten yang di-boost tanpa keterangan.`
      });
    } else if (overallLikeRate > bench.likeRate.suspiciousHigh) {
      const penalty = 18;
      score -= penalty;
      checks.push({
        id: 'like_rate',
        title: 'Like Rate (Likes ÷ Views)',
        value: likeRatePct,
        status: 'danger',
        penalty,
        note: `Terlalu tinggi secara tidak wajar (> ${(bench.likeRate.suspiciousHigh * 100).toFixed(0)}%). Waspadai suntikan bot likes.`
      });
    } else if (overallLikeRate > bench.likeRate.healthyMax) {
      const penalty = 6;
      score -= penalty;
      checks.push({
        id: 'like_rate',
        title: 'Like Rate (Likes ÷ Views)',
        value: likeRatePct,
        status: 'warn',
        penalty,
        note: 'Cukup tinggi di atas rentang umum—verifikasi apakah murni organik/komunitas loyal.'
      });
    } else {
      checks.push({
        id: 'like_rate',
        title: 'Like Rate (Likes ÷ Views)',
        value: likeRatePct,
        status: 'good',
        penalty: 0,
        note: `Berada di rentang normal ${bench.label} (${(bench.likeRate.healthyMin * 100).toFixed(1)}%–${(bench.likeRate.healthyMax * 100).toFixed(0)}%).`
      });
    }

    // 4. Comment-to-Like Ratio
    if (totalLikes > 0) {
      const ctl = totalComments / totalLikes;
      const ctlPct = (ctl * 100).toFixed(2) + '%';
      if (ctl < bench.commentToLike.suspiciousLow) {
        const penalty = 18;
        score -= penalty;
        checks.push({
          id: 'comment_to_like',
          title: 'Rasio Komentar ÷ Likes',
          value: ctlPct,
          status: 'danger',
          penalty,
          note: `Hampir tidak ada diskusi dibanding jumlah likes (< ${(bench.commentToLike.suspiciousLow * 100).toFixed(1)}%). Ciri khas beli likes / bot.`
        });
      } else if (ctl < bench.commentToLike.healthyMin) {
        const penalty = 8;
        score -= penalty;
        checks.push({
          id: 'comment_to_like',
          title: 'Rasio Komentar ÷ Likes',
          value: ctlPct,
          status: 'warn',
          penalty,
          note: 'Rasio komentar agak tipis. Cek apakah audiens memang pasif atau likes tidak organik.'
        });
      } else if (ctl > bench.commentToLike.suspiciousHigh) {
        const penalty = 12;
        score -= penalty;
        checks.push({
          id: 'comment_to_like',
          title: 'Rasio Komentar ÷ Likes',
          value: ctlPct,
          status: 'warn',
          penalty,
          note: 'Komentar sangat tinggi dibanding likes. Cek apakah ada giveaway atau engagement pod.'
        });
      } else {
        checks.push({
          id: 'comment_to_like',
          title: 'Rasio Komentar ÷ Likes',
          value: ctlPct,
          status: 'good',
          penalty: 0,
          note: `Keseimbangan komentar & likes terlihat alami untuk ${bench.label}.`
        });
      }
    }

    // 5. Saves + Shares Ratio (skip penalizing when user explicitly left both 0 across a small non-insight scrape? Better: flag clearly as warning/danger when likes are large)
    const isShortForm = bench.saveShareRate.suspiciousLow > 0;
    if (isShortForm && totalViews >= 5000) {
      const ssr = (totalSaves + totalShares) / totalViews;
      const ssrPct = (ssr * 100).toFixed(2) + '%';
      if (totalSaves === 0 && totalShares === 0) {
        const penalty = 0; // Could simply be hidden/not entered
        checks.push({
          id: 'save_share',
          title: 'Rasio Saves + Shares ÷ Views',
          value: 'Data kosong (0)',
          status: 'warn',
          penalty,
          note: 'Saves & Shares belum diisi. Minta screenshot Insight resmi—akun bot biasanya lemah di dua metrik ini.'
        });
      } else if (ssr < bench.saveShareRate.suspiciousLow) {
        const penalty = 18;
        score -= penalty;
        checks.push({
          id: 'save_share',
          title: 'Rasio Saves + Shares ÷ Views',
          value: ssrPct,
          status: 'danger',
          penalty,
          note: `Sangat rendah (< ${(bench.saveShareRate.suspiciousLow * 100).toFixed(1)}%). Ciri kuat fake engagement karena bot jarang menyimpan/membagikan konten.`
        });
      } else if (ssr < bench.saveShareRate.healthyMin) {
        const penalty = 6;
        score -= penalty;
        checks.push({
          id: 'save_share',
          title: 'Rasio Saves + Shares ÷ Views',
          value: ssrPct,
          status: 'warn',
          penalty,
          note: 'Daya tarik simpan/bagikan masih di bawah standar ideal. Bagus untuk awareness tapi perlu evaluasi konversi.'
        });
      } else {
        checks.push({
          id: 'save_share',
          title: 'Rasio Saves + Shares ÷ Views',
          value: ssrPct,
          status: 'good',
          penalty: 0,
          note: 'Tinggi dan sehat—audiens benar-benar menganggap kontennya bermanfaat/layak dibagikan.'
        });
      }
    }

    // 6. Distribution Uniformity (Detect artificially flat bought views/likes packages!)
    if (active.length >= 4) {
      // Remove extreme viral top-1 to inspect "base" consistency
      const sortedViews = active.map((p) => p.views).sort((a, b) => a - b);
      const baseViews = sortedViews.length >= 5 ? sortedViews.slice(0, sortedViews.length - 1) : sortedViews;
      const cvViews = coefficientOfVariation(baseViews);
      const cvPct = (cvViews * 100).toFixed(1) + '%';

      const sortedLikes = active.map((p) => p.likes).sort((a, b) => a - b);
      const baseLikes = sortedLikes.length >= 5 ? sortedLikes.slice(0, sortedLikes.length - 1) : sortedLikes;
      const cvLikes = coefficientOfVariation(baseLikes);

      if (cvViews < 0.06 && baseViews.length >= 4) {
        const penalty = 20;
        score -= penalty;
        checks.push({
          id: 'consistency',
          title: 'Variasi / Kealamian Pola Views',
          value: `CV ${cvPct} (terlalu datar)`,
          status: 'danger',
          penalty,
          note: 'Views antar konten hampir identik (variasi < 6%). Sangat mencurigakan—pola klasik beli paket views tetap per postingan.'
        });
      } else if (cvViews < 0.12 && cvLikes < 0.10 && baseViews.length >= 4) {
        const penalty = 12;
        score -= penalty;
        checks.push({
          id: 'consistency',
          title: 'Variasi / Kealamian Pola Views',
          value: `CV ${cvPct} (sangat seragam)`,
          status: 'warn',
          penalty,
          note: 'Baik views maupun likes terlalu seragam antar konten. Periksa organik atau langganan auto-views.'
        });
      } else {
        checks.push({
          id: 'consistency',
          title: 'Variasi / Kealamian Pola Views',
          value: `CV ${cvPct}`,
          status: 'good',
          penalty: 0,
          note: 'Fluktuasi performa antar video terlihat organik dan alami.'
        });
      }
    }

    // 7. Manual qualitative checklist penalty (weighted sensibly)
    let manualPenalty = 0;
    const triggeredManual = [];
    MANUAL_CHECKS.forEach((item) => {
      if (manualChecks[item.id]) {
        manualPenalty += item.penalty;
        triggeredManual.push(item.label);
      }
    });
    // Cap manual penalty at 45 so quantitative evidence still matters
    const appliedManualPenalty = Math.min(45, manualPenalty);
    score -= appliedManualPenalty;

    // 8. Comment text analysis penalty
    let commentPenalty = 0;
    if (commentAudit.total >= 5) {
      if (commentAudit.riskScore >= 60) commentPenalty = 16;
      else if (commentAudit.riskScore >= 35) commentPenalty = 8;
      score -= commentPenalty;
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    const flaggedPostsCount = active.filter((p) => p.flags && p.flags.length > 0).length;

    let verdict = 'Audiens Sehat / Asli';
    let tone = 'good';
    let summary = 'Metrik engagement terlihat wajar dan organik. Tetap pastikan demografi audiens & kualitas komentar sesuai target market.';

    if (score < 45) {
      verdict = 'Risiko Tinggi (Indikasi Palsu)';
      tone = 'danger';
      summary = 'Terdeteksi beberapa sinyal kuat manipulasi engagement (bot/pod/ghost followers/ads boost). Sangat disarankan skip atau wajibkan audit Insight langsung via screen-share.';
    } else if (score < 72) {
      verdict = 'Perlu Verifikasi Lanjut';
      tone = 'warn';
      summary = 'Ada beberapa rasio atau sinyal yang kurang wajar. Jangan langsung deal—minta screenshot Insight 30 hari terakhir dan cek isi komentar secara manual.';
    }

    return {
      score,
      verdict,
      tone,
      checks,
      manualPenalty: appliedManualPenalty,
      triggeredManual,
      commentPenalty,
      flaggedPostsCount,
      summary
    };
  }

  /* -------------------- Comment Quality Analyzer -------------------- */

  function analyzeCommentText(rawText) {
    if (!rawText || !rawText.trim()) {
      return {
        total: 0,
        genericCount: 0,
        emojiOnlyCount: 0,
        duplicateUserCount: 0,
        duplicateTextCount: 0,
        genericPct: 0,
        emojiOnlyPct: 0,
        duplicatePct: 0,
        riskScore: 0,
        status: 'empty',
        flaggedLines: []
      };
    }

    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const userCounts = {};
    const textCounts = {};
    let genericCount = 0;
    let emojiOnlyCount = 0;
    const flaggedLines = [];

    const emojiRegex = /^[\p{Extended_Pictographic}\p{Emoji_Component}\s\p{P}]+$/u;

    lines.forEach((line) => {
      let user = null;
      let text = line;
      const sepMatch = line.match(/^([^:]{2,35}):\s*(.+)$/);
      if (sepMatch) {
        user = sepMatch[1].trim().toLowerCase();
        text = sepMatch[2].trim();
        userCounts[user] = (userCounts[user] || 0) + 1;
      }

      const normText = text.toLowerCase().replace(/\s+/g, ' ');
      textCounts[normText] = (textCounts[normText] || 0) + 1;

      const reasons = [];
      let isEmojiOnly = false;
      try {
        isEmojiOnly = emojiRegex.test(text);
      } catch (e) {
        isEmojiOnly = /^[^a-zA-Z0-9]+$/.test(text);
      }

      if (isEmojiOnly) {
        emojiOnlyCount++;
        reasons.push('Hanya emoji/simbol');
      } else {
        const words = text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .split(/\s+/)
          .filter(Boolean);

        const allGeneric = words.length > 0 && words.every((w) => GENERIC_COMMENT_WORDS.has(w));
        if (allGeneric || (words.length <= 2 && text.length <= 16)) {
          genericCount++;
          reasons.push(allGeneric ? 'Pujian generik/template' : 'Sangat pendek');
        }
      }

      flaggedLines.push({ user, text, reasons });
    });

    const duplicateUserCount = Object.values(userCounts).reduce((sum, c) => sum + (c > 1 ? c - 1 : 0), 0);
    const duplicateTextCount = Object.values(textCounts).reduce((sum, c) => sum + (c > 1 ? c - 1 : 0), 0);

    // Annotate duplicate reasons
    flaggedLines.forEach((item) => {
      if (item.user && userCounts[item.user] > 1) item.reasons.push('Akun berulang');
      const norm = item.text.toLowerCase().replace(/\s+/g, ' ');
      if (textCounts[norm] > 1) item.reasons.push('Teks duplikat');
    });

    const total = lines.length;
    const genericPct = (genericCount / total) * 100;
    const emojiOnlyPct = (emojiOnlyCount / total) * 100;
    const duplicatePct = ((duplicateUserCount + duplicateTextCount) / (total * 1.5)) * 100;

    // Weighted risk score (0–100)
    const rawRisk = genericPct * 0.55 + emojiOnlyPct * 0.7 + Math.min(100, duplicatePct) * 0.6;
    const riskScore = Math.max(0, Math.min(100, Math.round(rawRisk)));

    let status = 'good';
    if (riskScore >= 60) status = 'danger';
    else if (riskScore >= 35) status = 'warn';

    return {
      total,
      genericCount,
      emojiOnlyCount,
      duplicateUserCount,
      duplicateTextCount,
      genericPct,
      emojiOnlyPct,
      duplicatePct: Math.min(100, duplicatePct),
      riskScore,
      status,
      flaggedLines
    };
  }

  /* -------------------- Negotiation Insight -------------------- */

  function buildNegotiationInsight(ctx) {
    const {
      rateCard,
      targetCpv,
      cpvMedian,
      cpvConservative,
      useBrandedDiscount,
      brandedDiscountPct,
      fairPriceMedian,
      fairPriceConservative,
      avgViewsMean,
      avgViewsMedian,
      fakeAudit
    } = ctx;

    const tips = [];
    const activeCpv = useBrandedDiscount ? cpvConservative : cpvMedian;
    const activeFairPrice = useBrandedDiscount ? fairPriceConservative : fairPriceMedian;

    if (avgViewsMean > 0 && avgViewsMedian > 0 && avgViewsMean > avgViewsMedian * 1.35) {
      const gapPct = (((avgViewsMean - avgViewsMedian) / avgViewsMedian) * 100).toFixed(0);
      tips.push(`Mean (${Math.round(avgViewsMean).toLocaleString('id-ID')}) lebih tinggi ${gapPct}% dari Median (${Math.round(avgViewsMedian).toLocaleString('id-ID')}). Gunakan angka Median saat bernegosiasi agar tidak membayar premi untuk 1 video viral.`);
    }

    if (fakeAudit.score !== null && fakeAudit.score < 45) {
      return {
        headline: 'Tunda / Skip Kerja Sama',
        tone: 'danger',
        message: 'Skor keaslian engagement berada di zona risiko tinggi. CPV murah tidak bernilai jika audiensnya didominasi bot atau tidak organik.',
        tips
      };
    }

    if (rateCard <= 0 || avgViewsMedian <= 0) {
      return {
        headline: 'Lengkapi Rate Card & Data Konten',
        tone: 'neutral',
        message: 'Masukkan Rate Card dan minimal beberapa konten aktif untuk mendapatkan rekomendasi harga wajar.',
        tips
      };
    }

    const diffRatio = activeCpv / targetCpv;
    const basisText = useBrandedDiscount ? `Median × ${brandedDiscountPct}% (konservatif branded)` : 'Median Views';

    if (diffRatio <= 1.0) {
      return {
        headline: 'Harga Kompetitif (Deal Worthy)',
        tone: 'good',
        message: `Est. CPV Rp${Math.round(activeCpv).toLocaleString('id-ID')} sudah sesuai atau di bawah target Rp${Math.round(targetCpv).toLocaleString('id-ID')} (basis: ${basisText}).`,
        tips
      };
    }

    if (diffRatio <= 1.35) {
      const overPct = ((diffRatio - 1) * 100).toFixed(0);
      tips.push(`Alternatif selain potong harga: minta bundling mirroring ke IG Reels / Shorts atau tambah 1 IG Story link.`);
      return {
        headline: 'Agak Mahal — Nego Ringan / Bundling',
        tone: 'warn',
        message: `Est. CPV Rp${Math.round(activeCpv).toLocaleString('id-ID')} (+${overPct}% di atas target Rp${Math.round(targetCpv).toLocaleString('id-ID')}). Harga ideal: ±Rp${activeFairPrice.toLocaleString('id-ID')}.`,
        tips
      };
    }

    const overPct = ((diffRatio - 1) * 100).toFixed(0);
    tips.push(`Jadikan data Median Views sebagai dasar negosiasi, atau minta garansi minimum views / whitelist ads selama 30 hari.`);
    return {
      headline: 'Overpriced — Perlu Negosiasi Ketat',
      tone: 'danger',
      message: `Est. CPV Rp${Math.round(activeCpv).toLocaleString('id-ID')} (+${overPct}% di atas target Rp${Math.round(targetCpv).toLocaleString('id-ID')}). Harga wajar: ±Rp${activeFairPrice.toLocaleString('id-ID')} (basis: ${basisText}).`,
      tips
    };
  }

  /* -------------------- Quick Bulk Paste Parser -------------------- */

  function parseBulkPaste(raw) {
    if (!raw || !raw.trim()) return [];
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const results = [];

    const parseNumberToken = (tok) => {
      if (!tok) return 0;
      let s = tok.trim().toLowerCase().replace(/^rp\.?\s*/i, '');
      // Handle suffixes like 50k, 1.2m, 2jt, 3rb
      let mult = 1;
      if (/(jt|m)$/.test(s)) {
        mult = 1e6;
        s = s.replace(/(jt|m)$/, '').trim();
        s = s.replace(',', '.');
      } else if (/(rb|k)$/.test(s)) {
        mult = 1e3;
        s = s.replace(/(rb|k)$/, '').trim();
        s = s.replace(',', '.');
      } else {
        // Strip Indonesian thousands separators (dots) when clearly formatted as thousands
        if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
          s = s.replace(/\./g, '');
        } else if (/^\d{1,3}(,\d{3})+$/.test(s)) {
          s = s.replace(/,/g, '');
        } else {
          s = s.replace(/[^\d.]/g, '');
        }
      }
      const n = parseFloat(s);
      return Number.isFinite(n) && n >= 0 ? Math.round(n * mult) : 0;
    };

    lines.forEach((line, i) => {
      // Skip header lines containing mostly text like "Views\tLikes\tComments"
      if (/^views\b/i.test(line) && !/\d/.test(line)) return;

      let cols;
      if (line.includes('\t')) {
        cols = line.split('\t');
      } else if (line.includes(';')) {
        cols = line.split(';');
      } else if (line.includes('|')) {
        cols = line.split('|');
      } else if (/\s{2,}/.test(line)) {
        cols = line.split(/\s{2,}/);
      } else {
        // Protect decimal commas like "1,2m" or "3,5rb" before splitting CSV commas
        cols = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)(?!\d+\s*(?:jt|rb|k|m)\b)/i);
      }
      cols = cols.map((c) => c.trim()).filter((c) => c !== '');
      if (!cols.length) return;

      // Support: either "Label, Views, Likes, Comments, Shares, Saves" OR "Views, Likes, Comments, Shares, Saves"
      const firstIsText = !/^\d/.test(cols[0]) && cols.length >= 2;
      const offset = firstIsText ? 1 : 0;
      const label = firstIsText ? cols[0] : `Konten ${i + 1}`;
      const views = parseNumberToken(cols[offset]);
      const likes = parseNumberToken(cols[offset + 1]);
      const comments = parseNumberToken(cols[offset + 2]);
      const shares = parseNumberToken(cols[offset + 3]);
      const saves = parseNumberToken(cols[offset + 4]);

      if (views > 0 || likes > 0) {
        results.push({
          label,
          type: 'organic',
          isPinned: false,
          isTooNew: false,
          isBoosted: false,
          views,
          likes,
          comments,
          shares,
          saves
        });
      }
    });

    return results;
  }

  global.KOLEngine = {
    PLATFORM_BENCHMARKS,
    SHORT_FORM_THRESHOLDS,
    INJECTION_PRESETS,
    MANUAL_CHECKS,
    PRESETS,
    analyzeCampaign,
    analyzeCommentText,
    detectContentInjection,
    parseBulkPaste
  };
})(typeof window !== 'undefined' ? window : globalThis);
