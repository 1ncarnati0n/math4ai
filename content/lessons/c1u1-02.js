// C1-U1 극한과 연속 · 레슨 2: 극한 계산하기 (대입 → 인수분해 → 유리화)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);

// 확대 렌즈: x=a 주변을 확대하면 구멍 난 곡선이 직선처럼 보이고 그 높이가 극한값
function zoomDraw(g, s) {
  const f = x => (Math.sqrt(x + 4) - 2) / x; // 0/0 꼴, 극한 1/4
  g.fn(f, COL.f, 2.5);
  g.dot(0, 0.25, COL.f, 5, true);
  g.hline(0.25, COL.df, 1);
  return `확대 배율 ×${fmt(2 ** s.z, 0)}<br>구멍의 높이 = lim f(x) = 1/4 = 0.25<br><span class="muted">확대할수록 곡선은 직선처럼 보이지만 구멍은 그대로 남습니다.</span>`;
}

const generators = [
  rng => { // 다항식: 바로 대입
    const a = randInt(rng, -3, 3), p = nonzero(rng), q = randInt(rng, -5, 5), r = randInt(rng, -5, 5);
    const L = p * a * a + q * a + r;
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\left(${p}x^2 ${sgn(q)}x ${sgn(r)}\\right)$ 는?`,
      hints: ['다항식은 어디서나 연속이므로 그냥 대입하면 됩니다.', `$${p}(${a})^2 + (${q})(${a}) + (${r})$`],
      solution: `대입하면 $${L}$`,
    };
  },
  rng => { // 인수분해: (x^2 - a^2)/(x - a) 또는 (x^2 + bx + c)/(x - a)
    const a = nonzero(rng, -4, 4), b = randInt(rng, -4, 4);
    // (x - a)(x - b) / (x - a) → a - b
    const B = -(a + b), C = a * b, L = a - b;
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\frac{x^2 ${B ? (Math.abs(B) === 1 ? (B < 0 ? '- ' : '+ ') : sgn(B)) + 'x' : ''} ${C ? sgn(C) : ''}}{x ${sgn(-a)}}$ 는?`,
      hints: ['대입하면 $\\frac00$ 꼴입니다. 분자를 인수분해하세요.', `분자 $= (x ${sgn(-a)})(x ${sgn(-b)})$`],
      solution: `$\\dfrac{(x ${sgn(-a)})(x ${sgn(-b)})}{x ${sgn(-a)}} = x ${sgn(-b)} \\to ${a} ${sgn(-b)} = ${L}$`,
    };
  },
  rng => { // 유리화: (sqrt(x + k^2) - k)/x → 1/(2k)
    const k = pick(rng, [1, 2, 3, 4, 5]), L = 1 / (2 * k);
    return {
      kind: 'numeric', answer: L, tol: 0.001, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to 0} \\frac{\\sqrt{x + ${k * k}} - ${k}}{x}$ 는? <span class="muted">(분수나 소수, 예: <code>0.25</code>)</span>`,
      check: s => { const t = String(s).trim(); const v = t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); return Math.abs(v - L) < 1e-3; },
      hints: ['근호가 있는 $\\frac00$ 꼴은 켤레식 $\\sqrt{\\ } + ' + k + '$ 를 위아래에 곱합니다.', `분자가 $(x + ${k * k}) - ${k * k} = x$ 가 됩니다.`],
      solution: `$\\dfrac{x}{x(\\sqrt{x + ${k * k}} + ${k})} = \\dfrac{1}{\\sqrt{x + ${k * k}} + ${k}} \\to \\dfrac{1}{${2 * k}}$`,
    };
  },
  rng => { // 전략 고르기
    const cases = [
      { tex: '\\lim_{x\\to2}(3x^3 - x)', ans: 0 },
      { tex: '\\lim_{x\\to3}\\frac{x^2 - 9}{x - 3}', ans: 1 },
      { tex: '\\lim_{x\\to0}\\frac{\\sqrt{x + 9} - 3}{x}', ans: 2 },
      { tex: '\\lim_{x\\to1}\\frac{1}{(x - 1)^2}', ans: 3 },
      { tex: '\\lim_{x\\to-1}\\frac{x^2 + 3x + 2}{x + 1}', ans: 1 },
    ];
    const c = pick(rng, cases);
    const choices = ['바로 대입', '인수분해 후 약분', '켤레식으로 유리화', '극한이 무한대로 발산'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$\\displaystyle ${c.tex}$ 를 구하는 데 가장 알맞은 전략은?`,
      hints: ['먼저 대입해 보세요. 값이 나오면 끝, $\\frac00$ 이면 식을 변형, $\\frac{\\text{0이 아닌 수}}{0}$ 이면 발산입니다.'],
      solution: choices[c.ans],
    };
  },
];

export default {
  id: 'c1u1-02',
  title: '극한 계산하기: 대입·인수분해·유리화',
  skill: 'c1u1.limit-compute',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>$\\dfrac{\\sqrt{x + 4} - 2}{x}$ 에 $x = 0$을 넣으면 $\\frac00$입니다. 그래프를 확대하면 $x = 0$ 근처에서 곡선은 어떤 높이를 지날까요?</p>` },
    { kind: 'explore', title: '확대 렌즈',
      html: '<p>확대 슬라이더를 밀어 구멍 주변을 크게 보세요. 곡선이 구멍을 향해 어디로 모이나요?</p>',
      mount: el => createGraph(el, { state: { z: 0 }, controls: '<label class="row">확대 <input type="range" min="0" max="10" step="0.1" data-s="z"></label>', draw: zoomDraw,
        view: s => { const w = 4 / 2 ** s.z, h = 0.75 / 2 ** s.z; return { x: [-w, w], y: [0.25 - h, 0.25 + h] }; } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">먼저 대입한다. $\\frac00$ 이 나오면 "구멍"을 만드는 공통 인수를 찾아 없앤다.</p>
        <ol><li><b>대입</b>: 다항식, 분모가 0이 아닌 유리식, 근호·삼각·지수함수 등 ${term('연속함수', 'continuous function')}는 그냥 넣으면 됩니다.</li>
        <li><b>${term('부정형', 'indeterminate form')} $\\frac00$</b>: 분자와 분모가 같은 인수 $(x - a)$ 를 숨기고 있습니다. 인수분해하거나, 근호가 있으면 켤레식을 곱해 꺼낸 뒤 약분합니다.</li>
        <li><b>$\\frac{c}{0}$ ($c \\ne 0$)</b>: 값이 무한히 커지므로 극한은 $\\pm\\infty$ 이거나 존재하지 않습니다.</li></ol>
        <p>극한 법칙: 합·차·곱·몫·상수배의 극한은 각 극한의 합·차·곱·몫·상수배입니다(분모 극한 ≠ 0일 때).</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $\\displaystyle\\lim_{x\\to0}\\frac{\\sqrt{x + 4} - 2}{x}$`,
        `대입: $\\frac{2 - 2}{0} = \\frac00$ → 변형이 필요합니다.`,
        `켤레식 곱하기: $\\dfrac{\\sqrt{x + 4} - 2}{x}\\cdot\\dfrac{\\sqrt{x + 4} + 2}{\\sqrt{x + 4} + 2} = \\dfrac{(x + 4) - 4}{x(\\sqrt{x + 4} + 2)} = \\dfrac{1}{\\sqrt{x + 4} + 2}$`,
        `이제 대입: $\\dfrac{1}{2 + 2} = \\dfrac14$. 확대 렌즈에서 본 높이 0.25와 같습니다.`,
      ] },
    { kind: 'rigor', title: '극한 법칙 증명 예: 합의 법칙',
      html: `<p>$\\lim f = L$, $\\lim g = M$ 이면 $\\lim (f + g) = L + M$.</p>
        <p><b>증명.</b> $\\varepsilon > 0$ 이 주어지면 $|f(x) - L| < \\varepsilon/2$ 가 되는 $\\delta_1$, $|g(x) - M| < \\varepsilon/2$ 가 되는 $\\delta_2$ 가 있다. $\\delta = \\min(\\delta_1, \\delta_2)$ 로 잡으면 삼각부등식으로 $|f + g - (L + M)| \\le |f - L| + |g - M| < \\varepsilon$. ∎</p>
        <p>약분이 정당한 이유: 극한은 $x \\ne a$ 인 점만 보므로, $x \\ne a$ 에서 같은 두 함수는 극한도 같습니다.</p>` },
  ],
  practice: { count: 6, generators },
};
