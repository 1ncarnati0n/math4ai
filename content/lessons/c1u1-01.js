// C1-U1 극한과 연속 · 레슨 1: 극한은 "가까이 가면 어디로 가는가"
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

// 탐험용 함수 모음: 구멍, 점프, 값이 다른 점, 진동
const FUNCS = {
  hole: { tex: 'f(x) = \\dfrac{x^2 - 1}{x - 1}', f: x => (Math.abs(x - 1) < 1e-12 ? NaN : (x * x - 1) / (x - 1)), a: 1, L: 2, note: 'x = 1에서 정의되지 않지만(구멍), 양쪽에서 모두 2로 다가갑니다. <b>극한은 그 점의 값과 무관합니다.</b>' },
  moved: { tex: 'f(x) = \\begin{cases} x + 1 & x \\ne 1 \\\\ 3 & x = 1 \\end{cases}', f: x => (Math.abs(x - 1) < 1e-12 ? 3 : x + 1), a: 1, L: 2, special: [1, 3], note: 'f(1) = 3 이지만 다가가는 값은 2입니다. 극한 = 2, 함숫값 = 3.' },
  jump: { tex: 'f(x) = \\begin{cases} x & x < 1 \\\\ x + 1.5 & x \\ge 1 \\end{cases}', f: x => (x < 1 ? x : x + 1.5), a: 1, L: NaN, note: '왼쪽에서는 1, 오른쪽에서는 2.5로 갑니다. 두 값이 다르므로 <b>극한이 존재하지 않습니다.</b>' },
  wild: { tex: 'f(x) = \\sin\\!\\left(\\dfrac{1}{x - 1}\\right)', f: x => Math.sin(1 / (x - 1)), a: 1, L: NaN, note: '1에 가까워질수록 −1과 1 사이를 점점 빠르게 오갑니다. 한 값으로 모이지 않으므로 극한이 없습니다.' },
};

function limitDraw(g, s) {
  const F = FUNCS[s.which];
  g.fn(F.f, COL.f, 2.5);
  if (F.special) { g.dot(1, F.f(1 - 1e-9), COL.f, 5, true); g.dot(...F.special, COL.f, 5); }
  else if (s.which === 'hole') g.dot(1, 2, COL.f, 5, true);
  else if (s.which === 'jump') { g.dot(1, 1, COL.f, 5, true); g.dot(1, 2.5, COL.f, 5); }
  const h = 10 ** -s.k; // 거리
  const xl = F.a - h, xr = F.a + h;
  g.vline(F.a);
  for (const [x, c] of [[xl, COL.sec], [xr, COL.tan]]) { g.segment(x, 0, x, F.f(x), c, 1.5, [3, 3]); g.dot(x, F.f(x), c, 6); }
  if (Number.isFinite(F.L)) g.hline(F.L, COL.df, 1.5);
  return `거리 h = ${fmt(h, 6)}<br>
    <span style="color:${COL.sec}">f(${fmt(xl, 6)}) = <b>${fmt(F.f(xl), 6)}</b></span><br>
    <span style="color:${COL.tan}">f(${fmt(xr, 6)}) = <b>${fmt(F.f(xr), 6)}</b></span><br>
    <span class="muted">${F.note}</span>`;
}

const generators = [
  rng => { // 그래프 읽기: 구멍이 있는 함수의 극한 (인수분해 가능한 유리함수)
    const a = nonzero(rng, -3, 3), b = randInt(rng, -3, 3);
    const L = a + b; // (x-a)(x+b)/(x-a) → x + b, x→a 이면 a + b
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\frac{(x - ${a})(x ${b < 0 ? '-' : '+'} ${Math.abs(b)})}{x - ${a}}$ 는?`,
      hints: [`$x \\ne ${a}$ 이면 분자와 분모의 $(x - ${a})$ 를 약분할 수 있습니다.`, `약분하면 $x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ 이고, $x$가 ${a}에 다가가면?`],
      solution: `약분하면 $x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$. $x \\to ${a}$ 이면 $${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${L}$. $x = ${a}$에서는 정의되지 않지만 극한은 존재합니다.`,
    };
  },
  rng => { // 한쪽 극한과 극한의 존재 (그래프 제시)
    const a = randInt(rng, -1, 2), l = randInt(rng, -2, 2), r = pick(rng, [l, l, l + randInt(rng, 1, 2)]);
    const val = Math.max(l, r) + 2; // 함숫값은 항상 극한과 다른 곳에 찍어 함정으로 쓴다
    const f = x => (x < a ? (x - a) + l : x > a ? -(x - a) * 0.5 + r : val);
    const ex = l === r;
    return {
      kind: 'choice', choices: [`존재하고 ${l}`, '존재하지 않음 (좌극한 ≠ 우극한)', `존재하고 ${val}`],
      answer: ex ? '0' : '1', expected: ex ? '0' : '1',
      prompt: `그래프의 함수에서 $\\displaystyle\\lim_{x\\to ${a}} f(x)$ 는? (채워진 점은 $f(${a})$ 의 값)`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [a - 3, a + 3], y: [-4, 7], draw: g => {
        g.fn(f, COL.f, 2.5, null, a - 3, a - 1e-9); g.fn(f, COL.f, 2.5, null, a + 1e-9, a + 3);
        g.dot(a, l, COL.f, 5, true); g.dot(a, r, COL.f, 5, true); g.dot(a, val, COL.f, 5); return ''; } }),
      hints: ['왼쪽에서 다가갈 때와 오른쪽에서 다가갈 때의 높이를 따로 읽으세요.', '극한은 두 한쪽 극한이 같을 때만 존재하고, 채워진 점의 위치와는 상관없습니다.'],
      solution: ex ? `양쪽 모두 ${l}로 다가가므로 극한은 ${l}입니다 ($f(${a}) = ${val}$ 과 다르더라도).` : `왼쪽 극한 ${l} ≠ 오른쪽 극한 ${r} 이므로 극한은 존재하지 않습니다.`,
    };
  },
  rng => { // 표로 추정
    const c = pick(rng, [2, 3, 4, 5]);
    const f = x => Math.sin(c * x) / x;
    const xs = [0.1, 0.01, 0.001];
    return {
      kind: 'numeric', answer: c, tol: 0.05, expected: String(c),
      prompt: `$f(x) = \\dfrac{\\sin(${c}x)}{x}$ 의 값이 아래와 같을 때, $\\displaystyle\\lim_{x\\to 0} f(x)$ 를 추정하세요.<br>
        <table class="result"><tr><th>$x$</th>${xs.map(x => `<td>$\\pm${x}$</td>`).join('')}</tr><tr><th>$f(x)$</th>${xs.map(x => `<td>${f(x).toFixed(5)}</td>`).join('')}</tr></table>`,
      hints: ['$x$가 0에 가까워질수록 값이 어떤 수에 모이는지 보세요.', `$f(x)$는 짝함수라 $\\pm$ 양쪽 값이 같습니다.`],
      solution: `값이 ${c}로 모입니다. 실제로 $\\lim_{x\\to0}\\frac{\\sin(${c}x)}{x} = ${c}$ 입니다($\\sin u \\approx u$ 이므로 $\\frac{\\sin ${c}x}{x} \\approx \\frac{${c}x}{x}$).`,
    };
  },
];

export default {
  id: 'c1u1-01',
  title: '극한: 가까이 가면 어디로 가는가',
  skill: 'c1u1.limit-concept',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>$f(x) = \\dfrac{x^2 - 1}{x - 1}$ 에 $x = 1$을 넣으면 $\\frac00$이 되어 계산할 수 없습니다. 그렇다면 $x$가 1에 <b>아주 가까울 때</b> $f(x)$는 어떤 값 근처에 있을까요? 0.99와 1.01을 머릿속으로 넣어 보세요.</p>` },
    { kind: 'explore', title: '직접 만져 보기',
      html: `<p>슬라이더 $k$를 오른쪽으로 밀면 두 점이 $x = 1$에 $10^{-k}$ 거리까지 다가갑니다. 함수를 바꿔 가며 <b>양쪽 점의 높이가 한 값으로 모이는지</b> 보세요.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-1.5, 4.5], state: { which: 'hole', k: 0.3 },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${{ hole: '구멍', moved: '값이 다른 점', jump: '점프', wild: '진동' }[k]}</option>`).join('')}</select></label>
          <label class="row">k <input type="range" min="0" max="4" step="0.05" data-s="k"></label>`, draw: limitDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('극한', 'limit')} $\\displaystyle\\lim_{x\\to a} f(x) = L$ 은 "$x$를 $a$에 충분히 가깝게 하면 $f(x)$를 $L$에 원하는 만큼 가깝게 할 수 있다"는 뜻이다.</p>
        <ul><li>$x = a$ <b>바로 그 점</b>의 값은 상관없습니다. 정의되지 않아도, 엉뚱한 값이어도 됩니다.</li>
        <li>${term('좌극한', 'left-hand limit')} $\\lim_{x\\to a^-}$ 과 ${term('우극한', 'right-hand limit')} $\\lim_{x\\to a^+}$ 이 같을 때만 극한이 존재합니다.</li>
        <li>극한이 없는 대표적 경우: 점프(양쪽이 다름), 진동(한 값으로 모이지 않음), 발산(무한대로 감).</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        `문제: $\\displaystyle\\lim_{x\\to 1}\\frac{x^2 - 1}{x - 1}$ 을 구하라.`,
        `$x = 1$을 그대로 넣으면 $\\frac00$: 이것은 "답이 없다"가 아니라 "더 살펴봐야 한다"는 신호입니다.`,
        `$x \\ne 1$ 이면 $\\dfrac{x^2 - 1}{x - 1} = \\dfrac{(x - 1)(x + 1)}{x - 1} = x + 1$.`,
        `극한은 $x = 1$ 자체를 보지 않으므로 $\\lim_{x\\to1}(x + 1) = 2$. 그래프는 $y = x + 1$ 직선에서 $(1, 2)$에 구멍이 난 모양입니다.`,
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 도함수, 수치 안정성',
      html: `<ul><li>다음 단원의 도함수 $f'(x) = \\lim_{h\\to0}\\frac{f(x + h) - f(x)}{h}$ 는 바로 이 "$\\frac00$ 꼴 극한"입니다. 신경망 학습의 기울기가 모두 여기서 나옵니다.</li>
        <li>컴퓨터에서 $h$를 너무 작게 잡으면 부동소수점 오차로 값이 망가집니다. 탐험 그래프에서 $k$를 끝까지 밀어 보면 보이는 것처럼, 수학의 극한과 수치 계산은 다릅니다. 그래서 딥러닝 프레임워크는 근사 대신 <b>자동 미분</b>을 씁니다.</li></ul>` },
    { kind: 'rigor', title: 'ε-δ 정의',
      html: `<p>$\\displaystyle\\lim_{x\\to a} f(x) = L$ 의 엄밀한 정의:</p>
        <p>$$\\forall \\varepsilon > 0\\ \\exists \\delta > 0:\\ 0 < |x - a| < \\delta \\Rightarrow |f(x) - L| < \\varepsilon$$</p>
        <p>그림으로는 "높이 $L \\pm \\varepsilon$ 의 가로 띠를 아무리 좁게 줘도, $a \\pm \\delta$ 의 세로 띠를 적당히 좁히면 (점 $a$ 자신을 빼고) 그래프가 가로 띠 안에 들어온다"입니다. $0 < |x - a|$ 조건이 "그 점의 값은 상관없다"를 수식으로 쓴 것입니다.</p>
        <p><b>예.</b> $\\lim_{x\\to1}(2x + 1) = 3$: $|f(x) - 3| = 2|x - 1|$ 이므로 $\\delta = \\varepsilon/2$ 로 잡으면 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
