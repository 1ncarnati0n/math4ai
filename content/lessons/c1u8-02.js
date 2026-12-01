// C1-U8 적분의 응용 · 레슨 2: 곡선 사이의 넓이
// 카드형(2026-12-01). 흐름: 큰 넓이 − 작은 넓이 → 세로 띠(위 − 아래) → x축과 무관한 이유 → 교점과 위아래 바뀜(|f − g|) → 가로 띠.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const r4 = x => String(+x.toFixed(4));
const lin = (m, k) => `${m === 1 ? '' : m === -1 ? '-' : m}x${k ? ` ${k < 0 ? '-' : '+'} ${Math.abs(k)}` : ''}`; // "3x - 2"

// 렌즈 예제: f(x) = x + 2 (직선), g(x) = x² (포물선), 교점 x = -1, 2
const f = x => x + 2, g2 = x => x * x;
const D = x => x + 2 - x * x;
const Dint = x => x * x / 2 + 2 * x - x ** 3 / 3; // ∫(f - g)

// ---------- 왜 필요한가: [0, 2] 에서 큰 넓이 − 작은 넓이 ----------
function bigSmallDraw(g, s) {
  if (s.under) g.fillUnder(f, 0, 2, PAL.blueSoft);
  if (s.under2) g.fillUnder(g2, 0, 2, PAL.orangeSoft);
  g.fn(f, COL.f, 2.5); g.fn(g2, COL.ddf, 2.5);
  g.text(2.3, f(2.3), 'y = x + 2', COL.f); g.text(1.25, g2(1.25) - 0.4, 'y = x²', COL.ddf);
  return `${c(COL.tan, '직선 아래 넓이')} $\\int_0^2 (x + 2)\\,dx = 6$<br>
    ${c(COL.df, '포물선 아래 넓이')} $\\int_0^2 x^2\\,dx = \\frac83$<br><span class="muted">두 상자를 껐다 켜며 겹친 부분을 보세요.</span>`;
}

// ---------- 숫자로 먼저: 세로 띠 높이와 띠 넓이의 합 ----------
const XS = [-1, -0.5, 0, 0.5, 1, 1.5, 2];
const stripTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>위 $x + 2$</th>${XS.map(x => `<td>${r4(f(x))}</td>`).join('')}</tr>
  <tr><th>아래 $x^2$</th>${XS.map(x => `<td>${r4(g2(x))}</td>`).join('')}</tr>
  <tr><th>띠 높이</th>${XS.map(x => `<td>${r4(D(x))}</td>`).join('')}</tr></table>`;
const midSum = n => { const h = 3 / n; let s = 0; for (let i = 0; i < n; i++) s += D(-1 + (i + 0.5) * h) * h; return s; };
const NS = [3, 6, 30, 300];
const sumTable = `<table class="numtab">
  <tr><th>띠 개수 $n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>띠 넓이의 합</th>${NS.map(n => `<td>${r4(midSum(n))}</td>`).join('')}</tr></table>`;

function stripsDraw(g, s) {
  const n = Math.round(s.n), h = 3 / n;
  for (let i = 0; i < n; i++) { const x = -1 + i * h, m = x + h / 2; g.rect(x, g2(m), h, D(m), PAL.violetSoft, COL.sec); }
  g.fn(f, COL.f, 2.5); g.fn(g2, COL.ddf, 2.5);
  return `${c(COL.sec, `띠 ${n}개의 넓이 합 = <b>${fmt(midSum(n), 4)}</b>`)}<br><span class="muted">띠마다 높이 = 띠 가운데에서의 (위 − 아래)</span>`;
}

// ---------- 직접 해 보기 ----------
function betweenDraw(g, s) {
  let a = s.points.a.x, b = s.points.b.x;
  if (a > b) [a, b] = [b, a];
  g.fillBetween(x => Math.max(f(x), g2(x)), x => g2(x), a, b, COL.area);       // 직선이 위인 부분: 파란 반투명
  g.fillBetween(x => g2(x), x => Math.min(f(x), g2(x)), a, b, COL.neg);        // 포물선이 위인 부분: 주황 반투명
  g.fn(f, COL.f, 2.5); g.fn(g2, COL.ddf, 2.5);
  g.text(2.4, f(2.4) + 0.2, 'f', COL.f); g.text(2.2, g2(2.2) - 0.2, 'g', COL.ddf);
  const m = s.points.m?.x ?? (a + b) / 2; // 세로 띠
  g.segment(m, g2(m), m, f(m), COL.sec, 3);
  // ∫|f - g|: 교점 -1, 2 에서 나눔
  const cuts = [a, ...[-1, 2].filter(x => x > a && x < b), b];
  let abs = 0;
  for (let i = 0; i + 1 < cuts.length; i++) abs += Math.abs(Dint(cuts[i + 1]) - Dint(cuts[i]));
  return `$\\int_a^b (f - g)\\,dx = ${fmt(Dint(b) - Dint(a), 3)}$<br>
    두 곡선 사이 넓이 $\\int_a^b |f - g|\\,dx = $ <b>${fmt(abs, 3)}</b><br>
    ${c(COL.sec, `띠의 높이 $f - g = ${fmt(D(m), 3)}$`)}<br>
    <span class="muted">${c(COL.df, '주황으로 칠한 부분')}은 $g$ 가 위에 있어 $f - g \\lt 0$ 입니다.</span>`;
}

// ---------- 유도: 두 곡선을 함께 위아래로 옮기기 ----------
function shiftDraw(g, s) {
  const K = s.K, fu = x => f(x) + K, gl = x => g2(x) + K;
  g.fillBetween(fu, gl, -1, 2, PAL.blueSoft);
  g.fn(fu, COL.f, 2.5); g.fn(gl, COL.ddf, 2.5);
  g.segment(0.5, gl(0.5), 0.5, fu(0.5), COL.sec, 3);
  const If = 7.5 + 3 * K, Ig = 3 + 3 * K;
  return `$K = ${fmt(K, 2)}$<br>$\\int_{-1}^{2} (f + K)\\,dx = ${fmt(If, 3)}$, &nbsp;$\\int_{-1}^{2} (g + K)\\,dx = ${fmt(Ig, 3)}$<br>
    차이 $= ${fmt(If - Ig, 3)}$ &nbsp;${c(COL.sec, `띠 높이 $= ${fmt(D(0.5), 3)}$`)}`;
}

// ---------- 위아래가 바뀌는 경우: x 와 x³ ----------
const cub = x => x ** 3, idf = x => x;
function crossDraw(g) {
  g.fillBetween(x => Math.max(idf(x), cub(x)), cub, -1, 1, PAL.blueSoft);
  g.fillBetween(cub, x => Math.min(idf(x), cub(x)), -1, 1, PAL.orangeSoft);
  g.fn(idf, COL.f, 2.5); g.fn(cub, COL.ddf, 2.5);
  g.text(1.05, 1.05, 'y = x', COL.f); g.text(0.6, cub(0.6) - 0.25, 'y = x³', COL.ddf);
  return `$\\int_{-1}^{1} (x - x^3)\\,dx = ${c(COL.df, '-\\tfrac14')} + ${c(COL.tan, '\\tfrac14')} = 0$`;
}

// ---------- 가로 띠: x = y² 와 x = y + 2 ----------
function horizDraw(g, s) {
  const yv = s.y, L = yv * yv, R = yv + 2, pts = [];
  for (let i = 0; i <= 120; i++) { const y = -1 + 3 * i / 120; pts.push([y * y, y]); }
  for (let i = 120; i >= 0; i--) { const y = -1 + 3 * i / 120; pts.push([y + 2, y]); }
  g.poly(pts, PAL.blueSoft);
  g.fn(x => Math.sqrt(Math.max(0, x)), COL.ddf, 2.5, null, 0, 5);
  g.fn(x => -Math.sqrt(Math.max(0, x)), COL.ddf, 2.5, null, 0, 5);
  g.fn(x => x - 2, COL.f, 2.5);
  g.segment(L, yv, R, yv, COL.sec, 3);
  return `${c(COL.sec, `가로 띠 길이 = (오른쪽) − (왼쪽) = $(${fmt(yv, 2)} + 2) - (${fmt(yv, 2)})^2 = ${fmt(R - L, 3)}$`)}<br>
    <span class="muted">${c(COL.ddf, '포물선')}이 늘 왼쪽, ${c(COL.f, '직선')}이 늘 오른쪽입니다.</span>`;
}

// ---------- 풀이 예제: sin 과 cos 사이 ----------
function sinCosDraw(g) {
  const q = Math.PI / 4, h = Math.PI / 2;
  g.fillBetween(Math.cos, Math.sin, 0, q, PAL.blueSoft);
  g.fillBetween(Math.sin, Math.cos, q, h, PAL.orangeSoft);
  g.fn(Math.sin, COL.f, 2.5); g.fn(Math.cos, COL.ddf, 2.5);
  g.text(1.35, Math.sin(1.35), 'sin', COL.f); g.text(0.1, Math.cos(0.1), 'cos', COL.ddf);
  g.vline(q, COL.axis, 1);
  return `${c(COL.tan, '왼쪽 조각')} $= \\sqrt2 - 1 \\approx ${fmt(Math.SQRT2 - 1, 4)}$, ${c(COL.df, '오른쪽 조각')} $= \\sqrt2 - 1$`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['두 곡선이 모두 $x$축 <b>아래</b>에 있어도 넓이를 $\\displaystyle\\int_a^b (f - g)\\,dx$ ($f \\ge g$)로 구할 수 있는 이유는?',
    '세로 띠의 높이 $f - g$ 는 두 곡선을 함께 위아래로 옮겨도 변하지 않기 때문',
    ['$x$축 아래의 넓이는 음수라서 서로 상쇄되기 때문', '$f$ 와 $g$ 가 모두 음수면 $f - g$ 도 항상 음수이기 때문', '사실은 쓸 수 없고 절댓값을 붙여야 한다'],
    '띠의 높이는 위 곡선과 아래 곡선의 <b>차이</b>입니다. 두 곡선에 같은 상수 $K$ 를 더해도 $(f + K) - (g + K) = f - g$ 이므로 높이가 그대로입니다. 그래서 $x$축의 위치는 아무 상관이 없습니다.'],
  ['$[a, b]$ 안에서 두 곡선의 위아래가 바뀌면 구간을 교점에서 나눠야 하는 이유는?',
    '아래 곡선이 위로 올라간 부분에서는 $f - g \\lt 0$ 이라, 그대로 적분하면 그 넓이가 빼져 버리기 때문',
    ['교점에서는 적분을 정의할 수 없기 때문', '구간이 길면 적분이 부정확하기 때문', '교점에서 넓이가 무한대가 되기 때문'],
    '$\\int (f - g)$ 는 부호 있는 넓이입니다. $y = x$ 와 $y = x^3$ 의 $[-1, 1]$ 처럼 두 조각의 넓이가 같으면 적분은 0이 되지만 실제 넓이는 $\\frac12$ 입니다. 교점에서 나눠 각 조각에서 (위 − 아래)를 쓰면, 즉 $\\int |f - g|$ 를 계산하면 됩니다.'],
  ['"두 곡선으로 둘러싸인 영역"의 넓이를 구할 때 적분 구간의 끝을 교점으로 잡는 이유는?',
    '둘러싸인 영역은 두 곡선이 만나는 점에서 닫히므로, 그 사이의 띠만 영역 안에 있기 때문',
    ['교점에서 두 곡선의 기울기가 같기 때문', '교점에서 $x$ 좌표가 0이 되기 때문', '아무 구간이나 잡아도 답이 같기 때문'],
    '두 곡선이 만나는 곳에서 띠의 높이가 0이 되고, 그 바깥으로 나가면 영역이 열려 버립니다. 그래서 "둘러싸인" 영역의 양 끝은 교점입니다.'],
  ['$x = y^2$ 과 $y = x - 2$ 로 둘러싸인 영역은 가로 띠($dy$)로 적분하는 편이 쉽습니다. 그 이유는?',
    '가로로 자르면 왼쪽 경계가 늘 포물선, 오른쪽 경계가 늘 직선이라 식 하나로 끝나지만, 세로로 자르면 아래 경계가 중간에 바뀌어 구간을 나눠야 하기 때문',
    ['$y$ 에 대한 적분이 항상 더 정확하기 때문', '세로 띠로는 이 넓이를 구할 수 없기 때문', '가로 띠를 쓰면 넓이가 더 작게 나오기 때문'],
    '세로 띠로 보면 $0 \\le x \\le 1$ 에서는 아래 경계가 $y = -\\sqrt x$, $1 \\le x \\le 4$ 에서는 직선 $y = x - 2$ 로 바뀝니다. 가로 띠로 보면 $-1 \\le y \\le 2$ 전체에서 (오른쪽 $y + 2$) − (왼쪽 $y^2$) 하나로 됩니다. 넓이는 어느 쪽으로 구해도 같고, 계산의 편의만 다릅니다.'],
];

const generators = [
  rng => { // y = x² 와 y = cx 사이: c³/6
    const k = randInt(rng, 1, 5);
    return {
      kind: 'numeric', answer: k ** 3 / 6, expected: fracStr(k ** 3, 6), check: near(k ** 3 / 6),
      prompt: `두 곡선 $y = x^2$ 과 $y = ${k === 1 ? '' : k}x$ 로 둘러싸인 영역의 넓이는? <span class="muted">(분수 가능)</span>`,
      hints: [`교점: $x^2 = ${k === 1 ? '' : k}x$ 에서 $x = 0, ${k}$.`, `그 사이에서는 직선이 위: $\\int_0^{${k}} (${k === 1 ? '' : k}x - x^2)\\,dx$`],
      solution: `$\\left[\\frac{${k}}{2}x^2 - \\frac13x^3\\right]_0^{${k}} = \\frac{${k ** 3}}{2} - \\frac{${k ** 3}}{3} = ${fracTex(k ** 3, 6)}$`,
    };
  },
  rng => { // y = s² - x² 와 y = x² - s² 사이: 8s³/3
    const s = randInt(rng, 1, 3), s2 = s * s;
    return {
      kind: 'numeric', answer: 8 * s ** 3 / 3, expected: fracStr(8 * s ** 3, 3), check: near(8 * s ** 3 / 3),
      prompt: `두 곡선 $y = ${s2} - x^2$ 과 $y = x^2 - ${s2}$ 로 둘러싸인 영역의 넓이는? <span class="muted">(분수 가능)</span>`,
      hints: [`교점: $${s2} - x^2 = x^2 - ${s2}$ 에서 $x = \\pm ${s}$.`, `위 − 아래 $= 2(${s2} - x^2)$ 를 $-${s}$ 부터 ${s} 까지 적분합니다(짝함수라 $2\\int_0^{${s}}$ 로 계산해도 됨).`],
      solution: `$\\int_{-${s}}^{${s}} 2(${s2} - x^2)\\,dx = 4\\left[${s2 === 1 ? '' : s2}x - \\frac{x^3}{3}\\right]_0^{${s}} = 4\\left(${s ** 3} - \\frac{${s ** 3}}{3}\\right) = ${fracTex(8 * s ** 3, 3)}$`,
    };
  },
  rng => { // 식 세우기
    const k = randInt(rng, 2, 4);
    const ok = `\\int_0^{${k}} (${k}x - x^2)\\,dx`;
    const opts = shuffle(rng, [ok, `\\int_0^{${k}} (x^2 - ${k}x)\\,dx`, `\\int_0^{${k * k}} (${k}x - x^2)\\,dx`, `\\int_{-${k}}^{${k}} (${k}x - x^2)\\,dx`]);
    const ans = String(opts.indexOf(ok));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: `$y = x^2$ 과 $y = ${k}x$ 로 둘러싸인 영역의 넓이를 나타내는 식은?`,
      mount: el => createGraph(el, { width: 340, height: 260, x: [-1, k + 1], y: [-1, k * k + 2],
        draw: gr => { gr.fillBetween(x => k * x, x => x * x, 0, k); gr.fn(x => x * x, COL.ddf, 2.5); gr.fn(x => k * x, COL.f, 2.5); return ''; } }),
      hints: ['적분 구간은 두 곡선의 교점 사이입니다.', '피적분함수는 (위 곡선) − (아래 곡선) 입니다.'],
      solution: `교점은 $x = 0, ${k}$ 이고 그 사이에서 $${k}x \\ge x^2$ 이므로 $${ok}$.`,
    };
  },
  rng => { // 끝 b 를 끌어 넓이 맞추기: f = 1 + x/2, g = 1 - x/2, 넓이 b²/2
    const b0 = pick(rng, [1, 1.5, 2, 2.5, 3]), T = b0 * b0 / 2;
    const fu = x => 1 + x / 2, fl = x => 1 - x / 2;
    return {
      kind: 'manipulate',
      prompt: `${c(COL.sec, '보라 점 $b$')}를 끌어 $y = 1 + \\frac x2$ 와 $y = 1 - \\frac x2$ 사이, $0 \\le x \\le b$ 부분의 넓이가 $${T}$ 가 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.5, 3.8], y: [-1.2, 3.2],
        points: [{ id: 'b', x: 0.5, on: () => -1, color: COL.sec, draggable: true, min: 0, max: 3.5, snap: 0.25, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x; g.fillBetween(fu, fl, 0, b); g.fn(fu, COL.f, 2.5); g.fn(fl, COL.ddf, 2.5); g.vline(b, COL.sec, 1); return `넓이 = <b>${fmt(b * b / 2, 4)}</b>`; } }),
      check: api => Math.abs(api.get().b ** 2 / 2 - T) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['위 − 아래 $= x$ 입니다.', `$\\int_0^b x\\,dx = \\frac{b^2}{2} = ${T}$`],
      solution: `$\\frac{b^2}{2} = ${T}$ 이므로 $b = ${b0}$.`,
    };
  },
  rng => { // 여러 단계: 포물선 y = x² 와 두 점을 지나는 직선 사이 → (r2 - r1)³/6
    const r1 = randInt(rng, -3, 1), r2 = r1 + randInt(rng, 1, 4), m = r1 + r2, k = -r1 * r2, w = r2 - r1;
    const L = m === 0 ? String(k) : lin(m, k); // 직선의 식 (m = 0 이면 k = r2² > 0)
    const P = v => (v < 0 ? `(${v})` : String(v));
    const anti = [m ? `${m === 2 ? '' : m === -2 ? '-' : fracTex(m, 2)}x^2` : '', k ? `${k < 0 ? '- ' : m ? '+ ' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}x` : ''].filter(Boolean).join(' ');
    return {
      kind: 'numeric', answer: w ** 3 / 6, expected: fracStr(w ** 3, 6), check: near(w ** 3 / 6),
      prompt: `포물선 $y = x^2$ 과 직선 $y = ${L}$ 로 둘러싸인 영역의 넓이는? <span class="muted">(분수 가능)</span>`,
      hints: [
        `1단계: 교점을 구하세요. $x^2 = ${L}$ 을 한쪽으로 모아 인수분해하면 $(x - ${P(r1)})(x - ${P(r2)}) = 0$, 즉 $x = ${r1}, ${r2}$.`,
        `2단계: 그 사이의 한 점(예: $x = ${(r1 + r2) / 2}$)에서 비교하면 직선이 포물선보다 위에 있습니다. 띠 높이는 $(${L}) - x^2$.`,
        `3단계: $\\int_{${r1}}^{${r2}} \\big(${L} - x^2\\big)\\,dx$ 를 계산하세요. 역도함수는 $${anti} - \\frac{x^3}{3}$ 입니다.`,
      ],
      solution: `교점 $x = ${r1}, ${r2}$ 사이에서 직선이 위입니다. $\\int_{${r1}}^{${r2}} \\big(${L} - x^2\\big)\\,dx = ${fracTex(w ** 3, 6)}$. (덤: 포물선 $y = x^2$ 과 직선 사이의 넓이는 늘 $\\frac{(\\text{교점 사이 거리})^3}{6}$ 이고, 여기서는 $\\frac{${w}^3}{6}$ 입니다.)`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['넓이를 얇은 띠의 합으로 보고, 띠 하나의 길이가 무엇인지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u8-02',
  title: '곡선 사이의 넓이',
  skill: 'c1u8.area-between',
  cards: [
    { tag: '생각해 보기', title: 'x축이 없는 넓이',
      html: `<p>직선 $y = x + 2$ 와 포물선 $y = x^2$ 은 두 점에서 만나고, 그 사이에 렌즈 모양의 영역이 생깁니다.</p>
        <p>지금까지 정적분으로 구한 넓이는 언제나 "곡선과 $x$축 사이"였습니다. 이번 영역에는 $x$축이 경계로 등장하지 않습니다. 이 넓이는 어떻게 구할까요? 그리고 영역의 일부가 $x$축 아래로 내려간다면, 그 부분은 음수로 세어야 할까요?</p>` },

    { tag: '왜 필요한가', title: '큰 넓이에서 작은 넓이 빼기',
      html: `<p>가장 먼저 떠오르는 방법은 아는 넓이 두 개를 빼는 것입니다. 구간 $[0, 2]$ 에서 ${c(COL.tan, '직선 아래 넓이')}를 구하고, 거기서 ${c(COL.df, '포물선 아래 넓이')}를 빼면 두 곡선 사이만 남습니다.</p>
        <p>상자를 켜고 꺼 보세요. 두 영역이 겹치는 곳(포물선 아래)은 지워지고, 직선과 포물선 사이만 남는다는 것이 보입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 3], y: [-0.5, 5.5], width: 460, height: 300, state: { under: true, under2: true },
        controls: `<label class="row"><input type="checkbox" data-s="under"> 직선 아래</label>
          <label class="row"><input type="checkbox" data-s="under2"> 포물선 아래</label>`,
        draw: bigSmallDraw }) },

    { tag: '왜 필요한가', title: '빼기로 넓이 구하기',
      html: '<p>앞 카드의 빼기 방법으로 실제 넓이를 구해 봅시다.</p>',
      check: { kind: 'numeric', answer: 10 / 3, expected: '10/3', tol: 1e-4,
        prompt: '$0 \\le x \\le 2$ 에서 직선 $y = x + 2$ 와 포물선 $y = x^2$ 사이의 넓이는? <span class="muted">(분수 가능)</span>',
        hint: '큰 넓이 6에서 작은 넓이 $\\frac83$ 을 빼세요.',
        why: '$6 - \\frac83 = \\frac{10}{3} \\approx 3.333$. 두 적분을 따로 하지 않고 한 번에 $\\int_0^2 \\big((x + 2) - x^2\\big)\\,dx$ 로 써도 같은 값입니다. 적분은 빼기와 순서를 바꿀 수 있기 때문입니다.' } },

    { tag: '숫자로 먼저', title: '세로 띠의 높이',
      html: `<p>빼기 방법을 다르게 보겠습니다. 영역을 아주 얇은 <b>세로 띠</b>로 자르면, 위치 $x$ 에 있는 띠의 높이는 (위 곡선의 높이) − (아래 곡선의 높이)입니다. 렌즈 전체($-1 \\le x \\le 2$)에서 몇 곳을 재 봅시다.</p>
        ${stripTable}
        <p>양 끝 $x = -1$, $x = 2$ 에서는 띠 높이가 0입니다. 두 곡선이 만나는 ${term('교점', 'intersection point')}이기 때문입니다. 가운데로 갈수록 띠가 길어지고, $x = 0.5$ 에서 가장 깁니다(2.25).</p>
        <p>$x = -0.5$ 에서는 아래 곡선의 높이가 0.25, 위 곡선이 1.5 로 둘 다 양수지만, 계산은 언제나 "위 − 아래" 하나로 충분합니다.</p>` },

    { tag: '숫자로 먼저', title: '띠를 쌓으면 넓이',
      html: `<p>띠 하나의 넓이는 (높이) × (폭)입니다. 렌즈를 $n$ 개의 띠로 나누고, 각 띠의 가운데에서 높이를 재서 넓이를 더합니다. 슬라이더로 $n$ 을 키워 보세요.</p>`,
      mount: el => createGraph(el, { x: [-1.5, 2.5], y: [-0.5, 4.8], width: 460, height: 300, state: { n: 6 },
        controls: '<label class="row">띠 개수 n <input type="range" min="1" max="60" step="1" data-s="n"><b data-out="n"></b></label>',
        draw: stripsDraw }) },

    { tag: '숫자로 먼저', title: '띠가 얇아질수록 4.5로',
      html: `<p>앞 카드의 띠 넓이 합을 띠 개수 $n$ 마다 계산했습니다(코드로 계산한 값).</p>
        ${sumTable}
        <p>띠가 얇아질수록 합은 <b>4.5</b> 에 다가갑니다. 이 극한이 렌즈의 넓이입니다. 리만 합의 직사각형이 "곡선과 $x$축 사이"에서 "두 곡선 사이"로 옮겨 왔을 뿐, 생각은 정적분과 똑같습니다.</p>` },

    { tag: '일반화', title: '곡선 사이 넓이의 공식',
      html: `<p>띠 높이를 적분하면 넓이입니다. 구간 $[a, b]$ 에서 늘 $f(x) \\ge g(x)$ 이면</p>
        <p class="big-idea">$$A = \\int_a^b \\big(f(x) - g(x)\\big)\\,dx$$</p>
        <p>입니다. 기호를 그림과 맞춰 읽어 봅시다.</p>`,
      steps: [
        '$f(x)$: <b>위</b> 곡선의 높이. 렌즈 예에서는 직선 $x + 2$ 입니다.',
        '$g(x)$: <b>아래</b> 곡선의 높이. 렌즈 예에서는 포물선 $x^2$ 입니다.',
        `$f(x) - g(x)$: 위치 $x$ 에서 세로 띠의 높이(${c(COL.sec, '세로 막대')}).`,
        '$dx$: 띠의 폭. 띠 하나의 넓이가 $(f - g)\\,dx$ 이고, $\\int$ 은 이것을 $a$ 부터 $b$ 까지 모두 더한다는 뜻입니다.',
        '$a$, $b$: 띠를 쌓기 시작하고 끝내는 곳. "둘러싸인 영역"이라면 두 곡선의 교점입니다. 렌즈 예에서는 $-1$ 과 $2$ 입니다.',
      ] },

    { tag: '직접 해 보기', title: '세로 띠를 움직여 보기',
      html: `<p>${c(COL.sec, '점 a')}와 ${c(COL.tan, '점 b')}로 구간을 바꾸고, ${c(COL.df, '곡선 위의 점')}을 끌어 ${c(COL.sec, '세로 띠')}의 위치를 옮겨 보세요. 띠의 높이는 언제나 (위 곡선) − (아래 곡선) 입니다.</p>
        <p>구간을 교점 $-1$, $2$ 바깥까지 넓혀 보세요. ${c(COL.df, '주황으로 칠한 부분')}이 생기면서 $\\int_a^b (f - g)$ 와 실제 넓이가 달라집니다. 왜 그런지는 몇 장 뒤에서 다룹니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 3.2], y: [-1, 7],
        points: [{ id: 'a', x: -1, on: () => -0.6, color: COL.sec, draggable: true, label: 'a' }, { id: 'b', x: 2, on: () => -0.6, color: COL.tan, draggable: true, label: 'b' },
          { id: 'm', x: 0.5, on: x => x + 2, color: COL.df, draggable: true }],
        draw: betweenDraw }) },

    { tag: '유도', title: 'x축 아래로 내려가도 괜찮은 이유',
      html: `<p>정적분은 $x$축 아래의 넓이를 음수로 셉니다. 그렇다면 영역이 $x$축 아래로 내려가면 공식이 틀어질까요? 슬라이더로 두 곡선을 <b>함께</b> 위아래로 옮겨 보세요.</p>`,
      mount: el => createGraph(el, { x: [-1.8, 2.8], y: [-5, 8], width: 440, height: 320, state: { K: 0 },
        controls: '<label class="row">이동 K <input type="range" min="-4" max="3" step="0.1" data-s="K"><b data-out="K"></b></label>',
        draw: shiftDraw }),
      steps: [
        '<b>1단계.</b> 두 곡선을 같은 양 $K$ 만큼 옮기면 영역은 모양 그대로 평행이동합니다. 넓이는 변하지 않습니다.',
        '<b>2단계.</b> $K$ 를 충분히 크게 잡으면 두 곡선이 모두 $x$축 위에 옵니다. 그러면 "큰 넓이 − 작은 넓이"가 그대로 통합니다. $$A = \\int_a^b (f + K)\\,dx - \\int_a^b (g + K)\\,dx.$$',
        '<b>3단계.</b> 두 적분을 하나로 합치면 $K$ 가 지워집니다. $$\\int_a^b \\big((f + K) - (g + K)\\big)\\,dx = \\int_a^b (f - g)\\,dx.$$',
        '<b>결론.</b> 넓이는 $K$ 와 상관이 없고, 따라서 $x$축이 어디 있는지와도 상관이 없습니다. 그림의 수치에서도 두 적분은 $K$ 에 따라 바뀌지만 차이는 언제나 4.5 입니다. 띠 높이 $f - g$ 는 "두 곡선 사이의 거리"라서, 곡선이 축 아래에 있어도 양수입니다.',
      ] },

    { tag: '일반화', title: '교점 찾기와 위아래 정하기',
      html: `<p>공식을 쓰려면 두 가지를 먼저 알아야 합니다. <b>어디서부터 어디까지</b>(적분 구간)와 <b>어느 쪽이 위</b>(빼는 순서)입니다.</p>
        <p>적분 구간은 교점입니다. 두 식을 같다고 놓고 풉니다. 렌즈 예에서는 $x^2 = x + 2$, 즉 $x^2 - x - 2 = (x - 2)(x + 1) = 0$ 이므로 $x = -1, 2$ 입니다.</p>
        <p>위아래는 교점 사이의 아무 점 하나에서 두 함숫값을 비교하면 됩니다. 연속인 두 곡선은 교점이 아닌 곳에서는 서로를 가로지를 수 없으므로, 교점 사이에서는 한 점의 비교 결과가 구간 전체에 통합니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$x = 0$ 과 $x = 1$, 그 사이에서 $x^2$ 이 위', '$x = 0$ 과 $x = 1$, 그 사이에서 $\\sqrt x$ 가 위', '$x = 0$ 과 $x = 2$, 그 사이에서 $\\sqrt x$ 가 위', '$x = 1$ 과 $x = 2$, 그 사이에서 $x^2$ 이 위'],
        prompt: '$y = \\sqrt x$ 와 $y = x^2$ 으로 둘러싸인 영역의 교점과 위아래로 알맞은 것은?',
        hint: '$\\sqrt x = x^2$ 을 풀고, 교점 사이의 $x = 0.25$ 에서 두 값을 비교해 보세요.',
        why: '$\\sqrt x = x^2$ 의 양변을 제곱하면 $x = x^4$, 즉 $x(x^3 - 1) = 0$ 이므로 $x = 0, 1$. $x = 0.25$ 에서 $\\sqrt{0.25} = 0.5$, $0.25^2 = 0.0625$ 이므로 $\\sqrt x$ 가 위입니다. 넓이는 $\\int_0^1 (\\sqrt x - x^2)\\,dx = \\frac23 - \\frac13 = \\frac13$.' } },

    { tag: '일반화', title: '위아래가 바뀌면 나눠서 더한다',
      html: `<p>$y = x$ 와 $y = x^3$ 은 $x = -1, 0, 1$ 에서 만납니다. $0 \\lt x \\lt 1$ 에서는 ${c(COL.f, '직선')}이 위지만, $-1 \\lt x \\lt 0$ 에서는 ${c(COL.ddf, '삼차곡선')}이 위입니다.</p>
        <p>$\\int_{-1}^{1} (x - x^3)\\,dx$ 를 그대로 계산하면 ${c(COL.df, '왼쪽 조각')}이 음수로 들어가 ${c(COL.tan, '오른쪽 조각')}과 상쇄되고, 결과가 0이 됩니다. 넓이가 0일 리는 없습니다.</p>`,
      mount: el => createGraph(el, { x: [-1.5, 1.6], y: [-1.4, 1.4], width: 420, height: 300, draw: crossDraw }) },

    { tag: '일반화', title: '교점에서 나누고 조각마다 위 − 아래',
      html: `<p>해결책은 교점에서 나누고, 조각마다 (위 − 아래)를 쓰는 것입니다. 한 식으로 쓰면 띠 높이에 절댓값을 붙인 $$A = \\int_a^b |f(x) - g(x)|\\,dx$$ 입니다. 앞 카드의 두 조각을 각각 양수로 세어 더하는 것입니다.</p>`,
      check: { kind: 'numeric', answer: 0.5, expected: '0.5',
        prompt: '$y = x$ 와 $y = x^3$ 으로 둘러싸인 영역 전체의 넓이는?',
        hint: '$\\int_0^1 (x - x^3)\\,dx$ 를 구하고, 왼쪽 조각은 원점 대칭이라 넓이가 같다는 것을 이용하세요.',
        why: '$\\int_0^1 (x - x^3)\\,dx = \\frac12 - \\frac14 = \\frac14$. 왼쪽 조각은 $\\int_{-1}^0 (x^3 - x)\\,dx = \\frac14$ 로 같은 크기입니다. 넓이는 $\\frac14 + \\frac14 = \\frac12$ 이고, 부호를 무시한 $\\int_{-1}^1 (x - x^3)\\,dx = 0$ 과 다릅니다.' } },

    { tag: '일반화', title: '가로 띠로 자르기',
      html: `<p>${term('세로 띠', 'vertical strip')}만 쓸 수 있는 것은 아닙니다. 포물선 $x = y^2$ (옆으로 누운 포물선)과 직선 $y = x - 2$, 즉 $x = y + 2$ 로 둘러싸인 영역을 생각해 봅시다.</p>
        <p>세로로 자르면 아래 경계가 $x = 1$ 에서 포물선에서 직선으로 바뀌어 두 번 적분해야 합니다. ${c(COL.sec, '<b>가로 띠</b>')}로 자르면 왼쪽은 늘 포물선, 오른쪽은 늘 직선입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.8, 4.8], y: [-1.8, 2.8], width: 440, height: 300, state: { y: 0.5 },
        controls: '<label class="row">띠 위치 y <input type="range" min="-1" max="2" step="0.05" data-s="y"><b data-out="y"></b></label>',
        draw: horizDraw }) },

    { tag: '일반화', title: '가로 띠의 적분',
      html: `<p>가로 띠의 길이는 (오른쪽 경계) − (왼쪽 경계)이고, 띠의 폭은 $dy$ 입니다. 띠를 $y$ 방향으로 쌓으면</p>
        <p>$$A = \\int_c^d \\big(\\text{오른쪽} - \\text{왼쪽}\\big)\\,dy = \\int_{-1}^{2} \\big((y + 2) - y^2\\big)\\,dy = \\frac92$$</p>
        <p>세로 띠에서 $x$ 와 $y$ 의 역할만 바꾼 것입니다. 교점은 $y^2 = y + 2$ 에서 $y = -1, 2$ 이고, 계산은 렌즈 예제와 똑같아서 넓이도 같습니다. 실제로 이 영역은 렌즈를 직선 $y = x$ 에 대해 뒤집은 모양입니다.</p>` },

    { tag: '흔한 오해', title: '곡선 사이 넓이에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "아래 곡선이 $x$축 아래로 내려가면 그 부분을 따로 더해야 한다"</b>
          그럴 필요가 없습니다. 띠 높이 $f - g$ 는 두 곡선 사이의 거리라서 축의 위치와 무관합니다. 따로 더하면 오히려 두 번 세게 됩니다.</div>
        <div class="note warn"><b>오해 2. "$\\int_a^b (f - g)\\,dx$ 는 언제나 넓이다"</b>
          구간 안에서 위아래가 바뀌지 않을 때만 그렇습니다. $y = x$ 와 $y = x^3$ 처럼 바뀌면 상쇄가 일어나 0까지 나올 수 있습니다. 먼저 교점을 모두 찾고 구간을 나눕니다.</div>
        <div class="note warn"><b>오해 3. "어느 쪽을 빼든 부호만 다르니 상관없다"</b>
          (아래 − 위)로 쓰면 음수가 나옵니다. 절댓값을 취해 고칠 수도 있지만, 구간마다 위아래가 다를 때는 이 방법으로 고칠 수 없습니다. 조각마다 위 − 아래를 지키는 습관이 안전합니다.</div>` },

    { tag: '풀이 예제', title: '렌즈의 넓이',
      html: '<p>문제: $y = x + 2$ 와 $y = x^2$ 으로 둘러싸인 넓이를 구하라. 먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>',
      steps: [
        '교점: $x^2 = x + 2 \\Rightarrow x^2 - x - 2 = 0 \\Rightarrow (x - 2)(x + 1) = 0 \\Rightarrow x = -1, 2$.',
        '위아래: 그 사이의 $x = 0$ 에서 직선은 2, 포물선은 0이므로 직선이 위입니다.',
        '식: $A = \\int_{-1}^{2} (x + 2 - x^2)\\,dx$. 역도함수는 $G(x) = \\tfrac{x^2}{2} + 2x - \\tfrac{x^3}{3}$.',
        '계산: $G(2) = 2 + 4 - \\tfrac83 = \\tfrac{10}{3}$, $G(-1) = \\tfrac12 - 2 + \\tfrac13 = -\\tfrac76$. 따라서 $A = \\tfrac{10}{3} - \\left(-\\tfrac76\\right) = \\tfrac{20}{6} + \\tfrac{7}{6} = \\tfrac{27}{6} = \\tfrac92$.',
        '점검: 띠 넓이의 합 표에서 $n = 300$ 일 때 4.5 였습니다. "큰 넓이 − 작은 넓이"로 계산해도 $\\int_{-1}^{2} (x + 2)\\,dx - \\int_{-1}^{2} x^2\\,dx = \\tfrac{15}{2} - 3 = \\tfrac92$ 로 같습니다.',
      ] },

    { tag: '풀이 예제', title: 'sin과 cos 사이',
      html: '<p>문제: $0 \\le x \\le \\frac{\\pi}{2}$ 에서 $y = \\sin x$ 와 $y = \\cos x$ 사이의 넓이를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.2, 1.8], y: [-0.15, 1.2], width: 440, height: 260, draw: sinCosDraw }),
      steps: [
        '교점: $\\sin x = \\cos x$ 는 $\\tan x = 1$, 이 구간에서는 $x = \\frac{\\pi}{4}$ 하나입니다.',
        `위아래: $x = 0$ 에서 $\\cos 0 = 1 \\gt \\sin 0 = 0$ 이므로 ${c(COL.tan, '왼쪽 조각')}에서는 cos 가 위, $x = \\frac{\\pi}{2}$ 근처에서는 sin 이 위입니다(${c(COL.df, '오른쪽 조각')}).`,
        '왼쪽 조각: $\\int_0^{\\pi/4} (\\cos x - \\sin x)\\,dx = [\\sin x + \\cos x]_0^{\\pi/4} = \\left(\\tfrac{\\sqrt2}{2} + \\tfrac{\\sqrt2}{2}\\right) - 1 = \\sqrt2 - 1$.',
        '오른쪽 조각: $\\int_{\\pi/4}^{\\pi/2} (\\sin x - \\cos x)\\,dx = [-\\cos x - \\sin x]_{\\pi/4}^{\\pi/2} = -1 - (-\\sqrt2) = \\sqrt2 - 1$.',
        '합: $A = 2\\sqrt2 - 2 \\approx 0.828$. 나누지 않고 $\\int_0^{\\pi/2} (\\cos x - \\sin x)\\,dx$ 를 계산하면 두 조각이 상쇄되어 0이 나옵니다.',
      ],
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['두 조각이 직선 $x = \\frac{\\pi}{4}$ 에 대해 대칭이라', '$\\sin$ 과 $\\cos$ 의 최댓값이 같아서', '구간의 길이가 $\\frac\\pi2$ 라서', '우연히 같은 값이 나왔다'],
        prompt: '두 조각의 넓이가 똑같이 $\\sqrt2 - 1$ 이 된 이유로 가장 알맞은 것은?',
        hint: '$\\cos x = \\sin\\left(\\frac{\\pi}{2} - x\\right)$ 입니다. 그림을 $x = \\frac\\pi4$ 를 축으로 접어 보세요.',
        why: '$x$ 를 $\\frac{\\pi}{2} - x$ 로 바꾸면 sin 과 cos 가 서로 바뀝니다. 즉 그림을 $x = \\frac{\\pi}{4}$ 에서 접으면 두 곡선이 자리를 맞바꾸고, 왼쪽 조각이 오른쪽 조각에 정확히 겹칩니다. 그래서 넓이가 같습니다.' } },

    { tag: 'AI 연결', title: '두 분포 사이의 넓이',
      html: `<p>생성 모델이 만든 분포가 실제 데이터 분포와 얼마나 다른지를 재는 가장 직관적인 방법은, 두 확률 곡선 $p(x)$, $q(x)$ 를 겹쳐 그리고 <b>그 사이의 넓이</b>를 보는 것입니다. 이 넓이의 절반 $\\frac12\\int |p(x) - q(x)|\\,dx$ 를 ${term('총변동 거리', 'total variation distance')}라고 합니다. 두 분포가 같으면 0, 전혀 겹치지 않으면 1입니다. 위아래가 여러 번 바뀌므로 절댓값이 꼭 필요하다는 점이 이번 레슨의 $|f - g|$ 와 같습니다. 확률 곡선(확률밀도함수)이 무엇인지는 이 단원의 마지막 레슨에서 다룹니다.</p>
        <p>분류기의 성능을 요약하는 ROC 곡선 아래 넓이(AUC)도 정적분이고, 두 모델의 ROC 곡선 사이 넓이는 "어느 모델이 얼마나 나은가"를 한 숫자로 줄여 줍니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '왜 위 − 아래인가',
      html: `<p>$[a, b]$ 에서 $f \\ge g$ 라 하자. 상수 $K$ 를 충분히 크게 잡아 $g + K \\ge 0$ 이 되게 두 곡선을 위로 올려도 영역의 넓이는 변하지 않는다(평행이동). 이제 두 곡선 모두 $x$축 위에 있으므로</p>
        $$A = \\int_a^b (f + K)\\,dx - \\int_a^b (g + K)\\,dx = \\int_a^b (f - g)\\,dx$$
        <p>$K$ 가 상쇄되어 $x$축의 위치와 무관한 공식이 됩니다. ∎ 위아래가 바뀌는 경우에는 구간별로 적용하면 $\\int_a^b |f - g|\\,dx$ 가 됩니다.</p>` },
  ],
  practice: { count: 7, generators },
};
