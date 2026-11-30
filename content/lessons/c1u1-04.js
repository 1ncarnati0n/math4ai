// C1-U1 극한과 연속 · 레슨 4: 무한대에서의 극한과 점근선
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

// 유리함수 (a x^n + ...)/(b x^m + ...) 의 차수 비교를 x 범위를 넓혀 가며 본다
const RAT = {
  same: { tex: '\\frac{3x^2 + x}{x^2 + 1}', f: x => (3 * x * x + x) / (x * x + 1), H: 3, note: '분자·분모 차수가 같음 → 최고차항 계수의 비 3/1 = 3' },
  lower: { tex: '\\frac{5x + 2}{x^2 + 1}', f: x => (5 * x + 2) / (x * x + 1), H: 0, note: '분모 차수가 더 큼 → 0' },
  higher: { tex: '\\frac{x^2}{x + 1}', f: x => (x * x) / (x + 1), H: NaN, note: '분자 차수가 더 큼 → 발산 (대신 비스듬한 점근선 y = x − 1)' },
};

function farDraw(g, s) {
  const F = RAT[s.which];
  g.fn(F.f, COL.f, 2.5);
  if (Number.isFinite(F.H)) g.hline(F.H, COL.df, 2);
  if (s.which === 'higher') { g.line(0, -1, 1, COL.df, 1.5, [6, 4]); g.vline(-1, COL.df, 1.5); }
  const X = 10 ** s.zoom;
  return `보이는 범위 x ∈ [${fmt(-X, 0)}, ${fmt(X, 0)}]<br>f(${fmt(X, 0)}) = <b>${fmt(F.f(X), 4)}</b><br><span class="muted">${F.note}</span>`;
}

const generators = [
  rng => { // 같은 차수
    const a = nonzero(rng, -6, 6), b = pick(rng, [1, 2, 3, 4]), p = randInt(rng, -5, 5), q = nonzero(rng, -5, 5);
    const L = a / b;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L),
      check: s => { const t = String(s).trim(); const v = t.includes('/') ? t.split('/').reduce((x, y) => +x / +y) : parseFloat(t); return Math.abs(v - L) < 1e-3; },
      prompt: `$\\displaystyle\\lim_{x\\to\\infty} \\frac{${a}x^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)}x}{${b}x^2 ${q < 0 ? '-' : '+'} ${Math.abs(q)}}$ 는? <span class="muted">(분수 가능, 예: <code>3/2</code>)</span>`,
      hints: ['분자와 분모를 $x^2$ 으로 나누세요.', '$\\frac{1}{x}, \\frac{1}{x^2} \\to 0$ 이므로 최고차항만 남습니다.'],
      solution: `$\\dfrac{${a} + ${p}/x}{${b} + ${q}/x^2} \\to \\dfrac{${a}}{${b}}${Number.isInteger(L) ? ` = ${L}` : ''}$`,
    };
  },
  rng => { // 차수 비교 판별
    const cases = [
      { tex: '\\frac{4x^3 - 1}{2x^3 + x}', ans: 0 }, { tex: '\\frac{x + 7}{x^2 - 3}', ans: 1 }, { tex: '\\frac{x^3}{5x^2 + 1}', ans: 2 },
      { tex: '\\frac{e^{-x}}{1}', ans: 1 }, { tex: '\\frac{6x^2}{3x^2 - x}', ans: 0 }, { tex: '\\frac{\\sqrt{x}}{x}', ans: 1 },
    ];
    const c = pick(rng, cases);
    const choices = ['0이 아닌 유한한 값', '0', '무한대로 발산'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$\\displaystyle\\lim_{x\\to\\infty} ${c.tex}$ 는?`,
      hints: ['분자와 분모 중 어느 쪽이 더 빨리 커지는지 비교하세요.'],
      solution: ['분자·분모가 같은 속도로 커지므로 최고차항 계수의 비로 수렴합니다.', '분모가 더 빨리 커지므로 0으로 갑니다.', '분자가 더 빨리 커지므로 발산합니다.'][c.ans],
    };
  },
  rng => { // 수직 점근선 위치
    const r = nonzero(rng, -4, 4), s0 = randInt(rng, -4, 4);
    if (s0 === r) return generators[2](rng);
    return {
      kind: 'numeric', answer: r, expected: String(r),
      prompt: `$f(x) = \\dfrac{(x ${s0 < 0 ? '+' : '-'} ${Math.abs(s0)})(x + 1)}{(x ${s0 < 0 ? '+' : '-'} ${Math.abs(s0)})(x ${r < 0 ? '+' : '-'} ${Math.abs(r)})}$ 의 수직 점근선은 $x = ?$`,
      hints: ['분모를 0으로 만드는 값 중, 약분되어 사라지는 것은 구멍이지 점근선이 아닙니다.'],
      solution: `$x = ${s0}$ 은 약분되어 구멍이고, $x = ${r}$ 에서만 값이 발산하므로 수직 점근선은 $x = ${r}$ 입니다.`,
    };
  },
];

export default {
  id: 'c1u1-04',
  title: '무한대에서의 극한과 점근선',
  skill: 'c1u1.limit-infinity',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>$\\dfrac{3x^2 + x}{x^2 + 1}$ 에 $x = 1000$을 넣으면 대략 얼마일까요? $x = 1{,}000{,}000$ 이면? 분자의 $+x$와 분모의 $+1$은 얼마나 중요할까요?</p>' },
    { kind: 'explore', title: '멀리서 보기',
      html: '<p>함수를 고르고 "범위" 슬라이더로 그래프를 점점 멀리서 보세요. 멀어질수록 곡선은 어떤 선(점근선)과 구별이 안 되나요?</p>',
      mount: el => createGraph(el, { state: { which: 'same', zoom: 1 },
        controls: `<label class="row">함수 <select data-s="which"><option value="same">같은 차수</option><option value="lower">분모 차수가 큼</option><option value="higher">분자 차수가 큼</option></select></label>
          <label class="row">범위 10^ <input type="range" min="0.7" max="3" step="0.05" data-s="zoom"></label>`, draw: farDraw,
        view: s => { const X = 10 ** s.zoom, F = RAT[s.which]; const c = Number.isFinite(F.H) ? F.H : 0, h = Number.isFinite(F.H) ? Math.max(4, X * 0.15) : X; return { x: [-X, X], y: [c - h, c + h] }; } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">$x \\to \\infty$ 에서는 <b>가장 빨리 커지는 항</b>만 살아남는다.</p>
        <ul><li>$\\lim_{x\\to\\infty} f(x) = L$ 이면 $y = L$ 은 ${term('수평 점근선', 'horizontal asymptote')}입니다.</li>
        <li>유리함수: 분자·분모를 분모의 최고차 $x^n$ 으로 나누면 $\\frac{1}{x^k} \\to 0$ 이 되어 최고차항만 남습니다.
          <ul><li>차수 같음 → 계수의 비</li><li>분모가 큼 → 0</li><li>분자가 큼 → $\\pm\\infty$ (수평 점근선 없음)</li></ul></li>
        <li>성장 속도 서열: $\\ln x \\ll x^p \\ll e^x$ (충분히 큰 $x$에서)</li>
        <li>$\\lim_{x\\to a} f(x) = \\pm\\infty$ 이면 $x = a$ 는 ${term('수직 점근선', 'vertical asymptote')}입니다. 약분되는 인수는 점근선이 아니라 구멍입니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\displaystyle\\lim_{x\\to\\infty}\\frac{3x^2 + x}{x^2 + 1}$',
        '분자·분모를 $x^2$ 으로 나누기: $\\dfrac{3 + \\frac1x}{1 + \\frac{1}{x^2}}$',
        '$x \\to \\infty$ 이면 $\\frac1x \\to 0$, $\\frac{1}{x^2} \\to 0$.',
        '극한 $= \\frac{3 + 0}{1 + 0} = 3$. 그래프는 $y = 3$ 에 한없이 가까워집니다.',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 시그모이드의 포화와 학습률 스케줄',
      html: `<ul><li>시그모이드 $\\sigma(x) = \\frac{1}{1 + e^{-x}}$ 는 $x \\to \\infty$ 에서 1, $x \\to -\\infty$ 에서 0이 수평 점근선입니다. 입력이 크면 출력이 거의 변하지 않아(포화) 기울기가 사라지는 <b>기울기 소실</b> 문제가 생깁니다.</li>
        <li>학습률 감소 스케줄 $\\eta_t = \\frac{\\eta_0}{1 + kt}$ 는 $t \\to \\infty$ 에서 0으로 가고, 이렇게 천천히 줄여야 학습이 한 점에 수렴합니다.</li></ul>` },
    { kind: 'rigor', title: '무한대 극한의 정의',
      html: `<p>$\\lim_{x\\to\\infty} f(x) = L \\iff \\forall\\varepsilon > 0\\ \\exists M:\\ x > M \\Rightarrow |f(x) - L| < \\varepsilon$.</p>
        <p>$\\lim_{x\\to a} f(x) = \\infty \\iff \\forall N\\ \\exists\\delta > 0:\\ 0 < |x - a| < \\delta \\Rightarrow f(x) > N$.</p>
        <p><b>예.</b> $\\lim_{x\\to\\infty}\\frac1x = 0$: $\\varepsilon$ 이 주어지면 $M = 1/\\varepsilon$ 로 잡으면 $x > M$ 일 때 $0 < \\frac1x < \\varepsilon$.</p>` },
  ],
  practice: { count: 6, generators },
};
