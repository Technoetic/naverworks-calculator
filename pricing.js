// 네이버웍스 단가 — 변경 시 이 파일만 수정. 출처: [[네이버웍스 DHIS 도입 제안]] (2026-06 검증).
// 전역 로드용 (ES module import 미사용 — file:// CORS 회피).
const PRICING = {
  asOf: "2026-06",
  vatRate: 0.10,
  plans: {
    standard: { label: "Standard", monthly: 7000, mail: true },
    lite:     { label: "Lite",     monthly: 0,    mail: false, note: "단가 견적 재확정 필요" },
    free:     { label: "Free",     monthly: 0,    mail: false, note: "30명 한도·메일 없음" },
  },
  addons: {
    ai:        { label: "AI 스튜디오",        monthly: 9000 },
    archiving: { label: "메일 아카이빙(10년)", monthly: 2500 },
  },
};
