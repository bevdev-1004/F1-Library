/* F1 Library - 2026 Season Complete Extension (Tracks GPS / Cars Photo / Drivers / GP Qual+Race+Sprint) */
(function () {
  if (window.__F1_SEASON_2026_V1__) return;
  window.__F1_SEASON_2026_V1__ = true;

  const API_BASE = "https://api.jolpi.ca/ergast/f1";
  const GEO_URLS = [
    "https://cdn.jsdelivr.net/gh/bacinger/f1-circuits@master/f1-circuits.geojson",
    "https://raw.githubusercontent.com/bacinger/f1-circuits/master/f1-circuits.geojson"
  ];
  const GP_CACHE = new Map();
  const PHOTO_CACHE = new Map();
  let geoPromise = null;
  let geoFeatures = null;

  // =========================================================================
  // 1. 2026 시즌 공식 최종 아카이브 데이터 (23 Rounds / 11 Teams / 25 Drivers)
  // =========================================================================
  const RACES_2026 = [
    { r: 1, gp: "호주 그랑프리", en: "Australian Grand Prix", date: "2026-03-08", circuit: "앨버트 파크 서킷", loc: "Melbourne · Australia", geo: "au-1953", len: "5.278 km", turns: 14, winner: "George Russell", team: "Mercedes", laps: 58, time: "1:23:06.801", sprint: null, df: "중~고", brk: "중간", tire: "중간", ovt: "보통", note: "고속 공원 세미 스트리트. T1·T3·T11 오버테이크 모드 활용이 핵심" },
    { r: 2, gp: "중국 그랑프리", en: "Chinese Grand Prix", date: "2026-03-15", circuit: "상하이 인터내셔널 서킷", loc: "Shanghai · China", geo: "cn-2004", len: "5.451 km", turns: 16, winner: "Kimi Antonelli", team: "Mercedes", laps: 56, time: "1:33:15.607", sprint: "George Russell", df: "중", brk: "높음", tire: "높음", ovt: "쉬움", note: "달팽이 T1~3와 1.2km 백스트레이트 끝 T14 헤어핀이 최대 승부처" },
    { r: 3, gp: "일본 그랑프리", en: "Japanese Grand Prix", date: "2026-03-29", circuit: "스즈카 서킷", loc: "Suzuka · Japan", geo: "jp-1962", len: "5.807 km", turns: 18, winner: "Kimi Antonelli", team: "Mercedes", laps: 53, time: "1:28:03.403", sprint: null, df: "고", brk: "중간", tire: "높음", ovt: "어려움", note: "8자형 고속 테크니컬 서킷. S커브 리듬과 카시오 시케인(T16) 브레이킹이 핵심" },
    { r: 4, gp: "마이애미 그랑프리", en: "Miami Grand Prix", date: "2026-05-03", circuit: "마이애미 인터내셔널 오토드롬", loc: "Miami · USA", geo: "us-2022", len: "5.412 km", turns: 19, winner: "Kimi Antonelli", team: "Mercedes", laps: 57, time: "1:33:19.273", sprint: "Lando Norris", df: "중", brk: "높음", tire: "중간", ovt: "쉬움", note: "긴 백스트레이트 끝 T17 헤어핀과 좁은 T14-15 시케인의 대비" },
    { r: 5, gp: "캐나다 그랑프리", en: "Canadian Grand Prix", date: "2026-05-24", circuit: "질 빌뇌브 서킷", loc: "Montreal · Canada", geo: "ca-1978", len: "4.361 km", turns: 14, winner: "Kimi Antonelli", team: "Mercedes", laps: 68, time: "1:28:15.758", sprint: "George Russell", df: "저~중", brk: "매우 높음", tire: "중간", ovt: "쉬움", note: "강력한 스톱앤고 서킷. T10 헤어핀과 T13-14 챔피언의 벽 공략이 생명" },
    { r: 6, gp: "모나코 그랑프리", en: "Monaco Grand Prix", date: "2026-06-07", circuit: "모나코 서킷", loc: "Monte Carlo · Monaco", geo: "mc-1929", len: "3.337 km", turns: 19, winner: "Kimi Antonelli", team: "Mercedes", laps: 78, time: "2:23:31.243", sprint: null, df: "최고", brk: "높음", tire: "낮음", ovt: "매우 어려움", note: "초저속 시가지 명코스. 예선 순위와 누벨 시케인(T10)·수영장 구간 정밀도가 승부" },
    { r: 7, gp: "바르셀로나-카탈루냐 GP", en: "Barcelona-Catalunya GP", date: "2026-06-14", circuit: "바르셀로나-카탈루냐 서킷", loc: "Barcelona · Spain", geo: "es-1991", len: "4.657 km", turns: 14, winner: "Lewis Hamilton", team: "Ferrari", laps: 66, time: "1:32:28.105", sprint: null, df: "고", brk: "중간", tire: "매우 높음", ovt: "보통", note: "차량 공력 성능의 기준점. T3·T9 고속 우코너 타이어 관리가 핵심" },
    { r: 8, gp: "오스트리아 그랑프리", en: "Austrian Grand Prix", date: "2026-06-28", circuit: "레드불 링", loc: "Spielberg · Austria", geo: "at-1969", len: "4.318 km", turns: 10, winner: "George Russell", team: "Mercedes", laps: 71, time: "1:26:37.979", sprint: null, df: "중", brk: "높음", tire: "중간", ovt: "쉬움", note: "10코너 초단거리 고저차 코스. T3·T4 연속 추월과 T9-10 트랙 리밋 주의" },
    { r: 9, gp: "영국 그랑프리", en: "British Grand Prix", date: "2026-07-05", circuit: "실버스톤 서킷", loc: "Silverstone · UK", geo: "gb-1948", len: "5.891 km", turns: 18, winner: "Charles Leclerc", team: "Ferrari", laps: 52, time: "1:27:11.335", sprint: "Kimi Antonelli", df: "중~고", brk: "낮음", tire: "매우 높음", ovt: "보통", note: "콥스·매것스-베케츠 초고속 콤보. 좌측 앞타이어 하중과 측풍 대응 필수" },
    { r: 10, gp: "벨기에 그랑프리", en: "Belgian Grand Prix", date: "2026-07-19", circuit: "스파-프랑코샹 서킷", loc: "Stavelot · Belgium", geo: "be-1925", len: "7.004 km", turns: 19, winner: "Kimi Antonelli", team: "Mercedes", laps: 44, time: "1:24:42.479", sprint: null, df: "저~중", brk: "중간", tire: "높음", ovt: "쉬움", note: "7km F1 최장 서킷. 오 루즈·라디옹과 케멜 직선 끝 레 콤브(T7) 추월 명소" },
    { r: 11, gp: "헝가리 그랑프리", en: "Hungarian Grand Prix", date: "2026-07-26", circuit: "헝가로링", loc: "Budapest · Hungary", geo: "hu-1986", len: "4.381 km", turns: 14, winner: "Lando Norris", team: "McLaren", laps: 70, time: "1:39:56.180", sprint: null, df: "최고", brk: "중간", tire: "높음", ovt: "매우 어려움", note: "'벽 없는 모나코'. 최고 다운포스와 T1 헤어핀·언더컷 전략이 핵심" },
    { r: 12, gp: "네덜란드 그랑프리", en: "Dutch Grand Prix", date: "2026-08-23", circuit: "잔트보르트 서킷", loc: "Zandvoort · Netherlands", geo: "nl-1948", len: "4.259 km", turns: 14, winner: "Lando Norris", team: "McLaren", laps: 72, time: "2:04:44.859", sprint: "George Russell", df: "고", brk: "중간", tire: "높음", ovt: "어려움", note: "T3(19도)·T14(18도) 급경사 뱅킹 코너와 해풍·모래 그립 변화" },
    { r: 13, gp: "이탈리아 그랑프리", en: "Italian Grand Prix", date: "2026-09-06", circuit: "몬자 서킷", loc: "Monza · Italy", geo: "it-1922", len: "5.793 km", turns: 11, winner: "Kimi Antonelli", team: "Mercedes", laps: 53, time: "1:51:15.281", sprint: null, df: "최저", brk: "매우 높음", tire: "낮음", ovt: "쉬움", note: "속도의 신전. 초저항 액티브 에어로 세팅과 T1 레티필로 급감속이 핵심" },
    { r: 14, gp: "스페인 그랑프리 (마드리드)", en: "Spanish Grand Prix (Madrid)", date: "2026-09-13", circuit: "마드링 서킷 (Madring)", loc: "Madrid · Spain", geo: "es-2026", len: "5.414 km", turns: 22, winner: "Kimi Antonelli", team: "Mercedes", laps: 57, time: "1:34:23.754", sprint: null, df: "중~고", brk: "높음", tire: "높음", ovt: "보통", note: "2026 신규 합류 하이브리드 시가지 서킷! 24% 초장거리 뱅킹 '라 모누멘탈(T12)'과 IFEMA 고속·저속 복합 구성", keyCorners: { 1: ["오프닝 시케인", "3단", "200m 짧은 스타트 직선 끝 77도 좌코너. 스타트 혼전 주의"], 5: ["리베라 델 세나 끝", "2단", "시속 340km에서 80km로 급감속하는 마드링 최대 추월 존"], 12: ["라 모누멘탈 (24% 뱅킹)", "6단", "548m 길이·24% 경사의 전설적 초고속 뱅크드 커브. 6초간 극한 횡하중"], 16: ["발데베바스 끝 브레이킹", "3단", "시속 280km에서 100km로 감속하는 고속 S 탈출 추월 포인트"], 20: ["IFEMA 홀 브레이킹", "2단", "117도 급감속 좌코너. 결승 직전 마지막 추월 승부처"] } },
    { r: 15, gp: "아제르바이잔 그랑프리", en: "Azerbaijan Grand Prix", date: "2026-09-26", circuit: "바쿠 시티 서킷", loc: "Baku · Azerbaijan", geo: "az-2016", len: "6.003 km", turns: 20, winner: "George Russell", team: "Mercedes", laps: 51, time: "1:38:02.143", sprint: null, df: "저~중", brk: "높음", tire: "중간", ovt: "쉬움", note: "2.2km 초장거리 직선과 폭 7.6m 성벽 캐슬 구간(T8-11)이 공존" },
    { r: 16, gp: "바레인 GP (말레이시아 개최)", en: "Bahrain GP in Malaysia", date: "2026-10-04", circuit: "세팡 인터내셔널 서킷", loc: "Sepang · Malaysia", geo: "my-1999", len: "5.543 km", turns: 15, winner: "Max Verstappen", team: "Red Bull Racing", laps: 55, time: "1:47:14.808", sprint: null, df: "중~고", brk: "높음", tire: "높음", ovt: "쉬움", note: "일정 조정으로 2017년 이후 9년 만에 전격 복귀한 세팡! 트윈 직선과 T5-6 고속 S가 백미" },
    { r: 17, gp: "싱가포르 그랑프리", en: "Singapore Grand Prix", date: "2026-10-11", circuit: "마리나 베이 스트리트 서킷", loc: "Singapore", geo: "sg-2008", len: "4.940 km", turns: 19, winner: "Max Verstappen", team: "Red Bull Racing", laps: 62, time: "1:42:00.785", sprint: "Max Verstappen", df: "최고", brk: "높음", tire: "높음", ovt: "어려움", note: "고온다습 야간 체력전. 2026 쿨링 베스트 의무화 적용, T7·T16 추월 핵심" },
    { r: 18, gp: "미국 그랑프리", en: "United States Grand Prix", date: "2026-10-25", circuit: "서킷 오브 더 아메리카스 (COTA)", loc: "Austin · USA", geo: "us-2012", len: "5.513 km", turns: 20, winner: "Kimi Antonelli", team: "Mercedes", laps: 56, time: "1:35:16.650", sprint: null, df: "중~고", brk: "높음", tire: "높음", ovt: "쉬움", note: "40m 급경사 T1과 스네이크 S(T3-6), 백스트레이트 끝 T12 추월 명소" },
    { r: 19, gp: "멕시코시티 그랑프리", en: "Mexico City Grand Prix", date: "2026-11-01", circuit: "에르마노스 로드리게스 서킷", loc: "Mexico City · Mexico", geo: "mx-1962", len: "4.304 km", turns: 17, winner: "Max Verstappen", team: "Red Bull Racing", laps: 71, time: "2:20:28.772", sprint: null, df: "최고", brk: "높음", tire: "중간", ovt: "보통", note: "해발 2,285m 희박 공기. 1.2km 직선 끝 T1과 포로 솔 스타디움 구간" },
    { r: 20, gp: "상파울루 그랑프리", en: "São Paulo Grand Prix", date: "2026-11-08", circuit: "인터라고스 서킷", loc: "São Paulo · Brazil", geo: "br-1940", len: "4.309 km", turns: 15, winner: "Lando Norris", team: "McLaren", laps: 71, time: "1:35:23.504", sprint: null, df: "중~고", brk: "중간", tire: "중간", ovt: "쉬움", note: "세나 S(T1-2)와 T4 추월 배틀, T12 중상 탈출 오르막 풀스로틀이 핵심" },
    { r: 21, gp: "라스베이거스 그랑프리", en: "Las Vegas Grand Prix", date: "2026-11-21", circuit: "라스베이거스 스트립 서킷", loc: "Las Vegas · USA", geo: "us-2023", len: "6.201 km", turns: 17, winner: "Max Verstappen", team: "Red Bull Racing", laps: 50, time: "1:27:39.624", sprint: null, df: "최저", brk: "높음", tire: "낮음", ovt: "쉬움", note: "1.9km 스트립 직선 끝 T14 시케인 추월과 야간 저온 타이어 웜업이 관건" },
    { r: 22, gp: "카타르 그랑프리", en: "Qatar Grand Prix", date: "2026-11-29", circuit: "루사일 인터내셔널 서킷", loc: "Lusail · Qatar", geo: "qa-2004", len: "5.419 km", turns: 16, winner: "Kimi Antonelli", team: "Mercedes", laps: 57, time: "1:23:58.209", sprint: null, df: "고", brk: "낮음", tire: "매우 높음", ovt: "보통", note: "T12~14 트리플 에이펙스 초고속 횡하중 구간과 T1 브레이킹 추월" },
    { r: 23, gp: "아부다비 그랑프리", en: "Abu Dhabi Grand Prix", date: "2026-12-06", circuit: "야스 마리나 서킷", loc: "Abu Dhabi · UAE", geo: "ae-2009", len: "5.281 km", turns: 16, winner: "Max Verstappen", team: "Red Bull Racing", laps: 58, time: "1:27:36.635", sprint: null, df: "중", brk: "높음", tire: "중간", ovt: "쉬움", note: "시즌 최종전. 연속 백스트레이트 끝 T6 시케인과 T9 뱅크드 턴이 핵심" }
  ];

  const CARS_2026 = [
    { pos: 1, team: "Mercedes", full: "Mercedes-AMG Petronas", chassis: "F1 W17", pu: "Mercedes-AMG F1 M17", pts: 736, wins: 13, drivers: "Kimi Antonelli (#12), George Russell (#63)", color: "#00d2be", wiki: "Mercedes-AMG F1 W17", wikiTeam: "Mercedes" },
    { pos: 2, team: "Ferrari", full: "Scuderia Ferrari HP", chassis: "SF-26", pu: "Ferrari 067/6", pts: 545, wins: 2, drivers: "Lewis Hamilton (#44), Charles Leclerc (#16)", color: "#e10600", wiki: "Ferrari SF-26", wikiTeam: "Ferrari" },
    { pos: 3, team: "Red Bull Racing", full: "Oracle Red Bull Racing", chassis: "RB22", pu: "Red Bull Ford DM01", pts: 485, wins: 5, drivers: "Max Verstappen (#3), Isack Hadjar (#6)", color: "#3671c6", wiki: "Red Bull Racing RB22", wikiTeam: "Red Bull Racing" },
    { pos: 4, team: "McLaren", full: "McLaren Mastercard F1 Team", chassis: "MCL40", pu: "Mercedes-AMG F1 M17", pts: 484, wins: 3, drivers: "Lando Norris (#1), Oscar Piastri (#81)", color: "#ff8000", wiki: "McLaren MCL40", wikiTeam: "McLaren" },
    { pos: 5, team: "Racing Bulls", full: "Visa Cash App Racing Bulls", chassis: "VCARB 03", pu: "Red Bull Ford DM01", pts: 116, wins: 0, drivers: "Liam Lawson (#30), Arvid Lindblad (#41), Yuki Tsunoda (#22)", color: "#2563eb", wiki: "Racing Bulls VCARB 03", wikiTeam: "Racing Bulls" },
    { pos: 6, team: "Alpine", full: "BWT Alpine F1 Team", chassis: "A526", pu: "Mercedes-AMG F1 M17", pts: 89, wins: 0, drivers: "Pierre Gasly (#10), Franco Colapinto (#43)", color: "#0090ff", wiki: "Alpine A526", wikiTeam: "Alpine" },
    { pos: 7, team: "Haas F1 Team", full: "TGR Haas F1 Team", chassis: "VF-26", pu: "Ferrari 067/6", pts: 32, wins: 0, drivers: "Oliver Bearman (#87), Esteban Ocon (#31), Ryo Hirakawa (#50), Rafael Câmara (#51)", color: "#dc2626", wiki: "Haas VF-26", wikiTeam: "Haas" },
    { pos: 8, team: "Audi", full: "Audi Revolut F1 Team (신규 워크스)", chassis: "R26", pu: "Audi AFR 26 Hybrid", pts: 29, wins: 0, drivers: "Gabriel Bortoleto (#5), Nico Hülkenberg (#27)", color: "#f50537", wiki: "Audi R26", wikiTeam: "Audi F1" },
    { pos: 9, team: "Williams", full: "Atlassian Williams F1 Team", chassis: "FW48", pu: "Mercedes-AMG F1 M17", pts: 16, wins: 0, drivers: "Carlos Sainz (#55), Alexander Albon (#23)", color: "#005aff", wiki: "Williams FW48", wikiTeam: "Williams" },
    { pos: 10, team: "Aston Martin", full: "Aston Martin Aramco F1 Team", chassis: "AMR26", pu: "Honda RA626H", pts: 7, wins: 0, drivers: "Fernando Alonso (#14), Lance Stroll (#18)", color: "#006f62", wiki: "Aston Martin AMR26", wikiTeam: "Aston Martin" },
    { pos: 11, team: "Cadillac", full: "Cadillac Formula 1 Team (11번째 신규 팀)", chassis: "MAC-26", pu: "Ferrari 067/6", pts: 0, wins: 0, drivers: "Valtteri Bottas (#77), Sergio Pérez (#11)", color: "#a1a1aa", wiki: "Cadillac MAC-26", wikiTeam: "Cadillac Formula 1" }
  ];

  const DRIVERS_2026 = [
    { pos: 1, num: 12, name: "Kimi Antonelli", nat: "ITA", team: "Mercedes", pts: 442, wins: 10, note: "2026 WDC · F1 역사상 최연소 월드 챔피언" },
    { pos: 2, num: 3, name: "Max Verstappen", nat: "NED", team: "Red Bull Racing", pts: 341, wins: 5, note: "레드불-포드 첫 시즌 후반기 5승 맹추격" },
    { pos: 3, num: 63, name: "George Russell", nat: "GBR", team: "Mercedes", pts: 294, wins: 3, note: "호주 개막전·오스트리아·바쿠 우승 & 마드링 랩레코드" },
    { pos: 4, num: 1, name: "Lando Norris", nat: "GBR", team: "McLaren", pts: 284, wins: 3, note: "헝가리·네덜란드·상파울루 3승 & 마드링 초대 폴 시터" },
    { pos: 5, num: 44, name: "Lewis Hamilton", nat: "GBR", team: "Ferrari", pts: 283, wins: 1, note: "바르셀로나-카탈루냐 GP 페라리 우승" },
    { pos: 6, num: 16, name: "Charles Leclerc", nat: "MON", team: "Ferrari", pts: 262, wins: 1, note: "실버스톤 영국 GP 우승" },
    { pos: 7, num: 81, name: "Oscar Piastri", nat: "AUS", team: "McLaren", pts: 200, wins: 0, note: "아부다비 최종전 2위 등 꾸준한 포디움" },
    { pos: 8, num: 6, name: "Isack Hadjar", nat: "FRA", team: "Red Bull Racing", pts: 130, wins: 0, note: "레드불 승격 첫 시즌 모나코·바쿠·상파울루 포디움 & 아부다비 폴" },
    { pos: 9, num: 30, name: "Liam Lawson", nat: "NZL", team: "Racing Bulls", pts: 91, wins: 0, note: "레이싱 불스 에이스로 컨스트럭터 5위 견인" },
    { pos: 10, num: 10, name: "Pierre Gasly", nat: "FRA", team: "Alpine", pts: 54, wins: 0, note: "메르세데스 PU 전환 알핀에서 몬자 폴 포지션" },
    { pos: 11, num: 41, name: "Arvid Lindblad", nat: "GBR", team: "Racing Bulls", pts: 38, wins: 0, note: "F2 승격 루키, 호주 데뷔전 포인트 & 모나코 6위" },
    { pos: 12, num: 43, name: "Franco Colapinto", nat: "ARG", team: "Alpine", pts: 35, wins: 0, note: "알핀 풀시즌 출전, 라스베이거스·캐나다 6위" },
    { pos: 13, num: 87, name: "Oliver Bearman", nat: "GBR", team: "Haas F1 Team", pts: 24, wins: 0, note: "중국 GP 5위 등 하스 팀 내 최다 득점" },
    { pos: 14, num: 5, name: "Gabriel Bortoleto", nat: "BRA", team: "Audi", pts: 15, wins: 0, note: "아우디 워크스 데뷔 시즌 호주 개막전 첫 포인트" },
    { pos: 15, num: 27, name: "Nico Hülkenberg", nat: "GER", team: "Audi", pts: 14, wins: 0, note: "아우디 R26 개발 주축, 네덜란드·싱가포르 8위" },
    { pos: 16, num: 55, name: "Carlos Sainz", nat: "ESP", team: "Williams", pts: 11, wins: 0, note: "윌리엄스 FW48 팀 내 최다 포인트" },
    { pos: 17, num: 31, name: "Esteban Ocon", nat: "FRA", team: "Haas F1 Team", pts: 7, wins: 0, note: "바쿠 8위, 모나코 9위 등 포인트 피니시" },
    { pos: 18, num: 14, name: "Fernando Alonso", nat: "ESP", team: "Aston Martin", pts: 7, wins: 0, note: "혼다 PU 전환 애스턴 마틴의 모든 포인트 획득" },
    { pos: 19, num: 23, name: "Alexander Albon", nat: "THA", team: "Williams", pts: 5, wins: 0, note: "모나코 8위·마이애미 10위" },
    { pos: 20, num: 22, name: "Yuki Tsunoda", nat: "JPN", team: "Racing Bulls", pts: 1, wins: 0, note: "리저브 대체 출전, 이탈리아 몬자 10위 포인트" },
    { pos: 21, num: 50, name: "Ryo Hirakawa", nat: "JPN", team: "Haas F1 Team", pts: 1, wins: 0, note: "멕시코시티 GP 대체 출전 10위 데뷔 포인트" },
    { pos: 22, num: 18, name: "Lance Stroll", nat: "CAN", team: "Aston Martin", pts: 0, wins: 0, note: "최고 성적 바레인(세팡) 12위" },
    { pos: 23, num: 77, name: "Valtteri Bottas", nat: "FIN", team: "Cadillac", pts: 0, wins: 0, note: "캐딜락 창단 원년 베테랑 라인업" },
    { pos: 24, num: 11, name: "Sergio Pérez", nat: "MEX", team: "Cadillac", pts: 0, wins: 0, note: "캐딜락 창단 원년 합류, F1 복귀" },
    { pos: 25, num: 51, name: "Rafael Câmara", nat: "BRA", team: "Haas F1 Team", pts: 0, wins: 0, note: "시즌 막판 3라운드 대체 출전 F1 데뷔" }
  ];

  const TECH_2026 = {
    engine: "1.6L V6 터보 하이브리드 (50:50)",
    power: "1,000+ 마력 (MGU-K 350kW · MGU-H 폐지)",
    aero: "액티브 에어로 + 오버테이크 모드 (DRS 폐지)",
    size: "휠베이스 340cm · 폭 190cm · 30kg 경량화",
    parts: [
      ["액티브 에어로", "프론트·리어 가변 윙 (DRS 폐지)", "직선에서는 항력을 최소화하고 코너에서는 다운포스를 높이는 전·후륜 동시 가변 윙이 도입되었고, 기존 DRS 대신 전기 출력 부스트 '오버테이크 모드'가 추월을 돕습니다."],
      ["파워유닛", "50:50 내연기관·전기 출력 & 100% 지속가능 연료", "복잡한 MGU-H가 폐지되는 대신 MGU-K 출력이 120kW에서 350kW로 약 3배 커졌으며, 100% 지속가능 연료가 의무화되었습니다."],
      ["민첩한 차체", "더 작고 가벼워진 2026 섀시", "휠베이스를 360cm에서 340cm로, 차폭을 200cm에서 190cm로 줄이고 최저 중량을 30kg 감량해 코너링 민첩성을 대폭 높였습니다."],
      ["신규 제조사", "아우디 워크스 · 캐딜락 11팀 · 포드/혼다 복귀", "아우디(R26)와 캐딜락(MAC-26)이 새롭게 합류해 11팀·22대 그리드가 되었고, 포드(레드불)와 혼다(애스턴 마틴)가 돌아왔습니다."]
    ]
  };

  // =========================================================================
  // 2. 공통 유틸리티 (색상, 시간 파싱, GeoJSON, 위키미디어, Jolpica API)
  // =========================================================================
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function teamColor(name) {
    const t = String(name || "").toLowerCase();
    if (/mercedes/.test(t)) return "#00d2be";
    if (/ferrari/.test(t)) return "#e10600";
    if (/racing\s*bulls|vcarb/.test(t)) return "#2563eb";
    if (/red\s*bull/.test(t)) return "#3671c6";
    if (/mclaren/.test(t)) return "#ff8000";
    if (/alpine/.test(t)) return "#0090ff";
    if (/haas/.test(t)) return "#dc2626";
    if (/audi/.test(t)) return "#f50537";
    if (/williams/.test(t)) return "#005aff";
    if (/aston/.test(t)) return "#006f62";
    if (/cadillac/.test(t)) return "#a1a1aa";
    return "#64748b";
  }

  function parseLapSec(t) {
    if (!t || typeof t !== "string") return null;
    const p = t.trim().split(":");
    if (p.length === 2) {
      const m = Number(p[0]), s = Number(p[1]);
      return isNaN(m) || isNaN(s) ? null : m * 60 + s;
    }
    const s = Number(p[0]);
    return isNaN(s) ? null : s;
  }

  async function fetchJson(url, ms = 7500) {
    const c = new AbortController();
    const tid = setTimeout(() => c.abort(), ms);
    try {
      const r = await fetch(url, { signal: c.signal });
      return r.ok ? await r.json() : null;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(tid);
    }
  }

  function loadGeoJson() {
    if (geoFeatures) return Promise.resolve(geoFeatures);
    if (geoPromise) return geoPromise;
    geoPromise = (async () => {
      for (const u of GEO_URLS) {
        try {
          const r = await fetch(u, { cache: "force-cache" });
          if (!r.ok) continue;
          const j = await r.json();
          if (j && Array.isArray(j.features)) {
            geoFeatures = j.features;
            return geoFeatures;
          }
        } catch (_) {}
      }
      return null;
    })();
    return geoPromise;
  }

  // GPS 투영 + 전체 개별 코너 검출
  const SVG_W = 380, SVG_H = 250;
  function geoToSvg(geometry) {
    if (!geometry) return null;
    let rings = geometry.type === "LineString" ? [geometry.coordinates] : geometry.type === "MultiLineString" ? geometry.coordinates : geometry.type === "Polygon" ? [geometry.coordinates[0]] : [];
    const flatRaw = rings.flat().filter((p) => Array.isArray(p) && p.length >= 2);
    if (flatRaw.length < 3) return null;
    const avgLat = flatRaw.reduce((s, p) => s + p[1], 0) / flatRaw.length;
    const cosLat = Math.cos((avgLat * Math.PI) / 180);
    const proj = rings.map((r) => r.map(([lon, lat]) => [lon * cosLat, -lat]));
    const flat = proj.flat();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of flat) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const pad = 36, sx = maxX - minX || 1, sy = maxY - minY || 1;
    const sc = Math.min((SVG_W - pad * 2) / sx, (SVG_H - pad * 2) / sy);
    const ox = (SVG_W - sx * sc) / 2 - minX * sc, oy = (SVG_H - sy * sc) / 2 - minY * sc;
    const mapped = proj.map((r) => r.map(([x, y]) => [+(x * sc + ox).toFixed(2), +(y * sc + oy).toFixed(2)]));
    return { d: mapped.map((pts) => "M " + pts.map(([x, y]) => `${x},${y}`).join(" L ")).join(" "), pts: mapped[0] };
  }

  function buildAllCorners(rawPts, targetCount, keyMap, sf) {
    const N = Math.max(8, Math.min(28, Number(targetCount) || 14));
    const S = 360;
    const pts = rawPts.slice();
    if (Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) > 0.5) pts.push(pts[0]);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1] || 1;
    const u = [];
    let seg = 0;
    for (let k = 0; k < S; k++) {
      const dist = (k / S) * total;
      while (seg < cum.length - 2 && cum[seg + 1] < dist) seg++;
      const t = (dist - cum[seg]) / (cum[seg + 1] - cum[seg] || 1);
      u.push([pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t]);
    }
    const at = (i) => u[((i % S) + S) % S];
    const ang = (i, w) => {
      const p0 = at(i - w), p1 = at(i), p2 = at(i + w);
      const v1x = p1[0] - p0[0], v1y = p1[1] - p0[1], v2x = p2[0] - p1[0], v2y = p2[1] - p1[1];
      return Math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y);
    };
    const rawK = Array.from({ length: S }, (_, i) => 0.62 * ang(i, 4) + 0.38 * ang(i, 8));
    const smK = Array.from({ length: S }, (_, i) => 0.25 * rawK[(i - 1 + S) % S] + 0.5 * rawK[i] + 0.25 * rawK[(i + 1) % S]);
    const peaks = [];
    const minSame = Math.max(4, Math.floor(S / (N * 2.5)));
    for (let i = 4; i < S - 4; i++) {
      const mag = Math.abs(smK[i]);
      if (mag < 0.06 || mag < Math.abs(smK[i - 1]) || mag < Math.abs(smK[i + 1])) continue;
      const p = { idx: i, val: smK[i], mag };
      const prev = peaks[peaks.length - 1];
      if (prev && ((Math.sign(p.val) === Math.sign(prev.val) && p.idx - prev.idx < minSame) || p.idx - prev.idx < 3)) {
        if (p.mag > prev.mag) peaks[peaks.length - 1] = p;
      } else peaks.push(p);
    }
    let chosen = peaks.length >= N ? peaks.slice().sort((a, b) => b.mag - a.mag).slice(0, N).sort((a, b) => a.idx - b.idx) : peaks.slice();
    if (chosen.length < N) {
      const pool = Array.from({ length: S - 10 }, (_, k) => ({ idx: k + 5, val: smK[k + 5], mag: Math.abs(smK[k + 5]) })).sort((a, b) => b.mag - a.mag);
      const gap = Math.max(3, Math.floor(S / (N * 1.9)));
      for (const c of pool) {
        if (chosen.length >= N) break;
        if (chosen.every((x) => Math.abs(x.idx - c.idx) >= gap)) chosen.push(c);
      }
      chosen.sort((a, b) => a.idx - b.idx);
    }
    const list = chosen.map((p, i) => {
      const num = i + 1, apex = at(p.idx), p0 = at(p.idx - 5), p2 = at(p.idx + 5);
      let ox = apex[0] - (p0[0] + p2[0]) / 2, oy = apex[1] - (p0[1] + p2[1]) / 2, ol = Math.hypot(ox, oy);
      if (ol < 0.01) { const tx = p2[0] - p0[0], ty = p2[1] - p0[1], tl = Math.hypot(tx, ty) || 1; ox = -ty / tl; oy = tx / tl; } else { ox /= ol; oy /= ol; }
      const dir = p.val >= 0 ? "우코너" : "좌코너";
      let gear = "4단", speed = "중속 코너", tip = `${dir} 에이펙스를 깔끔하게 통과한 뒤 탈출 트랙션에 집중하세요.`;
      if (p.mag >= 1.2) { gear = "2단"; speed = "저속 헤어핀"; tip = `강한 풀브레이킹 ${dir}. 락업을 피하고 탈출 가속을 극대화하세요.`; }
      else if (p.mag < 0.36) { gear = "7~8단"; speed = "초고속 스위퍼"; tip = `풀스로틀 또는 미세 리프트로 통과하는 초고속 ${dir}입니다.`; }
      else if (p.mag < 0.72) { gear = "5~6단"; speed = "고속 코너"; tip = `진입 속도를 유지하며 넓은 레이싱 라인을 활용하는 고속 ${dir}입니다.`; }
      const custom = keyMap && keyMap[num];
      return { num, code: `T${num}`, isKey: Boolean(custom), name: custom ? custom[0] : `${dir} · ${speed}`, gear: custom ? custom[1] : gear, tip: custom ? custom[2] : tip, dir, ax: +apex[0].toFixed(1), ay: +apex[1].toFixed(1), lx: apex[0] + ox * 15, ly: apex[1] + oy * 15 };
    });
    for (let it = 0; it < 28; it++) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          let dx = list[j].lx - list[i].lx, dy = list[j].ly - list[i].ly, d = Math.hypot(dx, dy);
          if (d < 17) {
            if (d < 0.01) { dx = 1; dy = 0.5; d = 1.12; }
            const push = (17 - d) * 0.5;
            list[i].lx -= (dx / d) * push; list[i].ly -= (dy / d) * push;
            list[j].lx += (dx / d) * push; list[j].ly += (dy / d) * push;
          }
        }
        const c = list[i];
        const sdx = c.lx - sf.x, sdy = c.ly - sf.y, sd = Math.hypot(sdx, sdy);
        if (sd < 19 && sd > 0.01) { c.lx += (sdx / sd) * (19 - sd) * 0.5; c.ly += (sdy / sd) * (19 - sd) * 0.5; }
        const adx = c.lx - c.ax, ady = c.ly - c.ay, ad = Math.hypot(adx, ady) || 1;
        if (ad > 23) { c.lx = c.ax + (adx / ad) * 23; c.ly = c.ay + (ady / ad) * 23; }
        else if (ad < 11) { c.lx = c.ax + (adx / ad) * 11; c.ly = c.ay + (ady / ad) * 11; }
        c.lx = Math.max(13, Math.min(SVG_W - 13, c.lx));
        c.ly = Math.max(13, Math.min(SVG_H - 13, c.ly));
      }
    }
    list.forEach((c) => { c.lx = +c.lx.toFixed(1); c.ly = +c.ly.toFixed(1); });
    return list;
  }

  async function fetchCarPhotos2026(car) {
    if (PHOTO_CACHE.has(car.chassis)) return PHOTO_CACHE.get(car.chassis);
    const bad = /(logo|flag|coat_of_arms|icon|map|circuit|helmet|portrait|podium|trophy|signature|poster|badge|emblem|svg)/i;
    const out = [];
    const wq = [car.wiki, `${car.wikiTeam} ${car.chassis} 2026`, `${car.wikiTeam} 2026 Formula One`];
    for (const q of wq) {
      const j = await fetchJson("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=3&gsrsearch=" + encodeURIComponent(q) + "&prop=pageimages|info&inprop=url&pithumbsize=1000", 6000);
      const pages = j && j.query && j.query.pages ? Object.values(j.query.pages) : [];
      for (const p of pages) {
        if (!p.thumbnail || !p.thumbnail.source || bad.test(p.thumbnail.source)) continue;
        out.push({ src: p.thumbnail.source, title: p.title, source: "Wikipedia", url: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title)}` });
      }
      if (out.length >= 2) break;
    }
    const cq = [`${car.wikiTeam} ${car.chassis}`, `${car.chassis} 2026 F1`, `${car.wikiTeam} 2026 Formula One`];
    for (const q of cq) {
      const j = await fetchJson("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=" + encodeURIComponent(q) + "&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1000", 6000);
      const pages = j && j.query && j.query.pages ? Object.values(j.query.pages) : [];
      for (const p of pages) {
        const info = p.imageinfo && p.imageinfo[0];
        if (!info || !/^image\/(jpeg|jpg|png|webp)$/i.test(info.mime || "")) continue;
        const title = (p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "");
        const src = info.thumburl || info.url;
        if (!src || bad.test(title) || bad.test(src)) continue;
        if ((info.width || 1000) < (info.height || 600)) continue;
        out.push({ src, title, source: "Wikimedia Commons", url: info.descriptionurl || info.url });
      }
      if (out.length >= 6) break;
    }
    const seen = new Set();
    const uniq = out.filter((x) => {
      const k = (x.src.split("/").pop() || x.title).replace(/^\d+px-/, "").toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }).slice(0, 6);
    if (uniq.length) PHOTO_CACHE.set(car.chassis, uniq);
    return uniq;
  }

  async function loadGp2026(round) {
    if (GP_CACHE.has(round)) return GP_CACHE.get(round);
    const [rj, qj, sj] = await Promise.all([
      fetchJson(`${API_BASE}/2026/${round}/results.json?limit=40`),
      fetchJson(`${API_BASE}/2026/${round}/qualifying.json?limit=40`),
      fetchJson(`${API_BASE}/2026/${round}/sprint.json?limit=40`)
    ]);
    const ro = rj && rj.MRData && rj.MRData.RaceTable && rj.MRData.RaceTable.Races && rj.MRData.RaceTable.Races[0];
    const qo = qj && qj.MRData && qj.MRData.RaceTable && qj.MRData.RaceTable.Races && qj.MRData.RaceTable.Races[0];
    const so = sj && sj.MRData && sj.MRData.RaceTable && sj.MRData.RaceTable.Races && sj.MRData.RaceTable.Races[0];
    const data = {
      race: (ro && ro.Results) || [],
      qualifying: (qo && qo.QualifyingResults) || [],
      sprint: (so && so.SprintResults) || []
    };
    if (data.race.length || data.qualifying.length) GP_CACHE.set(round, data);
    return data;
  }

  // =========================================================================
  // 3. 스타일 주입 (id="f1-theme-s26-style" → theme-switcher와 100% 충돌 방지)
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("f1-theme-s26-style")) return;
    const s = document.createElement("style");
    s.id = "f1-theme-s26-style";
    s.textContent = `
      /* 메인 시즌 목록 2026 카드 */
      .s26-dir-card {
        display: block;
        width: 100%;
        text-align: left;
        background: linear-gradient(155deg, #161d2c 0%, #0d121d 100%);
        border: 1.5px solid rgba(225, 6, 0, 0.55);
        border-radius: 16px;
        padding: 15px 16px;
        color: #f8fafc;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(225, 6, 0, 0.16);
        font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
        margin-bottom: 10px;
        transition: transform 0.14s ease;
      }
      .s26-dir-card:active { transform: scale(0.985); }
      .s26-dc-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
      .s26-dc-year { font-size: 24px; font-weight: 900; letter-spacing: -0.02em; color: #ffffff; }
      .s26-dc-badges { display: flex; align-items: center; gap: 6px; }
      .s26-dc-new { font-size: 10px; font-weight: 900; color: #ffffff; background: #e10600; padding: 3px 8px; border-radius: 999px; }
      .s26-dc-era { font-size: 10px; font-weight: 800; color: #ff6b66; background: rgba(225,6,0,0.16); border: 1px solid rgba(225,6,0,0.38); padding: 3px 8px; border-radius: 999px; }
      .s26-dc-desc { font-size: 12px; color: #94a3b8; margin-bottom: 10px; }
      .s26-dc-meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .s26-dc-box { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 7px 8px; }
      .s26-dc-k { font-size: 9.5px; color: #94a3b8; margin-bottom: 2px; }
      .s26-dc-v { font-size: 12px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

      /* 2026 전체 화면 허브 & 서브 상세 페이지 */
      #f1-s26-page, #f1-s26-sub {
        position: fixed;
        inset: 0;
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
        transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #f1-s26-page { z-index: 99990; }
      #f1-s26-sub { z-index: 99995; }
      #f1-s26-page.open, #f1-s26-sub.open { transform: translateX(0); }

      .s26-header {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: max(12px, env(safe-area-inset-top)) 14px 11px;
        background: rgba(11, 15, 24, 0.96);
        border-bottom: 1px solid rgba(255,255,255,0.1);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      .s26-btn {
        flex: 0 0 auto;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.14);
        color: #ffffff;
        font-size: 13px;
        font-weight: 700;
        padding: 7px 12px;
        border-radius: 10px;
        cursor: pointer;
      }
      .s26-select {
        background: #141b2a;
        border: 1px solid rgba(255,255,255,0.16);
        color: #ffffff;
        font-size: 13.5px;
        font-weight: 800;
        padding: 7px 12px;
        border-radius: 999px;
      }
      .s26-hd-mid { flex: 1 1 auto; min-width: 0; }
      .s26-hd-title { font-size: 15.5px; font-weight: 800; color: #ffffff; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .s26-hd-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

      .s26-scroll {
        flex: 1 1 auto;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 14px 14px max(72px, env(safe-area-inset-bottom));
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .s26-card {
        background: linear-gradient(165deg, #131a28 0%, #0b1019 100%);
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 16px;
        padding: 14px;
      }
      .s26-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
      .s26-hero-yr { font-size: 30px; font-weight: 900; color: #ffffff; letter-spacing: -0.03em; line-height: 1; }
      .s26-era-pill { font-size: 10.5px; font-weight: 800; color: #ff4d47; background: rgba(225,6,0,0.14); border: 1px solid rgba(225,6,0,0.36); padding: 4px 9px; border-radius: 999px; }
      .s26-hero-sub { font-size: 12px; color: #94a3b8; margin-bottom: 12px; line-height: 1.45; }
      .s26-hero-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .s26-stat { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 9px 9px; }
      .s26-stat-k { font-size: 10px; color: #94a3b8; margin-bottom: 3px; }
      .s26-stat-v { font-size: 12.5px; font-weight: 900; color: #ffffff; }
      .s26-stat-s { font-size: 10px; color: #38bdf8; font-weight: 700; margin-top: 2px; }

      .s26-menu-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
      .s26-mcard {
        text-align: left;
        background: #121826;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 14px;
        padding: 12px;
        cursor: pointer;
        color: #f8fafc;
      }
      .s26-mcard.active {
        background: rgba(225,6,0,0.12);
        border-color: #e10600;
        box-shadow: 0 0 0 1px rgba(225,6,0,0.35);
      }
      .s26-mc-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
      .s26-mc-ico { font-size: 17px; }
      .s26-mc-cnt { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,0.08); color: #cbd5e1; }
      .s26-mcard.active .s26-mc-cnt { background: #e10600; color: #ffffff; }
      .s26-mc-t { font-size: 14px; font-weight: 900; color: #ffffff; }
      .s26-mc-d { font-size: 11px; color: #94a3b8; margin-top: 2px; }

      .s26-tabs {
        position: sticky;
        top: 0;
        z-index: 5;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        background: #0d121d;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 12px;
        padding: 4px;
      }
      .s26-tab {
        border: none;
        background: transparent;
        color: #94a3b8;
        font-size: 12px;
        font-weight: 800;
        padding: 8px 4px;
        border-radius: 9px;
        cursor: pointer;
      }
      .s26-tab.active { background: #e10600; color: #ffffff; }

      .s26-list { display: flex; flex-direction: column; gap: 8px; }
      .s26-item {
        width: 100%;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 10px;
        background: #121826;
        border: 1px solid rgba(255,255,255,0.08);
        border-left: 3.5px solid var(--tc, #e10600);
        border-radius: 13px;
        padding: 11px 12px;
        color: #f8fafc;
        cursor: pointer;
      }
      .s26-item:active { transform: scale(0.99); }
      .s26-idx { flex: 0 0 34px; text-align: center; font-size: 12px; font-weight: 900; color: #ff6b66; background: rgba(225,6,0,0.14); border-radius: 8px; padding: 5px 0; }
      .s26-main { flex: 1 1 auto; min-width: 0; }
      .s26-name { font-size: 14px; font-weight: 800; color: #ffffff; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .s26-sub { font-size: 11.5px; color: #94a3b8; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .s26-right { flex: 0 0 auto; text-align: right; font-variant-numeric: tabular-nums; }
      .s26-pts { font-size: 14px; font-weight: 900; color: #ffffff; }
      .s26-mini { font-size: 10.5px; color: #94a3b8; margin-top: 2px; }
      .s26-pill { font-size: 9.5px; font-weight: 800; padding: 2px 6px; border-radius: 5px; background: rgba(251,191,36,0.16); color: #fde68a; }
      .s26-pill.new { background: rgba(56,189,248,0.18); color: #7dd3fc; }
      .s26-notice { background: rgba(56,189,248,0.1); border: 1px solid rgba(56,189,248,0.28); border-radius: 11px; padding: 9px 11px; font-size: 11.5px; line-height: 1.5; color: #bae6fd; }

      /* 서브 상세: 트랙 GPS / 차량 실사 / GP 리절트 */
      .s26-map-box {
        position: relative;
        background: #070a11;
        background-image: radial-gradient(rgba(148,163,184,0.15) 1px, transparent 1px);
        background-size: 18px 18px;
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 14px;
        min-height: 230px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .s26-svg { width: 100%; height: auto; display: block; }
      .s26-pin { cursor: pointer; }
      .s26-pin .s26-pdot { fill: #172033; stroke: #94a3b8; stroke-width: 1.1; }
      .s26-pin.is-key .s26-pdot { fill: #1f2739; stroke: #fbbf24; stroke-width: 1.3; }
      .s26-pin.active .s26-pdot { fill: #e10600; stroke: #ffffff; stroke-width: 1.7; }
      .s26-chips { display: flex; gap: 6px; overflow-x: auto; padding: 10px 0; scrollbar-width: none; }
      .s26-chips::-webkit-scrollbar { display: none; }
      .s26-chip { flex: 0 0 auto; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #cbd5e1; font-size: 11.5px; font-weight: 700; padding: 5px 10px; border-radius: 999px; cursor: pointer; }
      .s26-chip.is-key { border-color: rgba(251,191,36,0.55); color: #fde68a; }
      .s26-chip.active { background: #e10600; border-color: #ff4d47; color: #ffffff; }
      .s26-cbox { background: rgba(225,6,0,0.09); border: 1px solid rgba(225,6,0,0.3); border-radius: 12px; padding: 12px; }
      .s26-photo-stage { width: 100%; aspect-ratio: 16/10; background: #080c14; border-radius: 13px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.1); }
      .s26-photo-stage img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .s26-thumbs { display: flex; gap: 7px; overflow-x: auto; padding-top: 9px; scrollbar-width: none; }
      .s26-thumb { flex: 0 0 auto; width: 70px; height: 46px; padding: 0; border-radius: 8px; overflow: hidden; border: 2px solid rgba(255,255,255,0.15); cursor: pointer; opacity: 0.72; }
      .s26-thumb.active { opacity: 1; border-color: var(--tc, #e10600); }
      .s26-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .s26-specs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .s26-spec { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 11px; padding: 9px 11px; }
      .s26-sess-bar { flex: 0 0 auto; display: flex; gap: 6px; padding: 8px 14px 10px; background: rgba(11,15,24,0.96); border-bottom: 1px solid rgba(255,255,255,0.1); }
      .s26-stab { flex: 1 1 0; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #94a3b8; font-size: 12.5px; font-weight: 800; padding: 8px 6px; border-radius: 10px; cursor: pointer; }
      .s26-stab.active { background: #e10600; border-color: #ff4d47; color: #ffffff; }
      .s26-qtable { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
      .s26-qtable th { font-size: 10px; color: #94a3b8; text-align: right; padding: 6px 4px; border-bottom: 1px solid rgba(255,255,255,0.1); }
      .s26-qtable th.l, .s26-qtable td.l { text-align: left; }
      .s26-qtable td { font-size: 11px; padding: 7px 4px; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.05); color: #cbd5e1; }
      .s26-cut { display: flex; align-items: center; gap: 8px; margin: 5px 0; font-size: 10px; font-weight: 800; color: #f87171; }
      .s26-cut::before, .s26-cut::after { content: ""; flex: 1; height: 1px; background: rgba(248,113,113,0.35); }

      /* =================================================================
         라이트 모드 전용 규칙 (html[data-theme="light"])
         ================================================================= */
      html[data-theme="light"] .s26-dir-card {
        background: linear-gradient(155deg, #ffffff 0%, #fff4f4 100%);
        border-color: #e10600;
        color: #0f172a;
        box-shadow: 0 6px 20px rgba(225, 6, 0, 0.1);
      }
      html[data-theme="light"] .s26-dc-year,
      html[data-theme="light"] .s26-dc-v { color: #0f172a; }
      html[data-theme="light"] .s26-dc-desc,
      html[data-theme="light"] .s26-dc-k { color: #475569; }
      html[data-theme="light"] .s26-dc-box { background: rgba(15,23,42,0.04); border-color: rgba(15,23,42,0.09); }

      html[data-theme="light"] #f1-s26-page,
      html[data-theme="light"] #f1-s26-sub { background: #f1f5f9; color: #0f172a; }
      html[data-theme="light"] #f1-s26-page .s26-header,
      html[data-theme="light"] #f1-s26-sub .s26-header,
      html[data-theme="light"] #f1-s26-sub .s26-sess-bar { background: rgba(255,255,255,0.95); border-bottom-color: rgba(15,23,42,0.1); }
      html[data-theme="light"] #f1-s26-page .s26-btn,
      html[data-theme="light"] #f1-s26-sub .s26-btn,
      html[data-theme="light"] #f1-s26-page .s26-select { background: #f1f5f9; border-color: rgba(15,23,42,0.14); color: #0f172a; }
      html[data-theme="light"] #f1-s26-page .s26-card,
      html[data-theme="light"] #f1-s26-sub .s26-card,
      html[data-theme="light"] #f1-s26-page .s26-mcard,
      html[data-theme="light"] #f1-s26-page .s26-item,
      html[data-theme="light"] #f1-s26-sub .s26-item,
      html[data-theme="light"] #f1-s26-page .s26-tabs {
        background: #ffffff;
        border-color: rgba(15,23,42,0.1);
        color: #0f172a;
        box-shadow: 0 3px 12px rgba(15,23,42,0.05);
      }
      html[data-theme="light"] #f1-s26-page .s26-item,
      html[data-theme="light"] #f1-s26-sub .s26-item { border-left-color: var(--tc, #e10600); }
      html[data-theme="light"] #f1-s26-page .s26-mcard.active { background: #fff4f4; border-color: #e10600; }
      html[data-theme="light"] #f1-s26-page .s26-hd-title,
      html[data-theme="light"] #f1-s26-sub .s26-hd-title,
      html[data-theme="light"] #f1-s26-page .s26-hero-yr,
      html[data-theme="light"] #f1-s26-page .s26-stat-v,
      html[data-theme="light"] #f1-s26-page .s26-mc-t,
      html[data-theme="light"] #f1-s26-page .s26-name,
      html[data-theme="light"] #f1-s26-sub .s26-name,
      html[data-theme="light"] #f1-s26-page .s26-pts,
      html[data-theme="light"] #f1-s26-sub .s26-pts { color: #0f172a; }
      html[data-theme="light"] #f1-s26-page .s26-hd-sub,
      html[data-theme="light"] #f1-s26-sub .s26-hd-sub,
      html[data-theme="light"] #f1-s26-page .s26-hero-sub,
      html[data-theme="light"] #f1-s26-page .s26-stat-k,
      html[data-theme="light"] #f1-s26-page .s26-mc-d,
      html[data-theme="light"] #f1-s26-page .s26-sub,
      html[data-theme="light"] #f1-s26-sub .s26-sub,
      html[data-theme="light"] #f1-s26-page .s26-mini,
      html[data-theme="light"] #f1-s26-sub .s26-mini { color: #64748b; }
      html[data-theme="light"] #f1-s26-page .s26-stat,
      html[data-theme="light"] #f1-s26-sub .s26-spec { background: #f8fafc; border-color: rgba(15,23,42,0.08); }
      html[data-theme="light"] #f1-s26-page .s26-mc-cnt { background: #f1f5f9; color: #475569; }
      html[data-theme="light"] #f1-s26-page .s26-mcard.active .s26-mc-cnt { background: #e10600; color: #ffffff; }
      html[data-theme="light"] #f1-s26-page .s26-tab,
      html[data-theme="light"] #f1-s26-sub .s26-stab { color: #475569; background: #f1f5f9; border-color: rgba(15,23,42,0.1); }
      html[data-theme="light"] #f1-s26-page .s26-tab.active,
      html[data-theme="light"] #f1-s26-sub .s26-stab.active { background: #e10600; color: #ffffff; border-color: #e10600; }
      html[data-theme="light"] #f1-s26-sub .s26-map-box { background: #f8fafc; background-image: radial-gradient(rgba(15,23,42,0.13) 1px, transparent 1px); border-color: rgba(15,23,42,0.1); }
      html[data-theme="light"] #f1-s26-sub .s26-track-bg { stroke: #cbd5e1; }
      html[data-theme="light"] #f1-s26-sub .s26-track-fg { stroke: #0f172a; }
      html[data-theme="light"] #f1-s26-sub .s26-pin .s26-pdot { fill: #ffffff; stroke: #475569; }
      html[data-theme="light"] #f1-s26-sub .s26-pin text { fill: #0f172a; }
      html[data-theme="light"] #f1-s26-sub .s26-pin.is-key .s26-pdot { fill: #fef3c7; stroke: #d97706; }
      html[data-theme="light"] #f1-s26-sub .s26-pin.is-key text { fill: #92400e; }
      html[data-theme="light"] #f1-s26-sub .s26-pin.active .s26-pdot { fill: #e10600; stroke: #ffffff; }
      html[data-theme="light"] #f1-s26-sub .s26-pin.active text { fill: #ffffff; }
      html[data-theme="light"] #f1-s26-sub .s26-chip { background: #f1f5f9; border-color: rgba(15,23,42,0.14); color: #334155; }
      html[data-theme="light"] #f1-s26-sub .s26-chip.is-key { background: #fffbeb; border-color: #f59e0b; color: #b45309; }
      html[data-theme="light"] #f1-s26-sub .s26-chip.active { background: #e10600; border-color: #e10600; color: #ffffff; }
      html[data-theme="light"] #f1-s26-sub .s26-cbox { background: #fff5f5; border-color: rgba(225,6,0,0.24); }
      html[data-theme="light"] #f1-s26-page .s26-pill,
      html[data-theme="light"] #f1-s26-sub .s26-pill { background: #fef3c7; color: #b45309; }
      html[data-theme="light"] #f1-s26-page .s26-pill.new,
      html[data-theme="light"] #f1-s26-sub .s26-pill.new { background: #e0f2fe; color: #0369a1; }
      html[data-theme="light"] #f1-s26-page .s26-notice,
      html[data-theme="light"] #f1-s26-sub .s26-notice { background: #e0f2fe; border-color: #7dd3fc; color: #0369a1; }
      html[data-theme="light"] #f1-s26-sub .s26-qtable td { color: #334155; border-bottom-color: rgba(15,23,42,0.07); }
    `;
    document.head.appendChild(s);
  }

  // =========================================================================
  // 4. 서브 상세 페이지 (2026 트랙 GPS / 차량 실사 / 드라이버 / GP 결승·예선·스프린트)
  // =========================================================================
  let subPage = null;

  function closeSubPage() {
    if (!subPage) return;
    const p = subPage;
    subPage = null;
    p.classList.remove("open");
    setTimeout(() => p.remove(), 270);
  }

  function openTrackDetail(race) {
    closeSubPage();
    const p = document.createElement("div");
    p.id = "f1-s26-sub";
    p.innerHTML = `
      <header class="s26-header">
        <button type="button" class="s26-btn s26-sub-back">← 2026 트랙</button>
        <div class="s26-hd-mid">
          <h2 class="s26-hd-title">${esc(race.circuit)}</h2>
          <div class="s26-hd-sub">R${String(race.r).padStart(2, "0")} · ${esc(race.loc)} · ${esc(race.len)} · ${race.turns}코너</div>
        </div>
      </header>
      <main class="s26-scroll">
        <section class="s26-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
            <span class="s26-era-pill">● ALL ${race.turns} CORNERS · GPS</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="s26-btn" style="padding:3px 8px;font-size:11px;" data-z="out">－</button>
              <button type="button" class="s26-btn" style="padding:3px 8px;font-size:11px;" data-z="reset">1x</button>
              <button type="button" class="s26-btn" style="padding:3px 8px;font-size:11px;" data-z="in">＋</button>
            </div>
          </div>
          <div class="s26-map-box"><div class="s26-sub">공식 GPS 서킷 도면 불러오는 중...</div></div>
          <div class="s26-chips"></div>
          <div class="s26-cbox">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
              <strong class="s26-cname" style="font-size:13.5px;">코너 분석 중...</strong>
              <span class="s26-pill s26-cgear"></span>
            </div>
            <p class="s26-ctip" style="margin:0;font-size:12.8px;line-height:1.55;"></p>
          </div>
        </section>
        <section class="s26-card">
          <div class="s26-specs">
            <div class="s26-spec"><div class="s26-stat-k">2026 우승자</div><div class="s26-stat-v">${esc(race.winner)}</div><div class="s26-mini">${esc(race.team)}</div></div>
            <div class="s26-spec"><div class="s26-stat-k">트랙 길이 / 랩</div><div class="s26-stat-v">${esc(race.len)}</div><div class="s26-mini">${race.laps} Laps · ${race.turns}코너</div></div>
            <div class="s26-spec"><div class="s26-stat-k">다운포스 / 브레이킹</div><div class="s26-stat-v">${esc(race.df)} · ${esc(race.brk)}</div></div>
            <div class="s26-spec"><div class="s26-stat-k">타이어 마모 / 추월</div><div class="s26-stat-v">${esc(race.tire)} · ${esc(race.ovt)}</div></div>
          </div>
          <div style="margin-top:11px;padding:10px 12px;border-left:3px solid #e10600;border-radius:0 10px 10px 0;background:rgba(128,128,128,0.08);font-size:12.8px;line-height:1.55;">
            ${esc(race.note)}
          </div>
        </section>
      </main>
    `;
    p.querySelector(".s26-sub-back").addEventListener("click", closeSubPage);
    document.body.appendChild(p);
    subPage = p;
    requestAnimationFrame(() => p.classList.add("open"));

    let corners = [], zoom = 1, vp = null;
    const mapBox = p.querySelector(".s26-map-box");
    const chipsBox = p.querySelector(".s26-chips");
    const cname = p.querySelector(".s26-cname");
    const cgear = p.querySelector(".s26-cgear");
    const ctip = p.querySelector(".s26-ctip");

    function selCorner(idx) {
      const c = corners[idx];
      if (!c) return;
      cname.textContent = `${c.code} · ${c.name}${c.isKey ? " ★" : ""}`;
      cgear.textContent = `권장 ${c.gear}`;
      ctip.textContent = c.tip;
      p.querySelectorAll(".s26-pin").forEach((el) => {
        const a = Number(el.dataset.idx) === idx;
        el.classList.toggle("active", a);
        if (a && el.parentNode) el.parentNode.appendChild(el);
      });
      p.querySelectorAll(".s26-chip").forEach((el) => el.classList.toggle("active", Number(el.dataset.idx) === idx));
    }

    p.querySelectorAll("[data-z]").forEach((b) => {
      b.addEventListener("click", () => {
        if (b.dataset.z === "in") zoom = Math.min(2.2, +(zoom + 0.4).toFixed(1));
        else if (b.dataset.z === "out") zoom = Math.max(1, +(zoom - 0.4).toFixed(1));
        else zoom = 1;
        if (vp) {
          const tx = (SVG_W / 2) * (1 - zoom), ty = (SVG_H / 2) * (1 - zoom);
          vp.style.transform = `translate(${tx}px,${ty}px) scale(${zoom})`;
        }
        p.querySelector('[data-z="reset"]').textContent = `${zoom}x`;
      });
    });

    p.addEventListener("click", (e) => {
      const hit = e.target.closest(".s26-pin, .s26-chip");
      if (hit) selCorner(Number(hit.dataset.idx));
    });

    loadGeoJson().then((features) => {
      if (!document.body.contains(p)) return;
      const feat = (features || []).find((f) => f.properties && (f.properties.id === race.geo || String(f.properties.Name || "").toLowerCase().includes(race.geo)));
      const geo = feat ? geoToSvg(feat.geometry) : null;
      if (!geo) {
        mapBox.innerHTML = `<div class="s26-sub" style="padding:20px;text-align:center;">오프라인이거나 공식 GPS 데이터를 불러올 수 없습니다.</div>`;
        return;
      }
      const sf = { x: geo.pts[0][0], y: geo.pts[0][1] };
      corners = buildAllCorners(geo.pts, race.turns, race.keyCorners || null, sf);
      mapBox.innerHTML = `
        <svg class="s26-svg" viewBox="0 0 ${SVG_W} ${SVG_H}">
          <g class="s26-vp" style="transition:transform 0.2s ease;">
            <path class="s26-track-bg" d="${geo.d}" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
            <path class="s26-track-fg" d="${geo.d}" fill="none" stroke="#f8fafc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="${(sf.x - 10).toFixed(1)}" y="${(sf.y - 16).toFixed(1)}" width="20" height="11" rx="3" fill="#e10600"/>
            <text x="${sf.x.toFixed(1)}" y="${(sf.y - 8).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="6.8" font-weight="900">S/F</text>
            ${corners.map((c, i) => `
              <g class="s26-pin${c.isKey ? " is-key" : ""}${i === 0 ? " active" : ""}" data-idx="${i}">
                <line x1="${c.ax}" y1="${c.ay}" x2="${c.lx}" y2="${c.ly}" stroke="rgba(148,163,184,0.5)" stroke-width="0.9"/>
                <circle cx="${c.ax}" cy="${c.ay}" r="2.4" fill="${c.isKey ? "#fbbf24" : "#94a3b8"}"/>
                <circle cx="${c.lx}" cy="${c.ly}" r="12" fill="transparent"/>
                <circle class="s26-pdot" cx="${c.lx}" cy="${c.ly}" r="7.2"/>
                <text x="${c.lx}" y="${c.ly + 2.6}" text-anchor="middle" fill="#ffffff" font-size="${c.num >= 10 ? "6.4" : "7.2"}" font-weight="800" style="pointer-events:none;">${c.num}</text>
              </g>
            `).join("")}
          </g>
        </svg>
      `;
      vp = mapBox.querySelector(".s26-vp");
      chipsBox.innerHTML = corners.map((c, i) => `<button type="button" class="s26-chip${c.isKey ? " is-key" : ""}${i === 0 ? " active" : ""}" data-idx="${i}">${c.code}${c.isKey ? "★" : ""}</button>`).join("");
      selCorner(0);
    });
  }

  function openCarDetail(car) {
    closeSubPage();
    const p = document.createElement("div");
    p.id = "f1-s26-sub";
    p.style.setProperty("--tc", car.color);
    p.innerHTML = `
      <header class="s26-header" style="border-bottom-color:${car.color}66;">
        <button type="button" class="s26-btn s26-sub-back">← 2026 차량</button>
        <div class="s26-hd-mid">
          <h2 class="s26-hd-title">${esc(car.team)} ${esc(car.chassis)}</h2>
          <div class="s26-hd-sub">2026 WCC P${car.pos} · ${car.pts} pts · ${esc(car.pu)}</div>
        </div>
      </header>
      <main class="s26-scroll">
        <section class="s26-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
            <span class="s26-era-pill">● 2026 ACTIVE AERO</span>
            <span class="s26-pill new">WIKIMEDIA PHOTO</span>
          </div>
          <div class="s26-photo-stage"><div class="s26-sub">위키미디어 2026 실사 불러오는 중...</div></div>
          <div class="s26-thumbs" style="display:none;"></div>
          <div class="s26-sub s26-cap" style="margin-top:8px;"></div>
        </section>
        <section class="s26-card">
          <div class="s26-specs">
            <div class="s26-spec"><div class="s26-stat-k">정식 팀명</div><div class="s26-stat-v">${esc(car.full)}</div></div>
            <div class="s26-spec"><div class="s26-stat-k">파워유닛</div><div class="s26-stat-v">${esc(car.pu)}</div></div>
            <div class="s26-spec"><div class="s26-stat-k">2026 최종 성적</div><div class="s26-stat-v">WCC ${car.pos}위 (${car.pts} pts · ${car.wins}승)</div></div>
            <div class="s26-spec"><div class="s26-stat-k">드라이버 라인업</div><div class="s26-stat-v" style="font-size:11.5px;">${esc(car.drivers)}</div></div>
          </div>
        </section>
        <section class="s26-card">
          <div style="font-size:13px;font-weight:800;margin-bottom:9px;">2026 신규 규정 기술 포인트</div>
          <div class="s26-specs" style="margin-bottom:10px;">
            <div class="s26-spec"><div class="s26-stat-k">파워유닛 규정</div><div class="s26-stat-v" style="font-size:11.5px;">${TECH_2026.engine}</div></div>
            <div class="s26-spec"><div class="s26-stat-k">공력 / 차체</div><div class="s26-stat-v" style="font-size:11.5px;">${TECH_2026.aero}</div></div>
          </div>
          <div class="s26-chips" style="padding-top:0;">
            ${TECH_2026.parts.map((pt, i) => `<button type="button" class="s26-chip ${i === 0 ? "active" : ""}" data-pidx="${i}">${pt[0]}</button>`).join("")}
          </div>
          <div class="s26-cbox">
            <div class="s26-pt" style="font-size:13px;font-weight:800;margin-bottom:4px;">${TECH_2026.parts[0][1]}</div>
            <div class="s26-pd" style="font-size:12.5px;line-height:1.55;">${TECH_2026.parts[0][2]}</div>
          </div>
        </section>
      </main>
    `;
    p.querySelector(".s26-sub-back").addEventListener("click", closeSubPage);
    document.body.appendChild(p);
    subPage = p;
    requestAnimationFrame(() => p.classList.add("open"));

    p.addEventListener("click", (e) => {
      const cb = e.target.closest("[data-pidx]");
      if (cb) {
        const idx = Number(cb.dataset.pidx);
        p.querySelectorAll("[data-pidx]").forEach((b) => b.classList.toggle("active", b === cb));
        p.querySelector(".s26-pt").textContent = TECH_2026.parts[idx][1];
        p.querySelector(".s26-pd").textContent = TECH_2026.parts[idx][2];
      }
    });

    const stage = p.querySelector(".s26-photo-stage");
    const thumbs = p.querySelector(".s26-thumbs");
    const cap = p.querySelector(".s26-cap");
    fetchCarPhotos2026(car).then((photos) => {
      if (!document.body.contains(p)) return;
      if (!photos.length) {
        stage.innerHTML = `<div class="s26-sub" style="padding:18px;text-align:center;">위키미디어에서 ${esc(car.chassis)} 공개 실사를 찾지 못했습니다.</div>`;
        return;
      }
      function show(i) {
        const ph = photos[i];
        stage.innerHTML = `<img src="${esc(ph.src)}" alt="${esc(ph.title)}"/>`;
        cap.innerHTML = `${esc(ph.title)} · <a href="${esc(ph.url)}" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-weight:700;">원본 ↗</a>`;
        thumbs.querySelectorAll(".s26-thumb").forEach((b) => b.classList.toggle("active", Number(b.dataset.i) === i));
      }
      if (photos.length > 1) {
        thumbs.style.display = "flex";
        thumbs.innerHTML = photos.map((ph, i) => `<button type="button" class="s26-thumb ${i === 0 ? "active" : ""}" data-i="${i}"><img src="${esc(ph.src)}" loading="lazy"/></button>`).join("");
        thumbs.addEventListener("click", (e) => {
          const b = e.target.closest(".s26-thumb");
          if (b) show(Number(b.dataset.i));
        });
      }
      show(0);
    });
  }

  function openGpDetail(race) {
    closeSubPage();
    const p = document.createElement("div");
    p.id = "f1-s26-sub";
    p.innerHTML = `
      <header class="s26-header">
        <button type="button" class="s26-btn s26-sub-back">← 2026 GP</button>
        <div class="s26-hd-mid">
          <h2 class="s26-hd-title">R${String(race.r).padStart(2, "0")} ${esc(race.gp)}</h2>
          <div class="s26-hd-sub">${esc(race.circuit)} · ${esc(race.date)}</div>
        </div>
      </header>
      <nav class="s26-sess-bar">
        <button type="button" class="s26-stab active" data-s="race">🏁 결승</button>
        <button type="button" class="s26-stab" data-s="qual">⏱️ 예선</button>
        <button type="button" class="s26-stab" data-s="sprint" style="display:${race.sprint ? "block" : "none"};">⚡ 스프린트</button>
      </nav>
      <main class="s26-scroll">
        <section class="s26-card"><div class="s26-sub" style="text-align:center;padding:30px 0;">2026 R${race.r} 공식 기록 불러오는 중...</div></section>
      </main>
    `;
    p.querySelector(".s26-sub-back").addEventListener("click", closeSubPage);
    document.body.appendChild(p);
    subPage = p;
    requestAnimationFrame(() => p.classList.add("open"));

    let sess = "race", qMode = "summary", bundle = null;
    const body = p.querySelector(".s26-scroll");

    function dName(d) { return d ? `${d.givenName || ""} ${d.familyName || ""}`.trim() : "-"; }
    function dCode(d) { return (d && (d.code || (d.familyName || "").slice(0, 3).toUpperCase())) || "DRV"; }

    function render() {
      p.querySelectorAll(".s26-stab").forEach((b) => b.classList.toggle("active", b.dataset.s === sess));
      if (!bundle) return;

      if (sess === "race") {
        const list = bundle.race;
        if (!list.length) {
          body.innerHTML = `
            <section class="s26-card">
              <div class="s26-notice" style="margin-bottom:10px;">실시간 API 응답이 지연되어 내장 2026 아카이브 요약으로 표시합니다.</div>
              <div class="s26-specs">
                <div class="s26-spec"><div class="s26-stat-k">결승 우승</div><div class="s26-stat-v">🏆 ${esc(race.winner)}</div><div class="s26-mini">${esc(race.team)}</div></div>
                <div class="s26-spec"><div class="s26-stat-k">우승 기록 / 랩</div><div class="s26-stat-v">${esc(race.time)}</div><div class="s26-mini">${race.laps} Laps</div></div>
              </div>
            </section>`;
          return;
        }
        const top3 = list.slice(0, 3);
        body.innerHTML = `
          <section class="s26-card">
            <div class="s26-era-pill" style="margin-bottom:9px;">🏁 2026 RACE PODIUM</div>
            <div class="s26-hero-stats">
              ${top3.map((r, i) => `<div class="s26-stat" style="border-top:3px solid ${teamColor(r.Constructor && r.Constructor.name)};text-align:center;">
                <div class="s26-stat-k">${i === 0 ? "🏆 P1" : i === 1 ? "🥈 P2" : "🥉 P3"}</div>
                <div class="s26-stat-v" style="font-size:12px;">${esc((r.Driver && r.Driver.familyName) || dName(r.Driver))}</div>
                <div class="s26-mini">${esc((r.Constructor && r.Constructor.name) || "")}</div>
              </div>`).join("")}
            </div>
          </section>
          <section class="s26-card">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:9px;">결승 최종 순위표 (${list.length}명)</div>
            <div class="s26-list">
              ${list.map((r) => {
                const tc = teamColor(r.Constructor && r.Constructor.name);
                const g = Number(r.grid), pos = Number(r.position), diff = g && pos ? g - pos : 0;
                const dTxt = !g ? "PL" : diff > 0 ? `▲${diff}` : diff < 0 ? `▼${Math.abs(diff)}` : "–";
                const dCol = diff > 0 ? "#22c55e" : diff < 0 ? "#ef4444" : "#94a3b8";
                return `<div class="s26-item" style="--tc:${tc};cursor:default;">
                  <div class="s26-idx" style="flex:0 0 28px;">${esc(r.positionText || pos)}</div>
                  <div class="s26-main"><div class="s26-name">${esc(dName(r.Driver))}</div><div class="s26-sub">${esc((r.Constructor && r.Constructor.name) || "")} · Grid ${g ? "P" + g : "Pit"}</div></div>
                  <div style="font-size:11px;font-weight:800;color:${dCol};width:30px;text-align:center;">${dTxt}</div>
                  <div class="s26-right"><div class="s26-pts" style="font-size:12px;">${esc((r.Time && r.Time.time) || r.status || "-")}</div>${Number(r.points) > 0 ? `<div class="s26-mini" style="color:#38bdf8;font-weight:800;">+${r.points} pts</div>` : ""}</div>
                </div>`;
              }).join("")}
            </div>
          </section>`;
      } else if (sess === "qual") {
        const q = bundle.qualifying;
        if (!q.length) {
          body.innerHTML = `<section class="s26-card"><div class="s26-notice">예선 세부 데이터를 API에서 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div></section>`;
          return;
        }
        const enr = q.map((x) => {
          const best = (x.Q3 && x.Q3.trim()) || (x.Q2 && x.Q2.trim()) || (x.Q1 && x.Q1.trim()) || "";
          const sr = x.Q3 && x.Q3.trim() ? 3 : x.Q2 && x.Q2.trim() ? 2 : 1;
          return { raw: x, best, sec: parseLapSec(best), sr };
        });
        const pole = enr[0], pSec = pole ? pole.sec : null;
        const q3n = Math.min(10, enr.filter((e) => e.sr === 3).length || 10);
        const q2n = Math.max(q3n, enr.filter((e) => e.sr >= 2).length || 16);

        const content = qMode === "sessions"
          ? `<table class="s26-qtable"><thead><tr><th class="l">#</th><th class="l">DRV</th><th>Q1</th><th>Q2</th><th>Q3</th></tr></thead><tbody>
              ${enr.map((e, i) => {
                const cut = i === q3n ? `<tr><td colspan="5"><div class="s26-cut">Q2 탈락 (P${q3n + 1}–P${q2n})</div></td></tr>` : i === q2n ? `<tr><td colspan="5"><div class="s26-cut">Q1 탈락 (P${q2n + 1}–P${enr.length})</div></td></tr>` : "";
                return `${cut}<tr><td class="l" style="font-weight:800;">${e.raw.position}</td><td class="l" style="font-weight:800;">${esc(dCode(e.raw.Driver))}</td><td>${esc(e.raw.Q1 || "-")}</td><td>${esc(e.raw.Q2 || "-")}</td><td style="font-weight:800;">${esc(e.raw.Q3 || "-")}</td></tr>`;
              }).join("")}
            </tbody></table>`
          : `<div class="s26-list">${enr.map((e, i) => {
              const cut = i === q3n ? `<div class="s26-cut">Q2 탈락 (P${q3n + 1}–P${q2n})</div>` : i === q2n ? `<div class="s26-cut">Q1 탈락 (P${q2n + 1}–P${enr.length})</div>` : "";
              const gap = i === 0 ? "POLE" : (pSec !== null && e.sec !== null ? `+${(e.sec - pSec).toFixed(3)}s` : "-");
              return `${cut}<div class="s26-item" style="--tc:${teamColor(e.raw.Constructor && e.raw.Constructor.name)};cursor:default;">
                <div class="s26-idx" style="flex:0 0 28px;">${e.raw.position}</div>
                <div class="s26-main"><div class="s26-name">${esc(dName(e.raw.Driver))} <span class="s26-pill new">Q${e.sr}</span></div><div class="s26-sub">${esc((e.raw.Constructor && e.raw.Constructor.name) || "")}</div></div>
                <div class="s26-right"><div class="s26-pts" style="font-size:12px;">${esc(e.best || "No Time")}</div><div class="s26-mini">${gap}</div></div>
              </div>`;
            }).join("")}</div>`;

        body.innerHTML = `
          <section class="s26-card">
            <div class="s26-era-pill" style="margin-bottom:9px;">⏱️ 2026 POLE POSITION</div>
            <div class="s26-item" style="--tc:${teamColor(pole.raw.Constructor && pole.raw.Constructor.name)};cursor:default;">
              <div class="s26-main"><div class="s26-name">${esc(dName(pole.raw.Driver))}</div><div class="s26-sub">${esc((pole.raw.Constructor && pole.raw.Constructor.name) || "")}</div></div>
              <div class="s26-right"><div class="s26-pts" style="color:#a855f7;">${esc(pole.best || "-")}</div><div class="s26-mini">22대 11팀 그리드</div></div>
            </div>
          </section>
          <section class="s26-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <strong style="font-size:12.5px;">예선 순위표 (${q.length}명)</strong>
              <div style="display:flex;gap:4px;">
                <button type="button" class="s26-chip ${qMode === "summary" ? "active" : ""}" data-qm="summary">요약</button>
                <button type="button" class="s26-chip ${qMode === "sessions" ? "active" : ""}" data-qm="sessions">Q1·Q2·Q3</button>
              </div>
            </div>
            ${content}
          </section>`;
      } else {
        const sp = bundle.sprint;
        if (!sp.length) {
          body.innerHTML = `<section class="s26-card"><div class="s26-notice">2026 스프린트 우승: <strong>${esc(race.sprint || "정보 없음")}</strong> (세부 순위는 API 응답 시 표시됩니다)</div></section>`;
          return;
        }
        body.innerHTML = `
          <section class="s26-card">
            <div class="s26-era-pill" style="margin-bottom:9px;">⚡ 2026 SPRINT RESULTS</div>
            <div class="s26-list">
              ${sp.map((r) => `<div class="s26-item" style="--tc:${teamColor(r.Constructor && r.Constructor.name)};cursor:default;">
                <div class="s26-idx" style="flex:0 0 28px;">${esc(r.positionText || r.position)}</div>
                <div class="s26-main"><div class="s26-name">${esc(dName(r.Driver))}</div><div class="s26-sub">${esc((r.Constructor && r.Constructor.name) || "")}</div></div>
                <div class="s26-right"><div class="s26-pts" style="font-size:12px;">${esc((r.Time && r.Time.time) || r.status || "-")}</div>${Number(r.points) > 0 ? `<div class="s26-mini" style="color:#38bdf8;font-weight:800;">+${r.points} pts</div>` : ""}</div>
              </div>`).join("")}
            </div>
          </section>`;
      }
      body.scrollTop = 0;
    }

    p.addEventListener("click", (e) => {
      const sb = e.target.closest(".s26-stab");
      if (sb) { sess = sb.dataset.s; render(); return; }
      const qm = e.target.closest("[data-qm]");
      if (qm) { qMode = qm.dataset.qm; render(); }
    });

    loadGp2026(race.r).then((data) => {
      if (!document.body.contains(p)) return;
      bundle = data;
      if (data.sprint && data.sprint.length) p.querySelector('[data-s="sprint"]').style.display = "block";
      render();
    });
  }

  // =========================================================================
  // 5. 2026 시즌 허브 전체 화면 (#f1-s26-page)
  // =========================================================================
  let hubPage = null;

  function close2026Hub() {
    closeSubPage();
    if (!hubPage) return;
    const p = hubPage;
    hubPage = null;
    p.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => p.remove(), 270);
  }

  function jumpToOldSeason(yearStr) {
    close2026Hub();
    setTimeout(() => {
      // 기존 시즌 드롭다운이 화면에 있으면 바로 전환
      const sel = Array.from(document.querySelectorAll("select")).find((s) => !s.closest("#f1-s26-page") && s.querySelector(`option[value="${yearStr}"]`));
      if (sel && sel.offsetParent !== null) {
        sel.value = yearStr;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
      // 시즌 목록 화면이면 해당 연도 카드 클릭
      const cards = Array.from(document.querySelectorAll("button, article, div, li")).filter((el) => {
        if (el.closest("#f1-s26-page") || el.classList.contains("s26-dir-card")) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 120 || r.height < 48 || r.height > 260) return false;
        const txt = (el.innerText || "").trim();
        return txt.startsWith(yearStr) && txt.length < 180;
      });
      if (cards.length) cards[cards.length - 1].click();
    }, 120);
  }

  function open2026Hub(initialTab = "tracks") {
    injectStyles();
    if (hubPage) hubPage.remove();
    document.body.style.overflow = "hidden";

    const yearOpts = [`<option value="2026" selected>2026 시즌</option>`];
    for (let y = 2025; y >= 2000; y--) yearOpts.push(`<option value="${y}">${y} 시즌</option>`);

    const p = document.createElement("div");
    p.id = "f1-s26-page";
    p.innerHTML = `
      <header class="s26-header">
        <button type="button" class="s26-btn s26-hub-back">← 시즌 목록</button>
        <select class="s26-select" aria-label="시즌 이동">${yearOpts.join("")}</select>
        <span class="s26-era-pill">FINAL</span>
      </header>
      <main class="s26-scroll">
        <section class="s26-card">
          <div class="s26-hero-top">
            <div style="display:flex;align-items:center;gap:9px;">
              <span class="s26-hero-yr">2026</span>
              <span class="s26-era-pill">ACTIVE AERO (26~)</span>
            </div>
            <span class="s26-pill new">23R · 11 TEAMS</span>
          </div>
          <div class="s26-hero-sub">1.6L V6 50:50 하이브리드 · 액티브 에어로 · 아우디·캐딜락 신규 합류 (사우디 취소 · 바레인→세팡 대체 · 마드링 개장)</div>
          <div class="s26-hero-stats">
            <div class="s26-stat"><div class="s26-stat-k">WDC 챔피언</div><div class="s26-stat-v">Kimi Antonelli</div><div class="s26-stat-s">442 pts · 10승</div></div>
            <div class="s26-stat"><div class="s26-stat-k">WCC 챔피언</div><div class="s26-stat-v">Mercedes</div><div class="s26-stat-s">736 pts · 9회</div></div>
            <div class="s26-stat"><div class="s26-stat-k">총 라운드</div><div class="s26-stat-v">23 Rounds</div><div class="s26-stat-s">스프린트 6회</div></div>
          </div>
        </section>

        <section class="s26-menu-grid">
          <button type="button" class="s26-mcard" data-tab="tracks"><div class="s26-mc-top"><span class="s26-mc-ico">🗺️</span><span class="s26-mc-cnt">23</span></div><div class="s26-mc-t">트랙</div><div class="s26-mc-d">마드링·세팡 포함 GPS</div></button>
          <button type="button" class="s26-mcard" data-tab="cars"><div class="s26-mc-top"><span class="s26-mc-ico">🏎️</span><span class="s26-mc-cnt">11</span></div><div class="s26-mc-t">차량</div><div class="s26-mc-d">아우디·캐딜락 11팀</div></button>
          <button type="button" class="s26-mcard" data-tab="drivers"><div class="s26-mc-top"><span class="s26-mc-ico">🪖</span><span class="s26-mc-cnt">25</span></div><div class="s26-mc-t">드라이버</div><div class="s26-mc-d">WDC 최종 포인트</div></button>
          <button type="button" class="s26-mcard" data-tab="gp"><div class="s26-mc-top"><span class="s26-mc-ico">🏁</span><span class="s26-mc-cnt">23</span></div><div class="s26-mc-t">GP 기록</div><div class="s26-mc-d">결승·예선·스프린트</div></button>
        </section>

        <nav class="s26-tabs">
          <button type="button" class="s26-tab" data-tab="tracks">트랙</button>
          <button type="button" class="s26-tab" data-tab="cars">차량</button>
          <button type="button" class="s26-tab" data-tab="drivers">드라이버</button>
          <button type="button" class="s26-tab" data-tab="gp">GP 기록</button>
        </nav>

        <section class="s26-list-wrap"></section>
      </main>
    `;

    const listWrap = p.querySelector(".s26-list-wrap");
    let activeTab = initialTab;

    function renderTab() {
      p.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("active", el.dataset.tab === activeTab));

      if (activeTab === "tracks") {
        listWrap.innerHTML = `<div class="s26-list">${RACES_2026.map((r, i) => `
          <button type="button" class="s26-item" style="--tc:${teamColor(r.team)};" data-open-track="${i}">
            <div class="s26-idx">R${String(r.r).padStart(2, "0")}</div>
            <div class="s26-main">
              <div class="s26-name">${esc(r.circuit)} ${r.geo === "es-2026" ? `<span class="s26-pill new">NEW</span>` : r.geo === "my-1999" ? `<span class="s26-pill">대체복귀</span>` : ""}</div>
              <div class="s26-sub">${esc(r.loc)} · ${esc(r.len)} · ${r.turns}코너</div>
            </div>
            <div class="s26-right"><div class="s26-pts" style="font-size:12px;">🏆 ${esc(r.winner.split(" ").pop())}</div><div class="s26-mini">GPS 보기 →</div></div>
          </button>`).join("")}</div>`;
      } else if (activeTab === "cars") {
        listWrap.innerHTML = `<div class="s26-list">${CARS_2026.map((c, i) => `
          <button type="button" class="s26-item" style="--tc:${c.color};" data-open-car="${i}">
            <div class="s26-idx">P${c.pos}</div>
            <div class="s26-main">
              <div class="s26-name">${esc(c.team)} · ${esc(c.chassis)} ${(c.team === "Audi" || c.team === "Cadillac") ? `<span class="s26-pill new">2026 NEW</span>` : ""}</div>
              <div class="s26-sub">${esc(c.pu)} · ${esc(c.drivers)}</div>
            </div>
            <div class="s26-right"><div class="s26-pts">${c.pts}</div><div class="s26-mini">pts · 실사 →</div></div>
          </button>`).join("")}</div>`;
      } else if (activeTab === "drivers") {
        listWrap.innerHTML = `<div class="s26-list">${DRIVERS_2026.map((d) => `
          <div class="s26-item" style="--tc:${teamColor(d.team)};cursor:default;">
            <div class="s26-idx">${d.pos}</div>
            <div class="s26-main">
              <div class="s26-name">#${d.num} ${esc(d.name)} ${d.pos === 1 ? `<span class="s26-pill">👑 WDC</span>` : d.wins > 0 ? `<span class="s26-pill new">${d.wins}승</span>` : ""}</div>
              <div class="s26-sub">${esc(d.team)} (${d.nat}) · ${esc(d.note)}</div>
            </div>
            <div class="s26-right"><div class="s26-pts">${d.pts}</div><div class="s26-mini">pts</div></div>
          </div>`).join("")}</div>`;
      } else {
        listWrap.innerHTML = `
          <div class="s26-notice" style="margin-bottom:9px;">각 라운드를 탭하면 2026 공식 <strong>결승 · 예선(Q1/Q2/Q3) · 스프린트</strong> 순위표를 볼 수 있습니다. (사우디 GP는 취소되어 총 23전 진행)</div>
          <div class="s26-list">${RACES_2026.map((r, i) => `
          <button type="button" class="s26-item" style="--tc:${teamColor(r.team)};" data-open-gp="${i}">
            <div class="s26-idx">R${String(r.r).padStart(2, "0")}</div>
            <div class="s26-main">
              <div class="s26-name">${esc(r.gp)} ${r.sprint ? `<span class="s26-pill">⚡ 스프린트</span>` : ""}</div>
              <div class="s26-sub">${esc(r.date)} · ${esc(r.circuit)}</div>
            </div>
            <div class="s26-right"><div class="s26-pts" style="font-size:12px;">🏆 ${esc(r.winner.split(" ").pop())}</div><div class="s26-mini">${esc(r.team)}</div></div>
          </button>`).join("")}</div>`;
      }
    }

    p.querySelector(".s26-hub-back").addEventListener("click", close2026Hub);
    p.querySelector(".s26-select").addEventListener("change", (e) => {
      if (e.target.value !== "2026") jumpToOldSeason(e.target.value);
    });
    p.addEventListener("click", (e) => {
      const tb = e.target.closest("[data-tab]");
      if (tb) { activeTab = tb.dataset.tab; renderTab(); return; }
      const tr = e.target.closest("[data-open-track]");
      if (tr) { openTrackDetail(RACES_2026[Number(tr.dataset.openTrack)]); return; }
      const cr = e.target.closest("[data-open-car]");
      if (cr) { openCarDetail(CARS_2026[Number(cr.dataset.openCar)]); return; }
      const gp = e.target.closest("[data-open-gp]");
      if (gp) { openGpDetail(RACES_2026[Number(gp.dataset.openGp)]); }
    });

    document.body.appendChild(p);
    hubPage = p;
    renderTab();
    requestAnimationFrame(() => p.classList.add("open"));
  }

  // =========================================================================
  // 6. 기존 앱 메인 화면(시즌 목록 + 상단 드롭다운 + 타이틀)에 2026 자동 통합
  // =========================================================================
  function updateTitleYearRange() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest("#f1-s26-page, #f1-s26-sub, script, style")) continue;
      if (/2000\s*[–\-~]\s*2025/.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/2000(\s*[–\-~]\s*)2025/g, "2000$12026");
      }
    }
  }

  function enhanceSeasonSelects() {
    const selects = document.querySelectorAll("select");
    for (const sel of selects) {
      if (sel.closest("#f1-s26-page, #f1-s26-sub")) continue;
      if (sel.dataset.s26Wired) continue;
      const has2025 = Boolean(sel.querySelector('option[value="2025"]'));
      const has2000 = Boolean(sel.querySelector('option[value="2000"]'));
      if (!has2025 || !has2000) continue;

      sel.dataset.s26Wired = "1";
      sel.dataset.s26Prev = sel.value || "2025";
      if (!sel.querySelector('option[value="2026"]')) {
        const opt = document.createElement("option");
        opt.value = "2026";
        opt.textContent = "2026 시즌";
        sel.insertBefore(opt, sel.firstChild);
      }
      sel.addEventListener(
        "change",
        (e) => {
          if (sel.value === "2026") {
            e.stopImmediatePropagation();
            sel.value = sel.dataset.s26Prev || "2025";
            open2026Hub("tracks");
          } else {
            sel.dataset.s26Prev = sel.value;
          }
        },
        true
      );
    }
  }

  function buildDirectoryCard() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "s26-dir-card";
    btn.innerHTML = `
      <div class="s26-dc-top">
        <span class="s26-dc-year">2026</span>
        <div class="s26-dc-badges">
          <span class="s26-dc-new">NEW</span>
          <span class="s26-dc-era">ACTIVE AERO (26~)</span>
        </div>
      </div>
      <div class="s26-dc-desc">1.6L V6 50:50 하이브리드 · 액티브 에어로 · 11개 팀 (아우디·캐딜락 합류)</div>
      <div class="s26-dc-meta">
        <div class="s26-dc-box"><div class="s26-dc-k">WDC 챔피언</div><div class="s26-dc-v">Kimi Antonelli</div></div>
        <div class="s26-dc-box"><div class="s26-dc-k">WCC 챔피언</div><div class="s26-dc-v">Mercedes</div></div>
        <div class="s26-dc-box"><div class="s26-dc-k">라운드 / 팀</div><div class="s26-dc-v">23R · 11팀</div></div>
      </div>
    `;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      open2026Hub("tracks");
    });
    return btn;
  }

  function shouldShow2026InDirectory() {
    const searchInput = Array.from(document.querySelectorAll('input[type="search"], input[type="text"], input:not([type])')).find(
      (i) => !i.closest("#f1-s26-page, #f1-s26-sub") && i.offsetParent !== null
    );
    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      const hay = "2026 active aero 액티브 에어로 kimi antonelli 키미 안토넬리 mercedes 메르세데스 w17 audi 아우디 r26 cadillac 캐딜락 mac-26 madring 마드링 마드리드 sepang 세팡 ferrari sf-26 red bull rb22 mclaren mcl40";
      if (!hay.includes(q)) return false;
    }
    const activeFilter = Array.from(document.querySelectorAll('button.active, [aria-pressed="true"], [aria-selected="true"]')).find((el) => {
      if (el.closest("#f1-s26-page, #f1-s26-sub")) return false;
      const t = (el.innerText || "").trim();
      return /^(V10|V8|Hybrid|Ground Effect)/i.test(t);
    });
    if (activeFilter) return false;
    return true;
  }

  function inject2026DirectoryCard() {
    // 2025, 2024, 2023 등 시즌 카드들이 모여 있는 부모 컨테이너 자동 탐지
    const candidates = Array.from(document.querySelectorAll("div, section, ul, main"));
    let container = null;
    let firstYear = 2025;

    for (const el of candidates) {
      if (el.closest("#f1-s26-page, #f1-s26-sub")) continue;
      const kids = Array.from(el.children).filter((c) => !c.classList.contains("s26-dir-card") && c.tagName !== "OPTION");
      if (kids.length < 4) continue;
      let yearHits = 0;
      let firstFound = null;
      for (const k of kids) {
        const m = (k.innerText || "").match(/\b(200[0-9]|201[0-9]|202[0-5])\b/);
        if (m) {
          yearHits++;
          if (firstFound === null) firstFound = Number(m[1]);
        }
      }
      if (yearHits >= Math.min(4, kids.length) && kids.some((k) => /\b2025\b/.test(k.innerText || ""))) {
        // 더 안쪽의 정확한 리스트 컨테이너 우선
        if (!container || container.contains(el)) {
          container = el;
          firstYear = firstFound || 2025;
        }
      }
    }

    const existing = document.querySelector(".s26-dir-card");
    if (!container || !shouldShow2026InDirectory()) {
      if (existing) existing.remove();
      return;
    }

    const card = existing || buildDirectoryCard();
    if (firstYear >= 2020) {
      if (container.firstElementChild !== card) container.insertBefore(card, container.firstElementChild);
    } else {
      if (container.lastElementChild !== card) container.appendChild(card);
    }
  }

  let syncTid = null;
  function scheduleSync() {
    clearTimeout(syncTid);
    syncTid = setTimeout(() => {
      updateTitleYearRange();
      enhanceSeasonSelects();
      inject2026DirectoryCard();
    }, 60);
  }

  function init() {
    injectStyles();
    scheduleSync();
    setTimeout(loadGeoJson, 500);

    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.target && m.target.closest && m.target.closest("#f1-s26-page, #f1-s26-sub")) continue;
        scheduleSync();
        break;
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("input", scheduleSync, true);
    document.addEventListener("click", scheduleSync, true);
  }

  window.F1Season2026 = { open: open2026Hub, close: close2026Hub, races: RACES_2026, cars: CARS_2026, drivers: DRIVERS_2026 };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
