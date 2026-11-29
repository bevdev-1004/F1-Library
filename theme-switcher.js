/* F1 Library - Global Dark / Light Theme Switcher (v2 · Computed DOM Engine) */
(function () {
  if (window.__F1_THEME_SWITCHER_V2__) return;
  window.__F1_THEME_SWITCHER_V2__ = true;

  const STORAGE_KEY = "f1_library_theme_v1";
  let isScanning = false;
  let scanTimer = null;

  // =========================================================================
  // 1. 색상 파싱 & 판별 유틸리티 (getComputedStyle의 rgb/rgba 완벽 처리)
  // =========================================================================
  function parseRgb(raw) {
    if (!raw || typeof raw !== "string") return null;
    const m = raw
      .trim()
      .match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
    if (!m) return null;
    const r = Math.min(255, Number(m[1]));
    const g = Math.min(255, Number(m[2]));
    const b = Math.min(255, Number(m[3]));
    let a = 1;
    if (m[4] !== undefined) {
      a = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    }
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return { r, g, b, a, chroma, lum };
  }

  function isDarkNeutral(c) {
    return Boolean(c && c.chroma <= 50 && c.lum < 0.31);
  }

  function isTranslucentWhite(c) {
    return Boolean(c && c.chroma <= 25 && c.lum > 0.78 && c.a > 0.01 && c.a <= 0.32);
  }

  function classifyGradient(bgImage) {
    if (!bgImage || bgImage === "none" || !/gradient\(/i.test(bgImage)) return null;
    const tokens = bgImage.match(/rgba?\([^)]+\)/gi) || [];
    const colors = tokens.map(parseRgb).filter((c) => c && c.a >= 0.04);
    if (!colors.length) return null;

    const strong = colors.filter((c) => c.a >= 0.42);
    // 강한 색상(불투명) 중 채도가 높은 브랜드/팀 컬러가 있으면 유지
    const hasStrongBrand = strong.some((c) => c.chroma > 52);
    if (hasStrongBrand) {
      const avgLum = strong.reduce((s, c) => s + c.lum, 0) / strong.length;
      return avgLum >= 0.58 ? "brand-light" : "brand-dark";
    }

    // 강한 색상이 모두 어두운 무채색/네이비 계열이면 라이트 표면으로 변환
    const hasDarkBase = strong.some((c) => isDarkNeutral(c));
    if (hasDarkBase) {
      const hasSubtleRedGlow = colors.some((c) => c.a < 0.42 && c.r > 150 && c.g < 90);
      return hasSubtleRedGlow ? "hero" : "surface";
    }
    return null;
  }

  function classifyLightFg(c) {
    if (!c || c.a < 0.18) return "";
    // 무채색/슬레이트 밝은 글자
    if (c.chroma <= 52) {
      if (c.lum >= 0.70) return "ink";
      if (c.lum >= 0.46) return "muted";
      return "";
    }
    // 다크 모드용 밝은 형광/파스텔 텍스트 가독성 보정
    if (c.lum >= 0.64) {
      if (c.r > 180 && c.g > 135 && c.b < 145) return "amber";
      if (c.b > 165 && c.g > 140 && c.r < 145) return "sky";
      if (c.r > 135 && c.b > 165 && c.g < 170) return "purple";
      if (c.g > 155 && c.r < 155 && c.b < 155) return "green";
      if (c.r > 180 && c.g < 145) return "red";
    }
    return "";
  }

  // =========================================================================
  // 2. 스타일 주입 (DOM 속성 기반 라이트 레이어 + 3개 전체화면 모듈 정밀 보정)
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("f1-theme-v2-style")) return;
    const style = document.createElement("style");
    style.id = "f1-theme-v2-style";
    style.textContent = `
      html[data-theme="dark"] { color-scheme: dark; }
      html[data-theme="light"] { color-scheme: light; }

      /* =================================================================
         A. 기본 앱(index.html) 실시간 계산 라이트 레이어
            (:not(.f1-theme-measuring)로 측정 시 원본 다크 스타일을 정확히 판독)
         ================================================================= */
      html[data-theme="light"]:not(.f1-theme-measuring) body {
        background-color: #f1f5f9 !important;
        color: #0f172a !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bg="canvas"] {
        background-color: #f1f5f9 !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bg="surface"] {
        background-color: #ffffff !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bg="chip"] {
        background-color: #e8eef6 !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bg="glass"] {
        background-color: rgba(255, 255, 255, 0.94) !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bg="tint"] {
        background-color: rgba(15, 23, 42, 0.05) !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bg="backdrop"] {
        background-color: rgba(15, 23, 42, 0.42) !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-grad="surface"] {
        background-image: linear-gradient(165deg, #ffffff 0%, #f8fafc 100%) !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-grad="hero"] {
        background-image: linear-gradient(165deg, #ffffff 0%, #fff4f4 100%) !important;
      }

      /* 텍스트 대비 보정 */
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="ink"] { color: #0f172a !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="muted"] { color: #475569 !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="white"] { color: #ffffff !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="amber"] { color: #b45309 !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="sky"] { color: #0369a1 !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="purple"] { color: #7e22ce !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="green"] { color: #15803d !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-fg="red"] { color: #c80500 !important; }

      /* 테두리 (팀 컬러 포인트 선은 건드리지 않고 무채색 테두리 면만 선택 보정) */
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bdt="1"] { border-top-color: rgba(15, 23, 42, 0.12) !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bdr="1"] { border-right-color: rgba(15, 23, 42, 0.12) !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bdb="1"] { border-bottom-color: rgba(15, 23, 42, 0.12) !important; }
      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-bdl="1"] { border-left-color: rgba(15, 23, 42, 0.12) !important; }

      html[data-theme="light"]:not(.f1-theme-measuring) [data-f1lt-sh="1"] {
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.07) !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) input,
      html[data-theme="light"]:not(.f1-theme-measuring) select,
      html[data-theme="light"]:not(.f1-theme-measuring) textarea {
        background-color: #ffffff !important;
        color: #0f172a !important;
        border-color: rgba(15, 23, 42, 0.16) !important;
      }
      html[data-theme="light"]:not(.f1-theme-measuring) input::placeholder,
      html[data-theme="light"]:not(.f1-theme-measuring) textarea::placeholder {
        color: #64748b !important;
      }

      /* =================================================================
         B. 트랙 가이드 (track-guide.js · #f1-tg-page) 라이트 모드
         ================================================================= */
      html[data-theme="light"] #f1-tg-page {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-header {
        background: rgba(255, 255, 255, 0.95) !important;
        border-bottom-color: rgba(15, 23, 42, 0.1) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-back,
      html[data-theme="light"] #f1-tg-page .tgp-bm-btn,
      html[data-theme="light"] #f1-tg-page .tgp-zbtn,
      html[data-theme="light"] #f1-tg-page .tgp-nav-btn {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-title { color: #0f172a !important; }
      html[data-theme="light"] #f1-tg-page .tgp-sub,
      html[data-theme="light"] #f1-tg-page .tgp-legend,
      html[data-theme="light"] #f1-tg-page .tgp-nav-pos,
      html[data-theme="light"] #f1-tg-page .tgp-spec-k,
      html[data-theme="light"] #f1-tg-page .tgp-guide-label,
      html[data-theme="light"] #f1-tg-page .tgp-loading { color: #64748b !important; }
      html[data-theme="light"] #f1-tg-page .tgp-card {
        background: #ffffff !important;
        border-color: rgba(15, 23, 42, 0.09) !important;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-badge {
        color: #c80500 !important;
        background: rgba(225, 6, 0, 0.09) !important;
        border-color: rgba(225, 6, 0, 0.25) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-map-box {
        background-color: #f8fafc !important;
        background-image: radial-gradient(rgba(15, 23, 42, 0.13) 1px, transparent 1px) !important;
        border-color: rgba(15, 23, 42, 0.1) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-viewport > path:nth-of-type(1) { stroke: #cbd5e1 !important; }
      html[data-theme="light"] #f1-tg-page .tgp-viewport > path:nth-of-type(2) {
        stroke: #0f172a !important;
        filter: none !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-leader { stroke: rgba(71, 85, 105, 0.55) !important; }
      html[data-theme="light"] #f1-tg-page .tgp-apex { fill: #64748b !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.is-key .tgp-apex { fill: #d97706 !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin-dot { fill: #ffffff !important; stroke: #475569 !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin text { fill: #0f172a !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.is-key .tgp-pin-dot { fill: #fef3c7 !important; stroke: #d97706 !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.is-key text { fill: #92400e !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.active .tgp-pin-dot { fill: #e10600 !important; stroke: #ffffff !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.active text { fill: #ffffff !important; }
      html[data-theme="light"] #f1-tg-page .tgp-map-note {
        background: rgba(255, 255, 255, 0.92) !important;
        color: #475569 !important;
        border: 1px solid rgba(15, 23, 42, 0.08);
      }
      html[data-theme="light"] #f1-tg-page .tgp-chip {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.13) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-chip.is-key {
        background: #fffbeb !important;
        border-color: #f59e0b !important;
        color: #b45309 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-chip.active {
        background: #e10600 !important;
        border-color: #e10600 !important;
        color: #ffffff !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-corner-card {
        background: #fff5f5 !important;
        border-color: rgba(225, 6, 0, 0.24) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-corner-name,
      html[data-theme="light"] #f1-tg-page .tgp-sec-title,
      html[data-theme="light"] #f1-tg-page .tgp-spec-v { color: #0f172a !important; }
      html[data-theme="light"] #f1-tg-page .tgp-dir-tag {
        background: rgba(15, 23, 42, 0.08) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-gear {
        color: #b45309 !important;
        background: #fef3c7 !important;
        border-color: #fcd34d !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-corner-tip,
      html[data-theme="light"] #f1-tg-page .tgp-guide-text { color: #334155 !important; }
      html[data-theme="light"] #f1-tg-page .tgp-corner-nav { border-top-color: rgba(15, 23, 42, 0.08) !important; }
      html[data-theme="light"] #f1-tg-page .tgp-spec,
      html[data-theme="light"] #f1-tg-page .tgp-archive-row {
        background: #f8fafc !important;
        border-color: rgba(15, 23, 42, 0.08) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-guide-item {
        background: #f8fafc !important;
        border-left-color: #e10600 !important;
      }

      /* =================================================================
         C. 차량 실사 갤러리 (car-visuals.js · #f1-cv-page) 라이트 모드
         ================================================================= */
      html[data-theme="light"] #f1-cv-page {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-header { background: rgba(255, 255, 255, 0.95) !important; }
      html[data-theme="light"] #f1-cv-page .cvp-back,
      html[data-theme="light"] #f1-cv-page .cvp-bm-btn,
      html[data-theme="light"] #f1-cv-page .cvp-retry-btn {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-title,
      html[data-theme="light"] #f1-cv-page .cvp-sec-title,
      html[data-theme="light"] #f1-cv-page .cvp-spec-v,
      html[data-theme="light"] #f1-cv-page .cvp-part-title { color: #0f172a !important; }
      html[data-theme="light"] #f1-cv-page .cvp-sub,
      html[data-theme="light"] #f1-cv-page .cvp-spec-k,
      html[data-theme="light"] #f1-cv-page .cvp-caption-bar,
      html[data-theme="light"] #f1-cv-page .cvp-empty { color: #64748b !important; }
      html[data-theme="light"] #f1-cv-page .cvp-card {
        background: #ffffff !important;
        border-color: rgba(15, 23, 42, 0.09) !important;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05) !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-era-badge {
        background: #f8fafc !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-source-tag {
        color: #0369a1 !important;
        background: #e0f2fe !important;
        border-color: #bae6fd !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-stage {
        background: #e2e8f0 !important;
        border-color: rgba(15, 23, 42, 0.1) !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-shimmer {
        color: #475569 !important;
        background: linear-gradient(110deg, #e2e8f0 8%, #f8fafc 18%, #e2e8f0 33%) !important;
        background-size: 200% 100% !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-caption-link { color: #0284c7 !important; }
      html[data-theme="light"] #f1-cv-page .cvp-thumb-btn {
        background: #e2e8f0 !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-part-chip {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.12) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-part-chip.active {
        color: #ffffff !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
      }
      html[data-theme="light"] #f1-cv-page .cvp-part-box {
        background: #f8fafc !important;
        border-left-color: var(--team-accent, #e10600) !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-spec,
      html[data-theme="light"] #f1-cv-page .cvp-archive-row {
        background: #f8fafc !important;
        border-color: rgba(15, 23, 42, 0.08) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-part-desc { color: #334155 !important; }

      /* =================================================================
         D. GP 결승/예선/스프린트 (gp-detail.js · #f1-gp-page) 라이트 모드
         ================================================================= */
      html[data-theme="light"] #f1-gp-page {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-header,
      html[data-theme="light"] #f1-gp-page .gpp-tabs-bar {
        background: rgba(255, 255, 255, 0.95) !important;
        border-bottom-color: rgba(15, 23, 42, 0.1) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-back,
      html[data-theme="light"] #f1-gp-page .gpp-bm-btn {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-title,
      html[data-theme="light"] #f1-gp-page .gpp-sec-title,
      html[data-theme="light"] #f1-gp-page .gpp-pod-name,
      html[data-theme="light"] #f1-gp-page .gpp-pole-driver,
      html[data-theme="light"] #f1-gp-page .gpp-driver-name,
      html[data-theme="light"] #f1-gp-page .gpp-time-main,
      html[data-theme="light"] #f1-gp-page .gpp-qcode { color: #0f172a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-time-main.dnf { color: #dc2626 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-sub,
      html[data-theme="light"] #f1-gp-page .gpp-pod-team,
      html[data-theme="light"] #f1-gp-page .gpp-pole-team,
      html[data-theme="light"] #f1-gp-page .gpp-team-sub,
      html[data-theme="light"] #f1-gp-page .gpp-time-sub,
      html[data-theme="light"] #f1-gp-page .gpp-subbar > span,
      html[data-theme="light"] #f1-gp-page .gpp-loading { color: #64748b !important; }
      html[data-theme="light"] #f1-gp-page .gpp-tab {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.1) !important;
        color: #475569 !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-tab.active {
        background: #e10600 !important;
        border-color: #e10600 !important;
        color: #ffffff !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-card {
        background: #ffffff !important;
        border-color: rgba(15, 23, 42, 0.09) !important;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-spinner {
        border-color: rgba(15, 23, 42, 0.12) !important;
        border-top-color: #e10600 !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-hero-label {
        color: #c80500 !important;
        background: rgba(225, 6, 0, 0.09) !important;
        border-color: rgba(225, 6, 0, 0.25) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-pod-item {
        background: #f8fafc !important;
        border-right-color: rgba(15, 23, 42, 0.08) !important;
        border-bottom-color: rgba(15, 23, 42, 0.08) !important;
        border-left-color: rgba(15, 23, 42, 0.08) !important;
        border-top-color: var(--tc, #e10600) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-pole-hero,
      html[data-theme="light"] #f1-gp-page .gpp-row {
        background: #f8fafc !important;
        border-top-color: rgba(15, 23, 42, 0.08) !important;
        border-right-color: rgba(15, 23, 42, 0.08) !important;
        border-bottom-color: rgba(15, 23, 42, 0.08) !important;
        border-left-color: var(--tc, #64748b) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-fallback-row {
        background: #f8fafc !important;
        border-color: rgba(15, 23, 42, 0.08) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-row.is-pole {
        background: #faf5ff !important;
        border-top-color: rgba(126, 34, 206, 0.24) !important;
        border-right-color: rgba(126, 34, 206, 0.24) !important;
        border-bottom-color: rgba(126, 34, 206, 0.24) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-pod-pos,
      html[data-theme="light"] #f1-gp-page .gpp-pos.top1 { color: #b45309 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pod-item.p2 .gpp-pod-pos,
      html[data-theme="light"] #f1-gp-page .gpp-pos.top2 { color: #475569 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pod-item.p3 .gpp-pod-pos,
      html[data-theme="light"] #f1-gp-page .gpp-pos.top3 { color: #c2410c !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pos { color: #334155 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-fl-bar {
        background: #f3e8ff !important;
        border-color: #d8b4fe !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-fl-tag { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-fl-val { color: #3b0764 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pole-time,
      html[data-theme="light"] #f1-gp-page .gpp-row.is-pole .gpp-time-main { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pole-margin { color: #15803d !important; }
      html[data-theme="light"] #f1-gp-page .gpp-delta.up { color: #16a34a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-delta.down { color: #dc2626 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pts { color: #0284c7 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-mini-badge {
        background: #f3e8ff !important;
        color: #7e22ce !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-mini-badge.pen {
        background: #fef3c7 !important;
        color: #b45309 !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-view-toggle {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.12) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-vt-btn { color: #475569 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-vt-btn.active {
        background: #e10600 !important;
        color: #ffffff !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-notice {
        background: #e0f2fe !important;
        border-color: #7dd3fc !important;
        color: #0369a1 !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-qtable th {
        color: #64748b !important;
        border-bottom-color: rgba(15, 23, 42, 0.12) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td {
        color: #475569 !important;
        border-bottom-color: rgba(15, 23, 42, 0.07) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td.left:first-child { color: #0f172a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable tr:first-child td.left:first-child { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td.best { color: #0f172a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td.pole-t { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-cutline { color: #dc2626 !important; }

      /* =================================================================
         E. 플로팅 다크/라이트 스위처 버튼
         ================================================================= */
      #f1-theme-fab {
        position: fixed;
        right: 14px;
        bottom: calc(16px + env(safe-area-inset-bottom));
        z-index: 100000;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 38px;
        padding: 0 13px;
        border-radius: 999px;
        font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        transition: transform 0.15s ease, background-color 0.2s ease, color 0.2s ease;
        background: rgba(15, 23, 42, 0.88);
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.42);
      }
      #f1-theme-fab:active { transform: scale(0.94); }
      html[data-theme="light"] #f1-theme-fab {
        background: rgba(255, 255, 255, 0.95);
        color: #0f172a;
        border: 1px solid rgba(15, 23, 42, 0.16);
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.15);
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 3. 실시간 DOM 계산 기반 라이트 모드 스캔 (Read → Write 일괄 처리 · 깜빡임 없음)
  // =========================================================================
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT", "BR", "IMG", "CANVAS", "VIDEO", "SOURCE"]);
  const DATA_ATTRS = [
    "data-f1lt-bg",
    "data-f1lt-grad",
    "data-f1lt-fg",
    "data-f1lt-bdt",
    "data-f1lt-bdr",
    "data-f1lt-bdb",
    "data-f1lt-bdl",
    "data-f1lt-sh"
  ];

  function isManagedModule(el) {
    if (!el || !el.closest) return false;
    return Boolean(
      el.id === "f1-theme-fab" ||
        el.closest("#f1-tg-page") ||
        el.closest("#f1-cv-page") ||
        el.closest("#f1-gp-page") ||
        el.closest(".cvp-lightbox")
    );
  }

  function clearLightAttrs() {
    const nodes = document.querySelectorAll(
      "[data-f1lt-bg],[data-f1lt-grad],[data-f1lt-fg],[data-f1lt-bdt],[data-f1lt-bdr],[data-f1lt-bdb],[data-f1lt-bdl],[data-f1lt-sh]"
    );
    for (const el of nodes) {
      for (const a of DATA_ATTRS) el.removeAttribute(a);
    }
  }

  function rescanLightDom() {
    if (isScanning) return;
    if (document.documentElement.dataset.theme !== "light") return;
    if (!document.body) return;

    isScanning = true;
    const html = document.documentElement;
    html.classList.add("f1-theme-measuring");

    try {
      const vw = window.innerWidth || 390;
      const vh = window.innerHeight || 844;
      const bgState = new WeakMap();
      bgState.set(document.body, "light");

      const ops = [];
      const nodes = document.body.querySelectorAll("*");

      // 1) READ PHASE: 원본 다크 스타일을 일괄 판독 (DOM 변경 금지)
      for (const el of nodes) {
        if (SKIP_TAGS.has(el.tagName)) continue;
        if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") continue;
        if (isManagedModule(el)) continue;

        const cs = getComputedStyle(el);
        if (cs.display === "none") continue;

        const parentState = bgState.get(el.parentElement) || "light";
        let myState = parentState;
        let bg = "";
        let grad = "";
        let fg = "";
        let bdt = "";
        let bdr = "";
        let bdb = "";
        let bdl = "";
        let sh = "";

        // A) 그라데이션 배경 판별
        const gType = classifyGradient(cs.backgroundImage);
        if (gType === "surface" || gType === "hero") {
          grad = gType;
          myState = "light";
        } else if (gType === "brand-dark") {
          myState = "accent-dark";
        } else if (gType === "brand-light") {
          myState = "accent-light";
        }

        // B) 단색 / 반투명 배경 판별
        const bgc = parseRgb(cs.backgroundColor);
        if (bgc && bgc.a > 0.01) {
          if (isDarkNeutral(bgc)) {
            if (bgc.a >= 0.95) {
              if (bgc.lum < 0.085) bg = "canvas";
              else if (bgc.lum < 0.165) bg = "surface";
              else bg = "chip";
              myState = "light";
            } else if (bgc.a >= 0.42) {
              // 전체 화면 모달 백드롭 vs 상단 글래스 헤더/시트 구분
              const r = cs.position === "fixed" ? el.getBoundingClientRect() : null;
              const isBackdrop = Boolean(r && r.width >= vw * 0.94 && r.height >= vh * 0.92 && bgc.lum < 0.14);
              bg = isBackdrop ? "backdrop" : "glass";
              myState = "light";
            } else if (parentState === "light") {
              bg = "tint";
              myState = "light";
            }
          } else if (isTranslucentWhite(bgc)) {
            if (parentState === "light") {
              bg = "tint";
              myState = "light";
            }
          } else if (bgc.a >= 0.55) {
            // 유채색(팀 컬러 / F1 레드 / 밝은 배경 등)
            myState = bgc.lum < 0.56 ? "accent-dark" : "accent-light";
          }
        }

        bgState.set(el, myState);

        // C) 글자 색상 판별
        const fgc = parseRgb(cs.color);
        if (fgc) {
          if (myState === "accent-dark") {
            if (fgc.lum < 0.65) fg = "white";
          } else {
            fg = classifyLightFg(fgc);
          }
        }

        // D) 테두리 (무채색 면만 골라서 변환 → 팀 컬러 포인트 선 보존)
        if (parseFloat(cs.borderTopWidth) > 0) {
          const bc = parseRgb(cs.borderTopColor);
          if (isTranslucentWhite(bc) || (isDarkNeutral(bc) && bc.a >= 0.4)) bdt = "1";
        }
        if (parseFloat(cs.borderRightWidth) > 0) {
          const bc = parseRgb(cs.borderRightColor);
          if (isTranslucentWhite(bc) || (isDarkNeutral(bc) && bc.a >= 0.4)) bdr = "1";
        }
        if (parseFloat(cs.borderBottomWidth) > 0) {
          const bc = parseRgb(cs.borderBottomColor);
          if (isTranslucentWhite(bc) || (isDarkNeutral(bc) && bc.a >= 0.4)) bdb = "1";
        }
        if (parseFloat(cs.borderLeftWidth) > 0) {
          const bc = parseRgb(cs.borderLeftColor);
          if (isTranslucentWhite(bc) || (isDarkNeutral(bc) && bc.a >= 0.4)) bdl = "1";
        }

        // E) 무거운 다크 그림자 완화
        if (cs.boxShadow && cs.boxShadow !== "none" && /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.[2-9]/i.test(cs.boxShadow)) {
          sh = "1";
        }

        ops.push({ el, bg, grad, fg, bdt, bdr, bdb, bdl, sh });
      }

      // 2) WRITE PHASE: 일괄 속성 반영
      for (const o of ops) {
        const el = o.el;
        if (o.bg) el.setAttribute("data-f1lt-bg", o.bg);
        else el.removeAttribute("data-f1lt-bg");

        if (o.grad) el.setAttribute("data-f1lt-grad", o.grad);
        else el.removeAttribute("data-f1lt-grad");

        if (o.fg) el.setAttribute("data-f1lt-fg", o.fg);
        else el.removeAttribute("data-f1lt-fg");

        if (o.bdt) el.setAttribute("data-f1lt-bdt", "1");
        else el.removeAttribute("data-f1lt-bdt");

        if (o.bdr) el.setAttribute("data-f1lt-bdr", "1");
        else el.removeAttribute("data-f1lt-bdr");

        if (o.bdb) el.setAttribute("data-f1lt-bdb", "1");
        else el.removeAttribute("data-f1lt-bdb");

        if (o.bdl) el.setAttribute("data-f1lt-bdl", "1");
        else el.removeAttribute("data-f1lt-bdl");

        if (o.sh) el.setAttribute("data-f1lt-sh", "1");
        else el.removeAttribute("data-f1lt-sh");
      }
    } finally {
      html.classList.remove("f1-theme-measuring");
      isScanning = false;
    }
  }

  function scheduleScan(delay = 45) {
    if (document.documentElement.dataset.theme !== "light") return;
    clearTimeout(scanTimer);
    scanTimer = setTimeout(rescanLightDom, delay);
  }

  // =========================================================================
  // 4. 테마 적용, 저장, 상태바 동기화 & 플로팅 버튼
  // =========================================================================
  function updateMetaThemeColor(mode) {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", mode === "light" ? "#f1f5f9" : "#070a10");
  }

  function applyTheme(mode) {
    const next = mode === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {}
    updateMetaThemeColor(next);

    const fab = document.getElementById("f1-theme-fab");
    if (fab) {
      fab.innerHTML = next === "light" ? "🌙 다크" : "☀️ 라이트";
      fab.setAttribute("aria-label", next === "light" ? "다크 모드로 전환" : "라이트 모드로 전환");
    }

    if (next === "light") {
      rescanLightDom();
      setTimeout(rescanLightDom, 180);
      setTimeout(rescanLightDom, 500);
    } else {
      clearLightAttrs();
    }
  }

  function mountFab() {
    if (document.getElementById("f1-theme-fab")) return;
    const btn = document.createElement("button");
    btn.id = "f1-theme-fab";
    btn.type = "button";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const cur = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      applyTheme(cur === "light" ? "dark" : "light");
    });
    document.body.appendChild(btn);
  }

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return "dark";
  }

  function init() {
    injectStyles();
    mountFab();
    applyTheme(getSavedTheme());

    const observer = new MutationObserver((mutations) => {
      if (isScanning || document.documentElement.dataset.theme !== "light") return;
      for (const m of mutations) {
        if (m.target && isManagedModule(m.target)) continue;
        scheduleScan(45);
        break;
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "aria-selected", "hidden", "open"]
    });

    document.addEventListener("click", () => scheduleScan(65), true);
    document.addEventListener("change", () => scheduleScan(65), true);
    document.addEventListener("input", () => scheduleScan(90), true);
  }

  window.F1Theme = {
    set: applyTheme,
    toggle: () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"),
    rescan: rescanLightDom,
    get: () => document.documentElement.dataset.theme || "dark"
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
