// C1-U3 도함수: 연쇄법칙과 심화 · 레슨 4: 역함수의 도함수
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const toNum = s => { const t = String(s).replace(/\s+/g, '').replace('−', '-'); if (t.includes('/')) { const [a, b] = t.split('/'); return parseFloat(a) / parseFloat(b); } return parseFloat(t); };
const near = (v, tol = 1e-3) => s => Math.abs(toNum(s) - v) <= tol;

const FN = {
  exp: { label: 'eˣ ↔ ln x', f: Math.exp, inv: x => (x > 0 ? Math.log(x) : NaN), df: Math.exp, lo: -2.5, hi: 1.3, ftex: 'e^x', itex: '\\ln x' },
  cube: { label: 'x³ ↔ ∛x', f: x => x ** 3, inv: Math.cbrt, df: x => 3 * x * x, lo: -1.45, hi: 1.45, ftex: 'x^3', itex: '\\sqrt[3]{x}' },
  sq: { label: 'x² (x ≥ 0) ↔ √x', f: x => (x >= 0 ? x * x : NaN), inv: x => (x >= 0 ? Math.sqrt(x) : NaN), df: x => 2 * x, lo: 0, hi: 1.9, ftex: 'x^2', itex: '\\sqrt{x}' },
};

// f 위의 점 (a, f(a))와 y = x 에 대해 뒤집은 점 (f(a), a). 기울기 삼각형의 가로·세로가 서로 바뀐다
function mirrorDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  if (s.last !== s.which) { s.last = s.which; P.x = (F.lo + F.hi) / 2 + 0.3; }
  P.x = Math.max(F.lo, Math.min(F.hi, P.x));
  const a = P.x, b = F.f(a), m = F.df(a);
  P.y = b;
  g.line(0, 0, 1, COL.axis, 1.5, [6, 4]);
  g.fn(F.f, COL.f, 2.5);
  g.fn(F.inv, COL.df, 2.5);
  g.line(a, b, m, COL.f, 1.5, [4, 3]);
  if (Math.abs(m) < 1e-6) g.vline(b, COL.df, 1.5, [4, 3]); else g.line(b, a, 1 / m, COL.df, 1.5, [4, 3]);
  // 기울기 삼각형: 가로 0.5
  const d = 0.5;
  g.segment(a, b, a + d, b, COL.sec, 2); g.segment(a + d, b, a + d, b + m * d, COL.tan, 2);
  g.segment(b, a, b, a + d, COL.sec, 2); g.segment(b, a + d, b + m * d, a + d, COL.tan, 2);
  g.dot(b, a, COL.df, 7);
  g.segment(a, b, b, a, COL.axis, 1, [2, 3]);
  return `<span style="color:${COL.f}">$f = ${F.ftex}$: 점 $(${fmt(a, 2)}, ${fmt(b, 2)})$, 기울기 $${fmt(m, 3)}$</span><br>
    <span style="color:${COL.df}">$f^{-1} = ${F.itex}$: 점 $(${fmt(b, 2)}, ${fmt(a, 2)})$, 기울기 $${Math.abs(m) < 1e-6 ? '\\infty' : fmt(1 / m, 3)}$</span><br>
    곱 = ${Math.abs(m) < 1e-6 ? '정의 안 됨 (수평 ↔ 수직)' : fmt(m * (1 / m), 3)}<br>
    <span class="muted">주황(가로)과 보라(세로)가 거울에서 자리를 바꿉니다.</span>`;
}

const generators = [
  rng => { // f(x) = x³ + px + q 의 역함수 미분계수
    const p = randInt(rng, 1, 4), q = randInt(rng, -3, 3), a = randInt(rng, -2, 2);
    const b = a ** 3 + p * a + q, D = 3 * a * a + p;
    return {
      kind: 'numeric', answer: 1 / D, check: near(1 / D, 1e-4), expected: `1/${D}`,
      prompt: `$f(x) = x^3 + ${p === 1 ? '' : p}x${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}$ 는 증가함수라 역함수가 있다. $(f^{-1})'(${b})$ 는? <span class="muted">(분수 가능, 예: <code>1/7</code>)</span>`,
      hints: [`먼저 $f(a) = ${b}$ 인 $a$를 찾으세요(작은 정수를 대입해 보세요).`, `$(f^{-1})'(b) = \\dfrac{1}{f'(a)}$, $f'(x) = 3x^2 + ${p}$`],
      solution: `$f(${a}) = ${b}$ 이므로 $f^{-1}(${b}) = ${a}$. $f'(${a}) = ${D}$ 이므로 $(f^{-1})'(${b}) = \\dfrac{1}{${D}}$`,
    };
  },
  rng => { // arctan, arcsin 미분계수
    const which = randInt(rng, 0, 1);
    if (which === 0) {
      const x0 = pick(rng, [0, 1, -1, 2, 3, -2]), ans = 1 / (1 + x0 * x0);
      return {
        kind: 'numeric', answer: ans, check: near(ans, 1e-4), expected: `1/${1 + x0 * x0}`,
        prompt: `$\\dfrac{d}{dx}\\arctan x$ 를 $x = ${x0}$ 에서 구하세요. <span class="muted">(분수 가능)</span>`,
        hints: ['$y = \\arctan x \\iff \\tan y = x$. 양변을 미분하면 $\\sec^2 y \\cdot y\' = 1$.', '$\\sec^2 y = 1 + \\tan^2 y = 1 + x^2$ 이므로 $y\' = \\dfrac{1}{1 + x^2}$'],
        solution: `$\\dfrac{1}{1 + (${x0})^2} = \\dfrac{1}{${1 + x0 * x0}}$`,
      };
    }
    const [x0, ansTex, ans] = pick(rng, [['0', '1', 1], ['0.6', '\\frac{5}{4}', 1.25], ['0.8', '\\frac{5}{3}', 5 / 3], ['-0.6', '\\frac{5}{4}', 1.25]]);
    return {
      kind: 'numeric', answer: ans, check: near(ans, 0.006), expected: String(ans),
      prompt: `$\\dfrac{d}{dx}\\arcsin x$ 를 $x = ${x0}$ 에서 구하세요. <span class="muted">(분수 또는 소수)</span>`,
      hints: ['$y = \\arcsin x \\iff \\sin y = x$. 양변을 미분하면 $\\cos y\\cdot y\' = 1$.', '$\\cos y = \\sqrt{1 - x^2}$ (y는 $[-\\frac\\pi2, \\frac\\pi2]$ 에 있으므로 양수)'],
      solution: `$\\dfrac{1}{\\sqrt{1 - (${x0})^2}} = ${ansTex}$`,
    };
  },
  rng => { // 표에서 역함수 미분계수 고르기
    const a = randInt(rng, 1, 3), b = a + randInt(rng, 2, 4), p = randInt(rng, 2, 6), q = p + randInt(rng, 1, 3);
    const right = `$\\frac{1}{${p}}$`, choices = shuffle(rng, [right, `$${p}$`, `$\\frac{1}{${q}}$`, `$-\\frac{1}{${p}}$`]), ans = String(choices.indexOf(right));
    return {
      kind: 'choice', choices, answer: ans, expected: ans,
      prompt: `$f(${a}) = ${b}$, $f'(${a}) = ${p}$, $f'(${b}) = ${q}$ 이다. $(f^{-1})'(${b})$ 는?`,
      hints: [`$f^{-1}(${b}) = ${a}$ 입니다. 원래 함수의 기울기는 <b>대응하는 점</b> $x = ${a}$ 에서 봐야 합니다.`],
      solution: `$(f^{-1})'(${b}) = \\dfrac{1}{f'(f^{-1}(${b}))} = \\dfrac{1}{f'(${a})} = \\dfrac{1}{${p}}$. $f'(${b}) = ${q}$ 는 함정입니다.`,
    };
  },
  rng => { // 조작: ln x 위에서 역수 기울기
    const a = pick(rng, [0.5, 1, 2]), k = 1 / a;
    const f = x => Math.log(x);
    return {
      kind: 'manipulate',
      prompt: `$y = \\ln x$ 는 $e^x$ 의 역함수입니다. 점 P를 끌어서 $\\ln x$ 의 접선 기울기가 $${k}$ 인 곳에 놓으세요. (점선 곡선 $e^x$ 위의 대응점에서 기울기는 $\\frac{1}{${k}}$ 입니다.)`,
      mount: el => createGraph(el, { width: 360, height: 300, x: [-1.5, 4.5], y: [-2, 3.5],
        points: [{ id: 'P', x: 4, on: f, color: COL.df, label: 'P', draggable: true, snap: 0.5, min: 0.5, max: 4 }],
        draw: (g, s) => {
          g.line(0, 0, 1, COL.axis, 1, [6, 4]); g.fn(Math.exp, COL.f, 1.5, [5, 4]); g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.df, 2.5);
          const x = s.points.P.x; g.line(x, f(x), 1 / x, COL.tan, 2); g.dot(f(x), x, COL.f, 5);
          return `ln x 의 기울기 = <b>${fmt(1 / x)}</b>`;
        } }),
      check: api => Math.abs(api.get().P - a) < 0.13,
      expected: { get: () => ({ P: a }) },
      hints: ['$(\\ln x)\' = \\dfrac1x$', `$\\dfrac1x = ${k}$`],
      solution: `$x = ${a}$. 대응점 $(\\ln ${a}, ${a})$ 에서 $e^x$ 의 기울기는 $e^{\\ln ${a}} = ${a}$ 이고, 그 역수가 $${k}$ 입니다.`,
    };
  },
];

export default {
  id: 'c1u3-04',
  title: '역함수의 도함수',
  skill: 'c1u3.inverse',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>그래프를 직선 $y = x$ 에 대해 거울처럼 뒤집으면 역함수의 그래프가 됩니다. 원래 그래프의 어떤 점에서 기울기가 3이었다면, 뒤집힌 그래프의 대응점에서 기울기는 얼마일까요? 기울기 = 세로/가로 라는 것을 떠올려 보세요.</p>' },
    { kind: 'explore', title: '거울에 비친 기울기 삼각형',
      html: '<p>파란 곡선 위의 점 P를 끌어 보세요. 빨간 곡선은 역함수이고, 빨간 점은 P를 $y = x$ 에 대해 뒤집은 점입니다. 두 점의 기울기 삼각형을 비교하고, 두 기울기의 곱을 보세요. $x^3$ 에서 P를 원점에 놓으면 무슨 일이 일어나나요?</p>',
      mount: el => createGraph(el, { width: 440, height: 440, x: [-3, 4], y: [-3, 4], state: { which: 'exp' },
        points: [{ id: 'P', x: 0.3, on: () => 0, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>`,
        draw: mirrorDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('역함수', 'inverse function')}의 기울기는 원래 기울기의 역수다(대응하는 점에서): $\\left(f^{-1}\\right)'(b) = \\dfrac{1}{f'(a)}$, 단 $b = f(a)$.</p>
        <ul><li>거울에 비추면 가로와 세로가 바뀌므로 기울기 $\\frac{\\text{세로}}{\\text{가로}}$ 가 뒤집힙니다.</li>
        <li>라이프니츠 표기로는 $\\dfrac{dx}{dy} = \\dfrac{1}{dy/dx}$.</li>
        <li>$f'(a) = 0$ (수평 접선)이면 역함수는 그 점에서 수직 접선을 가져 미분 불가능합니다. $\\sqrt[3]{x}$ 가 원점에서 그렇습니다.</li>
        <li>이 공식으로 새 도함수들을 얻습니다: $(\\ln x)' = \\frac1x$, $(\\arctan x)' = \\frac{1}{1 + x^2}$, $(\\arcsin x)' = \\frac{1}{\\sqrt{1 - x^2}}$.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $(\\arctan x)\'$ 을 구하라.',
        '$y = \\arctan x$ 이면 $\\tan y = x$ ($-\\frac\\pi2 < y < \\frac\\pi2$). 원래 함수 $\\tan$ 의 기울기는 $\\sec^2 y$.',
        '역수: $\\dfrac{dy}{dx} = \\dfrac{1}{\\sec^2 y} = \\dfrac{1}{1 + \\tan^2 y}$.',
        '$\\tan y = x$ 를 대입해 $x$로 쓰면 $(\\arctan x)\' = \\dfrac{1}{1 + x^2}$. 어디서나 양수이고 $|x|$ 가 커질수록 0으로: 그래프가 점점 평평해집니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 로짓, 정규화 흐름',
      html: `<ul><li><b>로짓</b>: 시그모이드 $p = \\sigma(z)$ 의 역함수가 ${term('로짓', 'logit')} $z = \\log\\frac{p}{1 - p}$ 입니다. $\\sigma'(z) = p(1 - p)$ 이므로 역함수 공식으로 바로 $\\frac{dz}{dp} = \\frac{1}{p(1 - p)}$. 확률이 0이나 1에 가까우면 로짓이 매우 민감해집니다.</li>
        <li><b>정규화 흐름</b>(normalizing flow)은 간단한 분포의 샘플 $z$를 가역 함수 $x = f(z)$ 로 바꿔 복잡한 분포를 만듭니다. 밀도는 $p_X(x) = p_Z(f^{-1}(x))\\,\\big|(f^{-1})'(x)\\big| = \\dfrac{p_Z(z)}{|f'(z)|}$: 역함수 도함수 공식 그대로입니다. 고차원에서는 이것이 야코비안 행렬식이 됩니다.</li>
        <li>$\\ln$ 의 도함수 $\\frac1x$ 도 이 공식에서 나왔습니다. 교차 엔트로피 기울기의 출발점입니다.</li></ul>` },
    { kind: 'rigor', title: '역함수 정리 (1변수)',
      html: `<p><b>정리.</b> $f$가 구간에서 연속이고 순증가(또는 순감소)이며, $a$에서 미분가능하고 $f'(a) \\ne 0$ 이면, $f^{-1}$ 은 $b = f(a)$ 에서 미분가능하고 $(f^{-1})'(b) = \\frac{1}{f'(a)}$.</p>
        <p><b>증명 개요.</b> $y \\to b$ 일 때 $x = f^{-1}(y)$ 라 하면, 연속 단조함수의 역함수도 연속이므로 $x \\to a$, 그리고 $y \\ne b \\Rightarrow x \\ne a$. 따라서 $$\\frac{f^{-1}(y) - f^{-1}(b)}{y - b} = \\frac{x - a}{f(x) - f(a)} = \\frac{1}{\\frac{f(x) - f(a)}{x - a}} \\to \\frac{1}{f'(a)}.\\ ∎$$</p>
        <p><b>공식만 빠르게.</b> $f^{-1}$ 이 미분가능하다는 것을 알면 $f(f^{-1}(x)) = x$ 를 연쇄법칙으로 미분해 $f'(f^{-1}(x))\\cdot(f^{-1})'(x) = 1$ 을 얻습니다. 미분가능성 자체는 위 증명이 보장합니다.</p>` },
  ],
  practice: { count: 6, generators },
};
