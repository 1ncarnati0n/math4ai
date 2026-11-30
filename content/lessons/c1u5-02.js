// C1-U5 함수 분석 · 레슨 2: 오목·볼록과 변곡점 (AI★)
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const fac = c => (c ? `(x ${sgn(-c)})` : 'x'); // (x - c), c = 0 이면 x
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략
const co = k => (k === 1 ? '' : k === -1 ? '-' : k);
const d2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const UP = '#2fb36b', DOWN = '#f08c1a'; // 아래로 볼록 = 초록, 위로 볼록 = 주황

const FUNCS = {
  cubic: { name: '삼차: (x³ − 3x)/2', f: x => (x ** 3 - 3 * x) / 2, infl: [0], x: [-2.6, 2.6], y: [-3, 3] },
  quartic: { name: '사차: x⁴/12 − x²/2', f: x => x ** 4 / 12 - x * x / 2, infl: [-1, 1], x: [-3.4, 3.4], y: [-1.6, 3.1] },
  sin: { name: 'sin x', f: Math.sin, infl: [0, Math.PI, -Math.PI], x: [-4.5, 4.5], y: [-2, 2] },
  x4: { name: 'x⁴ (f″(0) = 0 이지만 변곡점 아님)', f: x => x ** 4 / 4, infl: [], x: [-2.2, 2.2], y: [-0.6, 2.4] },
};
let curKey = 'cubic';

function concDraw(g, s) {
  const F = FUNCS[curKey], [x0, x1] = g.X, n = 90;
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, c = d2(F.f, (a + b) / 2);
    g.fn(F.f, Math.abs(c) < 1e-6 ? COL.f : c > 0 ? UP : DOWN, 3, null, a, b);
  }
  for (const c of F.infl) { g.dot(c, F.f(c), COL.tan, 6, true); g.text(c, F.f(c), '변곡점', COL.tan, 12); }
  const x = s.points.p.x, m = dfdx(F.f, x), k = d2(F.f, x);
  g.line(x, F.f(x), m, COL.tan, 1.8);
  if (s.showDD) g.fn(x => d2(F.f, x), COL.df, 1.8, [6, 4]);
  const kind = Math.abs(k) < 0.01 ? 'f″ ≈ 0' : k > 0 ? `<b style="color:${UP}">아래로 볼록</b>: 접선이 곡선 <b>아래</b>, 기울기가 커지는 중` : `<b style="color:${DOWN}">위로 볼록</b>: 접선이 곡선 <b>위</b>, 기울기가 작아지는 중`;
  return `x = ${fmt(x, 2)} · f′(x) = ${fmt(m, 3)} · f″(x) = ${fmt(k, 3)}<br>${kind}`;
}

const generators = [
  rng => { // 삼차함수의 변곡점
    const a = pick(rng, [1, -1, 2]), k = randInt(rng, -3, 3), c = randInt(rng, -5, 5), d = randInt(rng, -5, 5), b = -3 * a * k;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$f(x) = ${co(a)}x^3 ${mono(b, 'x^2')} ${mono(c, 'x')} ${d ? sgn(d) : ''}$ 의 변곡점의 $x$ 좌표는?`,
      hints: ['변곡점은 $f\'\'$ 의 부호가 바뀌는 곳입니다.', `$f''(x) = ${6 * a}x ${b ? sgn(2 * b) : ''}$`],
      solution: `$f''(x) = ${6 * a}x ${b ? sgn(2 * b) : ''} = 0 \\Rightarrow x = ${k}$. 일차식이라 그 앞뒤로 부호가 바뀝니다.`,
    };
  },
  rng => { // 2계 도함수 판정
    const k = randInt(rng, 1, 3), type = randInt(rng, 0, 2), e = randInt(rng, -4, 4);
    let tex, c, why;
    if (type < 2) { c = type === 0 ? -k : k; tex = `x^3 - ${3 * k * k}x`; why = `$f'(${c}) = 0$, $f''(${c}) = 6\\cdot(${c}) = ${6 * c}$ ${c < 0 ? '< 0 → 위로 볼록 → 극대' : '> 0 → 아래로 볼록 → 극소'}`; }
    else { c = e; tex = `${fac(c)}^4`; why = `$f'(${c}) = f''(${c}) = 0$ 이라 2계 판정법으로는 알 수 없습니다. (실제로는 극소지만, $${fac(c)}^3$ 처럼 극값이 아닌 경우도 $f'' = 0$ 입니다.)`; }
    const choices = ['극대', '극소', '2계 도함수 판정법으로는 판정할 수 없다'];
    return {
      kind: 'choice', choices, answer: String(type), expected: String(type),
      prompt: `$f(x) = ${tex}$ 는 임계점 $x = ${c}$ 에서 $f''(${c})$ 의 부호로 판정하면?`,
      hints: ['$f\'(c) = 0$ 일 때 $f\'\'(c) < 0$ 이면 극대, $f\'\'(c) > 0$ 이면 극소, $f\'\'(c) = 0$ 이면 판정 불가.'],
      solution: why,
    };
  },
  rng => { // f''(x0)
    const a = pick(rng, [1, -1, 2]), b = randInt(rng, -3, 3), c = randInt(rng, -4, 4), x0 = randInt(rng, -2, 2);
    const v = 12 * a * x0 * x0 + 6 * b * x0 + 2 * c;
    return {
      kind: 'numeric', answer: v, expected: String(v),
      prompt: `$f(x) = ${co(a)}x^4 ${mono(b, 'x^3')} ${mono(c, 'x^2')} + 7x$ 에 대해 $f''(${x0})$ 은?`,
      hints: ['두 번 미분합니다.', `$f''(x) = ${12 * a}x^2 ${b ? sgn(6 * b) + 'x' : ''} ${c ? sgn(2 * c) : ''}$`],
      solution: `$f''(${x0}) = ${12 * a}(${x0})^2 + (${6 * b})(${x0}) + (${2 * c}) = ${v}$. ${v > 0 ? '양수이므로 그 근처는 아래로 볼록' : v < 0 ? '음수이므로 그 근처는 위로 볼록' : ''}`,
    };
  },
  rng => { // 구간의 볼록성
    const a = pick(rng, [1, -1]), k = randInt(rng, -3, 3), side = randInt(rng, 0, 1), b = -3 * a * k;
    const pos = (side === 1) === (a > 0); // f'' = 6a(x - k): 오른쪽이고 a>0 이면 양수
    const ans = pos ? 0 : 1;
    const choices = ['아래로 볼록 (f″ > 0)', '위로 볼록 (f″ < 0)'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f(x) = ${co(a)}x^3 ${mono(b, 'x^2')}$ 의 그래프는 구간 $${side ? `(${k}, \\infty)` : `(-\\infty, ${k})`}$ 에서?`,
      hints: [`$f''(x) = ${6 * a}x ${b ? sgn(2 * b) : ''} = ${6 * a}${fac(k)}$`],
      solution: `이 구간에서 $f'' = ${6 * a}${fac(k)}$ 은 ${pos ? '양수' : '음수'}이므로 ${choices[ans]} 입니다.`,
    };
  },
  rng => { // 그림 조작: 변곡점
    const k = randInt(rng, -2, 2), c = pick(rng, [-3, -2, 2, 3]);
    const f = x => (x - k) ** 3 / 2 + c * (x - k) / 2, X = [k - 2.5, k + 2.5];
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const y = f(X[0] + 5 * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pad = (hi - lo) * 0.1;
    return {
      kind: 'manipulate',
      prompt: `곡선 위의 점을 끌어 <b>변곡점</b>(굽은 방향이 바뀌는 점)에 놓으세요. (이번에는 볼록성 색칠 없이 찾아보세요.)`,
      mount: el => createGraph(el, { width: 380, height: 280, x: X, y: [lo - pad, hi + pad],
        points: [{ id: 'p', x: k + 1.6, color: COL.ink, draggable: true, on: f, snap: 0.05 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); g.tangent(f, s.points.p.x, COL.tan, 1.5); return `x = ${fmt(s.points.p.x, 2)} · 접선 기울기 = ${fmt(dfdx(f, s.points.p.x), 2)}`; } }),
      check: api => Math.abs(api.get().p - k) < 0.06,
      expected: { get: () => ({ p: k }) },
      hints: ['점을 움직이며 접선 기울기를 보세요. 변곡점에서 기울기는 가장 크거나 가장 작아집니다.', '곡선이 접선을 "뚫고 지나가는" 점입니다.'],
      solution: `$f''(x) = 3${fac(k)}$ 의 부호가 $x = ${k}$ 에서 바뀌므로 변곡점은 $x = ${k}$ 입니다.`,
    };
  },
];

export default {
  id: 'c1u5-02',
  title: '오목·볼록과 변곡점',
  skill: 'c1u5.concavity',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>운전대를 왼쪽으로 꺾었다가 오른쪽으로 꺾는 S자 도로를 생각해 보세요. 어느 한 순간에는 운전대가 정확히 가운데 있습니다. 함수 그래프에서 그 순간은 무엇으로 알아볼 수 있을까요?</p>' },
    { kind: 'explore', title: '휘는 방향과 접선',
      html: `<p>곡선은 <b style="color:${UP}">아래로 볼록</b>(컵 모양 ∪)인 곳은 초록, <b style="color:${DOWN}">위로 볼록</b>(모자 모양 ∩)인 곳은 주황으로 칠해져 있습니다. 점을 끌며 접선이 곡선의 위에 있는지 아래에 있는지, 접선 기울기 $f'$ 이 커지는지 작아지는지 보세요.</p>`,
      mount: el => { curKey = 'cubic'; return createGraph(el, { state: { which: 'cubic', showDD: false },
        points: [{ id: 'p', x: -1.5, color: COL.ink, draggable: true, on: x => FUNCS[curKey].f(x) }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="showDD"> 이계도함수 f″(x) 그래프</label>`,
        view: s => { if (s.which !== curKey) { curKey = s.which; s.points.p.x = FUNCS[curKey].x[0] * 0.6; } return { x: FUNCS[curKey].x, y: FUNCS[curKey].y }; },
        draw: concDraw }); } },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">$f'' > 0$ 이면 기울기가 커지므로 그래프는 ${term('아래로 볼록', 'convex')}(∪)하고, $f'' < 0$ 이면 ${term('위로 볼록', 'concave')}(∩)하다. 볼록성이 바뀌는 점이 ${term('변곡점', 'inflection point')}이다.</p>
        <ul><li>아래로 볼록하면 접선이 곡선 아래에, 위로 볼록하면 접선이 곡선 위에 있습니다.</li>
        <li>변곡점 후보는 $f''(x) = 0$ 이거나 $f''$ 이 없는 점이지만, <b>부호가 실제로 바뀌어야</b> 변곡점입니다 ($x^4$ 의 $x = 0$ 은 아님).</li>
        <li>${term('2계 도함수 판정법', 'second derivative test')}: $f'(c) = 0$ 이고 $f''(c) > 0$ 이면 극소(컵의 바닥), $f''(c) < 0$ 이면 극대(모자의 꼭대기), $f''(c) = 0$ 이면 판정 불가.</li>
        <li>용어 주의: AI·최적화 분야에서 말하는 "convex 함수"는 우리말 교과서의 <b>아래로 볼록</b>입니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^4 - 4x^3$ 의 볼록성과 변곡점을 구하라.',
        '$f\'(x) = 4x^3 - 12x^2$, $f\'\'(x) = 12x^2 - 24x = 12x(x - 2)$.',
        '$f\'\'$ 의 부호: $x < 0$ 에서 $+$, $0 < x < 2$ 에서 $-$, $x > 2$ 에서 $+$.',
        '아래로 볼록: $(-\\infty, 0)$, $(2, \\infty)$ · 위로 볼록: $(0, 2)$. 부호가 바뀌는 $x = 0, 2$ 에서 변곡점 $(0, 0)$, $(2, -16)$.',
        '덤: 임계점 $x = 3$ ($f\' = 4x^2(x - 3)$)에서 $f\'\'(3) = 36 > 0$ 이므로 극소, 극솟값 $f(3) = -27$.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 볼록한 손실, 곡률, 뉴턴 방법',
      html: `<ul><li><b>볼록 손실의 축복</b>: 손실이 (아래로) 볼록하면 극소가 곧 최소이고, 적당한 학습률의 경사하강법은 반드시 최솟값에 도착합니다. 선형 회귀의 평균제곱오차, 로지스틱 회귀의 교차 엔트로피가 볼록입니다. 반면 신경망의 손실은 볼록하지 않아 시작점과 학습 과정에 따라 다른 곳에 도착합니다.</li>
        <li><b>곡률 = 이계도함수</b>: $f''$ 이 크면 골짜기가 좁고 가파릅니다. 경사하강법의 안전한 학습률은 $\\eta < 2/f''$ 이었습니다. 다변수에서는 이계도함수를 모은 헤세 행렬이 이 역할을 합니다.</li>
        <li><b>뉴턴 방법</b>: 곡률을 알면 걸음을 곡률로 나눠 $x \\leftarrow x - \\dfrac{f'(x)}{f''(x)}$ 로 갈 수 있습니다. 2차 함수라면 한 걸음에 최솟값에 도착합니다. 큰 모델에서는 헤세 행렬이 너무 커서 대신 Adam처럼 곡률을 대략 흉내 내는 방법을 씁니다.</li></ul>` },
    { kind: 'code', title: '경사하강법 vs 뉴턴 방법',
      html: '<p>1차원 로지스틱 회귀 모양의 볼록 손실 $f(x) = \\log(1 + e^x) - 0.7x$ 의 최솟값($x^* = \\ln\\frac{0.7}{0.3}$)을 두 방법으로 찾습니다.</p>',
      code: `import numpy as np

sig = lambda x: 1 / (1 + np.exp(-x))
df  = lambda x: sig(x) - 0.7               # f'(x)
d2f = lambda x: sig(x) * (1 - sig(x))      # f''(x) > 0 : 아래로 볼록
x_star = np.log(0.7 / 0.3)

x0 = 0.0          # -3.0 으로 바꿔 보세요: 곡률이 거의 0인 곳에서는 뉴턴 걸음이 너무 커져 발산합니다
lr = 2.0
x_gd, x_nt = x0, x0
print(f" k   경사하강(lr={lr}) 오차    뉴턴 오차")
for k in range(8):
    print(f"{k:2d}   {abs(x_gd - x_star):.2e}            {abs(x_nt - x_star):.2e}")
    x_gd = x_gd - lr * df(x_gd)
    x_nt = x_nt - df(x_nt) / d2f(x_nt)` },
    { kind: 'rigor', title: '볼록의 정의와 2계 판정법의 증명',
      html: `<p><b>정의.</b> $f$ 가 구간 $I$ 에서 (아래로) 볼록 $\\iff$ 모든 $x, y \\in I$, $t \\in [0, 1]$ 에 대해 $f(tx + (1 - t)y) \\le tf(x) + (1 - t)f(y)$: 두 점을 잇는 현이 그래프 위에 있다.</p>
        <p><b>정리.</b> $f''$ 이 존재하면: $f$ 가 $I$ 에서 볼록 $\\iff$ $I$ 에서 $f'' \\ge 0$ $\\iff$ 모든 접선이 그래프 아래에 있다: $f(x) \\ge f(a) + f'(a)(x - a)$.</p>
        <p><b>볼록이면 극소 = 최소.</b> $f'(c) = 0$ 이면 접선 부등식에서 $f(x) \\ge f(c)$ 가 모든 $x$ 에 대해 성립한다. ∎</p>
        <p><b>2계 도함수 판정법.</b> $f'(c) = 0$, $f''(c) > 0$ 이면 $f''(c) = \\lim_{h\\to0}\\frac{f'(c + h)}{h} > 0$ 이므로, 0에 가까운 $h$ 에 대해 $f'(c + h)$ 는 $h$ 와 부호가 같다: $c$ 의 왼쪽에서 $f' < 0$, 오른쪽에서 $f' > 0$. 1계 판정법으로 극소. ∎</p>` },
  ],
  practice: { count: 6, generators },
};
