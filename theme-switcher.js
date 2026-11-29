/* F1 Library - Global Dark / Light Theme Switcher (v1) */
(function () {
  if (window.__F1_THEME_SWITCHER_V1__) return;
  window.__F1_THEME_SWITCHER_V1__ = true;

  const STORAGE_KEY = "f1_library_theme_v1";

  // =========================================================================
  // 1. 색상 분석 & 다크→라이트 자동 매핑 유틸리티 (index.html 기본 화면용)
  // =========================================================================
  function parseColor(raw) {
    if (!raw || typeof raw !== "string") return null;
    const s = raw.trim().toLowerCase();

    // Hex (#rgb, #rrggbb, #rrggbbaa)
    const hm = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/);
    if (hm) {
      const hex = hm[1];
      let r, g, b, a = 1;
      if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
      } else {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
        if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255;
      }
      return enrichColor(r, g, b, a);
    }

    // rgb() / rgba()
    const rm = s.match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
    if (rm) {
      const r = Math.min(255, Number(rm[1]));
      const g = Math.min(255, Number(rm[2]));
      const b = Math.min(255, Number(rm[3]));
      let a = 1;
      if (rm[4] !== undefined) {
        a = rm[4].endsWith("%") ? parseFloat(rm[4]) / 100 : parseFloat(rm[4]);
      }
      return enrichColor(r, g, b, a);
    }

    if (s === "white") return enrichColor(255, 255, 255, 1);
    if (s === "black") return enrichColor(0, 0, 0, 1);
    return null;
  }

  function enrichColor(r, g, b, a) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const l = (max + min) / 510; // 0..1
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const isNeutral = chroma <= 42;
    return { r, g, b, a, chroma, l, lum, isNeutral };
  }

  function mapDarkBgToLight(c) {
    if (!c || !c.isNeutral) return null;
    if (c.a < 0.01) return null;

    // 반투명 흰색 오버레이 (다크 UI 카드/칩/구분선)
    if (c.l > 0.82 && c.a <= 0.25) {
      const na = Math.min(0.16, Math.max(0.035, c.a * 0.95));
      return `rgba(15, 23, 42, ${na.toFixed(3)})`;
    }
    // 반투명 어두운 배경 (글래스 헤더 등)
    if (c.l < 0.25 && c.a < 0.98 && c.a >= 0.45) {
      return `rgba(255, 255, 255, ${Math.min(0.96, c.a + 0.04).toFixed(2)})`;
    }
    // 불투명 다크 배경 단계별 매핑
    if (c.l < 0.08) return "#f1f5f9"; // 최하단 캔버스
    if (c.l < 0.16) return "#ffffff"; // 카드·서피스
    if (c.l < 0.28) return "#e8eef6"; // 입력창·보조 칩
    return null;
  }

  function mapLightTextToDark(c) {
    if (!c || !c.isNeutral || c.a < 0.2) return null;
    if (c.l >= 0.80) return c.a < 0.95 ? `rgba(15, 23, 42, ${c.a.toFixed(2)})` : "#0f172a";
    if (c.l >= 0.52) return "#475569";
    return null;
  }

  function mapBorderColorToLight(c) {
    if (!c || !c.isNeutral) return null;
    if (c.l > 0.78 && c.a <= 0.35) {
      return `rgba(15, 23, 42, ${Math.min(0.2, Math.max(0.09, c.a * 0.95)).toFixed(3)})`;
    }
    if (c.l < 0.36 && c.a >= 0.4) {
      return "rgba(15, 23, 42, 0.14)";
    }
    return null;
  }

  function mapRootVar(name, rawVal) {
    const n = name.toLowerCase();
    const c = parseColor(rawVal);
    if (!c || !c.isNeutral) return null;

    if (/border|line|divider|stroke/.test(n)) {
      return mapBorderColorToLight(c) || "rgba(15, 23, 42, 0.12)";
    }
    if (/text|fg|ink|muted|sub|dim/.test(n)) {
      return mapLightTextToDark(c);
    }
    if (/bg|surface|card|panel|sheet|modal|elev|nav|header|input|chip/.test(n)) {
      return mapDarkBgToLight(c);
    }
    // 이름에 힌트가 없으면 명도로 판단
    if (c.l < 0.26) return mapDarkBgToLight(c);
    if (c.l > 0.78 && c.a <= 0.25) return mapBorderColorToLight(c);
    if (c.l >= 0.55) return mapLightTextToDark(c);
    return null;
  }

  function scopeSelector(selText) {
    return selText
      .split(",")
      .map((part) => {
        const s = part.trim();
        if (!s) return "";
        if (s === ":root" || s === "html") return 'html[data-theme="light"]';
        if (/^(html|:root)[\s.:#\[]/.test(s)) {
          return s.replace(/^(html|:root)/, 'html[data-theme="light"]');
        }
        return `html[data-theme="light"] ${s}`;
      })
      .filter(Boolean)
      .join(", ");
  }

  function isAccentBgValue(val) {
    if (!val) return false;
    const s = val.toLowerCase();
    if (/var\([^)]*(red|accent|primary|brand|gold|green|blue|purple|team|f1)/i.test(s)) return true;
    const c = parseColor(s);
    if (c && !c.isNeutral && c.a >= 0.35) return true;
    if (/gradient\(/i.test(s)) {
      const tokens = s.match(/#[0-9a-f]{3,8}|rgba?\([^)]+\)/gi) || [];
      if (tokens.some((t) => {
        const pc = parseColor(t);
        return pc && !pc.isNeutral;
      })) {
        return true;
      }
    }
    return false;
  }

  function buildAutoBaseLightCss() {
    const rootVarDecls = [];
    const ruleDecls = [];

    function walkRules(rules) {
      for (const rule of rules) {
        if (rule.type === 4 && rule.cssRules) {
          // @media 규칙 내부도 처리
          const inner = [];
          for (const sub of rule.cssRules) {
            const out = transformStyleRule(sub, rootVarDecls);
            if (out) inner.push(out);
          }
          if (inner.length) {
            ruleDecls.push(`@media ${rule.conditionText} { ${inner.join(" ")} }`);
          }
        } else if (rule.type === 1) {
          const out = transformStyleRule(rule, rootVarDecls);
          if (out) ruleDecls.push(out);
        }
      }
    }

    function transformStyleRule(rule, rootVarsOut) {
      const sel = rule.selectorText || "";
      if (!sel || /#f1-(tg|cv|gp|theme)-/.test(sel)) return "";

      const st = rule.style;
      // :root CSS 변수 자동 변환
      if (/^(:root|html|body)(\s*,\s*(:root|html|body))*$/i.test(sel.trim())) {
        for (let i = 0; i < st.length; i++) {
          const prop = st[i];
          if (prop.startsWith("--")) {
            const val = st.getPropertyValue(prop).trim();
            const mapped = mapRootVar(prop, val);
            if (mapped) rootVarsOut.push(`${prop}: ${mapped};`);
          }
        }
      }

      const decls = [];
      const bgRaw = (st.getPropertyValue("background") || "").trim();
      const bgColorRaw = (st.getPropertyValue("background-color") || "").trim();
      const colorRaw = (st.getPropertyValue("color") || "").trim();
      const borderColorRaw = (st.getPropertyValue("border-color") || "").trim();
      const borderRaw = (st.getPropertyValue("border") || "").trim();
      const shadowRaw = (st.getPropertyValue("box-shadow") || "").trim();

      const hasAccentBg = isAccentBgValue(bgRaw) || isAccentBgValue(bgColorRaw);

      if (bgColorRaw && !bgColorRaw.includes("var(")) {
        const mapped = mapDarkBgToLight(parseColor(bgColorRaw));
        if (mapped) decls.push(`background-color: ${mapped};`);
      } else if (bgRaw && !bgRaw.includes("var(")) {
        if (/gradient\(/i.test(bgRaw)) {
          const tokens = bgRaw.match(/#[0-9a-f]{3,8}|rgba?\([^)]+\)/gi) || [];
          const parsed = tokens.map(parseColor).filter(Boolean);
          if (parsed.length && parsed.every((p) => p.isNeutral && p.l < 0.28)) {
            decls.push("background: linear-gradient(165deg, #ffffff 0%, #f1f5f9 100%);");
          }
        } else {
          const mapped = mapDarkBgToLight(parseColor(bgRaw));
          if (mapped) decls.push(`background: ${mapped};`);
        }
      }

      if (colorRaw && !colorRaw.includes("var(") && !hasAccentBg) {
        const mapped = mapLightTextToDark(parseColor(colorRaw));
        if (mapped) decls.push(`color: ${mapped};`);
      }

      if (borderColorRaw && !borderColorRaw.includes("var(")) {
        const mapped = mapBorderColorToLight(parseColor(borderColorRaw));
        if (mapped) decls.push(`border-color: ${mapped};`);
      } else if (borderRaw && !borderRaw.includes("var(")) {
        const token = borderRaw.match(/#[0-9a-f]{3,8}|rgba?\([^)]+\)/i);
        if (token) {
          const mapped = mapBorderColorToLight(parseColor(token[0]));
          if (mapped) decls.push(`border-color: ${mapped};`);
        }
      }

      if (shadowRaw && /rgba\(\s*0\s*,\s*0\s*,\s*0/i.test(shadowRaw)) {
        decls.push("box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);");
      }

      if (!decls.length) return "";
      const scoped = scopeSelector(sel);
      return scoped ? `${scoped} { ${decls.join(" ")} }` : "";
    }

    for (const sheet of Array.from(document.styleSheets)) {
      const ownerId = (sheet.ownerNode && sheet.ownerNode.id) || "";
      if (/^f1-(tg|cv|gp|theme)-/.test(ownerId)) continue;
      try {
        if (sheet.cssRules) walkRules(sheet.cssRules);
      } catch (_) {
        // 외부 도메인 스타일시트는 건너뜀
      }
    }

    let css = "";
    if (rootVarDecls.length) {
      css += `html[data-theme="light"] { ${rootVarDecls.join(" ")} }\n`;
    }
    css += ruleDecls.join("\n");
    return css;
  }

  // =========================================================================
  // 2. 전체 모듈(트랙 · 차량 · GP) & 토글 버튼 전용 라이트 테마 CSS
  // =========================================================================
  function injectThemeStyles() {
    if (!document.getElementById("f1-theme-base-style")) {
      const autoCss = buildAutoBaseLightCss();
      const baseStyle = document.createElement("style");
      baseStyle.id = "f1-theme-base-style";
      baseStyle.textContent = autoCss;
      document.head.appendChild(baseStyle);
    }

    if (document.getElementById("f1-theme-main-style")) return;
    const style = document.createElement("style");
    style.id = "f1-theme-main-style";
    style.textContent = `
      html[data-theme="dark"] { color-scheme: dark; }
      html[data-theme="light"] { color-scheme: light; }

      /* 기본 앱(index.html) 안전장치 & 공통 라이트 보정 */
      html[data-theme="light"] body {
        background-color: #f1f5f9;
        color: #0f172a;
      }
      html[data-theme="light"] input,
      html[data-theme="light"] select,
      html[data-theme="light"] textarea {
        background-color: #ffffff;
        color: #0f172a;
        border-color: rgba(15, 23, 42, 0.16);
      }
      html[data-theme="light"] .f1-lt-on-accent,
      html[data-theme="light"] .f1-lt-on-accent * {
        color: #ffffff !important;
      }

      /* Tailwind 유틸리티 클래스 사용 시 보정 */
      html[data-theme="light"] .bg-slate-950,
      html[data-theme="light"] .bg-zinc-950,
      html[data-theme="light"] .bg-neutral-950,
      html[data-theme="light"] .bg-gray-950,
      html[data-theme="light"] .bg-black { background-color: #f1f5f9 !important; }
      html[data-theme="light"] .bg-slate-900,
      html[data-theme="light"] .bg-zinc-900,
      html[data-theme="light"] .bg-neutral-900,
      html[data-theme="light"] .bg-gray-900 { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-slate-800,
      html[data-theme="light"] .bg-zinc-800,
      html[data-theme="light"] .bg-gray-800 { background-color: #e8eef6 !important; }
      html[data-theme="light"] .text-white,
      html[data-theme="light"] .text-slate-100,
      html[data-theme="light"] .text-slate-200 { color: #0f172a !important; }
      html[data-theme="light"] .text-slate-300,
      html[data-theme="light"] .text-slate-400,
      html[data-theme="light"] .text-gray-400 { color: #475569 !important; }
      html[data-theme="light"] .border-slate-800,
      html[data-theme="light"] .border-slate-700,
      html[data-theme="light"] .border-zinc-800 { border-color: rgba(15, 23, 42, 0.12) !important; }

      /* =================================================================
         A. 트랙 가이드 (track-guide.js · #f1-tg-page) 라이트 모드
         ================================================================= */
      html[data-theme="light"] #f1-tg-page {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-header {
        background: rgba(255, 255, 255, 0.94) !important;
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
      /* FIA 화이트 블루프린트 스타일 GPS 트랙 라인 */
      html[data-theme="light"] #f1-tg-page .tgp-viewport > path:nth-of-type(1) {
        stroke: #cbd5e1 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-viewport > path:nth-of-type(2) {
        stroke: #0f172a !important;
        filter: none !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-leader {
        stroke: rgba(71, 85, 105, 0.55) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-apex { fill: #64748b !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.is-key .tgp-apex { fill: #d97706 !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin-dot {
        fill: #ffffff !important;
        stroke: #475569 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-pin text { fill: #0f172a !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.is-key .tgp-pin-dot {
        fill: #fef3c7 !important;
        stroke: #d97706 !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-pin.is-key text { fill: #92400e !important; }
      html[data-theme="light"] #f1-tg-page .tgp-pin.active .tgp-pin-dot {
        fill: #e10600 !important;
        stroke: #ffffff !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-pin.active text { fill: #ffffff !important; }
      html[data-theme="light"] #f1-tg-page .tgp-map-note {
        background: rgba(255, 255, 255, 0.9) !important;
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
      html[data-theme="light"] #f1-tg-page .tgp-corner-nav {
        border-top-color: rgba(15, 23, 42, 0.08) !important;
      }
      html[data-theme="light"] #f1-tg-page .tgp-spec,
      html[data-theme="light"] #f1-tg-page .tgp-guide-item,
      html[data-theme="light"] #f1-tg-page .tgp-archive-row {
        background: #f8fafc !important;
        border-color: rgba(15, 23, 42, 0.08) !important;
        color: #334155 !important;
      }

      /* =================================================================
         B. 차량 실사 갤러리 (car-visuals.js · #f1-cv-page) 라이트 모드
         ================================================================= */
      html[data-theme="light"] #f1-cv-page {
        background: #f1f5f9 !important;
        color: #0f172a !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-header {
        background: rgba(255, 255, 255, 0.94) !important;
      }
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
      html[data-theme="light"] #f1-cv-page .cvp-part-box,
      html[data-theme="light"] #f1-cv-page .cvp-spec,
      html[data-theme="light"] #f1-cv-page .cvp-archive-row {
        background: #f8fafc !important;
        border-color: rgba(15, 23, 42, 0.08) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-part-desc { color: #334155 !important; }

      /* =================================================================
         C. GP 결승/예선/스프린트 (gp-detail.js · #f1-gp-page) 라이트 모드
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
      html[data-theme="light"] #f1-gp-page .gpp-pod-item,
      html[data-theme="light"] #f1-gp-page .gpp-pole-hero,
      html[data-theme="light"] #f1-gp-page .gpp-row,
      html[data-theme="light"] #f1-gp-page .gpp-fallback-row {
        background: #f8fafc !important;
        border-color: rgba(15, 23, 42, 0.08) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-row.is-pole {
        background: #faf5ff !important;
        border-color: rgba(126, 34, 206, 0.24) !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-pod-pos { color: #b45309 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pod-item.p2 .gpp-pod-pos { color: #475569 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pod-item.p3 .gpp-pod-pos { color: #c2410c !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pos { color: #334155 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pos.top1 { color: #b45309 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pos.top2 { color: #475569 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pos.top3 { color: #c2410c !important; }
      html[data-theme="light"] #f1-gp-page .gpp-fl-bar {
        background: #f3e8ff !important;
        border-color: #d8b4fe !important;
      }
      html[data-theme="light"] #f1-gp-page .gpp-fl-tag { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-fl-val { color: #3b0764 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pole-time,
      html[data-theme="light"] #f1-gp-page .gpp-row.is-pole .gpp-time-main {
        color: #7e22ce !important;
      }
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
         D. 플로팅 다크/라이트 스위처 버튼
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
        transition: transform 0.15s ease, background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
        background: rgba(15, 23, 42, 0.88);
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.42);
      }
      #f1-theme-fab:active { transform: scale(0.94); }
      html[data-theme="light"] #f1-theme-fab {
        background: rgba(255, 255, 255, 0.94);
        color: #0f172a;
        border: 1px solid rgba(15, 23, 42, 0.15);
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14);
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 3. 라이트 모드 대비 보호 (빨간/팀 컬러 버튼 위 글자가 어두워지는 현상 방지)
  // =========================================================================
  let contrastTimer = null;
  function guardAccentContrast() {
    if (document.documentElement.dataset.theme !== "light") {
      document.querySelectorAll(".f1-lt-on-accent").forEach((el) => el.classList.remove("f1-lt-on-accent"));
      return;
    }

    const targets = document.querySelectorAll(
      'button, [role="tab"], [class*="badge" i], [class*="pill" i], [class*="chip" i], [class*="tag" i]'
    );
    for (const el of targets) {
      if (
        el.id === "f1-theme-fab" ||
        el.closest("#f1-tg-page") ||
        el.closest("#f1-cv-page") ||
        el.closest("#f1-gp-page")
      ) {
        continue;
      }
      const bg = getComputedStyle(el).backgroundColor;
      const c = parseColor(bg);
      const needsWhite = Boolean(c && c.a >= 0.65 && c.lum < 0.54);
      el.classList.toggle("f1-lt-on-accent", needsWhite);
    }
  }

  function scheduleContrastGuard() {
    if (document.documentElement.dataset.theme !== "light") return;
    clearTimeout(contrastTimer);
    contrastTimer = setTimeout(guardAccentContrast, 70);
  }

  // =========================================================================
  // 4. 테마 적용, 저장, 상태바 동기화 & 스위처 버튼 생성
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

    guardAccentContrast();
    setTimeout(guardAccentContrast, 180);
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
    injectThemeStyles();
    mountFab();
    applyTheme(getSavedTheme());

    const observer = new MutationObserver((mutations) => {
      if (document.documentElement.dataset.theme !== "light") return;
      for (const m of mutations) {
        if (m.target && m.target.id === "f1-theme-fab") continue;
        scheduleContrastGuard();
        break;
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "aria-selected"]
    });
    document.addEventListener("click", scheduleContrastGuard, true);
  }

  window.F1Theme = {
    set: applyTheme,
    toggle: () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"),
    get: () => document.documentElement.dataset.theme || "dark"
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
