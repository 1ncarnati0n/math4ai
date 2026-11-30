// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 3: 음함수 미분
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
// 분수("-3/4")나 소수 입력을 숫자로
const toNum = s => { const t = String(s).replace(/\s+/g, '').replace('−', '-'); if (t.includes('/')) { const [a, b] = t.split('/'); return parseFloat(a) / parseFloat(b); } return parseFloat(t); };
const near = (v, tol = 1e-3) => s => Math.abs(toNum(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return q / g === 1 ? String(p / g) : `${p / g}/${q / g}`; };
const fracTex = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? String(p) : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`; };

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
  let prev = C.param(0, s);
  for (let i = 1; i <= 240; i++) { const q = C.param(2 * Math.PI * i / 240, s); g.segment(prev[0], prev[1], q[0], q[1], COL.f, 2.5); prev = q; }
  const n = C.num(P.x, P.y), d = C.den(P.x, P.y);
  const vertical = Math.abs(d) < 1e-3;
  if (vertical) g.vline(P.x, COL.tan, 2, null); else g.line(P.x, P.y, n / d, COL.tan, 2);
  return `$${C.tex(s)}$<br>P = (${fmt(P.x, 2)}, ${fmt(P.y, 2)})<br>
    $${C.deriv}$<br>
    <span style="color:${COL.tan}">기울기 $y' = ${vertical ? '\\text{수직}' : fmt(n / d, 3)}$</span><br>
    <span class="muted">같은 $x$에 점이 두 개라도, 점 $(x, y)$ 를 알면 기울기가 정해집니다.</span>`;
}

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

const generators = [
  rng => { // 원 위의 점에서 접선 기울기
    const [a, b, r] = pick(rng, TRIPLES), sx = pick(rng, [1, -1]), sy = pick(rng, [1, -1]);
    const x = sx * a, y = sy * b;
    return {
      kind: 'numeric', answer: -x / y, check: near(-x / y), expected: frac(-x, y),
      prompt: `원 $x^2 + y^2 = ${r * r}$ 위의 점 $(${x}, ${y})$ 에서 접선의 기울기 $\\dfrac{dy}{dx}$ 는? <span class="muted">(분수 가능, 예: <code>-3/4</code>)</span>`,
      hints: ['양변을 $x$로 미분합니다. $y$는 $x$의 함수이므로 $y^2$ 의 미분은 연쇄법칙으로 $2y\\,y\'$.', '$2x + 2y\\,y\' = 0 \\Rightarrow y\' = -\\dfrac{x}{y}$'],
      solution: `$y' = -\\dfrac{x}{y} = -\\dfrac{${x}}{${y}} = ${fracTex(-x, y)}$. (반지름 기울기 $\\frac{y}{x}$ 와 곱하면 $-1$: 접선은 반지름에 수직)`,
    };
  },
  rng => { // x² + xy + y² = c
    const a = randInt(rng, -1, 3), b = pick(rng, [1, 2]), c = a * a + a * b + b * b;
    const p = -(2 * a + b), q = a + 2 * b;
    return {
      kind: 'numeric', answer: p / q, check: near(p / q), expected: frac(p, q),
      prompt: `곡선 $x^2 + xy + y^2 = ${c}$ 위의 점 $(${a}, ${b})$ 에서 $\\dfrac{dy}{dx}$ 는? <span class="muted">(분수 가능)</span>`,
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
      kind: 'choice', choices: choices.map(c => `$${c}$`), answer: String(ans), expected: String(ans),
      prompt: `$${E.eq}$ 에서 음함수 미분으로 구한 $\\dfrac{dy}{dx}$ 는?`,
      hints: ['양변을 $x$로 미분하고, $y$가 들어간 항에는 연쇄법칙으로 $y\'$ 를 붙이세요.', '마지막에 $y\'$ 에 대해 정리합니다.'],
      solution: `양변을 미분해 $y'$ 에 대해 풀면 $\\dfrac{dy}{dx} = ${E.d}$`,
    };
  },
  rng => { // 조작: 원 위에서 기울기가 k인 점 (위쪽 반원)
    const k = pick(rng, [1, -1, 0, 0.75, -0.75, 2, -2]);
    const R = 3, yT = R / Math.sqrt(1 + k * k), xT = -k * yT;
    return {
      kind: 'manipulate',
      prompt: `원 $x^2 + y^2 = 9$ 위의 점 P를 끌어서 <b>위쪽 반원($y > 0$)</b>에서 접선 기울기가 $${k}$ 가 되게 하세요.`,
      mount: el => createGraph(el, { width: 320, height: 320, x: [-4, 4], y: [-4, 4],
        points: [{ id: 'P', x: 0.8, y: -2.9, color: COL.f, label: 'P', draggable: true }],
        draw: (g, s) => {
          const P = s.points.P, t = Math.atan2(P.y, P.x); P.x = R * Math.cos(t); P.y = R * Math.sin(t);
          let prev = [R, 0];
          for (let i = 1; i <= 160; i++) { const q = [R * Math.cos(2 * Math.PI * i / 160), R * Math.sin(2 * Math.PI * i / 160)]; g.segment(prev[0], prev[1], q[0], q[1], COL.f, 2.5); prev = q; }
          if (Math.abs(P.y) < 1e-3) { g.vline(P.x, COL.tan, 2, null); return '기울기 = 수직'; }
          g.line(P.x, P.y, -P.x / P.y, COL.tan, 2);
          return `기울기 $-x/y$ = <b>${fmt(-P.x / P.y, 2)}</b>`;
        } }),
      // 기울기 대신 접선 각도로 비교(약 ±3°): k가 커도 허용 폭이 일정하다
      check: api => { const P = api.state.points.P; return P.y > 0 && Math.abs(Math.atan(-P.x / P.y) - Math.atan(k)) < 0.05; },
      expected: { get: () => ({ P: xT }), state: { points: { P: { x: xT, y: yT } } } },
      hints: ['$y\' = -\\dfrac{x}{y}$ 입니다. 기울기가 양수이려면 $x$와 $y$의 부호가 달라야 합니다.', `$x = ${-k}\\,y$ 인 점을 찾으세요.`],
      solution: `$-\\dfrac{x}{y} = ${k}$ 이므로 $x = ${-k}y$. 원에 대입하면 $y = \\dfrac{3}{\\sqrt{1 + ${k * k}}} \\approx ${fmt(yT, 2)}$, $x \\approx ${fmt(xT, 2)}$`,
    };
  },
];

export default {
  id: 'c1u3-03',
  title: '음함수 미분',
  skill: 'c1u3.implicit',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>원 $x^2 + y^2 = 25$ 는 $y = f(x)$ 꼴의 함수가 아닙니다(한 $x$에 $y$가 두 개). 그래도 원 위의 점 $(3, 4)$ 에서 접선은 분명히 그릴 수 있습니다. $y$를 $x$에 대해 풀지 않고 그 기울기를 구할 수 있을까요?</p>' },
    { kind: 'explore', title: '곡선 위를 돌며 접선 기울기 보기',
      html: '<p>점 P를 끌어 곡선 위를 한 바퀴 돌려 보세요. 접선이 수평이 되는 곳과 수직이 되는 곳은 각각 기울기 공식의 분자와 분모가 0이 되는 곳입니다.</p>',
      mount: el => createGraph(el, { width: 440, height: 440, x: [-3.5, 3.5], y: [-3.5, 3.5], state: { which: 'circle', r: 2.5 },
        points: [{ id: 'P', x: 1.5, y: 2, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">곡선 <select data-s="which">${Object.entries(CURVES).map(([k, C]) => `<option value="${k}">${C.label}</option>`).join('')}</select></label>
          <label class="row">r (원) <input type="range" min="1" max="3" step="0.1" data-s="r"></label>`,
        draw: curveDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('음함수 미분', 'implicit differentiation')}: $y$를 "$x$의 어떤 함수"로 여기고 등식 양변을 $x$로 미분한다. $y$가 들어간 항에는 연쇄법칙으로 $y'$ 이 붙는다.</p>
        <p>$$\\frac{d}{dx}\\big(y^2\\big) = 2y\\cdot\\frac{dy}{dx}, \\qquad \\frac{d}{dx}\\big(xy\\big) = y + x\\frac{dy}{dx}$$</p>
        <ul><li>등식이 곡선 위에서 항상 성립하므로, 곡선을 따라 움직일 때 양변의 변화율도 같아야 합니다.</li>
        <li>결과 $y'$ 에는 보통 $x$와 $y$가 모두 들어 있습니다. 점의 좌표 둘 다 알아야 기울기가 정해집니다.</li>
        <li>분모가 0인 점에서는 접선이 수직이 되고, 거기서는 $y$를 $x$의 함수로 (국소적으로도) 쓸 수 없습니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $x^2 + y^2 = 25$ 위의 점 $(3, 4)$ 에서 접선의 방정식을 구하라.',
        '양변을 $x$로 미분: $2x + 2y\\,y\' = 0$.',
        '$y\' = -\\dfrac{x}{y}$. 점 $(3, 4)$ 에서 $y\' = -\\dfrac34$.',
        '접선: $y - 4 = -\\dfrac34(x - 3)$, 즉 $y = -\\dfrac34 x + \\dfrac{25}{4}$. 검산: 위쪽 반원 $y = \\sqrt{25 - x^2}$ 를 직접 미분해도 $-\\frac{x}{\\sqrt{25 - x^2}} = -\\frac34$.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 풀지 않고 미분하기 (암시적 층)',
      html: `<ul><li><b>Deep Equilibrium Model</b>은 층을 무한히 쌓는 대신 고정점 방정식 $z = f(z, x)$ 를 풀어 출력 $z^*$ 를 얻습니다. $z^*$ 를 $x$에 대한 식으로 쓸 수 없지만, 이 등식을 음함수 미분하면 $\\frac{dz^*}{dx}$ 를 구할 수 있어 수천 번의 반복을 역전파할 필요가 없습니다.</li>
        <li><b>최적화 결과를 미분하기</b>: 하이퍼파라미터 최적화나 메타러닝에서는 "학습이 끝난 가중치 $w^*(\\lambda)$"를 $\\lambda$로 미분해야 합니다. 최적 조건 $\\nabla_w L(w^*, \\lambda) = 0$ 을 음함수 미분하는 것이 표준 방법입니다.</li>
        <li>그 수학적 근거가 아래의 ${term('음함수 정리', 'implicit function theorem')}입니다.</li></ul>` },
    { kind: 'rigor', title: '음함수 정리',
      html: `<p><b>정리 (2변수).</b> $F(x, y)$ 가 연속적으로 미분가능하고, $F(a, b) = 0$, $\\dfrac{\\partial F}{\\partial y}(a, b) \\ne 0$ 이면, $a$ 근처에서 $F(x, g(x)) = 0$, $g(a) = b$ 를 만족하는 미분가능한 함수 $g$가 유일하게 존재하고 $$g'(x) = -\\frac{\\partial F/\\partial x}{\\partial F/\\partial y}.$$</p>
        <p>도함수 공식은 $F(x, g(x)) = 0$ 을 다변수 연쇄법칙으로 미분한 $F_x + F_y\\,g' = 0$ 에서 나옵니다. 원 $F = x^2 + y^2 - 25$ 이면 $-\\frac{2x}{2y}$. 조건 $F_y \\ne 0$ 이 깨지는 곳 ($y = 0$, 원의 양 끝)에서는 접선이 수직이고, 그 근처에서 원은 $y = g(x)$ 꼴의 그래프가 아닙니다. 탐험에서 본 그대로입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
