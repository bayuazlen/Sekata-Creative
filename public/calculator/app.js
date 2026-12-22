/* =========================================================================
   Sekata Creative KOL Calculator — Application Controller & SVG Renderer
   ========================================================================= */

(function () {
  'use strict';

  const STORAGE_KEY_STATE = 'kolpulse_state_v1';
  const STORAGE_KEY_COMPARE = 'kolpulse_compare_v1';
  const STORAGE_KEY_THEME = 'kolpulse_theme_v1';
  const STORAGE_KEY_YT_KEY = 'sekata_yt_api_key_v1';

  const {
    PLATFORM_BENCHMARKS,
    INJECTION_PRESETS,
    MANUAL_CHECKS,
    PRESETS,
    analyzeCampaign,
    detectContentInjection,
    parseBulkPaste
  } = window.KOLEngine;

  const YT = window.YouTubeAPI;

  /* -------------------- Formatting Helpers -------------------- */

  const fmtInt = (n) => Math.round(Number(n) || 0).toLocaleString('id-ID');
  const fmtRp = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const fmtPct = (n, digits = 2) => (Number(n) || 0).toFixed(digits).replace('.', ',') + '%';
  const fmtCompact = (n) => {
    const v = Number(n) || 0;
    if (v >= 1e6) return (v / 1e6).toFixed(v >= 1e7 ? 1 : 2).replace('.', ',') + 'jt';
    if (v >= 1e3) return (v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace('.', ',') + 'rb';
    return Math.round(v).toString();
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -------------------- State -------------------- */

  function clonePreset(key) {
    const p = PRESETS[key] || PRESETS.viral_bias;
    return {
      activePreset: key,
      profile: { ...p.profile },
      posts: p.posts.map((x) => ({ ...x })),
      manualChecks: { ...(p.manualChecks || {}) },
      commentsSample: p.commentsSample || ''
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.profile && Array.isArray(parsed.posts)) {
          return {
            activePreset: parsed.activePreset || null,
            profile: parsed.profile,
            posts: parsed.posts,
            manualChecks: parsed.manualChecks || {},
            commentsSample: parsed.commentsSample || ''
          };
        }
      }
    } catch (e) { /* ignore */ }
    return clonePreset('viral_bias');
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  function loadCompare() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_COMPARE);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCompare() {
    try {
      localStorage.setItem(STORAGE_KEY_COMPARE, JSON.stringify(compareList));
    } catch (e) { /* ignore */ }
  }

  const STORAGE_KEY_DETECTOR = 'kolpulse_detector_v1';

  function cloneDetectorPreset(key) {
    const p = INJECTION_PRESETS[key] || INJECTION_PRESETS.suntik_views;
    return {
      activePreset: key,
      label: p.label,
      platform: p.platform,
      contentType: p.contentType,
      views: p.views,
      likes: p.likes,
      comments: p.comments,
      shares: p.shares,
      saves: p.saves,
      followers: p.followers,
      baselineViews: p.baselineViews,
      savesSharesUnknown: Boolean(p.savesSharesUnknown),
      signals: { ...(p.signals || {}) },
      commentsText: p.commentsText || ''
    };
  }

  function loadDetectorState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DETECTOR);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && 'views' in parsed) {
          return {
            ...cloneDetectorPreset('suntik_views'),
            ...parsed,
            signals: { ...(parsed.signals || {}) }
          };
        }
      }
    } catch (e) { /* ignore */ }
    return cloneDetectorPreset('suntik_views');
  }

  function saveDetectorState() {
    try {
      localStorage.setItem(STORAGE_KEY_DETECTOR, JSON.stringify(detectorState));
    } catch (e) { /* ignore */ }
  }

  let state = loadState();
  let detectorState = loadDetectorState();
  let compareList = loadCompare();
  let lastAnalysis = null;
  let toastTimer = null;

  /* -------------------- DOM Refs -------------------- */

  const $ = (id) => document.getElementById(id);

  const elHandle = $('inputHandle');
  const elPlatform = $('inputPlatform');
  const elFollowers = $('inputFollowers');
  const elRateCard = $('inputRateCard');
  const elTargetCpv = $('inputTargetCpv');
  const elSampleLimit = $('inputSampleLimit');
  const elBtnApplyCalc = $('btnApplyCalc');
  const elOverviewPlaceholder = $('overviewPlaceholder');
  const elOverviewResults = $('overviewResults');

  let overviewVisible = false;
  let isDirtySinceEnter = false;
  let detectedInfo = null;
  let isFetchingLive = false;

  function detectUsernameAndPlatform(rawValue) {
    const raw = String(rawValue || '').trim();
    if (!raw) return null;

    // TikTok URL
    const ttMatch = raw.match(/tiktok\.com\/@([A-Za-z0-9._-]+)/i);
    if (ttMatch) {
      return { handle: '@' + ttMatch[1], platform: 'tiktok', platformName: 'TikTok', fromUrl: true };
    }

    // Instagram URL
    const igMatch = raw.match(/instagram\.com\/(?!reel|reels|p|tv|explore|stories)([A-Za-z0-9._]+)/i);
    if (igMatch) {
      return { handle: '@' + igMatch[1], platform: 'ig_reels', platformName: 'Instagram Reels', fromUrl: true };
    }

    // YouTube URL
    const ytMatch = raw.match(/youtube\.com\/@([A-Za-z0-9._-]+)/i);
    if (ytMatch) {
      return { handle: '@' + ytMatch[1], platform: 'yt_shorts', platformName: 'YouTube Shorts', fromUrl: true };
    }

    // Plain username (e.g. @nadia.skincare or nadia.skincare)
    const cleaned = raw.replace(/^@+/, '').trim();
    if (/^[A-Za-z0-9._-]{2,40}$/.test(cleaned)) {
      const bench = PLATFORM_BENCHMARKS[state.profile.platform];
      return {
        handle: '@' + cleaned,
        platform: state.profile.platform,
        platformName: bench ? bench.label : state.profile.platform,
        fromUrl: false
      };
    }

    return null;
  }

  function syncOverviewVisibility() {
    if (elOverviewPlaceholder) elOverviewPlaceholder.hidden = overviewVisible;
    if (elOverviewResults) elOverviewResults.hidden = !overviewVisible;
    if (elBtnApplyCalc) {
      elBtnApplyCalc.classList.toggle('btn-enter-dirty', isDirtySinceEnter);
    }
  }

  async function applyEnterCalculation(triggerToast = true) {
    if (isFetchingLive) return;

    const detected = detectUsernameAndPlatform(elHandle.value);
    if (detected) {
      detectedInfo = detected;
      elHandle.value = detected.handle;
      state.profile.handle = detected.handle;
      if (detected.fromUrl && detected.platform !== state.profile.platform) {
        state.profile.platform = detected.platform;
        elPlatform.value = detected.platform;
        const bench = PLATFORM_BENCHMARKS[detected.platform];
        if (bench && !elTargetCpv.value) {
          state.profile.targetCpv = bench.defaultTargetCpv;
          elTargetCpv.value = bench.defaultTargetCpv;
        }
      }
    } else {
      detectedInfo = null;
      state.profile.handle = elHandle.value.trim();
    }

    if (elSampleLimit) {
      state.profile.sampleLimit = elSampleLimit.value;
    }

    const canTryLive =
      !state.activePreset &&
      detected &&
      ['tiktok', 'ig_reels', 'ig_feed'].includes(detected.platform);

    if (canTryLive) {
      isFetchingLive = true;
      const origHtml = elBtnApplyCalc ? elBtnApplyCalc.innerHTML : '<span>Enter</span>';
      if (elBtnApplyCalc) {
        elBtnApplyCalc.disabled = true;
        elBtnApplyCalc.innerHTML = '<span>Menarik...</span>';
      }
      showToast(`Menarik data live ${detected.handle} (${detected.platformName})...`);

      try {
        const res = await fetch('/api/fetch-kol', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            handle: detected.handle,
            platform: detected.platform,
            limit: state.profile.sampleLimit || 'all',
          }),
        });
        const data = await res.json().catch(() => null);

        if (res.ok && data && Array.isArray(data.posts) && data.posts.length > 0) {
          const bench = PLATFORM_BENCHMARKS[data.platform || detected.platform];
          state.profile = {
            ...state.profile,
            handle: data.handle || detected.handle,
            platform: data.platform || detected.platform,
            followers: Number(data.followers) || state.profile.followers,
            targetCpv: state.profile.targetCpv || (bench ? bench.defaultTargetCpv : 50),
          };
          state.posts = data.posts;
          state.commentsSample = data.commentsText || '';
          state.manualChecks = {};
          syncProfileInputs();
          overviewVisible = true;
          isDirtySinceEnter = false;
          syncOverviewVisibility();
          computeAndRender({ rebuildTable: true });
          switchTab('overview');
          showToast(
            `Berhasil menarik ${data.posts.length} video live untuk ${state.profile.handle}${data.cached ? ' (cache)' : ''}.`,
          );
          return;
        }

        if (data?.code === 'TOKEN_MISSING' || res.status === 501 || res.status === 404) {
          if (data?.error) {
            showToast(`${data.error} Menampilkan data yang ada.`);
          } else {
            showToast('APIFY_TOKEN belum diatur. Menampilkan data yang ada.');
          }
        } else {
          showToast(data?.error || 'Gagal menarik data live. Menampilkan data yang ada.');
        }
      } catch {
        showToast('Tidak dapat menghubungi /api/fetch-kol. Menampilkan data yang ada.');
      } finally {
        isFetchingLive = false;
        if (elBtnApplyCalc) {
          elBtnApplyCalc.disabled = false;
          elBtnApplyCalc.innerHTML = origHtml;
        }
      }
    }

    overviewVisible = true;
    isDirtySinceEnter = false;
    syncOverviewVisibility();
    computeAndRender({ rebuildTable: true });
    switchTab('overview');

    if (triggerToast && !canTryLive) {
      const label = detected
        ? `${detected.handle} (${detected.platformName})`
        : state.profile.handle || 'data saat ini';
      const sampleText =
        state.profile.sampleLimit && state.profile.sampleLimit !== 'all'
          ? `${state.profile.sampleLimit} video`
          : 'seluruh video';
      showToast(`Ringkasan dihitung untuk ${label} · ${sampleText}.`);
    }
  }
  const elToggleDiscount = $('toggleBrandedDiscount');
  const elDiscountRange = $('inputBrandedDiscount');
  const elDiscountVal = $('brandedDiscountVal');
  const elDiscountRow = $('brandedDiscountRow');
  const elActualCost = $('inputActualCost');
  const elActualViews = $('inputActualViews');
  const elCommentsSample = $('inputCommentsSample');
  const elPostsBody = $('postsTableBody');
  const elTooltip = $('chartTooltip');

  /* -------------------- Toast -------------------- */

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* -------------------- Theme -------------------- */

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  }

  const IS_EMBEDDED = window.location.search.includes('embedded=1');
  const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else if (IS_EMBEDDED) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  /* -------------------- Sync Profile Inputs -------------------- */

  function syncProfileInputs() {
    const p = state.profile;
    elHandle.value = p.handle || '';
    elPlatform.value = p.platform || 'tiktok';
    elFollowers.value = p.followers || '';
    elRateCard.value = p.rateCard || '';
    elTargetCpv.value = p.targetCpv || '';
    if (elSampleLimit) elSampleLimit.value = p.sampleLimit || 'all';
    elToggleDiscount.checked = Boolean(p.useBrandedDiscount);
    elDiscountRange.value = p.brandedDiscount || 80;
    elDiscountVal.textContent = (p.brandedDiscount || 80) + '%';
    elDiscountRow.classList.toggle('disabled', !p.useBrandedDiscount);
    elActualCost.value = p.actualCost || '';
    elActualViews.value = p.actualViews || '';
    elCommentsSample.value = state.commentsSample || '';

    document.querySelectorAll('.btn-chip[data-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === state.activePreset);
    });
  }

  /* -------------------- Render All -------------------- */

  function computeAndRender(options = { rebuildTable: true }) {
    saveState();
    const rawLimit = (state.profile && state.profile.sampleLimit) || 'all';
    const numericLimit = rawLimit === 'all' ? null : Number(rawLimit);
    const sampledPosts =
      numericLimit && numericLimit > 0
        ? state.posts.slice(0, numericLimit)
        : state.posts;

    const res = analyzeCampaign(
      state.profile,
      sampledPosts,
      state.manualChecks,
      state.commentsSample
    );
    res.totalStoredPosts = state.posts.length;
    res.sampleLimit = rawLimit;
    lastAnalysis = res;

    renderProfilePills(res);
    renderTabBadges(res);
    renderKpis(res);
    renderViewsChart(res);
    renderOrganicBrandedStats(res);
    renderNegotiation(res);
    renderActualCpv(res);
    renderInteractionBreakdown(res);
    renderAuditHero(res);
    renderAutoChecks(res);
    renderFlaggedPosts(res);
    renderManualChecks();
    renderCommentAudit(res);
    renderCompare();

    if (options.rebuildTable) {
      renderPostsTable(res);
    } else {
      updatePostsTableComputedCells(res);
    }
  }

  function renderProfilePills(res) {
    const container = $('profileSummaryPills');
    const pills = [
      `<span class="pill primary">${escapeHtml(res.benchmark.label)}</span>`,
      `<span class="pill">${res.activeCount} konten aktif${res.excludedCount ? ` · ${res.excludedCount} dikecualikan` : ''}</span>`
    ];
    if (detectedInfo) {
      pills.push(`<span class="pill good">Terdeteksi: ${escapeHtml(detectedInfo.handle)}</span>`);
    }
    if (res.sampleLimit && res.sampleLimit !== 'all' && res.totalStoredPosts > Number(res.sampleLimit)) {
      pills.push(`<span class="pill primary">Sampel: ${res.sampleLimit} dari ${res.totalStoredPosts} video</span>`);
    } else if (res.sampleLimit && res.sampleLimit !== 'all') {
      pills.push(`<span class="pill">Sampel: ${res.sampleLimit} video (tersedia ${res.totalStoredPosts})</span>`);
    }
    if (isDirtySinceEnter && overviewVisible) {
      pills.push('<span class="pill warn">Perubahan belum diterapkan — klik Enter</span>');
    }
    if (res.outlierCount > 0) {
      pills.push(`<span class="pill warn">${res.outlierCount} outlier terdeteksi</span>`);
    }
    if (res.fakeAudit.score !== null) {
      pills.push(`<span class="pill ${res.fakeAudit.tone}">Keaslian: ${res.fakeAudit.score}/100</span>`);
    }
    container.innerHTML = pills.join('');
  }

  function renderTabBadges(res) {
    const auditBadge = $('tabAuditBadge');
    if (res.fakeAudit.score === null) {
      auditBadge.textContent = '--';
      auditBadge.className = 'tab-badge';
    } else {
      auditBadge.textContent = `${res.fakeAudit.score}`;
      auditBadge.className = `tab-badge ${res.fakeAudit.tone}`;
    }
    $('tabPostsBadge').textContent = res.posts.length;
    $('tabCompareBadge').textContent = compareList.length;
  }

  function renderKpis(res) {
    const useDisc = Boolean(state.profile.useBrandedDiscount);
    const primaryCpv = useDisc ? res.cpvConservative : res.cpvMedian;
    const cpvTone = primaryCpv <= 0 ? '' : primaryCpv <= res.targetCpv ? 'good' : primaryCpv <= res.targetCpv * 1.35 ? 'warn' : 'danger';
    const cpvLabel = primaryCpv <= 0
      ? 'Belum ada data'
      : primaryCpv <= res.targetCpv
        ? 'Di bawah target'
        : `+${Math.round(((primaryCpv / res.targetCpv) - 1) * 100)}% vs target`;

    const score = res.fakeAudit.score;
    const scoreBadge = score === null ? '' : `<span class="pill ${res.fakeAudit.tone}">${escapeHtml(res.fakeAudit.tone === 'good' ? 'Sehat' : res.fakeAudit.tone === 'warn' ? 'Cek Lanjut' : 'Risiko Tinggi')}</span>`;

    $('kpiGrid').innerHTML = `
      <div class="kpi-card highlight">
        <div class="kpi-top">
          <span class="kpi-label">Median Views (Acuan Nego)</span>
          <span class="pill primary">Direkomendasikan</span>
        </div>
        <div class="kpi-value">${res.activeCount ? fmtInt(res.avgViewsMedian) : '—'}</div>
        <div class="kpi-meta">
          <span>Trimmed Mean: <strong>${res.activeCount ? fmtInt(res.avgViewsTrimmed) : '—'}</strong></span>
          <span>Mean (Bias Viral): <strong>${res.activeCount ? fmtInt(res.avgViewsMean) : '—'}</strong>${res.excludedCount ? ` · Raw: ${fmtInt(res.rawMeanViews)}` : ''}</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Est. Cost Per View (CPV)</span>
          ${primaryCpv > 0 ? `<span class="pill ${cpvTone}">${cpvLabel}</span>` : ''}
        </div>
        <div class="kpi-value">${primaryCpv > 0 ? fmtRp(primaryCpv) : '—'}</div>
        <div class="kpi-meta">
          <span>${useDisc ? `Basis: Median × ${state.profile.brandedDiscount}%` : 'Basis: Median Views'} · Target: <strong>${fmtRp(res.targetCpv)}</strong></span>
          <span>CPV Mean: <strong>${res.cpvMean > 0 ? fmtRp(res.cpvMean) : '—'}</strong> · Trimmed: <strong>${res.cpvTrimmed > 0 ? fmtRp(res.cpvTrimmed) : '—'}</strong></span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Engagement Rate (ER)</span>
          <span class="pill ${res.erStatus.tone === 'neutral' ? '' : res.erStatus.tone}">${escapeHtml(res.erStatus.label)}</span>
        </div>
        <div class="kpi-value">${res.activeCount ? fmtPct(res.erByViewsAggregate) : '—'}</div>
        <div class="kpi-meta">
          <span>ER by Views (Median/post): <strong>${res.activeCount ? fmtPct(res.erByViewsMedian) : '—'}</strong></span>
          <span>ER by Followers: <strong>${res.activeCount && state.profile.followers > 0 ? fmtPct(res.erByFollowersAggregate) : '—'}</strong></span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Skor Keaslian Audiens</span>
          ${scoreBadge}
        </div>
        <div class="kpi-value">${score !== null ? `${score}<span style="font-size:1rem;font-weight:600;color:var(--text-muted)">/100</span>` : '—'}</div>
        <div class="kpi-meta">
          <span>${res.fakeAudit.flaggedPostsCount} konten punya rasio anomali</span>
          <span>Saves+Shares: <strong>${res.activeCount ? fmtPct(res.saveSharePctOfTotalEng, 1) : '—'}</strong> dari total interaksi</span>
        </div>
      </div>
    `;
  }

  /* -------------------- SVG Views Chart -------------------- */

  function renderViewsChart(res) {
    const box = $('viewsChartBox');
    const posts = res.posts.filter((p) => p.views > 0);
    if (!posts.length) {
      box.innerHTML = `<div class="empty-state">Belum ada data views. Tambahkan konten di tab <strong>Data Konten</strong> atau muat contoh di atas.</div>`;
      return;
    }

    const W = 720;
    const H = 290;
    const pad = { top: 22, right: 86, bottom: 44, left: 56 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;

    const maxView = Math.max(
      ...posts.map((p) => p.views),
      res.avgViewsMean,
      res.avgViewsMedian,
      res.avgViewsTrimmed,
      100
    ) * 1.12;

    const yOf = (val) => pad.top + chartH - (val / maxView) * chartH;

    // Grid lines
    const ticks = 4;
    let gridSvg = '';
    for (let i = 0; i <= ticks; i++) {
      const val = (maxView / ticks) * i;
      const y = yOf(val);
      gridSvg += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="${i === 0 ? '' : '3 3'}" />
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${fmtCompact(val)}</text>
      `;
    }

    // Bars
    const gap = Math.max(4, Math.min(12, chartW / posts.length * 0.22));
    const barW = Math.max(8, (chartW - gap * (posts.length - 1)) / posts.length);

    let barsSvg = '';
    posts.forEach((p, i) => {
      const x = pad.left + i * (barW + gap);
      const y = yOf(p.views);
      const h = Math.max(2, pad.top + chartH - y);

      let fill = 'var(--bar-active)';
      if (p.excluded) fill = 'var(--bar-excluded)';
      else if (p.isOutlier && p.outlierType === 'high') fill = 'var(--bar-outlier)';
      else if (p.type === 'branded') fill = 'var(--bar-branded)';

      const shortLbl = `K${p._idx + 1}`;
      barsSvg += `
        <rect class="chart-bar"
          data-post-idx="${p._idx}"
          x="${x}" y="${y}" width="${barW}" height="${h}" rx="5" fill="${fill}" />
        <text x="${x + barW / 2}" y="${H - 22}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)" font-weight="600">${shortLbl}</text>
      `;
    });

    // Reference lines (avoid overlapping label collisions gently)
    const refLines = [];
    if (res.activeCount > 0) {
      refLines.push({ label: `Mean ${fmtCompact(res.avgViewsMean)}`, val: res.avgViewsMean, color: 'var(--danger)', dash: '5 4' });
      refLines.push({ label: `Trim ${fmtCompact(res.avgViewsTrimmed)}`, val: res.avgViewsTrimmed, color: 'var(--cyan)', dash: '4 3' });
      refLines.push({ label: `Med ${fmtCompact(res.avgViewsMedian)}`, val: res.avgViewsMedian, color: 'var(--good)', dash: '' });
    }
    // Sort by y ascending and nudge labels if too close
    const refWithY = refLines.map((r) => ({ ...r, y: yOf(r.val), ly: yOf(r.val) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < refWithY.length; i++) {
      if (refWithY[i].ly - refWithY[i - 1].ly < 14) {
        refWithY[i].ly = refWithY[i - 1].ly + 14;
      }
    }

    let refsSvg = '';
    refWithY.forEach((r) => {
      refsSvg += `
        <line x1="${pad.left}" y1="${r.y}" x2="${W - pad.right}" y2="${r.y}" stroke="${r.color}" stroke-width="2" ${r.dash ? `stroke-dasharray="${r.dash}"` : ''} />
        <text x="${W - pad.right + 6}" y="${r.ly + 4}" font-size="10.5" font-weight="700" fill="${r.color}">${r.label}</text>
      `;
    });

    // Color legend caption below chart
    const captionSvg = `
      <g transform="translate(${pad.left}, ${H - 6})">
        <rect x="0" y="-8" width="9" height="9" rx="2" fill="var(--bar-active)"/><text x="13" y="0" font-size="10" fill="var(--text-muted)">Organic</text>
        <rect x="64" y="-8" width="9" height="9" rx="2" fill="var(--bar-branded)"/><text x="77" y="0" font-size="10" fill="var(--text-muted)">Branded</text>
        <rect x="132" y="-8" width="9" height="9" rx="2" fill="var(--bar-outlier)"/><text x="145" y="0" font-size="10" fill="var(--text-muted)">Outlier</text>
        <rect x="194" y="-8" width="9" height="9" rx="2" fill="var(--bar-excluded)"/><text x="207" y="0" font-size="10" fill="var(--text-muted)">Dikecualikan</text>
      </g>
    `;

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik distribusi views per konten">${gridSvg}${barsSvg}${refsSvg}${captionSvg}</svg>`;

    // Attach hover tooltip listeners
    box.querySelectorAll('.chart-bar').forEach((bar) => {
      bar.addEventListener('mousemove', (e) => {
        const idx = Number(bar.dataset.postIdx);
        const p = res.posts[idx];
        if (!p) return;
        const statusTags = [];
        if (p.isPinned) statusTags.push('Pinned');
        if (p.isTooNew) statusTags.push('<48 jam');
        if (p.isBoosted) statusTags.push('Boosted/Ads');
        if (p.isOutlier) statusTags.push('Outlier');
        elTooltip.innerHTML = `
          <strong>K${idx + 1}: ${escapeHtml(p.label || 'Konten')}</strong>
          <div>Tipe: ${p.type === 'branded' ? 'Branded' : 'Organic'}${statusTags.length ? ` · ${statusTags.join(', ')}` : ''}</div>
          <div>Views: ${fmtInt(p.views)}</div>
          <div>Likes: ${fmtInt(p.likes)} · Komentar: ${fmtInt(p.comments)}</div>
          <div>Shares: ${fmtInt(p.shares)} · Saves: ${fmtInt(p.saves)}</div>
          <div>ER/Views: ${fmtPct(p.erByViews)}</div>
        `;
        elTooltip.hidden = false;
        const tw = elTooltip.offsetWidth || 220;
        const left = Math.min(window.innerWidth - tw - 14, e.clientX + 14);
        const top = Math.max(12, e.clientY - elTooltip.offsetHeight - 12);
        elTooltip.style.left = left + 'px';
        elTooltip.style.top = top + 'px';
      });
      bar.addEventListener('mouseleave', () => {
        elTooltip.hidden = true;
      });
    });
  }

  function renderOrganicBrandedStats(res) {
    const box = $('organicBrandedBox');
    const dropText = res.brandedDropPct === null
      ? 'Perlu kedua tipe'
      : res.brandedDropPct >= 0
        ? `-${res.brandedDropPct.toFixed(1).replace('.', ',')}% views`
        : `+${Math.abs(res.brandedDropPct).toFixed(1).replace('.', ',')}% views`;

    const dropColor = res.brandedDropPct === null
      ? ''
      : res.brandedDropPct > 35
        ? 'color:var(--danger)'
        : res.brandedDropPct > 15
          ? 'color:var(--warn)'
          : 'color:var(--good)';

    box.innerHTML = `
      <div class="mini-stat">
        <div class="mini-stat-label">Median Organic (${res.organicCount} konten)</div>
        <div class="mini-stat-val">${res.organicCount ? fmtInt(res.organicMedian) : '—'}</div>
      </div>
      <div class="mini-stat">
        <div class="mini-stat-label">Median Branded (${res.brandedCount} konten)</div>
        <div class="mini-stat-val">${res.brandedCount ? fmtInt(res.brandedMedian) : '—'}</div>
      </div>
      <div class="mini-stat">
        <div class="mini-stat-label">Selisih Branded vs Organic</div>
        <div class="mini-stat-val" style="${dropColor}">${dropText}</div>
      </div>
    `;
  }

  function renderNegotiation(res) {
    const n = res.negotiation;
    const tipsHtml = n.tips && n.tips.length
      ? `<ul class="nego-tips">${n.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`
      : '';

    $('negotiationCard').innerHTML = `
      <div class="card-head compact">
        <div>
          <h2 class="card-title">Rekomendasi Harga &amp; Negosiasi</h2>
          <p class="card-sub">Berdasarkan Median Views &amp; Target CPV (${fmtRp(res.targetCpv)}).</p>
        </div>
      </div>
      <div class="nego-banner ${n.tone === 'neutral' ? '' : n.tone}">
        <div class="nego-headline">${escapeHtml(n.headline)}</div>
        <p class="nego-msg">${escapeHtml(n.message)}</p>
      </div>
      <div class="fair-price-grid">
        <div class="mini-stat">
          <div class="mini-stat-label">Harga Wajar (Median)</div>
          <div class="mini-stat-val">${res.fairPriceMedian > 0 ? fmtRp(res.fairPriceMedian) : '—'}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Konservatif (${state.profile.brandedDiscount || 80}%)</div>
          <div class="mini-stat-val">${res.fairPriceConservative > 0 ? fmtRp(res.fairPriceConservative) : '—'}</div>
        </div>
      </div>
      ${tipsHtml}
    `;
  }

  function renderActualCpv(res) {
    const box = $('actualCpvResult');
    if (res.actualCpv <= 0) {
      box.innerHTML = `<span class="muted">Isi biaya &amp; views aktual untuk membandingkan realisasi vs estimasi CPV.</span>`;
      return;
    }
    const diff = res.cpvMedian > 0 ? ((res.actualCpv - res.cpvMedian) / res.cpvMedian) * 100 : null;
    const tone = res.actualCpv <= res.targetCpv ? 'good' : res.actualCpv <= res.targetCpv * 1.25 ? 'warn' : 'danger';
    const diffHtml = diff === null
      ? ''
      : `<span class="pill ${tone}">${diff <= 0 ? '' : '+'}${diff.toFixed(0)}% vs est. median</span>`;
    box.innerHTML = `
      <div>
        <div class="muted" style="font-size:0.72rem;font-weight:600;">Actual CPV</div>
        <div style="font-size:1.15rem;font-weight:800;font-variant-numeric:tabular-nums;">${fmtRp(res.actualCpv)}<span style="font-size:0.78rem;font-weight:500;color:var(--text-muted)">/view</span></div>
      </div>
      ${diffHtml}
    `;
  }

  function renderInteractionBreakdown(res) {
    const box = $('interactionBreakdown');
    const total = res.totalInteractions;
    if (!total) {
      box.innerHTML = `<div class="muted">Belum ada data interaksi pada sampel aktif.</div>`;
      return;
    }
    const items = [
      { label: 'Likes', val: res.totalLikes, color: 'var(--bar-active)' },
      { label: 'Saves (Niat Kembali)', val: res.totalSaves, color: 'var(--bar-branded)' },
      { label: 'Shares (Viralitas)', val: res.totalShares, color: 'var(--cyan)' },
      { label: 'Comments (Diskusi)', val: res.totalComments, color: 'var(--bar-outlier)' }
    ];
    box.innerHTML = items.map((it) => {
      const pct = (it.val / total) * 100;
      return `
        <div class="bar-row">
          <div class="bar-row-head">
            <span>${it.label}</span>
            <span class="num">${fmtInt(it.val)} (${fmtPct(pct, 1)})</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${it.color};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  /* -------------------- Fake Engagement Audit Tab -------------------- */

  function renderAuditHero(res) {
    const a = res.fakeAudit;
    const score = a.score === null ? 0 : a.score;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const strokeColor = a.tone === 'good'
      ? 'var(--good)'
      : a.tone === 'warn'
        ? 'var(--warn)'
        : a.tone === 'danger'
          ? 'var(--danger)'
          : 'var(--border-strong)';

    const gaugeSvg = `
      <svg width="156" height="156" viewBox="0 0 156 156" role="img" aria-label="Skor keaslian audiens ${score} dari 100">
        <circle cx="78" cy="78" r="${radius}" fill="none" stroke="var(--surface-2)" stroke-width="13" />
        <circle cx="78" cy="78" r="${radius}" fill="none" stroke="${strokeColor}" stroke-width="13"
          stroke-linecap="round"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${a.score === null ? circumference : offset}"
          transform="rotate(-90 78 78)" />
        <text x="78" y="75" text-anchor="middle" font-size="34" font-weight="800" fill="var(--text)" class="gauge-num">${a.score === null ? '--' : a.score}</text>
        <text x="78" y="96" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--text-muted)">SKOR / 100</text>
      </svg>
    `;

    $('auditHeroCard').innerHTML = `
      <div class="gauge-wrap">${gaugeSvg}</div>
      <div>
        <div class="audit-hero-title">
          <h2>${escapeHtml(a.verdict)}</h2>
          <span class="pill ${a.tone === 'neutral' ? '' : a.tone}">${a.score === null ? 'Menunggu Data' : a.tone === 'good' ? 'Aman Dilanjutkan' : a.tone === 'warn' ? 'Wajib Verifikasi Insight' : 'Waspada Manipulasi'}</span>
        </div>
        <p class="audit-hero-summary">${escapeHtml(a.summary)}</p>
        <div class="audit-stats-row">
          <span class="pill">${a.flaggedPostsCount} konten anomali</span>
          ${a.manualPenalty > 0 ? `<span class="pill danger">Penalti Checklist: -${a.manualPenalty}</span>` : ''}
          ${a.commentPenalty > 0 ? `<span class="pill danger">Penalti Komentar: -${a.commentPenalty}</span>` : ''}
          <span class="pill">Platform: ${escapeHtml(res.benchmark.label)}</span>
        </div>
      </div>
    `;
  }

  function renderAutoChecks(res) {
    const box = $('autoChecksList');
    if (!res.fakeAudit.checks.length) {
      box.innerHTML = `<div class="empty-state">Masukkan data konten untuk melihat hasil deteksi otomatis.</div>`;
      return;
    }
    box.innerHTML = res.fakeAudit.checks.map((c) => `
      <div class="check-item ${c.status}">
        <div>
          <div class="check-title">${escapeHtml(c.title)}</div>
          <div class="check-note">${escapeHtml(c.note)}</div>
        </div>
        <div class="check-right">
          <div class="check-val">${escapeHtml(c.value)}</div>
          ${c.penalty > 0 ? `<div class="check-penalty">-${c.penalty} poin</div>` : `<div style="font-size:0.72rem;font-weight:700;color:var(--good);">OK</div>`}
        </div>
      </div>
    `).join('');
  }

  function renderFlaggedPosts(res) {
    const box = $('flaggedPostsBox');
    const flagged = res.posts.filter(
      (p) => !p.excluded && ((p.flags && p.flags.length > 0) || (p.injection && p.injection.overallRisk >= 35))
    );
    if (!flagged.length) {
      box.innerHTML = `<div class="pill good" style="padding:8px 12px;">Tidak ada konten aktif dengan rasio anomali berat.</div>`;
      return;
    }
    box.innerHTML = `<div class="check-list">${flagged.map((p) => {
      const inj = p.injection;
      const isDanger = (p.flags && p.flags.some((f) => f.level === 'danger')) || (inj && inj.tone === 'danger');
      const tagHtml = inj && inj.primaryType !== 'organic' && inj.primaryType !== 'none'
        ? `<span class="pill ${inj.tone}" style="margin-left:6px;">${escapeHtml(inj.shortTag)}</span>`
        : '';
      const notes = (p.flags && p.flags.length)
        ? p.flags.map((f) => `<div class="check-note">• ${escapeHtml(f.text)}</div>`).join('')
        : (inj ? [...inj.reasons.views, ...inj.reasons.likes, ...inj.reasons.comments].slice(0, 2).map((t) => `<div class="check-note">• ${escapeHtml(t)}</div>`).join('') : '');
      return `
      <div class="check-item ${isDanger ? 'danger' : 'warn'}">
        <div>
          <div class="check-title">K${p._idx + 1}: ${escapeHtml(p.label || 'Konten')}${tagHtml}</div>
          ${notes}
        </div>
        <div class="check-right" style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
          <div class="check-val">${fmtCompact(p.views)} views</div>
          <div class="muted" style="font-size:0.72rem;">ER ${fmtPct(p.erByViews)}</div>
          <button type="button" class="btn-link" data-inspect-post="${p._idx}">Bedah Detail →</button>
        </div>
      </div>`;
    }).join('')}</div>`;

    box.querySelectorAll('[data-inspect-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.inspectPost);
        const post = state.posts[idx];
        if (!post) return;
        const shortPlat = ['tiktok', 'ig_reels', 'yt_shorts'].includes(state.profile.platform)
          ? state.profile.platform
          : 'tiktok';
        detectorState = {
          activePreset: null,
          label: post.label || `K${idx + 1}`,
          platform: shortPlat,
          contentType: post.type === 'branded' ? 'branded' : 'organic',
          views: Number(post.views) || 0,
          likes: Number(post.likes) || 0,
          comments: Number(post.comments) || 0,
          shares: Number(post.shares) || 0,
          saves: Number(post.saves) || 0,
          followers: Number(state.profile.followers) || 0,
          baselineViews: lastAnalysis ? Math.round(lastAnalysis.avgViewsMedian) : 0,
          savesSharesUnknown: false,
          signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: false },
          commentsText: ''
        };
        syncDetectorInputs();
        renderDetector();
        switchTab('detector');
        showToast(`Konten K${idx + 1} dimuat ke Detektor Suntik Konten.`);
      });
    });
  }

  function renderManualChecks() {
    const box = $('manualChecksBox');
    box.innerHTML = MANUAL_CHECKS.map((item) => {
      const checked = Boolean(state.manualChecks[item.id]);
      return `
        <label class="manual-check-item ${checked ? 'checked' : ''}">
          <input type="checkbox" data-manual-check="${item.id}" ${checked ? 'checked' : ''}>
          <div>
            <div class="manual-check-label">${escapeHtml(item.label)} <span class="muted">(-${item.penalty})</span></div>
            <div class="manual-check-hint">${escapeHtml(item.hint)}</div>
          </div>
        </label>
      `;
    }).join('');

    box.querySelectorAll('input[data-manual-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.manualChecks[cb.dataset.manualCheck] = cb.checked;
        computeAndRender({ rebuildTable: false });
      });
    });
  }

  function renderCommentAudit(res) {
    const box = $('commentAuditResult');
    const c = res.commentAudit;
    if (c.status === 'empty') {
      box.innerHTML = `<p class="muted" style="margin:6px 0 0;">Tempel sampel komentar untuk mendeteksi komentar bot/emoji/pod secara otomatis.</p>`;
      return;
    }

    const statusText = c.status === 'good' ? 'Terlihat Alami' : c.status === 'warn' ? 'Cukup Generik' : 'Risiko Bot / Pod Tinggi';
    const preview = c.flaggedLines
      .filter((l) => l.reasons.length > 0)
      .slice(0, 12)
      .map((l) => `
        <div class="comment-line">
          <span>${l.user ? `<strong>${escapeHtml(l.user)}:</strong> ` : ''}${escapeHtml(l.text)}</span>
          <span class="pill warn" style="font-size:0.68rem;padding:1px 6px;">${escapeHtml(l.reasons.join(', '))}</span>
        </div>
      `).join('');

    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
        <span style="font-size:0.82rem;font-weight:700;">Hasil Audit ${c.total} Komentar</span>
        <span class="pill ${c.status}">Risiko: ${c.riskScore}/100 · ${statusText}</span>
      </div>
      <div class="comment-metrics">
        <div class="mini-stat"><div class="mini-stat-label">Pujian Generik</div><div class="mini-stat-val">${fmtPct(c.genericPct, 0)}</div></div>
        <div class="mini-stat"><div class="mini-stat-label">Hanya Emoji</div><div class="mini-stat-val">${fmtPct(c.emojiOnlyPct, 0)}</div></div>
        <div class="mini-stat"><div class="mini-stat-label">Akun Berulang</div><div class="mini-stat-val">${c.duplicateUserCount}</div></div>
        <div class="mini-stat"><div class="mini-stat-label">Teks Duplikat</div><div class="mini-stat-val">${c.duplicateTextCount}</div></div>
      </div>
      ${preview ? `<div class="comment-lines-preview">${preview}</div>` : `<div class="pill good">Tidak ditemukan pola spam/template menonjol.</div>`}
    `;
  }

  /* -------------------- Data Posts Table -------------------- */

  function buildStatusBadges(p) {
    const tags = [];
    if (p.excluded) {
      tags.push('<span class="pill">Excluded</span>');
    } else if (p.injection && p.injection.overallRisk >= 35 && p.injection.primaryType !== 'organic' && p.injection.primaryType !== 'none') {
      const tip = [...p.injection.reasons.views, ...p.injection.reasons.likes, ...p.injection.reasons.comments].join(' | ');
      tags.push(`<span class="pill ${p.injection.tone}" title="${escapeHtml(tip)}">${escapeHtml(p.injection.shortTag)}</span>`);
    } else if (p.flags && p.flags.length) {
      tags.push(`<span class="pill danger" title="${escapeHtml(p.flags.map((f) => f.text).join(' | '))}">Anomali</span>`);
    } else if (p.isOutlier) {
      tags.push(`<span class="pill warn">Outlier</span>`);
    } else if (p.views > 0) {
      tags.push(`<span class="pill good">Aktif</span>`);
    } else {
      tags.push(`<span class="pill">Kosong</span>`);
    }
    return tags.join(' ');
  }

  function renderPostsTable(res) {
    if (!res.posts.length) {
      elPostsBody.innerHTML = `<tr><td colspan="12" style="text-align:center;padding:24px;color:var(--text-muted);">Belum ada data konten. Klik <strong>+ Tambah Konten</strong> atau <strong>Paste Cepat</strong>.</td></tr>`;
      return;
    }

    elPostsBody.innerHTML = res.posts.map((p, idx) => {
      const rowCls = [
        p.excluded ? 'row-excluded' : '',
        !p.excluded && p.flags && p.flags.length ? 'row-flagged' : '',
        !p.excluded && p.isOutlier ? 'row-outlier' : ''
      ].filter(Boolean).join(' ');

      return `
        <tr data-row-idx="${idx}" class="${rowCls}">
          <td class="muted" style="font-weight:700;">K${idx + 1}</td>
          <td><input type="text" data-field="label" value="${escapeHtml(p.label || '')}" placeholder="Judul konten..."></td>
          <td>
            <select data-field="type">
              <option value="organic" ${p.type !== 'branded' ? 'selected' : ''}>Organic</option>
              <option value="branded" ${p.type === 'branded' ? 'selected' : ''}>Branded</option>
            </select>
          </td>
          <td class="center">
            <div class="flag-toggles">
              <label class="toggle-chip ${p.isPinned ? 'on' : ''}" title="Pinned post (dikecualikan)">
                <input type="checkbox" data-flag="isPinned" ${p.isPinned ? 'checked' : ''}>P
              </label>
              <label class="toggle-chip ${p.isTooNew ? 'on' : ''}" title="Umur < 48 jam (dikecualikan)">
                <input type="checkbox" data-flag="isTooNew" ${p.isTooNew ? 'checked' : ''}>&lt;48j
              </label>
              <label class="toggle-chip ads ${p.isBoosted ? 'on' : ''}" title="Boosted / Ads (dikecualikan)">
                <input type="checkbox" data-flag="isBoosted" ${p.isBoosted ? 'checked' : ''}>Ads
              </label>
            </div>
          </td>
          <td><input type="number" data-field="views" min="0" value="${p.views || ''}" placeholder="0"></td>
          <td><input type="number" data-field="likes" min="0" value="${p.likes || ''}" placeholder="0"></td>
          <td><input type="number" data-field="comments" min="0" value="${p.comments || ''}" placeholder="0"></td>
          <td><input type="number" data-field="shares" min="0" value="${p.shares || ''}" placeholder="0"></td>
          <td><input type="number" data-field="saves" min="0" value="${p.saves || ''}" placeholder="0"></td>
          <td class="num cell-er" style="font-weight:700;">${p.views > 0 ? fmtPct(p.erByViews) : '—'}</td>
          <td class="cell-status">${buildStatusBadges(p)}</td>
          <td><button type="button" class="row-del" data-del-idx="${idx}" title="Hapus baris">&times;</button></td>
        </tr>
      `;
    }).join('');
  }

  function updatePostsTableComputedCells(res) {
    res.posts.forEach((p, idx) => {
      const tr = elPostsBody.querySelector(`tr[data-row-idx="${idx}"]`);
      if (!tr) return;
      tr.classList.toggle('row-excluded', p.excluded);
      tr.classList.toggle('row-flagged', !p.excluded && p.flags && p.flags.length > 0);
      tr.classList.toggle('row-outlier', !p.excluded && p.isOutlier);
      const erCell = tr.querySelector('.cell-er');
      if (erCell) erCell.textContent = p.views > 0 ? fmtPct(p.erByViews) : '—';
      const stCell = tr.querySelector('.cell-status');
      if (stCell) stCell.innerHTML = buildStatusBadges(p);
    });
  }

  /* -------------------- Comparison Matrix -------------------- */

  function saveCurrentToCompare() {
    if (!lastAnalysis || !lastAnalysis.activeCount) {
      showToast('Tambahkan minimal 1 konten aktif sebelum menyimpan.');
      return;
    }
    const p = state.profile;
    const handle = (p.handle || '@influencer').trim();
    const useDisc = Boolean(p.useBrandedDiscount);
    const entry = {
      id: Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      savedAt: new Date().toLocaleDateString('id-ID'),
      handle,
      platform: lastAnalysis.benchmark.label,
      followers: Number(p.followers) || 0,
      rateCard: Number(p.rateCard) || 0,
      medianViews: Math.round(lastAnalysis.avgViewsMedian),
      meanViews: Math.round(lastAnalysis.avgViewsMean),
      erViews: Number(lastAnalysis.erByViewsAggregate.toFixed(2)),
      erFollowers: Number(lastAnalysis.erByFollowersAggregate.toFixed(2)),
      estCpv: Math.round(useDisc ? lastAnalysis.cpvConservative : lastAnalysis.cpvMedian),
      fairPrice: useDisc ? lastAnalysis.fairPriceConservative : lastAnalysis.fairPriceMedian,
      authScore: lastAnalysis.fakeAudit.score ?? 0,
      authTone: lastAnalysis.fakeAudit.tone,
      verdict: lastAnalysis.negotiation.headline
    };

    const existingIdx = compareList.findIndex(
      (item) => item.handle.toLowerCase() === handle.toLowerCase() && item.platform === entry.platform
    );
    if (existingIdx >= 0) {
      compareList[existingIdx] = entry;
      showToast(`${handle} diperbarui di Daftar Banding.`);
    } else {
      compareList.push(entry);
      showToast(`${handle} ditambahkan ke Daftar Banding.`);
    }
    saveCompare();
    renderCompare();
    renderTabBadges(lastAnalysis);
  }

  function renderCompare() {
    const box = $('compareContainer');
    if (!compareList.length) {
      box.innerHTML = `<div class="empty-state">Belum ada influencer tersimpan. Klik <strong>Simpan ke Daftar Banding</strong> untuk membandingkan beberapa KOL berdampingan.</div>`;
      return;
    }

    const validCpvs = compareList.filter((x) => x.estCpv > 0).map((x) => x.estCpv);
    const bestCpv = validCpvs.length ? Math.min(...validCpvs) : null;
    const bestAuth = Math.max(...compareList.map((x) => x.authScore));

    box.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Influencer</th>
              <th>Platform</th>
              <th class="num">Followers</th>
              <th class="num">Rate Card</th>
              <th class="num">Median Views</th>
              <th class="num">ER/Views</th>
              <th class="num">ER/Foll</th>
              <th class="num">Est. CPV</th>
              <th class="num">Fair Price</th>
              <th class="center">Skor Keaslian</th>
              <th>Rekomendasi</th>
              <th style="width:40px;"></th>
            </tr>
          </thead>
          <tbody>
            ${compareList.map((item, idx) => `
              <tr>
                <td><strong>${escapeHtml(item.handle)}</strong><div class="muted" style="font-size:0.7rem;">${escapeHtml(item.savedAt)}</div></td>
                <td>${escapeHtml(item.platform)}</td>
                <td class="num">${fmtCompact(item.followers)}</td>
                <td class="num">${item.rateCard ? fmtRp(item.rateCard) : '—'}</td>
                <td class="num">${fmtInt(item.medianViews)}</td>
                <td class="num">${fmtPct(item.erViews)}</td>
                <td class="num">${fmtPct(item.erFollowers)}</td>
                <td class="num ${bestCpv !== null && item.estCpv === bestCpv ? 'compare-best' : ''}">${item.estCpv ? fmtRp(item.estCpv) : '—'}</td>
                <td class="num">${item.fairPrice ? fmtRp(item.fairPrice) : '—'}</td>
                <td class="center"><span class="pill ${item.authTone}">${item.authScore}/100${item.authScore === bestAuth && compareList.length > 1 ? ' ★' : ''}</span></td>
                <td style="font-size:0.76rem;">${escapeHtml(item.verdict)}</td>
                <td><button type="button" class="row-del" data-remove-compare="${idx}" title="Hapus">&times;</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    box.querySelectorAll('[data-remove-compare]').forEach((btn) => {
      btn.addEventListener('click', () => {
        compareList.splice(Number(btn.dataset.removeCompare), 1);
        saveCompare();
        renderCompare();
        if (lastAnalysis) renderTabBadges(lastAnalysis);
      });
    });
  }

  /* -------------------- CSV Export -------------------- */

  function downloadCsv(filename, rows) {
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCurrentCsv() {
    if (!lastAnalysis) return;
    const p = state.profile;
    const rows = [
      ['Handle', 'Platform', 'Followers', 'Rate Card', 'Median Views', 'Trimmed Mean Views', 'Mean Views', 'ER by Views (%)', 'ER by Followers (%)', 'Est. CPV Median', 'Fair Price Median', 'Skor Keaslian'],
      [p.handle, lastAnalysis.benchmark.label, p.followers, p.rateCard, Math.round(lastAnalysis.avgViewsMedian), Math.round(lastAnalysis.avgViewsTrimmed), Math.round(lastAnalysis.avgViewsMean), lastAnalysis.erByViewsAggregate.toFixed(2), lastAnalysis.erByFollowersAggregate.toFixed(2), Math.round(lastAnalysis.cpvMedian), lastAnalysis.fairPriceMedian, lastAnalysis.fakeAudit.score ?? ''],
      [],
      ['No', 'Judul', 'Tipe', 'Status', 'Views', 'Likes', 'Comments', 'Shares', 'Saves', 'ER/Views (%)', 'Catatan Anomali']
    ];
    lastAnalysis.posts.forEach((x, idx) => {
      const status = x.excluded ? 'Excluded' : x.isOutlier ? 'Outlier' : 'Aktif';
      rows.push([idx + 1, x.label || '', x.type, status, x.views, x.likes, x.comments, x.shares, x.saves, x.erByViews.toFixed(2), (x.flags || []).map((f) => f.text).join('; ')]);
    });
    const safeName = (p.handle || 'kol').replace(/[^a-z0-9_-]/gi, '_');
    downloadCsv(`sekata_kol_${safeName}.csv`, rows);
    showToast('Laporan CSV berhasil diunduh.');
  }

  function exportCompareCsv() {
    if (!compareList.length) {
      showToast('Daftar banding masih kosong.');
      return;
    }
    const rows = [
      ['Handle', 'Platform', 'Tanggal', 'Followers', 'Rate Card', 'Median Views', 'Mean Views', 'ER/Views (%)', 'ER/Followers (%)', 'Est. CPV', 'Fair Price', 'Skor Keaslian', 'Rekomendasi'],
      ...compareList.map((x) => [x.handle, x.platform, x.savedAt, x.followers, x.rateCard, x.medianViews, x.meanViews, x.erViews, x.erFollowers, x.estCpv, x.fairPrice, x.authScore, x.verdict])
    ];
    downloadCsv('sekata_kol_shortlist_perbandingan.csv', rows);
    showToast('Shortlist CSV berhasil diunduh.');
  }

  /* -------------------- Single Content Injection Detector UI -------------------- */

  function switchTab(target) {
    document.querySelectorAll('.tab[data-tab]').forEach((b) => {
      const active = b.dataset.tab === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${target}`);
    });
  }

  function syncDetectorInputs() {
    const d = detectorState;
    $('detLabel').value = d.label || '';
    $('detPlatform').value = d.platform || 'tiktok';
    $('detContentType').value = d.contentType || 'organic';
    $('detFollowers').value = d.followers || '';
    $('detBaselineViews').value = d.baselineViews || '';
    $('detViews').value = d.views || '';
    $('detLikes').value = d.likes || '';
    $('detComments').value = d.comments || '';
    $('detShares').value = d.shares || '';
    $('detSaves').value = d.saves || '';
    $('detSavesUnknown').checked = Boolean(d.savesSharesUnknown);
    $('sigInstantSpike').checked = Boolean(d.signals && d.signals.instantSpikeFlat);
    $('sigBotLikers').checked = Boolean(d.signals && d.signals.botLikers);
    $('sigOffTopic').checked = Boolean(d.signals && d.signals.offTopicComments);
    $('sigRoundNumbers').checked = Boolean(d.signals && d.signals.roundNumbers);
    $('detCommentsText').value = d.commentsText || '';

    document.querySelectorAll('[data-det-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.detPreset === d.activePreset);
    });
  }

  function riskTone(val) {
    if (val >= 55) return 'danger';
    if (val >= 30) return 'warn';
    return 'good';
  }

  function riskLabel(val) {
    if (val >= 55) return 'Tinggi';
    if (val >= 30) return 'Waspada';
    return 'Rendah';
  }

  function renderDetector() {
    saveDetectorState();
    const res = detectContentInjection(detectorState);

    const badge = $('tabDetectorBadge');
    badge.textContent = res.shortTag;
    badge.className = `tab-badge ${res.tone === 'neutral' ? '' : res.tone}`;

    const meters = [
      { key: 'views', title: 'Indikasi Suntik Views / Ads Boost', score: res.viewsRisk, reasons: res.reasons.views },
      { key: 'likes', title: 'Indikasi Suntik Likes (Bot Likes)', score: res.likesRisk, reasons: res.reasons.likes },
      { key: 'comments', title: 'Indikasi Suntik Comments / Pod', score: res.commentsRisk, reasons: res.reasons.comments }
    ];

    const metersHtml = meters.map((m) => {
      const tone = riskTone(m.score);
      const reasonsHtml = m.reasons.length
        ? `<ul class="risk-reasons">${m.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>`
        : `<div class="muted" style="font-size:0.76rem;">Tidak ada sinyal anomali kuat pada metrik ini.</div>`;
      return `
        <div class="risk-card ${tone}">
          <div class="risk-card-head">
            <span class="risk-card-name">${escapeHtml(m.title)}</span>
            <span class="risk-card-score" style="color:var(--${tone});">${m.score}% · ${riskLabel(m.score)}</span>
          </div>
          <div class="risk-track"><div class="risk-fill ${tone}" style="width:${m.score}%;"></div></div>
          ${reasonsHtml}
        </div>
      `;
    }).join('');

    const mt = res.metrics;
    const th = res.thresholds;
    const commentBoxHtml = res.commentAudit && res.commentAudit.total >= 1
      ? `
        <div class="mini-stat" style="margin-top:2px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="mini-stat-label">Audit Sampel ${res.commentAudit.total} Komentar</span>
            <span class="pill ${res.commentAudit.status}">Risiko Komentar: ${res.commentAudit.riskScore}/100</span>
          </div>
          <div class="muted" style="font-size:0.76rem;margin-top:5px;">
            Generik: <strong>${fmtPct(res.commentAudit.genericPct, 0)}</strong> ·
            Hanya Emoji: <strong>${fmtPct(res.commentAudit.emojiOnlyPct, 0)}</strong> ·
            Akun Berulang: <strong>${res.commentAudit.duplicateUserCount}</strong> ·
            Teks Duplikat: <strong>${res.commentAudit.duplicateTextCount}</strong>
          </div>
        </div>
      `
      : '';

    $('detectorResultCol').innerHTML = `
      <div class="det-verdict ${res.tone === 'neutral' ? '' : res.tone}">
        <div class="det-verdict-top">
          <h3 class="det-verdict-title">${escapeHtml(res.verdict)}</h3>
          <span class="pill ${res.tone === 'neutral' ? '' : res.tone}">${escapeHtml(res.platformLabel)} · Risiko Maks ${res.overallRisk}%</span>
        </div>
        <p class="muted" style="margin:6px 0 0;color:var(--text-secondary);">
          ${res.primaryType === 'organic'
            ? 'Seluruh rasio interaksi terhadap views dan keseimbangan antar metrik tampak alami.'
            : res.primaryType === 'none'
              ? 'Masukkan statistik satu video Reels, TikTok, atau Shorts untuk mendiagnosis potensi suntikan.'
              : 'Lihat rincian tiga indikator di bawah untuk mengetahui metrik mana yang paling mencurigakan.'}
        </p>
      </div>

      <div class="risk-cards-stack">${metersHtml}</div>

      <div class="det-ratio-grid">
        <div class="mini-stat">
          <div class="mini-stat-label">Like Rate (Likes ÷ Views)</div>
          <div class="mini-stat-val">${fmtPct(mt.likeRate * 100)}</div>
          <div class="muted" style="font-size:0.7rem;">Wajar: ${(th.likeHealthyMin * 100).toFixed(1)}%–${(th.likeHealthyMax * 100).toFixed(0)}%</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Comments ÷ Likes</div>
          <div class="mini-stat-val">${fmtPct(mt.commentToLike * 100)}</div>
          <div class="muted" style="font-size:0.7rem;">Wajar: ${(th.ctlHealthyMin * 100).toFixed(1)}%–${(th.ctlHigh * 100).toFixed(0)}%</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Saves+Shares ÷ Views</div>
          <div class="mini-stat-val">${detectorState.savesSharesUnknown ? 'N/A' : fmtPct(mt.saveShareRate * 100)}</div>
          <div class="muted" style="font-size:0.7rem;">${th.supportsSaves ? `Ideal: ≥${(th.ssHealthyMin * 100).toFixed(1)}%` : 'Opsional di Shorts'}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">ER by Views</div>
          <div class="mini-stat-val">${fmtPct(mt.erByViews)}</div>
          <div class="muted" style="font-size:0.7rem;">Total interaksi ÷ views</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">vs Baseline Median</div>
          <div class="mini-stat-val">${mt.ratioToBaseline !== null ? mt.ratioToBaseline.toFixed(1).replace('.', ',') + '×' : '—'}</div>
          <div class="muted" style="font-size:0.7rem;">Lonjakan ≥4× perlu dicek</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">vs Followers</div>
          <div class="mini-stat-val">${mt.ratioToFollowers !== null ? mt.ratioToFollowers.toFixed(2).replace('.', ',') + '×' : '—'}</div>
          <div class="muted" style="font-size:0.7rem;">Views ÷ jumlah followers</div>
        </div>
      </div>

      ${commentBoxHtml}

      <div class="det-actions-box">
        <h4>Langkah Verifikasi Senior KOL Specialist</h4>
        <ul>
          ${res.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  /* -------------------- Event Wiring -------------------- */

  // Tabs
  document.querySelectorAll('.tab[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Detector presets
  document.querySelectorAll('[data-det-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      detectorState = cloneDetectorPreset(btn.dataset.detPreset);
      syncDetectorInputs();
      renderDetector();
      showToast(`Contoh "${INJECTION_PRESETS[btn.dataset.detPreset].label}" dimuat.`);
    });
  });

  // Detector text/select/number inputs
  const detFieldMap = [
    ['detLabel', 'label', 'text'],
    ['detPlatform', 'platform', 'text'],
    ['detContentType', 'contentType', 'text'],
    ['detFollowers', 'followers', 'num'],
    ['detBaselineViews', 'baselineViews', 'num'],
    ['detViews', 'views', 'num'],
    ['detLikes', 'likes', 'num'],
    ['detComments', 'comments', 'num'],
    ['detShares', 'shares', 'num'],
    ['detSaves', 'saves', 'num'],
    ['detCommentsText', 'commentsText', 'text']
  ];
  detFieldMap.forEach(([id, key, type]) => {
    const el = $(id);
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      detectorState[key] = type === 'num' ? Math.max(0, Number(el.value) || 0) : el.value;
      detectorState.activePreset = null;
      document.querySelectorAll('[data-det-preset]').forEach((b) => b.classList.remove('active'));
      renderDetector();
    });
  });

  $('detSavesUnknown').addEventListener('change', (e) => {
    detectorState.savesSharesUnknown = e.target.checked;
    renderDetector();
  });

  [
    ['sigInstantSpike', 'instantSpikeFlat'],
    ['sigBotLikers', 'botLikers'],
    ['sigOffTopic', 'offTopicComments'],
    ['sigRoundNumbers', 'roundNumbers']
  ].forEach(([id, sigKey]) => {
    $(id).addEventListener('change', (e) => {
      detectorState.signals[sigKey] = e.target.checked;
      renderDetector();
    });
  });

  $('btnUseMainBaseline').addEventListener('click', () => {
    if (!lastAnalysis || !lastAnalysis.activeCount) {
      showToast('Belum ada data konten aktif untuk dijadikan baseline.');
      return;
    }
    detectorState.baselineViews = Math.round(lastAnalysis.avgViewsMedian);
    detectorState.followers = Number(state.profile.followers) || detectorState.followers;
    syncDetectorInputs();
    renderDetector();
    showToast(`Baseline diatur ke Median ${fmtInt(detectorState.baselineViews)} views.`);
  });

  $('btnDetClearComments').addEventListener('click', () => {
    detectorState.commentsText = '';
    $('detCommentsText').value = '';
    renderDetector();
  });

  $('btnResetDetector').addEventListener('click', () => {
    detectorState = {
      activePreset: null,
      label: '',
      platform: 'tiktok',
      contentType: 'organic',
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      saves: 0,
      followers: 0,
      baselineViews: 0,
      savesSharesUnknown: false,
      signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: false },
      commentsText: ''
    };
    syncDetectorInputs();
    renderDetector();
    showToast('Form detektor dikosongkan.');
  });

  $('btnAddDetectorToPosts').addEventListener('click', () => {
    if (!detectorState.views && !detectorState.likes) {
      showToast('Masukkan minimal Views atau Likes terlebih dahulu.');
      return;
    }
    state.posts.push({
      label: detectorState.label || `Konten ${state.posts.length + 1}`,
      type: detectorState.contentType === 'branded' ? 'branded' : 'organic',
      isPinned: false,
      isTooNew: false,
      isBoosted: false,
      views: Number(detectorState.views) || 0,
      likes: Number(detectorState.likes) || 0,
      comments: Number(detectorState.comments) || 0,
      shares: Number(detectorState.shares) || 0,
      saves: Number(detectorState.saves) || 0
    });
    state.activePreset = null;
    computeAndRender({ rebuildTable: true });
    showToast('Video ditambahkan ke tabel Data Konten.');
  });

  // Theme toggle
  $('btnTheme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Presets — load data and prompt user to click Enter (or refresh softly if already shown)
  document.querySelectorAll('.btn-chip[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state = clonePreset(btn.dataset.preset);
      detectedInfo = detectUsernameAndPlatform(state.profile.handle);
      isDirtySinceEnter = !overviewVisible ? false : true;
      syncProfileInputs();
      syncOverviewVisibility();
      computeAndRender({ rebuildTable: true });
      showToast(
        overviewVisible
          ? `Contoh "${PRESETS[btn.dataset.preset].name}" dimuat — klik Enter untuk memperbarui.`
          : `Contoh "${PRESETS[btn.dataset.preset].name}" siap — klik Enter untuk menampilkan hasil.`,
      );
    });
  });

  // Profile fields — auto-detect platform from URL/username on input
  elHandle.addEventListener('input', () => {
    const detected = detectUsernameAndPlatform(elHandle.value);
    if (detected) {
      detectedInfo = detected;
      if (detected.fromUrl && detected.platform !== state.profile.platform) {
        state.profile.platform = detected.platform;
        elPlatform.value = detected.platform;
        const bench = PLATFORM_BENCHMARKS[detected.platform];
        if (bench) {
          state.profile.targetCpv = bench.defaultTargetCpv;
          elTargetCpv.value = bench.defaultTargetCpv;
        }
      }
    } else {
      detectedInfo = null;
    }
    state.profile.handle = elHandle.value;
    state.activePreset = null;
    isDirtySinceEnter = true;
    syncOverviewVisibility();
    saveState();
    if (lastAnalysis) renderProfilePills(lastAnalysis);
  });

  if (elBtnApplyCalc) {
    elBtnApplyCalc.addEventListener('click', () => applyEnterCalculation(true));
  }

  [elHandle, elFollowers, elRateCard, elTargetCpv].forEach((el) => {
    if (!el) return;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyEnterCalculation(true);
      }
    });
  });

  elPlatform.addEventListener('change', () => {
    const prevBench = PLATFORM_BENCHMARKS[state.profile.platform];
    state.profile.platform = elPlatform.value;
    const nextBench = PLATFORM_BENCHMARKS[elPlatform.value];
    // Auto-update target CPV only if user was still using previous platform default
    if (!state.profile.targetCpv || (prevBench && Number(state.profile.targetCpv) === prevBench.defaultTargetCpv)) {
      state.profile.targetCpv = nextBench.defaultTargetCpv;
      elTargetCpv.value = nextBench.defaultTargetCpv;
    }
    state.activePreset = null;
    computeAndRender({ rebuildTable: false });
  });

  [
    [elFollowers, 'followers'],
    [elRateCard, 'rateCard'],
    [elTargetCpv, 'targetCpv'],
    [elActualCost, 'actualCost'],
    [elActualViews, 'actualViews']
  ].forEach(([el, key]) => {
    el.addEventListener('input', () => {
      state.profile[key] = Number(el.value) || 0;
      state.activePreset = null;
      computeAndRender({ rebuildTable: false });
    });
  });

  if (elSampleLimit) {
    elSampleLimit.addEventListener('change', () => {
      state.profile.sampleLimit = elSampleLimit.value;
      isDirtySinceEnter = true;
      syncOverviewVisibility();
      saveState();
      if (overviewVisible) {
        computeAndRender({ rebuildTable: true });
      } else if (lastAnalysis) {
        renderProfilePills(lastAnalysis);
      }
    });
  }

  elToggleDiscount.addEventListener('change', () => {
    state.profile.useBrandedDiscount = elToggleDiscount.checked;
    elDiscountRow.classList.toggle('disabled', !elToggleDiscount.checked);
    computeAndRender({ rebuildTable: false });
  });

  elDiscountRange.addEventListener('input', () => {
    state.profile.brandedDiscount = Number(elDiscountRange.value) || 80;
    elDiscountVal.textContent = state.profile.brandedDiscount + '%';
    computeAndRender({ rebuildTable: false });
  });

  // Comments sample analyzer
  elCommentsSample.addEventListener('input', () => {
    state.commentsSample = elCommentsSample.value;
    computeAndRender({ rebuildTable: false });
  });

  $('btnClearComments').addEventListener('click', () => {
    state.commentsSample = '';
    elCommentsSample.value = '';
    computeAndRender({ rebuildTable: false });
  });

  // Posts table delegated events
  elPostsBody.addEventListener('input', (e) => {
    const tr = e.target.closest('tr[data-row-idx]');
    if (!tr) return;
    const idx = Number(tr.dataset.rowIdx);
    const field = e.target.dataset.field;
    if (!field || !state.posts[idx]) return;

    if (field === 'label') {
      state.posts[idx].label = e.target.value;
      saveState();
      return;
    }
    if (field === 'type') {
      state.posts[idx].type = e.target.value;
    } else {
      state.posts[idx][field] = Math.max(0, Number(e.target.value) || 0);
    }
    state.activePreset = null;
    computeAndRender({ rebuildTable: false });
  });

  elPostsBody.addEventListener('change', (e) => {
    const tr = e.target.closest('tr[data-row-idx]');
    if (!tr) return;
    const idx = Number(tr.dataset.rowIdx);
    const flag = e.target.dataset.flag;
    if (flag && state.posts[idx]) {
      state.posts[idx][flag] = e.target.checked;
      e.target.closest('.toggle-chip').classList.toggle('on', e.target.checked);
      state.activePreset = null;
      computeAndRender({ rebuildTable: false });
      return;
    }
    if (e.target.dataset.field === 'type' && state.posts[idx]) {
      state.posts[idx].type = e.target.value;
      state.activePreset = null;
      computeAndRender({ rebuildTable: false });
    }
  });

  elPostsBody.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-idx]');
    if (!delBtn) return;
    const idx = Number(delBtn.dataset.delIdx);
    state.posts.splice(idx, 1);
    state.activePreset = null;
    computeAndRender({ rebuildTable: true });
  });

  // Table action buttons
  $('btnAddRow').addEventListener('click', () => {
    state.posts.push({
      label: `Konten ${state.posts.length + 1}`,
      type: 'organic',
      isPinned: false,
      isTooNew: false,
      isBoosted: false,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      saves: 0
    });
    state.activePreset = null;
    computeAndRender({ rebuildTable: true });
  });

  $('btnClearPosts').addEventListener('click', () => {
    if (!state.posts.length) return;
    state.posts = [];
    state.activePreset = null;
    computeAndRender({ rebuildTable: true });
    showToast('Semua baris konten dihapus.');
  });

  // Modals
  function openModal(id) {
    $(id).hidden = false;
  }
  function closeModal(id) {
    $(id).hidden = true;
  }

  $('btnBulkPaste').addEventListener('click', () => openModal('modalBulkPaste'));
  $('btnBulkPaste2').addEventListener('click', () => openModal('modalBulkPaste'));
  $('btnGuide').addEventListener('click', () => openModal('modalGuide'));

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.hidden = true;
    });
  });

  $('btnApplyBulkPaste').addEventListener('click', () => {
    const raw = $('bulkPasteInput').value;
    const parsed = parseBulkPaste(raw);
    if (!parsed.length) {
      showToast('Tidak ada baris angka valid yang terdeteksi.');
      return;
    }
    if ($('bulkPasteReplace').checked) {
      state.posts = parsed;
    } else {
      state.posts = state.posts.concat(parsed);
    }
    state.activePreset = null;
    closeModal('modalBulkPaste');
    $('bulkPasteInput').value = '';
    computeAndRender({ rebuildTable: true });
    showToast(`${parsed.length} konten berhasil dimasukkan.`);
  });

  // Save / Compare / Export
  $('btnSaveCompare').addEventListener('click', saveCurrentToCompare);
  $('btnSaveCompare2').addEventListener('click', saveCurrentToCompare);
  $('btnExportCsv').addEventListener('click', exportCurrentCsv);
  $('btnExportCompareCsv').addEventListener('click', exportCompareCsv);
  $('btnClearCompare').addEventListener('click', () => {
    compareList = [];
    saveCompare();
    renderCompare();
    if (lastAnalysis) renderTabBadges(lastAnalysis);
    showToast('Daftar banding dikosongkan.');
  });

  /* -------------------- YouTube Data API v3 Integration -------------------- */

  function getYtApiKey() {
    try {
      return (localStorage.getItem(STORAGE_KEY_YT_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function setYtApiKey(key) {
    try {
      const clean = String(key || '').trim();
      if (clean) localStorage.setItem(STORAGE_KEY_YT_KEY, clean);
      else localStorage.removeItem(STORAGE_KEY_YT_KEY);
    } catch (e) { /* ignore */ }
    syncYtKeyIndicator();
  }

  function syncYtKeyIndicator() {
    const hasKey = Boolean(getYtApiKey());
    const dot = $('ytKeyDot');
    const label = $('ytKeyBtnLabel');
    if (dot) dot.classList.toggle('ok', hasKey);
    if (label) label.textContent = hasKey ? 'YT Aktif' : 'YT Key';
  }

  /* -------------------- Apify Local Server Integration -------------------- */

  let apifyServerState = {
    checked: false,
    online: false,
    hasToken: false,
    maskedToken: '',
    actors: {
      tiktok: 'clockworks/tiktok-scraper',
      instagram: 'apify/instagram-scraper'
    }
  };

  function detectLinkPlatform(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return 'unknown';
    if (s.includes('tiktok.com')) return 'tiktok';
    if (s.includes('instagram.com') || s.includes('instagr.am')) return 'instagram';
    if (s.includes('youtube.com') || s.includes('youtu.be') || /^@[a-z0-9._-]+$/i.test(s)) return 'youtube';
    return 'unknown';
  }

  function updateAutoPlatformBadge(raw) {
    const plat = detectLinkPlatform(raw);
    const badge = $('autoPlatformBadge');
    const label = $('autoPlatformLabel');
    const ytFilter = $('ytFilter');
    if (!badge || !label) return;
    badge.classList.remove('is-youtube', 'is-tiktok', 'is-instagram');
    if (plat === 'youtube') {
      badge.classList.add('is-youtube');
      label.textContent = 'YouTube';
      if (ytFilter) ytFilter.style.display = '';
    } else if (plat === 'tiktok') {
      badge.classList.add('is-tiktok');
      label.textContent = 'TikTok (Apify)';
      if (ytFilter) ytFilter.style.display = 'none';
    } else if (plat === 'instagram') {
      badge.classList.add('is-instagram');
      label.textContent = 'IG Reels (Apify)';
      if (ytFilter) ytFilter.style.display = 'none';
    } else {
      label.textContent = 'Auto-Audit Link';
      if (ytFilter) ytFilter.style.display = '';
    }
  }

  function syncApifyIndicator() {
    const dot = $('apifyDot');
    const label = $('apifyBtnLabel');
    const serverStatus = $('apifyServerStatus');
    const maskedHint = $('apifyMaskedHint');
    if (!dot || !label) return;

    dot.classList.remove('ok', 'offline');
    if (!apifyServerState.online) {
      dot.classList.add('offline');
      label.textContent = 'Apify';
      if (serverStatus) {
        serverStatus.className = 'yt-status warn';
        serverStatus.hidden = false;
        serverStatus.innerHTML = 'Server lokal belum berjalan. Untuk menarik data TikTok &amp; IG Reels, klik 2× <code>start-server.bat</code> (atau jalankan <code>node server.js</code>) lalu buka <code>http://127.0.0.1:3000</code>.';
      }
    } else if (apifyServerState.hasToken) {
      dot.classList.add('ok');
      label.textContent = 'Apify Aktif';
      if (serverStatus) {
        serverStatus.className = 'yt-status good';
        serverStatus.hidden = false;
        serverStatus.textContent = `Server lokal online · Token Apify aktif (${apifyServerState.maskedToken}).`;
      }
    } else {
      label.textContent = 'Apify';
      if (serverStatus) {
        serverStatus.className = 'yt-status loading';
        serverStatus.hidden = false;
        serverStatus.textContent = 'Server lokal online! Tempel Apify API Token di bawah lalu klik Simpan Pengaturan.';
      }
    }

    if (maskedHint) {
      maskedHint.innerHTML = apifyServerState.hasToken
        ? `Token tersimpan: <code>${escapeHtml(apifyServerState.maskedToken)}</code>. Biarkan kosong jika tidak ingin mengganti token.`
        : 'Token disimpan aman hanya di <code>server.config.json</code> lokal (di-ignore Git).';
    }
  }

  async function refreshApifyConfig() {
    if (window.location.protocol === 'file:' || IS_EMBEDDED) {
      apifyServerState = { ...apifyServerState, checked: true, online: false };
      syncApifyIndicator();
      return apifyServerState;
    }
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (!res.ok) throw new Error('offline');
      const data = await res.json();
      apifyServerState = {
        checked: true,
        online: Boolean(data.serverOnline),
        hasToken: Boolean(data.hasApifyToken),
        maskedToken: data.maskedToken || '',
        actors: data.actors || apifyServerState.actors
      };
    } catch (e) {
      apifyServerState = { ...apifyServerState, checked: true, online: false };
    }
    syncApifyIndicator();
    return apifyServerState;
  }

  async function ensureApifyReady() {
    await refreshApifyConfig();
    if (!apifyServerState.online) {
      openApifyModal();
      showToast(
        IS_EMBEDDED
          ? 'Di versi web publik, gunakan Paste Cepat, input manual, atau YT Key untuk YouTube.'
          : 'Jalankan server lokal (start-server.bat) untuk menarik TikTok/IG Reels.',
      );
      return false;
    }
    if (!apifyServerState.hasToken) {
      openApifyModal();
      showToast('Masukkan Apify API Token terlebih dahulu.');
      return false;
    }
    return true;
  }

  async function runApifyDetectorFetch(rawUrl, statusElId, btnEl) {
    const ready = await ensureApifyReady();
    if (!ready) return;

    const origText = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = 'Menarik...';
    const platName = detectLinkPlatform(rawUrl) === 'tiktok' ? 'TikTok' : 'Instagram Reels';
    setYtStatus(statusElId, `Mengambil statistik video ${platName} via Apify... (biasanya 10–40 detik)`, 'loading');

    try {
      const res = await fetch('/api/apify/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl, limit: 1, includeComments: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menarik data dari Apify.');

      const post = data.posts && data.posts[0];
      if (!post) throw new Error('Tidak ditemukan data video dari link tersebut.');

      const isSameAccount = data.handle && state.profile.handle &&
        data.handle.toLowerCase() === state.profile.handle.toLowerCase();

      detectorState = {
        activePreset: null,
        label: post.label,
        platform: data.platform === 'tiktok' ? 'tiktok' : 'ig_reels',
        contentType: post.type === 'branded' ? 'branded' : 'organic',
        views: post.views,
        likes: post.likes,
        comments: post.comments,
        shares: post.shares || 0,
        saves: post.saves || 0,
        followers: data.followers || 0,
        baselineViews: (isSameAccount && lastAnalysis && lastAnalysis.activeCount)
          ? Math.round(lastAnalysis.avgViewsMedian)
          : 0,
        savesSharesUnknown: !data.savesSharesSupported,
        signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: false },
        commentsText: data.commentsText || ''
      };
      syncDetectorInputs();
      renderDetector();
      switchTab('detector');

      const detRes = detectContentInjection(detectorState);
      const commentInfo = data.commentsFetchedCount ? `${data.commentsFetchedCount} komentar diaudit` : 'komentar kosong';
      const ageWarn = post.isTooNew ? ' · Konten < 48 jam' : '';
      setYtStatus(
        statusElId,
        `Selesai! ${data.handle || platName} (${fmtInt(post.views)} views, ${fmtInt(post.likes)} likes, ${commentInfo})${ageWarn} → Hasil: ${detRes.verdict}.`,
        detRes.tone === 'danger' ? 'danger' : detRes.tone === 'warn' ? 'warn' : 'good'
      );
      showToast(`Deteksi ${platName} selesai: ${detRes.shortTag}.`);
    } catch (err) {
      setYtStatus(statusElId, err.message || `Gagal menarik data ${platName}.`, 'danger');
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = origText;
    }
  }

  async function runApifyMainFetch(rawUrl) {
    const ready = await ensureApifyReady();
    if (!ready) return;

    const btn = $('btnYtFetchMain');
    const origText = btn.textContent;
    const limit = Number($('ytLimit').value) || 12;
    const platName = detectLinkPlatform(rawUrl) === 'tiktok' ? 'TikTok' : 'Instagram Reels';

    btn.disabled = true;
    btn.textContent = 'Menarik...';
    setYtStatus('ytMainStatus', `Mengambil hingga ${limit} konten ${platName} via Apify... (biasanya 15–60 detik)`, 'loading');

    try {
      const res = await fetch('/api/apify/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl, limit, includeComments: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menarik data dari Apify.');

      // If user pasted a single post/reel URL in the top bar -> route straight to Detektor Suntik Konten!
      if (data.kind === 'post' && data.posts && data.posts.length === 1) {
        const post = data.posts[0];
        detectorState = {
          activePreset: null,
          label: post.label,
          platform: data.platform === 'tiktok' ? 'tiktok' : 'ig_reels',
          contentType: post.type === 'branded' ? 'branded' : 'organic',
          views: post.views,
          likes: post.likes,
          comments: post.comments,
          shares: post.shares || 0,
          saves: post.saves || 0,
          followers: data.followers || 0,
          baselineViews: 0,
          savesSharesUnknown: !data.savesSharesSupported,
          signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: false },
          commentsText: data.commentsText || ''
        };
        syncDetectorInputs();
        renderDetector();
        switchTab('detector');
        const detRes = detectContentInjection(detectorState);
        setYtStatus('ytMainStatus', `Selesai! Konten ${platName} (${fmtInt(post.views)} views) → ${detRes.verdict}.`, detRes.tone === 'danger' ? 'danger' : detRes.tone === 'warn' ? 'warn' : 'good');
        showToast(`Deteksi ${platName} selesai: ${detRes.shortTag}.`);
        return;
      }

      const bench = PLATFORM_BENCHMARKS[data.platform];
      state = {
        activePreset: null,
        profile: {
          ...state.profile,
          handle: data.handle || state.profile.handle,
          platform: data.platform,
          followers: data.followers || state.profile.followers,
          targetCpv: bench ? bench.defaultTargetCpv : state.profile.targetCpv,
          actualCost: 0,
          actualViews: 0
        },
        posts: (data.posts || []).map((p) => ({
          label: p.label,
          type: p.type === 'branded' ? 'branded' : 'organic',
          isPinned: Boolean(p.isPinned),
          isTooNew: Boolean(p.isTooNew),
          isBoosted: false,
          views: p.views,
          likes: p.likes,
          comments: p.comments,
          shares: p.shares || 0,
          saves: p.saves || 0
        })),
        manualChecks: {},
        commentsSample: data.commentsText || ''
      };

      syncProfileInputs();
      computeAndRender({ rebuildTable: true });
      switchTab('audit');

      const score = lastAnalysis && lastAnalysis.fakeAudit ? lastAnalysis.fakeAudit.score : '--';
      const tone = lastAnalysis && lastAnalysis.fakeAudit ? lastAnalysis.fakeAudit.tone : 'good';
      const excludedNew = state.posts.filter((p) => p.isTooNew).length;
      const excludedPin = state.posts.filter((p) => p.isPinned).length;
      const notes = [];
      if (excludedPin) notes.push(`${excludedPin} pinned`);
      if (excludedNew) notes.push(`${excludedNew} <48j`);
      const noteText = notes.length ? ` (otomatis dikecualikan: ${notes.join(', ')})` : '';
      const commentInfo = data.commentsFetchedCount ? ` & ${data.commentsFetchedCount} komentar` : '';

      setYtStatus(
        'ytMainStatus',
        `Berhasil! ${data.handle || platName} (${fmtInt(data.followers)} followers) · ${state.posts.length} konten${commentInfo} ditarik${noteText} → Skor Keaslian: ${score}/100.`,
        tone === 'danger' ? 'danger' : tone === 'warn' ? 'warn' : 'good'
      );
      showToast(`Audit otomatis ${data.handle || platName} selesai (${score}/100).`);
    } catch (err) {
      setYtStatus('ytMainStatus', err.message || `Gagal menarik data ${platName}.`, 'danger');
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  function setYtStatus(elId, message, tone = 'loading') {
    const el = $(elId);
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      el.className = 'yt-status';
      return;
    }
    el.hidden = false;
    el.className = `yt-status ${tone}`;
    el.textContent = message;
  }

  function ensureYtApiKey() {
    const key = getYtApiKey();
    if (key) return key;
    $('inputYtApiKey').value = '';
    openModal('modalYtKey');
    showToast('Masukkan YouTube Data API v3 Key terlebih dahulu.');
    return null;
  }

  async function runYtDetectorFetch(rawUrl, statusElId, btnEl) {
    const apiKey = ensureYtApiKey();
    if (!apiKey) return;
    const url = String(rawUrl || '').trim();
    if (!url) {
      setYtStatus(statusElId, 'Masukkan link YouTube Shorts atau Video terlebih dahulu.', 'warn');
      return;
    }

    const origText = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = 'Menarik...';
    setYtStatus(statusElId, 'Mengambil statistik video, subscribers & komentar resmi dari YouTube...', 'loading');

    try {
      const video = await YT.fetchVideoDetails(url, apiKey, { maxComments: 40 });
      detectorState = {
        activePreset: null,
        label: video.title,
        platform: 'yt_shorts', // Detector uses short-form thresholds; YouTube shares/saves hidden
        contentType: 'organic',
        views: video.views,
        likes: video.likes,
        comments: video.comments,
        shares: 0,
        saves: 0,
        followers: video.subscribers,
        baselineViews: (lastAnalysis && lastAnalysis.activeCount && state.profile.handle === video.channelHandle)
          ? Math.round(lastAnalysis.avgViewsMedian)
          : 0,
        savesSharesUnknown: true, // YouTube Data API v3 doesn't expose public saves/shares
        signals: { roundNumbers: false, instantSpikeFlat: false, botLikers: false, offTopicComments: false },
        commentsText: video.commentsText
      };
      syncDetectorInputs();
      renderDetector();
      switchTab('detector');

      const detRes = detectContentInjection(detectorState);
      const commentInfo = video.commentsDisabled
        ? 'komentar dinonaktifkan'
        : `${video.commentsFetchedCount} komentar diaudit`;
      const ageWarn = video.isTooNew ? ' · Video < 48 jam (views masih berkembang)' : '';
      const msg = `Selesai! "${video.title.slice(0, 50)}" (${fmtInt(video.views)} views, ${commentInfo})${ageWarn} → Hasil: ${detRes.verdict}.`;
      setYtStatus(statusElId, msg, detRes.tone === 'danger' ? 'danger' : detRes.tone === 'warn' ? 'warn' : 'good');
      showToast(`Deteksi otomatis selesai: ${detRes.shortTag}.`);
    } catch (err) {
      setYtStatus(statusElId, err.message || 'Gagal mengambil data video YouTube.', 'danger');
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = origText;
    }
  }

  async function runYtMainFetch() {
    const rawUrl = $('ytMainUrl').value.trim();
    if (!rawUrl) {
      setYtStatus('ytMainStatus', 'Tempel link profil/video TikTok, Instagram Reels, atau YouTube terlebih dahulu.', 'warn');
      return;
    }

    const platform = detectLinkPlatform(rawUrl);
    if (platform === 'tiktok' || platform === 'instagram') {
      return runApifyMainFetch(rawUrl);
    }

    const parsed = YT.parseYouTubeUrl(rawUrl);
    if (parsed.kind === 'video') {
      return runYtDetectorFetch(rawUrl, 'ytMainStatus', $('btnYtFetchMain'));
    }

    const apiKey = ensureYtApiKey();
    if (!apiKey) return;

    const btn = $('btnYtFetchMain');
    const origText = btn.textContent;
    const limit = Number($('ytLimit').value) || 12;
    const filter = $('ytFilter').value || 'all';

    btn.disabled = true;
    btn.textContent = 'Menarik...';
    setYtStatus('ytMainStatus', `Mengambil profil channel, ${limit} video terbaru & sampel komentar dari YouTube...`, 'loading');

    try {
      const ch = await YT.fetchChannelData(rawUrl, apiKey, { limit, filter });
      const bench = PLATFORM_BENCHMARKS[ch.platform];
      state = {
        activePreset: null,
        profile: {
          ...state.profile,
          handle: ch.handle || ch.title,
          platform: ch.platform,
          followers: ch.subscribers,
          targetCpv: bench ? bench.defaultTargetCpv : state.profile.targetCpv,
          actualCost: 0,
          actualViews: 0
        },
        posts: ch.posts.map((p) => ({
          label: p.label,
          type: 'organic',
          isPinned: false,
          isTooNew: Boolean(p.isTooNew),
          isBoosted: false,
          views: p.views,
          likes: p.likes,
          comments: p.comments,
          shares: 0,
          saves: 0
        })),
        manualChecks: {},
        commentsSample: ch.commentsText || ''
      };

      syncProfileInputs();
      computeAndRender({ rebuildTable: true });
      switchTab('audit');

      const score = lastAnalysis && lastAnalysis.fakeAudit ? lastAnalysis.fakeAudit.score : '--';
      const tone = lastAnalysis && lastAnalysis.fakeAudit ? lastAnalysis.fakeAudit.tone : 'good';
      const subText = ch.hiddenSubscriberCount ? 'subscriber disembunyikan' : `${fmtInt(ch.subscribers)} subscribers`;
      const newCount = ch.posts.filter((p) => p.isTooNew).length;
      const newNote = newCount ? ` (${newCount} video <48 jam otomatis dikecualikan)` : '';
      const msg = `Berhasil! ${ch.handle} (${subText}) · ${ch.posts.length} video & ${ch.commentsFetchedCount} komentar ditarik${newNote} → Skor Keaslian: ${score}/100.`;
      setYtStatus('ytMainStatus', msg, tone === 'danger' ? 'danger' : tone === 'warn' ? 'warn' : 'good');
      showToast(`Audit otomatis ${ch.handle} selesai (${score}/100).`);
    } catch (err) {
      setYtStatus('ytMainStatus', err.message || 'Gagal mengambil data channel YouTube.', 'danger');
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  // YouTube & Apify UI event listeners
  $('btnYtFetchMain').addEventListener('click', runYtMainFetch);
  $('ytMainUrl').addEventListener('input', (e) => updateAutoPlatformBadge(e.target.value));
  $('ytMainUrl').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runYtMainFetch();
    }
  });

  $('btnYtFetchDet').addEventListener('click', () => {
    const url = $('ytDetUrl').value.trim();
    const plat = detectLinkPlatform(url);
    if (plat === 'tiktok' || plat === 'instagram') {
      runApifyDetectorFetch(url, 'ytDetStatus', $('btnYtFetchDet'));
    } else {
      runYtDetectorFetch(url, 'ytDetStatus', $('btnYtFetchDet'));
    }
  });
  $('ytDetUrl').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('btnYtFetchDet').click();
    }
  });

  const openApifyModal = async () => {
    await refreshApifyConfig();
    $('inputApifyToken').value = '';
    $('inputApifyToken').type = 'password';
    $('btnToggleApifyVis').textContent = 'Tampil';
    $('inputApifyTiktokActor').value = (apifyServerState.actors && apifyServerState.actors.tiktok) || 'clockworks/tiktok-scraper';
    $('inputApifyIgActor').value = (apifyServerState.actors && apifyServerState.actors.instagram) || 'apify/instagram-scraper';
    openModal('modalApify');
  };
  $('btnApifyModal').addEventListener('click', openApifyModal);
  $('btnApifyFromDet').addEventListener('click', openApifyModal);

  $('btnToggleApifyVis').addEventListener('click', () => {
    const inp = $('inputApifyToken');
    const hidden = inp.type === 'password';
    inp.type = hidden ? 'text' : 'password';
    $('btnToggleApifyVis').textContent = hidden ? 'Sembunyi' : 'Tampil';
  });

  $('btnSaveApifyConfig').addEventListener('click', async () => {
    if (!apifyServerState.online) {
      showToast('Server lokal belum berjalan. Klik 2× start-server.bat dulu.');
      return;
    }
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apifyToken: $('inputApifyToken').value.trim(),
          tiktokActor: $('inputApifyTiktokActor').value.trim(),
          instagramActor: $('inputApifyIgActor').value.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan pengaturan.');
      apifyServerState = {
        ...apifyServerState,
        hasToken: Boolean(data.hasApifyToken),
        maskedToken: data.maskedToken || '',
        actors: data.actors || apifyServerState.actors
      };
      syncApifyIndicator();
      closeModal('modalApify');
      showToast('Pengaturan Apify berhasil disimpan.');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan pengaturan Apify.');
    }
  });

  $('btnDeleteApifyToken').addEventListener('click', async () => {
    if (!apifyServerState.online) return;
    try {
      await fetch('/api/config/token', { method: 'DELETE' });
      apifyServerState.hasToken = false;
      apifyServerState.maskedToken = '';
      syncApifyIndicator();
      closeModal('modalApify');
      showToast('Token Apify dihapus dari server lokal.');
    } catch (err) {
      showToast('Gagal menghapus token Apify.');
    }
  });

  const openYtKeyModal = () => {
    $('inputYtApiKey').value = getYtApiKey();
    $('inputYtApiKey').type = 'password';
    $('btnToggleYtKeyVis').textContent = 'Tampil';
    openModal('modalYtKey');
  };
  $('btnYtApiKeyModal').addEventListener('click', openYtKeyModal);
  $('btnYtApiKeyFromDet').addEventListener('click', openYtKeyModal);

  $('btnToggleYtKeyVis').addEventListener('click', () => {
    const inp = $('inputYtApiKey');
    const hidden = inp.type === 'password';
    inp.type = hidden ? 'text' : 'password';
    $('btnToggleYtKeyVis').textContent = hidden ? 'Sembunyi' : 'Tampil';
  });

  $('btnSaveYtKey').addEventListener('click', () => {
    const val = $('inputYtApiKey').value.trim();
    if (!val) {
      showToast('Masukkan API Key terlebih dahulu.');
      return;
    }
    setYtApiKey(val);
    closeModal('modalYtKey');
    showToast('YouTube Data API v3 Key tersimpan di browser.');
  });

  $('btnDeleteYtKey').addEventListener('click', () => {
    setYtApiKey('');
    $('inputYtApiKey').value = '';
    closeModal('modalYtKey');
    showToast('API Key YouTube dihapus dari browser.');
  });

  // Boot
  detectedInfo = detectUsernameAndPlatform(state.profile.handle);
  syncOverviewVisibility();
  syncYtKeyIndicator();
  refreshApifyConfig();
  syncProfileInputs();
  syncDetectorInputs();
  computeAndRender({ rebuildTable: true });
  renderDetector();
})();
