// C1-U4 도함수의 응용 · 레슨 2: 관련 변화율 (AI★)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const LAD = 5;
let gen = 0;

/** 길이 L 사다리 장면: 벽(x = 0), 바닥(y = 0), 발 (x, 0), 꼭대기 (0, y) */
function ladderScene(g, x, L, r, long = true) {
  const y = Math.sqrt(Math.max(0, L * L - x * x)), dy = y > 1e-9 ? -x / y * r : -Infinity;
  g.rect(-0.25 * L / 5, 0, 0.25 * L / 5, L * 1.05, 'rgba(29,36,51,0.15)');
  g.segment(0, 0, 0, L * 1.05, COL.ink, 2.5);
  g.segment(-0.25 * L / 5, 0, L * 1.45, 0, COL.ink, 2.5);
  g.segment(x, 0, 0, y, '#8a5a2b', 6);
  const k = 0.6 * L / 5;
  g.arrow(x, 0.08 * L / 5, x + r * k, 0.08 * L / 5, COL.sec, 3);
  g.arrow(0.1 * L / 5, y, 0.1 * L / 5, y + Math.max(-3 * L / 5, dy * k), COL.df, 3);
  g.dot(x, 0, COL.sec, 6); g.dot(0, y, COL.df, 6);
  if (long) { g.text(x / 2, -0.02, 'x', COL.sec); g.text(-0.05, y / 2, 'y', COL.df); }
  return { y, dy };
}

const generators = [
  rng => { // 사다리
    const [x, y, L] = pick(rng, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), r = pick(rng, [0.5, 1, 2, 3]);
    const ans = -x * r / y;
    return {
      kind: 'numeric', answer: ans, tol: 0.01, expected: ans.toFixed(4),
      check: s => Math.abs(num(s) - ans) < 0.01,
      prompt: `길이 ${L} m 사다리의 발이 벽에서 ${r} m/s 로 멀어지고 있습니다. 발이 벽에서 ${x} m 떨어진 순간, 꼭대기 높이의 변화율 $\\frac{dy}{dt}$ 는? <span class="muted">(m/s, 내려가면 음수, 분수 가능)</span>`,
      hints: [`$x^2 + y^2 = ${L * L}$ 을 $t$ 로 미분하면 $2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0$`, `그 순간 $y = \\sqrt{${L * L} - ${x * x}} = ${y}$`],
      solution: `$\\dfrac{dy}{dt} = -\\dfrac{x}{y}\\dfrac{dx}{dt} = -\\dfrac{${x}}{${y}}\\cdot ${r} = ${fmt(ans, 4)}$ m/s`,
    };
  },
  rng => { // 원형 물결
    const r = pick(rng, [2, 3, 4, 5, 10]), dr = pick(rng, [1, 2, 3, 0.5]), k = 2 * r * dr;
    return {
      kind: 'numeric', answer: k, tol: 1e-6, expected: String(k),
      prompt: `연못에 퍼지는 원형 물결의 반지름이 ${dr} cm/s 로 커집니다. 반지름이 ${r} cm 인 순간 넓이의 변화율은 $\\frac{dA}{dt} = k\\pi$ cm²/s 입니다. $k$ 는?`,
      hints: ['$A = \\pi r^2$ 을 $t$ 로 미분하세요. $r$ 도 $t$ 의 함수입니다.', '$\\frac{dA}{dt} = 2\\pi r\\frac{dr}{dt}$'],
      solution: `$\\dfrac{dA}{dt} = 2\\pi\\cdot ${r}\\cdot ${dr} = ${k}\\pi$`,
    };
  },
  rng => { // 풍선
    const r = pick(rng, [1, 2, 3, 5]), ans = pick(rng, [0.25, 0.5, 1, 2]), K = 4 * r * r * ans;
    return {
      kind: 'numeric', answer: ans, tol: 1e-3, expected: String(ans),
      check: s => Math.abs(num(s) - ans) < 1e-3,
      prompt: `구 모양 풍선에 공기를 $${K === 1 ? '' : K}\\pi$ cm³/s 로 넣고 있습니다. 반지름이 ${r} cm 인 순간 반지름의 변화율 $\\frac{dr}{dt}$ 는? <span class="muted">(cm/s)</span>`,
      hints: ['$V = \\frac43\\pi r^3$ 이므로 $\\frac{dV}{dt} = 4\\pi r^2\\frac{dr}{dt}$', `$${K === 1 ? '' : K}\\pi = 4\\pi\\cdot ${r * r}\\cdot\\frac{dr}{dt}$`],
      solution: `$\\dfrac{dr}{dt} = \\dfrac{${K === 1 ? '' : K}\\pi}{4\\pi\\cdot ${r * r}} = ${ans}$ cm/s`,
    };
  },
  rng => { // 개념 선택
    const cases = [
      { q: '사다리 발이 <b>일정한 속력</b>으로 벽에서 멀어질 때, 꼭대기가 내려오는 속력은?', choices: ['점점 빨라진다', '점점 느려진다', '일정하다'], ans: 0, why: '$|\\frac{dy}{dt}| = \\frac{x}{y}\\frac{dx}{dt}$ 에서 $x$ 는 커지고 $y$ 는 작아지므로 점점 빨라집니다.' },
      { q: '사다리 꼭대기가 내려오는 속력이 발의 속력과 같아지는 순간은?', choices: ['$x = y$ (45° 기울기)', '$x = 2y$', '$y = 2x$'], ans: 0, why: '$\\frac{x}{y} = 1$, 즉 $x = y$ 일 때입니다.' },
      { q: '원의 넓이가 <b>일정한 비율</b> $\\frac{dA}{dt} = c$ 로 늘 때, 반지름이 커지는 속력은?', choices: ['점점 빨라진다', '점점 느려진다', '일정하다'], ans: 1, why: '$\\frac{dr}{dt} = \\frac{c}{2\\pi r}$ 이므로 $r$ 이 커질수록 느려집니다.' },
      { q: '관련 변화율 문제에서 가장 먼저 할 일은?', choices: ['변수 사이의 관계식(방정식)을 세운다', '주어진 순간의 숫자를 먼저 대입한다', '답의 부호부터 정한다'], ans: 0, why: '숫자를 먼저 넣으면 변하는 양이 상수가 되어 미분하면 0이 됩니다. 관계식 → $t$ 로 미분 → 대입 순서입니다.' },
    ];
    const c = pick(rng, cases);
    return {
      kind: 'choice', choices: c.choices, answer: String(c.ans), expected: String(c.ans),
      prompt: c.q,
      hints: ['관계식을 $t$ 로 미분한 식을 보고, 어떤 양이 커지고 작아지는지 따져 보세요.'],
      solution: c.why,
    };
  },
  rng => { // 그림 조작: 두 속력이 같아지는 위치
    const L = pick(rng, [5, 10, 13]), W = 1.6 * L, H = W * 9 / 13;
    return {
      kind: 'manipulate',
      prompt: `길이 ${L} 사다리의 발(주황 점)을 끌어, 꼭대기가 내려오는 속력이 발이 미끄러지는 속력과 <b>같아지는</b> 위치에 놓으세요.`,
      mount: el => createGraph(el, { width: 390, height: 270, x: [-0.1 * L, W - 0.1 * L], y: [-0.06 * L, H - 0.06 * L],
        points: [{ id: 'x', x: 0.25 * L, color: COL.sec, draggable: true, on: () => 0, min: 0.05 * L, max: 0.99 * L, hidden: true }],
        draw: (g, s) => { const x = s.points.x.x, { y, dy } = ladderScene(g, x, L, 1, false); g.dot(x, 0, COL.sec, 7); return `x = ${fmt(x, 2)}, y = ${fmt(y, 2)}<br>dx/dt = 1, dy/dt = ${fmt(dy, 3)}`; } }),
      check: api => Math.abs(api.get().x - L / Math.SQRT2) < 0.04 * L,
      expected: { get: () => ({ x: L / Math.SQRT2 }) },
      hints: ['$\\left|\\frac{dy}{dt}\\right| = \\frac{x}{y}\\left|\\frac{dx}{dt}\\right|$', '$\\frac{x}{y} = 1$ 인 곳, 즉 사다리가 45°로 기운 곳입니다.'],
      solution: `$x = y = \\dfrac{${L}}{\\sqrt2} \\approx ${fmt(L / Math.SQRT2, 2)}$ 에서 두 속력이 같습니다.`,
    };
  },
];

export default {
  id: 'c1u4-02',
  title: '관련 변화율',
  skill: 'c1u4.related-rates',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>벽에 기댄 5 m 사다리의 발을 일정한 속력으로 벽에서 잡아당깁니다. 꼭대기는 벽을 따라 내려오는데, 내려오는 속력도 일정할까요? 아니면 빨라지거나 느려질까요?</p>' },
    { kind: 'explore', title: '미끄러지는 사다리',
      html: `<p>"재생"을 누르거나 바닥의 주황 점(사다리 발)을 끌어 보세요. 주황 화살표는 발의 속도 $\\frac{dx}{dt}$, 빨간 화살표는 꼭대기의 속도 $\\frac{dy}{dt}$ 입니다. 발의 속도는 그대로인데 빨간 화살표는 어떻게 변하나요?</p>`,
      mount: el => createGraph(el, { x: [-0.6, 7.2], y: [-0.3, 5.1], state: { r: 1 },
        points: [{ id: 'x', x: 1.5, color: COL.sec, draggable: true, on: () => 0, min: 0.3, max: 4.95, hidden: true }],
        controls: `<label class="row">발의 속도 dx/dt <input type="range" min="0.2" max="2" step="0.1" data-s="r"> <span data-out="r"></span> m/s</label>
          <div class="row"><button class="primary" data-act="play">▶ 재생</button><button data-act="reset">처음으로</button></div>`,
        actions: {
          play: api => { const my = ++gen, x0 = api.state.points.x.x, dur = Math.max(300, (4.95 - x0) / api.state.r * 1000); api.animate(u => { if (my === gen) api.state.points.x.x = x0 + (4.95 - x0) * u; }, dur); },
          reset: api => { gen++; api.state.points.x.x = 1.5; api.redraw(); },
        },
        draw: (g, s) => {
          const x = s.points.x.x, { y, dy } = ladderScene(g, x, LAD, s.r);
          g.dot(x, 0, COL.sec, 7);
          return `x = ${fmt(x, 2)} m, y = ${fmt(y, 2)} m<br><span style="color:${COL.sec}">dx/dt = ${fmt(s.r, 2)}</span> · <span style="color:${COL.df}">dy/dt = −(x/y)·dx/dt = <b>${fmt(dy, 2)}</b></span> m/s`;
        } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">변하는 양들이 하나의 식으로 묶여 있으면, 그 식을 시간 $t$ 로 미분해 변화율끼리의 관계를 얻는다. 이것이 ${term('관련 변화율', 'related rates')}이다.</p>
        <ol><li>그림을 그리고 변하는 양에 이름을 붙입니다 ($x(t), y(t)$).</li>
        <li>변수 사이의 관계식을 세웁니다: $x^2 + y^2 = 25$.</li>
        <li>양변을 $t$ 로 미분합니다(${term('음함수 미분', 'implicit differentiation')} + 연쇄 법칙): $2x\\dfrac{dx}{dt} + 2y\\dfrac{dy}{dt} = 0$.</li>
        <li><b>그다음에</b> 주어진 순간의 값을 대입해 모르는 변화율을 구합니다: $\\dfrac{dy}{dt} = -\\dfrac{x}{y}\\dfrac{dx}{dt}$.</li></ol>
        <p>숫자를 먼저 대입하면 변하는 양이 상수로 굳어 버려 미분 결과가 틀어집니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: 5 m 사다리의 발이 1 m/s 로 벽에서 멀어진다. 발이 벽에서 3 m 일 때 꼭대기는 얼마나 빨리 내려오는가?',
        '관계식: $x^2 + y^2 = 25$.',
        '$t$ 로 미분: $2x\\,x\' + 2y\\,y\' = 0$.',
        '그 순간 $x = 3$ 이면 $y = 4$. 대입: $2\\cdot3\\cdot1 + 2\\cdot4\\cdot y\' = 0 \\Rightarrow y\' = -\\dfrac34$ m/s.',
        '같은 방법으로 $x = 4$ 이면 $y\' = -\\frac43$: 발이 멀어질수록 꼭대기는 점점 빨리 내려옵니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 역전파와 기울기 흐름은 관련 변화율이다',
      html: `<ul><li><b>역전파</b>: 신경망은 $w \\to z = wx + b \\to a = \\sigma(z) \\to L$ 처럼 양들이 사슬로 묶인 계산 그래프입니다. "$w$ 가 변할 때 $L$ 은 얼마나 빨리 변하나?"를 연쇄 법칙 $\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial a}\\frac{\\partial a}{\\partial z}\\frac{\\partial z}{\\partial w}$ 으로 구하는 것이 바로 관련 변화율입니다.</li>
        <li><b>기울기 흐름</b>: 학습률을 아주 작게 한 경사하강법은 연속 시간 $\\frac{dw}{dt} = -L'(w)$ 로 볼 수 있습니다. 그러면 관련 변화율로 $\\frac{dL}{dt} = L'(w)\\frac{dw}{dt} = -L'(w)^2 \\le 0$: 손실은 <b>절대 늘지 않습니다</b>. 경사하강법이 왜 작동하는지에 대한 가장 짧은 설명입니다.</li></ul>` },
    { kind: 'rigor', title: '왜 미분해도 되는가, 그리고 모형의 한계',
      html: `<p>$x(t), y(t)$ 가 미분 가능하고 모든 $t$ 에서 $x(t)^2 + y(t)^2 = 25$ 이면, 좌변은 $t$ 의 함수로서 상수이므로 도함수가 0이다. 연쇄 법칙 $\\frac{d}{dt}x(t)^2 = 2x(t)x'(t)$ 로 $2xx' + 2yy' = 0$.</p>
        <p>$y \\ne 0$ 이어야 $y' = -\\frac{x}{y}x'$ 로 풀 수 있습니다. $y \\to 0^+$ 이면 $|y'| \\to \\infty$ 가 되는데, 실제 사다리는 그 전에 벽에서 떨어집니다. "꼭대기가 벽에 붙어 있다"는 가정이 깨진 것이지 수학이 틀린 것은 아닙니다. 모형의 가정이 성립하는 범위를 확인하는 습관이 필요합니다.</p>` },
  ],
  practice: { count: 6, generators },
};
