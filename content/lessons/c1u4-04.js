// C1-U4 도함수의 응용 · 레슨 4: 로피탈 정리 (AI★)
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const frac = (p, q) => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); const d = g(p, q) * Math.sign(q); return q / d === 1 ? `${p / d}` : `\\frac{${p / d}}{${q / d}}`; };
const co = k => (k === 1 ? '' : k === -1 ? '-' : k);

const PAIRS = {
  expm1: { name: '(eˣ − 1) / x', ftex: 'e^x - 1', gtex: 'x', f: x => Math.expm1(x), g: x => x, a: 0, L: 1 },
  sin3: { name: 'sin 3x / 2x', ftex: '\\sin 3x', gtex: '2x', f: x => Math.sin(3 * x), g: x => 2 * x, a: 0, L: 1.5 },
  ln: { name: 'ln x / (x² − 1)', ftex: '\\ln x', gtex: 'x^2 - 1', f: Math.log, g: x => x * x - 1, a: 1, L: 0.5 },
  cos: { name: '(1 − cos x) / x²', ftex: '1 - \\cos x', gtex: 'x^2', f: x => 1 - Math.cos(x), g: x => x * x, a: 0, L: 0.5 },
};
const ASPECT = 360 / 520;

function lhDraw(g, s) {
  const P = PAIRS[s.which], a = P.a, w = 2 / 2 ** s.z;
  g.fn(P.f, COL.f, 2.5); g.fn(P.g, COL.df, 2.5);
  const mf = dfdx(P.f, a, 1e-4), mg = dfdx(P.g, a, 1e-4);
  g.line(a, 0, mf, 'rgba(55,114,187,0.5)', 1.5, [6, 4]); g.line(a, 0, mg, 'rgba(192,105,46,0.5)', 1.5, [6, 4]);
  const x = a + 0.6 * w, fx = P.f(x), gx = P.g(x);
  g.segment(x, 0, x, fx, COL.f, 4); g.segment(x + w * 0.02, 0, x + w * 0.02, gx, COL.df, 4);
  g.dot(a, 0, COL.ink, 5);
  const flat = Math.abs(mf) < 1e-3 && Math.abs(mg) < 1e-3;
  return `x = ${fmt(x, 6)}<br>높이의 비 <span style="color:${COL.f}">f(x)</span> / <span style="color:${COL.df}">g(x)</span> = <b>${fmt(fx / gx, 5)}</b><br>
    ${flat ? '접선 기울기가 둘 다 0 → 한 번 더 미분: f″(a)/g″(a) = <b>' + fmt(P.L, 4) + '</b>' : `접선 기울기의 비 f′(a)/g′(a) = <b>${fmt(mf / mg, 4)}</b>`}`;
}

const generators = [
  rng => { // 기본 0/0: 답 k/m
    const k = pick(rng, [1, 2, 3, 4, 5]), m = pick(rng, [1, 2, 3, 4].filter(v => v !== k)), L = k / m;
    const T = pick(rng, [
      { tex: `\\frac{\\sin ${co(k)}x}{${co(m)}x}`, fp: `${co(k)}\\cos ${co(k)}x`, gp: `${m}` },
      { tex: `\\frac{e^{${co(k)}x} - 1}{\\sin ${co(m)}x}`, fp: `${co(k)}e^{${co(k)}x}`, gp: `${co(m)}\\cos ${co(m)}x` },
      { tex: `\\frac{\\ln(1 + ${co(k)}x)}{${co(m)}x}`, fp: `\\frac{${k}}{1 + ${co(k)}x}`, gp: `${m}` },
    ]);
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L), check: s => Math.abs(num(s) - L) < 1e-3,
      prompt: `$\\displaystyle\\lim_{x\\to0} ${T.tex}$ 는? <span class="muted">(분수 가능, 예: <code>3/2</code>)</span>`,
      hints: ['대입하면 $\\frac00$ 꼴이므로 분자와 분모를 <b>각각</b> 미분합니다.', `분자의 도함수 $${T.fp}$, 분모의 도함수 $${T.gp}$`],
      solution: `$\\displaystyle\\lim_{x\\to0}\\frac{${T.fp}}{${T.gp}} = \\frac{${k}}{${m}}${Number.isInteger(L) ? ` = ${L}` : ''}$`,
    };
  },
  rng => { // 두 번 적용: (1 - cos kx)/x^2
    const k = pick(rng, [1, 2, 3, 4, 5, 6]), L = k * k / 2;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L), check: s => Math.abs(num(s) - L) < 1e-3,
      prompt: `$\\displaystyle\\lim_{x\\to0} \\frac{1 - \\cos ${co(k)}x}{x^2}$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [`한 번 미분해도 $\\frac{${co(k)}\\sin ${co(k)}x}{2x}$ 로 여전히 $\\frac00$ 입니다.`, '한 번 더 미분하세요.'],
      solution: `$\\displaystyle\\lim\\frac{${co(k)}\\sin ${co(k)}x}{2x} = \\lim\\frac{${k * k}\\cos ${co(k)}x}{2} = ${frac(k * k, 2)}$`,
    };
  },
  rng => { // (e^{ax} - 1 - ax)/x^2
    const a = pick(rng, [1, 2, 3, 4, -2, -3]), L = a * a / 2;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L), check: s => Math.abs(num(s) - L) < 1e-3,
      prompt: `$\\displaystyle\\lim_{x\\to0} \\frac{e^{${co(a)}x} - 1 ${a < 0 ? '+' : '-'} ${co(Math.abs(a))}x}{x^2}$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['$\\frac00$ 꼴입니다. 한 번 미분하면 어떻게 되나요?', `한 번: $\\dfrac{${a}e^{${co(a)}x} ${a < 0 ? '+' : '-'} ${Math.abs(a)}}{2x}$ (여전히 $\\frac00$), 두 번: $\\dfrac{${a * a}e^{${co(a)}x}}{2}$`],
      solution: `로피탈 정리를 두 번 적용하면 $\\dfrac{${a * a}e^{0}}{2} = ${frac(a * a, 2)}$`,
    };
  },
  rng => { // 적용 가능한가
    const cases = [
      { tex: '\\lim_{x\\to0}\\frac{\\sin x}{x}', ans: 0 }, { tex: '\\lim_{x\\to2}\\frac{x^2 - 4}{x - 2}', ans: 0 }, { tex: '\\lim_{x\\to1}\\frac{\\ln x}{x - 1}', ans: 0 },
      { tex: '\\lim_{x\\to\\infty}\\frac{x^2}{e^x}', ans: 1 }, { tex: '\\lim_{x\\to\\infty}\\frac{\\ln x}{x}', ans: 1 }, { tex: '\\lim_{x\\to0^+}\\frac{\\ln x}{1/x}', ans: 1 },
      { tex: '\\lim_{x\\to1}\\frac{x^2 + 1}{x + 1}', ans: 2 }, { tex: '\\lim_{x\\to0}\\frac{\\cos x}{x + 1}', ans: 2 }, { tex: '\\lim_{x\\to0}\\frac{e^x}{x^2 + 2}', ans: 2 },
    ];
    const c = pick(rng, cases);
    const choices = ['$\\frac00$ 꼴: 바로 적용할 수 있다', '$\\frac{\\infty}{\\infty}$ 꼴: 바로 적용할 수 있다', '부정형이 아니다: 적용하면 안 된다(그냥 대입)'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$\\displaystyle ${c.tex}$ 에 로피탈 정리를 쓸 수 있는가?`,
      hints: ['먼저 대입해서 꼴을 확인하세요. 로피탈 정리는 $\\frac00$ 이나 $\\frac{\\infty}{\\infty}$ 일 때만 씁니다.'],
      solution: c.ans === 2 ? '대입하면 바로 값이 나옵니다. 부정형이 아닌데 로피탈 정리를 쓰면 틀린 답이 나옵니다(예: $\\frac{x^2 + 1}{x + 1}$ 을 미분하면 $\\frac{2x}{1} \\to 2$ 이지만 실제 극한은 1).' : `대입하면 ${['$\\frac00$', '$\\frac{\\infty}{\\infty}$'][c.ans]} 꼴이므로 분자·분모를 각각 미분해도 됩니다.`,
    };
  },
];

export default {
  id: 'c1u4-04',
  title: '로피탈 정리',
  skill: 'c1u4.lhopital',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>$\\dfrac{\\sin 3x}{2x}$ 에 $x = 0$ 을 넣으면 $\\frac00$ 입니다. 두 함수 $\\sin 3x$ 와 $2x$ 가 모두 원점을 지나는데, 원점 바로 근처에서 둘 중 누가 얼마나 더 빨리 커질까요? 그 비율이 극한입니다.</p>' },
    { kind: 'explore', title: '높이의 비 = 기울기의 비',
      html: `<p>검은 곡선이 분자 $f$, 주황 곡선이 분모 $g$ 입니다. 둘 다 같은 점에서 0이 됩니다. "확대"를 올려 그 점에 다가가 보세요. 두 곡선이 각자의 접선(점선)처럼 보이게 되고, 두 막대 높이의 비가 <b>접선 기울기의 비</b>로 모입니다.</p>`,
      mount: el => createGraph(el, { state: { which: 'sin3', z: 0 },
        controls: `<label class="row">함수 쌍 <select data-s="which">${Object.entries(PAIRS).map(([k, P]) => `<option value="${k}">${P.name}</option>`).join('')}</select></label>
          <label class="row">확대 <input type="range" min="0" max="12" step="0.1" data-s="z"></label>`,
        view: s => { const a = PAIRS[s.which].a, w = 2 / 2 ** s.z; return { x: [a - w, a + w], y: [-w * ASPECT * 1.6, w * ASPECT * 1.6] }; },
        draw: lhDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('로피탈 정리', "L'Hôpital's rule")}: $\\frac00$ 이나 $\\frac{\\infty}{\\infty}$ 꼴의 극한은, 분자와 분모를 <b>각각</b> 미분한 비의 극한과 같다.</p>
        <p>$$\\lim_{x\\to a}\\frac{f(x)}{g(x)} = \\lim_{x\\to a}\\frac{f'(x)}{g'(x)} \\quad (\\text{오른쪽 극한이 존재할 때})$$</p>
        <ul><li>그림으로: $f(a) = g(a) = 0$ 이면 $a$ 근처에서 $f(x) \\approx f'(a)(x - a)$, $g(x) \\approx g'(a)(x - a)$ (선형 근사). 그래서 $\\frac{f}{g} \\approx \\frac{f'(a)}{g'(a)}$.</li>
        <li>몫의 미분법이 아닙니다! $\\left(\\frac fg\\right)'$ 가 아니라 $\\frac{f'}{g'}$ 입니다.</li>
        <li>여전히 $\\frac00$ 이면 한 번 더 적용합니다. $0\\cdot\\infty$, $\\infty - \\infty$, $1^\\infty$ 같은 다른 ${term('부정형', 'indeterminate form')}은 먼저 분수 꼴로 바꿉니다.</li>
        <li>성장 속도: $\\lim_{x\\to\\infty}\\frac{x^n}{e^x} = 0$, $\\lim_{x\\to\\infty}\\frac{\\ln x}{x^p} = 0$ ($p > 0$). 지수 ≫ 거듭제곱 ≫ 로그.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\displaystyle\\lim_{x\\to0^+} x\\ln x$ 를 구하라.',
        '대입하면 $0\\cdot(-\\infty)$ 꼴. 분수로 바꾼다: $x\\ln x = \\dfrac{\\ln x}{1/x}$, 이제 $\\frac{-\\infty}{\\infty}$ 꼴.',
        '각각 미분: $\\dfrac{(\\ln x)\'}{(1/x)\'} = \\dfrac{1/x}{-1/x^2} = -x$.',
        '$\\displaystyle\\lim_{x\\to0^+}(-x) = 0$. 따라서 $\\lim_{x\\to0^+} x\\ln x = 0$: $x$ 가 0으로 가는 힘이 $\\ln x$ 가 $-\\infty$ 로 가는 힘보다 셉니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 엔트로피의 0·log 0, 그리고 수치 안정성',
      html: `<ul><li><b>엔트로피와 교차 엔트로피</b>: $H(p) = -\\sum_i p_i\\log p_i$ 에서 확률이 0인 항은 $0\\cdot\\log 0$ 이 됩니다. 예제의 극한 $\\lim_{p\\to0^+} p\\log p = 0$ 덕분에 이 항을 0으로 정의하고, 원-핫 레이블의 교차 엔트로피 손실이 잘 정의됩니다. 라이브러리의 <code>xlogy</code>, <code>torch.special.entr</code> 가 이 규칙을 구현합니다.</li>
        <li><b>수치 안정성</b>: 로피탈 정리는 $\\frac{e^x - 1}{x} \\to 1$ 이라고 말하지만, 컴퓨터로 <code>(exp(x) - 1) / x</code> 를 $x = 10^{-12}$ 에서 계산하면 자릿수 상쇄로 엉뚱한 값이 나옵니다. 그래서 <code>expm1</code>, <code>log1p</code>, <code>logsumexp</code> 같은 함수가 따로 있습니다.</li>
        <li><b>성장 속도</b>: $e^x$ 가 어떤 다항식보다 빨리 커지므로 softmax $\\frac{e^{z_i}}{\\sum_j e^{z_j}}$ 는 가장 큰 로짓이 조금만 커도 거의 전부를 가져갑니다.</li></ul>` },
    { kind: 'code', title: '극한은 1인데 컴퓨터는?',
      html: '<p>$\\frac{e^x - 1}{x}$ 를 그대로 계산할 때와 <code>expm1</code> 을 쓸 때를 비교하고, 0 확률이 있는 엔트로피를 안전하게 계산합니다.</p>',
      code: `import numpy as np

for x in [1e-2, 1e-6, 1e-10, 1e-14, 1e-16]:
    naive = (np.exp(x) - 1) / x
    safe = np.expm1(x) / x
    print(f"x={x:.0e}   그대로: {naive:.12f}   expm1: {safe:.12f}")

p = np.array([0.5, 0.5, 0.0])
with np.errstate(divide="ignore", invalid="ignore"):
    print("그대로 계산한 엔트로피:", -np.sum(p * np.log(p)))          # nan
print("0·log0 = 0 규칙 적용:", -np.sum(np.where(p > 0, p * np.log(np.where(p > 0, p, 1)), 0.0)))` },
    { kind: 'rigor', title: '코시 평균값 정리로 증명하기',
      html: `<p><b>코시 평균값 정리.</b> $f, g$ 가 $[a, x]$ 에서 연속, $(a, x)$ 에서 미분 가능하고 $g' \\ne 0$ 이면, 어떤 $c \\in (a, x)$ 에 대해 $\\dfrac{f(x) - f(a)}{g(x) - g(a)} = \\dfrac{f'(c)}{g'(c)}$.<br>
        (증명: $h(t) = [f(x) - f(a)]\\,g(t) - [g(x) - g(a)]\\,f(t)$ 는 $h(a) = h(x)$ 이므로 롤의 정리를 쓴다.)</p>
        <p><b>로피탈 정리($\\frac00$, 우극한).</b> $f(a) = g(a) = 0$ 이면 위 식은 $\\dfrac{f(x)}{g(x)} = \\dfrac{f'(c_x)}{g'(c_x)}$, $a < c_x < x$. $x \\to a^+$ 이면 $c_x \\to a^+$ 이므로 $\\lim\\frac{f'}{g'} = L$ 이면 $\\lim\\frac fg = L$. ∎</p>
        <p><b>주의.</b> 역은 성립하지 않습니다. $\\lim_{x\\to\\infty}\\frac{x + \\sin x}{x} = 1$ 이지만 $\\frac{f'}{g'} = 1 + \\cos x$ 는 극한이 없습니다. $\\frac{f'}{g'}$ 의 극한이 없다고 원래 극한이 없는 것은 아닙니다.</p>` },
  ],
  practice: { count: 6, generators },
};
