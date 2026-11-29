/* F1 Library - Wikimedia Real Car Photo Gallery & Full-Screen Tech Engine (v3) */
(function () {
  if (window.__F1_CAR_VISUALS_V3__) return;
  window.__F1_CAR_VISUALS_V3__ = true;

  // 세션 내 차량 사진 캐시 (재진입 시 즉시 표시)
  const PHOTO_CACHE = new Map();

  // =========================================================================
  // 1. 시대별 규정(Era) & 기술 해설 (2000-2025)
  // =========================================================================
  function getEra(year) {
    const y = Number(year) || 2025;
    if (y >= 2022) {
      return {
        badge: 'GROUND EFFECT · 18"',
        label: "그라운드 이펙트 시대 (2022–2025)",
        specs: {
          engine: "1.6L V6 터보 하이브리드",
          power: "약 1,000+ 마력 (15,000 RPM)",
          tire: "18인치 피렐리 슬릭 + 휠 커버",
          weight: "최저 798~800 kg"
        },
        parts: [
          ["공력", "벤투리 플로어 & 그라운드 이펙트", "차체 하부 대형 벤투리 터널이 주 다운포스를 생성해, 뒤차가 난기류 영향을 덜 받고 근접 추격할 수 있도록 설계된 세대입니다."],
          ["윙", "단순화 프론트 윙 & 곡면 리어 윙", "노즈와 일체화된 프론트 윙과 둥글게 말린 리어 윙 엔드플레이트가 후방 와류를 위로 띄워 보내며, 직선에서 DRS로 최고속을 높입니다."],
          ["안전", "티타늄 헤일로 & 강화 섀시", "최대 12톤 하중을 견디는 티타늄 헤일로와 강화된 측면 충격 구조가 드라이버를 보호합니다."],
          ["PU", "1.6L V6 하이브리드 파워유닛", "내연기관(ICE)과 MGU-K/MGU-H 에너지 회수 장치가 결합되어 50% 이상의 세계 최고 수준 열효율을 냅니다."]
        ]
      };
    }
    if (y >= 2017) {
      return {
        badge: y >= 2018 ? "WIDE HYBRID · HALO" : "WIDE HYBRID · 2017",
        label: "와이드 바디 하이브리드 시대 (2017–2021)",
        specs: {
          engine: "1.6L V6 터보 하이브리드",
          power: "약 950~1,000 마력",
          tire: "13인치 광폭 피렐리 슬릭",
          weight: "최저 728~752 kg"
        },
        parts: [
          ["공력", "바지보드 & 광폭 차체", "2,000mm 광폭 차체와 역대 가장 복잡한 바지보드 공력 파츠들이 맞물려 F1 역사상 가장 빠른 코너링 속도를 기록한 세대입니다."],
          ["윙", "로우·와이드 리어 윙", "낮고 넓게 뒤로 누운 리어 윙과 강력한 디퓨저 조합이 엄청난 후방 다운포스를 만들어냈습니다."],
          ["안전", y >= 2018 ? "헤일로 의무 도입 (2018~)" : "오픈 콕핏 마지막 시즌", y >= 2018 ? "2018년 의무 도입된 티타늄 헤일로가 드라이버 두부 보호 수준을 획기적으로 끌어올렸습니다." : "헤일로 도입 직전 마지막 오픈 콕핏 시즌으로, 샤크핀과 T-윙이 특징적이었습니다."],
          ["PU", "하이브리드 PU 성숙기", "1.6L 터보차저와 MGU-H/K 통합 제어가 정점에 올라 2020년 W11 등 역대 최강 랩타임 머신들이 탄생했습니다."]
        ]
      };
    }
    if (y >= 2014) {
      return {
        badge: 'TURBO HYBRID · 13"',
        label: "초기 터보 하이브리드 시대 (2014–2016)",
        specs: {
          engine: "1.6L V6 터보 + ERS",
          power: "약 850~920 마력",
          tire: "13인치 피렐리 슬릭",
          weight: "최저 691~702 kg"
        },
        parts: [
          ["공력", "로우 노즈 & 쿨링 패키징", "충돌 안전 규정으로 노즈 끝이 크게 낮아졌으며, 터보 인터쿨러와 배터리 냉각을 위한 사이드포드 설계가 승부를 갈랐습니다."],
          ["윙", "하이 리어 윙 & 중앙 필러", "하단 빔윙이 금지되고 중앙 필러로 지지하는 리어 윙 구조가 정착되었으며, DRS로 추월을 도왔습니다."],
          ["안전", "오픈 콕핏 & 롤후프", "헤일로 도입 이전의 오픈 콕핏 구조로, 드라이버 헬멧 상단 에어박스로 터보 흡기가 들어갔습니다."],
          ["PU", "신규 1.6L V6 터보 + ERS", "자연흡기 V8에서 다운사이징된 터보 하이브리드 원년 규격으로, 랩당 160마력 ERS와 연료 유량 제한(100kg/h)이 도입되었습니다."]
        ]
      };
    }
    if (y >= 2009) {
      return {
        badge: "2.4L V8 · KERS",
        label: "V8 하이 노즈 & 에어로 개편 시대 (2009–2013)",
        specs: {
          engine: "2.4L V8 자연흡기 + KERS",
          power: "약 750+80 마력 (18,000 RPM)",
          tire: "13인치 슬릭 (브리지스톤/피렐리)",
          weight: "최저 605~642 kg"
        },
        parts: [
          ["공력", "더블 디퓨저 & 블로운 배기", "차체 위 복잡한 날개류가 금지된 대신 더블 디퓨저와 배기가스를 디퓨저로 유도하는 코안다 배기 기술이 핵심이었습니다."],
          ["윙", "초광폭 프론트 & 높고 좁은 리어 윙", "2009년 대개편으로 높고 좁아진 특유의 리어 윙 비율이 생겼고, 2011년부터 가변 리어 윙(DRS)이 처음 도입되었습니다."],
          ["하이브리드", "초기 KERS 부스트", "드라이버가 스티어링 휠 버튼으로 랩당 6.6초간 80마력 운동에너지 부스트를 직접 사용했습니다."],
          ["엔진", "2.4L V8 18,000 RPM", "고음의 자연흡기 8기통 엔진과 가벼운 차체(605~642kg)가 어우러진 민첩한 세대입니다."]
        ]
      };
    }
    return {
      badge: y <= 2005 ? "3.0L V10 · GROOVED" : "2.4L V8 · GROOVED",
      label: y <= 2005 ? "3.0L V10 전성기 (2000–2005)" : "V8 그루브 타이어 시대 (2006–2008)",
      specs: {
        engine: y <= 2005 ? "3.0L V10 자연흡기" : "2.4L V8 자연흡기",
        power: y <= 2005 ? "약 850~950 마력 (19,000 RPM)" : "약 760~800 마력 (19,000 RPM)",
        tire: "13인치 4줄 그루브 타이어",
        weight: "최저 600~605 kg (재급유 시대)"
      },
      parts: [
        ["공력", "윙렛·굴뚝형 쿨링 & 숏 휠베이스", "레이스 중 재급유가 허용되어 연료 탱크가 작았고, 휠베이스가 현대 F1보다 50cm 이상 짧아 극도로 날렵했습니다."],
        ["타이어", "4줄 그루브 타이어 전쟁", "코너링 속도를 억제하기 위해 홈이 4줄 파인 그루브 타이어를 사용했으며, 브리지스톤과 미쉐린의 치열한 개발 경쟁이 펼쳐졌습니다."],
        ["윙", "컴팩트 하이 노즈 & 클래식 리어 윙", "높게 들린 짧은 노즈와 넓고 묵직한 클래식 리어 윙이 그루브 타이어의 기계적 그립을 보완했습니다."],
        ["엔진", y <= 2005 ? "전설의 3.0L V10 (19,000 RPM)" : "초고회전 2.4L V8 (19,000 RPM)", y <= 2005 ? "F1 역사상 가장 상징적인 고주파 사운드를 뿜어내며 19,000 RPM까지 회전하던 10기통 괴물 엔진입니다." : "V10 이후 도입된 초경량 고회전 8기통 엔진으로, 19,000 RPM의 날카로운 사운드를 냈습니다."]
      ]
    };
  }

  // =========================================================================
  // 2. 팀 정보 매핑 (영문 위키 검색 정확도 + 팀 포인트 컬러)
  // =========================================================================
  function getTeamMeta(text, year) {
    const t = (text || "").toLowerCase();
    const y = Number(year) || 2025;

    if (/ferrari|페라리|sf-?\d|f20\d\d|f1-\d\d|f14|f150|f60|f10/.test(t)) {
      return { name: "FERRARI", wiki: "Ferrari", color: "#e10600" };
    }
    if (/racing\s*bulls|레이싱\s*불스|vcarb|비자\s*캐시앱/.test(t)) {
      return { name: "RACING BULLS", wiki: y >= 2025 ? "Racing Bulls" : "RB Formula One Team", color: "#2563eb" };
    }
    if (/red\s*bull|레드불|rb\d/.test(t)) {
      return { name: "RED BULL", wiki: "Red Bull Racing", color: "#3671c6" };
    }
    if (/mclaren|맥라렌|mcl\d|mp4/.test(t)) {
      return { name: "McLAREN", wiki: "McLaren", color: "#ff8000" };
    }
    if (/mercedes|메르세데스|mgp|w0\d|w1\d/.test(t)) {
      return { name: "MERCEDES", wiki: "Mercedes", color: "#00d2be" };
    }
    if (/aston|애스턴|amr\d/.test(t)) {
      return { name: "ASTON MARTIN", wiki: "Aston Martin", color: "#006f62" };
    }
    if (/williams|윌리엄스|fw\d\d/.test(t)) {
      return { name: "WILLIAMS", wiki: "Williams", color: "#005aff" };
    }
    if (/alpine|알핀|a52\d/.test(t)) {
      return { name: "ALPINE", wiki: "Alpine", color: "#0090ff" };
    }
    if (/renault|르노|r2\d|r3\d|rs\d/.test(t)) {
      return { name: "RENAULT", wiki: "Renault", color: "#facc15" };
    }
    if (/brawn|브라운|bgp/.test(t)) {
      return { name: "BRAWN GP", wiki: "Brawn", color: "#d9f900" };
    }
    if (/alphatauri|알파타우리|at0\d/.test(t)) {
      return { name: "ALPHATAURI", wiki: "AlphaTauri", color: "#64748b" };
    }
    if (/toro\s*rosso|토로\s*로소|str\d/.test(t)) {
      return { name: "TORO ROSSO", wiki: "Toro Rosso", color: "#2563eb" };
    }
    if (/haas|하스|vf-?\d/.test(t)) {
      return { name: "HAAS", wiki: "Haas", color: "#e10600" };
    }
    if (/kick|stake|킥\s*자우버|c44|c45/.test(t)) {
      return { name: "KICK SAUBER", wiki: "Sauber", color: "#52e252" };
    }
    if (/alfa\s*romeo|알파\s*로메오|c38|c39|c41|c42|c43/.test(t)) {
      return { name: "ALFA ROMEO", wiki: "Alfa Romeo", color: "#b91c1c" };
    }
    if (/bmw\s*sauber|bmw\s*자우버|f1\.0/.test(t)) {
      return { name: "BMW SAUBER", wiki: "BMW Sauber", color: "#2563eb" };
    }
    if (/sauber|자우버|c1\d|c2\d|c3\d/.test(t)) {
      return { name: "SAUBER", wiki: "Sauber", color: "#0284c7" };
    }
    if (/racing\s*point|레이싱\s*포인트|rp\d/.test(t)) {
      return { name: "RACING POINT", wiki: "Racing Point", color: "#f472b6" };
    }
    if (/force\s*india|포스\s*인디아|vjm/.test(t)) {
      return { name: "FORCE INDIA", wiki: "Force India", color: "#fb923c" };
    }
    if (/lotus|로터스|e2\d|t12\d/.test(t)) {
      return { name: "LOTUS", wiki: "Lotus", color: "#d4af37" };
    }
    if (/toyota|토요타|도요타|tf10/.test(t)) {
      return { name: "TOYOTA", wiki: "Toyota", color: "#e10600" };
    }
    if (/bar|honda|혼다|ra10/.test(t)) {
      return { name: "BAR HONDA", wiki: y <= 2005 ? "BAR" : "Honda", color: "#e10600" };
    }
    if (/jordan|조던|ej1/.test(t)) {
      return { name: "JORDAN", wiki: "Jordan", color: "#facc15" };
    }
    if (/jaguar|재규어|r[1-5]\b/.test(t)) {
      return { name: "JAGUAR", wiki: "Jaguar", color: "#15803d" };
    }
    if (/benetton|베네통|b20/.test(t)) {
      return { name: "BENETTON", wiki: "Benetton", color: "#38bdf8" };
    }
    if (/minardi|미나르디|ps0/.test(t)) {
      return { name: "MINARDI", wiki: "Minardi", color: "#eab308" };
    }
    if (/manor|marussia|마러시아|매너/.test(t)) {
      return { name: "MARUSSIA", wiki: "Marussia", color: "#dc2626" };
    }
    if (/caterham|케이터햄/.test(t)) {
      return { name: "CATERHAM", wiki: "Caterham", color: "#16a34a" };
    }
    return { name: "FORMULA 1", wiki: "", color: "#e10600" };
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normKey(s) {
    return (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  // =========================================================================
  // 3. 위키피디아 + 위키미디어 공용 고화질 실사 로더 (측면 우선 정렬)
  // =========================================================================
  const BAD_FILE_RE =
    /(logo|flag|coat_of_arms|icon|map|circuit|track_map|helmet|portrait|podium|trophy|signature|poster|ticket|badge|emblem|steering|crash|fire|silhouette|diagram|chart|schema|svg)/i;

  function scorePhoto(item, chassisNorm, teamNorm, yearStr) {
    let score = item.baseScore || 0;
    const title = (item.title || "").toLowerCase();
    const tNorm = normKey(title);
    const ratio = item.w && item.h ? item.w / item.h : 1.5;

    // 섀시 코드 일치 최우선
    if (chassisNorm && chassisNorm.length >= 3 && tNorm.includes(chassisNorm)) score += 45;
    if (teamNorm && teamNorm.length >= 3 && tNorm.includes(teamNorm)) score += 16;
    if (yearStr && title.includes(yearStr)) score += 12;

    // 측면/스튜디오/리버리 컷 가산점
    if (/(side|profile|lateral|livery|launch|reveal|showcar|studio|pitlane|garage|static)/i.test(title)) {
      score += 24;
    }

    // F1 머신은 가로형 비율(1.3~2.4)이 가장 깔끔하게 보임
    if (ratio >= 1.25 && ratio <= 2.45) score += 18;
    else if (ratio < 1.0) score -= 45;

    if (item.w && item.w >= 700) score += 8;
    return score;
  }

  async function fetchWikiLeadPhotos(queries, chassisNorm, teamNorm) {
    const out = [];
    for (const q of queries) {
      try {
        const url =
          "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&gsrsearch=" +
          encodeURIComponent(q) +
          "&prop=pageimages|info&inprop=url&pithumbsize=1000";
        const res = await fetch(url);
        if (!res.ok) continue;
        const json = await res.json();
        const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];
        pages.sort((a, b) => (a.index || 99) - (b.index || 99));

        for (const p of pages) {
          if (!p.thumbnail || !p.thumbnail.source) continue;
          const src = p.thumbnail.source;
          if (BAD_FILE_RE.test(src) || /\.svg(\?|$)/i.test(src)) continue;

          const pNorm = normKey(p.title);
          const relevant =
            (chassisNorm && chassisNorm.length >= 3 && pNorm.includes(chassisNorm)) ||
            (teamNorm && teamNorm.length >= 3 && pNorm.includes(teamNorm)) ||
            /formula\s*one|f1|grand\s*prix/i.test(p.title);
          if (!relevant) continue;

          out.push({
            src,
            thumb: src,
            title: p.title,
            source: "Wikipedia",
            url: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
            w: p.thumbnail.width || 1000,
            h: p.thumbnail.height || 660,
            baseScore: p.index === 1 ? 40 : 22
          });
        }
        if (out.length >= 2) break;
      } catch (_) {}
    }
    return out;
  }

  async function fetchCommonsPhotos(queries) {
    const out = [];
    for (const q of queries) {
      try {
        const url =
          "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=" +
          encodeURIComponent(q) +
          "&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1000";
        const res = await fetch(url);
        if (!res.ok) continue;
        const json = await res.json();
        const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];

        for (const p of pages) {
          const info = p.imageinfo && p.imageinfo[0];
          if (!info) continue;
          const mime = (info.mime || "").toLowerCase();
          if (!/^image\/(jpeg|jpg|png|webp)$/.test(mime)) continue;

          const cleanTitle = (p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "");
          const src = info.thumburl || info.url;
          if (!src || BAD_FILE_RE.test(cleanTitle) || BAD_FILE_RE.test(src)) continue;

          out.push({
            src,
            thumb: info.thumburl || info.url,
            title: cleanTitle,
            source: "Wikimedia Commons",
            url: info.descriptionurl || info.url,
            w: info.thumbwidth || info.width || 1000,
            h: info.thumbheight || info.height || 660,
            baseScore: 26
          });
        }
        if (out.length >= 6) break;
      } catch (_) {}
    }
    return out;
  }

  async function fetchCarGallery(chassis, teamMeta, year) {
    const cacheKey = `${year}|${teamMeta.wiki || teamMeta.name}|${chassis || ""}`;
    if (PHOTO_CACHE.has(cacheKey)) return PHOTO_CACHE.get(cacheKey);

    const cleanChassis = (chassis || "").replace(/\(.*?\)/g, "").trim();
    const teamWiki = teamMeta.wiki || "";
    const yearStr = String(year || "");
    const chassisNorm = normKey(cleanChassis);
    const teamNorm = normKey(teamWiki);

    const wikiQueries = [];
    const commonsQueries = [];

    if (cleanChassis && /[a-z0-9]/i.test(cleanChassis)) {
      if (teamWiki) {
        wikiQueries.push(`${teamWiki} ${cleanChassis}`);
        commonsQueries.push(`${teamWiki} ${cleanChassis}`);
      }
      wikiQueries.push(`${cleanChassis} Formula One car`);
      commonsQueries.push(`${cleanChassis} F1`);
    }
    if (teamWiki && yearStr) {
      wikiQueries.push(`${teamWiki} ${yearStr} Formula One car`);
      commonsQueries.push(`${teamWiki} ${yearStr} Formula One`);
    }

    const [wikiRes, commonsRes] = await Promise.all([
      fetchWikiLeadPhotos(wikiQueries, chassisNorm, teamNorm),
      fetchCommonsPhotos(commonsQueries)
    ]);

    const merged = [...wikiRes, ...commonsRes];
    const seen = new Set();
    const unique = [];

    for (const item of merged) {
      // 동일 파일 중복 제거
      const fileKey = (item.src.split("/").pop() || item.title).replace(/^\d+px-/, "").toLowerCase();
      if (seen.has(fileKey)) continue;
      seen.add(fileKey);
      item._score = scorePhoto(item, chassisNorm, teamNorm, yearStr);
      unique.push(item);
    }

    unique.sort((a, b) => b._score - a._score);
    const result = unique.slice(0, 6);
    if (result.length) PHOTO_CACHE.set(cacheKey, result);
    return result;
  }

  // =========================================================================
  // 4. 전체 화면 스타일 주입 (도면 제거 · 위키미디어 실사 갤러리 중심)
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("f1-cv-v3-style")) return;
    const style = document.createElement("style");
    style.id = "f1-cv-v3-style";
    style.textContent = `
      .f1-cv-origin-hidden {
        opacity: 0 !important;
        pointer-events: none !important;
        visibility: hidden !important;
      }
      #f1-cv-page {
        position: fixed;
        inset: 0;
        z-index: 99998;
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
      #f1-cv-page.open { transform: translateX(0); }
      .cvp-header {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: max(12px, env(safe-area-inset-top)) 14px 12px;
        background: rgba(11, 15, 24, 0.96);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      .cvp-back {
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
      .cvp-title-wrap { flex: 1 1 auto; min-width: 0; }
      .cvp-title {
        font-size: 16px;
        font-weight: 800;
        color: #ffffff;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .cvp-sub {
        font-size: 11.5px;
        color: #94a3b8;
        font-weight: 600;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .cvp-bm-btn {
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
      .cvp-scroll {
        flex: 1 1 auto;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 14px 16px max(44px, env(safe-area-inset-bottom));
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .cvp-card {
        background: linear-gradient(165deg, #131a28 0%, #0b1019 100%);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 16px;
        padding: 14px;
      }
      .cvp-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .cvp-era-badge {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #ffffff;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.18);
        padding: 3px 9px;
        border-radius: 999px;
      }
      .cvp-source-tag {
        font-size: 10px;
        font-weight: 700;
        color: #38bdf8;
        background: rgba(56, 189, 248, 0.12);
        border: 1px solid rgba(56, 189, 248, 0.28);
        padding: 3px 8px;
        border-radius: 999px;
      }
      .cvp-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 10;
        background: #080c14;
        border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 14px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .cvp-shimmer {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        color: #94a3b8;
        font-size: 12.5px;
        background: linear-gradient(110deg, #0b101b 8%, #151e30 18%, #0b101b 33%);
        background-size: 200% 100%;
        animation: cvp-shine 1.3s linear infinite;
      }
      @keyframes cvp-shine {
        to { background-position-x: -200%; }
      }
      .cvp-hero-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        cursor: zoom-in;
      }
      .cvp-zoom-hint {
        position: absolute;
        right: 9px;
        bottom: 9px;
        font-size: 10.5px;
        font-weight: 700;
        color: #f8fafc;
        background: rgba(7, 10, 16, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.18);
        padding: 3px 8px;
        border-radius: 999px;
        pointer-events: none;
      }
      .cvp-caption-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 8px;
        font-size: 11px;
        color: #94a3b8;
      }
      .cvp-caption-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1 1 auto;
      }
      .cvp-caption-link {
        color: #38bdf8;
        text-decoration: none;
        font-weight: 700;
        flex: 0 0 auto;
      }
      .cvp-thumbs {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-top: 10px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .cvp-thumbs::-webkit-scrollbar { display: none; }
      .cvp-thumb-btn {
        flex: 0 0 auto;
        width: 72px;
        height: 48px;
        padding: 0;
        border-radius: 9px;
        overflow: hidden;
        border: 2px solid rgba(255, 255, 255, 0.14);
        background: #0d1320;
        cursor: pointer;
        opacity: 0.7;
        transition: all 0.16s ease;
      }
      .cvp-thumb-btn.active {
        opacity: 1;
        border-color: var(--team-accent, #e10600);
        box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25);
      }
      .cvp-thumb-btn img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .cvp-empty {
        padding: 24px 16px;
        text-align: center;
        color: #94a3b8;
        font-size: 12.5px;
        line-height: 1.55;
      }
      .cvp-retry-btn {
        margin-top: 10px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #ffffff;
        font-size: 12px;
        font-weight: 700;
        padding: 6px 12px;
        border-radius: 9px;
        cursor: pointer;
      }
      .cvp-part-chips {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 2px 0 10px;
        scrollbar-width: none;
      }
      .cvp-part-chips::-webkit-scrollbar { display: none; }
      .cvp-part-chip {
        flex: 0 0 auto;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #cbd5e1;
        font-size: 11.5px;
        font-weight: 700;
        padding: 5px 11px;
        border-radius: 999px;
        cursor: pointer;
      }
      .cvp-part-chip.active {
        background: var(--team-accent, #e10600);
        border-color: rgba(255, 255, 255, 0.28);
        color: #ffffff;
      }
      .cvp-part-box {
        background: rgba(255, 255, 255, 0.04);
        border-left: 3px solid var(--team-accent, #e10600);
        border-radius: 0 10px 10px 0;
        padding: 10px 12px;
      }
      .cvp-part-title { font-size: 13.5px; font-weight: 800; color: #ffffff; margin-bottom: 4px; }
      .cvp-part-desc { font-size: 12.8px; line-height: 1.55; color: #e2e8f0; margin: 0; }
      .cvp-sec-title { font-size: 13px; font-weight: 800; color: #f8fafc; margin: 0 0 10px; }
      .cvp-specs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .cvp-spec {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 10px 11px;
      }
      .cvp-spec-k { font-size: 10.5px; color: #94a3b8; margin-bottom: 3px; }
      .cvp-spec-v { font-size: 12.8px; font-weight: 800; color: #f8fafc; line-height: 1.35; }
      .cvp-archive-list { display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; line-height: 1.5; color: #cbd5e1; }
      .cvp-archive-row {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 9px;
        padding: 8px 10px;
      }
      .cvp-lightbox {
        position: fixed;
        inset: 0;
        z-index: 100001;
        background: rgba(3, 5, 10, 0.95);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: max(20px, env(safe-area-inset-top)) 14px max(24px, env(safe-area-inset-bottom));
        gap: 12px;
      }
      .cvp-lightbox img {
        max-width: 100%;
        max-height: 78vh;
        object-fit: contain;
        border-radius: 10px;
      }
      .cvp-lightbox-cap {
        font-size: 12px;
        color: #cbd5e1;
        text-align: center;
        max-width: 92%;
      }
      .cvp-lightbox-close {
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.25);
        color: #ffffff;
        font-size: 13px;
        font-weight: 700;
        padding: 8px 18px;
        border-radius: 999px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 5. 탭 추적 & 차량 시트 판별 (검증된 v2 로직 유지)
  // =========================================================================
  let lastClickedTab = "unknown";

  function classifyTabText(raw) {
    const clean = (raw || "").replace(/[^\w가-힣\s]/g, " ").replace(/\s+/g, " ").trim();
    if (!clean || clean.length > 26) return null;
    if (/(^|\s)(차량|머신|cars?|constructors?)(\s|$)/i.test(clean) && !/트랙|드라이버|gp/i.test(clean)) return "car";
    if (/(^|\s)(트랙|서킷|tracks?|circuits?)(\s|$)/i.test(clean) && !/차량|드라이버|gp/i.test(clean)) return "track";
    if (/(^|\s)(드라이버|drivers?)(\s|$)/i.test(clean) && !/차량|트랙|gp/i.test(clean)) return "driver";
    if (/(^|\s)(gp|gp\s*기록|그랑프리|races?|results?)(\s|$)/i.test(clean) && !/차량|트랙|드라이버/i.test(clean)) return "gp";
    return null;
  }

  function getActiveTabType() {
    const candidates = document.querySelectorAll(
      '[aria-selected="true"], [aria-current="page"], [data-active="true"], button.active, [role="tab"].active, [class*="tab" i][class*="active" i], [class*="menu" i][class*="active" i]'
    );
    for (const el of candidates) {
      if (el.closest("#f1-cv-page") || el.closest("#f1-tg-page")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const kind = classifyTabText(el.innerText);
      if (kind) return kind;
    }
    return lastClickedTab;
  }

  function detectSeasonYear(sheetText) {
    const m1 = (sheetText || "").match(/\b(200[0-9]|201[0-9]|202[0-5])\b/);
    if (m1) return Number(m1[1]);

    const selects = document.querySelectorAll("select");
    for (const sel of selects) {
      const val = (sel.value || "").match(/^(200[0-9]|201[0-9]|202[0-5])$/);
      if (val) return Number(val[1]);
    }
    const headings = document.querySelectorAll("h1, h2, h3, [class*='season' i]");
    for (const h of headings) {
      if (h.closest("#f1-cv-page")) continue;
      const m = (h.innerText || "").match(/\b(200[0-9]|201[0-9]|202[0-5])\b/);
      if (m) return Number(m[1]);
    }
    return 2025;
  }

  function isCarSheet(sheet, rawTitle, bodyText) {
    const title = (rawTitle || "").trim();
    const headChunk = (title + " " + bodyText.slice(0, 260)).trim();
    if (!headChunk) return false;
    if (/^(북마크|bookmark|저장된|필터|검색)/i.test(title)) return false;

    if (sheet.querySelector("table") && sheet.querySelectorAll("tr").length >= 5) return false;
    const posMatches = bodyText.match(/\bP[1-9]\b|\bP1[0-9]\b/g);
    if (posMatches && posMatches.length >= 4) return false;

    const hasCircuitLength = /\d+\.\d+\s*km(?![\s/]*h)/i.test(bodyText) && /(코너|서킷|트랙|랩|circuit|turns?)/i.test(bodyText);
    if (hasCircuitLength) return false;

    const tab = getActiveTabType();
    if (tab === "car") return true;
    if (tab === "track" || tab === "driver" || tab === "gp") return false;

    const isDriverBio =
      /(출생|생년월일|국적|통산\s*우승|통산\s*포디움|드라이버\s*번호|nationality|born)/i.test(bodyText) &&
      !/(섀시|파워유닛|chassis|power\s*unit)/i.test(bodyText);
    if (isDriverBio) return false;

    const hasChassisCode =
      /\b(SF-?\d{2,3}[A-Z]?|RB\d{1,2}[A-Z]?|MCL\d{2}[A-Z]?|MP4[-\/]?\d{2}[A-Z]?|W0?\d[A-Z]?|W1\d[A-Z]?|AMR\d{2}|A52\d|FW\d{2}[A-Z]?|VF-?\d{2}|C\d{2}[A-Z]?|AT0\d|VCARB\s*0?\d|BGP\s*001|F200\d|F1-?\d{2}|F60|F10|F14\s*T|F150|R2\d|R3\d|RS\d{2}|STR\d{1,2}|RP\d{2}|VJM\d{2}|TF10\d|RA10\d|E2\d)\b/i.test(
        headChunk
      );
    const hasCarWords = /(섀시|파워유닛|엔진|컨스트럭터|머신|차량|chassis|power\s*unit|engine|constructor|라인업|v10|v8|하이브리드)/i.test(bodyText);
    const hasTeamTitle =
      /(ferrari|red\s*bull|mclaren|mercedes|aston|williams|alpine|renault|brawn|haas|sauber|alfa|toro|alphatauri|racing\s*bulls|vcarb|lotus|toyota|honda|jordan|jaguar|benetton|minardi|force\s*india|페라리|레드불|맥라렌|메르세데스|애스턴|윌리엄스|알핀|르노|브라운|하스|자우버|알파|토로|레이싱|로터스|토요타|혼다|조던|재규어)/i.test(
        title
      );

    return hasChassisCode || (hasTeamTitle && hasCarWords) || /(섀시|파워유닛|chassis|power\s*unit)/i.test(bodyText);
  }

  function extractChassisCode(title, bodyText) {
    const m = (title + " " + bodyText).match(
      /\b(SF-?\d{2,3}[A-Z]?|RB\d{1,2}[A-Z]?|MCL\d{2}[A-Z]?|MP4[-\/]?\d{2}[A-Z]?|W\d{2}[A-Z]?|AMR\d{2}|A52\d|FW\d{2}[A-Z]?|VF-?\d{2}|C\d{2}[A-Z]?|AT0\d|VCARB\s*0?\d|BGP\s*001|F200\d|F1-2000|F1-?\d{2}|F60|F10|F14\s*T|F150|R2\d|R3\d|RS\d{2}|STR\d{1,2}|RP\d{2}|VJM\d{2}|TF10\d|RA10\d|E2\d|EJ1\d|PS0\d|F1\.0\d)\b/i
    );
    return m ? m[1].toUpperCase() : "";
  }

  function extractOriginLines(sheet, rawTitle) {
    const lines = (sheet.innerText || "")
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length > 1)
      .filter((s) => s !== rawTitle.trim())
      .filter((s) => !/^(닫기|close|×|✕|북마크|저장됨|저장)$/i.test(s));
    return [...new Set(lines)].slice(0, 14);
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
  // 6. 전체 화면 차량 페이지 렌더링 (실사 기본 로드)
  // =========================================================================
  let currentPage = null;
  let originSheetRef = null;
  let originWrapRef = null;
  let closingGuard = false;
  let historyPushed = false;

  function hideOrigin(sheet) {
    originSheetRef = sheet;
    sheet.classList.add("f1-cv-origin-hidden");
    const parent = sheet.parentElement;
    if (
      parent &&
      parent !== document.body &&
      /backdrop|overlay|modal|sheet/i.test((parent.className || "") + " " + (parent.id || ""))
    ) {
      originWrapRef = parent;
      parent.classList.add("f1-cv-origin-hidden");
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
      oSheet.classList.remove("f1-cv-origin-hidden");
      closeOriginSheet(oSheet);
    }
    if (oWrap) oWrap.classList.remove("f1-cv-origin-hidden");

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

  function openLightbox(photo) {
    const lb = document.createElement("div");
    lb.className = "cvp-lightbox";
    lb.innerHTML = `
      <img src="${escHtml(photo.src)}" alt="${escHtml(photo.title)}" />
      <div class="cvp-lightbox-cap">${escHtml(photo.title)} (${escHtml(photo.source)})</div>
      <button type="button" class="cvp-lightbox-close">닫기</button>
    `;
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.closest(".cvp-lightbox-close")) lb.remove();
    });
    document.body.appendChild(lb);
  }

  function openCarFullScreen(sheet, rawTitle, bodyText) {
    injectStyles();
    if (currentPage) currentPage.remove();

    const safeTitle = (rawTitle || bodyText.split("\n").find((l) => l.trim().length > 1) || "F1 Machine").trim();
    const year = detectSeasonYear(safeTitle + " " + bodyText);
    const era = getEra(year);
    const team = getTeamMeta(safeTitle + " " + bodyText.slice(0, 300), year);
    const chassis = extractChassisCode(safeTitle, bodyText);
    const originLines = extractOriginLines(sheet, safeTitle);
    const originBmBtn = findOriginBookmarkBtn(sheet);

    hideOrigin(sheet);
    document.body.style.overflow = "hidden";

    const partChipsHtml = era.parts
      .map((p, i) => `<button type="button" class="cvp-part-chip ${i === 0 ? "active" : ""}" data-idx="${i}">${escHtml(p[0])}</button>`)
      .join("");

    const archiveHtml = originLines.length
      ? `
        <section class="cvp-card">
          <h3 class="cvp-sec-title">시즌 아카이브 차량 기록</h3>
          <div class="cvp-archive-list">
            ${originLines.map((l) => `<div class="cvp-archive-row">${escHtml(l)}</div>`).join("")}
          </div>
        </section>
      `
      : "";

    const page = document.createElement("div");
    page.id = "f1-cv-page";
    page.style.setProperty("--team-accent", team.color);
    page.innerHTML = `
      <header class="cvp-header" style="border-bottom-color: ${team.color}55;">
        <button type="button" class="cvp-back">← 목록</button>
        <div class="cvp-title-wrap">
          <h1 class="cvp-title">${escHtml(safeTitle)}</h1>
          <div class="cvp-sub">${year} 시즌 · ${escHtml(team.name)}${chassis ? ` · ${escHtml(chassis)}` : ""}</div>
        </div>
        ${originBmBtn ? `<button type="button" class="cvp-bm-btn">${escHtml((originBmBtn.innerText || "북마크").trim().slice(0, 6))}</button>` : ""}
      </header>

      <main class="cvp-scroll">
        <section class="cvp-card">
          <div class="cvp-top-bar">
            <span class="cvp-era-badge" style="border-color:${team.color}88; color:#ffffff;">● ${escHtml(era.badge)}</span>
            <span class="cvp-source-tag">WIKIMEDIA PHOTO</span>
          </div>

          <div class="cvp-stage">
            <div class="cvp-shimmer">
              <span>위키미디어 실사 불러오는 중...</span>
            </div>
          </div>

          <div class="cvp-caption-bar" style="display:none;">
            <span class="cvp-caption-text"></span>
            <a class="cvp-caption-link" target="_blank" rel="noopener">원본 보기 ↗</a>
          </div>

          <div class="cvp-thumbs" style="display:none;"></div>
        </section>

        <section class="cvp-card">
          <h3 class="cvp-sec-title">${escHtml(era.label)} 핵심 기술 규격</h3>
          <div class="cvp-specs">
            <div class="cvp-spec"><div class="cvp-spec-k">파워유닛 / 엔진</div><div class="cvp-spec-v">${escHtml(era.specs.engine)}</div></div>
            <div class="cvp-spec"><div class="cvp-spec-k">출력 / 회전수</div><div class="cvp-spec-v">${escHtml(era.specs.power)}</div></div>
            <div class="cvp-spec"><div class="cvp-spec-k">타이어 규격</div><div class="cvp-spec-v">${escHtml(era.specs.tire)}</div></div>
            <div class="cvp-spec"><div class="cvp-spec-k">최저 중량 규정</div><div class="cvp-spec-v">${escHtml(era.specs.weight)}</div></div>
          </div>
        </section>

        <section class="cvp-card">
          <h3 class="cvp-sec-title">세대별 머신 특징 해설</h3>
          <div class="cvp-part-chips">${partChipsHtml}</div>
          <div class="cvp-part-box">
            <div class="cvp-part-title"></div>
            <p class="cvp-part-desc"></p>
          </div>
        </section>

        ${archiveHtml}
      </main>
    `;

    const stageEl = page.querySelector(".cvp-stage");
    const capBar = page.querySelector(".cvp-caption-bar");
    const capText = page.querySelector(".cvp-caption-text");
    const capLink = page.querySelector(".cvp-caption-link");
    const thumbsEl = page.querySelector(".cvp-thumbs");

    let gallery = [];
    let currentPhotoIdx = 0;

    function showPhoto(idx) {
      const p = gallery[idx];
      if (!p) return;
      currentPhotoIdx = idx;
      stageEl.innerHTML = `
        <img class="cvp-hero-img" src="${escHtml(p.src)}" alt="${escHtml(p.title)}" />
        <span class="cvp-zoom-hint">탭하여 확대</span>
      `;
      capBar.style.display = "flex";
      capText.textContent = `${p.title} · ${p.source}`;
      capLink.href = p.url;

      thumbsEl.querySelectorAll(".cvp-thumb-btn").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.idx) === idx);
      });
    }

    async function loadPhotos() {
      stageEl.innerHTML = `<div class="cvp-shimmer"><span>위키미디어 실사 불러오는 중...</span></div>`;
      capBar.style.display = "none";
      thumbsEl.style.display = "none";

      gallery = await fetchCarGallery(chassis, team, year);
      if (!document.body.contains(page)) return;

      if (!gallery.length) {
        const q = encodeURIComponent(`${year} ${team.wiki || safeTitle} ${chassis || ""} F1`);
        stageEl.innerHTML = `
          <div class="cvp-empty">
            해당 머신의 위키미디어 실사를 찾지 못했습니다.<br/>
            네트워크 상태를 확인하거나 아래 버튼으로 다시 시도해 보세요.<br/>
            <button type="button" class="cvp-retry-btn">다시 불러오기</button>
            <div style="margin-top:8px;">
              <a class="cvp-caption-link" href="https://commons.wikimedia.org/w/index.php?search=${q}&title=Special:MediaSearch&type=image" target="_blank" rel="noopener">Wikimedia에서 직접 검색 ↗</a>
            </div>
          </div>
        `;
        return;
      }

      if (gallery.length > 1) {
        thumbsEl.style.display = "flex";
        thumbsEl.innerHTML = gallery
          .map(
            (p, i) =>
              `<button type="button" class="cvp-thumb-btn ${i === 0 ? "active" : ""}" data-idx="${i}" aria-label="사진 ${i + 1}"><img src="${escHtml(p.thumb)}" alt="" loading="lazy" /></button>`
          )
          .join("");
      }

      showPhoto(0);
    }

    // 세대별 해설 선택
    const partTitleEl = page.querySelector(".cvp-part-title");
    const partDescEl = page.querySelector(".cvp-part-desc");
    function selectPart(idx) {
      const p = era.parts[idx];
      if (!p) return;
      partTitleEl.textContent = p[1];
      partDescEl.textContent = p[2];
      page.querySelectorAll(".cvp-part-chip").forEach((el) => el.classList.toggle("active", Number(el.dataset.idx) === idx));
    }

    page.querySelector(".cvp-back").addEventListener("click", () => closeFullScreen(false));

    const bmBtn = page.querySelector(".cvp-bm-btn");
    if (bmBtn && originBmBtn) {
      bmBtn.addEventListener("click", () => {
        originBmBtn.click();
        setTimeout(() => {
          bmBtn.textContent = (originBmBtn.innerText || "북마크").trim().slice(0, 6);
        }, 60);
      });
    }

    page.addEventListener("click", (e) => {
      const thumb = e.target.closest(".cvp-thumb-btn");
      if (thumb) {
        e.stopPropagation();
        showPhoto(Number(thumb.dataset.idx));
        return;
      }
      if (e.target.closest(".cvp-hero-img") && gallery[currentPhotoIdx]) {
        e.stopPropagation();
        openLightbox(gallery[currentPhotoIdx]);
        return;
      }
      if (e.target.closest(".cvp-retry-btn")) {
        e.stopPropagation();
        loadPhotos();
        return;
      }
      const chip = e.target.closest(".cvp-part-chip");
      if (chip) {
        e.stopPropagation();
        selectPart(Number(chip.dataset.idx));
      }
    });

    document.body.appendChild(page);
    currentPage = page;

    try {
      history.pushState({ f1CarPage: safeTitle }, "");
      historyPushed = true;
    } catch (_) {}

    selectPart(0);
    loadPhotos();
    requestAnimationFrame(() => page.classList.add("open"));
  }

  // =========================================================================
  // 7. 기존 차량 시트 열림 감지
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
      if (el.id === "f1-cv-page" || el.closest("#f1-cv-page")) return false;
      if (el.id === "f1-tg-page" || el.closest("#f1-tg-page")) return false;
      if (el.classList.contains("f1-cv-origin-hidden") || el.classList.contains("f1-tg-origin-hidden")) return false;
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
    if (closingGuard || currentPage || document.getElementById("f1-tg-page")) return;
    clearTimeout(t1);
    clearTimeout(t2);
    t1 = setTimeout(checkAndOpen, 90);
    t2 = setTimeout(checkAndOpen, 320);
  }

  function checkAndOpen() {
    if (closingGuard || currentPage || document.getElementById("f1-tg-page")) return;

    const sheet = findVisibleSheet();
    if (!sheet) return;

    const titleEl = sheet.querySelector('h1, h2, h3, [class*="title" i], [class*="heading" i]');
    const rawTitle = titleEl ? titleEl.innerText : "";
    const bodyText = sheet.innerText || "";

    if (!isCarSheet(sheet, rawTitle, bodyText)) return;
    openCarFullScreen(sheet, rawTitle, bodyText);
  }

  const observer = new MutationObserver((mutations) => {
    if (closingGuard || currentPage) return;
    for (const m of mutations) {
      if (m.target && m.target.closest && (m.target.closest("#f1-cv-page") || m.target.closest("#f1-tg-page"))) continue;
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
        const clickable =
          e.target && e.target.closest
            ? e.target.closest("button, [role='tab'], a, [class*='tab' i], [class*='card' i], [class*='menu' i]")
            : null;
        if (clickable && !clickable.closest("#f1-cv-page") && !clickable.closest("#f1-tg-page")) {
          const kind = classifyTabText(clickable.innerText);
          if (kind) lastClickedTab = kind;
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
