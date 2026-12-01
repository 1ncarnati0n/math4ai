// C1-U2 도함수: 정의와 기본 규칙 · 레슨 2: 도함수의 정의와 미분가능성
// 카드형(2026-12): 점마다의 f'(a)를 모으면 새 함수 f' → 정의로 구하기(1/x, √x) → 극한이 없는 점(꺾임·수직 접선·불연속) → 미분가능 ⇒ 연속.
// 범위: f와 f' 그래프를 함께 읽는 법은 c1u2-03, 미분 규칙은 c1u2-04부터.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const shift = k => (k < 0 ? `x + ${-k}` : `x - ${k}`); // "x - k"
const num = x => String(+x.toFixed(6));
const dq = (f, a, h) => (f(a + h) - f(a)) / h; // 차분몫

// ---------- 숫자로 먼저: x²의 접선 기울기를 점마다 모으기 ----------
const sq = x => x * x;
const AS = [-2, -1, 0, 1, 2, 3];
const slopeTable = `<table class="numtab">
  <tr><th>점 $a$</th>${AS.map(a => `<td>${a}</td>`).join('')}</tr>
  <tr><th>차분몫 ($h = 0.001$)</th>${AS.map(a => `<td>${num(dq(sq, a, 0.001))}</td>`).join('')}</tr>
  <tr><th>극한 $f'(a)$</th>${AS.map(a => `<td>${2 * a}</td>`).join('')}</tr></table>`;

function dotsDraw(g, s) {
  g.fn(sq, COL.f, 2.5);
  const shown = AS.slice(0, s.k);
  for (const a of shown) {
    g.segment(a - 0.6, sq(a) - 1.2 * a, a + 0.6, sq(a) + 1.2 * a, COL.tan, 2);
    g.dot(a, sq(a), COL.f, 4);
    g.segment(a, sq(a), a, 2 * a, COL.gray, 1, [3, 3]);
    g.dot(a, 2 * a, COL.df, 6);
  }
  if (s.join) g.fn(x => 2 * x, COL.df, 2, [6, 4]);
  return `${c(COL.tan, `짧은 접선 ${shown.length}개`)}, ${c(COL.df, '점')}의 높이 = 같은 $x$ 에서의 접선 기울기<br>
    ${s.join ? c(COL.df, '점들은 모두 직선 $y = 2x$ 위에 있습니다.') : '<span class="muted">"점 잇기"를 켜 보세요.</span>'}`;
}

// ---------- 직접 해 보기: 차분몫 함수 D_h(x)가 h → 0 일 때 f′(x)로 다가간다 ----------
const cub = x => x ** 3 / 3 - x, dcub = x => x * x - 1;
function dqDraw(g, s) {
  const h = s.h;
  g.fn(cub, COL.f, 2.5);
  g.fn(dcub, PAL.orangeSoft, 8);
  g.fn(x => dq(cub, x, h), COL.df, 2, [6, 4]);
  let err = 0;
  for (let x = -3; x <= 3; x += 0.01) err = Math.max(err, Math.abs(dq(cub, x, h) - dcub(x)));
  return `${c(COL.f, '$f(x) = \\frac{x^3}{3} - x$')} · ${c(COL.df, `점선: $\\frac{f(x + ${fmt(h, 2)}) - f(x)}{${fmt(h, 2)}}$`)} · ${c(COL.df, "옅은 띠: $f'(x) = x^2 - 1$")}<br>
    <span class="muted">화면 안에서 가장 크게 벌어진 곳의 차이: ${fmt(err, 3)}</span>`;
}

// ---------- 유도: √x 와 그 접선 (0 근처에서 접선이 곧추선다) ----------
function sqrtDraw(g, s) {
  const x = Math.max(0.01, s.points.P.x), y = Math.sqrt(x), m = 1 / (2 * y);
  s.points.P.x = x;
  g.fn(t => (t >= 0 ? Math.sqrt(t) : NaN), COL.f, 2.5);
  g.line(x, y, m, COL.tan, 2);
  return `$x = ${fmt(x, 2)}$ 에서 ${c(COL.tan, `접선 기울기 $\\dfrac{1}{2\\sqrt{x}} = ${fmt(m, 3)}$`)}<br><span class="muted">P를 0 쪽으로 끌어 보세요.</span>`;
}

// ---------- 극한이 없는 점들 ----------
const HS = [1, 0.1, 0.01, 0.001];
const absTable = `<table class="numtab">
  <tr><th>$h$</th>${HS.slice(0, 3).map(h => `<td>${h}</td>`).join('')}${HS.slice(0, 3).map(h => `<td>${-h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{|0 + h| - |0|}{h}$</th>${HS.slice(0, 3).map(h => `<td>${num(Math.abs(h) / h)}</td>`).join('')}${HS.slice(0, 3).map(h => `<td>${num(Math.abs(-h) / -h)}</td>`).join('')}</tr></table>`;
function absDraw(g) {
  g.fn(Math.abs, COL.f, 2.5);
  g.segment(0, 0, 1.6, 1.6, COL.sec, 3);
  g.segment(0, 0, -1.6, 1.6, COL.df, 3);
  g.dot(0, 0, COL.f, 5);
  return `${c(COL.sec, '오른쪽 할선: 기울기 1')} · ${c(COL.df, '왼쪽 할선: 기울기 −1')}<br><span class="muted">$h$ 를 아무리 줄여도 두 직선은 그대로입니다.</span>`;
}

const cbrtTable = `<table class="numtab">
  <tr><th>$h$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sqrt[3]{h} - 0}{h}$</th>${HS.map(h => `<td>${num(Math.cbrt(h) / h)}</td>`).join('')}</tr></table>`;
function cbrtCurve(g) { // 수직에 가까운 부분은 g.fn이 끊으므로 x = y³ 로 매개변수 곡선을 그린다
  const [y0, y1] = g.Y, n = 300;
  for (let i = 0; i < n; i++) { const p = y0 + (y1 - y0) * i / n, q = y0 + (y1 - y0) * (i + 1) / n; g.segment(p ** 3, p, q ** 3, q, COL.f, 2.5); }
}
function cbrtDraw(g) {
  cbrtCurve(g);
  for (const h of [1, 0.1, 0.01]) { g.line(0, 0, Math.cbrt(h) / h, COL.sec, 1.5); g.dot(h, Math.cbrt(h), COL.sec, 4); }
  g.segment(0, g.Y[0], 0, g.Y[1], COL.tan, 2, [6, 4]);
  return `${c(COL.sec, '할선')} 세 개($h = 1, 0.1, 0.01$)가 점점 곧추서서 ${c(COL.tan, '세로축(수직선)')}에 다가갑니다.`;
}

const J = x => (x < 1 ? 0.5 * x : 0.5 * x + 1);
const jumpTable = `<table class="numtab">
  <tr><th>$h$</th>${HS.map(h => `<td>${-h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{f(1 + h) - f(1)}{h}$</th>${HS.map(h => `<td>${num(dq(J, 1, -h))}</td>`).join('')}</tr></table>`;
function jumpDraw(g) {
  g.fn(x => (x < 1 ? 0.5 * x : NaN), COL.f, 2.5);
  g.fn(x => (x >= 1 ? 0.5 * x + 1 : NaN), COL.f, 2.5);
  g.dot(1, 0.5, COL.f, 5, true); g.dot(1, 1.5, COL.f, 5);
  for (const h of [-1, -0.5, -0.2]) { g.segment(1 + h, J(1 + h), 1, 1.5, COL.sec, 1.5); g.dot(1 + h, J(1 + h), COL.sec, 4); }
  return `${c(COL.sec, '왼쪽 할선')}의 기울기: ${[-1, -0.5, -0.2].map(h => num(dq(J, 1, h))).join(', ')}<br><span class="muted">왼쪽 점이 다가올수록 할선이 점점 가팔라집니다.</span>`;
}

// ---------- 직접 해 보기: 확대 렌즈 ----------
const ZF = {
  smooth: { label: '매끄러운 곡선', f: x => 0.5 * x * x - 0.5 * x + 0.5 },
  abs: { label: '꺾인 점 |x − 1|', f: x => Math.abs(x - 1) },
  cbrt: { label: '수직 접선 ∛(x − 1)', f: x => Math.cbrt(x - 1) },
  jump: { label: '점프', f: J },
};
// 확대 위젯: which로 처음 고른 함수를 정한다
const zoomGraph = (el, which) => createGraph(el, { x: [-1, 3], y: [-1.5, 2.5], height: 300, state: { which, a: 1, z: 0 },
  controls: `<label class="row">함수 <select data-s="which">${Object.entries(ZF).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
    <label class="row">a <input type="range" min="0" max="2" step="0.05" data-s="a"><b data-out="a"></b></label>
    <label class="row">확대 <input type="range" min="0" max="3" step="0.05" data-s="z"></label>`,
  view: s => { const w = 2 / 10 ** s.z, fa = ZF[s.which].f(s.a); return { x: [s.a - w, s.a + w], y: [fa - 0.75 * w, fa + 0.75 * w] }; },
  draw: zoomDraw });
function zoomDraw(g, s) {
  const F = ZF[s.which], a = s.a, fa = F.f(a);
  if (s.which === 'cbrt') {
    const [y0, y1] = g.Y, n = 400;
    for (let i = 0; i < n; i++) { const p = y0 + (y1 - y0) * i / n, q = y0 + (y1 - y0) * (i + 1) / n; g.segment(1 + p ** 3, p, 1 + q ** 3, q, COL.f, 3); }
  } else g.fn(F.f, COL.f, 3);
  g.dot(a, fa, COL.tan, 5);
  const h = 1e-6, L = (fa - F.f(a - h)) / h, R = (F.f(a + h) - fa) / h; // 한쪽 미분계수(좌·우)
  const show = v => (Math.abs(v) > 1e3 ? '∞ (발산)' : fmt(v, 3));
  const ok = Math.abs(L - R) < 1e-3 && Math.abs(L) < 1e3;
  return `확대 배율 ×${fmt(10 ** s.z, 0)}<br>
    좌미분계수 ≈ <b>${show(L)}</b> · 우미분계수 ≈ <b>${show(R)}</b><br>
    ${ok ? `<i class="ic ok"></i>미분가능: $f'(${fmt(a, 2)}) = ${fmt(L, 3)}$` : '<i class="ic bad"></i>이 점에서 미분 불가능'}`;
}

// ---------- 풀이 예제: 이어 붙인 함수 ----------
const PW = x => (x < 1 ? x * x : 2 * x - 1);
function pieceDraw(g) {
  g.fn(x => (x < 1 ? x * x : NaN), COL.f, 2.5);
  g.fn(x => (x >= 1 ? 2 * x - 1 : NaN), COL.sec, 2.5);
  g.line(1, 1, 2, COL.tan, 1.5, [6, 4]);
  g.dot(1, PW(1), COL.f, 5);
  return `${c(COL.f, '왼쪽 조각 $x^2$')} · ${c(COL.sec, '오른쪽 조각 $2x - 1$')} · ${c(COL.tan, '$x = 1$ 의 접선')}`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$f(x) = |x|$ 가 $x = 0$ 에서 미분 불가능한 이유는?',
    '$h \\to 0^+$ 일 때 차분몫은 1, $h \\to 0^-$ 일 때는 $-1$ 로, 양쪽 극한이 달라 극한이 존재하지 않기 때문',
    ['$x = 0$ 에서 함숫값이 0이기 때문', '$x = 0$ 에서 불연속이기 때문', '$h$ 에 0을 넣으면 $\\frac{0}{0}$ 이 되기 때문'],
    '차분몫 $\\frac{|h|}{h}$ 는 오른쪽에서 1, 왼쪽에서 $-1$ 입니다. 극한이 존재하려면 양쪽 값이 같아야 하므로 $f\'(0)$ 은 없습니다. $|x|$ 는 0에서 연속이므로 "불연속"은 이유가 아닙니다.'],
  ['"미분가능하면 연속이다"를 증명할 때 $f(a+h) - f(a) = \\dfrac{f(a+h) - f(a)}{h}\\cdot h$ 로 쓰는 이유는?',
    '앞의 인수는 $f\'(a)$ 로, 뒤의 인수는 0으로 가서 곱이 0으로 감을 보일 수 있기 때문',
    ['$h$ 로 나누면 식이 더 간단해지기 때문', '$h = 0$ 을 대입할 수 있게 되기 때문', '좌미분계수와 우미분계수를 따로 구하기 위해'],
    '높이 차이 $f(a+h) - f(a)$ 를 (기울기) × (가로 간격)으로 나눠 씁니다. 기울기는 유한한 값 $f\'(a)$ 로 가고 간격은 0으로 가므로, 높이 차이도 0으로 갑니다. 그게 바로 연속입니다.'],
  ['$f(x) = \\sqrt[3]{x}$ 가 $x = 0$ 에서 연속인데도 미분 불가능한 이유는?',
    '차분몫 $h^{-2/3}$ 이 $h \\to 0$ 일 때 끝없이 커져(접선이 수직) 유한한 극한이 없기 때문',
    ['$x = 0$ 에서 꺾여 있기 때문', '음수의 세제곱근은 정의되지 않기 때문', '$x = 0$ 에서 함숫값이 정의되지 않기 때문'],
    '$\\frac{\\sqrt[3]{h}}{h} = h^{-2/3}$ 은 $h = 0.001$ 이면 100, 더 작으면 더 커집니다. 접선은 세로선이 되고, 세로선의 기울기는 숫자가 아니므로 미분계수가 없습니다.'],
  ['도함수 $f\'$ 를 "함수"라고 부르는 이유는?',
    '입력 $x$ 하나마다 그 점의 접선 기울기라는 출력이 하나씩 정해지기 때문',
    ['$f\'$ 의 그래프가 항상 $f$ 와 모양이 같기 때문', '$f\'(x)$ 는 항상 하나의 상수이기 때문', '$f$ 를 거꾸로 푼 역함수이기 때문'],
    '$x^2$ 이면 $x = 1$ 에 2, $x = 3$ 에 6처럼 점마다 기울기가 정해집니다. "입력 하나 → 출력 하나"이므로 함수이고, 식으로는 $f\'(x) = 2x$ 입니다.'],
];

const generators = [
  rng => { // 정의로 미분계수
    const p = nonzero(rng, -3, 3), q = randInt(rng, -5, 5), r = randInt(rng, -5, 5), a = randInt(rng, -3, 3);
    const ans = 2 * p * a + q;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `도함수의 정의 $f'(a) = \\displaystyle\\lim_{h\\to0}\\frac{f(a+h) - f(a)}{h}$ 를 이용해 $f(x) = ${poly([[p, 'x^2'], [q, 'x'], [r, '']])}$ 의 $f'(${a})$ 를 구하세요.`,
      hints: [`$f(${a} + h) - f(${a})$ 를 전개하면 상수항 ${r}은 지워집니다.`, `$\\dfrac{f(${a}+h) - f(${a})}{h} = ${poly([[2 * p * a + q, ''], [p, 'h']])}$`],
      solution: `$\\dfrac{${poly([[p, `\\left(2\\cdot(${a})\\,h + h^2\\right)`], [q, 'h']])}}{h} = ${poly([[2 * p * a + q, ''], [p, 'h']])} \\to ${ans}$`,
    };
  },
  rng => { // 차분몫 값
    const a = randInt(rng, -3, 3), h = pick(rng, [0.1, 0.5, 0.2, 0.01, -0.1]);
    const ans = +(2 * a + h).toFixed(6);
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$f(x) = x^2$ 일 때 차분몫 $\\dfrac{f(${a} + h) - f(${a})}{h}$ 의 값을 $h = ${h}$ 에서 구하세요.`,
      hints: [`$\\dfrac{(${a} + h)^2 - ${a * a}}{h}$ 를 전개해 약분하세요.`, `약분하면 $${2 * a} + h$ 입니다.`],
      solution: `$\\dfrac{(${a} + h)^2 - (${a})^2}{h} = ${2 * a} + h = ${2 * a} + (${h}) = ${ans}$. $h \\to 0$ 이면 $f'(${a}) = ${2 * a}$ 로 다가갑니다.`,
    };
  },
  rng => { // 미분 불가능한 점 찾기
    const k0 = nonzero(rng, -3, 3), k = randInt(rng, 0, 3);
    const tex = [`|${shift(k0)}|`, `\\sqrt[3]{${shift(k0)}}`, `\\begin{cases} x & x \\lt ${k0} \\\\ x + 2 & x \\ge ${k0} \\end{cases}`, `(${shift(k0)})^2`][k];
    const choices = [`$x = ${k0}$`, `$x = ${-k0}$`, '$x = 0$', '모든 실수에서 미분가능'];
    const ans = k === 3 ? 3 : 0;
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f(x) = ${tex}$ 가 미분 불가능한 점은?`,
      hints: ['꺾인 점, 수직 접선, 불연속(점프)이 있는 곳에서 미분이 안 됩니다.', `$x = ${k0}$ 근처를 확대해 본다고 상상하세요.`],
      solution: [`$x = ${k0}$ 에서 꺾여 있어 좌미분계수 $-1$ ≠ 우미분계수 $1$ 입니다.`, `$x = ${k0}$ 에서 접선이 수직이 되어 기울기가 무한대로 발산합니다.`, `$x = ${k0}$ 에서 불연속(점프)이므로 미분 불가능합니다.`, `$f'(x) = 2(${shift(k0)})$ 로 모든 점에서 정의됩니다. 매끄러운 포물선입니다.`][k],
    };
  },
  rng => { // 조각 함수의 연속·미분가능
    const a = randInt(rng, -2, 2), kind = randInt(rng, 0, 2);
    const m = kind === 0 ? 2 * a : 2 * a + pick(rng, [-2, -1, 1, 2]);
    const b = a * a - m * a + (kind === 2 ? pick(rng, [-2, -1, 1, 2]) : 0);
    const choices = ['연속이고 미분가능', '연속이지만 미분 불가능 (꺾임)', '불연속 (따라서 미분 불가능)'];
    return {
      kind: 'choice', choices, answer: String(kind), expected: String(kind),
      prompt: `$f(x) = \\begin{cases} x^2 & x \\lt ${a} \\\\ ${poly([[m, 'x'], [b, '']])} & x \\ge ${a} \\end{cases}$ 는 $x = ${a}$ 에서?`,
      hints: [`먼저 연속인지: 왼쪽 높이 $(${a})^2 = ${a * a}$ 와 오른쪽 높이 $${m * a + b}$ 를 비교하세요.`, `연속이면 기울기를 비교: 왼쪽 $2x = ${2 * a}$, 오른쪽 ${m}.`],
      solution: kind === 2 ? `높이가 ${a * a} ≠ ${m * a + b} 로 달라 불연속입니다. 불연속이면 미분가능할 수 없습니다.`
        : kind === 1 ? `높이는 ${a * a}로 같지만(연속) 기울기가 왼쪽 ${2 * a}, 오른쪽 ${m}로 달라 꺾입니다.`
        : `높이 ${a * a}, 기울기 ${2 * a}가 모두 같아 매끄럽게 이어집니다.`,
    };
  },
  rng => { // 여러 단계: 미분가능하도록 이어 붙이기
    const a = nonzero(rng, -3, 3), m = 2 * a, b = -a * a, ans = m + b;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = \\begin{cases} x^2 & x \\lt ${a} \\\\ mx + b & x \\ge ${a} \\end{cases}$ 가 $x = ${a}$ 에서 미분가능하도록 상수 $m$, $b$ 를 정할 때, $m + b$ 는?`,
      hints: [
        `1단계: 미분가능하려면 먼저 연속이어야 합니다. 두 조각의 높이가 $x = ${a}$ 에서 같아야 하므로 $(${a})^2 = ${a === 1 ? '' : a === -1 ? '-' : a}m + b$.`,
        `2단계: 양쪽 기울기도 같아야 합니다. 왼쪽 조각 $x^2$ 의 기울기는 $2x$ 이므로 $x = ${a}$ 에서 $${2 * a}$. 따라서 $m = ${m}$.`,
        `3단계: 1단계 식에 $m$ 의 값을 대입하면 $${a * a} = ${a * m} + b$. 여기서 $b$ 를 구하세요.`,
      ],
      solution: `기울기 조건에서 $m = ${m}$, 연속 조건 $${a * a} = ${a}\\cdot(${m}) + b$ 에서 $b = ${b}$. 따라서 $m + b = ${ans}$. 오른쪽 조각 $y = ${poly([[m, 'x'], [b, '']])}$ 는 $x^2$ 의 $x = ${a}$ 에서의 접선입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['미분가능하다는 것은 "차분몫의 극한이 하나의 유한한 값으로 존재한다"는 뜻입니다.'], solution: why };
  },
];

export default {
  id: 'c1u2-02',
  title: '도함수의 정의와 미분가능성',
  skill: 'c1u2.derivative-definition',
  cards: [
    { tag: '생각해 보기', title: '점마다 따로 계산해야 할까',
      html: `<p>지난 레슨에서 $f(x) = x^2$ 의 $x = 3$ 에서의 순간변화율이 $f'(3) = 6$ 임을 구했습니다. 그런데 $x = 5$ 에서의 기울기가 궁금하면 같은 계산을 처음부터 다시 해야 할까요? $x = -1.7$ 이면요?</p>
        <p>지난 레슨 마지막의 유도에서는 숫자 3 대신 문자 $a$ 를 써서 $f'(a) = 2a$ 라는 결과를 얻었습니다. 이 식 하나가 모든 점의 답을 한꺼번에 줍니다. 이번 레슨은 이 생각을 끝까지 밀고 갑니다. 점마다 기울기를 하나씩 정해 주는 규칙 자체를 하나의 <b>함수</b>로 보는 것입니다.</p>
        <p>그리고 반대 질문도 던집니다. 지난 레슨에서 예고했던 $|x|$ 의 뾰족한 꼭짓점처럼, 기울기를 아예 정할 수 없는 점은 어떤 점일까요?</p>` },

    { tag: '숫자로 먼저', title: '기울기를 모아 표로',
      html: `<p>$f(x) = x^2$ 의 여러 점에서 접선 기울기를 구해 한 표에 모았습니다. 둘째 줄은 아주 작은 간격 $h = 0.001$ 로 계산한 할선 기울기(차분몫)이고, 셋째 줄은 $h \\to 0$ 의 극한, 즉 정확한 접선 기울기입니다.</p>
        ${slopeTable}
        <p>둘째 줄은 언제나 셋째 줄보다 정확히 0.001만큼 큽니다. 지난 레슨에서 본 대로 차분몫이 $2a + h$ 이기 때문입니다. 셋째 줄만 보면 규칙이 분명합니다. 점 $a$ 를 넣으면 기울기 $2a$ 가 나옵니다.</p>`,
      check: { kind: 'numeric', answer: 20, expected: '20',
        prompt: '표의 규칙을 이어 가면, $f(x) = x^2$ 의 $x = 10$ 에서의 접선 기울기는?',
        hint: '셋째 줄의 값은 언제나 $a$ 의 몇 배인가요?',
        why: '$f\'(a) = 2a$ 이므로 $f\'(10) = 20$ 입니다. 새로 극한을 계산하지 않고 규칙에 숫자만 넣었습니다. 이 "규칙"이 이번 레슨의 주인공인 도함수입니다.' } },

    { tag: '숫자로 먼저', title: '기울기를 높이로 찍으면',
      html: `<p>표의 숫자를 그림으로 옮깁니다. 점 $a$ 에서의 ${c(COL.tan, '접선 기울기')}를 같은 $x = a$ 위에 <b>높이</b>로 찍습니다. 예를 들어 $x = 2$ 에서 기울기가 4이므로 점 $(2, 4)$ 에 ${c(COL.df, '점')}을 찍습니다.</p>
        <p>슬라이더로 점을 하나씩 늘린 뒤 "점 잇기"를 켜 보세요. 흩어진 기울기들이 하나의 그래프를 이룹니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3.6], y: [-5, 10], state: { k: 3, join: false },
        controls: `<label class="row">접선 수 <input type="range" min="1" max="${AS.length}" step="1" data-s="k"></label>
          <label class="row"><input type="checkbox" data-s="join"> 점 잇기</label>`,
        draw: dotsDraw }) },

    { tag: '일반화', title: '도함수: 기울기를 내놓는 함수',
      html: `<p>지난 레슨의 정의에서 고정된 점 $a$ 를 변수 $x$ 로 바꾸기만 하면 됩니다. 각 점 $x$ 에 그 점의 접선 기울기를 대응시키는 함수를 $f$ 의 ${term('도함수', 'derivative')}라고 하고, $f'$ 으로 씁니다.</p>
        <p class="big-idea">$$f'(x) = \\lim_{h\\to 0}\\frac{f(x+h) - f(x)}{h}$$</p>
        <p>모양은 지난 레슨의 식과 똑같지만 읽는 법이 달라집니다. 하나씩 펼쳐 봅시다.</p>`,
      steps: [
        '$x$: 이제 고정된 숫자가 아니라 <b>입력 변수</b>입니다. $x$ 를 바꾸면 기울기를 재는 위치가 바뀝니다.',
        '$h$: 지난 레슨과 같은 가로 간격입니다. 계산하는 동안 $x$ 는 고정해 두고 $h$ 만 0으로 보냅니다. 극한을 취하고 나면 $h$ 는 사라지고 $x$ 만 남습니다.',
        '$\\dfrac{f(x+h) - f(x)}{h}$: $x$ 와 $x + h$ 를 잇는 할선의 기울기(차분몫)입니다.',
        `$f'(x)$: 극한값. 입력 $x$ 하나에 출력(그 점의 기울기)이 하나 정해지므로 <b>함수</b>입니다. $f(x) = x^2$ 이면 $f'(x) = 2x$ 이고, 앞 카드의 ${c(COL.df, '점선')}이 이 함수의 그래프입니다.`,
        `극한이 존재하는 점에서 $f$ 는 ${term('미분가능', 'differentiable')}하다고 말합니다. 극한이 없는 점에서는 $f'(x)$ 가 정의되지 않습니다. 레슨 후반부에서 그런 점들을 봅니다.`,
      ] },

    { tag: '일반화', title: '도함수의 세 가지 표기',
      html: `<p>도함수는 쓰는 사람과 상황에 따라 여러 기호로 적습니다. 모두 같은 대상을 가리킵니다.</p>
        <p>$$f'(x) \\qquad \\frac{dy}{dx} \\qquad \\frac{d}{dx}f(x)$$</p>
        <p>첫째는 라그랑주의 프라임 표기로, 짧아서 계산할 때 편합니다. 둘째는 라이프니츠의 표기입니다. 할선 기울기 $\\frac{\\Delta y}{\\Delta x}$ (세로 변화 ÷ 가로 변화)에서 간격을 0으로 보낸 결과라는 뜻으로, 그리스 문자 $\\Delta$ 를 $d$ 로 바꿔 씁니다. $dy$ 와 $dx$ 를 따로 떼어 낸 숫자로 보면 안 되고, 아직은 한 덩어리 기호로 읽습니다.</p>
        <p>셋째는 "$f(x)$ 에 미분이라는 연산 $\\frac{d}{dx}$ 를 적용한다"는 뜻입니다. 예를 들어 $\\frac{d}{dx}x^2 = 2x$ 처럼 식에 바로 붙여 쓸 수 있습니다. 특정한 점의 값은 $f'(3)$ 또는 $\\left.\\frac{dy}{dx}\\right|_{x=3}$ 으로 씁니다.</p>` },

    { tag: '직접 해 보기', title: '차분몫 그래프가 도함수로 접힌다',
      html: `<p>모든 $x$ 에서 같은 간격 $h$ 로 구한 할선 기울기도 $x$ 의 함수이고, 그 그래프가 ${c(COL.df, '점선')}입니다. ${c(COL.df, '옅은 띠')}는 정답 $f'(x) = x^2 - 1$ 입니다.</p>
        <p>$h$ 를 0 쪽으로 밀면 점선이 곳곳에서 한꺼번에 띠에 붙습니다. 도함수는 한 점의 극한을 모든 점에서 동시에 취한 결과입니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-3, 5], height: 330, state: { h: 1.5 },
        controls: '<label class="row">h <input type="range" min="0.01" max="2" step="0.01" data-s="h"><b data-out="h"></b></label>', draw: dqDraw }) },

    { tag: '유도', title: '정의로 구하기: 1/x',
      html: `<p>$f(x) = \\dfrac{1}{x}$ 의 도함수를 정의로 구합니다. 다항식이 아니라서 지난 레슨처럼 전개할 수는 없습니다. 대신 분수를 <b>통분</b>하면 같은 일이 일어납니다. 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        '<b>1단계.</b> 세로 변화를 통분합니다. $$f(x+h) - f(x) = \\frac{1}{x+h} - \\frac{1}{x} = \\frac{x - (x+h)}{x(x+h)} = \\frac{-h}{x(x+h)}$$',
        '<b>2단계.</b> 지난 레슨의 핵심 장면이 다시 나왔습니다. 분자에 $h$ 가 인수로 드러났습니다. $h \\ne 0$ 이므로 $h$ 로 나눌 수 있습니다. $$\\frac{f(x+h) - f(x)}{h} = \\frac{-1}{x(x+h)}$$',
        '<b>3단계.</b> 이제 $h \\to 0$ 으로 보내도 분모가 0이 되지 않습니다($x \\ne 0$ 일 때). $h$ 자리에 0을 넣으면 $$f\'(x) = -\\frac{1}{x^2}$$',
        '<b>해석.</b> $x^2 > 0$ 이므로 $f\'(x)$ 는 언제나 음수입니다. $\\frac1x$ 의 그래프는 양쪽 가지 모두 어디서나 내려갑니다. $x$ 가 0에 가까우면 $f\'$ 의 크기가 커서 가파르고, 멀어지면 0에 가까워 완만합니다.',
      ],
      check: { kind: 'numeric', answer: -0.25, expected: '-0.25',
        prompt: '$f(x) = \\dfrac1x$ 일 때 $f\'(2)$ 는? (소수나 분수로)',
        hint: '$f\'(x) = -\\dfrac{1}{x^2}$ 에 $x = 2$ 를 넣으세요.',
        why: '$f\'(2) = -\\dfrac{1}{4} = -0.25$. 간격 $h = 0.1$ 인 할선 기울기는 $\\dfrac{1/2.1 - 1/2}{0.1} \\approx -0.2381$ 로, 이미 $-0.25$ 근처입니다.' } },

    { tag: '유도', title: '정의로 구하기: √x',
      html: `<p>$f(x) = \\sqrt{x}$ 에서는 통분도 전개도 통하지 않습니다. 극한 단원에서 배운 <b>유리화</b>(켤레식 곱하기)를 씁니다. 목표는 똑같습니다. 분자에서 $h$ 를 인수로 꺼내는 것입니다.</p>`,
      steps: [
        '<b>1단계.</b> 차분몫을 씁니다: $\\dfrac{\\sqrt{x+h} - \\sqrt{x}}{h}$. 이대로 $h = 0$ 을 넣으면 $\\frac00$ 입니다.',
        '<b>2단계.</b> 분자·분모에 켤레식 $\\sqrt{x+h} + \\sqrt{x}$ 를 곱합니다. 분자는 $(A - B)(A + B) = A^2 - B^2$ 꼴이 되어 제곱근이 사라집니다. $$\\frac{(x+h) - x}{h\\left(\\sqrt{x+h} + \\sqrt{x}\\right)} = \\frac{h}{h\\left(\\sqrt{x+h} + \\sqrt{x}\\right)}$$',
        '<b>3단계.</b> $h$ 를 약분하면 $\\dfrac{1}{\\sqrt{x+h} + \\sqrt{x}}$. 이제 $h \\to 0$ 이면 $$f\'(x) = \\frac{1}{2\\sqrt{x}} \\quad (x > 0)$$',
        `<b>해석.</b> $x = 4$ 이면 $f'(4) = \\frac14$, $x = 0.01$ 이면 5, $x = 0.0001$ 이면 50입니다. $x$ 가 0에 다가갈수록 ${c(COL.tan, '접선')}이 끝없이 가팔라집니다. 위 그림에서 P를 0 쪽으로 끌어 확인해 보세요. 이 현상은 뒤에서 "수직 접선"이라는 이름으로 다시 만납니다.`,
      ],
      mount: el => createGraph(el, { x: [-0.3, 4.5], y: [-0.6, 2.6], height: 300,
        points: [{ id: 'P', x: 2, on: x => Math.sqrt(Math.max(0.01, x)), color: COL.f, label: 'P', draggable: true, min: 0.01, max: 4.3 }],
        draw: sqrtDraw }) },

    { tag: '생각해 보기', title: '극한이 없는 점: |x|의 꼭짓점',
      html: `<p>이제 반대쪽을 봅니다. $f(x) = |x|$ 의 $x = 0$ 에서 차분몫은 $\\dfrac{|h| - 0}{h} = \\dfrac{|h|}{h}$ 입니다. 실제로 계산해 보면</p>
        ${absTable}
        <p>오른쪽($h > 0$)에서는 언제나 1, 왼쪽($h \\lt 0$)에서는 언제나 $-1$ 입니다. 지난 레슨의 $x^2$ 에서는 양쪽이 같은 수 6으로 모였지만, 여기서는 두 값이 끝까지 다릅니다. 한 값으로 모이지 않으니 극한이 없고, $f'(0)$ 은 정의되지 않습니다.</p>`,
      mount: el => createGraph(el, { x: [-2, 2], y: [-0.5, 2], height: 230, draw: absDraw }) },

    { tag: '직접 해 보기', title: '확대하면 직선이 되는가',
      html: `<p>미분가능성을 눈으로 확인하는 방법이 있습니다. 그래프의 한 점을 계속 <b>확대</b>하는 것입니다. 함수를 고르고, ${c(COL.tan, '점')}의 위치 $a$ 와 확대 배율을 바꿔 보세요.</p>
        <p>매끄러운 곡선은 확대할수록 직선처럼 펴집니다. 그 직선이 접선이고, 이 성질을 ${term('국소 선형성', 'local linearity')}이라고 부릅니다.</p>`,
      mount: el => zoomGraph(el, 'smooth') },

    { tag: '직접 해 보기', title: '확대해도 펴지지 않는 점',
      html: `<p>이번에는 $a = 1$ 에 둔 채로 다른 함수를 골라 확대해 보세요.</p>
        <p>$|x - 1|$ 의 꺾인 점은 아무리 확대해도 꺾여 있습니다. $\\sqrt[3]{x - 1}$ 은 $a = 1$ 에서 세로선으로 펴지는데, 세로선의 기울기는 숫자가 아닙니다. 점프는 확대해도 끊긴 채로 남습니다. 이 세 경우를 차례로 살펴봅니다.</p>`,
      mount: el => zoomGraph(el, 'abs') },

    { tag: '일반화', title: '왼쪽 기울기와 오른쪽 기울기',
      html: `<p>$|x|$ 에서 본 것처럼, 차분몫을 한쪽에서만 보면 극한이 있을 수 있습니다. 그래서 두 방향을 따로 이름 붙입니다.</p>
        <p>$$f'_-(a) = \\lim_{h\\to0^-}\\frac{f(a+h) - f(a)}{h}, \\qquad f'_+(a) = \\lim_{h\\to0^+}\\frac{f(a+h) - f(a)}{h}$$</p>`,
      steps: [
        `$f'_-(a)$: ${term('좌미분계수', 'left-hand derivative')}. $h$ 가 음수인 채로 0에 다가갑니다. 두 번째 점이 왼쪽에서 다가오는 할선들의 극한입니다.`,
        `$f'_+(a)$: ${term('우미분계수', 'right-hand derivative')}. 두 번째 점이 오른쪽에서 다가옵니다.`,
        '극한 단원에서 "양쪽 극한이 같아야 극한이 존재한다"고 배웠습니다. 그래서 $$f\'(a) \\text{ 가 존재} \\iff f\'_-(a),\\ f\'_+(a) \\text{ 가 모두 존재하고 같다.}$$',
        '$|x|$ 의 $x = 0$: $f\'_-(0) = -1$, $f\'_+(0) = 1$. 둘 다 존재하지만 달라서 미분 불가능합니다. 그래프로는 왼쪽 접선과 오른쪽 접선이 다른 방향을 가리키는 <b>꺾인 점</b>입니다.',
      ] },

    { tag: '숫자로 먼저', title: '접선이 곧추서는 점: ∛x',
      html: `<p>$f(x) = \\sqrt[3]{x}$ 는 $x = 0$ 에서 꺾여 있지 않습니다. 매끄럽게 이어지는 것처럼 보입니다. 그런데 차분몫을 계산하면 이렇습니다.</p>
        ${cbrtTable}
        <p>$\\frac{\\sqrt[3]{h}}{h} = h^{-2/3}$ 이라서 $h$ 가 작아질수록 끝없이 커집니다(음수 $h$ 에서도 같은 값). 할선이 곧추서서 결국 수직선이 되는데, 수직선의 기울기는 숫자가 아니므로 유한한 극한이 없고 미분 불가능합니다. 이런 점을 ${term('수직 접선', 'vertical tangent')}이 있는 점이라고 합니다.</p>`,
      mount: el => createGraph(el, { x: [-1.3, 1.3], y: [-1.2, 1.2], height: 260, draw: cbrtDraw }) },

    { tag: '숫자로 먼저', title: '끊긴 점: 점프',
      html: `<p>$f(x) = \\begin{cases} 0.5x & x \\lt 1 \\\\ 0.5x + 1 & x \\ge 1 \\end{cases}$ 은 $x = 1$ 에서 높이가 0.5에서 1.5로 뜁니다. 오른쪽 조각의 기울기는 0.5지만, 왼쪽에서 오는 할선은 기준점 $(1, 1.5)$ 와 아래 조각의 점을 잇습니다.</p>
        ${jumpTable}
        <p>높이 차이는 약 1로 남는데 가로 간격은 0으로 가니 비율이 끝없이 커집니다. 좌미분계수가 없으므로 미분 불가능합니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 2.5], y: [-0.3, 2.6], height: 215, draw: jumpDraw }) },

    { tag: '일반화', title: '미분 불가능한 세 가지 모양',
      html: `<p>지금까지 본 경우를 정리하면, 미분 불가능한 점은 대부분 다음 세 모양 중 하나입니다.</p>
        <p><b>꺾인 점</b>: 좌·우 미분계수가 모두 있지만 서로 다릅니다($|x|$). <b>수직 접선</b>: 차분몫이 무한대로 커집니다($\\sqrt[3]{x}$). <b>불연속</b>: 그래프가 끊겨 있어 한쪽 할선이 곧추섭니다(점프, 구멍).</p>
        <p>셋 모두 "확대해도 기울기가 유한한 직선 하나로 펴지지 않는다"는 공통점이 있습니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$y = |x|$', '$y = \\sqrt[3]{x}$', '$y = x^3 - x$', '$y = \\begin{cases} 1 & x \\ge 0 \\\\ 0 & x \\lt 0 \\end{cases}$'],
        prompt: '다음 중 $x = 0$ 에서 <b>미분가능한</b> 함수는?',
        hint: '각각을 $x = 0$ 에서 확대한다고 상상하세요. 꺾임, 수직 접선, 끊김이 있나요?',
        why: '$x^3 - x$ 는 다항식이라 매끄럽고, 차분몫 $\\frac{h^3 - h}{h} = h^2 - 1 \\to -1$ 이므로 $f\'(0) = -1$ 입니다. $|x|$ 는 꺾인 점, $\\sqrt[3]{x}$ 는 수직 접선, 마지막 함수는 점프(불연속)입니다.' } },

    { tag: '유도', title: '미분가능하면 연속이다',
      html: `<p>세 모양 중 불연속은 특별합니다. 불연속이면 <b>반드시</b> 미분 불가능합니다. 그 이유를 거꾸로, "미분가능하면 연속"을 보여서 확인합니다. $f'(a)$ 가 존재한다고 가정합니다.</p>`,
      steps: [
        '<b>1단계.</b> 보이고 싶은 것은 $h \\to 0$ 일 때 높이 차이 $f(a+h) - f(a)$ 가 0으로 간다는 것입니다. 이것이 연속의 뜻입니다.',
        '<b>2단계.</b> $h \\ne 0$ 이면 높이 차이를 (기울기) × (간격)으로 바꿔 쓸 수 있습니다. $$f(a+h) - f(a) = \\frac{f(a+h) - f(a)}{h}\\cdot h$$',
        '<b>3단계.</b> $h \\to 0$ 이면 앞의 인수는 가정에 의해 유한한 수 $f\'(a)$ 로 가고, 뒤의 인수 $h$ 는 0으로 갑니다. 극한의 곱 법칙으로 전체는 $f\'(a)\\cdot 0 = 0$ 으로 갑니다.',
        '<b>결론.</b> $\\lim_{h\\to0} f(a+h) = f(a)$, 즉 $f$ 는 $a$ 에서 연속입니다. 대우를 취하면 "불연속이면 미분 불가능"입니다. 점프에서 할선이 곧추선 것은 이 사실의 한 모습입니다. 3단계에서 $f\'(a)$ 가 유한하다는 점이 중요합니다. 차분몫이 무한대로 커지면 이 논증은 성립하지 않습니다.',
      ],
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['맞다. 연속이면 반드시 미분가능하다', '틀리다. $|x|$ 는 $x = 0$ 에서 연속이지만 미분 불가능하다', '틀리다. 연속인 함수는 어디서도 미분가능하지 않다', '맞다. 연속이면 좌·우 미분계수가 같다'],
        prompt: '그렇다면 거꾸로 "연속이면 미분가능하다"도 맞을까요?',
        hint: '이번 레슨에서 본 함수 중, 끊기지 않았는데도 미분 불가능한 것이 있었나요?',
        why: '역은 성립하지 않습니다. $|x|$ 와 $\\sqrt[3]{x}$ 는 $x = 0$ 에서 끊김 없이 연속이지만 미분 불가능합니다. 미분가능성은 연속성보다 강한 조건입니다. 끊기지 않을 뿐 아니라, 확대했을 때 직선으로 펴져야 합니다.' } },

    { tag: '흔한 오해', title: '도함수와 미분가능성에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$f'(x)$ 는 숫자 하나다"</b>
          $f'(3)$ 은 숫자지만 $f'(x)$ 는 함수입니다. $x^2$ 의 도함수는 "6"이 아니라 "$2x$"이고, 6은 그 함수의 $x = 3$ 에서의 값입니다.</div>
        <div class="note warn"><b>오해 2. "연속이면 미분가능하다"</b>
          $|x|$ 와 $\\sqrt[3]{x}$ 가 반례입니다. 성립하는 방향은 "미분가능 ⇒ 연속" 하나뿐입니다.</div>
        <div class="note warn"><b>오해 3. "뾰족한 곳만 없으면 미분가능하다"</b>
          $\\sqrt[3]{x}$ 는 $x = 0$ 에서 뾰족하지 않고 매끄럽게 보이지만, 접선이 수직이라 미분 불가능합니다. 반대로 조각을 이어 붙인 함수도 이음매에서 높이와 기울기가 모두 맞으면 미분가능합니다(다음 풀이 예제).</div>` },

    { tag: '풀이 예제', title: '이어 붙인 함수의 이음매',
      html: '<p>문제: $f(x) = \\begin{cases} x^2 & x \\lt 1 \\\\ 2x - 1 & x \\ge 1 \\end{cases}$ 은 $x = 1$ 에서 미분가능한가? 먼저 직접 판단해 본 뒤 펼쳐 보세요.</p>',
      steps: [
        '<b>연속부터.</b> 미분가능하려면 먼저 연속이어야 합니다. 왼쪽 조각의 높이 $1^2 = 1$, 오른쪽 조각의 높이 $2\\cdot1 - 1 = 1$. 같으므로 연속입니다.',
        '<b>우미분계수.</b> $h > 0$ 이면 $f(1 + h) = 2(1 + h) - 1 = 1 + 2h$ 이므로 차분몫은 $\\frac{2h}{h} = 2$. 따라서 $f\'_+(1) = 2$.',
        '<b>좌미분계수.</b> $h \\lt 0$ 이면 $f(1 + h) = (1 + h)^2 = 1 + 2h + h^2$ 이므로 차분몫은 $2 + h \\to 2$. 따라서 $f\'_-(1) = 2$.',
        '<b>결론.</b> 두 값이 같으므로 미분가능하고 $f\'(1) = 2$. 오른쪽 조각 $y = 2x - 1$ 은 사실 $x^2$ 의 $x = 1$ 에서의 접선이라, 곡선에서 접선으로 매끄럽게 갈아탄 모양입니다. 기울기가 달랐다면(예: $3x - 2$) 연속이어도 꺾인 점이 됩니다.',
      ],
      mount: el => createGraph(el, { x: [-1, 3], y: [-1, 5], height: 260, draw: pieceDraw }) },

    { tag: '풀이 예제', title: '절댓값이 들어 있어도 미분가능한 경우',
      html: '<p>문제: $f(x) = x|x|$ 는 $x = 0$ 에서 미분가능한가? $|x|$ 가 들어 있다고 해서 꺾였다고 단정하면 안 됩니다. 정의로 확인합니다.</p>',
      steps: [
        '$f(0) = 0$ 이므로 차분몫은 $\\dfrac{f(h) - f(0)}{h} = \\dfrac{h|h|}{h} = |h|$ ($h \\ne 0$).',
        '$h \\to 0^+$ 이면 $|h| \\to 0$, $h \\to 0^-$ 이어도 $|h| \\to 0$. 좌·우 미분계수가 모두 0입니다.',
        '따라서 $f\'(0) = 0$, 미분가능합니다. $x \\ge 0$ 에서는 $x^2$, $x \\lt 0$ 에서는 $-x^2$ 이라 원점에서 두 포물선이 수평 접선을 공유하며 이어집니다.',
        '교훈: 절댓값 기호가 보이면 꺾일 <b>가능성</b>이 있다는 신호일 뿐입니다. 판정은 언제나 좌·우 차분몫의 극한으로 합니다.',
      ] },

    { tag: 'AI 연결', title: 'ReLU는 0에서 미분 불가능하다',
      html: `<p>신경망에서 가장 많이 쓰는 활성함수 $\\mathrm{ReLU}(x) = \\max(0, x)$ 는 $x = 0$ 에서 꺾여 있습니다. 좌미분계수는 0, 우미분계수는 1로, $|x|$ 와 같은 종류의 미분 불가능한 점입니다.</p>
        <p>그런데도 학습이 잘 되는 이유는 두 가지입니다. 실수 입력이 <b>정확히</b> 0이 될 일은 거의 없고, 그런 일이 생기면 프레임워크가 관례로 $\\mathrm{ReLU}'(0) = 0$ 을 씁니다. 수학적으로는 0과 1 사이의 아무 값이나 "기울기 역할"을 할 수 있는데, 이를 ${term('부분기울기', 'subgradient')}라고 부릅니다.</p>
        <p>꺾인 점이 오히려 쓸모 있을 때도 있습니다. L1 정규화 $\\lambda|w|$ 는 $w = 0$ 에서 꺾여 있어서, 많은 가중치를 정확히 0으로 끌어당기는 <b>희소성</b>을 만듭니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '미분가능성의 정확한 뜻',
      html: `<p><b>정리.</b> $f$ 가 $a$ 에서 미분가능하면 $a$ 에서 연속이다.</p>
        <p><b>증명.</b> $h \\ne 0$ 일 때 $f(a+h) - f(a) = \\dfrac{f(a+h) - f(a)}{h}\\cdot h$. $h \\to 0$ 이면 앞의 인수는 $f'(a)$ 로, 뒤의 인수는 0으로 가므로 곱은 $f'(a)\\cdot 0 = 0$. 즉 $\\lim_{h\\to0} f(a+h) = f(a)$. ∎</p>
        <p><b>한쪽 미분계수.</b> $f'_-(a) = \\lim_{h\\to0^-}\\frac{f(a+h) - f(a)}{h}$, $f'_+(a) = \\lim_{h\\to0^+}\\frac{f(a+h) - f(a)}{h}$. $f'(a)$ 가 존재 $\\iff$ 둘 다 존재하고 같다. $|x|$ 는 $f'_-(0) = -1 \\ne 1 = f'_+(0)$.</p>
        <p><b>국소 선형성의 정확한 뜻.</b> $f$ 가 $a$ 에서 미분가능 $\\iff$ 어떤 수 $m$ 에 대해 $f(a+h) = f(a) + mh + o(h)$ (오차가 $h$ 보다 빨리 0으로 감, 즉 $\\frac{o(h)}{h} \\to 0$). 이때 $m = f'(a)$ 이고, 직선 $f(a) + m h$ 가 $f$ 의 <b>최선의 일차 근사</b>입니다. 다변수에서는 이 형태가 미분의 정의가 됩니다.</p>
        <p><b>어디서도 미분 불가능한 연속함수.</b> 바이어슈트라스 함수 $\\sum_{n} a^n\\cos(b^n\\pi x)$ ($0 \\lt a \\lt 1$, $ab$ 가 충분히 큰 홀수 $b$)는 모든 점에서 연속이지만 어느 점에서도 미분 불가능합니다. 확대할 때마다 새로운 톱니가 나타납니다.</p>` },
  ],
  practice: { count: 7, generators },
};
