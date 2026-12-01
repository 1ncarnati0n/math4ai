// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 3: 음함수 미분
// 카드형(2026-12-01): 왜 필요한가(함수가 아닌 곡선) → 숫자로 먼저(반원에서 잰 기울기 = 식을 풀지 않은 기울기) → 일반화(y를 x의 함수로) → 유도 → 오해 → 예제 → AI 연결(암시적 층, 하이퍼파라미터 미분).
// 범위: 2변수 곡선의 음함수 미분. 시간에 따라 함께 변하는 양(관련 변화율)은 c1u4-02, 음함수 정리의 엄밀한 내용은 rigor에 둔다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(6));
// 분수("-3/4")나 소수 입력을 숫자로
const toNum = s => { const t = String(s).replace(/\s+/g, '').replace('−', '-'); if (t.includes('/')) { const [a, b] = t.split('/'); return parseFloat(a) / parseFloat(b); } return parseFloat(t); };
const near = (v, tol = 1e-3) => s => Math.abs(toNum(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return q / g === 1 ? String(p / g) : `${p / g}/${q / g}`; };
const fracTex = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? String(p) : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`; };

// 매개변수 곡선 그리기: 큰 점프는 끊는다
function drawParam(g, param, t0, t1, n, col, w = 2.5) {
  let prev = param(t0);
  for (let i = 1; i <= n; i++) {
    const q = param(t0 + (t1 - t0) * i / n);
    if (Math.hypot(q[0] - prev[0], q[1] - prev[1]) < 3) g.segment(prev[0], prev[1], q[0], q[1], col, w);
    prev = q;
  }
}
const circle5 = t => [5 * Math.cos(t), 5 * Math.sin(t)];

const S2 = Math.SQRT2, S6 = Math.sqrt(6);
const CURVES = {
  circle: { label: '원 x² + y² = r²', tex: s => `x^2 + y^2 = ${fmt(s.r * s.r, 2)}`,
    param: (t, s) => [s.r * Math.cos(t), s.r * Math.sin(t)], theta: (x, y) => Math.atan2(y, x),
    num: (x, y) => -x, den: (x, y) => y, deriv: '2x + 2y\\,y\' = 0 \\Rightarrow y\' = -\\dfrac{x}{y}' },
  ellipse: { label: '타원 x²/4 + y² = 1', tex: () => '\\frac{x^2}{4} + y^2 = 1',
    param: t => [2 * Math.cos(t), Math.sin(t)], theta: (x, y) => Math.atan2(y, x / 2),
    num: (x, y) => -x, den: (x, y) => 4 * y, deriv: '\\frac{x}{2} + 2y\\,y\' = 0 \\Rightarrow y\' = -\\dfrac{x}{4y}' },
  tilted: { label: '기운 타원 x² − xy + y² = 3', tex: () => 'x^2 - xy + y^2 = 3',
    param: t => { const u = S6 * Math.cos(t), v = S2 * Math.sin(t); return [(u - v) / S2, (u + v) / S2]; },
    theta: (x, y) => Math.atan2((y - x) / S2 / S2, (x + y) / S2 / S6),
    num: (x, y) => y - 2 * x, den: (x, y) => 2 * y - x, deriv: '2x - (y + x\\,y\') + 2y\\,y\' = 0 \\Rightarrow y\' = \\dfrac{y - 2x}{2y - x}' },
};

function curveDraw(g, s) {
  const C = CURVES[s.which], P = s.points.P;
  const t = C.theta(P.x, P.y);
  [P.x, P.y] = C.param(t, s); // 끌어온 위치를 곡선 위로 투영
  drawParam(g, tt => C.param(tt, s), 0, 2 * Math.PI, 240, COL.f);
  const n = C.num(P.x, P.y), d = C.den(P.x, P.y);
  const vertical = Math.abs(d) < 1e-3;
  if (vertical) g.vline(P.x, COL.tan, 2, null); else g.line(P.x, P.y, n / d, COL.tan, 2);
  return `$${C.tex(s)}$<br>P = (${fmt(P.x, 2)}, ${fmt(P.y, 2)})<br>
    $${C.deriv}$<br>
    ${c(COL.tan, `접선 기울기 $y' = ${vertical ? '\\text{수직}' : fmt(n / d, 3)}$`)}<br>
    <span class="muted">같은 $x$에 점이 두 개라도, 점 $(x, y)$ 를 알면 기울기가 정해집니다.</span>`;
}

// ---------- 왜 필요한가: 세로선 검사 ----------
function vlineDraw(g, s) {
  const x = s.x, y = Math.sqrt(Math.max(0, 25 - x * x));
  drawParam(g, circle5, 0, 2 * Math.PI, 240, COL.f);
  g.vline(x, COL.gray, 1.5, [5, 4]);
  g.dot(x, y, COL.tan, 6); g.dot(x, -y, COL.df, 6);
  return `$x = ${fmt(x, 2)}$ 에서 원 위의 점: ${c(COL.tan, `$y = ${fmt(y, 3)}$`)}, ${c(COL.df, `$y = ${fmt(-y, 3)}$`)}<br>
    <span class="muted">$x$ 하나에 $y$ 가 두 개입니다. 그래서 원 전체는 $y = f(x)$ 꼴로 쓸 수 없습니다.</span>`;
}

// ---------- 왜 필요한가: (3, 4) 근처를 확대 ----------
function zoomView(s) { const r = 6 / s.zoom; return { x: [3 - r, 3 + r], y: [4 - r * 0.75, 4 + r * 0.75] }; }
function zoomDraw(g, s) {
  drawParam(g, circle5, 0, 2 * Math.PI, 2000, COL.f);
  if (s.tan) g.line(3, 4, -0.75, COL.tan, 1.5, [6, 4]);
  g.dot(3, 4, COL.tan, 5);
  return `확대 배율 ${fmt(s.zoom, 1)}배<br><span class="muted">충분히 확대하면 점 $(3, 4)$ 근처의 원은 거의 직선이고, 세로선과 한 번만 만납니다.</span>`;
}

// ---------- 숫자로 먼저: 위쪽 반원 y = √(25 − x²) 에서 x = 3 근처의 기울기 ----------
const upper = x => Math.sqrt(25 - x * x);
const HS = [0.1, 0.01, 0.001];
const sl = h => (upper(3 + h) - 4) / h;
const numTable = `<table class="numtab">
  <tr><th>$\\Delta x$</th>${HS.map(h => `<td>${h}</td>`).join('')}${HS.map(h => `<td>${-h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sqrt{25 - (3 + \\Delta x)^2} - 4}{\\Delta x}$</th>${HS.map(h => `<td>${num(sl(h))}</td>`).join('')}${HS.map(h => `<td>${num(sl(-h))}</td>`).join('')}</tr></table>`;

// ---------- 풀이 예제: 데카르트의 엽선 x³ + y³ = 6xy ----------
const folium = t => [6 * t / (1 + t ** 3), 6 * t * t / (1 + t ** 3)];

// ---------- AI 연결: 고정점 z = 0.5 sin z + x ----------
const fixedPoint = x => { let z = 0; for (let i = 0; i < 200; i++) z = 0.5 * Math.sin(z) + x; return z; };
function deqDraw(g, s) {
  const x = s.x, phi = z => 0.5 * Math.sin(z) + x;
  g.fn(z => z, COL.gray, 1.5, [5, 4]);
  g.fn(phi, COL.f, 2.5);
  let z = 0; // 고정점 반복(거미줄 그림)
  for (let i = 0; i < 6; i++) { const z1 = phi(z); g.segment(z, z, z, z1, COL.sec, 1.5); g.segment(z, z1, z1, z1, COL.sec, 1.5); z = z1; }
  const zs = fixedPoint(x), dz = 1 / (1 - 0.5 * Math.cos(zs)), numd = (fixedPoint(x + 1e-5) - fixedPoint(x - 1e-5)) / 2e-5;
  g.dot(zs, zs, COL.tan, 6);
  return `${c(COL.tan, `고정점 $z^* = ${fmt(zs, 4)}$`)} (${c(COL.sec, '반복')} 6번이면 거의 도착)<br>
    음함수 미분: $\\dfrac{dz^*}{dx} = \\dfrac{1}{1 - 0.5\\cos z^*} = ${fmt(dz, 4)}$<br>
    <span class="muted">검산(반복을 다시 돌려 잰 값): ${fmt(numd, 4)}</span>`;
}

// ---------- 연습 문제 ----------
const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];
const IMPL = [
  { eq: 'x^2 + y^2 = 25', d: '-\\frac{x}{y}' },
  { eq: 'y^3 = x', d: '\\frac{1}{3y^2}' },
  { eq: 'xy = 6', d: '-\\frac{y}{x}' },
  { eq: 'e^y = x', d: '\\frac{1}{e^y}' },
  { eq: '\\sin y = x', d: '\\frac{1}{\\cos y}' },
  { eq: 'y^2 = x^3', d: '\\frac{3x^2}{2y}' },
  { eq: 'x^2 - y^2 = 1', d: '\\frac{x}{y}' },
];

const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$x^2 + y^2 = 25$ 를 $x$ 로 미분할 때 $y^2$ 의 미분이 $2y$ 가 아니라 $2y\\,y\'$ 인 이유는?',
    '$y$ 는 $x$ 에 따라 변하는 값($y = y(x)$)이므로, 연쇄법칙에 따라 안쪽 $y$ 의 변화율 $y\'$ 을 곱해야 하기 때문',
    ['$y\'$ 을 붙이면 나중에 계산이 편해지기 때문', '$y^2$ 은 $x$ 와 상관없는 상수이기 때문', '$y\'$ 은 $y^2$ 을 $y$ 로 미분한 결과이기 때문'],
    '$y^2$ 은 바깥 $u^2$, 안쪽 $u = y(x)$ 인 합성함수입니다. 바깥 배율 $2y$ 에 안쪽 배율 $\\frac{dy}{dx}$ 를 곱해 $2y\\,y\'$ 이 됩니다.'],
  ['곡선의 등식 양변을 $x$ 로 미분해도 되는 이유는?',
    '곡선 위에서 등식이 $x$ 의 구간 전체에서 항상 성립하므로, 같은 함수인 양변은 도함수도 같기 때문',
    ['등식의 양변에는 어떤 연산을 해도 되기 때문', '우변이 상수라서 미분하면 0이 되기 때문', '$y$ 를 $x$ 에 대해 이미 풀었기 때문'],
    '"한 점에서 같다"만으로는 도함수가 같다고 할 수 없습니다. 곡선을 따라 움직이는 동안 줄곧 같기 때문에, 양변을 $x$ 의 함수로 보면 같은 함수이고 변화율도 같습니다.'],
  ['$x^2 + y^2 = 25$ 의 점 $(5, 0)$ 에서 $y\' = -\\frac{x}{y}$ 를 쓸 수 없는 이유는?',
    '분모 $y$ 가 0이고, 그 점에서 접선이 수직이라 기울기가 정의되지 않기 때문',
    ['$(5, 0)$ 은 원 위의 점이 아니기 때문', '그 점에서 기울기가 0이기 때문', '음함수 미분은 $x \\gt 0$ 에서만 쓸 수 있기 때문'],
    '원의 오른쪽 끝에서 접선은 세로선입니다. 그 근처의 원은 $y$ 를 $x$ 의 함수로 나타낼 수 없고(한 $x$ 에 $y$ 가 둘), 공식의 분모가 0이 되어 그 사실을 알려 줍니다.'],
  ['$y\' = -\\frac{x}{y}$ 처럼 음함수 미분의 결과에 $y$ 가 남아 있어도 되는 이유는?',
    '곡선 위의 점은 $(x, y)$ 두 좌표로 정해지고, 같은 $x$ 라도 다른 점이면 기울기가 다르기 때문',
    ['$y$ 는 어차피 상수이기 때문', '$y$ 를 나중에 0으로 두면 되기 때문', '결과에 $y$ 가 있으면 틀린 것이지만 근삿값으로 쓰기 때문'],
    '원 위의 $(3, 4)$ 와 $(3, -4)$ 는 $x$ 가 같지만 기울기가 $-\\frac34$ 와 $\\frac34$ 로 다릅니다. $x$ 만으로는 어느 점인지 알 수 없으므로 $y$ 가 필요합니다.'],
];

const generators = [
  rng => { // 원 위의 점에서 접선 기울기
    const [a, b, r] = pick(rng, TRIPLES), sx = pick(rng, [1, -1]), sy = pick(rng, [1, -1]);
    const x = sx * a, y = sy * b;
    return {
      kind: 'numeric', answer: -x / y, check: near(-x / y), expected: frac(-x, y),
      prompt: `원 $x^2 + y^2 = ${r * r}$ 위의 점 $(${x}, ${y})$ 에서 접선의 기울기 $\\dfrac{dy}{dx}$ 는? <span class="muted">(분수 가능, 예: <code>-2/3</code>)</span>`,
      hints: ['양변을 $x$로 미분합니다. $y$는 $x$의 함수이므로 $y^2$ 의 미분은 연쇄법칙으로 $2y\\,y\'$.', '$2x + 2y\\,y\' = 0 \\Rightarrow y\' = -\\dfrac{x}{y}$'],
      solution: `$y' = -\\dfrac{x}{y} = -\\dfrac{${x}}{${y}} = ${fracTex(-x, y)}$. (반지름 기울기 $\\frac{y}{x}$ 와 곱하면 $-1$: 접선은 반지름에 수직)`,
    };
  },
  rng => { // x² + xy + y² = c
    const a = randInt(rng, -1, 3), b = pick(rng, [1, 2]), cc = a * a + a * b + b * b;
    const p = -(2 * a + b), q = a + 2 * b;
    return {
      kind: 'numeric', answer: p / q, check: near(p / q), expected: frac(p, q),
      prompt: `곡선 $x^2 + xy + y^2 = ${cc}$ 위의 점 $(${a}, ${b})$ 에서 $\\dfrac{dy}{dx}$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['$xy$ 는 곱의 법칙: $(xy)\' = y + x\\,y\'$', '$2x + y + x\\,y\' + 2y\\,y\' = 0 \\Rightarrow y\' = -\\dfrac{2x + y}{x + 2y}$'],
      solution: `$y' = -\\dfrac{2(${a}) + ${b}}{${a} + 2(${b})} = -\\dfrac{${2 * a + b}}{${q}} = ${fracTex(p, q)}$`,
    };
  },
  rng => { // 식 고르기
    const k = randInt(rng, 0, IMPL.length - 1), E = IMPL[k];
    const others = shuffle(rng, IMPL.filter((_, i) => i !== k).map(e => e.d)).slice(0, 3);
    const choices = shuffle(rng, [E.d, ...others]);
    const ans = choices.indexOf(E.d);
    return {
      kind: 'choice', choices: choices.map(t => `$${t}$`), answer: String(ans), expected: String(ans),
      prompt: `$${E.eq}$ 에서 음함수 미분으로 구한 $\\dfrac{dy}{dx}$ 는?`,
      hints: ['양변을 $x$로 미분하고, $y$가 들어간 항에는 연쇄법칙으로 $y\'$ 를 붙이세요.', '마지막에 $y\'$ 에 대해 정리합니다.'],
      solution: `양변을 미분해 $y'$ 에 대해 풀면 $\\dfrac{dy}{dx} = ${E.d}$`,
    };
  },
  rng => { // 조작: 원 위에서 기울기가 k인 점 (위쪽 반원)
    const k = pick(rng, [1, -1, 0, 0.75, -0.75, 2, -2]);
    const R = 3, yT = R / Math.sqrt(1 + k * k), xT = -k * yT;
    const xs = k === 0 ? '0' : k === 1 ? '-y' : k === -1 ? 'y' : `${-k}y`; // x = -k·y
    return {
      kind: 'manipulate',
      prompt: `원 $x^2 + y^2 = 9$ 위의 점 P를 끌어서 <b>위쪽 반원($y > 0$)</b>에서 접선 기울기가 $${k}$ 가 되게 하세요.`,
      mount: el => createGraph(el, { width: 320, height: 320, x: [-4, 4], y: [-4, 4],
        points: [{ id: 'P', x: 0.8, y: -2.9, color: COL.f, label: 'P', draggable: true }],
        draw: (g, s) => {
          const P = s.points.P, t = Math.atan2(P.y, P.x); P.x = R * Math.cos(t); P.y = R * Math.sin(t);
          drawParam(g, tt => [R * Math.cos(tt), R * Math.sin(tt)], 0, 2 * Math.PI, 160, COL.f);
          if (Math.abs(P.y) < 1e-3) { g.vline(P.x, COL.tan, 2, null); return '기울기 = 수직'; }
          g.line(P.x, P.y, -P.x / P.y, COL.tan, 2);
          return `기울기 $-x/y$ = <b>${fmt(-P.x / P.y, 2)}</b>`;
        } }),
      // 기울기 대신 접선 각도로 비교(약 ±3°): k가 커도 허용 폭이 일정하다
      check: api => { const P = api.state.points.P; return P.y > 0 && Math.abs(Math.atan(-P.x / P.y) - Math.atan(k)) < 0.05; },
      expected: { get: () => ({ P: xT }), state: { points: { P: { x: xT, y: yT } } } },
      hints: ['$y\' = -\\dfrac{x}{y}$ 입니다. 기울기가 양수이려면 $x$와 $y$의 부호가 달라야 합니다.', `$x = ${xs}$ 인 점을 찾으세요.`],
      solution: `$-\\dfrac{x}{y} = ${k}$ 이므로 $x = ${xs}$. ${k ? `원에 대입하면 $y = \\dfrac{3}{\\sqrt{1 + ${k * k}}} \\approx ${fmt(yT, 2)}$, $x \\approx ${fmt(xT, 2)}$` : '원 위에서 $x = 0$, $y \\gt 0$ 인 점은 꼭대기 $(0, 3)$ 입니다.'}`,
    };
  },
  rng => { // 여러 단계: 원의 접선이 y축과 만나는 점
    const [a, b, r] = pick(rng, TRIPLES), sx = pick(rng, [1, -1]), sy = pick(rng, [1, -1]);
    const x = sx * a, y = sy * b, ans = r * r / y;
    return {
      kind: 'numeric', answer: ans, check: near(ans), expected: frac(r * r, y),
      prompt: `원 $x^2 + y^2 = ${r * r}$ 위의 점 $(${x}, ${y})$ 에서 그은 접선이 $y$ 축과 만나는 점의 $y$ 좌표(y절편)를 구하세요. <span class="muted">(분수 가능)</span>`,
      hints: [
        '1단계: 양변을 $x$ 로 미분해 $y\' = -\\dfrac{x}{y}$ 를 얻습니다.',
        `2단계: 점 $(${x}, ${y})$ 에서 기울기 $m = ${fracTex(-x, y)}$.`,
        `3단계: 접선 $y - ${y < 0 ? `(${y})` : y} = m\\big(x - ${x < 0 ? `(${x})` : x}\\big)$ 에 $x = 0$ 을 넣습니다.`,
        `4단계: y절편 $= ${y} - m\\cdot ${x < 0 ? `(${x})` : x}$ 를 정리하세요.`,
      ],
      solution: `기울기 $m = ${fracTex(-x, y)}$, y절편 $= ${y} + \\dfrac{${x < 0 ? `(${x})` : x}^2}{${y}} = \\dfrac{${y * y} + ${x * x}}{${y}} = ${fracTex(r * r, y)}$. 일반적으로 $\\dfrac{r^2}{y_0}$ 입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$y$ 를 "$x$ 에 따라 변하는 어떤 함수"로 보는 것이 출발점입니다.'], solution: why };
  },
];

export default {
  id: 'c1u3-03',
  title: '음함수 미분',
  skill: 'c1u3.implicit',
  cards: [
    { tag: '생각해 보기', title: '원 위의 한 점에서 접선',
      html: `<p>반지름 5인 원 $x^2 + y^2 = 25$ 위에 점 $(3, 4)$ 가 있습니다. 이 점에서 원에 접하는 직선은 눈으로 보면 분명히 그릴 수 있고, 기울기도 하나로 정해져 있습니다.</p>
        <p>그런데 지금까지 배운 미분은 모두 $y = f(x)$ 꼴의 함수에 대한 것이었습니다. 원의 식은 $y = \\ldots$ 로 되어 있지 않습니다. <b>$y$ 를 $x$ 에 대해 풀지 않고</b> 이 접선의 기울기를 구할 수 있을까요?</p>
        <p>답은 "그렇다"이고, 비결은 앞 레슨의 연쇄법칙입니다.</p>` },

    { tag: '왜 필요한가', title: '함수가 아닌 곡선',
      html: `<p>슬라이더로 세로선을 움직여 보세요. 대부분의 $x$ 에서 세로선이 원과 ${c(COL.tan, '위')}, ${c(COL.df, '아래')} 두 번 만납니다. $x$ 하나에 $y$ 가 둘이므로 원 전체는 함수 $y = f(x)$ 의 그래프가 아닙니다.</p>
        <p>원은 $y = \\pm\\sqrt{25 - x^2}$ 로 풀리지만, $y^5 + y = x$ 나 $y + \\sin y = x$ 는 $y$ 에 대해 풀 수 없습니다. 이렇게 $y$ 가 등식 속에 숨은 관계를 ${term('음함수', 'implicit function')}라고 부릅니다.</p>`,
      mount: el => createGraph(el, { x: [-7, 7], y: [-6, 6], width: 420, height: 360, state: { x: 3 },
        controls: '<label class="row">x <input type="range" min="-4.9" max="4.9" step="0.1" data-s="x"><b data-out="x"></b></label>',
        draw: vlineDraw }) },

    { tag: '왜 필요한가', title: '확대하면 함수 조각이 된다',
      html: `<p>원 전체는 함수가 아니지만 점 $(3, 4)$ <b>근처만</b> 보면 다릅니다. 확대 배율을 키울수록 원은 직선에 가까워지고, 그 작은 조각은 세로선과 한 번만 만납니다.</p>
        <p>즉 이 근처에서는 $y$ 가 $x$ 의 함수 $y = y(x)$ 이고, 식으로 풀 수 없어도 그 함수를 미분하면 접선 기울기가 나옵니다. "접선 보기"를 켜면 곡선이 접선과 겹쳐집니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 9], y: [-0.5, 8.5], width: 440, height: 330, state: { zoom: 1, tan: false },
        controls: `<label class="row">확대 <input type="range" min="1" max="40" step="1" data-s="zoom"><b data-out="zoom"></b></label>
          <label class="row"><input type="checkbox" data-s="tan"> 접선 보기</label>`,
        view: zoomView, draw: zoomDraw }) },

    { tag: '숫자로 먼저', title: '위쪽 반원에서 기울기 재기',
      html: `<p>먼저 아는 방법으로 답을 구해 둡니다. $(3, 4)$ 는 위쪽 반원 $y = \\sqrt{25 - x^2}$ 위에 있으므로, 첫 레슨처럼 $x$ 를 조금 움직여 할선의 기울기를 계산해 봅니다.</p>
        ${numTable}
        <p>양쪽에서 모두 $-0.75 = -\\frac34$ 로 모입니다. 접선 기울기는 $-\\frac34$ 입니다. 원은 오른쪽 위에서 내려가는 중이므로 음수인 것도 그림과 맞습니다.</p>
        <p>다만 이 방법은 $y$ 를 풀어서 썼기 때문에 가능했습니다. 이제 같은 답을 <b>풀지 않고</b> 얻어 봅시다.</p>` },

    { tag: '숫자로 먼저', title: '식을 풀지 않고 같은 답',
      html: `<p>점이 원을 따라 움직이는 동안 $x^2 + y^2$ 은 언제나 25입니다. 그러니 $x$ 가 조금 변해 $x^2$ 이 늘어나면, 그만큼 $y^2$ 이 줄어들어야 합니다. 두 변화량의 합이 0입니다.</p>
        <p>$(3, 4)$ 근처에서 $x$ 가 $\\Delta x$ 만큼 변하면 $x^2$ 은 약 $2x\\,\\Delta x = 6\\Delta x$ 만큼 변합니다. 마찬가지로 $y$ 가 $\\Delta y$ 만큼 변하면 $y^2$ 은 약 $2y\\,\\Delta y = 8\\Delta y$ 만큼 변합니다. 둘의 합이 0이어야 하므로</p>
        <p>$$6\\,\\Delta x + 8\\,\\Delta y \\approx 0.$$</p>
        <p>$y$ 를 풀어 쓴 적이 한 번도 없다는 점에 주목하세요. 필요한 것은 점의 좌표 $(3, 4)$ 뿐입니다.</p>`,
      check: { kind: 'numeric', answer: -0.75, expected: '-0.75',
        prompt: '위 식에서 기울기 $\\dfrac{\\Delta y}{\\Delta x}$ 는 약 얼마인가요? (소수로)',
        hint: '$8\\,\\Delta y \\approx -6\\,\\Delta x$ 의 양변을 $8\\,\\Delta x$ 로 나누세요.',
        why: '$\\dfrac{\\Delta y}{\\Delta x} \\approx -\\dfrac{6}{8} = -0.75$. 반원 식을 미분한 표의 결과와 정확히 같습니다. 일반적인 점 $(x, y)$ 에서는 $2x\\,\\Delta x + 2y\\,\\Delta y \\approx 0$ 이므로 기울기는 $-\\frac{x}{y}$ 입니다.' } },

    { tag: '일반화', title: 'y를 x의 함수로 보고 미분한다',
      html: `<p>앞 카드의 생각을 미분 기호로 옮긴 것이 ${term('음함수 미분', 'implicit differentiation')}입니다. 핵심은 <b>$y$ 를 "$x$ 에 따라 변하는 어떤 함수 $y(x)$"로 여기는 것</b>입니다. 그러면 $y^2$ 은 바깥이 제곱, 안쪽이 $y(x)$ 인 합성함수가 됩니다.</p>
        <p class="big-idea">$$\\frac{d}{dx}\\big(y^2\\big) = 2y\\cdot\\frac{dy}{dx}$$</p>
        <p>각 부분을 읽어 봅시다.</p>`,
      steps: [
        '$\\dfrac{d}{dx}$: "$x$ 가 조금 변할 때의 변화율"을 구하라는 뜻입니다. $y$ 로 미분하는 것이 아닙니다.',
        '$2y$: 바깥 함수 $u^2$ 의 도함수 $2u$ 를 안쪽 값 $u = y$ 에서 잰 것입니다. 연쇄법칙의 "바깥 배율"입니다.',
        '$\\dfrac{dy}{dx}$ (또는 $y\'$): 안쪽 $y(x)$ 의 배율입니다. 우리가 구하고 싶은 바로 그 값이라 아직 모르는 채로 남겨 둡니다.',
        '앞 카드의 "$y^2$ 은 약 $2y\\,\\Delta y$ 만큼 변한다"를 $\\Delta x$ 로 나눈 것이 정확히 이 식입니다. $\\frac{2y\\,\\Delta y}{\\Delta x} \\to 2y\\,y\'$.',
      ] },

    { tag: '일반화', title: 'y가 들어간 항은 y′이 붙는다',
      html: `<p>같은 원리로 $y$ 가 들어간 어떤 항이든 미분할 수 있습니다. 바깥 함수를 평소처럼 미분하고, 안쪽 $y$ 의 배율 $y'$ 을 곱하면 됩니다.</p>
        <p>$$\\frac{d}{dx}y^3 = 3y^2\\,y', \\qquad \\frac{d}{dx}e^{y} = e^{y}\\,y', \\qquad \\frac{d}{dx}\\ln y = \\frac{y'}{y}.$$</p>
        <p>$x$ 와 $y$ 가 곱해진 항은 곱의 법칙과 함께 씁니다. $x$ 의 도함수는 1이므로 $$\\frac{d}{dx}(xy) = 1\\cdot y + x\\cdot y'.$$ 반면 $x$ 만 있는 항($x^2$, $\\sin x$ 등)은 평소처럼 미분하고 $y'$ 이 붙지 않습니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$\\cos y$', '$\\cos x$', '$\\cos y\\cdot y\'$', '$-\\cos y\\cdot y\'$'],
        prompt: '$y$ 를 $x$ 의 함수로 볼 때 $\\dfrac{d}{dx}\\sin y$ 는?',
        hint: '바깥 $\\sin u$ 의 도함수를 안쪽 값 $y$ 에서 재고, 안쪽 배율을 곱하세요.',
        why: '바깥 배율 $\\cos y$ 에 안쪽 배율 $y\'$ 을 곱해 $\\cos y\\cdot y\'$ 입니다. $\\cos y$ 만 쓰면 "$y$ 로 미분한 것"이 되어 버립니다.' } },

    { tag: '유도', title: '음함수 미분의 네 단계',
      html: '<p>원 $x^2 + y^2 = 25$ 에서 $\\frac{dy}{dx}$ 를 구하는 과정을 일반적인 절차로 정리합니다. 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '<b>1단계(양변 미분).</b> 등식 양변을 $x$ 로 미분합니다. 좌변은 $2x + 2y\\,y\'$, 우변은 상수 25의 도함수 0입니다: $$2x + 2y\\,y\' = 0.$$',
        '<b>2단계(모으기).</b> $y\'$ 이 들어간 항을 한쪽에, 나머지를 다른 쪽에 모읍니다: $2y\\,y\' = -2x$.',
        '<b>3단계(풀기).</b> $y\'$ 의 계수로 나눕니다($y \\ne 0$ 일 때): $$y\' = -\\frac{x}{y}.$$',
        '<b>4단계(대입).</b> 원하는 점의 좌표를 넣습니다. $(3, 4)$ 에서 $y\' = -\\frac34$, 표에서 잰 값과 같습니다.',
        '<b>확인.</b> 반지름의 기울기는 $\\frac{y}{x}$ 이고, 접선 기울기 $-\\frac{x}{y}$ 와 곱하면 $-1$ 입니다. 원의 접선이 반지름에 수직이라는 기하학 사실이 미분에서 저절로 나왔습니다.',
      ] },

    { tag: '직접 해 보기', title: '곡선 위를 돌며 접선 보기',
      html: `<p>점 P를 끌어 곡선 위를 한 바퀴 돌려 보세요. 메뉴에서 곡선을 바꾸면 그 곡선을 음함수 미분한 식과 ${c(COL.tan, '접선')}이 함께 바뀝니다.</p>`,
      mount: el => createGraph(el, { width: 440, height: 440, x: [-3.5, 3.5], y: [-3.5, 3.5], state: { which: 'circle', r: 2.5 },
        points: [{ id: 'P', x: 1.5, y: 2, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">곡선 <select data-s="which">${Object.entries(CURVES).map(([k, C]) => `<option value="${k}">${C.label}</option>`).join('')}</select></label>
          <label class="row">r (원) <input type="range" min="1" max="3" step="0.1" data-s="r"></label>`,
        draw: curveDraw }) },

    { tag: '직접 해 보기', title: '수평 접선과 수직 접선 찾기',
      html: `<p>접선이 <b>수평</b>이 되는 곳은 기울기 공식의 분자가 0인 곳이고, <b>수직</b>이 되는 곳은 분모가 0인 곳입니다. 원이라면 분자 $-x = 0$ 인 꼭대기와 바닥, 분모 $y = 0$ 인 양 옆 끝입니다.</p>
        <p>앞 카드의 그림으로 돌아가 기운 타원에서도 같은 규칙으로 수평 접선과 수직 접선을 찾을 수 있는지 확인해 보세요.</p>` },

    { tag: '일반화', title: '기울기가 x와 y 모두에 달린 이유',
      html: `<p>보통의 도함수는 $x$ 만의 식이었지만, 음함수 미분의 결과에는 $x$ 와 $y$ 가 함께 들어 있습니다. 이것은 결함이 아니라 당연한 일입니다. 원 위의 $(3, 4)$ 와 $(3, -4)$ 는 $x$ 가 같지만 기울기가 $-\\frac34$, $\\frac34$ 로 다릅니다. 어느 점인지 알려면 두 좌표가 모두 필요합니다.</p>
        <p>기운 타원 $x^2 - xy + y^2 = 3$ 을 미분하면 $2x - (y + x\\,y') + 2y\\,y' = 0$ 이고, $y'$ 에 대해 풀면 $y' = \\dfrac{y - 2x}{2y - x}$ 입니다. 이 식에 점의 두 좌표를 넣으면 그 점의 기울기가 나옵니다.</p>`,
      check: { kind: 'numeric', answer: 1, expected: '1',
        prompt: '점 $(-1, 1)$ 은 기운 타원 $x^2 - xy + y^2 = 3$ 위에 있습니다. 이 점에서 접선 기울기는?',
        hint: '$y\' = \\dfrac{y - 2x}{2y - x}$ 에 $x = -1$, $y = 1$ 을 넣으세요. 음수 부호에 주의하세요.',
        why: '$\\dfrac{1 - 2(-1)}{2(1) - (-1)} = \\dfrac{3}{3} = 1$. 점이 곡선 위에 있는지도 확인해 둡시다: $1 - (-1)(1) + 1 = 3$. 앞의 "곡선 위를 돌며 접선 보기" 그림에서 기운 타원을 골라 그 근처에 P를 놓으면 기울기 1을 볼 수 있습니다.' } },

    { tag: '유도', title: '양변을 미분해도 되는 이유',
      html: `<p>"등식의 양변을 미분한다"는 말은 조심해서 써야 합니다. $x = 2$ 라는 등식의 양변을 미분하면 $1 = 0$ 이 되는데, 이건 말이 안 됩니다. 등식이 <b>한 점에서만</b> 성립하기 때문입니다.</p>
        <p>원의 경우는 다릅니다. $(3, 4)$ 근처에서 $y = y(x)$ 라는 함수가 있고, $x$ 가 그 근처의 어떤 값이든 $x^2 + y(x)^2 = 25$ 가 성립합니다. 좌변과 우변이 한 구간 전체에서 <b>같은 함수</b>이므로 도함수도 같습니다. 그래서 양변을 미분할 수 있습니다.</p>
        <p>남은 질문은 "그런 함수 $y(x)$ 가 정말 있고 미분가능한가"입니다. 분모가 0이 아닌 점(접선이 수직이 아닌 점)에서는 그렇다는 것이 ${term('음함수 정리', 'implicit function theorem')}이고, 완료 화면의 "더 엄밀하게"에 정리해 두었습니다. 시간에 따라 $x$ 와 $y$ 가 함께 변하는 문제(관련 변화율)도 같은 생각으로 풀며, 다음 단원에서 다룹니다.</p>` },

    { tag: '흔한 오해', title: 'y′을 빠뜨리는 실수',
      html: `<div class="note warn"><b>오해 1. "$y^2$ 을 미분하면 $2y$ 다"</b>
          그것은 $y$ 로 미분한 결과입니다. $x$ 로 미분할 때는 $y$ 가 $x$ 에 따라 변하므로 연쇄법칙의 안쪽 배율 $y'$ 이 꼭 붙어 $2y\\,y'$ 입니다. 빠뜨리면 $2x + 2y = 0$ 같은 엉뚱한 식이 나오고 $y'$ 을 구할 수조차 없습니다.</div>
        <div class="note warn"><b>오해 2. "$xy$ 를 미분하면 $y'$ 이다"</b>
          $x$ 와 $y$ 가 둘 다 변하므로 곱의 법칙이 필요합니다: $(xy)' = y + x\\,y'$. "$x$ 가 변해서 생기는 몫"과 "$y$ 가 변해서 생기는 몫"을 모두 셉니다.</div>` },

    { tag: '흔한 오해', title: '결과를 읽을 때의 오해',
      html: `<div class="note warn"><b>오해 3. "우변의 상수도 그대로 남는다"</b>
          $x^2 + y^2 = 25$ 의 우변 25는 상수라서 미분하면 0입니다. 원의 반지름이 무엇이든 기울기 공식이 $-\\frac{x}{y}$ 로 같은 이유입니다.</div>
        <div class="note warn"><b>오해 4. "공식을 구했으니 곡선의 모든 점에서 쓸 수 있다"</b>
          분모가 0이 되는 점에서는 쓸 수 없습니다. 원의 $(5, 0)$ 에서는 $y = 0$ 이라 $-\\frac{x}{y}$ 가 정의되지 않고, 실제로 접선이 수직입니다. 그 근처의 원은 $y$ 를 $x$ 의 함수로 나타낼 수 없습니다.</div>` },

    { tag: '풀이 예제', title: '원의 접선 방정식',
      html: `<p>문제: $x^2 + y^2 = 25$ 위의 점 $(3, 4)$ 에서 ${c(COL.tan, '접선')}의 방정식을 구하라.</p>`,
      mount: el => createGraph(el, { x: [-7, 9], y: [-6, 8], width: 420, height: 370,
        draw: g => { drawParam(g, circle5, 0, 2 * Math.PI, 240, COL.f); g.line(3, 4, -0.75, COL.tan, 2); g.segment(0, 0, 3, 4, COL.gray, 1.5, [4, 3]); g.dot(3, 4, COL.f, 5); g.dot(0, 6.25, COL.tan, 4);
          return `${c(COL.tan, '접선 $y = -\\frac34 x + \\frac{25}{4}$')}, y절편 $6.25$`; } }),
      steps: [
        '양변을 $x$ 로 미분: $2x + 2y\\,y\' = 0$, 따라서 $y\' = -\\dfrac{x}{y}$.',
        '점 $(3, 4)$ 에서 기울기 $m = -\\dfrac34$.',
        '점-기울기 꼴: $y - 4 = -\\dfrac34(x - 3)$.',
        '정리: $y = -\\dfrac34 x + \\dfrac94 + 4 = -\\dfrac34 x + \\dfrac{25}{4}$. 그림의 점선(반지름)과 접선이 수직인 것도 확인하세요.',
      ] },

    { tag: '풀이 예제', title: '풀 수 없는 곡선: 데카르트의 엽선',
      html: `<p>문제: 곡선 $x^3 + y^3 = 6xy$ 위의 점 $(3, 3)$ 에서 ${c(COL.tan, '접선')}의 기울기를 구하라. 이 곡선은 $y$ 에 대해 깔끔하게 풀 수 없으므로 음함수 미분이 진가를 발휘합니다.</p>`,
      mount: el => createGraph(el, { x: [-4, 5], y: [-4, 5], width: 380, height: 380,
        draw: g => { drawParam(g, folium, -0.75, 40, 1500, COL.f); drawParam(g, folium, -40, -1.25, 1500, COL.f); g.line(3, 3, -1, COL.tan, 2); g.dot(3, 3, COL.f, 5);
          return `${c(COL.f, '$x^3 + y^3 = 6xy$')}, ${c(COL.tan, '$(3, 3)$ 에서 기울기 $-1$')}`; } }),
      steps: [
        '점 확인: $27 + 27 = 54 = 6\\cdot 3\\cdot 3$. 곡선 위에 있습니다.',
        '양변 미분: 좌변 $3x^2 + 3y^2\\,y\'$, 우변은 곱의 법칙으로 $6(y + x\\,y\')$.',
        '모으기: $3y^2\\,y\' - 6x\\,y\' = 6y - 3x^2$, 즉 $y\'(3y^2 - 6x) = 6y - 3x^2$.',
        '풀기: $y\' = \\dfrac{2y - x^2}{y^2 - 2x}$.',
        '대입: $(3, 3)$ 에서 $\\dfrac{6 - 9}{9 - 6} = -1$. 곡선이 $y = x$ 에 대해 대칭이므로, 대칭축 위의 점에서 기울기가 $-1$ 인 것은 그림으로도 자연스럽습니다.',
      ] },

    { tag: 'AI 연결', title: '끝없이 반복하는 층과 음함수',
      html: `<p>보통의 신경망은 층을 정해진 개수만큼 쌓습니다. ${term('심층 평형 모델', 'deep equilibrium model')}(DEQ)은 같은 층 $\\phi$ 를 출력이 더 이상 변하지 않을 때까지 계속 반복해, 등식 $z = \\phi(z, x)$ 를 만족하는 ${term('고정점', 'fixed point')} $z^*$ 를 출력으로 씁니다. 무한히 깊은 신경망과 같습니다.</p>
        <p>문제는 학습입니다. 반복을 수백 번 했다면 역전파도 수백 층을 거슬러 가야 하고, 중간 값도 모두 저장해야 합니다. 그런데 $z^*$ 는 $x$ 의 식으로 쓸 수는 없어도 등식 $z^* = \\phi(z^*, x)$ 로 묶여 있습니다. 바로 음함수입니다.</p>
        <p>장난감 예 $z = 0.5\\sin z + x$ 로 해 봅시다. 양변을 $x$ 로 미분하면 $z' = 0.5\\cos z\\cdot z' + 1$ 이고, 풀면 $z' = \\dfrac{1}{1 - 0.5\\cos z^*}$ 입니다.</p>` },

    { tag: 'AI 연결', title: '끝없는 층을 풀지 않고 미분하기',
      html: `<p>그림은 장난감 예 $z = 0.5\\sin z + x$ 의 고정점 $z^*$ 와 기울기를 보여 줍니다.</p>
        <p>고정점 $z^*$ 하나만 알면 앞 카드의 식으로 기울기가 나오고, 반복 과정은 전혀 기억할 필요가 없습니다. 슬라이더로 $x$ 를 바꿔 이 값이 실제 변화율과 같은지 확인해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-1, 4], y: [-1, 4], width: 380, height: 380, state: { x: 1 },
        controls: '<label class="row">x <input type="range" min="-0.5" max="3" step="0.05" data-s="x"><b data-out="x"></b></label>',
        draw: deqDraw }) },

    { tag: 'AI 연결', title: '학습 결과를 하이퍼파라미터로 미분하기',
      html: `<p>학습률이나 정규화 강도 같은 ${term('하이퍼파라미터', 'hyperparameter')}를 자동으로 고르려면 "정규화 강도 $\\lambda$ 를 조금 바꾸면 학습이 끝난 가중치 $w^*$ 가 어떻게 변하나"를 알아야 합니다. $w^*$ 는 최적화의 결과라서 식으로 쓰기 어렵지만, 최솟값에서는 기울기가 0이라는 등식을 만족합니다.</p>
        <p>작은 예로 손실 $(w - a)^2 + \\lambda w^2$ 을 최소로 하는 $w^*$ 를 봅시다. 최솟값 조건은 $w$ 로 미분한 값이 0인 것, 즉 $$2(w^* - a) + 2\\lambda w^* = 0$$ 입니다. 이 등식을 $\\lambda$ 로 음함수 미분하면(이번에는 $w^*$ 가 $\\lambda$ 의 함수) $2\\frac{dw^*}{d\\lambda} + 2w^* + 2\\lambda\\frac{dw^*}{d\\lambda} = 0$, 정리하면 $$\\frac{dw^*}{d\\lambda} = -\\frac{w^*}{1 + \\lambda}.$$ 실제 대규모 모델에서도 최적 조건 "기울기 = 0"을 음함수 미분하는 것이 대표적인 방법 중 하나입니다.</p>`,
      check: { kind: 'numeric', answer: -1, expected: '-1',
        prompt: '$a = 4$, $\\lambda = 1$ 이면 최적 조건에서 $w^* = 2$ 입니다. 이때 $\\dfrac{dw^*}{d\\lambda}$ 는?',
        hint: '$-\\dfrac{w^*}{1 + \\lambda}$ 에 $w^* = 2$, $\\lambda = 1$ 을 넣으세요.',
        why: '$-\\dfrac{2}{1 + 1} = -1$. 이 경우는 직접 풀어서도 확인됩니다. $w^* = \\dfrac{a}{1 + \\lambda}$ 이므로 $\\dfrac{dw^*}{d\\lambda} = -\\dfrac{a}{(1 + \\lambda)^2} = -\\dfrac{4}{4} = -1$. 정규화를 세게 할수록 가중치가 0 쪽으로 줄어든다는 뜻입니다.' } },
  ],
  extras: [
    { kind: 'rigor', title: '음함수 정리',
      html: `<p><b>정리 (2변수).</b> $F(x, y)$ 가 연속적으로 미분가능하고, $F(a, b) = 0$, $\\dfrac{\\partial F}{\\partial y}(a, b) \\ne 0$ 이면, $a$ 근처에서 $F(x, g(x)) = 0$, $g(a) = b$ 를 만족하는 미분가능한 함수 $g$가 유일하게 존재하고 $$g'(x) = -\\frac{\\partial F/\\partial x}{\\partial F/\\partial y}.$$</p>
        <p>도함수 공식은 $F(x, g(x)) = 0$ 을 다변수 연쇄법칙으로 미분한 $F_x + F_y\\,g' = 0$ 에서 나옵니다. 원 $F = x^2 + y^2 - 25$ 이면 $-\\frac{2x}{2y}$. 조건 $F_y \\ne 0$ 이 깨지는 곳 ($y = 0$, 원의 양 끝)에서는 접선이 수직이고, 그 근처에서 원은 $y = g(x)$ 꼴의 그래프가 아닙니다. 본문의 그림에서 본 그대로입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
