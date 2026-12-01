// C1-U4 도함수의 응용 · 레슨 3: 국소 선형 근사 (AI★)
// 카드형(2026-12): 확대 관찰 → 접선 = 근사식 → 숫자 표 → 오차가 h²인 이유(유도) → 미분 표기 → 과대·과소 → 오차 전파 순서.
// 범위: 1차(접선) 근사. 오목·볼록의 체계적인 분석은 c1u5-02, 2차 이상의 근사(테일러)는 뒤 단원에서 다룬다.
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const r6 = x => String(+x.toFixed(6));
const sci = x => (Math.abs(x) < 1e-12 ? '0' : x.toExponential(2).replace(/e([+-])(\d+)/, (_, s, d) => ` \\times 10^{${s === '-' ? '-' : ''}${d}}`));

const FUNCS = {
  sqrt: { name: '√x, a = 4', f: Math.sqrt, a: 4, w0: 4, note: 'f″(4)/2 = −1/64 ≈ −0.0156' },
  exp: { name: 'eˣ, a = 0', f: Math.exp, a: 0, w0: 2.5, note: 'f″(0)/2 = 0.5' },
  sin: { name: 'sin x, a = 0', f: Math.sin, a: 0, w0: 3, note: 'f″(0) = 0 이라 오차가 h³ 처럼 더 빨리 줄어듭니다' },
  ln: { name: 'ln x, a = 1', f: Math.log, a: 1, w0: 0.9, note: 'f″(1)/2 = −0.5' },
};
const ASPECT = 360 / 520;

function linDraw(g, s) {
  const F = FUNCS[s.which], a = F.a, fa = F.f(a), m = dfdx(F.f, a), w = F.w0 / 2 ** s.z;
  const Lin = x => fa + m * (x - a);
  g.fn(F.f, COL.f, 2.5);
  g.line(a, fa, m, COL.tan, 2);
  g.dot(a, fa, COL.f, 5);
  const x = a + s.t * w, h = x - a, fx = F.f(x), lx = Lin(x), err = fx - lx;
  g.segment(x, fx, x, lx, COL.df, 3);
  g.dot(x, fx, COL.f, 5); g.dot(x, lx, COL.tan, 5);
  return `확대 ×${fmt(2 ** s.z, 0)} · h = x − a = ${fmt(h, 5)}<br>
    ${c(COL.f, `f(x) = ${fmt(fx, 6)}`)} · ${c(COL.tan, `L(x) = ${fmt(lx, 6)}`)}<br>
    ${c(COL.df, `오차 = ${Math.abs(err) < 1e-12 ? '0' : err.toExponential(2)}`)}${Math.abs(h) > 1e-9 ? ` · 오차/h² = ${fmt(err / (h * h), 4)}` : ''}<br><span class="muted">${F.note}</span>`;
}

const zoomMount = el => createGraph(el, { state: { which: 'sqrt', z: 0, t: 0.7 },
  controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
    <label class="row">확대 <input type="range" min="0" max="10" step="0.1" data-s="z"></label>
    <label class="row">x 위치 <input type="range" min="-1" max="1" step="0.01" data-s="t"></label>`,
  view: s => { const F = FUNCS[s.which], w = F.w0 / 2 ** s.z, cy = F.f(F.a); return { x: [F.a - w, F.a + w], y: [cy - w * ASPECT, cy + w * ASPECT] }; },
  draw: linDraw });

// ---------- 숫자로 먼저: √x, a = 4 ----------
const Lsq = x => 2 + (x - 4) / 4;
const XS = [4.1, 4.5, 5, 6, 9];
const sqTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>${c(COL.tan, '근삿값 $L(x)$')}</th>${XS.map(x => `<td>${r6(Lsq(x))}</td>`).join('')}</tr>
  <tr><th>${c(COL.f, '실제 $\\sqrt{x}$')}</th>${XS.map(x => `<td>${r6(Math.sqrt(x))}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, '오차 $L(x) - \\sqrt{x}$')}</th>${XS.map(x => `<td>${r6(Lsq(x) - Math.sqrt(x))}</td>`).join('')}</tr></table>`;
const HS = [1, 0.1, 0.01, 0.001];
const E = h => Math.sqrt(4 + h) - Lsq(4 + h); // 실제 − 근사
const errTable = `<table class="numtab">
  <tr><th>$h$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, '오차 $\\sqrt{4+h} - L(4+h)$')}</th>${HS.map(h => `<td>$${sci(E(h))}$</td>`).join('')}</tr>
  <tr><th>오차 ÷ $h$</th>${HS.map(h => `<td>${r6(E(h) / h)}</td>`).join('')}</tr>
  <tr><th>오차 ÷ $h^2$</th>${HS.map(h => `<td>${r6(E(h) / (h * h))}</td>`).join('')}</tr></table>`;

// ---------- dy 와 Δy: f(x) = x², a = 1 ----------
const sq = x => x * x;
function dyDraw(g, s) {
  const a = 1, dx = s.dx, fa = 1, dy = 2 * dx, Dy = sq(a + dx) - fa;
  g.fn(sq, COL.f, 2.5);
  g.line(a, fa, 2, COL.tan, 2);
  g.segment(a, fa, a + dx, fa, COL.gray, 2, [3, 3]);
  g.segment(a + dx, fa, a + dx, fa + dy, COL.tan, 4);
  g.segment(a + dx + 0.04, fa, a + dx + 0.04, fa + Dy, COL.df, 4);
  g.dot(a, fa, COL.f, 5); g.dot(a + dx, fa + Dy, COL.f, 5); g.dot(a + dx, fa + dy, COL.tan, 5);
  return `${c(COL.gray, `$dx = ${fmt(dx, 3)}$`)}<br>${c(COL.tan, `$dy = f'(1)\\,dx = ${fmt(dy, 4)}$`)} (접선을 따라 오른 높이)<br>
    ${c(COL.df, `$\\Delta y = f(1 + dx) - f(1) = ${fmt(Dy, 4)}$`)} (곡선이 실제로 오른 높이)<br><span class="muted">차이 $\\Delta y - dy = (dx)^2 = ${fmt(Dy - dy, 4)}$</span>`;
}

// ---------- 과대·과소: 곡선과 접선 사이를 칠한다 ----------
const BEND = {
  sqrt: { name: '√x, a = 4', f: Math.sqrt, a: 4, x: [0, 9], y: [-0.5, 4] },
  exp: { name: 'eˣ, a = 0', f: Math.exp, a: 0, x: [-2.5, 2], y: [-0.5, 5] },
  ln: { name: 'ln x, a = 1', f: Math.log, a: 1, x: [0.05, 4], y: [-2.5, 2.5] },
  sq: { name: 'x², a = 1', f: sq, a: 1, x: [-1.5, 3], y: [-1, 5] },
};
let bendKey = 'sqrt';
function bendDraw(g, s) {
  const B = BEND[s.which], a = B.a, fa = B.f(a), m = dfdx(B.f, a), L = x => fa + m * (x - a);
  g.fillBetween(B.f, L, B.x[0], B.x[1], PAL.orangeSoft);
  g.fn(B.f, COL.f, 2.5);
  g.line(a, fa, m, COL.tan, 2);
  g.dot(a, fa, COL.f, 5);
  const above = L(a + 0.5) > B.f(a + 0.5);
  return `${c(COL.tan, '접선')}이 ${c(COL.f, '곡선')}보다 <b>${above ? '위' : '아래'}</b>에 있습니다.<br>근삿값은 실제값보다 ${above ? '<b>크다</b> (과대추정)' : '<b>작다</b> (과소추정)'}.`;
}

const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['$\\sqrt{4.1}$ 을 어림할 때 $a = 4.1$ 이 아니라 $a = 4$ 에서 선형 근사를 만드는 이유는?',
    '$f(a)$ 와 $f\'(a)$ 를 정확히 알 수 있으면서 4.1에 가까운 점이 4이기 때문',
    ['$a$ 는 항상 정수여야 하기 때문', '4에서 오차가 0이기 때문에 어디서나 오차가 0이 되므로', '$a$ 가 $x$ 보다 작아야 하기 때문'],
    '근사식 $f(a) + f\'(a)(x - a)$ 를 계산하려면 $f(a)$ 와 $f\'(a)$ 를 알아야 합니다. $\\sqrt{4.1}$ 은 모르는 값이라 $a = 4.1$ 로는 쓸 수 없습니다. 오차는 대략 $(x - a)^2$ 에 비례하므로, 값을 아는 점 중 $x$ 에 가장 가까운 점을 고릅니다.'],
  ['접선으로 어림할 때 $h = x - a$ 를 10배 줄이면 오차가 약 100배 줄어드는 이유는?',
    '접선은 기울기까지 맞춘 직선이라, 남은 오차는 기울기가 변하는 정도($f\'\'$)에서만 생기고 그 크기가 $h^2$ 에 비례하기 때문',
    ['오차는 항상 $h$ 에 비례하기 때문', '$h$ 가 작으면 곡선이 직선이 되기 때문에 오차가 0이므로', '계산기의 반올림 때문'],
    '구간 위에서 곡선의 기울기는 $f\'(a)$ 에서 약 $f\'\'(a)h$ 만큼 벗어나고, 그 벗어남이 길이 $h$ 에 걸쳐 쌓이므로 오차 $\\approx \\frac{f\'\'(a)}{2}h^2$ 입니다. $h$ 가 $\\frac1{10}$ 이면 $h^2$ 은 $\\frac1{100}$ 입니다.'],
  ['$\\sqrt{x}$ 의 $x = 4$ 에서의 선형 근사가 항상 조금 큰 값(과대추정)을 주는 이유는?',
    '$\\sqrt{x}$ 는 기울기가 점점 줄어드는 곡선이라, 접선보다 아래로 휘어 있기 때문',
    ['접선은 어떤 곡선에서나 항상 곡선보다 위에 있기 때문', '$\\sqrt{x}$ 가 증가함수이기 때문', '$f\'(4) = \\frac14$ 가 양수이기 때문'],
    '기울기 $\\frac{1}{2\\sqrt x}$ 가 $x$ 가 커질수록 줄어듭니다($f\'\' \\lt 0$). 그래서 곡선은 접선에서 아래로 처지고, 접선 값이 실제보다 큽니다. 증가 여부나 기울기의 부호는 과대·과소와 상관없습니다. $e^x$ 도 증가함수지만 과소추정입니다.'],
  ['미분 표기 $dy = f\'(a)\\,dx$ 가 실제 변화량 $\\Delta y$ 와 다른 이유는?',
    '$dy$ 는 접선을 따라 잰 변화량이고, $\\Delta y$ 는 곡선을 따라 잰 실제 변화량이기 때문',
    ['$dy$ 는 항상 $\\Delta y$ 보다 크기 때문', '$dx$ 와 $\\Delta x$ 가 다른 값이기 때문', '$dy$ 는 극한값이라 0이기 때문'],
    '$dx = \\Delta x$ 로 같게 잡아도, $dy$ 는 접선이 오른 높이이고 $\\Delta y$ 는 곡선이 오른 높이입니다. 둘의 차이가 선형 근사의 오차이고 $dx$ 가 작을수록 $(dx)^2$ 처럼 빨리 작아집니다.'],
];

const generators = [
  rng => { // 제곱근 어림
    const n = randInt(rng, 3, 10), d = pick(rng, [-2, -1, 1, 2, 3]), N = n * n + d, est = n + d / (2 * n);
    return {
      kind: 'numeric', answer: est, tol: 1e-3, expected: est.toFixed(4),
      prompt: `$f(x) = \\sqrt x$ 의 $x = ${n * n}$ 에서의 선형 근사로 $\\sqrt{${N}}$ 을 어림하면? <span class="muted">(소수 셋째 자리까지)</span>`,
      hints: [`$L(x) = f(${n * n}) + f'(${n * n})(x - ${n * n})$, $f'(x) = \\dfrac{1}{2\\sqrt x}$`, `$f(${n * n}) = ${n}$, $f'(${n * n}) = \\dfrac{1}{${2 * n}}$`],
      solution: `$L(${N}) = ${n} ${d < 0 ? '-' : '+'} \\dfrac{${Math.abs(d)}}{${2 * n}} \\approx ${fmt(est, 4)}$ (실제 $\\sqrt{${N}} \\approx ${fmt(Math.sqrt(N), 4)}$)`,
    };
  },
  rng => { // x^3 근처 값
    const a = pick(rng, [1, 2, -1, 3]), h = pick(rng, [0.1, -0.1, 0.05, 0.2, -0.05]), L = a ** 3 + 3 * a * a * h;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: L.toFixed(4),
      prompt: `$f(x) = x^3$ 의 $x = ${a}$ 에서의 접선(선형 근사)으로 $f(${fmt(a + h, 3)})$ 을 어림한 값은?`,
      hints: ['$L(a + h) = f(a) + f\'(a)\\,h$', `$f(${a}) = ${a ** 3}$, $f'(${a}) = ${3 * a * a}$, $h = ${h}$`],
      solution: `$${a ** 3} + ${3 * a * a}\\cdot(${h}) = ${fmt(L, 4)}$ (실제 $${fmt((a + h) ** 3, 6)}$)`,
    };
  },
  rng => { // 과대·과소
    const cases = [
      { tex: '\\sqrt{x},\\ a = 4', ans: 0, why: '$f\'\' \\lt 0$ (위로 볼록)' }, { tex: 'e^x,\\ a = 0', ans: 1, why: '$f\'\' > 0$ (아래로 볼록)' },
      { tex: '\\ln x,\\ a = 1', ans: 0, why: '$f\'\' = -1/x^2 \\lt 0$' }, { tex: 'x^2,\\ a = 3', ans: 1, why: '$f\'\' = 2 > 0$' },
      { tex: '\\dfrac1x,\\ a = 2', ans: 1, why: '$f\'\' = 2/x^3 > 0$' }, { tex: 'x^3,\\ a = -1', ans: 0, why: '$f\'\' = 6x \\lt 0$' },
      { tex: '\\sin x,\\ a = \\frac{\\pi}{2}', ans: 0, why: '$f\'\' = -\\sin x \\lt 0$' },
    ];
    const cs = pick(rng, cases);
    const choices = ['과대추정 (근삿값 > 실제값)', '과소추정 (근삿값 < 실제값)'];
    return {
      kind: 'choice', choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: `$f(x) = ${cs.tex}$ 에서의 선형 근사로 $a$ 근처의 값을 어림하면?`,
      hints: ['곡선이 접선보다 아래에 있으면 접선 값이 더 크고(과대), 위에 있으면 더 작습니다(과소).', '이계도함수의 부호(볼록한 방향)를 보세요.'],
      solution: `${cs.why} 이므로 곡선이 접선의 ${cs.ans ? '위' : '아래'}에 있어 ${choices[cs.ans].split(' ')[0]}합니다.`,
    };
  },
  rng => { // 미분소로 오차 어림
    const s = randInt(rng, 2, 10), ds = pick(rng, [0.1, 0.01, 0.2, 0.05]), dV = 3 * s * s * ds;
    return {
      kind: 'numeric', answer: dV, tol: 1e-3, expected: dV.toFixed(4),
      prompt: `정육면체의 한 변을 ${s} cm 로 재었는데 측정 오차가 최대 ${ds} cm 입니다. 미분 $dV = V'(s)\\,ds$ 로 어림한 부피의 최대 오차는? <span class="muted">(cm³)</span>`,
      hints: ['$V = s^3$, $V\'(s) = 3s^2$', `$dV = 3\\cdot ${s}^2\\cdot ${ds}$`],
      solution: `$dV = 3\\cdot ${s * s}\\cdot ${ds} = ${fmt(dV, 4)}$ cm³`,
    };
  },
  rng => { // 여러 단계: 세제곱근 어림
    const n = pick(rng, [2, 3, 4, 5]), d = pick(rng, [-2, -1, 1, 2, 3]), N = n ** 3 + d, est = n + d / (3 * n * n);
    return {
      kind: 'numeric', answer: est, tol: 1e-3, expected: est.toFixed(4),
      prompt: `선형 근사로 $\\sqrt[3]{${N}}$ 을 어림하면? <span class="muted">(소수 셋째 자리까지)</span>`,
      hints: [
        `1단계: 세제곱근을 정확히 아는 가까운 점을 고릅니다. $${n}^3 = ${n ** 3}$ 이므로 $a = ${n ** 3}$.`,
        `2단계: $f(x) = x^{1/3}$, $f'(x) = \\dfrac{1}{3x^{2/3}}$ 이므로 $f(${n ** 3}) = ${n}$, $f'(${n ** 3}) = \\dfrac{1}{3\\cdot ${n * n}} = \\dfrac{1}{${3 * n * n}}$.`,
        `3단계: $L(${N}) = ${n} + \\dfrac{1}{${3 * n * n}}\\cdot(${d})$.`,
      ],
      solution: `$L(${N}) = ${n} ${d < 0 ? '-' : '+'} \\dfrac{${Math.abs(d)}}{${3 * n * n}} \\approx ${fmt(est, 4)}$ (실제 $\\sqrt[3]{${N}} \\approx ${fmt(Math.cbrt(N), 4)}$)`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['선형 근사는 "한 점에서 높이와 기울기를 맞춘 직선"이라는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u4-03',
  title: '국소 선형 근사',
  skill: 'c1u4.linearization',
  cards: [
    { tag: '생각해 보기', title: '계산기 없이 √4.1',
      html: `<p>계산기 없이 $\\sqrt{4.1}$ 을 소수 셋째 자리까지 어림할 수 있을까요? $\\sqrt{4} = 2$ 라는 것은 알고, 4.1은 4보다 아주 조금 큽니다. 그러니 답은 2보다 "아주 조금" 큰 수일 텐데, 그 "아주 조금"이 얼마인지가 문제입니다.</p>
        <p>힌트가 하나 있습니다. 지난 단원에서 매끄러운 곡선을 한 점 주변에서 크게 확대하면 직선처럼 보인다는 것을 봤습니다. 그 직선이 바로 접선이고, 접선은 1차식이라 계산이 쉽습니다.</p>
        <p>이번 레슨은 이 생각을 끝까지 밀고 갑니다. 어려운 함수를 한 점 근처에서 직선으로 바꿔 계산하고, 그 근사가 얼마나 정확한지까지 따져 봅니다.</p>` },

    { tag: '왜 필요한가', title: '곡선은 어렵고 직선은 쉽다',
      html: `<p>$\\sqrt{x}$, $e^x$, $\\sin x$ 같은 함수는 손으로 값을 계산하기 어렵습니다. 반면 $2 + \\frac14(x - 4)$ 같은 1차식은 덧셈과 곱셈만으로 바로 계산됩니다.</p>
        <p>그래서 이런 전략을 씁니다. 값을 정확히 아는 점 $a$ 를 하나 고르고, 그 점에서의 접선으로 곡선을 대신합니다. 접선을 만들려면 두 가지만 알면 됩니다. 그 점의 높이 $f(a)$ 와 기울기 $f'(a)$ 입니다. 지난 단원에서 기울기를 구하는 방법을 모두 배웠으니 준비는 끝났습니다.</p>
        <p>이 전략은 계산을 넘어 생각하는 방식이기도 합니다. "입력을 조금 바꾸면 출력은 얼마나 바뀌나?"라는 질문에, 접선은 "대략 기울기 배만큼"이라고 답해 줍니다.</p>` },

    { tag: '직접 해 보기', title: '확대하면 곡선은 직선이 된다',
      html: `<p>"확대"를 올리면 점 $a$ 주변을 점점 크게 봅니다. ${c(COL.f, '곡선')}과 ${c(COL.tan, '접선')}이 어떻게 되나요? ${c(COL.df, '세로 막대')}는 접선으로 어림했을 때의 <b>오차</b>입니다.</p>`,
      mount: zoomMount },

    { tag: '직접 해 보기', title: 'a에 다가가며 오차 재기',
      html: `<p>"x 위치"를 움직여 $a$ 에 가까이 가 보세요. 오차가 줄어드는 것은 당연하지만, <b>얼마나 빨리</b> 줄어드는지가 중요합니다. 아래 "오차/h²" 값이 거의 일정하게 유지되는 것을 확인하세요. 함수를 바꿔도 마찬가지입니다.</p>`,
      mount: zoomMount },

    { tag: '일반화', title: '접선의 식이 곧 근사식',
      html: `<p>점 $(a, f(a))$ 를 지나고 기울기가 $f'(a)$ 인 직선을 $L(x)$ 라고 쓰면, $a$ 근처의 $x$ 에서 $f(x)$ 를 이 직선의 값으로 어림할 수 있습니다. 이것을 ${term('국소 선형 근사', 'local linear approximation')} 또는 ${term('선형화', 'linearization')}라고 합니다.</p>
        <p class="big-idea">$$f(x) \\approx L(x) = f(a) + f'(a)(x - a) \\qquad (x \\approx a)$$</p>
        <p>"다음 단계"를 눌러 각 부분을 읽어 봅시다.</p>`,
      steps: [
        '$f(a)$: 출발점의 높이. 정확히 아는 값이어야 합니다. $\\sqrt{x}$ 라면 $a = 4$ 처럼 제곱근을 아는 점을 고릅니다.',
        '$x - a$: 출발점에서 얼마나 옮겼는지. 흔히 $h$ 로 씁니다. 근사는 이 값이 작을 때만 믿을 수 있습니다.',
        `$f'(a)(x - a)$: 기울기 × 가로 이동 = ${c(COL.tan, '접선을 따라')} 오른 높이. "입력이 $h$ 만큼 변하면 출력은 약 $f'(a)$ 배만큼 변한다"는 뜻입니다.`,
        '$L(x)$: 두 값을 더한 것, 곧 접선 위의 점의 높이입니다. 고등학교에서 배운 "점-기울기 꼴" 직선의 방정식 $y - y_1 = m(x - x_1)$ 과 같은 식입니다.',
        '$\\approx$: 등호가 아닙니다. 차이(오차)가 있고, 그 크기가 얼마나 되는지는 몇 장 뒤에서 따져 봅니다.',
      ] },

    { tag: '숫자로 먼저', title: '√x를 4 근처에서 어림하기',
      html: `<p>$f(x) = \\sqrt{x}$, $a = 4$ 로 해 봅시다. $f(4) = 2$, $f'(x) = \\frac{1}{2\\sqrt x}$ 이므로 $f'(4) = \\frac14$, 따라서 $L(x) = 2 + \\frac14(x - 4)$ 입니다. 여러 $x$ 에서 근삿값과 실제값을 비교했습니다.</p>
        ${sqTable}`,
      mount: el => createGraph(el, { x: [-0.5, 10], y: [-0.3, 3.8], width: 480, height: 260,
        draw: g => { g.fn(Math.sqrt, COL.f, 2.5, null, 0, 10); g.fn(Lsq, COL.tan, 2);
          for (const x of XS) { g.segment(x, Math.sqrt(x), x, Lsq(x), COL.df, 3); }
          g.dot(4, 2, COL.f, 5); g.text(4, 2, 'a = 4', COL.f);
          return `${c(COL.f, '$\\sqrt{x}$')} · ${c(COL.tan, '$L(x)$')} · ${c(COL.df, '세로 막대: 표의 오차')}`; } }) },

    { tag: '숫자로 먼저', title: '가까울수록 정확하다',
      html: `<p>앞 카드의 표에서 4.1에서는 오차가 0.0002도 안 되지만, 9까지 가면 0.25나 됩니다. 선형 근사는 <b>$a$ 근처에서만</b> 좋은 근사입니다. 또 오차가 모두 양수, 곧 근삿값이 늘 조금 크다는 것도 눈여겨 두세요. 이유는 뒤에서 봅니다.</p>`,
      check: { kind: 'numeric', answer: 2.0125, tol: 1e-4, expected: '2.0125',
        prompt: '같은 $L(x)$ 로 $\\sqrt{4.05}$ 를 어림하면?',
        hint: '$L(4.05) = 2 + \\frac14 \\times 0.05$ 입니다.',
        why: '$2 + 0.0125 = 2.0125$. 실제 $\\sqrt{4.05} = 2.012461\\ldots$ 로, 오차가 약 0.00004입니다. 4.1일 때(0.00015)의 약 4분의 1인데, $h$ 가 절반이 되었으니 오차는 $\\left(\\frac12\\right)^2$ 배가 된 셈입니다.' } },

    { tag: '숫자로 먼저', title: '오차는 얼마나 빨리 줄어드나',
      html: `<p>$h = x - 4$ 를 10배씩 줄이며 오차를 계산했습니다. 오차를 $h$ 로 나눈 값과 $h^2$ 으로 나눈 값도 함께 적었습니다.</p>
        ${errTable}
        <p>오차 ÷ $h$ 는 0으로 줄어듭니다. 오차가 $h$ 보다도 빨리 작아진다는 뜻입니다. 반면 오차 ÷ $h^2$ 은 $-0.0156$ 근처에 머뭅니다. 즉 오차는 대략 $-0.0156 \\times h^2$ 이고, $h$ 를 10배 줄이면 오차는 약 100배 줄어듭니다.</p>`,
      check: { kind: 'numeric', answer: 100, tol: 1, expected: '100',
        prompt: '표의 규칙대로라면, $h$ 를 0.01에서 0.001로 10배 줄일 때 오차는 약 몇 배 줄어들까요?',
        hint: '오차 ÷ $h^2$ 이 거의 일정하다면 오차는 $h^2$ 에 비례합니다.',
        why: '오차 $\\approx -0.0156\\,h^2$ 이므로 $h$ 가 $\\frac1{10}$ 이 되면 오차는 $\\frac1{100}$ 이 됩니다. 표에서도 $-1.56 \\times 10^{-6}$ 에서 $-1.56 \\times 10^{-8}$ 로 100배 줄었습니다.' } },

    { tag: '유도', title: '왜 오차가 h²처럼 줄어들까',
      html: '<p>표에서 본 두 사실, "오차 ÷ $h$ 는 0으로 간다"와 "오차 ÷ $h^2$ 은 일정한 값 근처에 머문다"를 식으로 설명해 봅시다. 오차를 $E(h) = f(a + h) - L(a + h)$ 로 씁니다.</p>',
      steps: [
        '<b>1단계.</b> $L$ 의 식을 넣으면 $$E(h) = f(a+h) - f(a) - f\'(a)\\,h.$$',
        '<b>2단계.</b> $h$ 로 나누면 $$\\frac{E(h)}{h} = \\frac{f(a+h) - f(a)}{h} - f\'(a).$$ 첫 항은 차분몫이고, $h \\to 0$ 이면 도함수의 정의에 따라 $f\'(a)$ 로 갑니다. 그래서 $\\frac{E(h)}{h} \\to 0$: 오차는 $h$ 보다 빨리 사라집니다.',
        '<b>3단계.</b> 기울기가 $m \\ne f\'(a)$ 인 다른 직선으로 근사했다면 같은 계산에서 $\\frac{E(h)}{h} \\to f\'(a) - m \\ne 0$ 이 됩니다. 점 $a$ 를 지나는 직선 중 오차가 $h$ 보다 빨리 사라지는 것은 <b>접선 하나뿐</b>입니다. 접선이 "가장 좋은 직선"인 이유입니다.',
        '<b>4단계.</b> 얼마나 빨리 사라질까요? 곡선의 기울기는 $a$ 에서 $f\'(a)$ 이고, $a$ 에서 $u$ 만큼 떨어지면 약 $f\'\'(a)\\,u$ 만큼 바뀝니다. 곡선과 접선의 높이 차이는 이 기울기 차이가 $0$ 부터 $h$ 까지 쌓인 것이므로, 평균 기울기 차이 $\\frac{f\'\'(a)h}{2}$ 에 길이 $h$ 를 곱해 $$E(h) \\approx \\frac{f\'\'(a)}{2}\\,h^2.$$',
        '<b>확인.</b> $\\sqrt x$ 는 $f\'\'(x) = -\\frac{1}{4}x^{-3/2}$ 이므로 $f\'\'(4) = -\\frac{1}{32}$, 절반은 $-\\frac{1}{64} \\approx -0.0156$. 표의 "오차 ÷ $h^2$" 과 같습니다. 정확한 오차 공식은 완료 화면의 "더 엄밀하게"에 있습니다.',
      ] },

    { tag: '일반화', title: '미분 표기: dy와 Δy',
      html: `<p>선형 근사를 변화량으로 쓰는 표기도 자주 씁니다. 입력의 작은 변화를 $dx$, 접선을 따라 잰 출력의 변화를 $dy$ 라고 쓰고, 이 둘을 ${term('미분', 'differential')}이라고 부릅니다.</p>
        <p class="big-idea">$$dy = f'(a)\\,dx, \\qquad \\Delta y \\approx dy$$</p>
        <p>예를 들어 $f(x) = x^2$, $a = 1$ 이면 $\\Delta y = (1 + dx)^2 - 1 = 2\\,dx + (dx)^2$ 이고 $dy = 2\\,dx$ 이므로, 둘의 차이는 정확히 $(dx)^2$ 입니다.</p>` },

    { tag: '일반화', title: '그림으로 보는 dy와 Δy',
      html: `<p>그림은 $f(x) = x^2$, $a = 1$ 에서 접선이 오른 높이 ${c(COL.tan, '$dy$')} 와 곡선이 실제로 오른 높이 ${c(COL.df, '$\\Delta y$')} 를 비교합니다.</p>
        <p>$dx$ 를 줄여 보세요. 둘의 차이 $(dx)^2$ 이 빠르게 사라집니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 3], y: [-0.5, 7], width: 460, height: 300, state: { dx: 0.8 },
        controls: '<label class="row">dx <input type="range" min="0.05" max="1.5" step="0.05" data-s="dx"><b data-out="dx"></b></label>',
        draw: dyDraw }) },

    { tag: '일반화', title: '과대추정과 과소추정',
      html: `<p>$\\sqrt x$ 의 표에서 근삿값은 늘 실제보다 컸습니다. 그 이유는 곡선이 휘는 방향에 있습니다. 함수를 바꿔 가며 ${c(COL.tan, '접선')}과 ${c(COL.f, '곡선')} 중 어느 쪽이 위에 있는지 보세요. ${c(COL.df, '칠한 부분')}이 둘 사이의 틈입니다.</p>`,
      mount: el => { bendKey = 'sqrt'; return createGraph(el, { width: 460, height: 300, state: { which: 'sqrt' },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(BEND).map(([k, B]) => `<option value="${k}">${B.name}</option>`).join('')}</select></label>`,
        view: s => { bendKey = s.which; return { x: BEND[bendKey].x, y: BEND[bendKey].y }; },
        draw: bendDraw }); } },

    { tag: '일반화', title: '휘는 방향이 근사의 방향을 정한다',
      html: `<p>$\\sqrt x$ 처럼 기울기가 점점 줄어드는 곡선($f'' \\lt 0$, ${term('위로 볼록', 'concave down')})은 접선 아래로 처지므로 근삿값이 큽니다(과대추정). $e^x$ 처럼 기울기가 점점 커지는 곡선($f'' > 0$, ${term('아래로 볼록', 'concave up')})은 접선 위로 휘므로 근삿값이 작습니다(과소추정). 휘는 방향과 이계도함수의 관계는 다음 단원에서 자세히 다룹니다.</p>`,
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['과대추정: $\\ln x$ 는 기울기 $\\frac1x$ 가 점점 줄어 접선 아래로 처진다', '과소추정: $\\ln x$ 는 증가함수라 접선 위에 있다', '과소추정: $f\'(1) = 1$ 이 양수이기 때문', '정확히 같다: $\\ln 1 = 0$ 이기 때문'],
        prompt: '$\\ln x$ 를 $a = 1$ 에서의 접선 $L(x) = x - 1$ 로 어림하면, $\\ln 1.2$ 의 근삿값 0.2는 실제보다 클까요, 작을까요?',
        hint: '앞 카드의 그림에서 "ln x, a = 1"을 골라 보세요. 기울기 $\\frac1x$ 는 $x$ 가 커질 때 어떻게 되나요?',
        why: '기울기 $\\frac1x$ 가 줄어들므로($f\'\' = -\\frac1{x^2} \\lt 0$) 곡선은 접선 아래로 처지고, 근삿값 0.2는 실제 $\\ln 1.2 = 0.18232\\ldots$ 보다 큽니다. 증가함수인지, 기울기가 양수인지는 과대·과소와 관계가 없습니다.' } },

    { tag: '일반화', title: '측정 오차가 퍼지는 정도',
      html: `<p>미분 표기는 "입력의 작은 오차가 출력에서 얼마나 커지나"를 어림할 때 특히 쓸모 있습니다. 정육면체의 한 변을 $s = 10$ cm 로 쟀는데 자의 오차가 $\\pm 0.1$ cm 라면, 부피 $V = s^3$ 의 오차는 얼마일까요?</p>`,
      mount: el => createGraph(el, { x: [8.5, 11.5], y: [600, 1500], width: 460, height: 280, state: { ds: 0.5 },
        controls: '<label class="row">ds <input type="range" min="0.05" max="1.2" step="0.05" data-s="ds"><b data-out="ds"></b></label>',
        draw: (g, st) => { const cube = x => x ** 3, ds = st.ds, dV = 300 * ds, DV = cube(10 + ds) - 1000;
          g.fn(cube, COL.f, 2.5); g.line(10, 1000, 300, COL.tan, 2);
          g.segment(10 + ds, 1000, 10 + ds, 1000 + dV, COL.tan, 4); g.segment(10 + ds + 0.03, 1000, 10 + ds + 0.03, 1000 + DV, COL.df, 4);
          g.segment(10, 1000, 10 + ds, 1000, COL.gray, 2, [3, 3]); g.dot(10, 1000, COL.f, 5);
          return `${c(COL.f, '$V = s^3$')}, $s = 10$<br>${c(COL.tan, `$dV = 300\\,ds = ${fmt(dV, 3)}$`)} · ${c(COL.df, `$\\Delta V = ${fmt(DV, 3)}$`)}`; } }) },

    { tag: '일반화', title: '부피 오차와 상대 오차',
      html: `<p>앞 카드의 정육면체에서 $dV = V'(s)\\,ds = 3s^2\\,ds = 3 \\cdot 100 \\cdot 0.1 = 30$ cm³ 입니다. 실제로 $10.1^3 - 10^3 = 30.301$ 이라 어림이 잘 맞습니다. 차이 0.301은 $ds$ 의 제곱 이상 항에서 나옵니다.</p>
        <p>비율로 보면 더 잘 보입니다. $\\frac{dV}{V} = \\frac{3s^2\\,ds}{s^3} = 3\\,\\frac{ds}{s}$. 길이를 1% 틀리면 부피는 약 3% 틀립니다. 세제곱이 상대 오차를 세 배로 키웁니다.</p>`,
      check: { kind: 'numeric', answer: 1.5, tol: 1e-6, expected: '1.5',
        prompt: '정육면체의 한 변을 5 cm 로 재었고 오차가 최대 0.02 cm 입니다. $dV$ 로 어림한 부피의 최대 오차(cm³)는?',
        hint: '$dV = 3s^2\\,ds$ 에 $s = 5$, $ds = 0.02$ 를 넣으세요.',
        why: '$3 \\cdot 25 \\cdot 0.02 = 1.5$ cm³. 상대 오차로는 길이 $\\frac{0.02}{5} = 0.4\\%$, 부피 $\\frac{1.5}{125} = 1.2\\%$ 로 세 배입니다.' } },

    { tag: '흔한 오해', title: '근사의 범위에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "선형 근사는 어디서나 잘 맞는다"</b>
          $a$ 근처에서만 맞습니다. $\\sqrt x$ 를 $a = 4$ 에서 근사해 $\\sqrt 9$ 를 어림하면 3.25가 나와 0.25나 틀립니다. 멀리 있는 값이 필요하면 그 근처의 다른 $a$ (예: $a = 9$)를 고릅니다.</div>
        <div class="note warn"><b>오해 2. "$a$ 는 아무 점이나 골라도 된다"</b>
          $f(a)$ 와 $f'(a)$ 를 정확히 알아야 합니다. $\\sqrt{4.1}$ 을 어림하려고 $a = 4.1$ 을 고르면 $f(4.1)$ 이 바로 구하려는 값이라 아무 진전이 없습니다. 값을 아는 점 중 가장 가까운 점을 고릅니다.</div>` },

    { tag: '흔한 오해', title: '오차와 표기에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "오차는 $h$ 에 비례한다"</b>
          접선 근사의 오차는 대략 $\\frac{f''(a)}{2}h^2$, 곧 $h^2$ 에 비례합니다. $h$ 를 반으로 줄이면 오차는 4분의 1이 됩니다. 이 빠른 감소가 선형 근사를 쓸모 있게 만듭니다.</div>
        <div class="note warn"><b>오해 4. "$dy$ 와 $\\Delta y$ 는 같은 것이다"</b>
          $dy$ 는 접선을 따라 잰 변화량이고 $\\Delta y$ 는 실제 변화량입니다. $f(x) = x^2$, $a = 1$, $dx = 0.5$ 이면 $dy = 1$, $\\Delta y = 1.25$ 입니다. 둘이 거의 같아지는 것은 $dx$ 가 작을 때뿐입니다.</div>` },

    { tag: '풀이 예제', title: '√4.1을 어림하기',
      html: '<p>문제: $\\sqrt{4.1}$ 을 선형 근사로 어림하고, 근삿값이 큰지 작은지와 오차의 크기를 예측하라.</p>',
      steps: [
        '점 고르기: $f(x) = \\sqrt x$, $a = 4$. 4.1에 가깝고 제곱근을 아는 점입니다.',
        '높이와 기울기: $f(4) = 2$, $f\'(x) = \\dfrac{1}{2\\sqrt x}$ 이므로 $f\'(4) = \\dfrac14$.',
        '근사식: $L(x) = 2 + \\dfrac14(x - 4)$.',
        '대입: $L(4.1) = 2 + \\dfrac{0.1}{4} = 2.025$.',
        '방향: $\\sqrt x$ 는 기울기가 줄어드는 곡선이라 접선 아래로 처집니다. 근삿값은 조금 큽니다(과대추정).',
        '오차 예측: $E \\approx \\frac{f\'\'(4)}{2}(0.1)^2 = -\\frac{1}{64}\\cdot 0.01 \\approx -0.00016$. 실제 $\\sqrt{4.1} = 2.024846\\ldots$ 로 오차는 $-0.000154$. 소수 셋째 자리까지 2.025가 맞습니다.',
      ] },

    { tag: '풀이 예제', title: '복리를 어림하기',
      html: '<p>문제: 연 2% 복리로 10년 맡기면 원금이 몇 배가 되는지, 즉 $(1.02)^{10}$ 을 어림하라.</p>',
      mount: el => createGraph(el, { x: [0.8, 1.25], y: [-0.2, 3.5], width: 460, height: 280,
        draw: g => { const p10 = x => x ** 10; g.fn(p10, COL.f, 2.5); g.line(1, 1, 10, COL.tan, 2);
          g.segment(1.1, 2, 1.1, p10(1.1), COL.df, 3); g.dot(1, 1, COL.f, 5); g.dot(1.1, 2, COL.tan, 5); g.dot(1.1, p10(1.1), COL.f, 5);
          return `${c(COL.f, '$y = x^{10}$')} · ${c(COL.tan, '$a = 1$ 에서의 접선')}<br><span class="muted">$x = 1.1$ 이면 ${c(COL.df, `틈이 ${fmt(1.1 ** 10 - 2, 3)}`)}로 커집니다. 1.02에서는 0.019뿐입니다.</span>`; } }),
      steps: [
        '함수와 점: $f(x) = x^{10}$, $a = 1$. $1^{10} = 1$ 이라 계산이 쉽습니다.',
        '기울기: $f\'(x) = 10x^9$ 이므로 $f\'(1) = 10$.',
        '근사: $L(1.02) = 1 + 10 \\times 0.02 = 1.2$. 단리처럼 "2% × 10년 = 20%"라는 계산과 같습니다.',
        '실제: $(1.02)^{10} = 1.218994\\ldots$. 근삿값이 약 0.019 작습니다(과소추정). $x^{10}$ 은 기울기가 커지는 곡선이기 때문입니다.',
        '오차 예측: $f\'\'(1) = 90$ 이므로 $\\frac{90}{2}(0.02)^2 = 0.018$. 실제 오차 0.019와 거의 같습니다. 복리가 단리보다 더 붙는 이자의 대부분이 바로 이 $h^2$ 항입니다.',
      ] },

    { tag: 'AI 연결', title: '1차 최적화는 선형 근사를 믿고 걷는다',
      html: `<p><b>경사하강법의 근거.</b> 손실을 현재 가중치 근처에서 선형 근사하면 $L(w + \\Delta) \\approx L(w) + L'(w)\\Delta$ 입니다. $\\Delta = -\\eta L'(w)$ 로 움직이면 손실이 약 $\\eta L'(w)^2$ 만큼 줄어듭니다. 하지만 이 근사는 $\\Delta$ 가 작을 때만 맞습니다. 오차가 $\\Delta^2$ 에 비례해 커지므로, 이것은 학습률이 커도 되는 이유가 아니라 <b>작아야 하는 이유</b>입니다.</p>
        <p><b>민감도와 설명.</b> 입력을 조금 바꾸면 출력은 약 $f'(x)\\,\\Delta x$ 만큼 바뀝니다. 입력의 각 픽셀에 대한 기울기를 그림으로 그린 것이 saliency map이고, 같은 원리로 적대적 공격(FGSM)은 출력을 가장 크게 바꾸는 작은 $\\Delta x$ 를 찾습니다.</p>
        <p><b>활성화 함수.</b> 0 근처에서 $\\sigma(x) \\approx \\frac12 + \\frac x4$, $\\tanh x \\approx x$ 입니다. 초기화 직후 신경망이 거의 선형처럼 움직이는 이유이고, 아주 넓은 신경망을 초기값 근처의 선형 근사로 분석하는 이론(NTK)도 있습니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '오차는 h²처럼 줄어든다',
      html: '<p>$h$ 를 10배씩 줄이며 선형 근사의 오차와 오차/h² 를 표로 봅니다. 함수와 점을 바꿔 보세요.</p>',
      code: `import numpy as np

f, df, a = np.sqrt, (lambda x: 0.5 / np.sqrt(x)), 4.0
L = lambda x: f(a) + df(a) * (x - a)

print(f"{'h':>8} {'f(a+h)':>12} {'L(a+h)':>12} {'오차':>12} {'오차/h^2':>10}")
for h in [1, 0.1, 0.01, 0.001]:
    x = a + h
    err = f(x) - L(x)
    print(f"{h:>8} {f(x):>12.8f} {L(x):>12.8f} {err:>12.2e} {err / h**2:>10.5f}")
print("이론값 f''(a)/2 =", -1 / (4 * a**1.5) / 2)` },
    { kind: 'rigor', title: '미분 가능성 = 좋은 선형 근사의 존재',
      html: `<p><b>동치.</b> $f$ 가 $a$ 에서 미분 가능 $\\iff$ 어떤 수 $m$ 이 있어 $f(a + h) = f(a) + mh + E(h)$, $\\displaystyle\\lim_{h\\to0}\\frac{E(h)}{h} = 0$. 이때 $m = f'(a)$.</p>
        <p>즉 오차가 $h$ 보다 <b>빨리</b> 0으로 가는 직선이 딱 하나 있고, 그것이 접선입니다. 다변수에서는 이것이 미분 가능성의 정의가 됩니다.</p>
        <p><b>오차 한계.</b> $f''$ 이 $a$ 와 $x$ 사이에서 존재하고 $|f''| \\le M$ 이면 (테일러 정리의 라그랑주 나머지) 어떤 $\\xi$ 가 $a$ 와 $x$ 사이에 있어
        $$f(x) - L(x) = \\frac{f''(\\xi)}{2}(x - a)^2, \\qquad |f(x) - L(x)| \\le \\frac{M}{2}(x - a)^2.$$
        예제에서 $[4, 4.1]$ 위의 $|f''|$ 은 $x = 4$ 에서 가장 커서 $M = \\frac{1}{32}$ 이므로 $|E| \\le \\frac{1}{64}(0.1)^2 \\approx 0.00016$.</p>` },
  ],
  practice: { count: 7, generators },
};
