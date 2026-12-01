// C1-U4 도함수의 응용 · 레슨 3: 국소 선형 근사 (AI★)
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

const FUNCS = {
  sqrt: { name: '√x, a = 4', f: Math.sqrt, a: 4, w0: 4, note: 'f″(4)/2 = −1/64 ≈ −0.0156' },
  exp: { name: 'eˣ, a = 0', f: Math.exp, a: 0, w0: 2.5, note: 'f″(0)/2 = 0.5' },
  sin: { name: 'sin x, a = 0', f: Math.sin, a: 0, w0: 3, note: 'f″(0) = 0 이라 오차가 h³ 처럼 더 빨리 줄어듭니다' },
  ln: { name: 'ln x, a = 1', f: Math.log, a: 1, w0: 0.9, note: 'f″(1)/2 = −0.5' },
};
const ASPECT = 360 / 520;

function linDraw(g, s) {
  const F = FUNCS[s.which], a = F.a, fa = F.f(a), m = dfdx(F.f, a), w = F.w0 / 2 ** s.z;
  const Lin = x => fa + m * (x - a);
  g.fn(F.f, COL.f, 2.5);
  g.line(a, fa, m, COL.tan, 2);
  g.dot(a, fa, COL.ink, 5);
  const x = a + s.t * w, h = x - a, fx = F.f(x), lx = Lin(x), err = fx - lx;
  g.segment(x, fx, x, lx, COL.df, 3);
  g.dot(x, fx, COL.f, 5); g.dot(x, lx, COL.tan, 5);
  return `확대 ×${fmt(2 ** s.z, 0)} · h = x − a = ${fmt(h, 5)}<br>
    <span style="color:${COL.f}">f(x) = ${fmt(fx, 6)}</span> · <span style="color:${COL.tan}">L(x) = ${fmt(lx, 6)}</span><br>
    <span style="color:${COL.df}">오차 = ${Math.abs(err) < 1e-12 ? '0' : err.toExponential(2)}</span>${Math.abs(h) > 1e-9 ? ` · 오차/h² = ${fmt(err / (h * h), 4)}` : ''}<br><span class="muted">${F.note}</span>`;
}

const generators = [
  rng => { // 제곱근 어림
    const n = randInt(rng, 3, 10), d = pick(rng, [-2, -1, 1, 2, 3]), N = n * n + d, est = n + d / (2 * n);
    return {
      kind: 'numeric', answer: est, tol: 1e-3, expected: est.toFixed(4),
      prompt: `$f(x) = \\sqrt x$ 의 $x = ${n * n}$ 에서의 선형 근사로 $\\sqrt{${N}}$ 을 어림하면? <span class="muted">(소수 셋째 자리까지)</span>`,
      hints: [`$L(x) = f(${n * n}) + f'(${n * n})(x - ${n * n})$, $f'(x) = \\dfrac{1}{2\\sqrt x}$`, `$f(${n * n}) = ${n}$, $f'(${n * n}) = \\dfrac{1}{${2 * n}}$`],
      solution: `$L(${N}) = ${n} + \\dfrac{${d}}{${2 * n}} \\approx ${fmt(est, 4)}$ (실제 $\\sqrt{${N}} \\approx ${fmt(Math.sqrt(N), 4)}$)`,
    };
  },
  rng => { // x^3 근처 값
    const a = pick(rng, [1, 2, -1, 3]), h = pick(rng, [0.1, -0.1, 0.05, 0.2, -0.05]), L = a ** 3 + 3 * a * a * h;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: L.toFixed(4),
      prompt: `$f(x) = x^3$ 의 $x = ${a}$ 에서의 접선(선형 근사)으로 $f(${fmt(a + h, 3)})$ 을 어림한 값은?`,
      hints: ['$L(a + h) = f(a) + f\'(a)\\,h$', `$f(${a}) = ${a ** 3}$, $f'(${a}) = ${3 * a * a}$, $h = ${h}$`],
      solution: `$${a ** 3} + ${3 * a * a}\\cdot(${h}) = ${fmt(L, 4)}$ (실제 $${fmt((a + h) ** 3, 6)}$)`,
    };
  },
  rng => { // 과대·과소
    const cases = [
      { tex: '\\sqrt{x},\\ a = 4', ans: 0, why: '$f\'\' < 0$ (위로 볼록)' }, { tex: 'e^x,\\ a = 0', ans: 1, why: '$f\'\' > 0$ (아래로 볼록)' },
      { tex: '\\ln x,\\ a = 1', ans: 0, why: '$f\'\' = -1/x^2 < 0$' }, { tex: 'x^2,\\ a = 3', ans: 1, why: '$f\'\' = 2 > 0$' },
      { tex: '\\dfrac1x,\\ a = 2', ans: 1, why: '$f\'\' = 2/x^3 > 0$' }, { tex: 'x^3,\\ a = -1', ans: 0, why: '$f\'\' = 6x < 0$' },
      { tex: '\\sin x,\\ a = \\frac{\\pi}{2}', ans: 0, why: '$f\'\' = -\\sin x < 0$' },
    ];
    const c = pick(rng, cases);
    const choices = ['과대추정 (근삿값 > 실제값)', '과소추정 (근삿값 < 실제값)'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$f(x) = ${c.tex}$ 에서의 선형 근사로 $a$ 근처의 값을 어림하면?`,
      hints: ['곡선이 접선보다 아래에 있으면 접선 값이 더 크고(과대), 위에 있으면 더 작습니다(과소).', '이계도함수의 부호(볼록한 방향)를 보세요.'],
      solution: `${c.why} 이므로 곡선이 접선의 ${c.ans ? '위' : '아래'}에 있어 ${choices[c.ans].split(' ')[0]}합니다.`,
    };
  },
  rng => { // 미분소로 오차 어림
    const s = randInt(rng, 2, 10), ds = pick(rng, [0.1, 0.01, 0.2, 0.05]), dV = 3 * s * s * ds;
    return {
      kind: 'numeric', answer: dV, tol: 1e-3, expected: dV.toFixed(4),
      prompt: `정육면체의 한 변을 ${s} cm 로 재었는데 측정 오차가 최대 ${ds} cm 입니다. 미분 $dV = V'(s)\\,ds$ 로 어림한 부피의 최대 오차는? <span class="muted">(cm³)</span>`,
      hints: ['$V = s^3$, $V\'(s) = 3s^2$', `$dV = 3\\cdot ${s}^2\\cdot ${ds}$`],
      solution: `$dV = 3\\cdot ${s * s}\\cdot ${ds} = ${fmt(dV, 4)}$ cm³`,
    };
  },
];

export default {
  id: 'c1u4-03',
  title: '국소 선형 근사',
  skill: 'c1u4.linearization',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>계산기 없이 $\\sqrt{4.1}$ 을 소수 셋째 자리까지 어림할 수 있을까요? 힌트: $\\sqrt4 = 2$ 이고, 4 근처에서 $\\sqrt x$ 의 그래프를 아주 크게 확대하면 무엇처럼 보일까요?</p>' },
    { kind: 'explore', title: '확대하면 곡선은 직선이 된다',
      html: `<p>"확대"를 올리면 점 $a$ 주변을 점점 크게 봅니다. 검은 곡선과 파란색 접선이 어떻게 되나요? 주황 막대는 접선으로 어림했을 때의 <b>오차</b>입니다. $x$ 를 $a$ 에 가까이 할 때 오차가 얼마나 빨리 줄어드는지 "오차/h²" 값으로 보세요.</p>`,
      mount: el => createGraph(el, { state: { which: 'sqrt', z: 0, t: 0.7 },
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row">확대 <input type="range" min="0" max="10" step="0.1" data-s="z"></label>
          <label class="row">x 위치 <input type="range" min="-1" max="1" step="0.01" data-s="t"></label>`,
        view: s => { const F = FUNCS[s.which], w = F.w0 / 2 ** s.z, c = F.f(F.a); return { x: [F.a - w, F.a + w], y: [c - w * ASPECT, c + w * ASPECT] }; },
        draw: linDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">미분 가능한 함수는 한 점 근처에서 접선과 거의 같다. 그 접선이 ${term('국소 선형 근사', 'local linear approximation')}이다.</p>
        <p>$$f(x) \\approx L(x) = f(a) + f'(a)(x - a) \\qquad (x \\approx a)$$</p>
        <ul><li>${term('미분', 'differential')}로 쓰면 $\\Delta y \\approx dy = f'(a)\\,dx$: "입력이 $dx$ 만큼 변하면 출력은 약 $f'(a)$ 배만큼 변한다".</li>
        <li>오차는 $h = x - a$ 보다 훨씬 빨리, 대략 $\\frac{f''(a)}{2}h^2$ 처럼 줄어듭니다. $h$ 를 10배 줄이면 오차는 약 100배 줄어듭니다.</li>
        <li>곡선이 ${term('위로 볼록', 'concave')}하면 접선이 곡선 위에 있어 과대추정, ${term('아래로 볼록', 'convex')}하면 과소추정입니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\sqrt{4.1}$ 을 선형 근사로 어림하라.',
        '$f(x) = \\sqrt x$, $a = 4$ (제곱근을 아는 가까운 점). $f(4) = 2$, $f\'(x) = \\dfrac{1}{2\\sqrt x}$ 이므로 $f\'(4) = \\dfrac14$.',
        '$L(x) = 2 + \\dfrac14(x - 4)$.',
        '$L(4.1) = 2 + \\dfrac{0.1}{4} = 2.025$. 실제 $\\sqrt{4.1} = 2.02485\\ldots$ 이므로 오차는 약 $0.00015$.',
        '$\\sqrt x$ 는 위로 볼록이라 근삿값이 조금 큽니다(과대추정). 오차 $\\approx \\frac{f\'\'(4)}{2}(0.1)^2 = -\\frac{1}{64}\\cdot 0.01 \\approx -0.00016$ 과도 맞습니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 1차 최적화는 선형 근사를 믿고 걷는다',
      html: `<ul><li><b>경사하강법의 근거</b>: $L(w + \\Delta) \\approx L(w) + L'(w)\\Delta$. 손실을 가장 빨리 줄이는 방향은 $\\Delta = -\\eta L'(w)$ 이고, 그러면 $L$ 이 약 $\\eta L'(w)^2$ 만큼 줄어듭니다. 하지만 이 근사는 $\\Delta$ 가 작을 때만 맞으므로 학습률이 커야 할 이유가 아니라 <b>작아야 할 이유</b>가 됩니다.</li>
        <li><b>민감도·설명 가능성</b>: 입력 $x$ 를 조금 바꾸면 출력이 $f'(x)\\,\\Delta x$ 만큼 바뀝니다. 입력별 기울기를 그림으로 그린 것이 saliency map이고, 같은 원리로 적대적 공격(FGSM)은 출력을 가장 크게 바꾸는 작은 $\\Delta x$ 를 찾습니다.</li>
        <li><b>활성화 함수 근사</b>: 0 근처에서 $\\sigma(x) \\approx \\frac12 + \\frac x4$, $\\tanh x \\approx x$. 초기화 직후 신경망이 거의 선형처럼 동작하는 이유이며, 아주 넓은 신경망을 초기값 근처의 선형 근사로 분석하는 이론(NTK)도 있습니다.</li></ul>` },
    { kind: 'code', title: '오차는 h²처럼 줄어든다',
      html: '<p>$h$ 를 10배씩 줄이며 선형 근사의 오차와 오차/h² 를 표로 봅니다. 함수와 점을 바꿔 보세요.</p>',
      code: `import numpy as np

f, df, a = np.sqrt, (lambda x: 0.5 / np.sqrt(x)), 4.0
L = lambda x: f(a) + df(a) * (x - a)

print(f"{'h':>8} {'f(a+h)':>12} {'L(a+h)':>12} {'오차':>12} {'오차/h^2':>10}")
for h in [1, 0.1, 0.01, 0.001]:
    x = a + h
    err = f(x) - L(x)
    print(f"{h:>8} {f(x):>12.8f} {L(x):>12.8f} {err:>12.2e} {err / h**2:>10.5f}")
print("이론값 f''(a)/2 =", -1 / (4 * a**1.5) / 2)` },
    { kind: 'rigor', title: '미분 가능성 = 좋은 선형 근사의 존재',
      html: `<p><b>동치.</b> $f$ 가 $a$ 에서 미분 가능 $\\iff$ 어떤 수 $m$ 이 있어 $f(a + h) = f(a) + mh + E(h)$, $\\displaystyle\\lim_{h\\to0}\\frac{E(h)}{h} = 0$. 이때 $m = f'(a)$.</p>
        <p>즉 오차가 $h$ 보다 <b>빨리</b> 0으로 가는 직선이 딱 하나 있고, 그것이 접선입니다. 다변수에서는 이것이 미분 가능성의 정의가 됩니다.</p>
        <p><b>오차 한계.</b> $f''$ 이 $a$ 와 $x$ 사이에서 존재하고 $|f''| \\le M$ 이면 (테일러 정리의 라그랑주 나머지)
        $$|f(x) - L(x)| = \\frac{|f''(\\xi)|}{2}(x - a)^2 \\le \\frac{M}{2}(x - a)^2.$$
        예제에서 $M = |f''(4)| = \\frac{1}{32}$ 정도이므로 $|E| \\le \\frac{1}{64}(0.1)^2 \\approx 0.00016$.</p>` },
  ],
  practice: { count: 6, generators },
};
