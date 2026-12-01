// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 1: 연쇄법칙은 변화율의 곱
// 카드형(2026-12-01): 왜 필요한가 → 숫자로 먼저(작은 변화의 배율) → 직접 해 보기 → 일반화 → 유도 → 흔한 오해 → 풀이 예제 → AI 연결.
// 범위: 1변수 합성함수의 연쇄법칙. 계산 그래프·역전파는 c1u3-02, 활성함수의 도함수는 c1u3-05가 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const num = x => String(+x.toFixed(6)); // 부동소수점 꼬리 제거
const sci = (x, d = 2) => { const [m, e] = x.toExponential(d).split('e'); return `${m} \\times 10^{${+e}}`; }; // 수식 안에서 "e-6"의 e가 자연상수로 읽히지 않게
const big = x => (x >= 1e-3 && x < 1e3 ? String(+x.toPrecision(4)) : sci(x));
const paren = k => (k < 0 ? `(${k})` : String(k));

// ---------- 세 개의 수직선: x → u = g(x) → y = f(u) ----------
// 작은 구간 dx가 각 단계에서 몇 배로 늘어나는지 본다. 행마다 색: x 파랑, u 보라, y 주황
const ROWS = [2.6, 0, -2.6];
function numberLine(g, y, label, color) {
  g.segment(-3, y, 5, y, COL.axis, 1.5);
  for (let t = -3; t <= 5; t++) { g.segment(t, y - 0.12, t, y + 0.12, COL.axis, 1.5); g.text(t - 0.12, y - 0.55, String(t), COL.axis, 10); }
  g.text(-3.9, y + 0.35, label, color, 13);
}
function band(g, y, a, b, color) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  g.rect(lo, y - 0.18, Math.max(hi - lo, 0.01), 0.36, color);
}
// G, F: { f, df, name(TeX), dtex(값 → 배율 TeX) }
function chainDrawFor(G, F) {
  return (g, s) => {
    const x = s.x, d = s.dx, u0 = G.f(x), u1 = G.f(x + d), y0 = F.f(u0), y1 = F.f(u1);
    g.rect(g.X[0], g.Y[0], g.X[1] - g.X[0], g.Y[1] - g.Y[0], PAL.bg); // 격자 가리기
    numberLine(g, ROWS[0], 'x', COL.tan);
    numberLine(g, ROWS[1], `u = ${G.label}`, COL.sec);
    numberLine(g, ROWS[2], `y = ${F.label}`, COL.df);
    g.segment(x, ROWS[0], u0, ROWS[1], COL.axis, 1, [3, 3]); g.segment(x + d, ROWS[0], u1, ROWS[1], COL.axis, 1, [3, 3]);
    g.segment(u0, ROWS[1], y0, ROWS[2], COL.axis, 1, [3, 3]); g.segment(u1, ROWS[1], y1, ROWS[2], COL.axis, 1, [3, 3]);
    band(g, ROWS[0], x, x + d, COL.tan);
    band(g, ROWS[1], u0, u1, COL.sec);
    band(g, ROWS[2], y0, y1, COL.df);
    const k1 = G.df(x), k2 = F.df(u0);
    return `${c(COL.tan, `폭 $\\Delta x = ${fmt(d, 3)}$`)} → ${c(COL.sec, `폭 $\\Delta u = ${fmt(u1 - u0, 4)}$`)} → ${c(COL.df, `폭 $\\Delta y = ${fmt(y1 - y0, 4)}$`)}<br>
      ${c(COL.sec, `1단계 배율 $g'(x) = ${fmt(k1, 3)}$`)}, ${c(COL.df, `2단계 배율 $f'(u) = ${fmt(k2, 3)}$`)}<br>
      두 배율의 곱 $= ${fmt(k1 * k2, 3)}$, &nbsp;실제 $\\Delta y / \\Delta x = ${fmt((y1 - y0) / (d || 1e-9), 3)}$<br>
      <span class="muted">${k2 < 0 ? '2단계 배율이 음수라서 구간의 방향이 뒤집혔습니다.' : '$\\Delta x$ 를 줄이면 두 값이 더 가까워집니다.'}</span>`;
  };
}
const SQ_HALF = { f: x => x * x / 2, df: x => x, label: 'x²/2' };
const TWO_SIN = { f: u => 2 * Math.sin(u), df: u => 2 * Math.cos(u), label: '2 sin u' };
const SQ = { f: x => x * x, df: x => 2 * x, label: 'x²' };
const CUBE = { f: u => u ** 3, df: u => 3 * u * u, label: 'u³' };

// ---------- 숫자로 먼저: u = x², y = u³, x = 1 ----------
const HS = [0.1, 0.01, 0.001];
const step1 = h => { const du = (1 + h) ** 2 - 1, dy = (1 + du) ** 3 - 1; return { du, dy }; };
const numTable = `<table class="numtab">
  <tr><th>$\\Delta x$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$\\Delta u = (1 + \\Delta x)^2 - 1$</th>${HS.map(h => `<td>${num(step1(h).du)}</td>`).join('')}</tr>
  <tr><th>${c(COL.sec, '$\\Delta u / \\Delta x$')}</th>${HS.map(h => `<td>${num(step1(h).du / h)}</td>`).join('')}</tr>
  <tr><th>$\\Delta y = (1 + \\Delta u)^3 - 1$</th>${HS.map(h => `<td>${num(step1(h).dy)}</td>`).join('')}</tr>
  <tr><th>${c(COL.df, '$\\Delta y / \\Delta u$')}</th>${HS.map(h => `<td>${num(step1(h).dy / step1(h).du)}</td>`).join('')}</tr>
  <tr><th>$\\Delta y / \\Delta x$</th>${HS.map(h => `<td>${num(step1(h).dy / h)}</td>`).join('')}</tr></table>`;
const s01 = step1(0.1);

// ---------- 그래프에서 확인: h(x) = 2 sin(x²/2) ----------
const hFn = x => 2 * Math.sin(x * x / 2), dhFn = x => 2 * Math.cos(x * x / 2) * x;
function tanDraw(g, s) {
  const P = s.points.P, x = P.x;
  g.fn(SQ_HALF.f, COL.sec, 1.5, [5, 4]);
  g.fn(hFn, COL.f, 2.5);
  const m = dhFn(x), num_ = (hFn(x + 1e-5) - hFn(x - 1e-5)) / 2e-5;
  g.line(x, hFn(x), m, COL.tan, 2);
  return `${c(COL.sec, `안쪽 값 $u = x^2/2 = ${fmt(x * x / 2, 3)}$, 안쪽 배율 $g'(x) = x = ${fmt(x, 3)}$`)}<br>
    바깥 배율 $f'(u) = 2\\cos u = ${fmt(2 * Math.cos(x * x / 2), 3)}$<br>
    ${c(COL.tan, `곱 $= ${fmt(m, 3)}$`)}, &nbsp;수치로 잰 접선 기울기 $= ${fmt(num_, 3)}$`;
}

// ---------- 흔한 오해: 틀린 공식과 진짜 도함수 겹쳐 보기 ----------
const WRONG = {
  noinner: { label: 'cos(x²) (안쪽 배율을 빠뜨림)', f: x => Math.cos(x * x), tex: '\\cos(x^2)' },
  atx: { label: 'cos(x)·2x (바깥을 x에서 계산)', f: x => Math.cos(x) * 2 * x, tex: '\\cos(x)\\cdot 2x' },
  compose: { label: 'cos(2x) (도함수끼리 합성)', f: x => Math.cos(2 * x), tex: '\\cos(2x)' },
};
function wrongDraw(g, s) {
  const W = WRONG[s.which], P = s.points.P, x = P.x;
  const h = t => Math.sin(t * t), dh = t => 2 * t * Math.cos(t * t);
  g.fn(h, COL.f, 2);
  g.fn(dh, COL.df, 2.5);
  g.fn(W.f, COL.sec, 2, [6, 4]);
  g.line(x, h(x), dh(x), COL.tan, 1.5);
  g.dot(x, dh(x), COL.df, 5); g.dot(x, W.f(x), COL.sec, 5);
  return `${c(COL.f, '$h(x) = \\sin(x^2)$')}, ${c(COL.df, "진짜 $h'(x) = 2x\\cos(x^2)$")}, ${c(COL.sec, `틀린 답 $${W.tex}$`)}<br>
    $x = ${fmt(x, 2)}$: ${c(COL.tan, `접선 기울기 ${fmt(dh(x), 3)}`)}, 틀린 공식의 값 ${c(COL.sec, fmt(W.f(x), 3))}<br>
    <span class="muted">점을 움직여 보면 틀린 곡선이 접선 기울기와 어긋나는 곳이 금방 보입니다.</span>`;
}

// ---------- 예제: 종 모양 곡선 ----------
const bell = x => Math.exp(-x * x / 2), dbell = x => -x * bell(x);

// ---------- AI 연결: 배율 k를 n번 곱하면 ----------
function depthDraw(g, s) {
  const k = s.k;
  g.hline(0, COL.gray, 1.5, [5, 4]);
  for (let n = 1; n <= 30; n++) { const v = Math.log10(k ** n); if (v > g.Y[0] && v < g.Y[1]) g.dot(n, v, COL.tan, 4); }
  return `층마다 배율 $k = ${fmt(k, 2)}$<br>
    ${c(COL.tan, `10층: $k^{10} = ${big(k ** 10)}$, &nbsp;30층: $k^{30} = ${big(k ** 30)}$`)}<br>
    <span class="muted">세로축은 $\\log_{10}(k^n)$ 입니다. $-6$ 이면 백만분의 1이라는 뜻입니다.</span>`;
}

// ---------- 연습 문제 ----------
const DECOMP = [
  { h: '\\sin(x^2)', ok: ['\\sin u', 'x^2'], bad: [['u^2', '\\sin x'], ['\\sin u', '2x']] },
  { h: 'e^{3x + 1}', ok: ['e^u', '3x + 1'], bad: [['3u + 1', 'e^x'], ['e^u', '3']] },
  { h: '(x^3 + 1)^5', ok: ['u^5', 'x^3 + 1'], bad: [['u^3 + 1', 'x^5'], ['5u^4', 'x^3 + 1']] },
  { h: '\\ln(\\cos x)', ok: ['\\ln u', '\\cos x'], bad: [['\\cos u', '\\ln x'], ['\\frac1u', '\\cos x']] },
  { h: '\\sqrt{1 + x^2}', ok: ['\\sqrt u', '1 + x^2'], bad: [['1 + u^2', '\\sqrt x'], ['\\sqrt u', 'x^2']] },
  { h: '\\cos^2 x', ok: ['u^2', '\\cos x'], bad: [['\\cos u', 'x^2'], ['u^2', '\\cos u']] },
];

const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['$h(x) = f(g(x))$ 에서 바깥 도함수를 $f\'(x)$ 가 아니라 $f\'(g(x))$ 로 계산해야 하는 이유는?',
    '바깥 함수 $f$ 가 실제로 받는 입력은 $x$ 가 아니라 안쪽 값 $u = g(x)$ 이기 때문',
    ['$f\'(x)$ 와 $f\'(g(x))$ 는 언제나 같은 값이기 때문', '안쪽 함수의 도함수를 한 번 더 곱하기 위해서', '$g(x)$ 가 항상 $x$ 보다 크기 때문'],
    '바깥 단계의 배율은 "$f$ 가 지금 어디에서 일하고 있는가"에 달려 있습니다. $f$ 의 입력은 $u = g(x)$ 이므로 기울기도 $u = g(x)$ 에서 재야 합니다. 예를 들어 $g(2) = 5$ 이면 $f\'(5)$ 를 씁니다.'],
  ['$\\dfrac{dy}{dx} = \\dfrac{dy}{du}\\cdot\\dfrac{du}{dx}$ 에서 $du$ 가 "약분되는 것처럼" 보이는데, 이것을 증명이라고 할 수 없는 이유는?',
    '$dy/du$ 는 분수가 아니라 극한(도함수)이고, 작은 변화 $\\Delta u$ 가 0이 되는 경우도 따로 다뤄야 하기 때문',
    ['$du$ 는 항상 0이기 때문', '라이프니츠 표기는 틀린 결과를 주기 때문', '분수의 곱셈은 순서를 바꿀 수 없기 때문'],
    '표기는 결과를 기억하기 좋게 해 줄 뿐입니다. 실제 증명은 작은 변화의 비 $\\frac{\\Delta y}{\\Delta u}\\cdot\\frac{\\Delta u}{\\Delta x}$ 에서 출발하고, 안쪽 함수가 잠시 평평해 $\\Delta u = 0$ 이 되는 경우를 따로 처리합니다(완료 화면의 "더 엄밀하게").'],
  ['배율 $0.5$ 인 단계 20개를 이어 붙인 합성함수의 도함수가 거의 0이 되는 이유는?',
    '연쇄법칙에 따라 단계마다의 배율이 모두 곱해지고, $0.5^{20} \\approx 10^{-6}$ 이기 때문',
    ['배율들이 더해져서 서로 상쇄되기 때문', '마지막 단계의 배율만 남기 때문', '단계가 많으면 함수가 상수가 되기 때문'],
    '합성함수의 변화율은 각 단계 배율의 <b>곱</b>입니다. 1보다 작은 수를 여러 번 곱하면 지수적으로 작아집니다. 깊은 신경망의 기울기 소실이 바로 이 현상입니다.'],
  ['$\\big(\\sin(x^2)\\big)\' = \\cos(x^2)$ 라고 쓰면 틀리는 이유는?',
    '안쪽 $u = x^2$ 이 $x$ 보다 $2x$ 배 빠르게 변한다는 안쪽 배율을 곱하지 않았기 때문',
    ['$\\sin$ 의 도함수는 $\\cos$ 가 아니기 때문', '$\\cos(x^2)$ 대신 $\\cos(2x)$ 를 써야 하기 때문', '$x^2$ 의 도함수는 $x$ 이기 때문'],
    '바깥 배율 $\\cos(x^2)$ 는 "$u$ 가 조금 변할 때 $y$ 가 몇 배 변하나"만 알려 줍니다. $x$ 가 변할 때 $u$ 는 $2x$ 배 변하므로 둘을 곱해 $2x\\cos(x^2)$ 가 됩니다.'],
];

const generators = [
  rng => { // (ax + b)^n
    const a = nonzero(rng, -3, 3), b = randInt(rng, -3, 3), n = randInt(rng, 2, 4), x0 = randInt(rng, -1, 1);
    const inner = a * x0 + b, ans = n * inner ** (n - 1) * a;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$h(x) = (${poly([[a, 'x'], [b, '']])})^{${n}}$ 일 때 $h'(${x0})$ 는?`,
      hints: [`바깥 $u^{${n}}$, 안쪽 $u = ${poly([[a, 'x'], [b, '']])}$.`, `$h'(x) = ${n}(${poly([[a, 'x'], [b, '']])})^{${n - 1}}\\cdot ${paren(a)}$`],
      solution: `$x = ${x0}$ 에서 안쪽 값 $u = ${inner}$. $h'(${x0}) = ${n}\\cdot(${inner})^{${n - 1}}\\cdot(${a}) = ${ans}$`,
    };
  },
  rng => { // 값 표로 연쇄법칙
    const a = randInt(rng, -2, 2), b = randInt(rng, 3, 5), p = nonzero(rng, -4, 4), q = nonzero(rng, -4, 4), r = nonzero(rng, -5, 5);
    const ans = q * p;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$g(${a}) = ${b},\\ g'(${a}) = ${p},\\ f'(${b}) = ${q},\\ f'(${a}) = ${r}$ 일 때, $h(x) = f(g(x))$ 의 $h'(${a})$ 는?`,
      hints: ['$h\'(a) = f\'(g(a))\\cdot g\'(a)$: 바깥 함수의 도함수는 <b>안쪽 값</b> $g(a)$ 에서 계산합니다.', `$f'(${b})\\cdot g'(${a})$`],
      solution: `$h'(${a}) = f'(g(${a}))\\,g'(${a}) = f'(${b})\\cdot(${p}) = (${q})(${p}) = ${ans}$. $f'(${a}) = ${r}$ 은 함정입니다.`,
    };
  },
  rng => { // 바깥·안쪽 분해
    const D = pick(rng, DECOMP);
    const opts = shuffle(rng, [D.ok, ...D.bad]);
    const choices = opts.map(([f, g]) => `바깥 $f(u) = ${f}$, 안쪽 $g(x) = ${g}$`);
    const ans = opts.indexOf(D.ok);
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$h(x) = ${D.h}$ 를 $f(g(x))$ 로 올바르게 분해한 것은?`,
      hints: ['$x$에 <b>먼저</b> 하는 계산이 안쪽, 마지막에 하는 계산이 바깥입니다.'],
      solution: `$x$에 먼저 $${D.ok[1]}$ 을 계산하고, 그 결과 $u$에 $${D.ok[0]}$ 을 적용합니다.`,
    };
  },
  rng => { // 원점에서의 sin(kx), e^{kx}, ln(1 + kx)
    const k = nonzero(rng, -5, 5), which = randInt(rng, 0, 2), cc = randInt(rng, 2, 3);
    const kx = k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`, ax = Math.abs(k) === 1 ? 'x' : `${Math.abs(k)}x`;
    const tex = [`\\sin(${kx})`, `e^{${kx}}`, `\\ln(1 ${k < 0 ? '-' : '+'} ${ax})`][which];
    const ans = cc * k;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$h(x) = ${cc}\\,${tex}$ 일 때 $h'(0)$ 는?`,
      hints: ['안쪽 $u = ' + kx + '$ 의 도함수는 ' + k + '입니다.', `바깥 함수의 도함수를 $u = 0$ 에서 계산하면 1입니다(${['$\\cos 0$', '$e^0$', '$\\frac{1}{1 + 0}$'][which]}).`],
      solution: `$h'(x) = ${cc}\\cdot ${['\\cos(' + kx + ')', 'e^{' + kx + '}', `\\frac{1}{1 ${k < 0 ? '-' : '+'} ${ax}}`][which]}\\cdot(${k})$ 이고 $x = 0$ 이면 $${cc}\\cdot 1\\cdot(${k}) = ${ans}$`,
    };
  },
  rng => { // 여러 단계: 세 겹 합성 ((ax + b)² + k)^n
    const a = pick(rng, [1, 2, -1]), b = randInt(rng, -2, 2), k = randInt(rng, -2, 2), n = pick(rng, [2, 3]), x0 = randInt(rng, -1, 1);
    const v = a * x0 + b, u = v * v + k, ans = n * u ** (n - 1) * 2 * v * a;
    const inner = poly([[a, 'x'], [b, '']]), sq = inner === 'x' ? 'x^2' : `(${inner})^2`;
    const kt = k ? ` ${k < 0 ? '-' : '+'} ${Math.abs(k)}` : ''; // k = 0 이면 "+ 0" 을 쓰지 않는다
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$h(x) = \\big(${sq}${kt}\\big)^{${n}}$ 일 때 $h'(${x0})$ 를 구하세요.`,
      hints: [
        `1단계(분해): $v = ${inner}$, $u = v^2${kt}$, $y = u^{${n}}$. 고리가 세 개입니다.`,
        `2단계(순서대로 값 계산): $x = ${x0}$ 이면 $v = ${v}$, $u = ${u}$.`,
        `3단계(고리마다 배율): $\\frac{dv}{dx} = ${a}$, $\\frac{du}{dv} = 2v = ${2 * v}$, $\\frac{dy}{du} = ${n === 2 ? '2u' : `${n}u^{${n - 1}}`} = ${n * u ** (n - 1)}$.`,
        '4단계: 세 배율을 모두 곱합니다.',
      ],
      solution: `$h'(${x0}) = \\frac{dy}{du}\\cdot\\frac{du}{dv}\\cdot\\frac{dv}{dx} = ${n * u ** (n - 1)}\\cdot ${paren(2 * v)}\\cdot ${paren(a)} = ${ans}$`,
    };
  },
  rng => { // "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['연쇄법칙은 "단계마다의 배율을 곱한다"는 말입니다. 각 배율을 어디에서 재는지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u3-01',
  title: '연쇄법칙: 변화율의 곱',
  skill: 'c1u3.chain-rule',
  cards: [
    { tag: '생각해 보기', title: '맞물린 톱니바퀴',
      html: `<p>톱니바퀴 세 개가 차례로 맞물려 있습니다. 첫째 바퀴가 한 바퀴 돌면 둘째 바퀴는 3바퀴 돌고, 둘째 바퀴가 한 바퀴 돌면 셋째 바퀴는 2바퀴 돕니다.</p>
        <p>그렇다면 첫째 바퀴가 한 바퀴 돌 때 셋째 바퀴는 몇 바퀴 돌까요? 대부분 바로 $3 \\times 2 = 6$ 이라고 답합니다. 단계마다의 "배율"을 곱한 것입니다.</p>
        <p>이번 레슨의 질문은 이것입니다. 함수를 여러 겹 겹쳐 쓸 때도, 전체 변화율이 단계마다의 변화율을 곱한 것이 될까요? 답은 "그렇다"이고, 이 규칙이 신경망 학습을 가능하게 하는 계산의 뼈대입니다.</p>` },

    { tag: '왜 필요한가', title: '규칙표에 없는 함수',
      html: `<p>지금까지 거듭제곱, 곱과 몫, 삼각·지수·로그 함수의 도함수를 배웠습니다. 그런데 $\\sin(x^2)$, $e^{-x^2/2}$, $(x^3 + 1)^5$ 같은 함수는 어느 규칙에도 바로 들어맞지 않습니다.</p>
        <p>$(x^3 + 1)^5$ 는 전개하면 되지만 항이 여섯 개나 생기고, $\\sin(x^2)$ 는 전개할 방법이 마땅치 않습니다. 위 그림에서 ${c(COL.sec, '$x^2$')} 과 ${c(COL.f, '$\\sin(x^2)$')} 를 비교해 보세요. 사인 곡선이 $x$ 가 커질수록 점점 빨리 출렁이는데, 안쪽의 $x^2$ 이 점점 빨리 커지기 때문입니다.</p>
        <p>"안쪽이 빨리 변하면 전체도 빨리 변한다"는 이 관찰을 정확한 식으로 만드는 것이 이번 레슨의 목표입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 3.6], y: [-1.5, 4], width: 480, height: 280,
        draw: g => { g.fn(x => x * x, COL.sec, 2, [5, 4]); g.fn(x => Math.sin(x * x), COL.f, 2.5);
          return `${c(COL.sec, '점선: 안쪽 $u = x^2$')} &nbsp; ${c(COL.f, '실선: $\\sin(x^2)$')}`; } }) },

    { tag: '왜 필요한가', title: '함수 안에 함수: 합성',
      html: `<p>$\\sin(x^2)$ 은 두 단계로 계산합니다. 먼저 $x$ 를 제곱해 $u = x^2$ 을 만들고, 그 결과에 사인을 씌워 $y = \\sin u$ 를 얻습니다. 이렇게 한 함수의 출력을 다른 함수의 입력으로 넣은 것을 ${term('합성함수', 'composite function')}라고 하고 $f(g(x))$ 또는 $(f \\circ g)(x)$ 로 씁니다.</p>
        <p>$x$ 에 <b>먼저</b> 적용하는 $g$ 를 ${term('안쪽 함수', 'inner function')}, <b>나중에</b> 적용하는 $f$ 를 ${term('바깥 함수', 'outer function')}라고 부릅니다. 가운데 값 $u = g(x)$ 에 이름을 붙여 두면 계산이 훨씬 깔끔해집니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['바깥 $f(u) = 3u + 1$, 안쪽 $g(x) = e^x$', '바깥 $f(u) = e^u$, 안쪽 $g(x) = 3x + 1$', '바깥 $f(u) = e^u$, 안쪽 $g(x) = 3$', '바깥 $f(u) = 3u$, 안쪽 $g(x) = e^{x+1}$'],
        prompt: '$h(x) = e^{3x + 1}$ 을 $f(g(x))$ 로 올바르게 나눈 것은?',
        hint: '$x$ 가 주어졌을 때 계산기로 무엇을 먼저 누를지 생각해 보세요.',
        why: '$x$ 에 먼저 $3x + 1$ 을 계산하고(안쪽), 그 결과에 지수함수를 씌웁니다(바깥). 그래서 $u = 3x + 1$, $y = e^u$ 입니다.' } },

    { tag: '숫자로 먼저', title: '조금 움직이면 몇 배가 될까',
      html: `<p>가장 단순한 예로 시작합니다. 안쪽 $u = x^2$, 바깥 $y = u^3$ 이고, 합치면 $y = (x^2)^3 = x^6$ 입니다. 전개한 결과를 이미 알기 때문에 나중에 답을 확인할 수 있습니다.</p>`,
      mount: el => createGraph(el, { width: 520, height: 320, x: [-4.3, 5.3], y: [-3.6, 3.6], state: { x: 1, dx: 0.1 },
        controls: '<label class="row">Δx <input type="range" min="0.01" max="0.3" step="0.01" data-s="dx"><b data-out="dx"></b></label>',
        draw: chainDrawFor(SQ, CUBE) }) },

    { tag: '숫자로 먼저', title: '0.1만큼 움직이면',
      html: `<p>앞 카드의 그림은 이 과정을 수직선 세 개로 보여 줍니다. 위 수직선의 작은 구간이 가운데로, 다시 아래로 옮겨지며 폭이 늘어납니다. 각 단계에서 폭이 <b>몇 배</b>가 되는지가 그 단계의 변화율입니다.</p>
        <p>숫자로 따라가 봅시다. $x = 1$ 에서 ${c(COL.tan, '$x$ 를 $\\Delta x = 0.1$ 만큼')} 움직이면 ${c(COL.sec, `$u$ 는 $1$ 에서 $1.21$ 로, 즉 $\\Delta u = ${num(s01.du)}$ 만큼`)} 변하고, ${c(COL.df, `$y$ 는 $1$ 에서 $1.21^3$ 으로, 즉 $\\Delta y = ${num(s01.dy)}$ 만큼`)} 변합니다.</p>
        <p>단계마다 폭이 몇 배가 되었는지, 그리고 $\\Delta x$ 를 더 줄이면 그 배율이 어디로 다가가는지를 다음 카드의 표에서 확인합니다.</p>` },

    { tag: '숫자로 먼저', title: '단계마다의 배율 표',
      html: `<p>$\\Delta x$ 를 점점 줄이며 단계마다의 배율을 계산했습니다. ${c(COL.sec, '첫 단계 배율 $\\Delta u / \\Delta x$')} 와 ${c(COL.df, '둘째 단계 배율 $\\Delta y / \\Delta u$')}, 그리고 전체 배율 $\\Delta y / \\Delta x$ 입니다.</p>
        ${numTable}
        <p>$\\Delta x$ 가 작아질수록 첫 단계 배율은 <b>2</b>로, 둘째 단계 배율은 <b>3</b>으로, 전체 배율은 <b>6</b>으로 다가갑니다. 2는 $u = x^2$ 의 $x = 1$ 에서의 기울기 $2x$ 이고, 3은 $y = u^3$ 의 $u = 1$ 에서의 기울기 $3u^2$ 입니다.</p>
        <p>그리고 $6 = 2 \\times 3$ 입니다. 전개해서 확인해도 $(x^6)' = 6x^5$ 이므로 $x = 1$ 에서 6, 톱니바퀴와 똑같은 결과입니다.</p>` },

    { tag: '숫자로 먼저', title: '분수 두 개의 곱',
      html: `<p>표에서 전체 배율이 두 배율의 곱과 같았던 것은 우연이 아닙니다. 아무 $\\Delta x$ 에 대해서도 다음 등식이 성립합니다($\\Delta u \\ne 0$ 일 때).</p>
        <p>$$\\frac{\\Delta y}{\\Delta x} = \\frac{\\Delta y}{\\Delta u}\\cdot\\frac{\\Delta u}{\\Delta x}$$</p>
        <p>우변에서 $\\Delta u$ 가 분모와 분자에 한 번씩 있어 정말로 약분되기 때문입니다. 이 $\\Delta$ 들은 실제 숫자이므로 분수 계산이 그대로 통합니다. $\\Delta x$ 를 0으로 보내면 오른쪽 두 분수가 각각 그 단계의 도함수로 다가가고, 왼쪽은 전체 도함수로 다가갑니다.</p>`,
      check: { kind: 'numeric', answer: 192, expected: '192',
        prompt: '같은 $u = x^2$, $y = u^3$ 에서 이번에는 $x = 2$ 입니다. 전체 배율 $\\dfrac{dy}{dx}$ 는?',
        hint: '$x = 2$ 이면 $u = 4$ 입니다. 첫 단계 배율 $2x$ 와 둘째 단계 배율 $3u^2$ 을 각각 계산해 곱하세요.',
        why: '첫 단계 배율 $2x = 4$, 둘째 단계 배율 $3u^2 = 3\\cdot 16 = 48$ 이므로 $4 \\times 48 = 192$. 전개해서 $6x^5 = 6\\cdot 32 = 192$ 로 확인됩니다. 둘째 단계 배율을 $u = 4$ 에서 쟀다는 점에 주목하세요.' } },

    { tag: '직접 해 보기', title: '구간이 늘었다 줄었다',
      html: `<p>이번에는 조금 더 흥미로운 함수입니다. ${c(COL.tan, '$x$')} 가 ${c(COL.sec, '$u = g(x) = \\dfrac{x^2}{2}$')} 를 거치고, 다시 ${c(COL.df, '$y = f(u) = 2\\sin u$')} 를 거칩니다. $x$ 와 $\\Delta x$ 를 바꿔 보며 ${c(COL.df, '맨 아래 구간')}이 좌우로 뒤집히는 $x$ 도 찾아보세요.</p>`,
      mount: el => createGraph(el, { width: 520, height: 320, x: [-4.3, 5.3], y: [-3.6, 3.6], state: { x: 1, dx: 0.3 },
        controls: '<label class="row">x <input type="range" min="-1.5" max="2.5" step="0.05" data-s="x"><b data-out="x"></b></label><label class="row">Δx <input type="range" min="0.01" max="0.6" step="0.01" data-s="dx"><b data-out="dx"></b></label>',
        draw: chainDrawFor(SQ_HALF, TWO_SIN) }) },

    { tag: '직접 해 보기', title: '구간이 뒤집히는 곳',
      html: `<p>앞 카드의 그림에서 $\\Delta x$ 를 작게 하면 "실제 $\\Delta y / \\Delta x$"가 두 배율의 곱에 가까워집니다.</p>
        <p>${c(COL.df, '맨 아래 구간')}이 좌우로 뒤집히는 곳은 둘째 단계 배율 $2\\cos u$ 가 음수가 되는 곳입니다. 이때 전체 변화율도 음수가 됩니다.</p>
        <p>첫 단계 배율 $x$ 가 양수여도, 둘째 단계 배율이 음수이면 곱이 음수가 됩니다. 구간의 방향이 뒤집힌다는 것은 $x$ 가 커질 때 $y$ 는 작아진다는 뜻입니다.</p>` },

    { tag: '직접 해 보기', title: '접선 기울기로 확인하기',
      html: `<p>같은 함수 $h(x) = 2\\sin\\!\\big(\\tfrac{x^2}{2}\\big)$ 를 보통의 그래프로 그렸습니다. 점 P를 끌어 보세요. 아래 숫자에서 "안쪽 배율 × 바깥 배율"이 ${c(COL.tan, '접선')}의 기울기와 언제나 같습니다.</p>
        <p>$x = 0$ 근처에서는 안쪽 배율 $x$ 가 0에 가까워 곡선이 평평합니다. $x$ 가 커지면 안쪽 배율이 커져 곡선이 가팔라지지만, 바깥 배율 $2\\cos u$ 가 0이 되는 곳($u = \\frac{\\pi}{2}$, 즉 $x = \\sqrt{\\pi} \\approx 1.77$)에서는 다시 평평해집니다. 두 배율 중 하나만 0이어도 곱은 0입니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-2.6, 2.6], width: 500, height: 300,
        points: [{ id: 'P', x: 1, on: hFn, color: COL.f, label: 'P', draggable: true }],
        draw: tanDraw }) },

    { tag: '일반화', title: '연쇄법칙을 식으로',
      html: `<p>지금까지 본 것을 한 문장으로 정리하면 "합성함수의 변화율은 각 단계 변화율의 곱"입니다. 이것을 ${term('연쇄법칙', 'chain rule')}이라고 하고 두 가지 표기로 씁니다.</p>
        <p class="big-idea">$$\\big(f(g(x))\\big)' = f'\\big(g(x)\\big)\\cdot g'(x) \\qquad\\text{즉}\\qquad \\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}$$</p>
        <p>"다음 단계"를 눌러 기호 하나하나가 수직선 그림의 무엇인지 읽어 봅시다.</p>`,
      steps: [
        `$g'(x)$ 또는 $\\dfrac{du}{dx}$: ${c(COL.sec, '첫 단계 배율')}. $x$ 수직선의 작은 구간이 $u$ 수직선에서 몇 배가 되는지입니다. "안쪽의 도함수"라고 부릅니다.`,
        `$f'(u)$ 또는 $\\dfrac{dy}{du}$: ${c(COL.df, '둘째 단계 배율')}. $u$ 수직선의 작은 구간이 $y$ 수직선에서 몇 배가 되는지입니다. "바깥의 도함수"입니다.`,
        '$f\'\\big(g(x)\\big)$: 둘째 단계 배율을 <b>어디에서</b> 재는지 알려 줍니다. $f$ 의 입력은 $x$ 가 아니라 $u = g(x)$ 이므로, 바깥 도함수에는 안쪽 값을 넣습니다. "바깥은 미분하되 안쪽은 그대로 둔다"는 말이 이 뜻입니다.',
        '곱 "$\\cdot$": 두 배율을 곱합니다. 톱니바퀴의 $3 \\times 2$ 와 같은 곱입니다.',
        '라이프니츠 표기 $\\frac{dy}{du}\\cdot\\frac{du}{dx}$ 는 $du$ 가 약분되는 것처럼 보여 외우기 좋습니다. 다만 $\\frac{dy}{du}$ 는 진짜 분수가 아니라 극한입니다. 앞 카드의 $\\Delta$ 분수가 극한으로 가면서 이 모양을 물려받았다고 생각하면 됩니다.',
      ] },

    { tag: '일반화', title: '바깥 도함수는 안쪽 값에서',
      html: `<p>연쇄법칙에서 가장 자주 틀리는 곳이 바깥 도함수를 계산하는 <b>위치</b>입니다. $h(x) = f(g(x))$ 의 $x = a$ 에서의 기울기는 세 단계로 구합니다.</p>
        <p>먼저 안쪽 값 $g(a)$ 를 계산합니다. 다음으로 바깥 함수의 기울기를 그 위치 $g(a)$ 에서 잽니다. 마지막으로 안쪽 기울기 $g'(a)$ 를 곱합니다. 식으로는 $h'(a) = f'(g(a))\\cdot g'(a)$ 입니다.</p>
        <p>함수의 식을 몰라도 이 세 숫자만 있으면 답이 나온다는 점이 중요합니다. 다음 레슨의 역전파도 바로 이런 식으로, 숫자만 주고받으며 기울기를 계산합니다.</p>`,
      check: { kind: 'numeric', answer: 12, expected: '12',
        prompt: '$g(2) = 5$, $g\'(2) = 3$, $f\'(5) = 4$, $f\'(2) = 7$ 입니다. $h(x) = f(g(x))$ 일 때 $h\'(2)$ 는?',
        hint: '바깥 도함수는 $x = 2$ 가 아니라 안쪽 값 $g(2) = 5$ 에서 계산합니다.',
        why: '$h\'(2) = f\'(g(2))\\cdot g\'(2) = f\'(5)\\cdot 3 = 4 \\times 3 = 12$. $f\'(2) = 7$ 을 쓰면 $21$ 이 되는데, 이것은 바깥 함수가 실제로 일하지 않는 위치의 기울기입니다.' } },

    { tag: '유도', title: '왜 곱이 되는가',
      html: '<p>숫자 표에서 본 것을 일반적인 함수로 확인합니다. $g$ 는 $a$ 에서, $f$ 는 $g(a)$ 에서 미분가능하다고 둡니다. 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '<b>1단계.</b> $x$ 를 $a$ 에서 $a + \\Delta x$ 로 움직이면 안쪽 값이 $\\Delta u = g(a + \\Delta x) - g(a)$ 만큼, 바깥 값이 $\\Delta y = f(g(a) + \\Delta u) - f(g(a))$ 만큼 변합니다.',
        '<b>2단계.</b> $\\Delta u \\ne 0$ 이면 $$\\frac{\\Delta y}{\\Delta x} = \\frac{\\Delta y}{\\Delta u}\\cdot\\frac{\\Delta u}{\\Delta x}$$ 가 정확히 성립합니다. 진짜 숫자끼리의 약분이므로 문제가 없습니다.',
        '<b>3단계.</b> $\\Delta x \\to 0$ 이면 $\\dfrac{\\Delta u}{\\Delta x} \\to g\'(a)$ 입니다. $g$ 의 도함수의 정의 그대로입니다.',
        '<b>4단계.</b> $g$ 는 미분가능하므로 연속이고, 따라서 $\\Delta x \\to 0$ 이면 $\\Delta u \\to 0$ 입니다. 그러면 $\\dfrac{\\Delta y}{\\Delta u}$ 는 "$f$ 의 $g(a)$ 에서의 차분몫"이므로 $f\'(g(a))$ 로 갑니다.',
        '<b>5단계.</b> 두 극한의 곱으로 $$h\'(a) = f\'(g(a))\\cdot g\'(a).$$',
        '<b>남은 구멍.</b> 안쪽 함수가 잠깐 평평해서 $\\Delta u = 0$ 이 되는 $\\Delta x$ 가 있으면 2단계의 나눗셈을 할 수 없습니다. 이 경우까지 처리하는 증명은 완료 화면의 "더 엄밀하게"에 있습니다. 결론은 똑같습니다.',
      ] },

    { tag: '유도', title: '고리가 더 많아도 곱하면 된다',
      html: `<p>세 겹 이상 합성해도 같은 논리를 반복하면 됩니다. $x \\to v \\to u \\to y$ 로 이어지면, 사슬의 고리마다 배율이 하나씩 생기고 전체 배율은 그 곱입니다.</p>
        <p>$$\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dv}\\cdot\\frac{dv}{dx}$$</p>
        <p>예를 들어 $y = \\sin\\big((3x + 1)^2\\big)$ 는 $v = 3x + 1$, $u = v^2$, $y = \\sin u$ 로 나뉩니다. 고리별 배율은 $3$, $2v$, $\\cos u$ 이므로 $$y' = \\cos\\big((3x+1)^2\\big)\\cdot 2(3x + 1)\\cdot 3.$$ 바깥부터 안쪽으로 한 겹씩 벗겨 가며 배율을 곱한다고 기억하면 됩니다. "연쇄(chain)"라는 이름이 여기서 왔습니다.</p>` },

    { tag: '유도', title: '미뤄 두었던 두 가지 증명',
      html: '<p>앞 단원에서 "연쇄법칙을 배운 뒤에 증명한다"고 미뤄 둔 것이 두 가지 있습니다. 이제 할 수 있습니다.</p>',
      steps: [
        '<b>실수 지수의 거듭제곱 법칙.</b> $x > 0$ 이면 $x^r = e^{r\\ln x}$ 로 쓸 수 있습니다. 안쪽 $u = r\\ln x$, 바깥 $e^u$ 입니다.',
        '연쇄법칙: $\\dfrac{d}{dx}e^{r\\ln x} = e^{r\\ln x}\\cdot\\dfrac{r}{x} = x^r\\cdot\\dfrac{r}{x} = r x^{r-1}$. 정수가 아닌 지수, 예를 들어 $\\sqrt{x} = x^{1/2}$ 에도 거듭제곱 법칙이 통한다는 뜻입니다.',
        '<b>지수함수 $b^x$ 의 도함수.</b> $b \\gt 0$ 이면 $b^x = e^{x\\ln b}$ 로 쓸 수 있습니다. 안쪽 $u = x\\ln b$ 의 배율은 상수 $\\ln b$, 바깥은 $e^u$ 입니다.',
        '연쇄법칙: $$\\frac{d}{dx}b^x = e^{x\\ln b}\\cdot\\ln b = b^x\\ln b.$$ 앞 단원의 표에서 $k_2 \\approx 0.693$, $k_3 \\approx 1.099$ 로 재 두었던 비례상수 $k_b$ 가 정말 $\\ln b$ 라는 증명입니다.',
        '<b>덤.</b> 몫의 법칙도 연쇄법칙으로 다시 얻을 수 있습니다. $\\dfrac1g = g^{-1}$ 을 미분하면 $-\\dfrac{g\'}{g^2}$ 이고, $\\dfrac fg = f\\cdot\\dfrac1g$ 에 곱의 법칙을 쓰면 $\\dfrac{f\'g - fg\'}{g^2}$ 이 나옵니다.',
      ] },

    { tag: '흔한 오해', title: '틀린 공식을 그래프로 보면',
      html: `<p>$h(x) = \\sin(x^2)$ 의 도함수로 자주 나오는 틀린 답 세 가지를 진짜 도함수와 겹쳐 그렸습니다. 메뉴에서 하나씩 골라 ${c(COL.sec, '틀린 곡선')}이 ${c(COL.df, '진짜 도함수')}와 어디서 어긋나는지 보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-5, 5], width: 500, height: 320, state: { which: 'noinner' },
        points: [{ id: 'P', x: 1.6, on: x => Math.sin(x * x), color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">틀린 답 <select data-s="which">${Object.entries(WRONG).map(([k, W]) => `<option value="${k}">${W.label}</option>`).join('')}</select></label>`,
        draw: wrongDraw }) },

    { tag: '흔한 오해', title: '안쪽 배율과 바깥 위치를 놓치면',
      html: `<p>앞 카드의 메뉴에서 처음 두 틀린 답을 고르면, 각각 다음 실수 때문에 진짜 도함수와 어긋납니다.</p>
        <div class="note warn"><b>오해 1. "바깥만 미분하면 된다"</b>
          $\\cos(x^2)$ 은 바깥 배율만 쓴 것입니다. 안쪽 $x^2$ 이 $x$ 보다 $2x$ 배 빠르게 변한다는 사실이 빠졌습니다. 그래서 $x$ 가 클수록 틀린 정도가 커집니다.</div>
        <div class="note warn"><b>오해 2. "바깥 도함수에 $x$ 를 넣는다"</b>
          $\\cos(x)\\cdot 2x$ 는 바깥 배율을 엉뚱한 위치 $x$ 에서 잰 것입니다. 사인이 실제로 받는 입력은 $x^2$ 입니다.</div>` },

    { tag: '흔한 오해', title: '표기와 순서에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "도함수끼리 합성하면 된다: $(f \\circ g)' = f' \\circ g'$"</b>
          $\\sin(x^2)$ 에 적용하면 $\\cos(2x)$ 가 되는데, 두 카드 앞의 그래프에서 셋째 메뉴를 골라 보면 알 수 있듯 전혀 다른 곡선입니다. 연쇄법칙은 합성이 아니라 <b>곱</b>입니다.</div>
        <div class="note warn"><b>오해 4. "합성 순서는 상관없다"</b>
          $\\sin(x^2)$ 과 $(\\sin x)^2$ 은 다른 함수입니다. 앞의 것은 $2x\\cos(x^2)$, 뒤의 것은 바깥이 제곱이라서 $2\\sin x\\cos x$ 입니다. 어느 쪽이 먼저 적용되는지를 먼저 확인하세요.</div>
        <div class="note warn"><b>오해 5. "$du$ 가 약분되니까 연쇄법칙은 당연하다"</b>
          $\\frac{dy}{du}$ 는 분수가 아니라 극한이라 그 자체로는 약분할 수 없습니다. 약분이 통하는 것은 극한을 취하기 전의 $\\Delta$ 분수이고, 그때도 $\\Delta u = 0$ 인 경우를 따로 다뤄야 합니다.</div>` },

    { tag: '풀이 예제', title: '괄호의 다섯제곱',
      html: '<p>문제: $h(x) = (x^3 + 1)^5$ 의 $x = 1$ 에서의 기울기를 구하라. 전개하지 말고 연쇄법칙으로 풀어 보세요.</p>',
      steps: [
        '분해: 안쪽 $u = x^3 + 1$, 바깥 $y = u^5$.',
        '고리별 배율: $\\dfrac{du}{dx} = 3x^2$, $\\dfrac{dy}{du} = 5u^4$. 따라서 $h\'(x) = 5(x^3 + 1)^4\\cdot 3x^2$.',
        '$x = 1$ 에서 안쪽 값 $u = 2$ 를 먼저 구합니다. 바깥 배율은 $5\\cdot 2^4 = 80$, 안쪽 배율은 $3\\cdot 1^2 = 3$.',
        '곱: $h\'(1) = 80 \\times 3 = 240$. 전개했다면 $x^{15} + 5x^{12} + 10x^9 + 10x^6 + 5x^3 + 1$ 을 미분해 $15 + 60 + 90 + 60 + 15 = 240$ 으로 같은 답이 나옵니다. 연쇄법칙이 훨씬 짧습니다.',
      ] },

    { tag: '풀이 예제', title: '종 모양 곡선의 기울기',
      html: `<p>문제: 정규분포의 모양을 만드는 $h(x) = e^{-x^2/2}$ 의 도함수를 구하고, $x = 1$ 에서의 ${c(COL.tan, '접선')} 기울기를 계산하라.</p>`,
      mount: el => createGraph(el, { x: [-3.2, 3.2], y: [-0.6, 1.3], width: 480, height: 260,
        draw: g => { g.fn(bell, COL.f, 2.5); g.line(1, bell(1), dbell(1), COL.tan, 2); g.dot(1, bell(1), COL.f, 5);
          return `${c(COL.tan, `$x = 1$ 에서 접선 기울기 $= ${fmt(dbell(1), 4)}$`)}`; } }),
      steps: [
        '분해: 안쪽 $u = -\\dfrac{x^2}{2}$, 바깥 $y = e^u$.',
        '고리별 배율: $\\dfrac{du}{dx} = -x$, $\\dfrac{dy}{du} = e^u$ (지수함수는 자기 자신이 도함수).',
        '곱하고 $u$ 를 되돌려 놓기: $h\'(x) = e^{-x^2/2}\\cdot(-x) = -x\\,e^{-x^2/2}$.',
        `$x = 1$: $h'(1) = -e^{-1/2} \\approx ${fmt(dbell(1), 4)}$. 그림의 접선 기울기와 같습니다. 해석: $x \\gt 0$ 에서는 $-x$ 때문에 기울기가 음수라 곡선이 내려가고, $x = 0$ 에서는 안쪽 배율이 0이라 꼭대기에서 평평합니다.`,
      ] },

    { tag: 'AI 연결', title: '깊은 신경망은 긴 합성함수',
      html: `<p>신경망은 층을 차례로 통과시키는 계산입니다. 입력 $x$ 가 첫 층 $f_1$ 을 지나 $h_1 = f_1(x)$ 가 되고, 둘째 층을 지나 $h_2 = f_2(h_1)$ 이 되는 식으로 이어지다가, 마지막에 손실 함수 $L$ 이 "얼마나 틀렸는지"를 숫자 하나로 냅니다. 전체는 $L = \\ell(f_n(\\cdots f_2(f_1(x))))$, 아주 긴 합성함수입니다.</p>
        <p>학습은 각 층의 가중치를 손실이 줄어드는 쪽으로 조금씩 고치는 일이고, 그 방향을 알려 주는 것이 손실의 기울기입니다. 첫 층 가중치가 손실에 미치는 영향은 모든 층을 거쳐 전달되므로, 연쇄법칙에 따라 <b>층마다의 배율을 전부 곱한 값</b>이 됩니다.</p>
        <p>이 곱을 출력 쪽부터 거꾸로 한 고리씩 계산해 나가는 방법이 ${term('역전파', 'backpropagation')}입니다. 앞에서 본 "바깥 배율은 안쪽 값에서 잰다"는 규칙 때문에, 순전파에서 계산한 중간 값들을 기억해 두었다가 역전파 때 다시 씁니다. 자세한 절차는 다음 레슨에서 계산 그래프로 봅니다.</p>` },

    { tag: 'AI 연결', title: '곱이 길어지면 생기는 일',
      html: `<p>배율을 수십 번 곱하면 결과가 극단으로 갑니다. 슬라이더로 층마다의 배율 $k$ 를 바꿔 보세요. ${c(COL.tan, '점')}은 $n$ 층을 지난 뒤의 전체 배율 $k^n$ 입니다(세로축은 로그 눈금).</p>
        <p>$k$ 를 1보다 작게도, 크게도 움직여 보며 점들이 어느 쪽으로 달아나는지 보세요.</p>`,
      mount: el => createGraph(el, { x: [0, 31], y: [-12, 4], width: 480, height: 280, state: { k: 0.5 },
        controls: '<label class="row">배율 k <input type="range" min="0.2" max="1.4" step="0.05" data-s="k"><b data-out="k"></b></label>',
        draw: depthDraw }) },

    { tag: 'AI 연결', title: '기울기 소실과 폭발',
      html: `<p>$k$ 가 1보다 작으면 곱이 지수적으로 줄어, $k = 0.8$ 만 되어도 30층 뒤에는 약 $0.001$ 만 남아 앞쪽 층이 거의 배우지 못합니다. 이것이 ${term('기울기 소실', 'vanishing gradient')}입니다. 반대로 $k$ 가 1보다 크면 곱이 지수적으로 커집니다(${term('기울기 폭발', 'exploding gradient')}).</p>
        <p>깊은 신경망 설계의 많은 부분이 이 배율을 1 근처로 유지하려는 노력입니다. 활성함수가 배율에 어떤 영향을 주는지는 이 단원의 마지막 레슨에서 다룹니다.</p>`,
      check: { kind: 'numeric', answer: 0.1216, tol: 0.001, expected: '0.1216',
        prompt: '층마다 배율이 $0.9$ 인 층 20개를 지나면 전체 배율 $0.9^{20}$ 은 약 얼마인가요? (소수 넷째 자리까지, 앞 카드의 슬라이더로 확인해도 됩니다)',
        hint: '$0.9^{10} \\approx 0.3487$ 이고, $0.9^{20} = (0.9^{10})^2$ 입니다.',
        why: '$0.9^{20} \\approx 0.1216$. 층마다 겨우 10%씩 줄어도 20층이면 원래의 8분의 1 정도만 남습니다. 층이 100개라면 $0.9^{100} \\approx 0.0000266$ 입니다.' } },
  ],
  extras: [
    { kind: 'code', title: '배율의 곱으로 기울기 계산하기',
      html: '<p>세 겹 합성함수의 기울기를 연쇄법칙(단계별 배율의 곱)과 수치 미분으로 비교하고, 배율 0.5짜리 층을 여러 개 쌓으면 기울기가 어떻게 되는지 봅니다.</p>',
      code: `import numpy as np

# y = sin(u),  u = v**2,  v = 3x + 1
x = 0.2
v = 3 * x + 1;  u = v ** 2;  y = np.sin(u)
dv_dx, du_dv, dy_du = 3.0, 2 * v, np.cos(u)       # 각 단계의 배율
chain = dy_du * du_dv * dv_dx

f = lambda x: np.sin((3 * x + 1) ** 2)
numeric = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6
print("단계 배율:", round(dv_dx, 4), round(du_dv, 4), round(dy_du, 4))
print("연쇄법칙:", chain, " 수치:", numeric)

# 층마다 배율이 0.5 라면?
for depth in [1, 5, 10, 20, 50]:
    print(f"{depth:2d}층 → 기울기 배율 {0.5 ** depth:.2e}")` },
    { kind: 'rigor', title: '연쇄법칙의 증명',
      html: `<p>순진한 증명 $\\frac{\\Delta y}{\\Delta x} = \\frac{\\Delta y}{\\Delta u}\\cdot\\frac{\\Delta u}{\\Delta x}$ 는 $\\Delta u = 0$ 이 될 수 있어서(안쪽 함수가 잠시 평평하면) 그대로는 틀립니다. 국소 선형성을 쓰면 깔끔합니다.</p>
        <p>$f$가 $b = g(a)$ 에서 미분가능하므로 $f(b + k) - f(b) = \\big(f'(b) + \\varepsilon(k)\\big)k$, 단 $\\varepsilon(k) \\to 0$ ($k \\to 0$), $\\varepsilon(0) = 0$ 으로 정의. 이제 $k = g(a+h) - g(a)$ 를 넣으면 $$\\frac{f(g(a+h)) - f(g(a))}{h} = \\big(f'(b) + \\varepsilon(k)\\big)\\frac{g(a+h) - g(a)}{h}.$$ $h \\to 0$ 이면 $g$의 연속성으로 $k \\to 0$, 따라서 $\\varepsilon(k) \\to 0$ 이고 우변 $\\to f'(g(a))\\,g'(a)$. ∎ ($k = 0$ 인 경우도 양변이 0으로 성립.)</p>` },
  ],
  practice: { count: 7, generators },
};
