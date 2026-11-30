// C1-U8 적분의 응용 · 레슨 2: 곡선 사이의 넓이
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };

// 탐험: f(x) = x + 2 (직선), g(x) = x² (포물선), 교점 x = -1, 2
const f = x => x + 2, g2 = x => x * x;
const D = x => x + 2 - x * x;
const Dint = x => x * x / 2 + 2 * x - x ** 3 / 3; // ∫(f - g)

function betweenDraw(g, s) {
  let a = s.points.a.x, b = s.points.b.x;
  if (a > b) [a, b] = [b, a];
  g.fillBetween(x => Math.max(f(x), g2(x)), x => g2(x), a, b, COL.area);       // f 가 위인 부분: 파랑
  g.fillBetween(x => g2(x), x => Math.min(f(x), g2(x)), a, b, COL.neg);        // g 가 위인 부분: 빨강
  g.fn(f, COL.f, 2.5); g.fn(g2, COL.ddf, 2.5);
  g.text(2.4, f(2.4) + 0.2, 'f', COL.f); g.text(2.2, g2(2.2) - 0.2, 'g', COL.ddf);
  const m = s.points.m?.x ?? (a + b) / 2; // 세로 띠
  g.segment(m, g2(m), m, f(m), COL.sec, 3);
  // ∫|f - g|: 교점 -1, 2 에서 나눔
  const cuts = [a, ...[-1, 2].filter(c => c > a && c < b), b];
  let abs = 0;
  for (let i = 0; i + 1 < cuts.length; i++) abs += Math.abs(Dint(cuts[i + 1]) - Dint(cuts[i]));
  return `$\\int_a^b (f - g)\\,dx = ${fmt(Dint(b) - Dint(a), 3)}$<br>
    두 곡선 사이 넓이 $\\int_a^b |f - g|\\,dx = $ <b>${fmt(abs, 3)}</b><br>
    <span style="color:${COL.sec}">띠의 높이 $f - g = ${fmt(D(m), 3)}$</span><br>
    <span class="muted">빨간 부분은 $g$ 가 위에 있어 $f - g < 0$ 입니다.</span>`;
}

const generators = [
  rng => { // y = x² 와 y = cx 사이: c³/6
    const c = randInt(rng, 1, 5);
    return {
      kind: 'numeric', answer: c ** 3 / 6, expected: fracStr(c ** 3, 6), check: near(c ** 3 / 6),
      prompt: `두 곡선 $y = x^2$ 과 $y = ${c === 1 ? '' : c}x$ 로 둘러싸인 영역의 넓이는? <span class="muted">(분수 가능)</span>`,
      hints: [`교점: $x^2 = ${c === 1 ? '' : c}x$ 에서 $x = 0, ${c}$.`, `그 사이에서는 직선이 위: $\\int_0^{${c}} (${c === 1 ? '' : c}x - x^2)\\,dx$`],
      solution: `$\\left[\\frac{${c}}{2}x^2 - \\frac13x^3\\right]_0^{${c}} = \\frac{${c ** 3}}{2} - \\frac{${c ** 3}}{3} = ${fracTex(c ** 3, 6)}$`,
    };
  },
  rng => { // y = s² - x² 와 y = x² - s² 사이: 8s³/3
    const s = randInt(rng, 1, 3), s2 = s * s;
    return {
      kind: 'numeric', answer: 8 * s ** 3 / 3, expected: fracStr(8 * s ** 3, 3), check: near(8 * s ** 3 / 3),
      prompt: `두 곡선 $y = ${s2} - x^2$ 과 $y = x^2 - ${s2}$ 로 둘러싸인 영역의 넓이는? <span class="muted">(분수 가능)</span>`,
      hints: [`교점: $${s2} - x^2 = x^2 - ${s2}$ 에서 $x = \\pm ${s}$.`, `위 − 아래 $= 2(${s2} - x^2)$ 를 $-${s}$ 부터 ${s} 까지 적분합니다(짝함수라 $2\\int_0^{${s}}$ 로 계산해도 됨).`],
      solution: `$\\int_{-${s}}^{${s}} 2(${s2} - x^2)\\,dx = 4\\left[${s2}x - \\frac{x^3}{3}\\right]_0^{${s}} = 4\\left(${s ** 3} - \\frac{${s ** 3}}{3}\\right) = ${fracTex(8 * s ** 3, 3)}$`,
    };
  },
  rng => { // 식 세우기
    const c = randInt(rng, 2, 4);
    const ok = `\\int_0^{${c}} (${c}x - x^2)\\,dx`;
    const opts = shuffle(rng, [ok, `\\int_0^{${c}} (x^2 - ${c}x)\\,dx`, `\\int_0^{${c * c}} (${c}x - x^2)\\,dx`, `\\int_{-${c}}^{${c}} (${c}x - x^2)\\,dx`]);
    const ans = String(opts.indexOf(ok));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: `$y = x^2$ 과 $y = ${c}x$ 로 둘러싸인 영역의 넓이를 나타내는 식은?`,
      mount: el => createGraph(el, { width: 340, height: 260, x: [-1, c + 1], y: [-1, c * c + 2],
        draw: gr => { gr.fillBetween(x => c * x, x => x * x, 0, c); gr.fn(x => x * x, COL.ddf, 2.5); gr.fn(x => c * x, COL.f, 2.5); return ''; } }),
      hints: ['적분 구간은 두 곡선의 교점 사이입니다.', '피적분함수는 (위 곡선) − (아래 곡선) 입니다.'],
      solution: `교점은 $x = 0, ${c}$ 이고 그 사이에서 $${c}x \\ge x^2$ 이므로 $${ok}$.`,
    };
  },
  rng => { // 끝 b 를 끌어 넓이 맞추기: f = 1 + x/2, g = 1 - x/2, 넓이 b²/2
    const b0 = pick(rng, [1, 1.5, 2, 2.5, 3]), T = b0 * b0 / 2;
    const fu = x => 1 + x / 2, fl = x => 1 - x / 2;
    return {
      kind: 'manipulate',
      prompt: `주황 점 $b$ 를 끌어 $y = 1 + \\frac x2$ 와 $y = 1 - \\frac x2$ 사이, $0 \\le x \\le b$ 부분의 넓이가 $${T}$ 가 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.5, 3.8], y: [-1.2, 3.2],
        points: [{ id: 'b', x: 0.5, on: () => -1, color: COL.sec, draggable: true, min: 0, max: 3.5, snap: 0.25, label: 'b' }],
        draw: (g, s) => { const b = s.points.b.x; g.fillBetween(fu, fl, 0, b); g.fn(fu, COL.f, 2.5); g.fn(fl, COL.ddf, 2.5); g.vline(b, COL.sec, 1); return `넓이 = <b>${fmt(b * b / 2, 4)}</b>`; } }),
      check: api => Math.abs(api.get().b ** 2 / 2 - T) < 1e-6,
      expected: { get: () => ({ b: b0 }) },
      hints: ['위 − 아래 $= x$ 입니다.', `$\\int_0^b x\\,dx = \\frac{b^2}{2} = ${T}$`],
      solution: `$\\frac{b^2}{2} = ${T}$ 이므로 $b = ${b0}$.`,
    };
  },
];

export default {
  id: 'c1u8-02',
  title: '곡선 사이의 넓이',
  skill: 'c1u8.area-between',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>직선 $y = x + 2$ 와 포물선 $y = x^2$ 이 두 점에서 만나 렌즈 모양 영역을 만듭니다. 정적분은 "곡선과 $x$축 사이"의 넓이였는데, 이번에는 <b>$x$축이 없는 두 곡선 사이</b>입니다. 어떻게 구할까요? 영역의 일부가 $x$축 아래로 내려가면 문제가 될까요?</p>` },
    { kind: 'explore', title: '세로 띠를 쌓아 넓이 만들기',
      html: `<p>주황 점 $a$, 보라 점 $b$ 로 구간을 바꾸고, 빨간 점으로 세로 띠의 위치를 옮겨 보세요. 띠의 높이는 언제나 (위 곡선) − (아래 곡선) 입니다. 구간을 교점 $-1, 2$ 바깥까지 넓히면 $\\int (f - g)$ 와 실제 넓이가 달라지는 이유를 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 3.2], y: [-1, 7],
        points: [{ id: 'a', x: -1, on: () => -0.6, color: COL.sec, draggable: true, label: 'a' }, { id: 'b', x: 2, on: () => -0.6, color: COL.tan, draggable: true, label: 'b' },
          { id: 'm', x: 0.5, on: x => x + 2, color: COL.df, draggable: true }],
        draw: betweenDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">두 곡선 사이의 넓이는 높이가 (위 − 아래)인 얇은 세로 띠를 쌓은 것이다: $\\displaystyle A = \\int_a^b \\big(f(x) - g(x)\\big)\\,dx$ ($f \\ge g$ 일 때).</p>
        <ol><li>그래프를 그리고 ${term('교점', 'intersection point')}을 구해 적분 구간을 정합니다.</li>
        <li>각 구간에서 어느 쪽이 위인지 확인합니다. 위아래가 바뀌면 구간을 나누거나 $\\int_a^b |f - g|\\,dx$ 로 씁니다.</li>
        <li>$x$축 위인지 아래인지는 상관없습니다. 높이 $f - g$ 는 두 곡선을 함께 위아래로 옮겨도 그대로이기 때문입니다.</li></ol>
        <p>곡선이 $x = h(y)$ 꼴이면 가로 띠로 $\\int_c^d (\\text{오른쪽} - \\text{왼쪽})\\,dy$ 를 쓰는 편이 쉬울 때도 있습니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $y = x + 2$ 와 $y = x^2$ 으로 둘러싸인 넓이를 구하라.',
        '교점: $x^2 = x + 2 \\Rightarrow (x - 2)(x + 1) = 0 \\Rightarrow x = -1, 2$.',
        '그 사이에서 직선이 위에 있습니다(예: $x = 0$ 에서 $2 > 0$).',
        '$\\displaystyle A = \\int_{-1}^{2} (x + 2 - x^2)\\,dx = \\left[\\tfrac{x^2}{2} + 2x - \\tfrac{x^3}{3}\\right]_{-1}^{2} = \\tfrac{10}{3} - \\left(-\\tfrac76\\right) = \\tfrac92$.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 두 분포 사이의 넓이',
      html: `<ul><li>두 확률밀도 $p, q$ 의 ${term('총변동 거리', 'total variation distance')} $\\frac12\\int |p(x) - q(x)|\\,dx$ 는 두 곡선 사이 넓이의 절반입니다. 생성 모델이 데이터 분포에 얼마나 가까운지 재는 기본 척도 중 하나입니다.</li>
        <li>분류기의 ROC 곡선 아래 넓이(AUC)도 정적분이고, 두 모델의 ROC 곡선 사이 넓이는 성능 차이를 한 숫자로 요약합니다.</li></ul>` },
    { kind: 'rigor', title: '왜 위 − 아래인가',
      html: `<p>$[a, b]$ 에서 $f \\ge g$ 라 하자. 상수 $K$ 를 충분히 크게 잡아 $g + K \\ge 0$ 이 되게 두 곡선을 위로 올려도 영역의 넓이는 변하지 않는다(평행이동). 이제 두 곡선 모두 $x$축 위에 있으므로</p>
        $$A = \\int_a^b (f + K)\\,dx - \\int_a^b (g + K)\\,dx = \\int_a^b (f - g)\\,dx$$
        <p>$K$ 가 상쇄되어 $x$축의 위치와 무관한 공식이 됩니다. ∎ 위아래가 바뀌는 경우에는 구간별로 적용하면 $\\int_a^b |f - g|\\,dx$ 가 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
