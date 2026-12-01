// C1-U2 도함수: 정의와 기본 규칙 · 레슨 6: 삼각·지수·로그 함수의 도함수
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const poly = ts => ts.filter(([c]) => c).map(([c, v], i) => (c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v).join('') || '0';
const cf = c => (c === 1 ? '' : c === -1 ? '-' : String(c)); // 계수 표기

const FN = {
  sin: { label: 'sin x', f: Math.sin, df: Math.cos, ans: 'cos x', x0: -3 },
  cos: { label: 'cos x', f: Math.cos, df: x => -Math.sin(x), ans: '−sin x', x0: -3 },
  exp: { label: 'eˣ', f: Math.exp, df: Math.exp, ans: 'eˣ (자기 자신!)', x0: -3 },
  ln: { label: 'ln x', f: x => (x > 0 ? Math.log(x) : NaN), df: x => (x > 0 ? 1 / x : NaN), ans: '1/x', x0: 0.3 },
};

// 기울기 자취로 f′를 그려 보고 정답 공식과 비교
function traceDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  if (s.last !== s.which) { s.trail = []; s.last = s.which; P.x = F.x0; }
  if (s.which === 'ln' && P.x < 0.15) P.x = 0.15;
  P.y = F.f(P.x);
  const m = F.df(P.x);
  s.trail.push([P.x, m]);
  if (s.trail.length > 600) s.trail.shift();
  g.fn(F.f, COL.f, 2.5);
  if (s.reveal) g.fn(F.df, COL.df, 2, [6, 4]);
  for (const [tx, ty] of s.trail) g.dot(tx, ty, 'rgba(192,105,46,0.45)', 2.5);
  g.line(P.x, P.y, m, COL.tan, 2);
  g.dot(P.x, m, COL.df, 7);
  return `접선 기울기 = 주황 점 높이 = <b>${fmt(m, 3)}</b><br>${s.reveal ? `<span style="color:${COL.df}">정답: $f'$ = <b>${F.ans}</b></span>` : '<span class="muted">자취가 어떤 함수처럼 보이나요?</span>'}`;
}

// bˣ 의 x = 0 에서의 기울기 = ln b. b = e 일 때 정확히 1
function baseDraw(g, s) {
  const b = s.b, f = x => b ** x, k = Math.log(b);
  g.fn(Math.exp, 'rgba(55,114,187,0.25)', 5);
  g.fn(f, COL.f, 2.5);
  g.line(0, 1, k, COL.tan, 2);
  g.line(0, 1, 1, COL.axis, 1, [4, 4]);
  g.dot(0, 1, COL.df, 6);
  const near = Math.abs(b - Math.E) < 0.03;
  return `$b = ${fmt(b, 3)}$<br>$x = 0$ 의 접선 기울기 $= ${fmt(k, 3)}$<br>
    $\\dfrac{(b^x)'}{b^x} = \\ln b = ${fmt(k, 3)}$ (모든 $x$에서 같음)<br>${near ? '<i class="ic ok"></i>$b \\approx e = 2.718\\ldots$ : 기울기 1, 도함수 = 자기 자신!' : '<span class="muted">연한 파란 곡선 = eˣ. 기울기가 1(점선)이 되는 b를 찾아보세요.</span>'}`;
}

// 도함수 짝 (TeX)
const PAIRS = [
  ['\\sin x', '\\cos x'], ['\\cos x', '-\\sin x'], ['e^x', 'e^x'], ['\\ln x', '\\frac{1}{x}'],
  ['2^x', '2^x \\ln 2'], ['\\log_2 x', '\\frac{1}{x \\ln 2}'], ['\\tan x', '\\sec^2 x'], ['-\\cos x', '\\sin x'],
];

const generators = [
  rng => { // a sin x + b cos x 의 미분계수
    const a = nonzero(rng, -4, 4), b = nonzero(rng, -4, 4), k = randInt(rng, 0, 2);
    const xt = ['0', '\\frac{\\pi}{2}', '\\pi'][k];
    const ans = [a, -b, -a][k];
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}\\sin x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\cos x$ 일 때 $f'\\left(${xt}\\right)$ 는?`,
      hints: ["$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$", `$f'(x) = ${poly([[a, '\\cos x'], [-b, '\\sin x']])}$`],
      solution: `$f'(x) = ${poly([[a, '\\cos x'], [-b, '\\sin x']])}$. $x = ${xt}$ 에서 $\\cos = ${[1, 0, -1][k]},\\ \\sin = ${[0, 1, 0][k]}$ 이므로 $f'(${xt}) = ${ans}$`,
    };
  },
  rng => { // a eˣ + b ln x 의 x = 1 에서 미분계수
    const a = nonzero(rng, -3, 3), b = nonzero(rng, -5, 5), x0 = pick(rng, [1, 2]);
    const ans = a * Math.exp(x0) + b / x0;
    return {
      kind: 'numeric', answer: ans, tol: 0.006, expected: ans.toFixed(2),
      prompt: `$f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}e^x ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\ln x$ 일 때 $f'(${x0})$ 는? <span class="muted">(소수 둘째 자리까지, $e \\approx 2.71828$)</span>`,
      hints: ["$(e^x)' = e^x$, $(\\ln x)' = \\dfrac1x$", `$f'(${x0}) = ${cf(a)}e^{${x0}} ${b < 0 ? '-' : '+'} \\dfrac{${Math.abs(b)}}{${x0}}$`],
      solution: `$f'(x) = ${cf(a)}e^x ${b < 0 ? '-' : '+'} \\dfrac{${Math.abs(b)}}{x}$ 이므로 $f'(${x0}) = ${a}\\cdot${fmt(Math.exp(x0), 4)} ${b < 0 ? '-' : '+'} ${fmt(Math.abs(b) / x0, 4)} \\approx ${ans.toFixed(2)}$`,
    };
  },
  rng => { // 도함수 짝 맞추기
    const k = randInt(rng, 0, PAIRS.length - 1), [f, df] = PAIRS[k];
    const others = shuffle(rng, PAIRS.map(p => p[1]).filter(d => d !== df)).slice(0, 3);
    const choices = shuffle(rng, [df, ...others]);
    const ans = choices.indexOf(df);
    return {
      kind: 'choice', choices: choices.map(c => `$${c}$`), answer: String(ans), expected: String(ans),
      prompt: `$\\dfrac{d}{dx}\\left(${f}\\right)$ 는?`,
      hints: ['사인→코사인→−사인→−코사인→사인 으로 돕니다. 지수함수 $b^x$ 의 도함수는 자기 자신 × $\\ln b$, 로그함수 $\\log_b x$ 는 $\\frac{1}{x\\ln b}$.'],
      solution: `$\\dfrac{d}{dx}\\left(${f}\\right) = ${df}$`,
    };
  },
  rng => { // 조작: ln x 위에서 기울기 k인 점
    const k = pick(rng, [0.5, 1, 2]), target = 1 / k;
    const f = x => Math.log(x);
    return {
      kind: 'manipulate',
      prompt: `곡선 $y = \\ln x$ 위의 점 P를 접선 기울기가 $${k}$ 인 곳으로 옮기세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.5, 5], y: [-2.5, 2.5],
        points: [{ id: 'P', x: 4, on: f, color: COL.f, label: 'P', draggable: true, snap: 0.5, min: 0.5, max: 4.5 }],
        draw: (g, s) => { g.fn(x => (x > 0 ? Math.log(x) : NaN), COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), 1 / a, COL.tan, 2); return `접선 기울기 = <b>${fmt(1 / a)}</b>`; } }),
      check: api => Math.abs(api.get().P - target) < 0.13,
      expected: { get: () => ({ P: target }) },
      hints: ["$(\\ln x)' = \\dfrac1x$", `$\\dfrac1x = ${k}$ 를 풀면?`],
      solution: `$\\dfrac1x = ${k}$ 이므로 $x = ${target}$. 로그함수는 오른쪽으로 갈수록 점점 완만해집니다.`,
    };
  },
];

export default {
  id: 'c1u2-06',
  title: '삼각·지수·로그 함수의 도함수',
  skill: 'c1u2.trig-exp-log',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>$y = \\sin x$ 의 그래프를 떠올려 보세요. $x = 0$ 에서 가장 가파르게 올라가고, 꼭대기 $x = \\frac\\pi2$ 에서 평평하고, $x = \\pi$ 에서 가장 가파르게 내려갑니다. 이 "기울기"들을 이으면 어떤 낯익은 함수가 될까요?</p>' },
    { kind: 'explore', title: '기울기 자취로 도함수 알아맞히기',
      html: '<p>함수를 고르고 <b>자동으로 쓸어 보기</b>를 누르거나 P를 직접 끌어 보세요. 주황 자취가 무슨 함수인지 맞혀 본 뒤 정답을 켜세요. $e^x$ 에서는 놀라운 일이 일어납니다.</p>',
      mount: el => createGraph(el, { x: [-3.5, 3.5], y: [-2.5, 3.5], state: { which: 'sin', reveal: false, trail: [] },
        points: [{ id: 'P', x: -3, on: () => 0, color: COL.f, label: 'P', draggable: true, min: -3.4, max: 3.4 }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="reveal"> 정답 보기</label>
          <button data-act="sweep">자동으로 쓸어 보기</button>`,
        draw: traceDraw,
        actions: { sweep: api => { const s = api.state, lo = s.which === 'ln' ? 0.15 : -3.4; s.trail = []; api.animate(t => { s.points.P.x = lo + (3.4 - lo) * t; }, 3000); } } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$, $(e^x)' = e^x$, $(\\ln x)' = \\dfrac1x$.</p>
        <ul><li>사인의 기울기는 코사인: 원 위를 도는 점의 높이가 바뀌는 속도는 그 점의 가로 위치와 같습니다(각도는 ${term('라디안', 'radian')}이어야 합니다).</li>
        <li>$e^x$ 는 "기울기 = 높이"인 유일한(상수배 제외) 함수입니다. 일반 밑 $b^x$ 는 $(b^x)' = b^x \\ln b$ 이고, 아래 탐험에서 보듯 $\\ln b = 1$ 이 되는 밑이 바로 ${term('자연상수', "Euler's number")} $e \\approx 2.718$ 입니다.</li>
        <li>$\\ln x$ 는 $e^x$ 의 역함수라서 기울기가 역수가 됩니다: $\\frac1x$. 로그는 큰 값에서 점점 완만해집니다.</li></ul>` },
    { kind: 'explore', title: '왜 하필 e인가',
      html: '<p>밑 $b$를 바꿔 보세요. $b^x$ 의 기울기는 항상 자기 높이의 $\\ln b$ 배입니다. 이 배율이 정확히 1이 되는 $b$를 찾아보세요.</p>',
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-0.5, 4.5], state: { b: 2 },
        controls: '<label class="row">b <input type="range" min="1.2" max="4" step="0.002" data-s="b"><b data-out="b"></b></label>', draw: baseDraw }) },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = 3e^x - 2\\ln x + \\sin x$ 의 $f\'(1)$ 을 구하라.',
        '선형성으로 항별 미분: $f\'(x) = 3e^x - \\dfrac2x + \\cos x$.',
        '$x = 1$ 대입: $3e - 2 + \\cos 1$ (라디안).',
        '$\\approx 3(2.71828) - 2 + 0.54030 \\approx 6.695$.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 지수와 로그가 학습을 깔끔하게 만든다',
      html: `<ul><li><b>로그 가능도</b>: 확률의 곱 $\\prod p_i$ 는 금방 0으로 사라지지만 로그를 씌우면 합 $\\sum \\log p_i$ 가 됩니다. $(\\ln p)' = \\frac1p$ 이므로 ${term('교차 엔트로피', 'cross-entropy')} $-\\log p$ 는 정답 확률 $p$가 작을수록 기울기가 커져 크게 틀린 예측을 강하게 고칩니다.</li>
        <li><b>softmax와 sigmoid</b>: $e^z$ 는 미분해도 자기 자신이라, $\\sigma(z) = \\frac{1}{1 + e^{-z}}$ 의 도함수가 $\\sigma(1 - \\sigma)$ 처럼 <b>출력만으로</b> 표현됩니다(다음 단원 활성함수 레슨).</li>
        <li><b>위치 인코딩</b>: Transformer의 사인·코사인 위치 인코딩은 미분해도 사인·코사인이라 부드럽고 주기적인 신호를 줍니다.</li></ul>` },
    { kind: 'code', title: '공식과 수치 미분 비교 표',
      html: '<p>네 함수의 도함수 공식을 중앙 차분으로 검산합니다. 마지막 줄은 $\\frac{e^h - 1}{h} \\to 1$, 즉 $e$의 정의를 확인합니다.</p>',
      code: `import numpy as np

h = 1e-5
num = lambda f, x: (f(x + h) - f(x - h)) / (2 * h)
table = {
    "sin x": (np.sin, np.cos),
    "cos x": (np.cos, lambda x: -np.sin(x)),
    "e^x":   (np.exp, np.exp),
    "ln x":  (np.log, lambda x: 1 / x),
}
xs = np.array([0.5, 1.0, 2.0])
for name, (f, df) in table.items():
    print(f"{name:6s} 공식 {np.round(df(xs), 5)}  수치 {np.round(num(f, xs), 5)}")

for hh in [1e-1, 1e-3, 1e-5]:
    print(f"(e^h - 1)/h, h={hh:g}:", (np.exp(hh) - 1) / hh)` },
    { kind: 'rigor', title: '두 가지 기본 극한에서 모든 것이 나온다',
      html: `<p><b>사인.</b> 덧셈정리로 $\\dfrac{\\sin(x+h) - \\sin x}{h} = \\sin x\\cdot\\dfrac{\\cos h - 1}{h} + \\cos x\\cdot\\dfrac{\\sin h}{h}$. 기본 극한 $\\lim_{h\\to0}\\frac{\\sin h}{h} = 1$ (부채꼴 넓이 비교, 라디안 필요)과 $\\lim_{h\\to0}\\frac{\\cos h - 1}{h} = 0$ 에서 $(\\sin x)' = \\cos x$. 코사인도 같은 방법.</p>
        <p><b>지수.</b> $\\dfrac{e^{x+h} - e^x}{h} = e^x\\cdot\\dfrac{e^h - 1}{h}$. $e$는 바로 $\\lim_{h\\to0}\\frac{e^h - 1}{h} = 1$ 이 되도록 고른 수입니다(동치로 $e = \\lim_{n\\to\\infty}(1 + \\frac1n)^n$). 일반 밑은 $b^x = e^{x\\ln b}$.</p>
        <p><b>로그.</b> $y = \\ln x \\iff x = e^y$. 양변을 $x$로 미분하면(음함수 미분, 다음 단원) $1 = e^y y'$, 따라서 $y' = \\frac{1}{e^y} = \\frac1x$.</p>` },
  ],
  practice: { count: 6, generators },
};
