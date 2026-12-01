// C1-U8 적분의 응용 · 레슨 4: 확률밀도함수와 기댓값
// 카드형(2026-12-01). 범위: 넓이 = 확률, 정규화, 기댓값 = 받침점, E[g(X)]와 분산 맛보기.
// 이 단원은 부분적분(c2)보다 앞이라, 본문 계산은 다항식·지수함수의 기본 적분만 쓴다. 지수분포의 평균은 rigor에서 유도한다.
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
const r6 = x => +x.toFixed(6);

// 탐험용 밀도들 (지원 구간 밖은 0)
const DENS = {
  unif: { name: '균등 U[0, 4]', tex: 'p(x) = \\tfrac14\\ (0 \\le x \\le 4)', p: x => (x >= 0 && x <= 4 ? 0.25 : 0), E: 2, lo: 0, hi: 4 },
  tri: { name: '삼각형', tex: 'p(x) = \\tfrac{x}{8}\\ (0 \\le x \\le 4)', p: x => (x >= 0 && x <= 4 ? x / 8 : 0), E: 8 / 3, lo: 0, hi: 4 },
  expo: { name: '지수 (λ = 0.8)', tex: 'p(x) = 0.8e^{-0.8x}\\ (x \\ge 0)', p: x => (x >= 0 ? 0.8 * Math.exp(-0.8 * x) : 0), E: 1.25, lo: 0, hi: 30 },
  norm: { name: '정규 N(2.5, 0.8²)', tex: 'p(x) = \\tfrac{1}{0.8\\sqrt{2\\pi}}e^{-(x - 2.5)^2/(2\\cdot0.8^2)}', p: x => Math.exp(-((x - 2.5) ** 2) / (2 * 0.64)) / (0.8 * Math.sqrt(2 * Math.PI)), E: 2.5, lo: -6, hi: 11 },
};
const integ = (p, a, b, n = 800) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += p(a + (i + 0.5) * h) * h; return s; };

function pdfDraw(g, s) {
  const D = DENS[s.which];
  let a = s.points.a.x, b = s.points.b.x;
  if (a > b) [a, b] = [b, a];
  g.fillUnder(D.p, a, b);
  g.fn(D.p, COL.f, 2.5);
  // 기댓값 = 받침점: 그래프 모양의 판이 균형을 이루는 곳
  g.poly([[D.E, 0], [D.E - 0.15, -0.1], [D.E + 0.15, -0.1]], COL.sec);
  g.vline(D.E, COL.sec, 1);
  const total = integ(D.p, D.lo, D.hi, 2000); // 지원 구간 위에서만 적분(불연속점에서 오차 방지)
  return `$${D.tex}$<br>
    ${c(COL.tan, `$P(${fmt(a, 2)} \\le X \\le ${fmt(b, 2)}) = \\int_a^b p\\,dx = $ <b>${fmt(integ(D.p, a, b), 4)}</b>`)}<br>
    전체 넓이 $= ${fmt(total, 3)}$<br>
    ${c(COL.sec, `$\\mathbb E[X] = \\int x\\,p(x)\\,dx = ${fmt(D.E, 3)}$ (▲ 받침점)`)}`;
}

// ---------- 숫자로 먼저: 버스 U[0, 10] ----------
const WS = [1, 0.1, 0.01, 0.001];
const busTable = `<table class="numtab">
  <tr><th>구간 $[3, 3 + w]$ 의 폭 $w$</th>${WS.map(w => `<td>${w}</td>`).join('')}</tr>
  <tr><th>확률 $P(3 \\le X \\le 3 + w)$</th>${WS.map(w => `<td>${r6(w / 10)}</td>`).join('')}</tr>
  <tr><th>확률 ÷ 폭</th>${WS.map(w => `<td>${r6((w / 10) / w)}</td>`).join('')}</tr></table>`;
function busDraw(g, s) {
  let a = s.points.a.x, b = s.points.b.x;
  if (a > b) [a, b] = [b, a];
  const p = x => (x >= 0 && x <= 10 ? 0.1 : 0);
  g.rect(a, 0, b - a, 0.1, PAL.blueSoft);
  g.fn(p, COL.f, 2.5, null, 0, 10);
  return `${c(COL.tan, `$P(${fmt(a, 2)} \\le X \\le ${fmt(b, 2)}) = ${fmt(b - a, 2)} \\times 0.1 = ${fmt((b - a) / 10, 3)}$`)}<br>
    <span class="muted">두 점을 끌어 보세요. 두 점을 겹치면 넓이(확률)는 0입니다.</span>`;
}

// ---------- 히스토그램 → 밀도: p(x) = x/8 on [0, 4] ----------
const triCdf = x => Math.min(16, Math.max(0, x) ** 2) / 16;
function histDraw(g, s) {
  const n = Math.round(s.n), w = 4 / n;
  let maxP = 0;
  for (let i = 0; i < n; i++) {
    const P = triCdf((i + 1) * w) - triCdf(i * w);
    maxP = Math.max(maxP, P);
    g.rect(i * w, 0, w, P / w, PAL.orangeSoft, COL.df);
  }
  if (s.curve) g.fn(x => x / 8, COL.f, 2.5, null, 0, 4);
  return `칸 ${n}개, 폭 $${r6(w)}$<br>${c(COL.df, '막대 높이 = 그 칸의 확률 ÷ 칸 폭')}<br>
    가장 큰 칸의 확률: <b>${fmt(maxP, 4)}</b> <span class="muted">(칸이 좁아질수록 0으로)</span>`;
}

// ---------- 받침점: ∫(x − c) p(x) dx = E − c ----------
function balanceDraw(g, s) {
  const D = DENS[s.which], cc = s.points.c.x, tq = D.E - cc; // 돌림힘: 양수면 오른쪽으로 기운다
  // 판 전체를 기울여 그린다(작은 각도라 기울기만큼 세로로 밀어 근사): 높이 = p(x) + 기울기·(x − c)
  const ang = Math.max(-0.03, Math.min(0.03, -0.03 * tq)), hi = Math.min(D.hi, g.X[1]), base = x => -0.03 + ang * (x - cc);
  g.fillBetween(x => D.p(x) + base(x), base, D.lo, hi, PAL.blueSoft);
  g.fn(x => D.p(x) + base(x), COL.f, 2.5, null, D.lo, hi);
  g.segment(D.lo, base(D.lo), hi, base(hi), COL.f, 2);
  for (const e of [D.lo, hi]) g.segment(e, base(e), e, D.p(e === hi ? e - 1e-9 : e) + base(e), COL.f, 2.5); // 판의 양 끝 모서리
  g.poly([[cc, -0.03], [cc - 0.15, -0.12], [cc + 0.15, -0.12]], COL.sec);
  const st = Math.abs(tq) < 0.03 ? '<b>균형</b>' : tq > 0 ? '오른쪽이 무거워 오른쪽으로 기웁니다' : '왼쪽이 무거워 왼쪽으로 기웁니다';
  return `${D.name}<br>${c(COL.sec, `받침점 $c = ${fmt(cc, 2)}$`)}<br>
    $\\int (x - c)\\,p(x)\\,dx = ${fmt(tq, 3)}$: ${st}<br><span class="muted">받침점을 끌어 판이 수평이 되는 곳을 찾아보세요.</span>`;
}

// ---------- 지수분포 꼬리: p(x) = e^{-x} ----------
function tailDraw(g, s) {
  const p = x => (x >= 0 ? Math.exp(-x) : 0), t = s.t;
  g.fillUnder(p, t, g.X[1], PAL.orangeSoft);
  g.fn(p, COL.f, 2.5);
  g.vline(t, COL.df, 1.5);
  return `${c(COL.df, `$P(X > ${fmt(t, 2)}) = e^{-${fmt(t, 2)}} = ${fmt(Math.exp(-t), 4)}$`)}<br>
    <span class="muted">수치 적분으로 확인: ${fmt(integ(p, t, 40, 4000), 4)}</span>`;
}

// 풀이 예제 1 그림: p(x) = (3/4) x(2 − x)
const qd = x => (x >= 0 && x <= 2 ? 0.75 * x * (2 - x) : 0);
function qdDraw(g) {
  g.fillUnder(qd, 0, 1, PAL.blueSoft);
  g.fn(qd, COL.f, 2.5, null, -0.3, 2.3);
  g.poly([[1, 0], [0.92, -0.08], [1.08, -0.08]], COL.sec);
  return `${c(COL.tan, '$P(X \\le 1)$')} 와 ${c(COL.sec, '받침점 ▲')}`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['연속 확률변수에서 $P(X = 3) = 0$ 인 이유는?',
    '한 점 위의 넓이는 폭이 0이라 0이기 때문',
    ['3이 나올 수 없는 값이기 때문', '밀도 $p(3)$ 이 0이기 때문', '확률은 항상 구간에만 붙이기로 약속했기 때문'],
    '확률은 밀도 아래의 넓이이고, $\\int_3^3 p(x)\\,dx = 0$ 입니다. 그렇다고 3이 불가능한 것은 아닙니다. 밀도 $p(3)$ 은 0이 아닐 수 있습니다.'],
  ['확률밀도함수의 값 $p(x)$ 가 1보다 클 수 있는 이유는?',
    '$p(x)$ 는 확률이 아니라 단위 길이당 확률이고, 넓이만 1이면 되기 때문',
    ['계산 오차 때문에 생기는 현상이기 때문', '확률은 원래 1보다 클 수 있기 때문', '정규화하기 전의 값이기 때문'],
    '예를 들어 $[0, 0.5]$ 위의 균등분포는 높이가 2입니다. 폭이 0.5라서 넓이는 $2 \\times 0.5 = 1$ 입니다. 1을 넘으면 안 되는 것은 넓이(확률)입니다.'],
  ['$\\mathbb E[X] = \\int x\\,p(x)\\,dx$ 에서 $x$ 에 $p(x)$ 를 곱하는 이유는?',
    '각 값 $x$ 를 그 근처에 있을 확률 $p(x)\\,dx$ 만큼 가중해서 평균하기 때문',
    ['$p(x)$ 의 넓이를 1로 맞추기 위해', '$x$ 가 음수가 되지 않게 하려고', '미분과 적분을 상쇄시키기 위해'],
    '이산 평균 $\\sum x_i P(X = x_i)$ 에서 확률 $P(X = x_i)$ 자리에 작은 구간의 확률 $p(x)\\,dx$ 가 들어간 것입니다. 많이 나오는 값일수록 평균에 크게 기여합니다.'],
  ['확률밀도함수의 전체 넓이가 정확히 1이어야 하는 이유는?',
    'X 는 반드시 어떤 값이든 하나는 가지므로, 모든 가능성을 합친 확률이 1이기 때문',
    ['넓이가 1이어야 그래프가 예쁘게 그려지기 때문', '기댓값이 1이 되도록 하기 위해', '$p(x) \\le 1$ 이 되게 하기 위해'],
    '$P(-\\infty \\lt X \\lt \\infty)$ 는 "무슨 일이든 일어난다"의 확률이므로 1입니다. 그래서 $\\int_{-\\infty}^{\\infty} p(x)\\,dx = 1$ 이고, 이 조건으로 정규화 상수를 정합니다.'],
];

const generators = [
  rng => { // 균등분포 확률
    const L = pick(rng, [4, 5, 6, 8, 10]), a = randInt(rng, 0, L - 1), b = randInt(rng, a + 1, L);
    return {
      kind: 'numeric', answer: (b - a) / L, expected: fracStr(b - a, L), check: near((b - a) / L),
      prompt: `$X$ 가 $[0, ${L}]$ 위의 균등분포를 따를 때 $P(${a} \\le X \\le ${b})$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [`밀도는 구간 위에서 일정한 높이 $\\frac{1}{${L}}$ 입니다(전체 넓이가 1).`, '확률 = 직사각형 넓이 = 폭 × 높이'],
      solution: `$\\int_{${a}}^{${b}} \\frac{1}{${L}}\\,dx = \\frac{${b - a}}{${L}}${gcd(b - a, L) > 1 ? ` = ${fracTex(b - a, L)}` : ''}$`,
    };
  },
  rng => { // 정규화 상수
    const n = randInt(rng, 1, 2), b = randInt(rng, 1, 3), N = n + 1, D = b ** (n + 1);
    return {
      kind: 'numeric', answer: N / D, expected: fracStr(N, D), check: near(N / D),
      prompt: `$p(x) = c\\,x${n > 1 ? `^${n}` : ''}$ ($0 \\le x \\le ${b}$, 그 밖에서는 0) 이 확률밀도함수가 되도록 하는 상수 $c$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['확률밀도함수는 전체 넓이가 1이어야 합니다: $\\int p(x)\\,dx = 1$.', `$\\int_0^{${b}} x${n > 1 ? `^${n}` : ''}\\,dx = \\frac{${b}^{${n + 1}}}{${n + 1}}$`],
      solution: `$c\\cdot\\frac{${D}}{${N}} = 1$ 이므로 $c = ${fracTex(N, D)}$.`,
    };
  },
  rng => { // 기댓값
    if (rng() < 0.5) { // 균등 [a, b]
      const a = randInt(rng, -3, 3), b = a + randInt(rng, 1, 5);
      return {
        kind: 'numeric', answer: (a + b) / 2, expected: fracStr(a + b, 2), check: near((a + b) / 2),
        prompt: `$X$ 가 $[${a}, ${b}]$ 위의 균등분포를 따를 때 $\\mathbb E[X]$ 는?`,
        hints: ['$\\mathbb E[X] = \\int x\\,p(x)\\,dx$, 그리고 $p = \\frac{1}{b - a}$.', '균일한 막대의 무게중심은 가운데입니다.'],
        solution: `$\\frac{1}{${b - a}}\\int_{${a}}^{${b}} x\\,dx = \\frac{${b * b - a * a}}{2\\cdot ${b - a}} = ${fracTex(a + b, 2)}$ (구간의 중점)`,
      };
    }
    const b = randInt(rng, 1, 6); // p(x) = 2x/b² on [0, b] → E = 2b/3
    return {
      kind: 'numeric', answer: 2 * b / 3, expected: fracStr(2 * b, 3), check: near(2 * b / 3),
      prompt: `$X$ 의 밀도가 $p(x) = \\dfrac{2x}{${b * b}}$ ($0 \\le x \\le ${b}$) 일 때 $\\mathbb E[X]$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['$\\mathbb E[X] = \\int_0^{' + b + '} x\\cdot p(x)\\,dx$', `$\\int_0^{${b}} \\frac{2x^2}{${b * b}}\\,dx = \\frac{2\\cdot ${b}^3}{3\\cdot ${b * b}}$`],
      solution: `$\\mathbb E[X] = \\frac{2}{${b * b}}\\cdot\\frac{${b ** 3}}{3} = ${fracTex(2 * b, 3)}$. 오른쪽이 무거운 삼각형이라 중점 $${fracTex(b, 2)}$ 보다 오른쪽입니다.`,
    };
  },
  rng => { // 지수분포 꼬리 확률
    const lam = pick(rng, [0.5, 1, 2]), t = randInt(rng, 1, 3), ans = Math.exp(-lam * t), L1 = lam === 1 ? '' : lam; // λ = 1 이면 계수 1 생략
    return {
      kind: 'numeric', answer: ans, tol: 0.0006, expected: ans.toFixed(3),
      prompt: `$X$ 의 밀도가 $p(x) = ${L1}e^{-${L1}x}$ ($x \\ge 0$) 일 때 $P(X > ${t})$ 는? <span class="muted">(소수 셋째 자리까지)</span>`,
      hints: [`$P(X > ${t}) = \\int_{${t}}^{\\infty} ${L1}e^{-${L1}x}\\,dx$`, `역도함수는 $-e^{-${L1}x}$ 이고, $x \\to \\infty$ 이면 0으로 갑니다.`],
      solution: `$\\left[-e^{-${L1}x}\\right]_{${t}}^{\\infty} = e^{-${lam * t}} \\approx ${ans.toFixed(4)}$`,
    };
  },
  rng => { // 대칭 밀도의 기댓값
    const m = randInt(rng, 3, 5), vals = shuffle(rng, [m - 1, m, m + 1, 2 * m]), ans = String(vals.indexOf(m));
    return {
      kind: 'choice', choices: vals.map(v => `$${v}$`), answer: ans, expected: ans,
      prompt: `확률밀도함수 $p(x)$ 의 그래프가 직선 $x = ${m}$ 에 대해 좌우 대칭이다(기댓값이 존재). $\\mathbb E[X]$ 는?`,
      mount: el => createGraph(el, { width: 360, height: 220, x: [m - 4, m + 4], y: [-0.05, 0.55],
        draw: g => { const p = x => Math.exp(-((x - m) ** 2) / 2) / Math.sqrt(2 * Math.PI); g.fillUnder(p, m - 4, m + 4); g.fn(p, COL.f, 2.5); return ''; } }),
      hints: ['기댓값은 밀도 그래프 모양의 판을 올려놓았을 때 균형이 맞는 받침점입니다.'],
      solution: `대칭축 양쪽의 $(x - ${m})p(x)$ 가 서로 상쇄되므로 $\\mathbb E[X - ${m}] = 0$, 즉 $\\mathbb E[X] = ${m}$.`,
    };
  },
  rng => { // 끝 b 를 끌어 누적확률 맞추기: p = x/8 on [0, 4], P(X ≤ b) = b²/16
    const b0 = randInt(rng, 1, 3), T = b0 * b0;
    const p = x => (x >= 0 && x <= 4 ? x / 8 : 0);
    return {
      kind: 'manipulate',
      prompt: `밀도 $p(x) = \\frac{x}{8}$ ($0 \\le x \\le 4$) 에 대해, 점 $b$ 를 끌어 $P(X \\le b) = ${fracTex(T, 16)}$ 이 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 240, x: [-0.5, 4.8], y: [-0.08, 0.6],
        points: [{ id: 'b', x: 0.5, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 4, snap: 0.5, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x; g.fillUnder(p, 0, b); g.fn(p, COL.f, 2.5, null, -0.5, 4); g.segment(4, 0.5, 4, 0, COL.f, 1.5, [4, 3]); return `$P(X \\le ${fmt(b, 2)}) = ${fmt(b * b / 16, 4)}$`; } }),
      check: api => Math.abs(api.get().b ** 2 / 16 - T / 16) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['$P(X \\le b) = \\int_0^b \\frac{x}{8}\\,dx = \\frac{b^2}{16}$ (삼각형 넓이)', `$\\frac{b^2}{16} = ${fracTex(T, 16)}$`],
      solution: `$b^2 = ${T}$ 이므로 $b = ${b0}$.`,
    };
  },
  rng => { // 여러 단계: p(x) = c(L − x) on [0, L] → c = 2/L², P(X ≤ b) = (2Lb − b²)/L²
    const L = pick(rng, [2, 3, 4, 6]), b = randInt(rng, 1, L - 1), N = 2 * L * b - b * b, D = L * L;
    return {
      kind: 'numeric', answer: N / D, expected: fracStr(N, D), check: near(N / D),
      prompt: `$X$ 의 밀도가 $p(x) = c\\,(${L} - x)$ ($0 \\le x \\le ${L}$, 그 밖에서는 0) 이다. $P(X \\le ${b})$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [
        `1단계: 전체 넓이가 1이 되도록 $c$ 를 구하세요. $\\int_0^{${L}} (${L} - x)\\,dx = \\frac{${L}^2}{2} = ${D / 2}$ 이므로 $c = ${fracTex(2, D)}$.`,
        `2단계: $\\int_0^{${b}} (${L} - x)\\,dx = ${L}\\cdot${b} - \\frac{${b}^2}{2} = ${fracTex(N, 2)}$.`,
        '3단계: 두 결과를 곱하세요.',
      ],
      solution: `$c = ${fracTex(2, D)}$, $P(X \\le ${b}) = ${fracTex(2, D)}\\cdot ${fracTex(N, 2)} = ${fracTex(N, D)}$. 왼쪽이 무거운 삼각형이라 구간 길이 비율 $${fracTex(b, L)}$ 보다 큽니다.`,
    };
  },
  rng => { // "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['연속 분포에서 확률은 "넓이", 밀도는 "단위 길이당 확률"이라는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u8-04',
  title: '확률밀도함수와 기댓값',
  skill: 'c1u8.pdf-expectation',
  cards: [
    { tag: '생각해 보기', title: '정확히 3분에 올 확률',
      html: `<p>버스가 지금부터 0분과 10분 사이 아무 때나, 어느 순간이든 똑같이 올 법하게 온다고 합시다. 3분과 5분 사이에 올 확률은 얼마일까요? 10분 중 2분이니 $\\frac{2}{10} = 0.2$ 라고 답하기는 어렵지 않습니다.</p>
        <p>그렇다면 <b>정확히 3.000…분</b>에 올 확률은 얼마일까요? 0과 10 사이에는 실수가 무한히 많으니, 어느 한 순간의 확률은 0일 수밖에 없어 보입니다. 그런데 0을 아무리 많이 더해도 0인데, 어떻게 구간의 확률은 0.2가 될까요? 이번 레슨은 이 수수께끼를 적분으로 풉니다.</p>` },

    { tag: '왜 필요한가', title: '확률을 넓이로',
      html: `<p>주사위처럼 값이 띄엄띄엄 있으면 각 값에 확률을 하나씩 붙이면 됩니다. 하지만 시간, 키, 무게처럼 연속적인 값은 한 점마다 확률을 붙일 수 없습니다. 그래서 발상을 바꿉니다. 확률을 점에 붙이지 않고 <b>구간에 붙이고</b>, 그 확률을 어떤 곡선 아래의 <b>넓이</b>로 나타냅니다.</p>
        <p>버스 예에서 곡선은 0부터 10까지 높이 0.1인 수평선입니다. 두 점을 끌어 구간을 바꿔 보세요. ${c(COL.tan, '색칠한 직사각형의 넓이')}가 그 구간에 버스가 올 확률입니다. 폭이 0이면 넓이도 0, 이것이 "한 점의 확률은 0"의 뜻입니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 11], y: [-0.03, 0.16], width: 480, height: 260,
        points: [{ id: 'a', x: 3, on: () => 0, color: COL.sec, label: 'a', draggable: true, min: 0, max: 10 },
          { id: 'b', x: 5, on: () => 0, color: COL.tan, label: 'b', draggable: true, min: 0, max: 10 }],
        draw: busDraw }) },

    { tag: '숫자로 먼저', title: '구간을 좁혀 보면',
      html: `<p>버스 예에서 구간 $[3, 3 + w]$ 의 폭 $w$ 를 줄여 가며 확률을 계산했습니다.</p>
        ${busTable}
        <p>확률 자체는 폭과 함께 0으로 줄어듭니다. 하지만 <b>확률을 폭으로 나눈 값</b>은 0.1로 일정합니다. 이 "단위 길이당 확률"이 곡선의 높이이고, 이것을 밀도라고 부릅니다. 밀도와 확률의 관계는 "속도와 거리", "선밀도와 질량"의 관계와 같습니다.</p>`,
      check: { kind: 'numeric', answer: 0.05, expected: '0.05',
        prompt: '같은 버스에서 3분과 3분 30초 사이에 올 확률 $P(3 \\le X \\le 3.5)$ 는?',
        hint: '폭 0.5 × 높이 0.1.',
        why: '$0.5 \\times 0.1 = 0.05$. 확률은 "폭 × 단위 길이당 확률"이고, 그림으로는 직사각형의 넓이입니다.' } },

    { tag: '숫자로 먼저', title: '히스토그램을 잘게 쪼개면',
      html: `<p>이번에는 값 $X$ 가 0과 4 사이에 있고 큰 값일수록 잘 나오는 경우입니다. 칸마다 확률을 구해 ${c(COL.df, '막대 높이를 "확률 ÷ 칸 폭"')}으로 그리면, 막대의 <b>넓이</b>가 그 칸의 확률이 됩니다.</p>
        <p>칸을 잘게 쪼개 보세요. 칸 하나의 확률은 0으로 줄어들지만, 막대 꼭대기는 사라지지 않고 하나의 곡선 $p(x) = \\frac{x}{8}$ 로 모입니다. 그 곡선이 이 분포의 밀도입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.5], y: [-0.05, 0.6], width: 480, height: 280, state: { n: 4, curve: false },
        controls: `<label class="row">칸 수 <input type="range" min="1" max="40" step="1" data-s="n"><b data-out="n"></b></label>
          <label class="row"><input type="checkbox" data-s="curve"> 곡선 $p(x) = x/8$ 보기</label>`,
        draw: histDraw }) },

    { tag: '직접 해 보기', title: '넓이가 곧 확률',
      html: `<p>분포를 고르고 ${c(COL.sec, '점 a')}와 ${c(COL.tan, '점 b')}를 끌면 ${c(COL.tan, '색칠한 넓이')}가 $P(a \\le X \\le b)$ 로 계산됩니다. 어떤 분포든 "전체 넓이"는 1입니다.</p>
`,
      mount: el => createGraph(el, { x: [-0.5, 6.5], y: [-0.15, 0.9], state: { which: 'tri' },
        points: [{ id: 'a', x: 1, on: () => 0, color: COL.sec, draggable: true, label: 'a' }, { id: 'b', x: 3, on: () => 0, color: COL.tan, draggable: true, label: 'b' }],
        controls: `<label class="row">분포 <select data-s="which">${Object.entries(DENS).map(([k, D]) => `<option value="${k}">${D.name}</option>`).join('')}</select></label>`,
        draw: pdfDraw }) },

    { tag: '직접 해 보기', title: '▲는 기댓값',
      html: `<p>앞 카드 그림의 ${c(COL.sec, '▲')}는 뒤에서 다룰 기댓값입니다. 지금은 위치만 눈여겨보세요.</p>
        <p>지수분포를 고르면 ▲가 곡선의 꼭대기($x = 0$)가 아니라 그보다 오른쪽에 있습니다. 이유는 몇 장 뒤에 나옵니다.</p>` },

    { tag: '일반화', title: '확률밀도함수의 식 읽기',
      html: `<p>연속적인 값을 갖는 ${term('확률변수', 'random variable')} $X$ 에 대해, 다음을 만족하는 함수 $p(x)$ 를 ${term('확률밀도함수', 'probability density function')}(줄여서 밀도)라고 합니다.</p>
        <p class="big-idea">$$P(a \\le X \\le b) = \\int_a^b p(x)\\,dx$$</p>
        <p>"다음 단계"를 눌러 식과 조건을 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$p(x)$: 점 $x$ 근처의 "단위 길이당 확률". 히스토그램 막대 꼭대기가 모여 만든 곡선입니다.',
        '$p(x)\\,dx$: 폭 $dx$ 인 아주 좁은 구간 $[x, x + dx]$ 에 $X$ 가 들어갈 확률. 높이 × 폭인 가는 막대의 넓이입니다.',
        '$\\int_a^b$: 그 가는 막대들을 $a$ 부터 $b$ 까지 모두 더한 것. 그래서 구간의 확률은 곡선 아래 넓이입니다.',
        '조건 1. $p(x) \\ge 0$: 넓이(확률)가 음수가 될 수 없으므로.',
        '조건 2. $\\int_{-\\infty}^{\\infty} p(x)\\,dx = 1$: $X$ 는 반드시 어떤 값이든 갖기 때문에, 모든 가능성의 확률을 더하면 1입니다.',
        '결과. 한 점의 확률은 $\\int_a^a p(x)\\,dx = 0$ 입니다. 그래서 연속 분포에서는 $P(a \\le X \\le b)$ 와 $P(a \\lt X \\lt b)$ 가 같습니다. 첫 카드의 수수께끼는 "0을 무한히 더하는 것"이 아니라 "넓이를 재는 것"으로 풀립니다.',
      ] },

    { tag: '일반화', title: '밀도는 확률이 아니다',
      html: `<p>$p(x)$ 는 "단위 길이당" 확률이므로 그 자체로는 확률이 아닙니다. 그래서 1보다 클 수도 있습니다. 단위 길이(1)보다 좁은 범위에 확률이 몰려 있으면 높이가 1을 넘어야 넓이 1을 채울 수 있기 때문입니다.</p>
        <p>밀도를 물질의 밀도(g/cm³)에 비유하면 이해가 쉽습니다. 금의 밀도는 19.3 g/cm³ 이지만 그렇다고 금 조각 하나가 19.3 g 인 것은 아닙니다. 부피를 곱해야 질량이 나오듯, 폭을 곱해야(적분해야) 확률이 나옵니다.</p>`,
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['그렇다. 넓이가 $2 \\times 0.5 = 1$ 이므로', '아니다. 함숫값 2가 1보다 크므로', '아니다. 넓이가 2이므로', '판단할 수 없다'],
        prompt: '$p(x) = 2$ ($0 \\le x \\le 0.5$, 그 밖에서는 0) 는 확률밀도함수일까요?',
        hint: '두 조건($p \\ge 0$, 전체 넓이 1)만 확인하면 됩니다.',
        why: '$p \\ge 0$ 이고 넓이는 폭 0.5 × 높이 2 = 1 이므로 확률밀도함수입니다. $[0, 0.5]$ 위의 균등분포입니다. 1을 넘으면 안 되는 것은 넓이(확률)이지 높이가 아닙니다.' } },

    { tag: '일반화', title: '정규화 상수',
      html: `<p>모양만 정해 두고 넓이가 1이 되도록 높이를 맞추는 일이 자주 있습니다. 예를 들어 "0과 3 사이에서 $x^2$ 에 비례하는 밀도"라면 $p(x) = c\\,x^2$ 으로 놓고, 전체 넓이가 1이 되는 $c$ 를 찾습니다.</p>
        <p>$$\\int_0^3 c\\,x^2\\,dx = c\\cdot\\frac{27}{3} = 9c = 1 \\quad\\Longrightarrow\\quad c = \\frac19.$$</p>
        <p>이렇게 넓이를 1로 맞추는 상수를 ${term('정규화 상수', 'normalizing constant')}라고 합니다. 모양(비례 관계)은 그대로 두고 전체 크기만 맞추는 것입니다.</p>`,
      check: { kind: 'numeric', answer: 0.5, expected: '0.5',
        prompt: '$p(x) = c\\,x$ ($0 \\le x \\le 2$, 그 밖에서는 0) 가 확률밀도함수가 되는 $c$ 는?',
        hint: '$\\int_0^2 x\\,dx$ 를 먼저 구하세요.',
        why: '$\\int_0^2 c\\,x\\,dx = c\\cdot\\frac{4}{2} = 2c = 1$ 이므로 $c = \\frac12$. 그림으로는 밑변 2, 높이 $2c$ 인 삼각형의 넓이가 1이라는 뜻입니다.' } },

    { tag: '유도', title: '평균을 연속으로 옮기기',
      html: `<p>${term('기댓값', 'expected value')}은 "여러 번 반복하면 평균적으로 나오는 값"입니다. 이산적인 값이면 $\\mathbb E[X] = \\sum x_i\\,P(X = x_i)$, 각 값에 그 확률을 곱해 더합니다. 연속 분포로 옮겨 봅시다.</p>`,
      steps: [
        '<b>1단계. 칸 나누기.</b> 히스토그램처럼 수직선을 폭 $\\Delta x$ 인 칸으로 나눕니다. 칸 $i$ 의 대표값을 $x_i$ 라고 합시다.',
        '<b>2단계. 칸의 확률.</b> 칸 $i$ 에 들어갈 확률은 가는 막대의 넓이 $\\approx p(x_i)\\,\\Delta x$ 입니다.',
        '<b>3단계. 이산 평균.</b> 칸 안의 값을 모두 $x_i$ 로 친다면 평균은 $$\\sum_i x_i\\,p(x_i)\\,\\Delta x.$$ 이것은 함수 $x\\,p(x)$ 의 리만 합입니다.',
        '<b>4단계. 극한.</b> 칸을 잘게 하면 리만 합이 적분이 됩니다. $$\\mathbb E[X] = \\int_{-\\infty}^{\\infty} x\\,p(x)\\,dx.$$',
        '<b>예.</b> 균등분포 $U[0, 4]$ 는 $p = \\frac14$ 이므로 $\\mathbb E[X] = \\int_0^4 \\frac{x}{4}\\,dx = \\frac{16}{8} = 2$, 구간의 한가운데입니다. 이 단원 첫 레슨의 평균값 $\\frac{1}{b - a}\\int_a^b f$ 가 바로 균등분포의 기댓값이었습니다.',
      ] },

    { tag: '직접 해 보기', title: '기댓값은 받침점',
      html: `<p>밀도 그래프 모양으로 자른 얇은 판을 받침점 $c$ 위에 올립니다. 넓이가 넓은 곳일수록 무겁습니다.</p>
        <p>${c(COL.sec, '받침점 ▲')}을 끌어 판이 수평이 되는 곳을 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 6.5], y: [-0.2, 0.9], width: 480, height: 300, state: { which: 'tri' },
        points: [{ id: 'c', x: 1.5, on: () => -0.03, color: COL.sec, label: 'c', draggable: true, min: 0, max: 6 }],
        controls: `<label class="row">분포 <select data-s="which">${['unif', 'tri', 'expo'].map(k => `<option value="${k}">${DENS[k].name}</option>`).join('')}</select></label>`,
        draw: balanceDraw }) },

    { tag: '직접 해 보기', title: '수평이 되는 곳이 기댓값',
      html: `<p>받침점 $c$ 오른쪽의 질량은 판을 오른쪽으로, 왼쪽의 질량은 왼쪽으로 돌립니다. 그 총합(돌림힘)이 $\\int (x - c)\\,p(x)\\,dx$ 입니다. 판이 수평이 되는 곳은 이 값이 0이 되는 곳이고, 그곳은 $\\int x\\,p\\,dx = c\\int p\\,dx = c$, 즉 $c = \\mathbb E[X]$ 입니다.</p>
        <p>앞 카드에서 지수분포를 고르면 받침점이 꼭대기보다 오른쪽에 옵니다. 길게 뻗은 오른쪽 꼬리가 지렛대처럼 무겁게 작용하기 때문입니다.</p>` },

    { tag: '유도', title: '삼각형 분포의 기댓값',
      html: `<p>히스토그램 카드의 밀도 $p(x) = \\frac{x}{8}$ ($0 \\le x \\le 4$)의 기댓값을 계산해 봅시다. 먼저 밀도가 맞는지 확인합니다: $\\int_0^4 \\frac{x}{8}\\,dx = \\frac{16}{16} = 1$.</p>
        <p>$$\\mathbb E[X] = \\int_0^4 x\\cdot\\frac{x}{8}\\,dx = \\frac18\\cdot\\frac{4^3}{3} = \\frac{64}{24} = \\frac83 \\approx 2.667.$$</p>
        <p>구간의 가운데 2보다 오른쪽입니다. 오른쪽으로 갈수록 밀도가 높아(판이 무거워) 받침점이 그쪽으로 끌려간 것입니다. 받침점 그림에서 "삼각형"을 골라 $c \\approx 2.67$ 에서 균형이 맞는지 확인할 수 있습니다.</p>` },

    { tag: '일반화', title: '함수의 기댓값과 분산',
      html: `<p>같은 논리로 $X$ 를 함수 $g$ 에 넣은 값의 평균도 구할 수 있습니다. 가는 막대마다 값 $g(x)$ 에 확률 $p(x)\\,dx$ 를 곱해 더하면 됩니다. $$\\mathbb E[g(X)] = \\int g(x)\\,p(x)\\,dx$$</p>
        <p>특히 평균 $\\mu = \\mathbb E[X]$ 에서 얼마나 퍼져 있는지를 재는 ${term('분산', 'variance')}은 $g(x) = (x - \\mu)^2$ 를 넣은 것입니다: $\\mathrm{Var}(X) = \\mathbb E[(X - \\mu)^2]$. 전개하면 $\\mathbb E[X^2] - \\mu^2$ 로 계산할 수 있습니다.</p>
        <p>예: $U[0, 1]$ 이면 $\\mu = \\frac12$, $\\mathbb E[X^2] = \\int_0^1 x^2\\,dx = \\frac13$ 이므로 $\\mathrm{Var}(X) = \\frac13 - \\frac14 = \\frac{1}{12} \\approx 0.083$.</p>` },

    { tag: '일반화', title: '꼬리 확률과 지수분포',
      html: `<p>밀도가 $x \\ge 0$ 에서 $p(x) = \\lambda e^{-\\lambda x}$ 인 분포를 ${term('지수분포', 'exponential distribution')}라고 합니다. 전화가 걸려 올 때까지 기다리는 시간처럼 "언제 일어날지 모르는 사건까지의 대기 시간"에 자주 쓰입니다.</p>
        <p>"$t$ 보다 오래 기다릴 확률"은 $t$ 오른쪽 꼬리의 넓이입니다. $-e^{-\\lambda x}$ 를 미분하면 $\\lambda e^{-\\lambda x}$ 이므로, 기본정리로 $$P(X > t) = \\int_t^{\\infty} \\lambda e^{-\\lambda x}\\,dx = \\Big[-e^{-\\lambda x}\\Big]_t^{\\infty} = e^{-\\lambda t}.$$ ($x \\to \\infty$ 이면 $e^{-\\lambda x} \\to 0$.) 같은 계산에서 $t = 0$ 을 넣으면 전체 넓이가 1임도 확인됩니다.</p>` },

    { tag: '일반화', title: '꼬리 넓이 확인하기',
      html: `<p>그림은 $\\lambda = 1$ 일 때입니다. ${c(COL.df, '꼬리 넓이')}가 공식과 수치 적분 모두에서 $e^{-t}$ 와 같은지 보세요.</p>
        <p>지수분포의 평균은 $\\frac{1}{\\lambda}$ 로 알려져 있는데, $x e^{-\\lambda x}$ 의 적분이 필요해서 계산은 완료 화면의 "더 엄밀하게"에 두었습니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 5], y: [-0.08, 1.1], width: 480, height: 260, state: { t: 1 },
        controls: '<label class="row">t <input type="range" min="0" max="4" step="0.1" data-s="t"><b data-out="t"></b></label>',
        draw: tailDraw }) },

    { tag: '흔한 오해', title: '밀도와 확률에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "$p(3) = 0.4$ 이면 $X = 3$ 일 확률이 0.4이다"</b>
          $P(X = 3)$ 은 언제나 0입니다. $p(3) = 0.4$ 는 3 근처의 아주 좁은 구간 $[3, 3 + h]$ 에 들어갈 확률이 약 $0.4h$ 라는 뜻입니다.</div>
        <div class="note warn"><b>오해 2. "확률이 0이면 일어나지 않는다"</b>
          버스는 언젠가 어느 한 순간에 반드시 옵니다. 그 순간의 확률도 0이었습니다. 연속 분포에서 "확률 0"은 "불가능"이 아니라 "폭이 0인 사건"입니다.</div>` },

    { tag: '흔한 오해', title: '기댓값에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "기댓값은 가장 잘 나오는 값이다"</b>
          가장 잘 나오는 값은 밀도의 꼭대기(최빈값)입니다. 기댓값은 받침점입니다. 지수분포는 꼭대기가 0이지만 기댓값은 $\\frac1\\lambda$ 입니다. 정규분포처럼 대칭이고 봉우리가 하나인 분포에서는 두 값이 일치하지만, 일반적으로는 다릅니다.</div>
        <div class="note warn"><b>오해 4. "그래프가 대칭이면 기댓값은 무조건 대칭축이다"</b>
          기댓값이 존재한다면 맞습니다. 하지만 꼬리가 너무 두꺼우면 $\\int x\\,p(x)\\,dx$ 가 발산해서 기댓값 자체가 없을 수 있습니다(완료 화면의 코시 분포). 받침점으로 비유하면, 꼬리의 지렛대가 무한히 길어 어디에 두어도 균형이 정해지지 않는 경우입니다.</div>` },

    { tag: '풀이 예제', title: '포물선 모양의 밀도',
      html: '<p>문제: $p(x) = c\\,x(2 - x)$ ($0 \\le x \\le 2$, 그 밖에서는 0)가 확률밀도함수가 되는 $c$ 를 구하고, $P(X \\le 1)$ 과 $\\mathbb E[X]$ 를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.3, 2.4], y: [-0.12, 0.9], width: 380, height: 240, draw: qdDraw }),
      steps: [
        '정규화: $\\int_0^2 (2x - x^2)\\,dx = \\left[x^2 - \\tfrac{x^3}{3}\\right]_0^2 = 4 - \\tfrac83 = \\tfrac43$. 넓이가 1이 되려면 $c = \\tfrac34$.',
        '$P(X \\le 1) = \\tfrac34\\int_0^1 (2x - x^2)\\,dx = \\tfrac34\\left(1 - \\tfrac13\\right) = \\tfrac34\\cdot\\tfrac23 = \\tfrac12$.',
        '점검: 그래프는 $x = 1$ 에 대해 좌우 대칭이므로 왼쪽 절반의 넓이가 $\\frac12$ 인 것이 자연스럽습니다.',
        '$\\mathbb E[X] = \\tfrac34\\int_0^2 (2x^2 - x^3)\\,dx = \\tfrac34\\left(\\tfrac{16}{3} - 4\\right) = \\tfrac34\\cdot\\tfrac43 = 1$. 역시 대칭축과 같습니다.',
      ] },

    { tag: '풀이 예제', title: '지수 모양의 밀도',
      html: '<p>문제: $p(x) = c\\,e^{-2x}$ ($x \\ge 0$)가 확률밀도함수가 되는 $c$ 와 $P(X \\le 1)$ 을 구하라.</p>',
      steps: [
        '정규화: $\\int_0^\\infty e^{-2x}\\,dx = \\left[-\\tfrac12 e^{-2x}\\right]_0^\\infty = 0 - \\left(-\\tfrac12\\right) = \\tfrac12$. 넓이가 1이 되려면 $c = 2$. 즉 $\\lambda = 2$ 인 지수분포입니다.',
        '$P(X \\le 1) = \\int_0^1 2e^{-2x}\\,dx = \\left[-e^{-2x}\\right]_0^1 = 1 - e^{-2} \\approx 0.865$.',
        '여사건으로 점검: $P(X > 1) = e^{-2} \\approx 0.135$ 이고, 둘을 더하면 1입니다.',
        '평균: 지수분포의 평균 $\\frac1\\lambda$ 를 쓰면 $\\mathbb E[X] = \\frac12$. 꼭대기는 $x = 0$ 이지만, 오른쪽 꼬리 때문에 받침점은 0.5에 있습니다.',
      ] },

    { tag: 'AI 연결', title: '손실은 기댓값, 확률은 적분',
      html: `<p>머신러닝의 목표 자체가 이번 레슨의 기댓값입니다. 데이터 $x$ 가 어떤 분포 $p_{\\text{data}}$ 에서 나온다고 보고, 모델 $\\theta$ 의 손실 $\\ell(x; \\theta)$ 의 기댓값을 최소화합니다. $$\\min_\\theta\\ \\mathbb E_{x\\sim p_{\\text{data}}}[\\ell(x; \\theta)] = \\min_\\theta \\int \\ell(x;\\theta)\\,p_{\\text{data}}(x)\\,dx$$ 우리가 계산하는 "데이터 평균 손실"은 이 적분을 표본으로 어림한 값입니다. 히스토그램으로 밀도를 어림한 것과 같은 생각입니다.</p>
        <p>생성 모델이 내놓는 확률 $p_\\theta(x)$ 도 전체 넓이가 1이어야 합니다. 소프트맥스의 분모 $\\sum e^{z_i}$ 가 바로 정규화 상수이고, 에너지 기반 모델에서는 $Z = \\int e^{-E(x)}\\,dx$ 가 그 역할을 합니다. 고차원에서는 이 적분을 계산하기가 매우 어려운데, 이 어려움을 피해 가는 방법을 찾는 것이 VAE, 확산 모델, 점수 매칭 같은 설계의 출발점입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '누적분포함수와 밀도의 관계',
      html: `<p>${term('누적분포함수', 'cumulative distribution function')} $F(x) = P(X \\le x) = \\int_{-\\infty}^x p(t)\\,dt$ 라 하면, 미적분의 기본정리로 $p$ 가 연속인 점에서 $F'(x) = p(x)$.</p>
        <p>따라서 $P(a \\le X \\le b) = F(b) - F(a)$ 이고, 작은 $h$ 에 대해 $P(x \\le X \\le x + h) \\approx p(x)\\,h$. "밀도 = 단위 길이당 확률"의 정확한 뜻입니다.</p>
        <p>기댓값은 $\\int |x|\\,p(x)\\,dx < \\infty$ 일 때만 정의됩니다. 코시 분포 $p(x) = \\frac{1}{\\pi(1 + x^2)}$ 는 대칭이지만 이 적분이 발산해서 기댓값이 없습니다. 그래서 연습 문제의 "대칭이면 기댓값 = 대칭축"에는 기댓값이 존재한다는 조건이 붙습니다.</p>` },
    { kind: 'rigor', title: '지수분포의 평균이 1/λ 인 이유',
      html: `<p>$\\mathbb E[X] = \\int_0^\\infty x\\,\\lambda e^{-\\lambda x}\\,dx$ 는 곱의 적분이라 부분적분(다음 과정에서 다룸)이 필요합니다. $u = x$, $dv = \\lambda e^{-\\lambda x}dx$ 로 두면 $v = -e^{-\\lambda x}$ 이고</p>
        $$\\int_0^\\infty x\\,\\lambda e^{-\\lambda x}\\,dx = \\Big[-x e^{-\\lambda x}\\Big]_0^\\infty + \\int_0^\\infty e^{-\\lambda x}\\,dx = 0 + \\frac1\\lambda.$$
        <p>($x e^{-\\lambda x} \\to 0$ 은 지수함수가 다항식보다 빨리 줄기 때문입니다.) 부분적분 없이 보는 방법도 있습니다. 꼬리 확률을 모두 더하면 평균이 된다는 공식 $\\mathbb E[X] = \\int_0^\\infty P(X > t)\\,dt$ (값이 0 이상인 $X$) 를 쓰면 $\\int_0^\\infty e^{-\\lambda t}\\,dt = \\frac1\\lambda$ 로 바로 나옵니다.</p>` },
  ],
  practice: { count: 7, generators },
};
