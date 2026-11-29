/* F1 Library - Modular Car Side-Profile Visuals & Full-Screen Tech Engine (v2) */
(function () {
  if (window.__F1_CAR_VISUALS_V2__) return;
  window.__F1_CAR_VISUALS_V2__ = true;

  // =========================================================================
  // 1. 시대별 규정(Era) 정의 (2000-2025)
  // =========================================================================
  function getEra(year) {
    const y = Number(year) || 2025;
    if (y >= 2022) {
      return {
        id: "ge",
        badge: "GROUND EFFECT · 18\"",
        label: "그라운드 이펙트 시대 (2022–2025)",
        halo: true,
        wheel18: true,
        grooved: false,
        specs: {
          engine: "1.6L V6 터보 하이브리드",
          power: "약 1,000+ 마력 (15,000 RPM)",
          tire: "18인치 피렐리 슬릭 + 휠 커버",
          weight: "최저 798~800 kg"
        },
        parts: [
          ["FW", "프론트 윙 & 노즈", 368, 125, "노즈와 일체화된 단순 4단 윙 구조. 전방 와류를 줄여 뒤차가 바짝 추격하기 쉽게 설계되었습니다."],
          ["HL", "헤일로 & 콕핏", 224, 80, "티타늄 안전 구조물 '헤일로'가 드라이버 머리를 보호하며, 최대 12톤 하중을 견딥니다."],
          ["SP", "사이드포드 & 벤투리 플로어", 196, 114, "차체 하부 대형 벤투리 터널이 주 다운포스를 생성하며, 다운워시/언더컷 사이드포드로 공기를 후방 유도합니다."],
          ["PU", "1.6L V6 하이브리드 PU", 142, 92, "내연기관(ICE)과 MGU-K/MGU-H 에너지 회수 장치가 결합되어 50% 이상의 세계 최고 열효율을 냅니다."],
          ["RW", "곡면 리어 윙 & DRS", 56, 86, "둥글게 말린 엔드플레이트가 후방 난기류를 위로 띄워 보내며, 직선에서 DRS 플랩이 열려 최고속을 높입니다."]
        ]
      };
    }
    if (y >= 2017) {
      return {
        id: "wide",
        badge: y >= 2018 ? "WIDE HYBRID · HALO" : "WIDE HYBRID · 2017",
        label: "와이드 바디 하이브리드 시대 (2017–2021)",
        halo: y >= 2018,
        wheel18: false,
        grooved: false,
        specs: {
          engine: "1.6L V6 터보 하이브리드",
          power: "약 950~1,000 마력",
          tire: "13인치 광폭 피렐리 슬릭",
          weight: "최저 728~752 kg"
        },
        parts: [
          ["FW", "광폭 멀티 프론트 윙", 366, 126, "차폭 2,000mm에 맞춰 넓어진 프론트 윙과 아웃워시 엔드플레이트가 앞바퀴 난기류를 바깥으로 밀어냅니다."],
          ["HL", y >= 2018 ? "헤일로 & 콕핏" : "오픈 콕핏 & 에어박스", 224, 82, y >= 2018 ? "2018년 의무 도입된 티타늄 헤일로가 장착되어 드라이버 생존성을 획기적으로 높였습니다." : "헤일로 도입 직전 마지막 시즌의 오픈 콕핏과 공격적인 T-윙/샤크핀 공력이 특징입니다."],
          ["SP", "바지보드 & 언더컷 사이드포드", 198, 115, "역대 가장 복잡한 바지보드 공력 파츠들이 차체 측면 기류를 정교하게 제어해 역사상 최강의 코너링 속도를 냈습니다."],
          ["PU", "1.6L V6 하이브리드 PU", 144, 92, "터보차저·MGU-H·MGU-K의 성숙기. 2020년 W11 등 F1 역사상 가장 빠른 랩타임 머신들이 탄생했습니다."],
          ["RW", "로우·와이드 리어 윙", 54, 88, "낮고 넓게 뒤로 누운 리어 윙과 강력한 빔·디퓨저 조합이 엄청난 후방 다운포스를 만들어냅니다."]
        ]
      };
    }
    if (y >= 2014) {
      return {
        id: "hyb1",
        badge: "TURBO HYBRID · 13\"",
        label: "초기 터보 하이브리드 시대 (2014–2016)",
        halo: false,
        wheel18: false,
        grooved: false,
        specs: {
          engine: "1.6L V6 터보 + ERS",
          power: "약 850~920 마력",
          tire: "13인치 피렐리 슬릭",
          weight: "최저 691~702 kg"
        },
        parts: [
          ["FW", "로우 노즈 & 프론트 윙", 364, 125, "충돌 안전 규정으로 노즈 끝 높이가 크게 낮아지며 특유의 슬림·숏 노즈 디자인이 등장했습니다."],
          ["HL", "오픈 콕핏 & 롤후프", 222, 84, "헤일로 이전의 오픈 콕핏 구조로, 드라이버 헬멧 위 에어박스로 터보 흡기가 들어갑니다."],
          ["SP", "고용량 쿨링 사이드포드", 194, 114, "터보 인터쿨러와 ERS 배터리 냉각을 위해 사이드포드 내부 패키징 설계가 핵심 경쟁력이었습니다."],
          ["PU", "신규 V6 터보 + MGU-H/K", 142, 92, "자연흡기 V8에서 다운사이징된 1.6L 터보 하이브리드 원년 규격. 연료 유량 제한(100kg/h)이 도입되었습니다."],
          ["RW", "하이 리어 윙 & DRS", 58, 82, "하단 빔윙이 금지되고 중앙 필러 지지 구조가 정착되었으며, DRS로 추월을 도왔습니다."]
        ]
      };
    }
    if (y >= 2009) {
      return {
        id: "v8",
        badge: "2.4L V8 · KERS",
        label: "V8 하이 노즈 & 에어로 개편 시대 (2009–2013)",
        halo: false,
        wheel18: false,
        grooved: false,
        specs: {
          engine: "2.4L V8 자연흡기 + KERS",
          power: "약 750+80 마력 (18,000 RPM)",
          tire: "13인치 슬릭 (브리지스톤/피렐리)",
          weight: "최저 605~642 kg"
        },
        parts: [
          ["FW", "초광폭 프론트 윙 & 하이 노즈", 364, 124, "높게 치켜 올라간 노즈 아래로 최대한 많은 공기를 플로어와 더블/블로운 디퓨저로 보내는 설계가 유행했습니다."],
          ["HL", "오픈 콕핏 & KERS 제어", 220, 84, "드라이버가 스티어링 휠 버튼으로 랩당 6.6초간 80마력 KERS 부스트를 직접 분사했습니다."],
          ["SP", "코안다 배기 & 클린 사이드포드", 192, 113, "복잡한 날개류가 금지된 대신 배기가스를 디퓨저로 유도하는 블로운/코안다 배기 기술이 핵심이었습니다."],
          ["PU", "2.4L V8 18,000 RPM", 142, 92, "짜릿한 고음의 자연흡기 8기통 엔진과 운동에너지 회수장치(KERS)가 결합된 경량 머신입니다."],
          ["RW", "높고 좁은 리어 윙", 60, 74, "2009년 규정 개편으로 높고 좁아진 특유의 리어 윙 비율. 2011년부터 가변 리어 윙(DRS)이 첫 도입되었습니다."]
        ]
      };
    }
    return {
      id: "v10",
      badge: y <= 2005 ? "3.0L V10 · GROOVED" : "2.4L V8 · GROOVED",
      label: y <= 2005 ? "3.0L V10 전성기 (2000–2005)" : "V8 그루브 타이어 시대 (2006–2008)",
      halo: false,
      wheel18: false,
      grooved: true,
      specs: {
        engine: y <= 2005 ? "3.0L V10 자연흡기" : "2.4L V8 자연흡기",
        power: y <= 2005 ? "약 850~950 마력 (19,000 RPM)" : "약 760~800 마력 (19,000 RPM)",
        tire: "13인치 4줄 그루브 타이어",
        weight: "최저 600~605 kg (재급유 시대)"
      },
      parts: [
        ["FW", "컴팩트 하이 노즈 & 3D 윙", 358, 124, "가볍고 날렵한 숏 노즈와 굴곡진 프론트 윙이 특징. 가벼운 차체 덕분에 민첩한 턴인 반응을 보였습니다."],
        ["HL", "초경량 오픈 콕핏", 218, 84, "연료 탱크가 작아(레이스 중 재급유 허용) 휠베이스가 현대 F1보다 50cm 이상 짧고 날렵했습니다."],
        ["SP", "윙렛 & 굴뚝형 쿨링 사이드포드", 192, 112, "사이드포드 위 침니(굴뚝)와 플립업 윙렛 등 자유로운 에어로 파츠 개발 경쟁이 절정이었습니다."],
        ["PU", y <= 2005 ? "전설의 3.0L V10 (19,000 RPM)" : "초고회전 2.4L V8 (19,000 RPM)", 142, 92, y <= 2005 ? "F1 역사상 가장 강렬한 고주파 배기음을 뿜어내며 19,000 RPM까지 회전하던 10기통 괴물 엔진입니다." : "V10 이후 도입된 초경량 8기통 고회전 엔진으로, 19,000 RPM의 날카로운 사운드를 냈습니다."],
        ["RW", "클래식 와이드 리어 윙", 60, 80, "넓고 묵직한 클래식 리어 윙과 멀티 덱 디퓨저가 그루브 타이어의 부족한 기계적 그립을 보완했습니다."]
      ]
    };
  }

  // =========================================================================
  // 2. 팀·연도별 리버리 컬러 팔레트 (2000-2025)
  // =========================================================================
  function getLivery(text, year) {
    const t = (text || "").toLowerCase();
    const y = Number(year) || 2025;

    if (/ferrari|페라리|sf-?\d|f20\d\d|f1-\d\d|f14|f150|f60|f10/.test(t)) {
      if (y <= 2008) return { team: "FERRARI", main: "#dc0000", sec: "#f8fafc", acc: "#facc15", wing: "#f8fafc", dark: "#111318", code: "SCUDERIA" };
      if (y >= 2024) return { team: "FERRARI", main: "#e10600", sec: "#111318", acc: "#facc15", wing: "#111318", dark: "#0f1116", code: "SCUDERIA" };
      return { team: "FERRARI", main: "#d90429", sec: "#14161c", acc: "#ffffff", wing: "#14161c", dark: "#101217", code: "SCUDERIA" };
    }
    if (/red\s*bull|레드불|rb\d|rb2\d|rb1\d/.test(t) && !/racing\s*bulls|vcarb|레이싱\s*불스/.test(t)) {
      return { team: "RED BULL", main: "#131e3d", sec: "#0b1126", acc: "#e10600", acc2: "#facc15", wing: "#131e3d", dark: "#0a0e1a", code: "ORACLE RB" };
    }
    if (/mclaren|맥라렌|mcl\d|mp4/.test(t)) {
      if (y <= 2005) return { team: "McLAREN", main: "#cbd5e1", sec: "#111318", acc: "#ef4444", wing: "#111318", dark: "#0e1015", code: "McLAREN" };
      if (y <= 2014) return { team: "McLAREN", main: "#d4dce6", sec: "#e10600", acc: "#111318", wing: "#e10600", dark: "#111318", code: "McLAREN" };
      if (y <= 2016) return { team: "McLAREN", main: "#272b33", sec: "#111318", acc: "#ef4444", wing: "#181b22", dark: "#0d0f14", code: "McLAREN" };
      return { team: "McLAREN", main: "#ff8000", sec: "#14171f", acc: "#38bdf8", wing: "#14171f", dark: "#0d0f14", code: "PAPAYA" };
    }
    if (/mercedes|메르세데스|mgp|w0\d|w1\d/.test(t)) {
      if ((y >= 2020 && y <= 2021) || y >= 2023) {
        return { team: "MERCEDES", main: "#181c24", sec: "#b8c4d0", acc: "#00d2be", wing: "#14171f", dark: "#0b0d12", code: "AMG PETRONAS" };
      }
      return { team: "MERCEDES", main: "#cbd5e1", sec: "#1e2430", acc: "#00d2be", wing: "#1e2430", dark: "#11141c", code: "SILVER ARROW" };
    }
    if (/aston|애스턴|amr\d/.test(t)) {
      return { team: "ASTON MARTIN", main: "#006f62", sec: "#004b42", acc: "#cedc00", wing: "#0b1a18", dark: "#091312", code: "ARAMCO" };
    }
    if (/williams|윌리엄스|fw\d\d/.test(t)) {
      if (y <= 2005) return { team: "WILLIAMS", main: "#f1f5f9", sec: "#0033a0", acc: "#38bdf8", wing: "#0033a0", dark: "#0d1322", code: "BMW WILLIAMS" };
      if (y >= 2014 && y <= 2018) return { team: "WILLIAMS", main: "#f8fafc", sec: "#002b7f", acc: "#e10600", wing: "#f8fafc", dark: "#111520", code: "MARTINI" };
      return { team: "WILLIAMS", main: "#005aff", sec: "#041e42", acc: "#00a3e0", wing: "#041e42", dark: "#071022", code: "WILLIAMS" };
    }
    if (/alpine|알핀|a52\d/.test(t)) {
      return { team: "ALPINE", main: "#0090ff", sec: "#141821", acc: "#ff66b2", wing: "#141821", dark: "#0c0f16", code: "BWT ALPINE" };
    }
    if (/renault|르노|r2\d|r3\d|rs\d/.test(t)) {
      if (y <= 2006) return { team: "RENAULT", main: "#38bdf8", sec: "#facc15", acc: "#1d4ed8", wing: "#facc15", dark: "#0d1624", code: "RENAULT F1" };
      return { team: "RENAULT", main: "#ffd700", sec: "#15181e", acc: "#ffffff", wing: "#15181e", dark: "#0c0e12", code: "RENAULT" };
    }
    if (/brawn|브라운|bgp/.test(t)) {
      return { team: "BRAWN GP", main: "#f8fafc", sec: "#111318", acc: "#d9f900", wing: "#f8fafc", dark: "#111318", code: "BGP 001" };
    }
    if (/racing\s*bulls|레이싱\s*불스|vcarb|비자\s*캐시앱/.test(t)) {
      if (y >= 2025) return { team: "RACING BULLS", main: "#f8fafc", sec: "#1d4ed8", acc: "#e10600", wing: "#1d4ed8", dark: "#0f1526", code: "VCARB" };
      return { team: "VCARB", main: "#1d4ed8", sec: "#f8fafc", acc: "#e10600", wing: "#1e3a8a", dark: "#0d152a", code: "VCARB" };
    }
    if (/alphatauri|알파타우리|at0\d/.test(t)) {
      return { team: "ALPHATAURI", main: "#1b263b", sec: "#f8fafc", acc: "#e10600", wing: "#1b263b", dark: "#0e1522", code: "ALPHATAURI" };
    }
    if (/toro\s*rosso|토로\s*로소|str\d/.test(t)) {
      return { team: "TORO ROSSO", main: "#0032ff", sec: "#c0c8d4", acc: "#e10600", wing: "#111a3a", dark: "#0a1026", code: "TORO ROSSO" };
    }
    if (/haas|하스|vf-\d/.test(t)) {
      return { team: "HAAS", main: "#f1f5f9", sec: "#15181f", acc: "#e10600", wing: "#15181f", dark: "#0c0e12", code: "MONEYGRAM" };
    }
    if (/kick|stake|킥\s*자우버|c44|c45/.test(t)) {
      return { team: "KICK SAUBER", main: "#14181c", sec: "#0b0e11", acc: "#52e252", wing: "#14181c", dark: "#090c0e", code: "STAKE KICK" };
    }
    if (/alfa\s*romeo|알파\s*로메오|c38|c39|c41|c42|c43/.test(t)) {
      return { team: "ALFA ROMEO", main: "#900000", sec: "#f8fafc", acc: "#e10600", wing: "#16181e", dark: "#101217", code: "ALFA ROMEO" };
    }
    if (/bmw\s*sauber|bmw\s*자우버|f1\.0/.test(t)) {
      return { team: "BMW SAUBER", main: "#f8fafc", sec: "#003c8f", acc: "#e10600", wing: "#003c8f", dark: "#101624", code: "BMW SAUBER" };
    }
    if (/sauber|자우버|c1\d|c2\d|c3\d/.test(t)) {
      return { team: "SAUBER", main: "#0055a5", sec: "#f8fafc", acc: "#00d2be", wing: "#003b73", dark: "#0a1324", code: "SAUBER" };
    }
    if (/racing\s*point|레이싱\s*포인트|rp\d/.test(t)) {
      return { team: "RACING POINT", main: "#f596c8", sec: "#ffffff", acc: "#005aff", wing: "#f596c8", dark: "#18131a", code: "BWT RP" };
    }
    if (/force\s*india|포스\s*인디아|vjm/.test(t)) {
      if (y >= 2017) return { team: "FORCE INDIA", main: "#f596c8", sec: "#1e222b", acc: "#ffffff", wing: "#f596c8", dark: "#14161c", code: "FORCE INDIA" };
      return { team: "FORCE INDIA", main: "#f1f5f9", sec: "#ff7a00", acc: "#16a34a", wing: "#1e222b", dark: "#111318", code: "FORCE INDIA" };
    }
    if (/lotus|로터스|e2\d|t12\d/.test(t)) {
      if (y <= 2011) return { team: "LOTUS", main: "#00643b", sec: "#facc15", acc: "#ffffff", wing: "#004d2d", dark: "#081710", code: "TEAM LOTUS" };
      return { team: "LOTUS", main: "#15171c", sec: "#0e1014", acc: "#d4af37", wing: "#15171c", dark: "#0a0b0e", code: "LOTUS F1" };
    }
    if (/toyota|토요타|도요타|tf10/.test(t)) {
      return { team: "TOYOTA", main: "#f8fafc", sec: "#e10600", acc: "#111318", wing: "#e10600", dark: "#12141a", code: "TOYOTA" };
    }
    if (/bar|honda|혼다|ra10/.test(t)) {
      return { team: "BAR HONDA", main: "#f8fafc", sec: "#e10600", acc: "#111318", wing: "#14171f", dark: "#111318", code: "HONDA" };
    }
    if (/jordan|조던|ej1/.test(t)) {
      return { team: "JORDAN", main: "#facc15", sec: "#111318", acc: "#ef4444", wing: "#111318", dark: "#0e1014", code: "JORDAN" };
    }
    if (/jaguar|재규어|r[1-5]\b/.test(t)) {
      return { team: "JAGUAR", main: "#006b3f", sec: "#f8fafc", acc: "#e10600", wing: "#005230", dark: "#08140f", code: "JAGUAR" };
    }
    if (/benetton|베네통|b20/.test(t)) {
      return { team: "BENETTON", main: "#38bdf8", sec: "#f8fafc", acc: "#1d4ed8", wing: "#38bdf8", dark: "#0c1624", code: "BENETTON" };
    }
    if (/minardi|미나르디|ps0/.test(t)) {
      return { team: "MINARDI", main: "#181a20", sec: "#f8fafc", acc: "#facc15", wing: "#181a20", dark: "#0b0d11", code: "MINARDI" };
    }
    if (/manor|marussia|마러시아|매너/.test(t)) {
      return { team: "MARUSSIA", main: "#dc2626", sec: "#14171f", acc: "#38bdf8", wing: "#14171f", dark: "#0c0e14", code: "MANOR" };
    }
    if (/caterham|케이터햄/.test(t)) {
      return { team: "CATERHAM", main: "#006a4e", sec: "#facc15", acc: "#ffffff", wing: "#004d38", dark: "#081510", code: "CATERHAM" };
    }

    return { team: "FORMULA 1", main: "#e10600", sec: "#1b2232", acc: "#f8fafc", wing: "#161b26", dark: "#0d111a", code: "F1 SPEC" };
  }

  // =========================================================================
  // 3. 정밀 측면 블루프린트 SVG 생성기 (시대별 차체 + 리버리 + 5개 핀)
  // =========================================================================
  const TIRES = [
    { id: "soft", name: "소프트", color: "#ef4444" },
    { id: "medium", name: "미디엄", color: "#eab308" },
    { id: "hard", name: "하드", color: "#f8fafc" },
    { id: "inter", name: "인터", color: "#22c55e" },
    { id: "wet", name: "웨트", color: "#3b82f6" }
  ];

  function buildCarSvg(era, liv, chassisLabel, tireColor) {
    const isShort = era.id === "v10" || era.id === "v8";
    const rcx = isShort ? 106 : 96;
    const fcx = isShort ? 306 : 316;
    const wcy = 114;
    const tireR = 24;
    const rimR = era.wheel18 ? 15.2 : 11.2;

    let rearWing = "";
    if (era.id === "ge") {
      rearWing = `
        <path d="M 44,74 Q 56,71 72,74 L 68,110 Q 54,112 46,104 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 46,78 Q 58,76 70,79" fill="none" stroke="${liv.acc}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 48,88 L 69,90" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1.5"/>
        <path d="M 70,84 L 84,96" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (era.id === "wide") {
      rearWing = `
        <path d="M 38,76 L 74,78 L 66,116 L 44,114 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 41,81 L 72,83" fill="none" stroke="${liv.acc}" stroke-width="2.6"/>
        <path d="M 72,88 L 86,98" fill="none" stroke="#94a3b8" stroke-width="2"/>
      `;
    } else if (era.id === "v8" || era.id === "hyb1") {
      rearWing = `
        <path d="M 48,60 L 74,62 L 70,114 L 50,114 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 50,66 L 72,68" fill="none" stroke="${liv.acc}" stroke-width="2.8"/>
        <path d="M 72,82 L 88,96" fill="none" stroke="#94a3b8" stroke-width="2"/>
      `;
    } else {
      rearWing = `
        <path d="M 44,66 L 78,68 L 74,116 L 48,116 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 46,72 L 76,74" fill="none" stroke="${liv.acc}" stroke-width="2.8"/>
        <path d="M 47,85 L 75,86" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1.6"/>
      `;
    }

    let noseAndFront = "";
    if (era.id === "ge") {
      noseAndFront = `
        <path d="M 244,92 C 282,95 330,108 380,124 L 378,131 L 244,126 Z" fill="url(#cv-body-grad)" />
        <path d="M 250,102 C 296,108 336,116 376,126" fill="none" stroke="${liv.acc}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 342,126 L 386,120 Q 394,120 392,132 L 344,135 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 348,130 L 390,126" fill="none" stroke="${liv.acc}" stroke-width="2.2"/>
      `;
    } else if (era.id === "wide" || era.id === "hyb1") {
      noseAndFront = `
        <path d="M 244,91 C 284,96 328,108 370,120 L 368,127 L 244,125 Z" fill="url(#cv-body-grad)" />
        <path d="M 252,102 L 366,122" fill="none" stroke="${liv.acc}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 344,124 L 388,122 L 388,135 L 344,135 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 346,129 L 386,128" fill="none" stroke="${liv.acc}" stroke-width="2.2"/>
      `;
    } else {
      noseAndFront = `
        <path d="M 242,91 L 362,108 L 360,116 L 242,124 Z" fill="url(#cv-body-grad)" />
        <path d="M 250,100 L 358,112" fill="none" stroke="${liv.acc}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 348,115 L 354,127 L 362,127 L 356,115 Z" fill="${liv.sec}"/>
        <path d="M 336,125 L 384,124 L 384,135 L 336,135 Z" fill="${liv.wing}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M 338,130 L 382,129" fill="none" stroke="${liv.acc}" stroke-width="2.2"/>
      `;
    }

    const haloSvg = era.halo
      ? `
        <path d="M 203,86 C 213,75 232,75 247,93" fill="none" stroke="#1e293b" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M 203,86 C 213,75 232,75 247,93" fill="none" stroke="${liv.sec === "#f8fafc" ? "#94a3b8" : "#cbd5e1"}" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
      `
      : "";

    const sharkFinSvg =
      era.id === "ge" || era.id === "wide"
        ? `<path d="M 188,69 L 110,80 L 104,96 L 192,88 Z" fill="${liv.sec}" opacity="0.92"/>`
        : "";

    function renderWheel(cx) {
      const spokes = era.wheel18
        ? `
          <circle cx="${cx}" cy="${wcy}" r="${rimR}" fill="#171b24" stroke="#334155" stroke-width="1.4"/>
          <circle cx="${cx}" cy="${wcy}" r="${rimR - 3.5}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" stroke-dasharray="4 3"/>
          <circle cx="${cx}" cy="${wcy}" r="4.2" fill="${liv.acc}" stroke="#0f172a" stroke-width="1.2"/>
        `
        : `
          <circle cx="${cx}" cy="${wcy}" r="${rimR}" fill="#0f141e" stroke="#64748b" stroke-width="1.6"/>
          <line x1="${cx - rimR + 2}" y1="${wcy}" x2="${cx + rimR - 2}" y2="${wcy}" stroke="#94a3b8" stroke-width="1.4"/>
          <line x1="${cx}" y1="${wcy - rimR + 2}" x2="${cx}" y2="${wcy + rimR - 2}" stroke="#94a3b8" stroke-width="1.4"/>
          <line x1="${cx - 7.2}" y1="${wcy - 7.2}" x2="${cx + 7.2}" y2="${wcy + 7.2}" stroke="#94a3b8" stroke-width="1.2"/>
          <line x1="${cx - 7.2}" y1="${wcy + 7.2}" x2="${cx + 7.2}" y2="${wcy - 7.2}" stroke="#94a3b8" stroke-width="1.2"/>
          <circle cx="${cx}" cy="${wcy}" r="3.5" fill="${liv.acc}" stroke="#0f172a" stroke-width="1"/>
        `;

      const sidewallRing = era.grooved
        ? `<circle class="cv-tire-ring" cx="${cx}" cy="${wcy}" r="${tireR - 4.2}" fill="none" stroke="#e2e8f0" stroke-width="1.6" stroke-dasharray="10 6" opacity="0.75"/>`
        : `<circle class="cv-tire-ring" cx="${cx}" cy="${wcy}" r="${tireR - 3.8}" fill="none" stroke="${tireColor}" stroke-width="2.4" stroke-dasharray="28 8"/>`;

      return `
        <g>
          <circle cx="${cx}" cy="${wcy}" r="${tireR}" fill="#11151d" stroke="#262e3d" stroke-width="1.2"/>
          <circle cx="${cx}" cy="${wcy}" r="${tireR - 1.5}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
          ${sidewallRing}
          ${spokes}
        </g>
      `;
    }

    const pinsSvg = era.parts
      .map((p, idx) => {
        const [code, , x, y] = p;
        return `
          <g class="cv-pin ${idx === 0 ? "active" : ""}" data-idx="${idx}">
            <circle cx="${x}" cy="${y}" r="16" fill="transparent"/>
            <circle class="cv-pin-ring" cx="${x}" cy="${y}" r="11.5" fill="none" stroke="#e10600" stroke-width="2"/>
            <circle class="cv-pin-dot" cx="${x}" cy="${y}" r="7.8" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.4"/>
            <text x="${x}" y="${y + 2.6}" text-anchor="middle" fill="#ffffff" font-size="6.4" font-weight="800" style="pointer-events:none;">${code}</text>
          </g>
        `;
      })
      .join("");

    const shortCode = (chassisLabel || liv.code || "F1").toUpperCase().slice(0, 12);
    const noseTipAccent = liv.acc2
      ? `<circle cx="372" cy="123" r="4.5" fill="${liv.acc2}" opacity="0.9"/>`
      : "";
    const lightBody = ["#f8fafc", "#f1f5f9", "#cbd5e1", "#ffd700", "#facc15"].includes(liv.main);

    return `
      <svg class="cv-svg" viewBox="0 0 420 172" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cv-body-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${liv.main}" />
            <stop offset="82%" stop-color="${liv.main}" />
            <stop offset="100%" stop-color="${liv.dark}" />
          </linearGradient>
          <linearGradient id="cv-sidepod-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${liv.sec}" />
            <stop offset="50%" stop-color="${liv.main}" />
            <stop offset="100%" stop-color="${liv.main}" />
          </linearGradient>
          <radialGradient id="cv-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(0,0,0,0.75)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        <ellipse cx="215" cy="141" rx="176" ry="8" fill="url(#cv-shadow)" />
        <line x1="22" y1="138.5" x2="398" y2="138.5" stroke="rgba(148,163,184,0.22)" stroke-width="1" stroke-dasharray="3 4"/>

        <g opacity="0.55" style="pointer-events:none;">
          <line x1="${rcx}" y1="149" x2="${fcx}" y2="149" stroke="#64748b" stroke-width="1"/>
          <line x1="${rcx}" y1="145" x2="${rcx}" y2="153" stroke="#64748b" stroke-width="1"/>
          <line x1="${fcx}" y1="145" x2="${fcx}" y2="153" stroke="#64748b" stroke-width="1"/>
          <text x="${(rcx + fcx) / 2}" y="160" text-anchor="middle" fill="#94a3b8" font-size="7.2" font-weight="700" letter-spacing="1.2">WHEELBASE · SIDE PROFILE</text>
          <text x="36" y="160" fill="#64748b" font-size="6.8" font-weight="700">REAR</text>
          <text x="386" y="160" text-anchor="end" fill="#64748b" font-size="6.8" font-weight="700">FRONT →</text>
        </g>

        <path d="M 60,122 L 88,131 L 298,131 L 292,124 L 84,122 Z" fill="#0d1118" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>

        <line x1="${rcx}" y1="${wcy - 8}" x2="124" y2="106" stroke="#475569" stroke-width="2.2"/>
        <line x1="${rcx}" y1="${wcy + 6}" x2="126" y2="124" stroke="#475569" stroke-width="2.2"/>
        <line x1="${fcx}" y1="${wcy - 8}" x2="282" y2="104" stroke="#475569" stroke-width="2.2"/>
        <line x1="${fcx}" y1="${wcy + 6}" x2="284" y2="122" stroke="#475569" stroke-width="2.2"/>

        ${rearWing}
        ${sharkFinSvg}

        <rect x="191" y="61" width="12" height="3.2" rx="1.2" fill="#e10600"/>
        <rect x="195.5" y="64" width="3" height="5" fill="#cbd5e1"/>

        <path d="M 88,108 L 116,95 C 146,80 174,69 194,68 L 204,68 L 208,88 L 246,92 L 246,126 L 94,126 Z" fill="url(#cv-body-grad)" stroke="rgba(255,255,255,0.12)" stroke-width="0.9"/>
        <ellipse cx="204" cy="74" rx="3.4" ry="5.5" fill="#070a10" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>

        <g>
          <circle cx="217" cy="86" r="8" fill="${liv.acc}" stroke="#0f172a" stroke-width="1.2"/>
          <path d="M 218,83 L 225,84 L 224,88 L 217,87 Z" fill="#0b101a"/>
          <path d="M 212,81 Q 218,78 223,81" fill="none" stroke="#ffffff" stroke-width="1.1" opacity="0.7"/>
        </g>

        <path d="M 205,89 L 244,92" fill="none" stroke="#0b0f17" stroke-width="3.2"/>
        ${haloSvg}
        ${noseAndFront}
        ${noseTipAccent}

        <path d="M 118,125 C 138,106 176,97 236,98 L 246,102 L 242,126 Z" fill="url(#cv-sidepod-grad)" stroke="rgba(255,255,255,0.18)" stroke-width="0.9"/>
        <path d="M 122,123 C 154,113 194,108 238,108" fill="none" stroke="${liv.acc}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 238,100 L 246,103 L 244,119 L 236,117 Z" fill="#070a10" stroke="rgba(255,255,255,0.2)" stroke-width="0.7"/>

        <text x="166" y="90" text-anchor="middle" fill="${lightBody ? "#0f172a" : "#ffffff"}" font-size="8.2" font-weight="900" letter-spacing="0.8" opacity="0.88" style="pointer-events:none;">${shortCode}</text>

        ${renderWheel(rcx)}
        ${renderWheel(fcx)}
        ${pinsSvg}
      </svg>
    `;
  }

  // =========================================================================
  // 4. 위키피디아 실제 차량 사진 로더
  // =========================================================================
  async function fetchRealCarPhoto(chassisName, teamName, year) {
    const cleanChassis = (chassisName || "").replace(/\(.*?\)/g, "").trim();
    const queries = [];
    if (cleanChassis && /[a-z0-9]/i.test(cleanChassis)) {
      queries.push(`${cleanChassis} Formula One car`);
      queries.push(`${teamName} ${cleanChassis}`);
    }
    if (teamName) {
      queries.push(`${teamName} ${year} Formula One car`);
    }

    for (const q of queries) {
      try {
        const url =
          "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&gsrsearch=" +
          encodeURIComponent(q) +
          "&prop=pageimages|info&inprop=url&pithumbsize=900";
        const res = await fetch(url);
        if (!res.ok) continue;
        const json = await res.json();
        const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];
        pages.sort((a, b) => (a.index || 99) - (b.index || 99));

        const hit = pages.find(
          (p) =>
            p.thumbnail &&
            p.thumbnail.source &&
            !/flag|logo|coat_of_arms|icon|map|circuit/i.test(p.thumbnail.source)
        );
        if (hit) {
          return {
            src: hit.thumbnail.source,
            title: hit.title,
            url: hit.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(hit.title)}`
          };
        }
      } catch (_) {}
    }
    return null;
  }

  // =========================================================================
  // 5. 전체 화면 스타일 주입
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("f1-cv-style")) return;
    const style = document.createElement("style");
    style.id = "f1-cv-style";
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
        padding: 14px 16px max(42px, env(safe-area-inset-bottom));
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
        color: #ff4d47;
        background: rgba(225, 6, 0, 0.14);
        border: 1px solid rgba(225, 6, 0, 0.35);
        padding: 3px 8px;
        border-radius: 999px;
      }
      .cvp-mode-tabs {
        display: inline-flex;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 9px;
        padding: 2px;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .cvp-mode-btn {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 11px;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 7px;
        cursor: pointer;
      }
      .cvp-mode-btn.active { background: #e10600; color: #ffffff; }
      .cvp-stage {
        position: relative;
        background-color: #070a11;
        background-image:
          linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
        background-size: 20px 20px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 14px;
        overflow: hidden;
        padding: 8px 4px 6px;
        min-height: 170px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .cv-svg {
        width: 100%;
        height: auto;
        display: block;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .cv-pin { cursor: pointer; }
      .cv-pin-ring { opacity: 0; transition: opacity 0.18s ease; }
      .cv-pin.active .cv-pin-ring { opacity: 0.95; }
      .cv-pin-dot { transition: fill 0.18s ease; }
      .cv-pin.active .cv-pin-dot { fill: #e10600; stroke: #ffffff; stroke-width: 1.8; }
      .cvp-photo-box {
        width: 100%;
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 6px;
      }
      .cvp-photo-img {
        width: 100%;
        max-height: 230px;
        object-fit: cover;
        border-radius: 10px;
        background: #0d121c;
      }
      .cvp-photo-meta { font-size: 11px; color: #94a3b8; text-align: center; }
      .cvp-photo-meta a { color: #38bdf8; text-decoration: none; }
      .cvp-tires {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 10px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .cvp-tires::-webkit-scrollbar { display: none; }
      .cvp-tire-label { font-size: 10.5px; color: #94a3b8; font-weight: 700; flex: 0 0 auto; margin-right: 2px; }
      .cvp-tire-btn {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #cbd5e1;
        font-size: 11px;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 999px;
        cursor: pointer;
      }
      .cvp-tire-btn.active { border-color: #ffffff; background: rgba(255, 255, 255, 0.15); color: #ffffff; }
      .cvp-tire-dot { width: 8px; height: 8px; border-radius: 50%; }
      .cvp-part-chips {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 10px 0 9px;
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
      .cvp-part-chip.active { background: #e10600; border-color: #ff4d47; color: #ffffff; }
      .cvp-part-box {
        background: rgba(225, 6, 0, 0.09);
        border: 1px solid rgba(225, 6, 0, 0.3);
        border-radius: 12px;
        padding: 11px 12px;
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
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 6. 강화된 탭 추적 & 차량 시트 판별 엔진 (v2)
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

    // GP 순위표(P1~P20) 제외
    if (sheet.querySelector("table") && sheet.querySelectorAll("tr").length >= 5) return false;
    const posMatches = bodyText.match(/\bP[1-9]\b|\bP1[0-9]\b/g);
    if (posMatches && posMatches.length >= 4) return false;

    // 실제 트랙 시트 제외 (km/h는 제외하지 않도록 보정!)
    const hasCircuitLength = /\d+\.\d+\s*km(?![\s/]*h)/i.test(bodyText) && /(코너|서킷|트랙|랩|circuit|turns?)/i.test(bodyText);
    if (hasCircuitLength) return false;

    const tab = getActiveTabType();
    if (tab === "car") return true;
    if (tab === "track" || tab === "driver" || tab === "gp") return false;

    // 탭을 알 수 없는 경우(북마크 등에서 직접 열었을 때) 정밀 판별
    const isDriverBio = /(출생|생년월일|국적|통산\s*우승|통산\s*포디움|드라이버\s*번호|nationality|born)/i.test(bodyText) && !/(섀시|파워유닛|chassis|power\s*unit)/i.test(bodyText);
    if (isDriverBio) return false;

    const hasChassisCode = /\b(SF-?\d{2,3}[A-Z]?|RB\d{1,2}[A-Z]?|MCL\d{2}[A-Z]?|MP4[-\/]?\d{2}[A-Z]?|W0?\d[A-Z]?|W1\d[A-Z]?|AMR\d{2}|A52\d|FW\d{2}[A-Z]?|VF-?\d{2}|C\d{2}[A-Z]?|AT0\d|VCARB\s*0?\d|BGP\s*001|F200\d|F1-?\d{2}|F60|F10|F14\s*T|F150|R2\d|R3\d|RS\d{2}|STR\d{1,2}|RP\d{2}|VJM\d{2}|TF10\d|RA10\d|E2\d)\b/i.test(headChunk);
    const hasCarWords = /(섀시|파워유닛|엔진|컨스트럭터|머신|차량|chassis|power\s*unit|engine|constructor|라인업|v10|v8|하이브리드)/i.test(bodyText);
    const hasTeamTitle = /(ferrari|red\s*bull|mclaren|mercedes|aston|williams|alpine|renault|brawn|haas|sauber|alfa|toro|alphatauri|racing\s*bulls|vcarb|lotus|toyota|honda|jordan|jaguar|benetton|minardi|force\s*india|페라리|레드불|맥라렌|메르세데스|애스턴|윌리엄스|알핀|르노|브라운|하스|자우버|알파|토로|레이싱|로터스|토요타|혼다|조던|재규어)/i.test(title);

    return hasChassisCode || (hasTeamTitle && hasCarWords) || /(섀시|파워유닛|chassis|power\s*unit)/i.test(bodyText);
  }

  function extractChassisCode(title, bodyText) {
    const m = (title + " " + bodyText).match(
      /\b(SF-?\d{2,3}[A-Z]?|RB\d{1,2}[A-Z]?|MCL\d{2}[A-Z]?|MP4[-\/]?\d{2}[A-Z]?|W\d{2}[A-Z]?|AMR\d{2}|A52\d|FW\d{2}[A-Z]?|VF-?\d{2}|C\d{2}[A-Z]?|AT0\d|VCARB\s*0?\d|BGP\s*001|F200\d|F1-2000|F1-?\d{2}|F60|F10|F14\s*T|F150|R2\d|R3\d|RS\d{2}|STR\d{1,2}|RP\d{2}|VJM\d{2}|TF10\d|RA10\d|E2\d|EJ1\d|PS0\d)\b/i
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
  // 7. 전체 화면 차량 페이지 렌더링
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

  function openCarFullScreen(sheet, rawTitle, bodyText) {
    injectStyles();
    if (currentPage) currentPage.remove();

    const safeTitle = (rawTitle || bodyText.split("\n").find((l) => l.trim().length > 1) || "F1 Machine").trim();
    const year = detectSeasonYear(safeTitle + " " + bodyText);
    const era = getEra(year);
    const liv = getLivery(safeTitle + " " + bodyText.slice(0, 300), year);
    const chassis = extractChassisCode(safeTitle, bodyText);
    const originLines = extractOriginLines(sheet, safeTitle);
    const originBmBtn = findOriginBookmarkBtn(sheet);

    hideOrigin(sheet);
    document.body.style.overflow = "hidden";

    const partChipsHtml = era.parts
      .map((p, i) => `<button type="button" class="cvp-part-chip ${i === 0 ? "active" : ""}" data-idx="${i}">${p[0]} · ${p[1].split(" ")[0]}</button>`)
      .join("");

    const tireChipsHtml = era.grooved
      ? `<span class="cvp-tire-label">타이어 규격: 4줄 그루브 타이어 (${year})</span>`
      : `<span class="cvp-tire-label">컴파운드</span>` +
        TIRES.map(
          (t, i) =>
            `<button type="button" class="cvp-tire-btn ${i === 0 ? "active" : ""}" data-color="${t.color}"><span class="cvp-tire-dot" style="background:${t.color};"></span>${t.name}</button>`
        ).join("");

    const archiveHtml = originLines.length
      ? `
        <section class="cvp-card">
          <h3 class="cvp-sec-title">시즌 아카이브 차량 기록</h3>
          <div class="cvp-archive-list">
            ${originLines.map((l) => `<div class="cvp-archive-row">${l.replace(/</g, "&lt;")}</div>`).join("")}
          </div>
        </section>
      `
      : "";

    const page = document.createElement("div");
    page.id = "f1-cv-page";
    page.innerHTML = `
      <header class="cvp-header">
        <button type="button" class="cvp-back">← 목록</button>
        <div class="cvp-title-wrap">
          <h1 class="cvp-title">${safeTitle}</h1>
          <div class="cvp-sub">${year} 시즌 · ${liv.team}${chassis ? ` · ${chassis}` : ""}</div>
        </div>
        ${originBmBtn ? `<button type="button" class="cvp-bm-btn">${(originBmBtn.innerText || "북마크").trim().slice(0, 6)}</button>` : ""}
      </header>

      <main class="cvp-scroll">
        <section class="cvp-card">
          <div class="cvp-top-bar">
            <span class="cvp-era-badge">● ${era.badge}</span>
            <div class="cvp-mode-tabs">
              <button type="button" class="cvp-mode-btn active" data-mode="blueprint">측면 도면</button>
              <button type="button" class="cvp-mode-btn" data-mode="photo">실제 사진</button>
            </div>
          </div>

          <div class="cvp-stage">
            <div class="cvp-svg-wrap" style="width:100%;">
              ${buildCarSvg(era, liv, chassis || liv.code, TIRES[0].color)}
            </div>
            <div class="cvp-photo-box">
              <div class="cvp-photo-meta">위키피디아 실제 차량 사진 검색 중...</div>
            </div>
          </div>

          <div class="cvp-tires">${tireChipsHtml}</div>
          <div class="cvp-part-chips">${partChipsHtml}</div>

          <div class="cvp-part-box">
            <div class="cvp-part-title"></div>
            <p class="cvp-part-desc"></p>
          </div>
        </section>

        <section class="cvp-card">
          <h3 class="cvp-sec-title">${era.label} 핵심 기술 규격</h3>
          <div class="cvp-specs">
            <div class="cvp-spec"><div class="cvp-spec-k">파워유닛 / 엔진</div><div class="cvp-spec-v">${era.specs.engine}</div></div>
            <div class="cvp-spec"><div class="cvp-spec-k">출력 / 회전수</div><div class="cvp-spec-v">${era.specs.power}</div></div>
            <div class="cvp-spec"><div class="cvp-spec-k">타이어 규격</div><div class="cvp-spec-v">${era.specs.tire}</div></div>
            <div class="cvp-spec"><div class="cvp-spec-k">최저 중량 규정</div><div class="cvp-spec-v">${era.specs.weight}</div></div>
          </div>
        </section>

        ${archiveHtml}
      </main>
    `;

    const partTitleEl = page.querySelector(".cvp-part-title");
    const partDescEl = page.querySelector(".cvp-part-desc");

    function selectPart(idx) {
      const p = era.parts[idx];
      if (!p) return;
      partTitleEl.textContent = `${p[0]} · ${p[1]}`;
      partDescEl.textContent = p[4];
      page.querySelectorAll(".cv-pin").forEach((el) => el.classList.toggle("active", Number(el.dataset.idx) === idx));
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

    let photoLoaded = false;
    const svgWrap = page.querySelector(".cvp-svg-wrap");
    const photoBox = page.querySelector(".cvp-photo-box");
    const tiresBar = page.querySelector(".cvp-tires");

    page.querySelectorAll(".cvp-mode-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const mode = btn.dataset.mode;
        page.querySelectorAll(".cvp-mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
        if (mode === "blueprint") {
          svgWrap.style.display = "block";
          tiresBar.style.display = "flex";
          photoBox.style.display = "none";
        } else {
          svgWrap.style.display = "none";
          tiresBar.style.display = "none";
          photoBox.style.display = "flex";
          if (!photoLoaded) {
            photoLoaded = true;
            const photo = await fetchRealCarPhoto(chassis || safeTitle, liv.team, year);
            if (photo) {
              photoBox.innerHTML = `
                <img class="cvp-photo-img" src="${photo.src}" alt="${photo.title}" loading="lazy" />
                <div class="cvp-photo-meta">${photo.title} · <a href="${photo.url}" target="_blank" rel="noopener">Wikipedia 원본</a></div>
              `;
            } else {
              photoBox.innerHTML = `<div class="cvp-photo-meta">해당 섀시의 공개 사진을 찾지 못했습니다.<br/>상단 '측면 도면' 탭에서 시대별 리버리를 확인해 보세요.</div>`;
            }
          }
        }
      });
    });

    page.addEventListener("click", (e) => {
      const partTarget = e.target.closest(".cv-pin, .cvp-part-chip");
      if (partTarget) {
        e.stopPropagation();
        selectPart(Number(partTarget.dataset.idx));
        return;
      }
      const tireBtn = e.target.closest(".cvp-tire-btn");
      if (tireBtn) {
        e.stopPropagation();
        const color = tireBtn.dataset.color;
        page.querySelectorAll(".cvp-tire-btn").forEach((b) => b.classList.toggle("active", b === tireBtn));
        page.querySelectorAll(".cv-tire-ring").forEach((r) => r.setAttribute("stroke", color));
      }
    });

    document.body.appendChild(page);
    currentPage = page;

    try {
      history.pushState({ f1CarPage: safeTitle }, "");
      historyPushed = true;
    } catch (_) {}

    selectPart(0);
    requestAnimationFrame(() => page.classList.add("open"));
  }

  // =========================================================================
  // 8. 기존 차량 시트 열림 감지 (애니메이션 재검사 포함)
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
        const clickable = e.target && e.target.closest ? e.target.closest("button, [role='tab'], a, [class*='tab' i], [class*='card' i], [class*='menu' i]") : null;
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
