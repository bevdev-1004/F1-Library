/* F1 Library - Full-Screen GP Results, Qualifying & Sprint Engine (v1) */
(function () {
  if (window.__F1_GP_DETAIL_V1__) return;
  window.__F1_GP_DETAIL_V1__ = true;

  const API_BASE = "https://api.jolpi.ca/ergast/f1";
  const GP_CACHE = new Map();
  const SCHEDULE_CACHE = new Map();

  // =========================================================================
  // 1. 유틸리티 (시간 파싱, HTML 이스케이프, 팀 컬러, 한→영 GP 매칭)
  // =========================================================================
  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function norm(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function parseLapSec(t) {
    if (!t || typeof t !== "string") return null;
    const s = t.trim();
    if (!s) return null;
    const parts = s.split(":");
    if (parts.length === 2) {
      const m = Number(parts[0]);
      const sec = Number(parts[1]);
      if (!isNaN(m) && !isNaN(sec)) return m * 60 + sec;
    } else if (parts.length === 1) {
      const sec = Number(parts[0]);
      if (!isNaN(sec)) return sec;
    }
    return null;
  }

  function formatGap(diffSec) {
    if (diffSec === null || isNaN(diffSec)) return "-";
    return `+${diffSec.toFixed(3)}s`;
  }

  function getTeamColor(name) {
    const t = norm(name);
    if (/ferrari/.test(t)) return "#e10600";
    if (/racing\s*bulls|rb\s*f1|vcarb/.test(t)) return "#2563eb";
    if (/red\s*bull/.test(t)) return "#3671c6";
    if (/mclaren/.test(t)) return "#ff8000";
    if (/mercedes/.test(t)) return "#00d2be";
    if (/aston/.test(t)) return "#006f62";
    if (/williams/.test(t)) return "#005aff";
    if (/alpine/.test(t)) return "#0090ff";
    if (/renault/.test(t)) return "#facc15";
    if (/brawn/.test(t)) return "#d9f900";
    if (/alphatauri/.test(t)) return "#64748b";
    if (/toro\s*rosso/.test(t)) return "#1d4ed8";
    if (/haas/.test(t)) return "#dc2626";
    if (/kick|stake/.test(t)) return "#52e252";
    if (/alfa\s*romeo/.test(t)) return "#991b1b";
    if (/bmw|sauber/.test(t)) return "#0284c7";
    if (/racing\s*point/.test(t)) return "#f472b6";
    if (/force\s*india/.test(t)) return "#fb923c";
    if (/lotus/.test(t)) return "#d4af37";
    if (/toyota|honda|bar/.test(t)) return "#ef4444";
    if (/jordan/.test(t)) return "#eab308";
    if (/jaguar|caterham/.test(t)) return "#15803d";
    if (/benetton/.test(t)) return "#38bdf8";
    return "#64748b";
  }

  // 한글 GP 명칭 → 영문 키워드 매핑 (라운드 번호가 안 보일 때 자동 조회용)
  const KO_GP_HINTS = [
    ["호주", ["australia", "australian", "melbourne", "albert"]],
    ["바레인", ["bahrain", "sakhir"]],
    ["사우디", ["saudi", "jeddah"]],
    ["중국", ["china", "chinese", "shanghai"]],
    ["일본", ["japan", "japanese", "suzuka", "fuji"]],
    ["마이애미", ["miami"]],
    ["에밀리아", ["emilia", "imola"]],
    ["산마리노", ["san marino", "imola"]],
    ["모나코", ["monaco", "monte carlo"]],
    ["스페인", ["spain", "spanish", "barcelona", "catalunya"]],
    ["캐나다", ["canada", "canadian", "montreal"]],
    ["오스트리아", ["austria", "austrian", "spielberg", "red bull ring"]],
    ["영국", ["british", "britain", "silverstone"]],
    ["헝가리", ["hungary", "hungarian", "hungaroring"]],
    ["벨기에", ["belgium", "belgian", "spa"]],
    ["네덜란드", ["dutch", "netherlands", "zandvoort"]],
    ["이탈리아", ["italian", "italy", "monza"]],
    ["아제르바이잔", ["azerbaijan", "baku"]],
    ["싱가포르", ["singapore", "marina bay"]],
    ["미국", ["united states", "usa", "austin", "cota", "indianapolis"]],
    ["멕시코", ["mexico", "mexican", "hermanos"]],
    ["브라질", ["brazil", "brazilian", "sao paulo", "interlagos"]],
    ["상파울루", ["sao paulo", "interlagos", "brazil"]],
    ["라스베이거스", ["las vegas", "vegas"]],
    ["카타르", ["qatar", "lusail", "losail"]],
    ["아부다비", ["abu dhabi", "yas marina"]],
    ["말레이시아", ["malaysia", "malaysian", "sepang"]],
    ["한국", ["korea", "korean", "yeongam"]],
    ["코리아", ["korea", "korean", "yeongam"]],
    ["독일", ["german", "germany", "hockenheim", "nurburgring"]],
    ["아이펠", ["eifel", "nurburgring"]],
    ["터키", ["turkish", "turkey", "istanbul"]],
    ["튀르키예", ["turkish", "turkey", "istanbul"]],
    ["프랑스", ["french", "france", "paul ricard", "magny"]],
    ["포르투갈", ["portuguese", "portugal", "portimao", "algarve"]],
    ["러시아", ["russian", "russia", "sochi"]],
    ["유럽", ["european", "europe", "valencia", "nurburgring", "baku"]],
    ["인도", ["indian", "india", "buddh"]],
    ["토스카나", ["tuscan", "mugello"]],
    ["슈타이어마르크", ["styrian", "spielberg"]],
    ["70주년", ["70th", "silverstone"]]
  ];

  // =========================================================================
  // 2. Jolpica F1 API 로더 (결승 / 예선 / 스프린트 + 캐시)
  // =========================================================================
  async function fetchJson(url, timeoutMs = 7500) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function resolveRoundBySchedule(year, titleText, cardText) {
    let races = SCHEDULE_CACHE.get(year);
    if (!races) {
      const json = await fetchJson(`${API_BASE}/${year}.json?limit=40`);
      races = (json && json.MRData && json.MRData.RaceTable && json.MRData.RaceTable.Races) || [];
      if (races.length) SCHEDULE_CACHE.set(year, races);
    }
    if (!races.length) return null;

    const hay = norm(`${titleText} ${cardText}`);
    const expanded = [hay];
    for (const [ko, enList] of KO_GP_HINTS) {
      if (hay.includes(ko)) expanded.push(...enList);
    }
    const tokens = expanded.join(" ");

    let bestRound = null;
    let bestScore = 0;
    for (const r of races) {
      const rn = norm(r.raceName);
      const cn = norm(r.Circuit && r.Circuit.circuitName);
      const loc = norm(r.Circuit && r.Circuit.Location && r.Circuit.Location.locality);
      const country = norm(r.Circuit && r.Circuit.Location && r.Circuit.Location.country);
      let score = 0;

      const words = `${rn} ${cn} ${loc} ${country}`
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !["grand", "prix", "circuit", "international", "park", "autodromo", "ring"].includes(w));

      for (const w of words) {
        if (tokens.includes(w)) score += 10;
      }
      if (loc && tokens.includes(loc)) score += 15;
      if (country && tokens.includes(country)) score += 12;

      if (score > bestScore) {
        bestScore = score;
        bestRound = Number(r.round);
      }
    }
    return bestScore >= 10 ? bestRound : null;
  }

  async function loadGpBundle(year, round) {
    const key = `${year}-${round}`;
    if (GP_CACHE.has(key)) return GP_CACHE.get(key);

    const reqs = [
      fetchJson(`${API_BASE}/${year}/${round}/results.json?limit=40`),
      fetchJson(`${API_BASE}/${year}/${round}/qualifying.json?limit=40`),
      year >= 2021 ? fetchJson(`${API_BASE}/${year}/${round}/sprint.json?limit=40`) : Promise.resolve(null)
    ];

    const [resJson, qualJson, sprintJson] = await Promise.all(reqs);

    const raceObj = resJson && resJson.MRData && resJson.MRData.RaceTable && resJson.MRData.RaceTable.Races && resJson.MRData.RaceTable.Races[0];
    const qualObj = qualJson && qualJson.MRData && qualJson.MRData.RaceTable && qualJson.MRData.RaceTable.Races && qualJson.MRData.RaceTable.Races[0];
    const sprintObj = sprintJson && sprintJson.MRData && sprintJson.MRData.RaceTable && sprintJson.MRData.RaceTable.Races && sprintJson.MRData.RaceTable.Races[0];

    const metaRace = raceObj || qualObj || sprintObj || null;
    const bundle = {
      year,
      round,
      meta: metaRace
        ? {
            raceName: metaRace.raceName || "",
            circuitName: (metaRace.Circuit && metaRace.Circuit.circuitName) || "",
            locality: (metaRace.Circuit && metaRace.Circuit.Location && metaRace.Circuit.Location.locality) || "",
            country: (metaRace.Circuit && metaRace.Circuit.Location && metaRace.Circuit.Location.country) || "",
            date: metaRace.date || ""
          }
        : null,
      race: (raceObj && raceObj.Results) || [],
      qualifying: (qualObj && qualObj.QualifyingResults) || [],
      sprint: (sprintObj && sprintObj.SprintResults) || []
    };

    if (bundle.race.length || bundle.qualifying.length || bundle.sprint.length) {
      GP_CACHE.set(key, bundle);
    }
    return bundle;
  }

  // =========================================================================
  // 3. 스타일 주입 (다크 텔레메트리 전체 화면 + 세션 탭 + 리절트 테이블)
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("f1-gp-style")) return;
    const style = document.createElement("style");
    style.id = "f1-gp-style";
    style.textContent = `
      .f1-gp-origin-hidden {
        opacity: 0 !important;
        pointer-events: none !important;
        visibility: hidden !important;
      }
      #f1-gp-page {
        position: fixed;
        inset: 0;
        z-index: 99997;
        background: #070a10;
        color: #f1f5f9;
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
        transform: translateX(100%);
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #f1-gp-page.open { transform: translateX(0); }
      .gpp-header {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: max(12px, env(safe-area-inset-top)) 14px 10px;
        background: rgba(11, 15, 24, 0.96);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      .gpp-back {
        flex: 0 0 auto;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #ffffff;
        font-size: 13px;
        font-weight: 700;
        padding: 7px 11px;
        border-radius: 10px;
        cursor: pointer;
      }
      .gpp-title-wrap { flex: 1 1 auto; min-width: 0; }
      .gpp-title {
        font-size: 15.5px;
        font-weight: 800;
        color: #ffffff;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gpp-sub {
        font-size: 11px;
        color: #94a3b8;
        font-weight: 600;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gpp-bm-btn {
        flex: 0 0 auto;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #f8fafc;
        font-size: 12px;
        font-weight: 700;
        padding: 7px 10px;
        border-radius: 10px;
        cursor: pointer;
      }
      .gpp-tabs-bar {
        flex: 0 0 auto;
        display: flex;
        gap: 6px;
        padding: 8px 14px 10px;
        background: rgba(11, 15, 24, 0.96);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      .gpp-tab {
        flex: 1 1 0;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #94a3b8;
        font-size: 12.5px;
        font-weight: 800;
        padding: 8px 6px;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.16s ease;
        text-align: center;
      }
      .gpp-tab.active {
        background: #e10600;
        border-color: #ff4d47;
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(225, 6, 0, 0.35);
      }
      .gpp-scroll {
        flex: 1 1 auto;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 14px 14px max(44px, env(safe-area-inset-bottom));
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .gpp-card {
        background: linear-gradient(165deg, #131a28 0%, #0b1019 100%);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 15px;
        padding: 13px;
      }
      .gpp-loading {
        padding: 46px 16px;
        text-align: center;
        color: #94a3b8;
        font-size: 13px;
        line-height: 1.6;
      }
      .gpp-spinner {
        width: 26px;
        height: 26px;
        border: 3px solid rgba(255, 255, 255, 0.14);
        border-top-color: #e10600;
        border-radius: 50%;
        margin: 0 auto 12px;
        animation: gpp-spin 0.8s linear infinite;
      }
      @keyframes gpp-spin { to { transform: rotate(360deg); } }

      /* 히어로 카드 (포디움 / 폴 포지션 / 스프린트 우승) */
      .gpp-hero-label {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #ff4d47;
        background: rgba(225, 6, 0, 0.14);
        border: 1px solid rgba(225, 6, 0, 0.35);
        padding: 3px 8px;
        border-radius: 999px;
        margin-bottom: 10px;
      }
      .gpp-podium {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
      }
      .gpp-pod-item {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-top: 3px solid var(--tc, #e10600);
        border-radius: 11px;
        padding: 9px 7px;
        text-align: center;
      }
      .gpp-pod-pos {
        font-size: 10.5px;
        font-weight: 900;
        color: #fbbf24;
        margin-bottom: 3px;
      }
      .gpp-pod-item.p2 .gpp-pod-pos { color: #cbd5e1; }
      .gpp-pod-item.p3 .gpp-pod-pos { color: #fb923c; }
      .gpp-pod-name {
        font-size: 12.5px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gpp-pod-team {
        font-size: 10px;
        color: #94a3b8;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gpp-fl-bar {
        margin-top: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        background: rgba(168, 85, 247, 0.12);
        border: 1px solid rgba(168, 85, 247, 0.32);
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 11.5px;
      }
      .gpp-fl-tag {
        color: #d8b4fe;
        font-weight: 800;
      }
      .gpp-fl-val {
        color: #ffffff;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .gpp-pole-hero {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-left: 4px solid var(--tc, #e10600);
        border-radius: 12px;
        padding: 11px 12px;
      }
      .gpp-pole-driver { font-size: 16px; font-weight: 900; color: #ffffff; }
      .gpp-pole-team { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
      .gpp-pole-right { text-align: right; flex: 0 0 auto; }
      .gpp-pole-time {
        font-size: 16px;
        font-weight: 900;
        color: #d8b4fe;
        font-variant-numeric: tabular-nums;
      }
      .gpp-pole-margin {
        font-size: 11px;
        color: #4ade80;
        font-weight: 700;
        margin-top: 2px;
        font-variant-numeric: tabular-nums;
      }

      /* 예선 보기 모드 토글 & 안내 배너 */
      .gpp-subbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .gpp-sec-title {
        font-size: 12.5px;
        font-weight: 800;
        color: #f8fafc;
        margin: 0;
      }
      .gpp-view-toggle {
        display: inline-flex;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 8px;
        padding: 2px;
      }
      .gpp-vt-btn {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 11px;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 6px;
        cursor: pointer;
      }
      .gpp-vt-btn.active { background: #e10600; color: #ffffff; }
      .gpp-notice {
        background: rgba(56, 189, 248, 0.1);
        border: 1px solid rgba(56, 189, 248, 0.28);
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 11.5px;
        line-height: 1.48;
        color: #bae6fd;
        margin-bottom: 10px;
      }

      /* 리절트 리스트 행 */
      .gpp-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .gpp-row {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-left: 3px solid var(--tc, #64748b);
        border-radius: 9px;
        padding: 8px 9px;
      }
      .gpp-row.is-pole {
        background: rgba(168, 85, 247, 0.08);
        border-color: rgba(168, 85, 247, 0.24);
      }
      .gpp-pos {
        flex: 0 0 26px;
        font-size: 12.5px;
        font-weight: 900;
        color: #e2e8f0;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .gpp-pos.top1 { color: #fbbf24; }
      .gpp-pos.top2 { color: #e2e8f0; }
      .gpp-pos.top3 { color: #fb923c; }
      .gpp-driver-col { flex: 1 1 auto; min-width: 0; }
      .gpp-driver-name {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
      }
      .gpp-driver-name span.nm {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gpp-mini-badge {
        flex: 0 0 auto;
        font-size: 9.5px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 5px;
        background: rgba(168, 85, 247, 0.2);
        color: #e9d5ff;
      }
      .gpp-mini-badge.pen {
        background: rgba(251, 191, 36, 0.16);
        color: #fde68a;
      }
      .gpp-team-sub {
        font-size: 10.5px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }
      .gpp-delta {
        flex: 0 0 34px;
        font-size: 11px;
        font-weight: 800;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .gpp-delta.up { color: #4ade80; }
      .gpp-delta.down { color: #f87171; }
      .gpp-delta.same { color: #64748b; }
      .gpp-right-col {
        flex: 0 0 auto;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .gpp-time-main {
        font-size: 12px;
        font-weight: 800;
        color: #f8fafc;
      }
      .gpp-time-main.dnf { color: #f87171; }
      .gpp-time-sub {
        font-size: 10.5px;
        color: #94a3b8;
        margin-top: 1px;
      }
      .gpp-pts {
        font-size: 10.5px;
        font-weight: 800;
        color: #38bdf8;
        margin-top: 1px;
      }

      /* Q1/Q2/Q3 3세션 컴팩트 테이블 */
      .gpp-qtable {
        width: 100%;
        border-collapse: collapse;
        font-variant-numeric: tabular-nums;
      }
      .gpp-qtable th {
        font-size: 10px;
        font-weight: 800;
        color: #94a3b8;
        text-align: right;
        padding: 5px 4px 7px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      .gpp-qtable th.left { text-align: left; }
      .gpp-qtable td {
        font-size: 11px;
        padding: 7px 4px;
        text-align: right;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        color: #cbd5e1;
      }
      .gpp-qtable td.left { text-align: left; }
      .gpp-qtable td.best { color: #ffffff; font-weight: 800; }
      .gpp-qtable td.pole-t { color: #d8b4fe; font-weight: 900; }
      .gpp-qcode {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-weight: 800;
        color: #ffffff;
      }
      .gpp-qdot {
        width: 3px;
        height: 12px;
        border-radius: 2px;
        background: var(--tc, #64748b);
        flex: 0 0 auto;
      }

      /* 넉아웃 컷라인 구분선 */
      .gpp-cutline {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 6px 0;
        font-size: 10px;
        font-weight: 800;
        color: #f87171;
        letter-spacing: 0.04em;
      }
      .gpp-cutline::before,
      .gpp-cutline::after {
        content: "";
        flex: 1 1 auto;
        height: 1px;
        background: rgba(248, 113, 113, 0.35);
      }
      .gpp-cutline-tr td {
        padding: 6px 2px !important;
        border-bottom: none !important;
      }
      .gpp-fallback-row {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 9px;
        padding: 8px 10px;
        font-size: 12px;
        color: #cbd5e1;
        line-height: 1.48;
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 4. GP 시트 판별 & 시즌/라운드 추출
  // =========================================================================
  let lastClickedTab = "unknown";
  let lastClickedCardText = "";

  function classifyTabText(raw) {
    const clean = (raw || "").replace(/[^\w가-힣\s]/g, " ").replace(/\s+/g, " ").trim();
    if (!clean || clean.length > 26) return null;
    if (/(^|\s)(gp|gp\s*기록|그랑프리|races?|results?)(\s|$)/i.test(clean) && !/트랙|차량|드라이버/i.test(clean)) return "gp";
    if (/(^|\s)(트랙|서킷|tracks?|circuits?)(\s|$)/i.test(clean) && !/차량|드라이버|gp/i.test(clean)) return "track";
    if (/(^|\s)(차량|머신|cars?|constructors?)(\s|$)/i.test(clean) && !/트랙|드라이버|gp/i.test(clean)) return "car";
    if (/(^|\s)(드라이버|drivers?)(\s|$)/i.test(clean) && !/차량|트랙|gp/i.test(clean)) return "driver";
    return null;
  }

  function getActiveTabType() {
    const candidates = document.querySelectorAll(
      '[aria-selected="true"], [aria-current="page"], [data-active="true"], button.active, [role="tab"].active, [class*="tab" i][class*="active" i], [class*="menu" i][class*="active" i]'
    );
    for (const el of candidates) {
      if (el.closest("#f1-gp-page") || el.closest("#f1-tg-page") || el.closest("#f1-cv-page")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const kind = classifyTabText(el.innerText);
      if (kind) return kind;
    }
    return lastClickedTab;
  }

  function detectSeasonYear(text) {
    const m = (text || "").match(/\b(200[0-9]|201[0-9]|202[0-5])\b/);
    if (m) return Number(m[1]);

    const selects = document.querySelectorAll("select");
    for (const sel of selects) {
      const val = (sel.value || "").match(/^(200[0-9]|201[0-9]|202[0-5])$/);
      if (val) return Number(val[1]);
    }
    const headings = document.querySelectorAll("h1, h2, h3, [class*='season' i]");
    for (const h of headings) {
      if (h.closest("#f1-gp-page")) continue;
      const hm = (h.innerText || "").match(/\b(200[0-9]|201[0-9]|202[0-5])\b/);
      if (hm) return Number(hm[1]);
    }
    return 2025;
  }

  function extractRoundNum(text) {
    const s = text || "";
    const patterns = [
      /\bR(?:ound)?\s*0?(\d{1,2})\b/i,
      /(\d{1,2})\s*라운드/,
      /제\s*(\d{1,2})\s*전/,
      /#0?(\d{1,2})\b/
    ];
    for (const re of patterns) {
      const m = s.match(re);
      if (m) {
        const n = Number(m[1]);
        if (n >= 1 && n <= 26) return n;
      }
    }
    return null;
  }

  function isGpSheet(sheet, rawTitle, bodyText) {
    const title = (rawTitle || "").trim();
    if (!title || /^(북마크|bookmark|저장된|필터|검색)/i.test(title)) return false;

    const tab = getActiveTabType();
    if (tab === "track" || tab === "car" || tab === "driver") return false;
    if (tab === "gp") return true;

    // 북마크 등에서 직접 연 경우 GP 결과 시트 판별
    if (sheet.querySelector("table") && sheet.querySelectorAll("tr").length >= 4) return true;
    const posMatches = bodyText.match(/\bP[1-9]\b|\bP1[0-9]\b|\bP20\b/g);
    if (posMatches && posMatches.length >= 3) return true;
    if (/패스티스트\s*랩|fastest\s*lap/i.test(bodyText) && /그랑프리|grand\s*prix|\bGP\b/i.test(title + " " + bodyText)) {
      return true;
    }
    return false;
  }

  function extractOriginLines(sheet, rawTitle) {
    const lines = (sheet.innerText || "")
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length > 1)
      .filter((s) => s !== rawTitle.trim())
      .filter((s) => !/^(닫기|close|×|✕|북마크|저장됨|저장)$/i.test(s));
    return [...new Set(lines)].slice(0, 30);
  }

  function findOriginBookmarkBtn(sheet) {
    return Array.from(sheet.querySelectorAll("button")).find((b) =>
      /북마크|저장|bookmark|★|☆/i.test((b.innerText || "") + " " + (b.getAttribute("aria-label") || ""))
    );
  }

  function closeOriginSheet(sheet) {
    if (!sheet) return;
    const closeBtn = Array.from(sheet.querySelectorAll("button")).find((b) => {
      const txt = (b.innerText || "").trim();
      const aria = (b.getAttribute("aria-label") || "").trim();
      const cls = (b.className || "").toString();
      return /^(×|✕|x|닫기|close)$/i.test(txt) || /close|닫기/i.test(aria) || /close/i.test(cls);
    });
    if (closeBtn) {
      closeBtn.click();
      return;
    }
    const parent = sheet.parentElement;
    if (parent && parent !== document.body && /backdrop|overlay|modal|sheet/i.test((parent.className || "") + " " + (parent.id || ""))) {
      parent.click();
    }
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
  }

  // =========================================================================
  // 5. 세션별 뷰 렌더러 (결승 / 예선 / 스프린트)
  // =========================================================================
  function driverFullName(d) {
    if (!d) return "Unknown";
    return `${d.givenName || ""} ${d.familyName || ""}`.trim() || d.code || "Unknown";
  }

  function driverShortCode(d) {
    if (!d) return "DRV";
    if (d.code) return d.code;
    return (d.familyName || "DRV").slice(0, 3).toUpperCase();
  }

  function renderGridDelta(grid, pos) {
    const g = Number(grid);
    const p = Number(pos);
    if (!g || !p) return `<span class="gpp-delta same">PL</span>`;
    const diff = g - p;
    if (diff > 0) return `<span class="gpp-delta up">▲${diff}</span>`;
    if (diff < 0) return `<span class="gpp-delta down">▼${Math.abs(diff)}</span>`;
    return `<span class="gpp-delta same">–</span>`;
  }

  function renderRaceView(bundle, originLines) {
    const results = bundle.race || [];
    if (!results.length) {
      return `
        <section class="gpp-card">
          <div class="gpp-notice">실시간 API에서 결승 세부 기록을 불러오지 못해 시즌 아카이브 기록을 표시합니다.</div>
          <div class="gpp-list">
            ${originLines.map((l) => `<div class="gpp-fallback-row">${escHtml(l)}</div>`).join("")}
          </div>
        </section>
      `;
    }

    // 예선 순위 맵 (페널티/그리드 변동 배지 표시용)
    const qualPosByDriver = new Map();
    for (const q of bundle.qualifying || []) {
      if (q.Driver && q.Driver.driverId) {
        qualPosByDriver.set(q.Driver.driverId, Number(q.position));
      }
    }

    const top3 = results.slice(0, 3);
    const flRow = results.find((r) => r.FastestLap && String(r.FastestLap.rank) === "1");

    const podiumHtml = top3
      .map((r, i) => {
        const tc = getTeamColor(r.Constructor && r.Constructor.name);
        return `
          <div class="gpp-pod-item p${i + 1}" style="--tc:${tc};">
            <div class="gpp-pod-pos">${i === 0 ? "🏆 P1" : i === 1 ? "🥈 P2" : "🥉 P3"}</div>
            <div class="gpp-pod-name">${escHtml((r.Driver && r.Driver.familyName) || driverFullName(r.Driver))}</div>
            <div class="gpp-pod-team">${escHtml((r.Constructor && r.Constructor.name) || "")}</div>
          </div>
        `;
      })
      .join("");

    const flHtml = flRow
      ? `
        <div class="gpp-fl-bar">
          <span class="gpp-fl-tag">🟣 FASTEST LAP · ${escHtml(driverFullName(flRow.Driver))}</span>
          <span class="gpp-fl-val">${escHtml((flRow.FastestLap.Time && flRow.FastestLap.Time.time) || "")}${flRow.FastestLap.lap ? ` (L${flRow.FastestLap.lap})` : ""}</span>
        </div>
      `
      : "";

    const rowsHtml = results
      .map((r) => {
        const pos = Number(r.position);
        const posText = r.positionText || String(pos);
        const tc = getTeamColor(r.Constructor && r.Constructor.name);
        const isFl = flRow && flRow === r;
        const gridNum = Number(r.grid);
        const did = r.Driver && r.Driver.driverId;
        const qPos = did ? qualPosByDriver.get(did) : null;

        let penBadge = "";
        if (qPos && gridNum === 0) {
          penBadge = `<span class="gpp-mini-badge pen">Q${qPos}→PL</span>`;
        } else if (qPos && gridNum > 0 && qPos !== gridNum) {
          penBadge = `<span class="gpp-mini-badge pen">Q${qPos}→G${gridNum}</span>`;
        }

        const timeText = (r.Time && r.Time.time) || r.status || "-";
        const isDnf = !r.Time && !/^\+\d+\s*Lap/i.test(r.status || "") && r.status !== "Finished";
        const pts = Number(r.points) || 0;

        return `
          <div class="gpp-row" style="--tc:${tc};">
            <div class="gpp-pos ${pos === 1 ? "top1" : pos === 2 ? "top2" : pos === 3 ? "top3" : ""}">${escHtml(posText)}</div>
            <div class="gpp-driver-col">
              <div class="gpp-driver-name">
                <span class="nm">${escHtml(driverFullName(r.Driver))}</span>
                ${isFl ? `<span class="gpp-mini-badge">FL</span>` : ""}
                ${penBadge}
              </div>
              <div class="gpp-team-sub">${escHtml((r.Constructor && r.Constructor.name) || "")} · Grid ${gridNum > 0 ? `P${gridNum}` : "Pit"}</div>
            </div>
            ${renderGridDelta(gridNum, pos)}
            <div class="gpp-right-col">
              <div class="gpp-time-main ${isDnf ? "dnf" : ""}">${escHtml(timeText)}</div>
              ${pts > 0 ? `<div class="gpp-pts">+${pts} pts</div>` : `<div class="gpp-time-sub">${r.laps ? `${r.laps}L` : ""}</div>`}
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <section class="gpp-card">
        <div class="gpp-hero-label">🏁 RACE PODIUM</div>
        <div class="gpp-podium">${podiumHtml}</div>
        ${flHtml}
      </section>
      <section class="gpp-card">
        <div class="gpp-subbar">
          <h3 class="gpp-sec-title">결승 최종 순위표 (총 ${results.length}명)</h3>
          <span style="font-size:10.5px; color:#94a3b8;">▲▼ 그리드 대비 변동</span>
        </div>
        <div class="gpp-list">${rowsHtml}</div>
      </section>
    `;
  }

  function renderQualifyingView(bundle, qualMode) {
    const quals = bundle.qualifying || [];
    const year = bundle.year;

    // Case A: 예선 API가 비어 있는 2000~2002 일부 라운드 → 결승 스타팅 그리드로 자동 폴백
    if (!quals.length) {
      const raceRes = (bundle.race || []).slice();
      if (!raceRes.length) {
        return `<section class="gpp-card"><div class="gpp-loading">이 라운드의 예선 및 그리드 데이터를 불러오지 못했습니다.</div></section>`;
      }
      raceRes.sort((a, b) => {
        const ga = Number(a.grid) || 999;
        const gb = Number(b.grid) || 999;
        return ga - gb;
      });
      const pole = raceRes[0];
      const poleColor = getTeamColor(pole.Constructor && pole.Constructor.name);

      const gridRows = raceRes
        .map((r, idx) => {
          const g = Number(r.grid);
          const tc = getTeamColor(r.Constructor && r.Constructor.name);
          return `
            <div class="gpp-row ${idx === 0 ? "is-pole" : ""}" style="--tc:${tc};">
              <div class="gpp-pos ${idx === 0 ? "top1" : idx === 1 ? "top2" : idx === 2 ? "top3" : ""}">${g > 0 ? g : "PL"}</div>
              <div class="gpp-driver-col">
                <div class="gpp-driver-name"><span class="nm">${escHtml(driverFullName(r.Driver))}</span></div>
                <div class="gpp-team-sub">${escHtml((r.Constructor && r.Constructor.name) || "")}</div>
              </div>
              <div class="gpp-right-col">
                <div class="gpp-time-main">${g > 0 ? `Grid P${g}` : "Pit Lane"}</div>
                <div class="gpp-time-sub">결승 P${escHtml(r.positionText || r.position)}</div>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <section class="gpp-card">
          <div class="gpp-hero-label">⚡ STARTING GRID POLE</div>
          <div class="gpp-pole-hero" style="--tc:${poleColor};">
            <div>
              <div class="gpp-pole-driver">${escHtml(driverFullName(pole.Driver))}</div>
              <div class="gpp-pole-team">${escHtml((pole.Constructor && pole.Constructor.name) || "")}</div>
            </div>
            <div class="gpp-pole-right">
              <div class="gpp-pole-time">P1 GRID</div>
              <div class="gpp-pole-margin">결승 P${escHtml(pole.positionText || pole.position)}</div>
            </div>
          </div>
        </section>
        <section class="gpp-card">
          <div class="gpp-notice">${year} 시즌 일부 라운드는 API에 세부 예선 랩타임이 기록되어 있지 않아 공식 스타팅 그리드 순위로 표시됩니다.</div>
          <div class="gpp-list">${gridRows}</div>
        </section>
      `;
    }

    // Case B: 정상 예선 데이터 (2006~2025 Q1/Q2/Q3 또는 2003~2005 단일 세션)
    const hasQ3 = quals.some((q) => q.Q3 && q.Q3.trim());
    const hasQ2 = quals.some((q) => q.Q2 && q.Q2.trim());
    const isKnockout = year >= 2006 && (hasQ2 || hasQ3);

    // 각 드라이버의 최종 유효 기록 & 컷라인 계산
    const enriched = quals.map((q) => {
      const bestStr = (q.Q3 && q.Q3.trim()) || (q.Q2 && q.Q2.trim()) || (q.Q1 && q.Q1.trim()) || "";
      const bestSec = parseLapSec(bestStr);
      const sessionReached = q.Q3 && q.Q3.trim() ? 3 : q.Q2 && q.Q2.trim() ? 2 : 1;
      return { raw: q, bestStr, bestSec, sessionReached };
    });

    const poleItem = enriched[0];
    const secondItem = enriched[1];
    const poleSec = poleItem ? poleItem.bestSec : null;
    const marginToP2 =
      poleSec !== null && secondItem && secondItem.bestSec !== null
        ? `2위와 ${(secondItem.bestSec - poleSec).toFixed(3)}s 차이`
        : "POLE POSITION";
    const poleColor = getTeamColor(poleItem && poleItem.raw.Constructor && poleItem.raw.Constructor.name);

    // 실제 그리드 규모에 맞춰 동적으로 Q3/Q2 컷라인 위치 계산 (18~24대 모두 정확히 대응)
    let q3Count = 0;
    let q2Count = 0;
    if (isKnockout) {
      q3Count = Math.min(10, enriched.filter((e) => e.sessionReached === 3).length || 10);
      const q2Total = enriched.filter((e) => e.sessionReached >= 2).length;
      q2Count = q2Total > q3Count ? q2Total : Math.min(15, Math.max(q3Count, enriched.length - 5));
    }

    // 요약 모드 vs Q1·Q2·Q3 모드 본문 생성
    let bodyHtml = "";
    if (qualMode === "sessions" && isKnockout) {
      const trs = enriched
        .map((e, idx) => {
          const q = e.raw;
          const pos = Number(q.position);
          const tc = getTeamColor(q.Constructor && q.Constructor.name);
          let cutRow = "";
          if (idx === q3Count && q3Count > 0 && idx < enriched.length) {
            cutRow = `<tr class="gpp-cutline-tr"><td colspan="5"><div class="gpp-cutline">Q2 탈락 (P${q3Count + 1}–P${q2Count})</div></td></tr>`;
          } else if (idx === q2Count && q2Count > q3Count && idx < enriched.length) {
            cutRow = `<tr class="gpp-cutline-tr"><td colspan="5"><div class="gpp-cutline">Q1 탈락 (P${q2Count + 1}–P${enriched.length})</div></td></tr>`;
          }
          return `
            ${cutRow}
            <tr>
              <td class="left" style="width:24px; font-weight:900; color:${pos === 1 ? "#d8b4fe" : "#e2e8f0"};">${pos}</td>
              <td class="left">
                <span class="gpp-qcode"><i class="gpp-qdot" style="--tc:${tc};"></i>${escHtml(driverShortCode(q.Driver))}</span>
              </td>
              <td class="${e.sessionReached === 1 ? "best" : ""}">${escHtml(q.Q1 || "-")}</td>
              <td class="${e.sessionReached === 2 ? "best" : ""}">${escHtml(q.Q2 || "-")}</td>
              <td class="${pos === 1 ? "pole-t" : e.sessionReached === 3 ? "best" : ""}">${escHtml(q.Q3 || "-")}</td>
            </tr>
          `;
        })
        .join("");

      bodyHtml = `
        <table class="gpp-qtable">
          <thead>
            <tr>
              <th class="left">#</th>
              <th class="left">DRV</th>
              <th>Q1</th>
              <th>Q2</th>
              <th>Q3</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      `;
    } else {
      // 요약 모드 (모바일 최적)
      const rows = enriched
        .map((e, idx) => {
          const q = e.raw;
          const pos = Number(q.position);
          const tc = getTeamColor(q.Constructor && q.Constructor.name);

          let cutHtml = "";
          if (isKnockout && idx === q3Count && q3Count > 0 && idx < enriched.length) {
            cutHtml = `<div class="gpp-cutline">Q2 탈락 (P${q3Count + 1}–P${q2Count})</div>`;
          } else if (isKnockout && idx === q2Count && q2Count > q3Count && idx < enriched.length) {
            cutHtml = `<div class="gpp-cutline">Q1 탈락 (P${q2Count + 1}–P${enriched.length})</div>`;
          }

          let gapStr = "-";
          if (pos === 1) gapStr = "POLE";
          else if (poleSec !== null && e.bestSec !== null) gapStr = formatGap(e.bestSec - poleSec);
          else if (!e.bestStr) gapStr = "NO TIME";

          const sessBadge = isKnockout ? `Q${e.sessionReached}` : "QUAL";

          return `
            ${cutHtml}
            <div class="gpp-row ${pos === 1 ? "is-pole" : ""}" style="--tc:${tc};">
              <div class="gpp-pos ${pos === 1 ? "top1" : pos === 2 ? "top2" : pos === 3 ? "top3" : ""}">${pos}</div>
              <div class="gpp-driver-col">
                <div class="gpp-driver-name">
                  <span class="nm">${escHtml(driverFullName(q.Driver))}</span>
                  <span class="gpp-mini-badge">${sessBadge}</span>
                </div>
                <div class="gpp-team-sub">${escHtml((q.Constructor && q.Constructor.name) || "")}</div>
              </div>
              <div class="gpp-right-col">
                <div class="gpp-time-main" style="${pos === 1 ? "color:#d8b4fe;" : ""}">${escHtml(e.bestStr || "No Time")}</div>
                <div class="gpp-time-sub">${escHtml(gapStr)}</div>
              </div>
            </div>
          `;
        })
        .join("");

      bodyHtml = `<div class="gpp-list">${rows}</div>`;
    }

    const formatNotice = !isKnockout
      ? `<div class="gpp-notice">${year} 시즌은 Q1·Q2·Q3 녹아웃 도입(2006년) 이전 규정으로, 단일/합산 예선 기록으로 표시됩니다.</div>`
      : "";

    const toggleHtml = isKnockout
      ? `
        <div class="gpp-view-toggle">
          <button type="button" class="gpp-vt-btn ${qualMode === "summary" ? "active" : ""}" data-qmode="summary">요약</button>
          <button type="button" class="gpp-vt-btn ${qualMode === "sessions" ? "active" : ""}" data-qmode="sessions">Q1·Q2·Q3</button>
        </div>
      `
      : "";

    return `
      <section class="gpp-card">
        <div class="gpp-hero-label">⏱️ POLE POSITION</div>
        <div class="gpp-pole-hero" style="--tc:${poleColor};">
          <div>
            <div class="gpp-pole-driver">${escHtml(driverFullName(poleItem.raw.Driver))}</div>
            <div class="gpp-pole-team">${escHtml((poleItem.raw.Constructor && poleItem.raw.Constructor.name) || "")}</div>
          </div>
          <div class="gpp-pole-right">
            <div class="gpp-pole-time">${escHtml(poleItem.bestStr || "-")}</div>
            <div class="gpp-pole-margin">${escHtml(marginToP2)}</div>
          </div>
        </div>
      </section>
      <section class="gpp-card">
        <div class="gpp-subbar">
          <h3 class="gpp-sec-title">예선 순위표 (총 ${quals.length}명)</h3>
          ${toggleHtml}
        </div>
        ${formatNotice}
        ${bodyHtml}
      </section>
    `;
  }

  function renderSprintView(bundle) {
    const sprints = bundle.sprint || [];
    if (!sprints.length) {
      return `<section class="gpp-card"><div class="gpp-loading">이 라운드에는 스프린트 세션 기록이 없습니다.</div></section>`;
    }

    const winner = sprints[0];
    const winColor = getTeamColor(winner.Constructor && winner.Constructor.name);

    const rowsHtml = sprints
      .map((r) => {
        const pos = Number(r.position);
        const tc = getTeamColor(r.Constructor && r.Constructor.name);
        const gridNum = Number(r.grid);
        const timeText = (r.Time && r.Time.time) || r.status || "-";
        const isDnf = !r.Time && !/^\+\d+\s*Lap/i.test(r.status || "") && r.status !== "Finished";
        const pts = Number(r.points) || 0;

        return `
          <div class="gpp-row" style="--tc:${tc};">
            <div class="gpp-pos ${pos === 1 ? "top1" : pos === 2 ? "top2" : pos === 3 ? "top3" : ""}">${escHtml(r.positionText || pos)}</div>
            <div class="gpp-driver-col">
              <div class="gpp-driver-name"><span class="nm">${escHtml(driverFullName(r.Driver))}</span></div>
              <div class="gpp-team-sub">${escHtml((r.Constructor && r.Constructor.name) || "")} · Grid ${gridNum > 0 ? `P${gridNum}` : "Pit"}</div>
            </div>
            ${renderGridDelta(gridNum, pos)}
            <div class="gpp-right-col">
              <div class="gpp-time-main ${isDnf ? "dnf" : ""}">${escHtml(timeText)}</div>
              ${pts > 0 ? `<div class="gpp-pts">+${pts} pts</div>` : ""}
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <section class="gpp-card">
        <div class="gpp-hero-label">⚡ SPRINT WINNER</div>
        <div class="gpp-pole-hero" style="--tc:${winColor};">
          <div>
            <div class="gpp-pole-driver">${escHtml(driverFullName(winner.Driver))}</div>
            <div class="gpp-pole-team">${escHtml((winner.Constructor && winner.Constructor.name) || "")}</div>
          </div>
          <div class="gpp-pole-right">
            <div class="gpp-pole-time" style="color:#fbbf24;">+${Number(winner.points) || 8} PTS</div>
            <div class="gpp-pole-margin">${escHtml((winner.Time && winner.Time.time) || "P1")}</div>
          </div>
        </div>
      </section>
      <section class="gpp-card">
        <div class="gpp-subbar">
          <h3 class="gpp-sec-title">스프린트 순위표 (총 ${sprints.length}명)</h3>
          <span style="font-size:10.5px; color:#94a3b8;">▲▼ 그리드 대비 변동</span>
        </div>
        <div class="gpp-list">${rowsHtml}</div>
      </section>
    `;
  }

  // =========================================================================
  // 6. 전체 화면 GP 페이지 열기 / 닫기
  // =========================================================================
  let currentPage = null;
  let originSheetRef = null;
  let originWrapRef = null;
  let closingGuard = false;
  let historyPushed = false;

  function hideOrigin(sheet) {
    originSheetRef = sheet;
    sheet.classList.add("f1-gp-origin-hidden");
    const parent = sheet.parentElement;
    if (
      parent &&
      parent !== document.body &&
      /backdrop|overlay|modal|sheet/i.test((parent.className || "") + " " + (parent.id || ""))
    ) {
      originWrapRef = parent;
      parent.classList.add("f1-gp-origin-hidden");
    } else {
      originWrapRef = null;
    }
  }

  function closeFullScreen(fromPopState) {
    if (!currentPage) return;
    closingGuard = true;
    const page = currentPage;
    const oSheet = originSheetRef;
    const oWrap = originWrapRef;

    currentPage = null;
    originSheetRef = null;
    originWrapRef = null;

    page.classList.remove("open");
    document.body.style.overflow = "";

    if (oSheet) {
      oSheet.classList.remove("f1-gp-origin-hidden");
      closeOriginSheet(oSheet);
    }
    if (oWrap) oWrap.classList.remove("f1-gp-origin-hidden");

    if (historyPushed && !fromPopState) {
      historyPushed = false;
      try {
        history.back();
      } catch (_) {}
    } else {
      historyPushed = false;
    }

    setTimeout(() => {
      page.remove();
      closingGuard = false;
    }, 320);
  }

  window.addEventListener("popstate", () => {
    if (currentPage) closeFullScreen(true);
  });

  function openGpFullScreen(sheet, rawTitle, bodyText) {
    injectStyles();
    if (currentPage) currentPage.remove();

    const safeTitle = (rawTitle || bodyText.split("\n").find((l) => l.trim().length > 1) || "Grand Prix").trim();
    const combinedText = `${safeTitle} ${lastClickedCardText} ${bodyText}`;
    const year = detectSeasonYear(combinedText);
    const initialRound = extractRoundNum(`${safeTitle} ${lastClickedCardText}`) || extractRoundNum(bodyText);
    const originLines = extractOriginLines(sheet, safeTitle);
    const originBmBtn = findOriginBookmarkBtn(sheet);

    hideOrigin(sheet);
    document.body.style.overflow = "hidden";

    const page = document.createElement("div");
    page.id = "f1-gp-page";
    page.innerHTML = `
      <header class="gpp-header">
        <button type="button" class="gpp-back">← 목록</button>
        <div class="gpp-title-wrap">
          <h1 class="gpp-title">${escHtml(safeTitle)}</h1>
          <div class="gpp-sub">${year} 시즌${initialRound ? ` · Round ${initialRound}` : ""} · 데이터 조회 중...</div>
        </div>
        ${originBmBtn ? `<button type="button" class="gpp-bm-btn">${escHtml((originBmBtn.innerText || "북마크").trim().slice(0, 6))}</button>` : ""}
      </header>

      <nav class="gpp-tabs-bar">
        <button type="button" class="gpp-tab active" data-session="race">🏁 결승</button>
        <button type="button" class="gpp-tab" data-session="qualifying">⏱️ 예선</button>
        <button type="button" class="gpp-tab" data-session="sprint" style="display:none;">⚡ 스프린트</button>
      </nav>

      <main class="gpp-scroll">
        <section class="gpp-card">
          <div class="gpp-loading">
            <div class="gpp-spinner"></div>
            ${year} 시즌 결승 &amp; 예선 공식 기록을 불러오는 중...
          </div>
        </section>
      </main>
    `;

    const subEl = page.querySelector(".gpp-sub");
    const scrollEl = page.querySelector(".gpp-scroll");
    const sprintTabBtn = page.querySelector('[data-session="sprint"]');

    let activeSession = "race";
    let qualMode = "summary";
    let bundle = null;

    function renderActiveTab() {
      if (!bundle) return;
      page.querySelectorAll(".gpp-tab").forEach((b) => {
        b.classList.toggle("active", b.dataset.session === activeSession);
      });
      if (activeSession === "race") {
        scrollEl.innerHTML = renderRaceView(bundle, originLines);
      } else if (activeSession === "qualifying") {
        scrollEl.innerHTML = renderQualifyingView(bundle, qualMode);
      } else if (activeSession === "sprint") {
        scrollEl.innerHTML = renderSprintView(bundle);
      }
      scrollEl.scrollTop = 0;
    }

    page.querySelector(".gpp-back").addEventListener("click", () => closeFullScreen(false));

    const bmBtn = page.querySelector(".gpp-bm-btn");
    if (bmBtn && originBmBtn) {
      bmBtn.addEventListener("click", () => {
        originBmBtn.click();
        setTimeout(() => {
          bmBtn.textContent = (originBmBtn.innerText || "북마크").trim().slice(0, 6);
        }, 60);
      });
    }

    page.addEventListener("click", (e) => {
      const tabBtn = e.target.closest(".gpp-tab");
      if (tabBtn) {
        e.stopPropagation();
        activeSession = tabBtn.dataset.session;
        renderActiveTab();
        return;
      }
      const vtBtn = e.target.closest(".gpp-vt-btn");
      if (vtBtn) {
        e.stopPropagation();
        qualMode = vtBtn.dataset.qmode;
        renderActiveTab();
      }
    });

    document.body.appendChild(page);
    currentPage = page;

    try {
      history.pushState({ f1GpPage: safeTitle }, "");
      historyPushed = true;
    } catch (_) {}

    requestAnimationFrame(() => page.classList.add("open"));

    // 라운드 번호 확정 후 결승·예선·스프린트 병렬 로드
    (async () => {
      let round = initialRound;
      if (!round) {
        round = await resolveRoundBySchedule(year, safeTitle, lastClickedCardText);
      }
      if (!document.body.contains(page)) return;

      if (!round) {
        bundle = { year, round: 0, meta: null, race: [], qualifying: [], sprint: [] };
        subEl.textContent = `${year} 시즌 · 아카이브 기록`;
        renderActiveTab();
        return;
      }

      bundle = await loadGpBundle(year, round);
      if (!document.body.contains(page)) return;

      const meta = bundle.meta;
      const metaParts = [`${year} 시즌`, `R${round}`];
      if (meta && meta.circuitName) metaParts.push(meta.circuitName);
      if (meta && meta.date) metaParts.push(meta.date);
      subEl.textContent = metaParts.join(" · ");

      if (bundle.sprint && bundle.sprint.length > 0) {
        sprintTabBtn.style.display = "block";
      }

      renderActiveTab();
    })();
  }

  // =========================================================================
  // 7. 기존 GP 시트 열림 감지 → 전체 화면 자동 전환
  // =========================================================================
  function findVisibleSheet() {
    const selectors = [
      '[role="dialog"]',
      '[id*="sheet" i]',
      '[class*="sheet" i]',
      '[id*="modal" i]',
      '[class*="modal" i]',
      '[id*="drawer" i]',
      '[class*="drawer" i]'
    ];
    const nodes = Array.from(document.querySelectorAll(selectors.join(",")));

    const visible = nodes.filter((el) => {
      if (el.id === "f1-gp-page" || el.closest("#f1-gp-page")) return false;
      if (el.id === "f1-tg-page" || el.closest("#f1-tg-page")) return false;
      if (el.id === "f1-cv-page" || el.closest("#f1-cv-page")) return false;
      if (
        el.classList.contains("f1-gp-origin-hidden") ||
        el.classList.contains("f1-tg-origin-hidden") ||
        el.classList.contains("f1-cv-origin-hidden")
      ) {
        return false;
      }
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.1) return false;
      const rect = el.getBoundingClientRect();
      if (rect.height < 110 || rect.width < 200) return false;
      if (rect.top >= window.innerHeight - 15) return false;
      return Boolean(el.innerText && el.innerText.trim().length > 15);
    });

    if (!visible.length) return null;
    const innermost = visible.filter((el) => !visible.some((o) => o !== el && el.contains(o)));
    return innermost[0] || visible[visible.length - 1];
  }

  let t1 = null;
  let t2 = null;
  function scheduleSync() {
    if (
      closingGuard ||
      currentPage ||
      document.getElementById("f1-tg-page") ||
      document.getElementById("f1-cv-page")
    ) {
      return;
    }
    clearTimeout(t1);
    clearTimeout(t2);
    t1 = setTimeout(checkAndOpen, 95);
    t2 = setTimeout(checkAndOpen, 320);
  }

  function checkAndOpen() {
    if (
      closingGuard ||
      currentPage ||
      document.getElementById("f1-tg-page") ||
      document.getElementById("f1-cv-page")
    ) {
      return;
    }

    const sheet = findVisibleSheet();
    if (!sheet) return;

    const titleEl = sheet.querySelector('h1, h2, h3, [class*="title" i], [class*="heading" i]');
    const rawTitle = titleEl ? titleEl.innerText : "";
    const bodyText = sheet.innerText || "";

    if (!isGpSheet(sheet, rawTitle, bodyText)) return;
    openGpFullScreen(sheet, rawTitle, bodyText);
  }

  const observer = new MutationObserver((mutations) => {
    if (closingGuard || currentPage) return;
    for (const m of mutations) {
      if (
        m.target &&
        m.target.closest &&
        (m.target.closest("#f1-gp-page") || m.target.closest("#f1-tg-page") || m.target.closest("#f1-cv-page"))
      ) {
        continue;
      }
      scheduleSync();
      break;
    }
  });

  function init() {
    injectStyles();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "aria-hidden"]
    });
    document.addEventListener(
      "click",
      (e) => {
        const el =
          e.target && e.target.closest
            ? e.target.closest("button, [role='tab'], a, [class*='tab' i], [class*='card' i], [class*='item' i], [class*='row' i], [class*='menu' i]")
            : null;
        if (el && !el.closest("#f1-gp-page") && !el.closest("#f1-tg-page") && !el.closest("#f1-cv-page")) {
          const kind = classifyTabText(el.innerText);
          if (kind) {
            lastClickedTab = kind;
          } else if (el.innerText && el.innerText.trim().length > 2) {
            lastClickedCardText = el.innerText.trim().slice(0, 160);
          }
        }
        scheduleSync();
      },
      true
    );
    document.addEventListener("transitionend", scheduleSync, true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
