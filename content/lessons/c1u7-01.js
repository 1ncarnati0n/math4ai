// C1-U7 미분방정식 · 레슨 1: 미분방정식과 기울기장
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { createSlopeField, drawField } from '../../js/viz/slope-field.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const P = v => (v < 0 ? `(${v})` : String(v));

// 탐험용 방정식
const EQS = {
  grow: { tex: "y' = y", F: (x, y) => y },
  xonly: { tex: "y' = x", F: x => x },
  xmy: { tex: "y' = x - y", F: (x, y) => x - y },
  logi: { tex: "y' = y(2 - y)", F: (x, y) => y * (2 - y) },
  circ: { tex: "y' = -x / y", F: (x, y) => -x / y },
};

function fieldInfo(g, s, info) {
  const E = EQS[s.which];
  return `$${E.tex}$<br>초기점 $(${fmt(info.x0, 2)}, ${fmt(info.y0, 2)})$<br>그 점의 기울기 $= ${fmt(info.slope, 3)}$<br>
    <span class="muted">빈 곳을 클릭하거나 주황 점을 끌어 초기점을 바꾸세요.</span>`;
}

// 연습 문제용: 기울기장 그림만 (정답 맞히기)
const PICK = [
  { tex: "y' = y", F: (x, y) => y },
  { tex: "y' = x", F: x => x },
  { tex: "y' = -y", F: (x, y) => -y },
  { tex: "y' = x + y", F: (x, y) => x + y },
  { tex: "y' = -x", F: x => -x },
  { tex: "y' = 1", F: () => 1 },
];

const generators = [
  rng => { // 한 점에서의 기울기
    const a = nonzero(rng, -3, 3), b = nonzero(rng, -3, 3), x0 = randInt(rng, -3, 3), y0 = randInt(rng, -3, 3);
    const m = a * x0 + b * y0;
    return {
      kind: 'numeric', answer: m, expected: String(m),
      prompt: `미분방정식 $y' = ${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y$ 의 해 곡선이 점 $(${x0}, ${y0})$ 을 지난다. 그 점에서 해 곡선의 기울기는?`,
      hints: ['미분방정식은 "각 점에서의 기울기 규칙"입니다. 해를 몰라도 기울기는 바로 계산됩니다.', `$x = ${x0}$, $y = ${y0}$ 를 우변에 넣으세요.`],
      solution: `$y' = (${a})(${x0}) + (${b})(${y0}) = ${m}$`,
    };
  },
  rng => { // 기울기장 보고 방정식 고르기
    const opts = shuffle(rng, PICK).slice(0, 4), k = randInt(rng, 0, 3), E = opts[k];
    return {
      kind: 'choice', choices: opts.map(o => `$${o.tex}$`), answer: String(k), expected: String(k),
      prompt: '아래 기울기장에 해당하는 미분방정식은?',
      mount: el => createGraph(el, { width: 360, height: 300, x: [-3, 3], y: [-2.5, 2.5], draw: g => { drawField(g, E.F, { width: 360, height: 300, density: 15, color: COL.f }); return ''; } }),
      hints: ['선분의 기울기가 $x$ 에만 따라 바뀌는지(세로줄마다 같음), $y$ 에만 따라 바뀌는지(가로줄마다 같음) 보세요.', '$x$축 위($y = 0$)나 $y$축 위($x = 0$)의 선분이 수평인지도 확인하세요.'],
      solution: `$${E.tex}$: ${E.tex === "y' = 1" ? '모든 선분이 기울기 1로 평행합니다.' : E.tex.includes('x + y') ? '직선 $y = -x$ 위에서 수평이고 오른쪽 위로 갈수록 가팔라집니다.' : E.tex.includes('x') ? '같은 세로줄의 선분은 모두 평행하고, $y$축 위에서 수평입니다.' : '같은 가로줄의 선분은 모두 평행하고, $x$축 위에서 수평입니다.'}`,
    };
  },
  rng => { // 해인지 확인
    const k = pick(rng, [2, 3, -1, -2]), C = pick(rng, [2, 3, 5]), K = k === -1 ? '-' : String(k);
    const ok = `y = ${C}e^{${k === -1 ? '-' : k}x}`;
    const bad = [`y = e^{${k === -1 ? '-' : k}x} + ${C}`, `y = ${C}e^{x}`, `y = ${k === -1 ? '-' : k}x^{2}`];
    const opts = shuffle(rng, [ok, ...bad]), ans = String(opts.indexOf(ok));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: `다음 중 미분방정식 $y' = ${k === -1 ? '-' : k}y$ 의 해는?`,
      hints: [`보기를 미분해서 $y'$ 와 $${K}y$ 가 같은지 직접 확인하세요.`],
      solution: `$y = ${C}e^{${K}x}$ 이면 $y' = ${C * k}e^{${K}x} = ${K}\\cdot ${C}e^{${K}x} = ${K}y$ ✓. 다른 보기는 상수항이 남거나 지수가 맞지 않습니다.`,
    };
  },
  rng => { // 초기점 끌어 목표점 지나게: y' = x, 해 y = x²/2 + C
    const x1 = pick(rng, [-2, 2]), C0 = pick(rng, [-1, -0.5, 0.5, 1, 1.5]), y1 = x1 * x1 / 2 + C0;
    return {
      kind: 'manipulate',
      prompt: `기울기장은 $y' = x$ 입니다. $y$축 위의 주황 초기점을 위아래로 끌어 해 곡선이 점 $(${x1}, ${y1})$ 을 지나게 하세요.`,
      mount: el => {
        const api = createSlopeField(el, { width: 380, height: 300, x: [-3, 3], y: [-3, 4], F: x => x, density: 15, clickToMove: false,
          start: { x: 0, y: -2.5, min: 0, max: 0, snap: 0.5 },
          draw: (g, s, info) => { g.dot(x1, y1, COL.sec, 6); g.text(x1, y1, `(${x1}, ${y1})`, COL.sec); return `초기값 $y(0) = ${fmt(info.y0, 2)}$`; } });
        return { get: () => ({ y0: api.state.points.p.y }) };
      },
      check: api => Math.abs(api.get().y0 - C0) < 1e-6,
      expected: { get: () => ({ y0: C0 }) },
      hints: ['$y\' = x$ 의 해는 $y = \\frac12x^2 + C$ 꼴이고, $C = y(0)$ 입니다.', `$\\frac12(${x1})^2 + C = ${y1}$`],
      solution: `$2 + C = ${y1}$ 이므로 $y(0) = C = ${C0}$.`,
    };
  },
];

export default {
  id: 'c1u7-01',
  title: '미분방정식과 기울기장',
  skill: 'c1u7.slope-field',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>어떤 함수 $y(x)$ 에 대해 아는 것은 "<b>모든 점에서 기울기가 그 점의 높이와 같다</b>" ($y' = y$) 는 규칙뿐입니다. $y(0) = 1$ 에서 출발하면 그래프는 어떤 모양일까요? $y(0) = -1$ 이면요? $y(0) = 0$ 이면요?</p>` },
    { kind: 'explore', title: '기울기장 위에서 해 그리기',
      html: `<p>회색 짧은 선분은 각 점에서 해 곡선이 가져야 할 기울기입니다. 주황 초기점을 끌거나 아무 곳이나 클릭하면, 그 점을 지나는 해 곡선(파랑)이 선분의 흐름을 따라 그려집니다. 방정식을 바꿔 가며 해들의 모양을 비교하세요.</p>`,
      mount: el => createSlopeField(el, { x: [-4, 4], y: [-3, 3], state: { which: 'grow' }, F: (x, y, s) => EQS[s.which].F(x, y),
        start: { x: 0, y: 0.5 },
        controls: `<label class="row">방정식 <select data-s="which">${Object.entries(EQS).map(([k, E]) => `<option value="${k}">${E.tex.replace('y(2 - y)', 'y(2−y)')}</option>`).join('')}</select></label>`,
        draw: fieldInfo }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('미분방정식', 'differential equation')}은 함수 대신 "함수의 기울기가 지켜야 할 규칙"을 준다. $y' = F(x, y)$ 의 그림이 ${term('기울기장', 'slope field')}이고, ${term('해', 'solution')}는 모든 점에서 선분에 접하는 곡선이다.</p>
        <ul><li>해는 보통 하나가 아니라 <b>가족</b>입니다. ${term('초기조건', 'initial condition')} $y(x_0) = y_0$ 을 주면 그중 하나가 정해집니다(초기값 문제).</li>
        <li>해인지 확인하는 법: 후보 함수를 미분해서 식에 넣어 보면 됩니다.</li>
        <li>$F$ 가 $x$ 에만 의존하면($y' = f(x)$) 그냥 적분이고, $y$ 에만 의존하면(${term('자율 방정식', 'autonomous equation')}) 가로줄마다 선분이 같습니다. $F = 0$ 인 높이 $y = c$ 는 ${term('평형해', 'equilibrium solution')}입니다($y' = y(2 - y)$ 의 $y = 0, 2$).</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $y = Ce^{-2x}$ 가 $y\' + 2y = 0$ 의 해임을 보이고, $y(0) = 3$ 인 해를 구하라.',
        '미분: $y\' = -2Ce^{-2x}$.',
        '대입: $y\' + 2y = -2Ce^{-2x} + 2Ce^{-2x} = 0$ ✓ (모든 $C$ 에 대해 성립 → 해의 가족)',
        '초기조건: $y(0) = C = 3$ 이므로 $y = 3e^{-2x}$.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 기울기 흐름과 Neural ODE',
      html: `<ul><li>경사하강법에서 학습률을 아주 작게 하면 파라미터는 미분방정식 $\\theta'(t) = -\\nabla L(\\theta)$ 를 따라 움직입니다(${term('기울기 흐름', 'gradient flow')}). 기울기장 = 손실 지형이 만드는 "흐름의 지도"입니다.</li>
        <li>Neural ODE는 은닉 상태가 $h'(t) = f_\\theta(h, t)$ 를 따르도록 하고, 신경망이 바로 이 기울기장 $f_\\theta$ 를 학습합니다. 확산 모델의 샘플링(probability flow ODE)도 학습된 기울기장을 따라 노이즈에서 이미지로 흘러가는 것입니다.</li></ul>` },
    { kind: 'rigor', title: '해의 존재와 유일성',
      html: `<p><b>피카르–린델뢰프 정리.</b> $F$ 와 $\\partial F/\\partial y$ 가 $(x_0, y_0)$ 근처에서 연속이면, $y' = F(x, y)$, $y(x_0) = y_0$ 의 해가 $x_0$ 근처에서 <b>존재하고 유일</b>하다.</p>
        <p>그래서 기울기장 위의 해 곡선들은 서로 교차하지 않습니다(교차점에서 두 해가 갈라지면 유일성에 어긋남).</p>
        <p>반례: $y' = 3y^{2/3}$, $y(0) = 0$ 은 $y = 0$ 과 $y = x^3$ 이 모두 해입니다. $\\partial F/\\partial y = 2y^{-1/3}$ 이 $y = 0$ 에서 정의되지 않기 때문입니다. $y' = -x/y$ 도 $y = 0$ 에서 $F$ 가 정의되지 않아 해(원)가 $x$축에서 끝납니다.</p>` },
  ],
  practice: { count: 6, generators },
};
