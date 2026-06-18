// calculator.js — 계산 도메인(QuoteCalculator) + DOM 바인딩(QuoteUI). PRICING 전역 의존.
// 브라우저 <script> 로드 시 전역으로 노출됨(file:// 직접 실행). node 검증은 tests.js 주석 참조.
class QuoteCalculator {
  constructor(pricing) { this.p = pricing; }

  static won(n) { return Math.round(n).toLocaleString("ko-KR"); }

  compute(input) {
    const { counts, addons, vatIncluded } = input;
    const plans = this.p.plans;
    const breakdown = [];

    let totalSeats = 0;
    let paidSeats = 0;
    let monthly = 0;

    for (const key of Object.keys(plans)) {
      const plan = plans[key];
      const count = Number(counts[key]) || 0;
      const subtotal = count * plan.monthly;
      totalSeats += count;
      if (plan.mail) paidSeats += count;
      monthly += subtotal;
      breakdown.push({ key, label: plan.label, count, unit: plan.monthly, subtotal });
    }

    for (const key of Object.keys(this.p.addons)) {
      if (!addons[key]) continue;
      const addon = this.p.addons[key];
      const subtotal = paidSeats * addon.monthly;
      monthly += subtotal;
      breakdown.push({ key, label: addon.label, count: paidSeats, unit: addon.monthly, subtotal });
    }

    if (vatIncluded) monthly = Math.round(monthly * (1 + this.p.vatRate));

    const annual = monthly * 12;
    const perCapita = totalSeats > 0 ? monthly / totalSeats : 0;

    return { monthlyTotal: monthly, annualTotal: annual, perCapita, paidSeats, totalSeats, breakdown };
  }
}

class QuoteUI {
  constructor(calculator) {
    this.calc = calculator;
    this.ids = {
      counts: { standard: "cnt-standard", lite: "cnt-lite", free: "cnt-free" },
      addons: { ai: "addon-ai", archiving: "addon-archiving" },
      vat: "vat-toggle",
    };
  }

  init() {
    const el = (id) => document.getElementById(id);
    this.el = el;
    // 입력 변경 시 즉시 재계산 (동기)
    const inputs = [
      ...Object.values(this.ids.counts),
      ...Object.values(this.ids.addons),
      this.ids.vat,
    ].map(el);
    inputs.forEach((node) => node.addEventListener("input", () => this.render()));
    el("btn-print").addEventListener("click", () => window.print());
    el("footnote").textContent =
      `단가 기준 ${this.calc.p.asOf} · VAT 별도 · Lite 단가 견적 재확정 필요 · 결재/근태 미포함`;
    this.render();
  }

  readInput() {
    const el = this.el;
    return {
      counts: {
        standard: Number(el(this.ids.counts.standard).value) || 0,
        lite: Number(el(this.ids.counts.lite).value) || 0,
        free: Number(el(this.ids.counts.free).value) || 0,
      },
      addons: {
        ai: el(this.ids.addons.ai).checked,
        archiving: el(this.ids.addons.archiving).checked,
      },
      vatIncluded: el(this.ids.vat).checked,
    };
  }

  warnings(input) {
    const w = [];
    if (input.counts.free > 30) w.push("⚠️ Free는 30명 한도입니다. 초과분은 등급을 조정하세요.");
    if (input.counts.lite > 0) w.push("⚠️ Lite 단가는 미확정(0 가정) — 견적 재확정 필요.");
    return w;
  }

  render() {
    const el = this.el;
    const input = this.readInput();
    const r = this.calc.compute(input);
    const won = QuoteCalculator.won;

    el("out-monthly").textContent = won(r.monthlyTotal) + " 원";
    el("out-annual").textContent = won(r.annualTotal) + " 원";
    el("out-percapita").textContent = won(r.perCapita) + " 원";

    el("out-breakdown").innerHTML = r.breakdown
      .filter((row) => row.count > 0)
      .map((row) =>
        `<tr><td>${row.label}</td><td>${won(row.count)}</td><td>${won(row.unit)}</td><td>${won(row.subtotal)}</td></tr>`)
      .join("") || `<tr><td colspan="4" class="empty">인원을 입력하세요</td></tr>`;

    const w = this.warnings(input);
    el("out-warnings").innerHTML = w.map((m) => `<div class="warn">${m}</div>`).join("");
  }
}

// 초기화 — DOM 로드 후
document.addEventListener("DOMContentLoaded", () => {
  new QuoteUI(new QuoteCalculator(PRICING)).init();
});
