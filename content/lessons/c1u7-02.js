// C1-U7 미분방정식 · 레슨 2: 변수분리법
import { COL, fmt } from '../../js/viz/graph.js';
import { createSlopeField } from '../../js/viz/slope-field.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

// 탐험: 변수분리로 얻은 공식 해(검은 점선)와 수치 해(파랑)가 겹치는지
const EQS = {
  exp: { tex: "y' = 0.8y", F: (x, y) => 0.8 * y,
    exact: (x0, y0) => { const C = y0 * Math.exp(-0.8 * x0); return { f: x => C * Math.exp(0.8 * x), tex: `y = ${fmt(C, 3)}\\,e^{0.8x}` }; } },
  xy: { tex: "y' = xy", F: (x, y) => x * y,
    exact: (x0, y0) => { const C = y0 * Math.exp(-x0 * x0 / 2); return { f: x => C * Math.exp(x * x / 2), tex: `y = ${fmt(C, 3)}\\,e^{x^2/2}` }; } },
  circ: { tex: "y' = -x/y", F: (x, y) => -x / y,
    exact: (x0, y0) => { const r2 = x0 * x0 + y0 * y0, sg = Math.sign(y0) || 1; return { f: x => sg * Math.sqrt(r2 - x * x), tex: `x^2 + y^2 = ${fmt(r2, 3)}` }; } },
  hyp: { tex: "y' = x/y", F: (x, y) => x / y,
    exact: (x0, y0) => { const C = y0 * y0 - x0 * x0, sg = Math.sign(y0) || 1; return { f: x => sg * Math.sqrt(x * x + C), tex: `y^2 - x^2 = ${fmt(C, 3)}` }; } },
};

function sepInfo(g, s, info) {
  const E = EQS[s.which], ex = E.exact(info.x0, info.y0);
  return `$${E.tex}$<br>변수분리 해: $${ex.tex}$<br><span class="muted">파랑 = 수치 해(RK4), 검은 점선 = 공식 해. 겹치면 공식이 맞습니다.</span>`;
}

const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];

const generators = [
  rng => { // y y' = ±x 꼴: 원/쌍곡선, 피타고라스 수
    const [p, q, r] = pick(rng, TRIPLES), circle = rng() < 0.5;
    // circle: y' = -x/y, y(0) = r → y(p) = q ;  hyperbola: y' = x/y, y(0) = q → y(p) = r
    const y0 = circle ? r : q, ans = circle ? q : r;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\dfrac{dy}{dx} = ${circle ? '-' : ''}\\dfrac{x}{y}$, $y(0) = ${y0}$ 일 때 $y(${p})$ 는? (단 $y > 0$)`,
      hints: [`분리: $y\\,dy = ${circle ? '-' : ''}x\\,dx$`, `양변 적분: $\\frac12y^2 = ${circle ? '-' : ''}\\frac12x^2 + C$, 즉 $y^2 ${circle ? '+' : '-'} x^2 = ${y0 * y0}$`],
      solution: `$y^2 ${circle ? '+' : '-'} x^2 = ${y0}^2 = ${y0 * y0}$. $x = ${p}$ 이면 $y^2 = ${ans * ans}$, $y = ${ans}$. ${circle ? '해 곡선은 원입니다.' : '해 곡선은 쌍곡선입니다.'}`,
    };
  },
  rng => { // 분리 가능한가?
    const sep = pick(rng, [
      { tex: "\\frac{dy}{dx} = xy^2", why: '$\\frac{dy}{y^2} = x\\,dx$' },
      { tex: "\\frac{dy}{dx} = e^{x + y}", why: '$e^{x+y} = e^x e^y$ 이므로 $e^{-y}dy = e^x dx$' },
      { tex: "\\frac{dy}{dx} = \\frac{y}{x}", why: '$\\frac{dy}{y} = \\frac{dx}{x}$' },
      { tex: "\\frac{dy}{dx} = (1 + y^2)\\cos x", why: '$\\frac{dy}{1 + y^2} = \\cos x\\,dx$' },
      { tex: "\\frac{dy}{dx} = \\frac{x^2}{\\sin y}", why: '$\\sin y\\,dy = x^2 dx$' },
    ]);
    const non = shuffle(rng, ["\\frac{dy}{dx} = x + y", "\\frac{dy}{dx} = \\sin(xy)", "\\frac{dy}{dx} = x^2 + y^2", "\\frac{dy}{dx} = \\ln(x + y)", "\\frac{dy}{dx} = \\frac{1}{x - y}"]).slice(0, 3);
    const opts = shuffle(rng, [sep.tex, ...non]), ans = String(opts.indexOf(sep.tex));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: '다음 중 <b>변수분리형</b> 미분방정식은?',
      hints: ['우변을 ($x$ 만의 식) × ($y$ 만의 식) 의 곱으로 쓸 수 있는지 보세요.', '$x + y$ 나 $xy$ 가 함수 안에 갇혀 있으면 보통 분리되지 않습니다. 다만 $e^{x+y}$ 는 예외입니다.'],
      solution: `$${sep.tex}$: ${sep.why} 로 분리됩니다.`,
    };
  },
  rng => { // dy/dx = (a x + b) y, y(0) = 1 → ln y(x0) = a x0²/2 + b x0
    const a = pick(rng, [2, 4, -2]), b = randInt(rng, -3, 3), x0 = nonzero(rng, -2, 2);
    const ans = a * x0 * x0 / 2 + b * x0;
    const lin = `${a}x${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;
    const prim = `${a / 2 === 1 ? '' : a / 2 === -1 ? '-' : a / 2}x^2${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : ''}`;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\dfrac{dy}{dx} = (${lin})\\,y$, $y(0) = 1$ 의 해에 대해 $\\ln y(${x0})$ 는?`,
      hints: [`분리: $\\dfrac{dy}{y} = (${lin})\\,dx$`, `적분: $\\ln y = ${prim} + C$, 그리고 $y(0) = 1$ 이면 $C = 0$.`],
      solution: `$\\ln y = ${prim}$ 이므로 $\\ln y(${x0}) = ${ans}$. 즉 $y = e^{${prim}}$.`,
    };
  },
];

export default {
  id: 'c1u7-02',
  title: '변수분리법',
  skill: 'c1u7.separable',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>$\\dfrac{dy}{dx} = -\\dfrac{x}{y}$ 의 기울기장을 떠올려 보세요. 점 $(3, 4)$ 에서 기울기는 $-\\frac34$ 로, 원점에서 그 점으로 가는 방향($\\frac43$)과 <b>수직</b>입니다. 늘 반지름에 수직으로 움직이는 곡선은 어떤 모양일까요?</p>` },
    { kind: 'explore', title: '공식 해와 수치 해 겹쳐 보기',
      html: `<p>방정식을 고르고 초기점을 끌어 보세요. 파란 곡선은 기울기장을 따라 컴퓨터가 수치로 그린 해, 검은 점선은 아래의 변수분리법으로 얻은 공식입니다. 초기점을 바꾸면 공식의 상수 $C$ 가 어떻게 바뀌나요?</p>`,
      mount: el => createSlopeField(el, { x: [-4, 4], y: [-4, 4], height: 400, width: 400, state: { which: 'circ' }, F: (x, y, s) => EQS[s.which].F(x, y),
        start: { x: 1, y: 2 },
        exact: (x0, y0, s) => EQS[s.which].exact(x0, y0).f,
        controls: `<label class="row">방정식 <select data-s="which">${Object.entries(EQS).map(([k, E]) => `<option value="${k}">${E.tex}</option>`).join('')}</select></label>`,
        draw: sepInfo }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">우변이 $g(x)\\,h(y)$ 처럼 곱으로 갈라지는 ${term('변수분리형', 'separable')} 방정식은, $y$ 를 모두 왼쪽으로 $x$ 를 모두 오른쪽으로 모은 뒤 양변을 적분해서 푼다.</p>
        $$\\frac{dy}{dx} = g(x)\\,h(y) \\ \\Longrightarrow\\ \\int \\frac{dy}{h(y)} = \\int g(x)\\,dx + C$$
        <ol><li><b>분리</b>: $\\frac{1}{h(y)}\\,dy = g(x)\\,dx$</li>
        <li><b>적분</b>: 양변의 부정적분 (적분상수는 한쪽에 하나만)</li>
        <li><b>초기조건</b>으로 $C$ 결정, 가능하면 $y$ 에 대해 정리</li></ol>
        <p>주의: $h(y_0) = 0$ 이면 상수 $y = y_0$ 가 따로 해(평형해)입니다. 나눗셈 과정에서 잃어버리기 쉽습니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\dfrac{dy}{dx} = 2xy$, $y(0) = 3$ 을 풀어라.',
        '분리: $\\dfrac{dy}{y} = 2x\\,dx$.',
        '적분: $\\ln|y| = x^2 + C$, 즉 $|y| = e^{C}e^{x^2}$ → $y = Ae^{x^2}$ ($A = \\pm e^C$, 그리고 평형해 $y = 0$ 까지 포함해 $A$ 는 임의의 실수).',
        '초기조건: $y(0) = A = 3$ 이므로 $y = 3e^{x^2}$.',
        '확인: $y\' = 3e^{x^2}\\cdot 2x = 2x\\cdot y$ ✓',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 닫힌 해가 있는 ODE는 드물다',
      html: `<ul><li>변수분리로 풀리는 것은 특별한 경우입니다. 신경망 학습의 기울기 흐름 $\\theta' = -\\nabla L(\\theta)$ 는 대부분 공식 해가 없어서, 다음 레슨들의 수치 방법(오일러 = 경사하강법)으로 따라갑니다.</li>
        <li>예외적으로 풀리는 경우가 이론을 만듭니다. 이차 손실 $L = \\frac{\\lambda}{2}\\theta^2$ 의 기울기 흐름 $\\theta' = -\\lambda\\theta$ 는 변수분리로 $\\theta(t) = \\theta_0e^{-\\lambda t}$. 곡률 $\\lambda$ 가 큰 방향일수록 빨리 수렴한다는 최적화 이론의 출발점입니다.</li></ul>` },
    { kind: 'rigor', title: '"dy 와 dx 를 떼어 내는" 것이 정당한 이유',
      html: `<p>$dy/dx$ 는 분수가 아니지만, 계산은 연쇄법칙으로 정당화됩니다. $H(y) = \\int \\frac{dy}{h(y)}$, $G(x) = \\int g(x)\\,dx$ 라 하자. $y(x)$ 가 해이고 $h(y(x)) \\ne 0$ 이면</p>
        $$\\frac{d}{dx}H(y(x)) = \\frac{1}{h(y(x))}\\,y'(x) = g(x) = G'(x)$$
        <p>따라서 $H(y(x)) - G(x)$ 는 상수, 즉 $H(y) = G(x) + C$ 입니다. ∎ 거꾸로, 이 식을 만족하는 미분 가능한 $y(x)$ 는 (음함수 미분으로) 해가 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
