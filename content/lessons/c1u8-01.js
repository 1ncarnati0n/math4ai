// C1-U8 적분의 응용 · 레슨 1: 평균값과 누적 변화
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };

// 탐험: f(x) = 2 + sin x + 0.3x,  F(x) = 2x - cos x + 0.15x²
const f = x => 2 + Math.sin(x) + 0.3 * x;
const F = x => 2 * x - Math.cos(x) + 0.15 * x * x;

function avgDraw(g, s) {
  let a = s.points.a.x, b = s.points.b.x;
  if (a > b) [a, b] = [b, a];
  if (b - a < 1e-6) return '구간을 넓혀 보세요.';
  const I = F(b) - F(a), avg = I / (b - a);
  g.fillUnder(f, a, b, 'rgba(61,123,217,0.18)');
  g.rect(a, 0, b - a, avg, 'rgba(240,140,26,0.22)', COL.sec);
  g.fn(f, COL.f, 2.5);
  g.hline(avg, COL.sec, 1.5);
  // f(c) = 평균 인 c 찾기 (구간을 훑어 부호 변화)
  const n = 400;
  for (let i = 0; i < n; i++) {
    const x1 = a + (b - a) * i / n, x2 = a + (b - a) * (i + 1) / n;
    if ((f(x1) - avg) * (f(x2) - avg) <= 0) { g.dot((x1 + x2) / 2, avg, COL.df, 6); g.text((x1 + x2) / 2, avg, 'c', COL.df); break; }
  }
  return `$\\int_a^b f\\,dx = ${fmt(I, 3)}$ (파란 넓이)<br>
    <span style="color:${COL.sec}">평균값 $\\bar f = \\frac{1}{b - a}\\int_a^b f = ${fmt(avg, 3)}$</span><br>
    <span class="muted">주황 직사각형(높이 $\\bar f$)의 넓이가 파란 넓이와 같습니다. 빨간 점: $f(c) = \\bar f$.</span>`;
}

const generators = [
  rng => { // 평균값: p x² + q on [0, b]
    const p = nonzero(rng, -3, 3), q = randInt(rng, -2, 4), b = randInt(rng, 1, 4);
    // 평균 = p b²/3 + q
    const N = p * b * b + 3 * q;
    return {
      kind: 'numeric', answer: N / 3, expected: fracStr(N, 3), check: near(N / 3),
      prompt: `$f(x) = ${p === 1 ? '' : p === -1 ? '-' : p}x^2${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}$ 의 $[0, ${b}]$ 에서의 평균값은? <span class="muted">(분수 가능)</span>`,
      hints: ['$\\bar f = \\dfrac{1}{b - a}\\displaystyle\\int_a^b f(x)\\,dx$', `$\\int_0^{${b}} f\\,dx = \\frac{${p}\\cdot${b}^3}{3}${q ? ` + ${q < 0 ? `(${q})` : q}\\cdot${b}` : ''}$`],
      solution: `$\\bar f = \\dfrac{1}{${b}}\\left(\\dfrac{${p * b ** 3}}{3}${q ? ` + ${q * b < 0 ? `(${q * b})` : q * b}` : ''}\\right) = ${fracTex(N, 3)}$`,
    };
  },
  rng => { // 누적 변화: 물탱크
    const a = pick(rng, [2, 4, 6]), b = nonzero(rng, -3, 5), T = randInt(rng, 2, 6), V0 = randInt(rng, 10, 50);
    const ans = V0 + a * T * T / 2 + b * T;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `물탱크에 물이 $r(t) = ${a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ (L/분)의 속도로 들어옵니다(음수면 빠져나감). 처음에 ${V0} L 였다면 ${T}분 뒤 물의 양(L)은?`,
      hints: ['나중 양 = 처음 양 + 변화율의 적분 ($\\int_0^T r(t)\\,dt$)', `$\\int_0^{${T}} (${a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)})\\,dt = ${a / 2}\\cdot${T}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\cdot${T}$`],
      solution: `$${V0} + ${a * T * T / 2} ${b < 0 ? '-' : '+'} ${Math.abs(b * T)} = ${ans}$ L`,
    };
  },
  rng => { // 의미 고르기
    const Q = [
      { tex: '\\int_0^T v(t)\\,dt', ans: 0 }, { tex: '\\int_0^T |v(t)|\\,dt', ans: 1 },
      { tex: '\\frac1T\\int_0^T v(t)\\,dt', ans: 2 }, { tex: 'v(T) - v(0)', ans: 3 },
    ];
    const c = pick(rng, Q), base = ['변위 (위치의 변화)', '총 이동 거리', '평균 속도', '속도의 변화'], order = shuffle(rng, [0, 1, 2, 3]);
    const ans = String(order.indexOf(c.ans));
    return {
      kind: 'choice', choices: order.map(k => base[k]), answer: ans, expected: ans,
      prompt: `$v(t)$ 가 직선 위를 움직이는 물체의 속도일 때, $\\displaystyle ${c.tex}$ 가 뜻하는 것은?`,
      hints: ['속도를 적분하면 위치의 변화입니다. 뒤로 간 구간은 음수로 셉니다.', '절댓값을 붙이면 뒤로 간 거리도 양수로 더해집니다.'],
      solution: ['$\\int v\\,dt$ = 위치의 순변화(변위)입니다.', '$\\int |v|\\,dt$ = 방향과 관계없이 움직인 총 거리입니다.', '변위를 시간으로 나눈 평균 속도입니다.', '가속도를 적분한 값, 즉 속도의 변화입니다.'][c.ans],
    };
  },
  rng => { // 평균 높이 직사각형 끌기
    const m = pick(rng, [0.5, 1]), c = pick(rng, [1, 1.5, 2]), avg = 2 * m + c, fl = x => m * x + c;
    return {
      kind: 'manipulate',
      prompt: `$f(x) = ${m === 1 ? "" : m}x + ${c}$ 의 $[0, 4]$ 위 평균값을 찾으세요. 주황 점을 위아래로 끌어 직사각형의 넓이가 곡선 아래 넓이와 같아지게 하세요.`,
      mount: el => {
        const api = createGraph(el, { width: 380, height: 280, x: [-0.5, 4.5], y: [-0.5, 7],
          points: [{ id: 'h', x: 2, y: 0.5, color: COL.sec, draggable: true, min: 2, max: 2, snap: 0.25 }],
          draw: (g, s) => { const h = s.points.h.y; g.fillUnder(fl, 0, 4); g.rect(0, 0, 4, h, 'rgba(240,140,26,0.25)', COL.sec); g.fn(fl, COL.f, 2.5);
            return `직사각형 넓이 = ${fmt(4 * h, 3)}<br>곡선 아래 넓이 = ${fmt(4 * avg, 3)}`; } });
        return { get: () => ({ h: api.state.points.h.y }) };
      },
      check: api => Math.abs(api.get().h - avg) < 1e-6,
      expected: { get: () => ({ h: avg }) },
      hints: ['직사각형 넓이 $4\\bar f$ 가 $\\int_0^4 f\\,dx$ 와 같아야 합니다.', '일차함수의 평균값은 구간 가운데에서의 함숫값입니다.'],
      solution: `$\\int_0^4 f = ${8 * m} + ${4 * c} = ${4 * avg}$, $\\bar f = ${4 * avg}/4 = ${avg} = f(2)$.`,
    };
  },
];

export default {
  id: 'c1u8-01',
  title: '평균값과 누적 변화',
  skill: 'c1u8.average-value',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>하루 동안의 기온이 곡선 $T(t)$ 로 주어졌습니다. 몇 시각만 골라 평균을 내면 고른 시각에 따라 답이 달라집니다. <b>모든 순간</b>의 기온을 평균한다는 것은 무슨 뜻일까요? 그 평균 기온과 정확히 같은 순간이 하루 중에 반드시 있을까요?</p>` },
    { kind: 'explore', title: '넓이를 직사각형으로 평평하게',
      html: `<p>주황 점 $a$, 보라 점 $b$ 를 끌어 구간을 바꿔 보세요. 곡선 아래 넓이를 같은 밑변의 <b>직사각형으로 평평하게 펴면</b> 그 높이가 평균값입니다. 빨간 점은 곡선이 평균 높이를 지나는 곳입니다. 그런 점이 늘 있나요?</p>`,
      mount: el => createGraph(el, { x: [-0.5, 8], y: [-0.5, 6.5],
        points: [{ id: 'a', x: 0.5, on: () => 0, color: COL.sec, draggable: true, label: 'a', min: 0 }, { id: 'b', x: 6, on: () => 0, color: COL.tan, draggable: true, label: 'b', min: 0 }],
        draw: avgDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('평균값', 'average value')}은 넓이를 밑변으로 나눈 높이다: $\\bar f = \\dfrac{1}{b - a}\\displaystyle\\int_a^b f(x)\\,dx$. 그리고 변화율을 적분하면 ${term('순변화', 'net change')}가 된다: $\\displaystyle\\int_a^b F'(x)\\,dx = F(b) - F(a)$.</p>
        <ul><li>유한 개 평균 $\\frac1n\\sum f(x_i)$ 의 표본점을 촘촘히 하면 $\\frac1n = \\frac{\\Delta x}{b - a}$ 이므로 리만 합 → 적분 평균이 됩니다.</li>
        <li>${term('적분의 평균값 정리', 'mean value theorem for integrals')}: $f$ 가 연속이면 $f(c) = \\bar f$ 인 $c \\in [a, b]$ 가 있습니다.</li>
        <li>순변화: 속도 → 변위, 유입률 → 저장량 변화, 한계비용 → 총비용 변화. "나중 = 처음 + ∫변화율".</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = \\sin x$ 의 $[0, \\pi]$ 에서의 평균값과, $f(c) = \\bar f$ 인 $c$ 를 구하라.',
        '$\\int_0^\\pi \\sin x\\,dx = [-\\cos x]_0^\\pi = 1 + 1 = 2$.',
        '$\\bar f = \\dfrac{2}{\\pi} \\approx 0.637$. (최댓값 1의 약 64%)',
        '$\\sin c = \\frac2\\pi$ 에서 $c = \\arcsin(2/\\pi) \\approx 0.690$ 또는 $\\pi - 0.690 \\approx 2.451$. 두 점 모두 $[0, \\pi]$ 안에 있습니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 기댓값은 가중 평균값',
      html: `<ul><li>균등분포 $X \\sim U[a, b]$ 에서 $\\mathbb E[f(X)] = \\frac{1}{b - a}\\int_a^b f(x)\\,dx$, 즉 평균값 그 자체입니다. 일반 분포의 기댓값은 $\\frac{1}{b - a}$ 대신 밀도 $p(x)$ 로 가중한 평균입니다(이 단원의 마지막 레슨).</li>
        <li>학습 곡선의 "에폭 평균 손실", 강화학습의 누적 보상 $\\int r(t)\\,dt$ 도 같은 구조입니다. 누적 보상은 순변화(적분), 평균 보상은 그것을 시간으로 나눈 평균값입니다.</li></ul>` },
    { kind: 'rigor', title: '적분의 평균값 정리 증명',
      html: `<p>$f$ 가 $[a, b]$ 에서 연속이면 최솟값 $m$ 과 최댓값 $M$ 이 있고, $m \\le f \\le M$ 을 적분하면</p>
        $$m(b - a) \\le \\int_a^b f \\le M(b - a) \\ \\Longrightarrow\\ m \\le \\bar f \\le M$$
        <p>중간값 정리로 $f(c) = \\bar f$ 인 $c$ 가 있습니다. ∎</p>
        <p>다른 시각: $F(x) = \\int_a^x f$ 에 미분의 평균값 정리를 쓰면 $F'(c) = \\frac{F(b) - F(a)}{b - a}$, 즉 $f(c) = \\bar f$. 두 평균값 정리는 기본정리로 연결된 같은 정리입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
