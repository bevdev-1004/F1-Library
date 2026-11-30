/* F1 Library - Zero-Flicker Universal Dark / Light Theme Switcher (v4) */
(function () {
  if (window.__F1_THEME_SWITCHER_V4__) return;
  window.__F1_THEME_SWITCHER_V4__ = true;

  const STORAGE_KEY = "f1_library_theme_v1";
  const DARK_ACCENT_VARS = new Set();
  let isCompiling = false;
  let probeCtx = null;

  // =========================================================================
  // 1. 범용 색상 파서 (Hex, rgb/rgba, CSS4 space rgb, hsl, Tailwind var, oklch)
  // =========================================================================
  function stripTwOpacity(str) {
    if (!str) return "";
    return String(str)
      .replace(/\s*\/\s*var\(\s*--tw-[a-z-]+-opacity(?:\s*,\s*[^)]+)?\s*\)/gi, "")
      .replace(/,\s*var\(\s*--tw-[a-z-]+-opacity(?:\s*,\s*[^)]+)?\s*\)/gi, ", 1");
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function enrichColor(r, g, b, a) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const isNeutral = chroma <= 50;
    return { r, g, b, a, chroma, lum, isNeutral };
  }

  function parseViaCanvas(str) {
    if (!/^(oklch|oklab|lab|lch|color|color-mix|hwb)\(/i.test(str)) return null;
    try {
      if (!probeCtx) {
        const cv = document.createElement("canvas");
        cv.width = 1;
        cv.height = 1;
        probeCtx = cv.getContext("2d", { willReadFrequently: true });
      }
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = "rgba(0,0,0,0)";
      probeCtx.fillStyle = str;
      probeCtx.fillRect(0, 0, 1, 1);
      const d = probeCtx.getImageData(0, 0, 1, 1).data;
      if (d[3] === 0 && !/\/\s*0(?:\.0+)?\s*\)/.test(str)) return null;
      return enrichColor(d[0], d[1], d[2], d[3] / 255);
    } catch (_) {
      return null;
    }
  }

  function parseColor(raw) {
    if (!raw || typeof raw !== "string") return null;
    const s = stripTwOpacity(raw).trim().toLowerCase();
    if (!s || s === "transparent" || s === "inherit" || s === "currentcolor" || s === "none") return null;
    if (s === "white") return enrichColor(255, 255, 255, 1);
    if (s === "black") return enrichColor(0, 0, 0, 1);

    const hm = s.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
    if (hm) {
      const hex = hm[1];
      let r, g, b, a = 1;
      if (hex.length <= 4) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
        if (hex.length === 4) a = parseInt(hex[3] + hex[3], 16) / 255;
      } else {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
        if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255;
      }
      return enrichColor(r, g, b, a);
    }

    const rm = s.match(/^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
    if (rm) {
      const ch = (v) => (v.endsWith("%") ? Math.round((parseFloat(v) / 100) * 255) : Math.min(255, Number(v)));
      const r = ch(rm[1]), g = ch(rm[2]), b = ch(rm[3]);
      let a = 1;
      if (rm[4] !== undefined) a = rm[4].endsWith("%") ? parseFloat(rm[4]) / 100 : parseFloat(rm[4]);
      return enrichColor(r, g, b, a);
    }

    const slm = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
    if (slm) {
      const [r, g, b] = hslToRgb(Number(slm[1]), Number(slm[2]), Number(slm[3]));
      let a = 1;
      if (slm[4] !== undefined) a = slm[4].endsWith("%") ? parseFloat(slm[4]) / 100 : parseFloat(slm[4]);
      return enrichColor(r, g, b, a);
    }

    return parseViaCanvas(s);
  }

  function extractColorTokens(str) {
    if (!str) return [];
    return (
      str.match(
        /#[0-9a-f]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)|oklch\([^)]+\)|oklab\([^)]+\)|color\([^)]+\)/gi
      ) || []
    );
  }

  function isDarkNeutral(c) {
    return Boolean(c && c.isNeutral && c.lum < 0.33);
  }

  function isTranslucentWhite(c) {
    return Boolean(c && c.chroma <= 25 && c.lum > 0.78 && c.a > 0.01 && c.a <= 0.38);
  }

  function mapBgColor(c) {
    if (!c || !c.isNeutral || c.a <= 0.01) return null;
    if (isTranslucentWhite(c)) {
      const na = Math.min(0.14, Math.max(0.04, c.a * 0.95));
      return `rgba(15, 23, 42, ${na.toFixed(3)})`;
    }
    if (isDarkNeutral(c)) {
      if (c.a >= 0.95) {
        if (c.lum < 0.082) return "#f1f5f9";
        if (c.lum < 0.185) return "#ffffff";
        return "#e8eef6";
      }
      if (c.a >= 0.42) {
        return `rgba(255, 255, 255, ${Math.min(0.96, c.a + 0.04).toFixed(2)})`;
      }
      return "rgba(15, 23, 42, 0.05)";
    }
    return null;
  }

  function mapFgColor(c) {
    if (!c || c.a < 0.18) return null;
    if (c.isNeutral) {
      if (c.lum >= 0.70) return c.a < 0.95 ? `rgba(15, 23, 42, ${c.a.toFixed(2)})` : "#0f172a";
      if (c.lum >= 0.44) return "#475569";
      return null;
    }
    if (c.lum >= 0.64) {
      if (c.r > 180 && c.g > 135 && c.b < 145) return "#b45309";
      if (c.b > 165 && c.g > 140 && c.r < 145) return "#0369a1";
      if (c.r > 135 && c.b > 165 && c.g < 170) return "#7e22ce";
      if (c.g > 155 && c.r < 155 && c.b < 155) return "#15803d";
      if (c.r > 180 && c.g < 145) return "#c80500";
    }
    return null;
  }

  function mapBorderColor(c) {
    if (!c || !c.isNeutral || c.a <= 0.01) return null;
    if (isTranslucentWhite(c)) {
      return `rgba(15, 23, 42, ${Math.min(0.2, Math.max(0.1, c.a * 1.1)).toFixed(3)})`;
    }
    if (isDarkNeutral(c) && c.a >= 0.35) {
      return "rgba(15, 23, 42, 0.14)";
    }
    return null;
  }

  function resolveVarsForCheck(val, rawRootVars) {
    if (!val || !val.includes("var(")) return stripTwOpacity(val);
    return stripTwOpacity(val).replace(/var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/g, (_, name, fb) => {
      if (rawRootVars.has(name)) return rawRootVars.get(name);
      return fb ? fb.trim() : "";
    });
  }

  function classifyGradient(raw, rawRootVars) {
    if (!raw || !/gradient\(/i.test(raw)) return null;
    const resolved = resolveVarsForCheck(raw, rawRootVars);
    const parsed = extractColorTokens(resolved)
      .map(parseColor)
      .filter((c) => c && c.a >= 0.03);
    if (!parsed.length) return null;

    const strong = parsed.filter((c) => c.a >= 0.42);
    if (strong.some((c) => !c.isNeutral)) {
      const avgLum = strong.reduce((s, c) => s + c.lum, 0) / strong.length;
      return avgLum >= 0.58 ? "brand-light" : "brand-dark";
    }
    if (strong.some((c) => isDarkNeutral(c))) {
      const hasSubtleRed = parsed.some((c) => c.a < 0.42 && c.r > 150 && c.g < 90);
      return hasSubtleRed ? "hero" : "surface";
    }
    return null;
  }

  function referencesDarkAccentVar(val) {
    if (!val || !val.includes("var(")) return false;
    const matches = val.match(/--[a-zA-Z0-9_-]+/g) || [];
    return matches.some((v) => DARK_ACCENT_VARS.has(v));
  }

  // =========================================================================
  // 2. 스타일시트 전체 → 순수 CSS 라이트 시트 컴파일러 (Tailwind / @layer / 변수 대응)
  // =========================================================================
  function splitSelectors(selText) {
    const out = [];
    let cur = "";
    let depth = 0;
    for (let i = 0; i < selText.length; i++) {
      const ch = selText[i];
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
      if (ch === "," && depth === 0) {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  function scopeSelector(selText) {
    return splitSelectors(selText)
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

  function mapCssCustomProp(name, rawVal, rawRootVars) {
    const n = name.toLowerCase();
    const val = rawVal.trim();

    if (/gradient\(/i.test(val)) {
      const g = classifyGradient(val, rawRootVars);
      if (g === "hero") return "linear-gradient(165deg, #ffffff 0%, #fff4f4 100%)";
      if (g === "surface") return "linear-gradient(165deg, #ffffff 0%, #f8fafc 100%)";
      if (g === "brand-dark") DARK_ACCENT_VARS.add(name);
      return null;
    }

    if (/px/.test(val) && /rgba\(\s*0\s*,\s*0\s*,\s*0/i.test(val)) {
      return val.replace(/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*[\d.]+\)/gi, "rgba(15, 23, 42, 0.08)");
    }

    const c = parseColor(val);
    if (!c) return null;

    if (!c.isNeutral) {
      if (c.a >= 0.65 && c.lum < 0.56) DARK_ACCENT_VARS.add(name);
      if (/text|muted|label|gold|amber|sky|cyan|purple/.test(n)) {
        return mapFgColor(c);
      }
      return null;
    }

    if (/border|line|divider|stroke/.test(n)) {
      return mapBorderColor(c) || "rgba(15, 23, 42, 0.12)";
    }
    if (/text|fg|ink|muted|sub|dim|label|title/.test(n)) {
      return mapFgColor(c);
    }
    if (/bg|surface|card|panel|sheet|modal|elev|nav|header|input|chip|bar|track|canvas|dark/.test(n)) {
      return mapBgColor(c);
    }

    if (isDarkNeutral(c)) return mapBgColor(c);
    if (isTranslucentWhite(c)) return mapBorderColor(c);
    if (c.lum >= 0.46 && c.a >= 0.6) return mapFgColor(c);
    return null;
  }

  function compileBaseLightCss() {
    DARK_ACCENT_VARS.clear();
    const rawRootVars = new Map();
    const lightRootVars = new Map();
    const rootVarDecls = [];
    const rulesOut = [];
    const accentWhiteTextOut = [];
    const accentRawSelectors = [];
    const lightTextRawSelectors = [];

    function collectRootVars(rule) {
      const sel = (rule.selectorText || "").trim();
      if (!/^(:root|html|body)(\s*,\s*(:root|html|body))*$/i.test(sel)) return;
      const cssText = rule.cssText || "";
      const re = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+)/g;
      let m;
      while ((m = re.exec(cssText)) !== null) {
        const name = m[1].trim();
        const val = m[2].trim();
        rawRootVars.set(name, val);
      }
    }

    function transformRule(rule) {
      const sel = (rule.selectorText || "").trim();
      if (!sel || /#f1-(tg|cv|gp|theme)-/.test(sel) || /data-theme/.test(sel)) return "";

      const st = rule.style;
      const decls = [];

      const bgSh = (st.getPropertyValue("background") || "").trim();
      const bgImg = (st.getPropertyValue("background-image") || "").trim();
      const bgCol = (st.getPropertyValue("background-color") || "").trim();
      const colorRaw = (st.getPropertyValue("color") || "").trim();
      const shadowRaw = (st.getPropertyValue("box-shadow") || "").trim();

      let isSolidDarkAccent = false;

      // 1) Tailwind 그라데이션 변수 (--tw-gradient-from / via / to) 직접 변환
      const twGradProps = [
        ["--tw-gradient-from", "#ffffff"],
        ["--tw-gradient-via", "#f8fafc"],
        ["--tw-gradient-to", "#f1f5f9"]
      ];
      for (const [gp, lightRep] of twGradProps) {
        const gVal = (st.getPropertyValue(gp) || "").trim();
        if (!gVal) continue;
        const tok = extractColorTokens(gVal)[0];
        if (!tok) continue;
        const c = parseColor(tok);
        if (!c) continue;
        if (isDarkNeutral(c)) {
          const rep = c.a <= 0.02 ? "rgba(255, 255, 255, 0)" : lightRep;
          decls.push(`${gp}: ${gVal.replace(tok, rep)};`);
        } else if (!c.isNeutral && c.a >= 0.65 && c.lum < 0.56 && gp === "--tw-gradient-from") {
          isSolidDarkAccent = true;
        }
      }

      // 2) 일반 그라데이션 배경
      const gradSource = /gradient\(/i.test(bgImg) ? bgImg : /gradient\(/i.test(bgSh) ? bgSh : "";
      if (gradSource && !/--tw-gradient-stops/.test(gradSource)) {
        const g = classifyGradient(gradSource, rawRootVars);
        const allVarsMapped =
          gradSource.includes("var(") &&
          extractColorTokens(gradSource).length === 0 &&
          (gradSource.match(/--[a-zA-Z0-9_-]+/g) || []).every((v) => lightRootVars.has(v));

        if (!allVarsMapped) {
          if (g === "hero") {
            decls.push("background-image: linear-gradient(165deg, #ffffff 0%, #fff4f4 100%);");
          } else if (g === "surface") {
            decls.push("background-image: linear-gradient(165deg, #ffffff 0%, #f8fafc 100%);");
          } else if (g === "brand-dark") {
            isSolidDarkAccent = true;
            decls.push(`background-image: ${gradSource};`);
          } else if (g === "brand-light") {
            decls.push(`background-image: ${gradSource};`);
          }
        }
      }

      // 3) 배경색 (Tailwind var(--tw-bg-opacity) 포함 전부 처리!)
      const cleanBgCol = stripTwOpacity(bgCol);
      const cleanBgSh = stripTwOpacity(bgSh);

      if (cleanBgCol && !cleanBgCol.includes("var(")) {
        const c = parseColor(cleanBgCol);
        if (c) {
          const mapped = mapBgColor(c);
          if (mapped) {
            const isBackdropSel = /backdrop|overlay|scrim|dim/i.test(sel) && c.a < 0.96 && c.lum < 0.15;
            decls.push(`background-color: ${isBackdropSel ? "rgba(15, 23, 42, 0.42)" : mapped};`);
          } else if (!c.isNeutral && c.a > 0.01) {
            if (c.a >= 0.65 && c.lum < 0.56) isSolidDarkAccent = true;
            decls.push(`background-color: ${bgCol};`);
          }
        }
      } else if (cleanBgSh && !gradSource && !cleanBgSh.includes("var(")) {
        const c = parseColor(cleanBgSh);
        if (c) {
          const mapped = mapBgColor(c);
          if (mapped) decls.push(`background-color: ${mapped};`);
          else if (!c.isNeutral && c.a > 0.01) {
            if (c.a >= 0.65 && c.lum < 0.56) isSolidDarkAccent = true;
            decls.push(`background: ${bgSh};`);
          }
        }
      } else if (referencesDarkAccentVar(bgCol) || referencesDarkAccentVar(bgSh)) {
        isSolidDarkAccent = true;
        if (bgCol) decls.push(`background-color: ${bgCol};`);
        else if (bgSh) decls.push(`background: ${bgSh};`);
      }

      // 4) 글자색 (Tailwind var(--tw-text-opacity) 포함!)
      const cleanColor = stripTwOpacity(colorRaw);
      if (isSolidDarkAccent) {
        decls.push("color: #ffffff;");
      } else if (cleanColor && !cleanColor.includes("var(")) {
        const c = parseColor(cleanColor);
        if (c) {
          const mapped = mapFgColor(c);
          if (mapped) {
            decls.push(`color: ${mapped};`);
            if (c.isNeutral && c.lum >= 0.78 && !sel.includes("::") && !sel.includes(" ")) {
              lightTextRawSelectors.push(sel);
            }
          } else if (!c.isNeutral && c.a >= 0.2) {
            decls.push(`color: ${colorRaw};`);
          }
        }
      }

      // 5) 테두리 (각 면별로 판별해 빨간 활성 테두리·팀 컬러 선 보존)
      const borderSides = ["border-top-color", "border-right-color", "border-bottom-color", "border-left-color"];
      let anySideHandled = false;
      for (const prop of borderSides) {
        const val = (st.getPropertyValue(prop) || "").trim();
        const cleanVal = stripTwOpacity(val);
        if (!cleanVal || cleanVal.includes("var(")) continue;
        const c = parseColor(cleanVal);
        if (!c) continue;
        anySideHandled = true;
        const mapped = mapBorderColor(c);
        if (mapped) decls.push(`${prop}: ${mapped};`);
        else if (!c.isNeutral && c.a >= 0.15) decls.push(`${prop}: ${val};`);
      }
      if (!anySideHandled) {
        const bcAll = (st.getPropertyValue("border-color") || "").trim();
        const cleanBcAll = stripTwOpacity(bcAll);
        if (cleanBcAll && !cleanBcAll.includes("var(")) {
          const c = parseColor(cleanBcAll);
          if (c) {
            const mapped = mapBorderColor(c);
            if (mapped) decls.push(`border-color: ${mapped};`);
            else if (!c.isNeutral && c.a >= 0.15) decls.push(`border-color: ${bcAll};`);
          }
        }
      }

      // 6) 무거운 다크 그림자 완화
      if (shadowRaw && shadowRaw !== "none" && /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.[2-9]/i.test(shadowRaw)) {
        decls.push("box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);");
      }

      if (!decls.length) return "";
      const scoped = scopeSelector(sel);
      if (!scoped) return "";

      if (isSolidDarkAccent) {
        accentWhiteTextOut.push(`${scoped} { color: #ffffff; }`);
        for (const p of splitSelectors(sel)) {
          const cleanP = p.trim();
          if (cleanP && !cleanP.includes("::") && !/^(html|body|:root)$/i.test(cleanP)) {
            accentRawSelectors.push(cleanP);
          }
        }
      }

      return `${scoped} { ${decls.join(" ")} }`;
    }

    function walkRules(rules, pass) {
      if (!rules) return;
      for (const rule of rules) {
        if (rule.type === 1) {
          if (pass === 1) {
            collectRootVars(rule);
          } else {
            const out = transformRule(rule);
            if (out) rulesOut.push(out);
          }
        } else if (rule.type === 4 && rule.cssRules) {
          // @media
          if (pass === 1) {
            walkRules(rule.cssRules, 1);
          } else {
            const prevLen = rulesOut.length;
            walkRules(rule.cssRules, 2);
            if (rulesOut.length > prevLen) {
              const inner = rulesOut.splice(prevLen);
              rulesOut.push(`@media ${rule.conditionText} { ${inner.join(" ")} }`);
            }
          }
        } else if (rule.type === 12 && rule.cssRules) {
          // @supports
          if (pass === 1) {
            walkRules(rule.cssRules, 1);
          } else {
            const prevLen = rulesOut.length;
            walkRules(rule.cssRules, 2);
            if (rulesOut.length > prevLen) {
              const inner = rulesOut.splice(prevLen);
              rulesOut.push(`@supports ${rule.conditionText} { ${inner.join(" ")} }`);
            }
          }
        } else if (rule.cssRules && rule.cssRules.length) {
          // @layer (Tailwind v4 등) 및 기타 중첩 그룹 규칙 언래핑
          walkRules(rule.cssRules, pass);
        }
      }
    }

    const sheets = Array.from(document.styleSheets).filter((s) => {
      const id = (s.ownerNode && s.ownerNode.id) || "";
      return !/^f1-(tg|cv|gp|theme)-/.test(id);
    });

    // Pass 1: :root / html / body 변수 수집
    for (const s of sheets) {
      try {
        if (s.cssRules) walkRules(s.cssRules, 1);
      } catch (_) {}
    }

    for (const [name, val] of rawRootVars.entries()) {
      const mapped = mapCssCustomProp(name, val, rawRootVars);
      if (mapped) {
        lightRootVars.set(name, mapped);
        rootVarDecls.push(`${name}: ${mapped};`);
      }
    }

    // Pass 2: 모든 일반·Tailwind·@layer 규칙 변환
    for (const s of sheets) {
      try {
        if (s.cssRules) walkRules(s.cssRules, 2);
      } catch (_) {}
    }

    let css = "";
    if (rootVarDecls.length) {
      css += `html[data-theme="light"], html[data-theme="light"] body { ${rootVarDecls.join(" ")} }\n`;
    }
    css += rulesOut.join("\n");

    // 진한 강조색(빨간 버튼/배지 등) 위 텍스트 흰색 보장 (순수 CSS · 깜빡임 제로)
    if (accentWhiteTextOut.length) {
      css += "\n" + accentWhiteTextOut.join("\n");
    }
    const uniqAccent = [...new Set(accentRawSelectors)].slice(0, 60);
    const uniqLightTxt = [...new Set(lightTextRawSelectors)].slice(0, 40);
    if (uniqAccent.length && uniqLightTxt.length) {
      css += `\nhtml[data-theme="light"] :is(${uniqAccent.join(",")}) :is(${uniqLightTxt.join(",")}) { color: #ffffff; }`;
    }

    return css;
  }

  function syncCompiledLightSheet() {
    if (isCompiling) return;
    isCompiling = true;
    try {
      let el = document.getElementById("f1-theme-compiled-style");
      if (!el) {
        el = document.createElement("style");
        el.id = "f1-theme-compiled-style";
      }
      el.textContent = compileBaseLightCss();
      // 항상 <head> 최하단으로 배치해 동적 스타일(Tailwind CDN 등)보다 뒤에 오도록 보장
      document.head.appendChild(el);
      const staticEl = document.getElementById("f1-theme-v4-style");
      if (staticEl) document.head.appendChild(staticEl);
    } finally {
      isCompiling = false;
    }
  }

  // =========================================================================
  // 3. 인라인 style="" 전용 초경량 보정 (깜빡임 없음)
  // =========================================================================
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

  function patchInlineNode(el) {
    if (!el || el.nodeType !== 1 || !el.hasAttribute("style")) return;
    if (isManagedModule(el)) return;

    const st = el.style;
    let isAccent = false;

    const bgImg = (st.backgroundImage || "").trim();
    if (bgImg && /gradient\(/i.test(bgImg)) {
      const g = classifyGradient(bgImg, new Map());
      if (g === "hero" || g === "surface") el.setAttribute("data-f1in-grad", g);
      else if (g === "brand-dark") isAccent = true;
    }

    const bgCol = (st.backgroundColor || "").trim();
    if (bgCol) {
      const c = parseColor(bgCol);
      if (c) {
        if (isDarkNeutral(c)) {
          if (c.a >= 0.95) el.setAttribute("data-f1in-bg", c.lum < 0.082 ? "canvas" : c.lum < 0.185 ? "surface" : "chip");
          else if (c.a >= 0.42) el.setAttribute("data-f1in-bg", "glass");
          else el.setAttribute("data-f1in-bg", "tint");
        } else if (isTranslucentWhite(c)) {
          el.setAttribute("data-f1in-bg", "tint");
        } else if (!c.isNeutral && c.a >= 0.65 && c.lum < 0.56) {
          isAccent = true;
        }
      }
    }

    if (isAccent) {
      el.setAttribute("data-f1in-fg", "white");
    } else if (st.color) {
      const c = parseColor(st.color);
      if (c && c.isNeutral) {
        if (c.lum >= 0.70) el.setAttribute("data-f1in-fg", "ink");
        else if (c.lum >= 0.44) el.setAttribute("data-f1in-fg", "muted");
      }
    }
  }

  function patchInlineTree(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.hasAttribute("style")) patchInlineNode(root);
    const styled = root.querySelectorAll("[style]");
    for (const el of styled) patchInlineNode(el);
  }

  // =========================================================================
  // 4. 고정 라이트 모드 CSS (트랙 · 차량 · GP 전체화면 + 플로팅 스위처)
  // =========================================================================
  function injectStaticStyles() {
    if (document.getElementById("f1-theme-v4-style")) return;
    const style = document.createElement("style");
    style.id = "f1-theme-v4-style";
    style.textContent = `
      html[data-theme="dark"] { color-scheme: dark; }
      html[data-theme="light"] { color-scheme: light; }

      html.f1-theme-switching *,
      html.f1-theme-switching *::before,
      html.f1-theme-switching *::after {
        transition: none !important;
      }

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
      html[data-theme="light"] input::placeholder,
      html[data-theme="light"] textarea::placeholder {
        color: #64748b;
      }
      html[data-theme="light"] [data-f1in-bg="canvas"] { background-color: #f1f5f9 !important; }
      html[data-theme="light"] [data-f1in-bg="surface"] { background-color: #ffffff !important; }
      html[data-theme="light"] [data-f1in-bg="chip"] { background-color: #e8eef6 !important; }
      html[data-theme="light"] [data-f1in-bg="glass"] { background-color: rgba(255, 255, 255, 0.94) !important; }
      html[data-theme="light"] [data-f1in-bg="tint"] { background-color: rgba(15, 23, 42, 0.05) !important; }
      html[data-theme="light"] [data-f1in-grad="surface"] { background-image: linear-gradient(165deg, #ffffff 0%, #f8fafc 100%) !important; }
      html[data-theme="light"] [data-f1in-grad="hero"] { background-image: linear-gradient(165deg, #ffffff 0%, #fff4f4 100%) !important; }
      html[data-theme="light"] [data-f1in-fg="ink"] { color: #0f172a !important; }
      html[data-theme="light"] [data-f1in-fg="muted"] { color: #475569 !important; }
      html[data-theme="light"] [data-f1in-fg="white"] { color: #ffffff !important; }

      /* A. 트랙 가이드 (#f1-tg-page) 라이트 모드 */
      html[data-theme="light"] #f1-tg-page { background: #f1f5f9 !important; color: #0f172a !important; }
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
      html[data-theme="light"] #f1-tg-page .tgp-viewport > path:nth-of-type(2) { stroke: #0f172a !important; filter: none !important; }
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

      /* B. 차량 실사 갤러리 (#f1-cv-page) 라이트 모드 */
      html[data-theme="light"] #f1-cv-page { background: #f1f5f9 !important; color: #0f172a !important; }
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
      html[data-theme="light"] #f1-cv-page .cvp-era-badge { background: #f8fafc !important; color: #0f172a !important; }
      html[data-theme="light"] #f1-cv-page .cvp-source-tag {
        color: #0369a1 !important;
        background: #e0f2fe !important;
        border-color: #bae6fd !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-stage { background: #e2e8f0 !important; border-color: rgba(15, 23, 42, 0.1) !important; }
      html[data-theme="light"] #f1-cv-page .cvp-shimmer {
        color: #475569 !important;
        background: linear-gradient(110deg, #e2e8f0 8%, #f8fafc 18%, #e2e8f0 33%) !important;
        background-size: 200% 100% !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-caption-link { color: #0284c7 !important; }
      html[data-theme="light"] #f1-cv-page .cvp-thumb-btn { background: #e2e8f0 !important; border-color: rgba(15, 23, 42, 0.14) !important; }
      html[data-theme="light"] #f1-cv-page .cvp-part-chip {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.12) !important;
        color: #334155 !important;
      }
      html[data-theme="light"] #f1-cv-page .cvp-part-chip.active { color: #ffffff !important; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3); }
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

      /* C. GP 결승/예선/스프린트 (#f1-gp-page) 라이트 모드 */
      html[data-theme="light"] #f1-gp-page { background: #f1f5f9 !important; color: #0f172a !important; }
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
      html[data-theme="light"] #f1-gp-page .gpp-fl-bar { background: #f3e8ff !important; border-color: #d8b4fe !important; }
      html[data-theme="light"] #f1-gp-page .gpp-fl-tag { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-fl-val { color: #3b0764 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pole-time,
      html[data-theme="light"] #f1-gp-page .gpp-row.is-pole .gpp-time-main { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pole-margin { color: #15803d !important; }
      html[data-theme="light"] #f1-gp-page .gpp-delta.up { color: #16a34a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-delta.down { color: #dc2626 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-pts { color: #0284c7 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-mini-badge { background: #f3e8ff !important; color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-mini-badge.pen { background: #fef3c7 !important; color: #b45309 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-view-toggle { background: #f1f5f9 !important; border-color: rgba(15, 23, 42, 0.12) !important; }
      html[data-theme="light"] #f1-gp-page .gpp-vt-btn { color: #475569 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-vt-btn.active { background: #e10600 !important; color: #ffffff !important; }
      html[data-theme="light"] #f1-gp-page .gpp-notice { background: #e0f2fe !important; border-color: #7dd3fc !important; color: #0369a1 !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable th { color: #64748b !important; border-bottom-color: rgba(15, 23, 42, 0.12) !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td { color: #475569 !important; border-bottom-color: rgba(15, 23, 42, 0.07) !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td.left:first-child { color: #0f172a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable tr:first-child td.left:first-child { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td.best { color: #0f172a !important; }
      html[data-theme="light"] #f1-gp-page .gpp-qtable td.pole-t { color: #7e22ce !important; }
      html[data-theme="light"] #f1-gp-page .gpp-cutline { color: #dc2626 !important; }

      /* D. 플로팅 다크/라이트 스위처 버튼 */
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
        transition: transform 0.15s ease;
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
  // 5. 테마 적용, 저장 & 페인트 전 동기 재컴파일 감시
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

  function applyTheme(mode, silent) {
    const next = mode === "light" ? "light" : "dark";
    const html = document.documentElement;

    if (!silent) html.classList.add("f1-theme-switching");
    html.dataset.theme = next;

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
      syncCompiledLightSheet();
      if (document.body) patchInlineTree(document.body);
    }

    if (!silent) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => html.classList.remove("f1-theme-switching"));
      });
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
      applyTheme(cur === "light" ? "dark" : "light", false);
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
    injectStaticStyles();
    syncCompiledLightSheet();
    mountFab();
    applyTheme(getSavedTheme(), true);

    // Tailwind CDN 등 동적 <style> 변경 시 페인트 전에 즉시(동기) 재컴파일
    const headObs = new MutationObserver((mutations) => {
      if (isCompiling) return;
      const relevant = mutations.some((m) => {
        const t = m.target;
        if (t && t.id && /^f1-(tg|cv|gp|theme)-/.test(t.id)) return false;
        if (m.type === "characterData") {
          const p = t.parentNode;
          return p && p.nodeName === "STYLE" && !(p.id && /^f1-(tg|cv|gp|theme)-/.test(p.id));
        }
        return Array.from(m.addedNodes || []).some(
          (n) => (n.nodeName === "STYLE" || n.nodeName === "LINK") && !(n.id && /^f1-(tg|cv|gp|theme)-/.test(n.id))
        );
      });
      if (relevant) syncCompiledLightSheet();
    });
    headObs.observe(document.head, { childList: true, subtree: true, characterData: true });

    // 인라인 style="" 변경만 페인트 전 동기 보정
    const bodyObs = new MutationObserver((mutations) => {
      if (document.documentElement.dataset.theme !== "light") return;
      for (const m of mutations) {
        if (m.target && isManagedModule(m.target)) continue;
        if (m.type === "attributes" && m.attributeName === "style") {
          patchInlineNode(m.target);
        } else if (m.addedNodes && m.addedNodes.length) {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) patchInlineTree(node);
          }
        }
      }
    });
    bodyObs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style"]
    });
  }

  window.F1Theme = {
    set: (m) => applyTheme(m, false),
    toggle: () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light", false),
    rebuild: syncCompiledLightSheet,
    get: () => document.documentElement.dataset.theme || "dark"
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
