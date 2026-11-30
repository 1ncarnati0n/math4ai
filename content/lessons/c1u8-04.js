// C1-U8 적분의 응용 · 레슨 4: 확률밀도함수와 기댓값
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };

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
    $P(${fmt(a, 2)} \\le X \\le ${fmt(b, 2)}) = \\int_a^b p\\,dx = $ <b>${fmt(integ(D.p, a, b), 4)}</b><br>
    전체 넓이 $= ${fmt(total, 3)}$<br>
    <span style="color:${COL.sec}">$\\mathbb E[X] = \\int x\\,p(x)\\,dx = ${fmt(D.E, 3)}$ (▲ 받침점)</span>`;
}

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
      solution: `$\\mathbb E[X] = \\frac{2}{${b * b}}\\cdot\\frac{${b ** 3}}{3} = ${fracTex(2 * b, 3)}$. 오른쪽이 무거운 삼각형이라 중점 ${fracTex(b, 2)} 보다 오른쪽입니다.`,
    };
  },
  rng => { // 지수분포 꼬리 확률
    const lam = pick(rng, [0.5, 1, 2]), t = randInt(rng, 1, 3), ans = Math.exp(-lam * t);
    return {
      kind: 'numeric', answer: ans, tol: 0.0006, expected: ans.toFixed(3),
      prompt: `$X$ 의 밀도가 $p(x) = ${lam}e^{-${lam}x}$ ($x \\ge 0$) 일 때 $P(X > ${t})$ 는? <span class="muted">(소수 셋째 자리까지)</span>`,
      hints: [`$P(X > ${t}) = \\int_{${t}}^{\\infty} ${lam}e^{-${lam}x}\\,dx$`, `역도함수는 $-e^{-${lam}x}$ 이고, $x \\to \\infty$ 이면 0으로 갑니다.`],
      solution: `$\\left[-e^{-${lam}x}\\right]_{${t}}^{\\infty} = e^{-${lam * t}} \\approx ${ans.toFixed(4)}$`,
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
      prompt: `밀도 $p(x) = \\frac{x}{8}$ ($0 \\le x \\le 4$) 에 대해, 주황 점 $b$ 를 끌어 $P(X \\le b) = ${fracTex(T, 16)}$ 이 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 240, x: [-0.5, 4.8], y: [-0.08, 0.6],
        points: [{ id: 'b', x: 0.5, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 4, snap: 0.5, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x; g.fillUnder(p, 0, b); g.fn(p, COL.f, 2.5, null, -0.5, 4); g.segment(4, 0.5, 4, 0, COL.f, 1.5, [4, 3]); return `$P(X \\le ${fmt(b, 2)}) = ${fmt(b * b / 16, 4)}$`; } }),
      check: api => Math.abs(api.get().b ** 2 / 16 - T / 16) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['$P(X \\le b) = \\int_0^b \\frac{x}{8}\\,dx = \\frac{b^2}{16}$ (삼각형 넓이)', `$\\frac{b^2}{16} = ${fracTex(T, 16)}$`],
      solution: `$b^2 = ${T}$ 이므로 $b = ${b0}$.`,
    };
  },
];

export default {
  id: 'c1u8-04',
  title: '확률밀도함수와 기댓값',
  skill: 'c1u8.pdf-expectation',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>버스가 0~10분 사이 아무 때나 똑같이 올 법하게 옵니다. 정확히 <b>3.000…분</b>에 올 확률은 얼마일까요? 그런데 3분과 5분 사이에 올 확률은 분명 0이 아닙니다. 한 점의 확률이 0인데 어떻게 구간의 확률은 0이 아닐 수 있을까요?</p>` },
    { kind: 'explore', title: '넓이가 곧 확률',
      html: `<p>분포를 고르고 주황 점 $a$, 보라 점 $b$ 를 끌어 보세요. 색칠한 넓이가 $P(a \\le X \\le b)$ 입니다. 두 점을 겹치면 확률은? 주황 ▲ 는 기댓값으로, 그래프 모양의 판이 <b>균형</b>을 이루는 받침점입니다. 지수분포에서는 왜 꼭대기보다 오른쪽에 있을까요?</p>`,
      mount: el => createGraph(el, { x: [-0.5, 6.5], y: [-0.15, 0.9], state: { which: 'tri' },
        points: [{ id: 'a', x: 1, on: () => 0, color: COL.sec, draggable: true, label: 'a' }, { id: 'b', x: 3, on: () => 0, color: COL.tan, draggable: true, label: 'b' }],
        controls: `<label class="row">분포 <select data-s="which">${Object.entries(DENS).map(([k, D]) => `<option value="${k}">${D.name}</option>`).join('')}</select></label>`,
        draw: pdfDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">연속 확률변수의 확률은 ${term('확률밀도함수', 'probability density function')} 아래의 넓이다: $P(a \\le X \\le b) = \\int_a^b p(x)\\,dx$. ${term('기댓값', 'expected value')}은 밀도로 가중한 평균 $\\mathbb E[X] = \\int x\\,p(x)\\,dx$ 이다.</p>
        <ul><li>조건: $p(x) \\ge 0$, 전체 넓이 $\\int_{-\\infty}^{\\infty} p(x)\\,dx = 1$. 넓이를 1로 맞추는 상수가 ${term('정규화 상수', 'normalizing constant')}입니다.</li>
        <li>$p(x)$ 자체는 확률이 아니라 "단위 길이당 확률"이라 1보다 클 수도 있습니다. 한 점의 확률은 폭이 0이라 0입니다.</li>
        <li>기댓값은 밀도 모양 판의 무게중심입니다. 일반적으로 $\\mathbb E[g(X)] = \\int g(x)\\,p(x)\\,dx$ 이고, 분산은 $\\mathrm{Var}(X) = \\mathbb E[(X - \\mu)^2]$.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $p(x) = c\\,e^{-2x}$ ($x \\ge 0$) 가 밀도가 되는 $c$, $P(X \\le 1)$, $\\mathbb E[X]$ 를 구하라.',
        '정규화: $\\int_0^\\infty e^{-2x}\\,dx = \\tfrac12$ 이므로 $c = 2$.',
        '$P(X \\le 1) = \\int_0^1 2e^{-2x}\\,dx = 1 - e^{-2} \\approx 0.865$.',
        '$\\mathbb E[X] = \\int_0^\\infty x\\cdot 2e^{-2x}\\,dx = \\tfrac12$ (부분적분; 일반적으로 지수분포의 평균은 $1/\\lambda$).',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 손실은 기댓값, 확률은 적분',
      html: `<ul><li>학습의 목표 자체가 적분입니다: $\\min_\\theta\\ \\mathbb E_{x\\sim p_{\\text{data}}}[\\ell(x; \\theta)] = \\int \\ell(x;\\theta)\\,p(x)\\,dx$. 데이터 평균 손실은 이 적분의 표본 근사입니다.</li>
        <li>생성 모델이 내놓는 $p_\\theta(x)$ 도 전체 넓이가 1이어야 합니다. 소프트맥스의 분모 $\\sum e^{z_i}$, 에너지 모델의 분할함수 $Z = \\int e^{-E(x)}dx$ 가 바로 정규화 상수이고, $Z$ 를 계산하기 어렵다는 것이 많은 생성 모델 설계(VAE, 확산, 점수 매칭)의 출발점입니다.</li></ul>` },
    { kind: 'rigor', title: '누적분포함수와 밀도의 관계',
      html: `<p>${term('누적분포함수', 'cumulative distribution function')} $F(x) = P(X \\le x) = \\int_{-\\infty}^x p(t)\\,dt$ 라 하면, 미적분의 기본정리로 $p$ 가 연속인 점에서 $F'(x) = p(x)$.</p>
        <p>따라서 $P(a \\le X \\le b) = F(b) - F(a)$ 이고, 작은 $h$ 에 대해 $P(x \\le X \\le x + h) \\approx p(x)\\,h$. "밀도 = 단위 길이당 확률"의 정확한 뜻입니다.</p>
        <p>기댓값은 $\\int |x|\\,p(x)\\,dx < \\infty$ 일 때만 정의됩니다. 코시 분포 $p(x) = \\frac{1}{\\pi(1 + x^2)}$ 는 대칭이지만 이 적분이 발산해서 기댓값이 없습니다. 그래서 연습 문제의 "대칭이면 기댓값 = 대칭축"에는 기댓값이 존재한다는 조건이 붙습니다.</p>` },
  ],
  practice: { count: 6, generators },
};
