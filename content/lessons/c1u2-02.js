// C1-U2 도함수: 정의와 기본 규칙 · 레슨 2: 도함수의 정의와 미분가능성
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const poly = ts => ts.filter(([c]) => c).map(([c, v], i) => (c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v).join('') || '0';
const shift = c => (c < 0 ? `x + ${-c}` : `x - ${c}`); // "x - c"

// 확대 렌즈: 매끄러운 점은 확대하면 직선, 꺾인 점은 끝까지 꺾여 있다
const ZF = {
  smooth: { label: '매끄러운 곡선', f: x => 0.5 * x * x - 0.5 * x + 0.5 },
  abs: { label: '꺾인 점 |x − 1|', f: x => Math.abs(x - 1) },
  cbrt: { label: '수직 접선 ∛(x − 1)', f: x => Math.cbrt(x - 1) },
  jump: { label: '점프', f: x => (x < 1 ? 0.5 * x : 0.5 * x + 1) },
};

function zoomDraw(g, s) {
  const F = ZF[s.which], a = s.a, fa = F.f(a);
  if (s.which === 'cbrt') { // 수직에 가까운 부분은 g.fn이 끊으므로 x = 1 + y³ 로 매개변수 곡선을 그린다
    const [y0, y1] = g.Y, n = 400;
    for (let i = 0; i < n; i++) { const p = y0 + (y1 - y0) * i / n, q = y0 + (y1 - y0) * (i + 1) / n; g.segment(1 + p ** 3, p, 1 + q ** 3, q, COL.f, 3); }
  } else g.fn(F.f, COL.f, 3);
  g.dot(a, fa, COL.df, 5);
  const h = 1e-6, L = (fa - F.f(a - h)) / h, R = (F.f(a + h) - fa) / h; // 한쪽 미분계수(좌·우)
  const show = v => (Math.abs(v) > 1e3 ? '∞ (발산)' : fmt(v, 3));
  const ok = Math.abs(L - R) < 1e-3 && Math.abs(L) < 1e3;
  return `확대 배율 ×${fmt(10 ** s.z, 0)}<br>
    좌미분계수 ≈ <b>${show(L)}</b> · 우미분계수 ≈ <b>${show(R)}</b><br>
    ${ok ? `<i class="ic ok"></i>미분가능: $f'(${fmt(a, 2)}) = ${fmt(L, 3)}$` : '<i class="ic bad"></i>이 점에서 미분 불가능'}`;
}

// 차분몫 함수 D_h(x) = (f(x+h) - f(x))/h 가 h → 0 일 때 f′(x)로 다가간다
function dqDraw(g, s) {
  const f = x => x ** 3 / 3 - x, df = x => x * x - 1, h = s.h;
  g.fn(f, COL.f, 2.5);
  g.fn(df, 'rgba(192,105,46,0.35)', 6);
  g.fn(x => (f(x + h) - f(x)) / h, COL.df, 2, [6, 4]);
  return `<span style="color:${COL.f}">$f(x) = \\frac{x^3}{3} - x$</span><br>
    <span style="color:${COL.df}">점선: $\\dfrac{f(x + ${fmt(h, 2)}) - f(x)}{${fmt(h, 2)}}$</span><br>
    <span class="muted">굵은 연한 주황 = $f'(x) = x^2 - 1$</span>`;
}

const generators = [
  rng => { // 정의로 미분계수
    const p = nonzero(rng, -3, 3), q = randInt(rng, -5, 5), r = randInt(rng, -5, 5), a = randInt(rng, -3, 3);
    const ans = 2 * p * a + q;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `도함수의 정의 $f'(a) = \\displaystyle\\lim_{h\\to0}\\frac{f(a+h) - f(a)}{h}$ 를 이용해 $f(x) = ${poly([[p, 'x^2'], [q, 'x'], [r, '']])}$ 의 $f'(${a})$ 를 구하세요.`,
      hints: [`$f(${a} + h) - f(${a})$ 를 전개하면 상수항 ${r}은 지워집니다.`, `$\\dfrac{f(${a}+h) - f(${a})}{h} = ${poly([[2 * p * a + q, ''], [p, 'h']])}$`],
      solution: `$\\dfrac{${p}\\left(2\\cdot(${a})\\,h + h^2\\right) ${q ? `${q < 0 ? '-' : '+'} ${Math.abs(q)}h` : ''}}{h} = ${poly([[2 * p * a + q, ''], [p, 'h']])} \\to ${ans}$`,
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
    const c = nonzero(rng, -3, 3), k = randInt(rng, 0, 3);
    const tex = [`|${shift(c)}|`, `\\sqrt[3]{${shift(c)}}`, `\\begin{cases} x & x < ${c} \\\\ x + 2 & x \\ge ${c} \\end{cases}`, `(${shift(c)})^2`][k];
    const choices = [`$x = ${c}$`, `$x = ${-c}$`, '$x = 0$', '모든 실수에서 미분가능'];
    const ans = k === 3 ? 3 : 0;
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f(x) = ${tex}$ 가 미분 불가능한 점은?`,
      hints: ['꺾인 점, 수직 접선, 불연속(점프)이 있는 곳에서 미분이 안 됩니다.', `$x = ${c}$ 근처를 확대해 본다고 상상하세요.`],
      solution: [`$x = ${c}$ 에서 꺾여 있어 좌미분계수 $-1$ ≠ 우미분계수 $1$ 입니다.`, `$x = ${c}$ 에서 접선이 수직이 되어 기울기가 무한대로 발산합니다.`, `$x = ${c}$ 에서 불연속(점프)이므로 미분 불가능합니다.`, `$f'(x) = 2(${shift(c)})$ 로 모든 점에서 정의됩니다. 매끄러운 포물선입니다.`][k],
    };
  },
  rng => { // 조각 함수의 연속·미분가능
    const a = randInt(rng, -2, 2), kind = randInt(rng, 0, 2);
    const m = kind === 0 ? 2 * a : 2 * a + pick(rng, [-2, -1, 1, 2]);
    const b = a * a - m * a + (kind === 2 ? pick(rng, [-2, -1, 1, 2]) : 0);
    const choices = ['연속이고 미분가능', '연속이지만 미분 불가능 (꺾임)', '불연속 (따라서 미분 불가능)'];
    return {
      kind: 'choice', choices, answer: String(kind), expected: String(kind),
      prompt: `$f(x) = \\begin{cases} x^2 & x < ${a} \\\\ ${poly([[m, 'x'], [b, '']])} & x \\ge ${a} \\end{cases}$ 는 $x = ${a}$ 에서?`,
      hints: [`먼저 연속인지: 왼쪽 높이 $(${a})^2 = ${a * a}$ 와 오른쪽 높이 $${m * a + b}$ 를 비교하세요.`, `연속이면 기울기를 비교: 왼쪽 $2x = ${2 * a}$, 오른쪽 ${m}.`],
      solution: kind === 2 ? `높이가 ${a * a} ≠ ${m * a + b} 로 달라 불연속입니다. 불연속이면 미분가능할 수 없습니다.`
        : kind === 1 ? `높이는 ${a * a}로 같지만(연속) 기울기가 왼쪽 ${2 * a}, 오른쪽 ${m}로 달라 꺾입니다.`
        : `높이 ${a * a}, 기울기 ${2 * a}가 모두 같아 매끄럽게 이어집니다.`,
    };
  },
];

export default {
  id: 'c1u2-02',
  title: '도함수의 정의와 미분가능성',
  skill: 'c1u2.derivative-definition',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>매끄러운 곡선의 한 점을 현미경으로 계속 확대하면 무엇이 보일까요? 그리고 $y = |x|$ 의 뾰족한 꼭짓점을 확대하면요? 둘 다 결국 "직선"처럼 보일까요?</p>' },
    { kind: 'explore', title: '확대하면 직선이 되는가',
      html: '<p>함수를 고르고 확대 배율을 올려 보세요. 주황 점의 위치 $a$도 움직여 보세요. <b>확대할수록 직선처럼 펴지는 점</b>과 <b>끝까지 꺾여 있는 점</b>의 차이를 보세요.</p>',
      mount: el => createGraph(el, { x: [-1, 3], y: [-1.5, 2.5], state: { which: 'smooth', a: 1, z: 0 },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(ZF).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row">a <input type="range" min="0" max="2" step="0.05" data-s="a"><b data-out="a"></b></label>
          <label class="row">확대 <input type="range" min="0" max="3" step="0.05" data-s="z"></label>`,
        view: s => { const w = 2 / 10 ** s.z, fa = ZF[s.which].f(s.a); return { x: [s.a - w, s.a + w], y: [fa - 0.75 * w, fa + 0.75 * w] }; },
        draw: zoomDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('도함수', 'derivative')} $f'$은 각 점 $x$에 그 점의 접선 기울기를 대응시키는 <b>새 함수</b>이고, 그 극한이 존재하는 점에서 $f$는 ${term('미분가능', 'differentiable')}하다.</p>
        <p>$$f'(x) = \\lim_{h\\to0}\\frac{f(x+h) - f(x)}{h} \\qquad \\left(\\text{표기: } f'(x),\\ \\frac{dy}{dx},\\ \\frac{d}{dx}f(x)\\right)$$</p>
        <ul><li>미분가능 = 확대하면 직선처럼 보인다(${term('국소 선형성', 'local linearity')}).</li>
        <li>미분 불가능한 세 경우: <b>꺾인 점</b>(좌·우 기울기가 다름), <b>수직 접선</b>(기울기가 발산), <b>불연속</b>.</li>
        <li>미분가능하면 반드시 연속입니다. 하지만 연속이라고 미분가능하지는 않습니다($|x|$).</li></ul>` },
    { kind: 'explore', title: '도함수는 함수다: 차분몫 그래프가 f′로 수렴',
      html: '<p>모든 $x$에서 할선 기울기를 한꺼번에 계산해 그린 것이 주황 점선입니다. $h$를 0 쪽으로 밀면 점선이 연한 주황 곡선 $f\'(x)$ 에 달라붙습니다.</p>',
      mount: el => createGraph(el, { x: [-3, 3], y: [-3, 5], state: { h: 1.5 },
        controls: '<label class="row">h <input type="range" min="0.01" max="2" step="0.01" data-s="h"><b data-out="h"></b></label>', draw: dqDraw }) },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = \\dfrac1x$ 의 도함수를 정의로 구하라.',
        '$f(x+h) - f(x) = \\dfrac{1}{x+h} - \\dfrac1x = \\dfrac{x - (x+h)}{x(x+h)} = \\dfrac{-h}{x(x+h)}$',
        '$h$로 나누면 $\\dfrac{-1}{x(x+h)}$. 이제 $h$를 0으로 보내도 분모가 0이 되지 않습니다($x \\ne 0$).',
        '$f\'(x) = \\lim_{h\\to0}\\dfrac{-1}{x(x+h)} = -\\dfrac{1}{x^2}$. 어느 점에서든 기울기가 음수: 그래프가 항상 내려갑니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: ReLU는 0에서 미분 불가능하다',
      html: `<ul><li>가장 많이 쓰는 활성함수 $\\mathrm{ReLU}(x) = \\max(0, x)$ 는 $x = 0$ 에서 꺾여 있습니다. 좌미분계수 0, 우미분계수 1. 탐험의 $|x - 1|$ 과 같은 상황입니다.</li>
        <li>그래도 학습이 되는 이유: 입력이 <b>정확히</b> 0일 확률은 거의 없고, 프레임워크는 관례로 $\\mathrm{ReLU}'(0) = 0$ 을 씁니다. 수학적으로는 $[0, 1]$ 사이의 어떤 값이든 고를 수 있는 ${term('부분기울기', 'subgradient')}입니다.</li>
        <li>L1 정규화 $\\lambda|w|$ 도 $w = 0$ 에서 꺾여 있습니다. 바로 그 꺾임 덕분에 많은 가중치가 정확히 0이 되는 <b>희소성</b>이 생깁니다.</li></ul>` },
    { kind: 'rigor', title: '미분가능하면 연속이다',
      html: `<p><b>정리.</b> $f$가 $a$에서 미분가능하면 $a$에서 연속이다.</p>
        <p><b>증명.</b> $h \\ne 0$ 일 때 $f(a+h) - f(a) = \\dfrac{f(a+h) - f(a)}{h}\\cdot h$. $h \\to 0$ 이면 앞의 인수는 $f'(a)$ 로, 뒤의 인수는 0으로 가므로 곱은 $f'(a)\\cdot 0 = 0$. 즉 $\\lim_{h\\to0} f(a+h) = f(a)$. ∎</p>
        <p><b>한쪽 미분계수.</b> $f'_-(a) = \\lim_{h\\to0^-}\\frac{f(a+h) - f(a)}{h}$, $f'_+(a) = \\lim_{h\\to0^+}\\frac{f(a+h) - f(a)}{h}$. $f'(a)$ 가 존재 $\\iff$ 둘 다 존재하고 같다. $|x|$ 는 $f'_-(0) = -1 \\ne 1 = f'_+(0)$.</p>
        <p><b>국소 선형성의 정확한 뜻.</b> $f$가 $a$에서 미분가능 $\\iff$ 어떤 수 $m$에 대해 $f(a+h) = f(a) + mh + o(h)$ (오차가 $h$보다 빨리 0으로 감). 이때 $m = f'(a)$ 이고, 직선 $f(a) + m h$ 가 $f$의 <b>최선의 일차 근사</b>입니다. 다변수에서는 이 형태가 미분의 정의가 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
