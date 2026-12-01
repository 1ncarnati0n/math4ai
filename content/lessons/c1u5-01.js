// C1-U5 함수 분석 · 레슨 1: 증가·감소와 극값 (AI★)
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const fac = c => (c ? `(x ${sgn(-c)})` : 'x'); // (x - c), c = 0 이면 x
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략

const FUNCS = {
  cubic: { name: '삼차: (x³ − 3x)/2', f: x => (x ** 3 - 3 * x) / 2, df: x => 1.5 * (x * x - 1), crit: [-1, 1], x: [-2.6, 2.6], y: [-3, 3] },
  quartic: { name: '사차: x⁴/4 − x³/3 − x² + 1', f: x => x ** 4 / 4 - x ** 3 / 3 - x * x + 1, df: x => x ** 3 - x * x - 2 * x, crit: [-1, 0, 2], x: [-2.2, 3.2], y: [-2.5, 3] },
  flat: { name: '삼차: x³/3 (평평하지만 극값 아님)', f: x => x ** 3 / 3, df: x => x * x, crit: [0], x: [-2.6, 2.6], y: [-3, 3] },
};
let curKey = 'cubic';

/** 아래쪽 띠에 f′ 부호표를 칠한다 */
function signStrip(g, df) {
  const [x0, x1] = g.X, y0 = g.Y[0], hgt = (g.Y[1] - g.Y[0]) * 0.05, n = 160;
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, d = df((a + b) / 2);
    g.rect(a, y0, b - a, hgt, Math.abs(d) < 1e-9 ? '#ccc' : d > 0 ? 'rgba(79,138,91,0.55)' : 'rgba(192,105,46,0.5)');
  }
}
function kindOf(df, c) {
  const l = df(c - 1e-3), r = df(c + 1e-3);
  return l > 0 && r < 0 ? '극대' : l < 0 && r > 0 ? '극소' : '극값 아님';
}

function extDraw(g, s) {
  const F = FUNCS[curKey];
  signStrip(g, F.df);
  if (s.showD) g.fn(F.df, COL.df, 2, [6, 4]);
  g.fn(F.f, COL.f, 2.5);
  for (const c of F.crit) {
    const k = kindOf(F.df, c);
    g.vline(c, COL.axis, 1);
    g.dot(c, F.f(c), k === '극대' ? COL.df : k === '극소' ? COL.ddf : COL.axis, 6, true);
    g.text(c, F.f(c), k, COL.ink, 12);
  }
  const x = s.points.p.x, m = F.df(x);
  g.tangent(F.f, x, COL.tan, 2);
  const st = Math.abs(m) < 0.02 ? '<b>f′ ≈ 0: 임계점</b> (접선이 수평)' : m > 0 ? '<b style="color:#4f8a5b">증가</b> (f′ > 0)' : '<b style="color:#c0692e">감소</b> (f′ < 0)';
  return `x = ${fmt(x, 2)} · f′(x) = ${fmt(m, 3)}<br>${st}<br><span class="muted">아래 띠: 초록 = f′ > 0, 주황 = f′ < 0</span>`;
}

// f'(x) = 3(x - p)(x - q), p < q, p + q 짝수 → 정수 계수
const PQ = [];
for (let p = -3; p <= 2; p++) for (const d of [2, 4]) PQ.push([p, p + d]);
const cubicOf = ([p, q], d = 0) => ({ B: -1.5 * (p + q), C: 3 * p * q, D: d, f: x => x ** 3 - 1.5 * (p + q) * x * x + 3 * p * q * x + d });
const cubicTex = ({ B, C, D }) => `x^3 ${mono(B, 'x^2')} ${mono(C, 'x')} ${D ? sgn(D) : ''}`;

const generators = [
  rng => { // 극대/극소 위치
    const pq = pick(rng, PQ), F = cubicOf(pq), which = randInt(rng, 0, 1), ans = pq[which];
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${cubicTex(F)}$ 가 <b>${which ? '극소' : '극대'}</b>가 되는 $x$ 는?`,
      hints: ['$f\'(x) = 0$ 인 임계점을 찾고, 그 앞뒤에서 $f\'$ 의 부호를 보세요.', `$f'(x) = 3x^2 ${mono(2 * F.B, 'x')} ${F.C ? sgn(F.C) : ''} = 3${fac(pq[0])}${fac(pq[1])}$`],
      solution: `$f' = 3${fac(pq[0])}${fac(pq[1])}$ 의 부호는 $+, -, +$ 이므로 $x = ${pq[0]}$ 에서 극대, $x = ${pq[1]}$ 에서 극소입니다.`,
    };
  },
  rng => { // 극댓값
    const pq = pick(rng, PQ), d = randInt(rng, -3, 3), F = cubicOf(pq, d), val = F.f(pq[0]);
    return {
      kind: 'numeric', answer: val, tol: 1e-6, expected: String(val),
      prompt: `$f(x) = ${cubicTex(F)}$ 의 <b>극댓값</b>은?`,
      hints: [`$f'(x) = 3${fac(pq[0])}${fac(pq[1])}$`, `부호가 $+$ 에서 $-$ 로 바뀌는 $x = ${pq[0]}$ 에서 극대입니다. 그 점의 함숫값을 구하세요.`],
      solution: `극대점 $x = ${pq[0]}$, 극댓값 $f(${pq[0]}) = ${val}$`,
    };
  },
  rng => { // 1계 도함수 판정
    const c = randInt(rng, -4, 4), k = pick(rng, [-3, -2, -1, 1, 2, 3]), m = pick(rng, [1, 2]);
    const ans = m === 2 ? 2 : k > 0 ? 1 : 0;
    const choices = ['극대', '극소', '극값이 아니다'];
    const base = c ? `(x ${sgn(-c)})` : 'x';
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f'(x) = ${k === 1 ? '' : k === -1 ? '-' : k}${base}${m === 2 ? '^2' : ''}$ 일 때, $f$ 는 $x = ${c}$ 에서?`,
      hints: [`$x = ${c}$ 의 왼쪽과 오른쪽에서 $f'$ 의 부호를 각각 구하세요.`, '부호가 $+ \\to -$ 이면 극대, $- \\to +$ 이면 극소, 바뀌지 않으면 극값이 아닙니다.'],
      solution: m === 2 ? `$${fac(c)}^2 \\ge 0$ 이라 $f'$ 의 부호가 양쪽에서 같습니다. 임계점이지만 극값이 아닙니다.` : `$f'$ 의 부호가 ${k > 0 ? '$- \\to +$ 이므로 극소' : '$+ \\to -$ 이므로 극대'}입니다.`,
    };
  },
  rng => { // 그림 조작: 극소점으로
    const pq = pick(rng, PQ), F = cubicOf(pq), [p, q] = pq, X = [p - 1.4, q + 1.4];
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const y = F.f(X[0] + (X[1] - X[0]) * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pad = (hi - lo) * 0.1;
    return {
      kind: 'manipulate',
      prompt: `곡선 $f(x) = ${cubicTex(F)}$ 위의 점을 끌어 <b>극소점</b>에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: X, y: [lo - pad, hi + pad],
        points: [{ id: 'p', x: p - 1, color: COL.ink, draggable: true, on: F.f, snap: 0.05 }],
        draw: (g, s) => { g.fn(F.f, COL.f, 2.5); g.tangent(F.f, s.points.p.x, COL.tan, 1.5); return `x = ${fmt(s.points.p.x, 2)} · f′(x) = ${fmt(dfdx(F.f, s.points.p.x), 2)}`; } }),
      check: api => Math.abs(api.get().p - q) < 0.06,
      expected: { get: () => ({ p: q }) },
      hints: ['극소점에서는 접선이 수평이고, 왼쪽은 내리막, 오른쪽은 오르막입니다.', '골짜기 바닥을 찾으세요.'],
      solution: `$f'(x) = 3${fac(p)}${fac(q)}$ 의 부호가 $x = ${q}$ 에서 $- \\to +$ 로 바뀌므로 극소점은 $x = ${q}$ 입니다.`,
    };
  },
];

export default {
  id: 'c1u5-01',
  title: '증가·감소와 극값',
  skill: 'c1u5.extrema',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>등산로의 높이 그래프만 보고 "여기가 봉우리"라고 말하려면 무엇을 확인해야 할까요? 길이 평평한(기울기 0) 곳은 언제나 봉우리나 골짜기일까요?</p>' },
    { kind: 'explore', title: '기울기의 부호표',
      html: `<p>곡선 위의 검은 점을 끌어 보세요. 파란색 접선의 기울기가 $f'(x)$ 입니다. 아래 띠는 $f'$ 의 부호를 색으로 칠한 <b>부호표</b>입니다. 띠의 색이 바뀌는 곳과 봉우리·골짜기를 비교해 보세요. "평평하지만 극값 아님" 함수도 꼭 보세요.</p>`,
      mount: el => { curKey = 'cubic'; return createGraph(el, { state: { which: 'cubic', showD: false },
        points: [{ id: 'p', x: -1.8, color: COL.ink, draggable: true, on: x => FUNCS[curKey].f(x) }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="showD"> 도함수 f′(x) 그래프</label>`,
        view: s => { if (s.which !== curKey) { curKey = s.which; s.points.p.x = FUNCS[curKey].x[0] + 0.4; } return { x: FUNCS[curKey].x, y: FUNCS[curKey].y }; },
        draw: extDraw }); } },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">$f' > 0$ 인 구간에서 $f$ 는 증가하고, $f' < 0$ 인 구간에서 감소한다. 극값은 $f'$ 의 <b>부호가 바뀌는</b> 곳에서 생긴다.</p>
        <ul><li>${term('임계점', 'critical point')}: $f'(c) = 0$ 이거나 $f'(c)$ 가 존재하지 않는 점. 극값의 <b>후보</b>입니다.</li>
        <li>${term('1계 도함수 판정법', 'first derivative test')}: 임계점 $c$ 에서 $f'$ 의 부호가
          <ul><li>$+ \\to -$ 이면 ${term('극대', 'local maximum')}, $- \\to +$ 이면 ${term('극소', 'local minimum')}</li>
          <li>바뀌지 않으면 극값이 아님 (예: $x^3$ 의 $x = 0$)</li></ul></li>
        <li>극대·극소는 "그 근처에서" 가장 높고 낮다는 뜻입니다. 전체에서 가장 큰 값(최댓값)과는 다를 수 있습니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^3 - 3x^2 - 9x + 5$ 의 증가·감소 구간과 극값을 구하라.',
        '$f\'(x) = 3x^2 - 6x - 9 = 3(x + 1)(x - 3)$. 임계점 $x = -1, 3$.',
        '부호표: $x < -1$ 에서 $+$, $-1 < x < 3$ 에서 $-$, $x > 3$ 에서 $+$.',
        '증가: $(-\\infty, -1]$, $[3, \\infty)$ · 감소: $[-1, 3]$.',
        '$x = -1$ 에서 $+ \\to -$: 극댓값 $f(-1) = -1 - 3 + 9 + 5 = 10$. $x = 3$ 에서 $- \\to +$: 극솟값 $f(3) = 27 - 27 - 27 + 5 = -22$.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 손실 지형의 임계점',
      html: `<ul><li><b>경사하강법은 임계점에서 멈춘다</b>: 업데이트 $w \\leftarrow w - \\eta L'(w)$ 는 $L'(w) = 0$ 이면 움직이지 않습니다. 그곳이 극소인지, 극대인지, 평평한 곳인지 경사하강법 자신은 모릅니다.</li>
        <li><b>고차원에서는 안장점이 대부분</b>: 다변수에서는 어떤 방향으로는 오르막, 다른 방향으로는 내리막인 ${term('안장점', 'saddle point')}이 생깁니다. 신경망 손실 지형의 임계점은 대부분 극소가 아니라 안장점이라는 연구가 있고, 1차원의 "$x^3$ 의 평평한 점"이 그 축소판입니다. 잡음 있는 SGD와 모멘텀이 이런 곳을 빠져나가는 데 도움이 됩니다.</li>
        <li><b>미분 불가능한 임계점</b>: ReLU $\\max(0, x)$ 의 $x = 0$ 처럼 $f'$ 이 없는 점도 임계점입니다. 프레임워크는 이런 점에서 기울기를 약속된 값(보통 0)으로 정해 계산합니다.</li></ul>` },
    { kind: 'rigor', title: '페르마 정리와 판정법의 근거',
      html: `<p><b>페르마 정리.</b> $f$ 가 내부의 점 $c$ 에서 극대(또는 극소)이고 $f'(c)$ 가 존재하면 $f'(c) = 0$.</p>
        <p><b>증명(극대).</b> $c$ 근처에서 $f(c + h) \\le f(c)$. $h > 0$ 이면 $\\frac{f(c + h) - f(c)}{h} \\le 0$ 이므로 우극한 $f'(c) \\le 0$. $h < 0$ 이면 몫이 $\\ge 0$ 이므로 좌극한 $f'(c) \\ge 0$. 둘이 같아야 하므로 $f'(c) = 0$. ∎</p>
        <p><b>증가 판정.</b> $(a, b)$ 에서 $f' > 0$ 이고 $x_1 < x_2$ 이면, 평균값 정리로 $f(x_2) - f(x_1) = f'(\\xi)(x_2 - x_1) > 0$.</p>
        <p><b>1계 도함수 판정.</b> $c$ 의 왼쪽에서 $f' > 0$, 오른쪽에서 $f' < 0$ 이면 $f$ 는 왼쪽에서 증가해 $c$ 에 이르고 오른쪽에서 감소하므로 근처의 모든 $x$ 에 대해 $f(x) \\le f(c)$. 주의: 역 "$f'(c) = 0 \\Rightarrow$ 극값"은 거짓 ($x^3$).</p>` },
  ],
  practice: { count: 6, generators },
};
