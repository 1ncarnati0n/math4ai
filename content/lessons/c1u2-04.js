// C1-U2 도함수: 정의와 기본 규칙 · 레슨 4: 거듭제곱 법칙과 선형성
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const poly = ts => ts.filter(([c]) => c).map(([c, v], i) => (c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v).join('') || '0';

// 정사각형 넓이 x²: 변을 dx만큼 늘리면 늘어난 넓이 = 띠 두 개(2x·dx) + 귀퉁이(dx²)
function squareDraw(g, s) {
  const x = s.x, d = s.dx;
  g.rect(g.X[0], g.Y[0], g.X[1] - g.X[0], g.Y[1] - g.Y[0], '#fff'); // 격자 가리기
  g.rect(0, 0, x, x, 'rgba(55,114,187,0.25)', COL.f);
  g.rect(x, 0, d, x, 'rgba(122,94,168,0.45)', COL.sec);
  g.rect(0, x, x, d, 'rgba(122,94,168,0.45)', COL.sec);
  g.rect(x, x, d, d, 'rgba(192,105,46,0.6)', COL.df);
  g.text(x / 2 - 0.2, x / 2, 'x²', COL.f, 15);
  g.text(-0.35, x / 2, 'x', COL.ink); g.text(x / 2, -0.05, 'x', COL.ink);
  const dA = (x + d) ** 2 - x * x;
  return `$x = ${fmt(x, 2)},\\ dx = ${fmt(d, 2)}$<br>
    <span style="color:${COL.sec}">띠 두 개 $2x\\,dx = ${fmt(2 * x * d, 3)}$</span><br>
    <span style="color:${COL.df}">귀퉁이 $dx^2 = ${fmt(d * d, 3)}$</span><br>
    $\\dfrac{\\Delta A}{dx} = 2x + dx = ${fmt(dA / (d || 1e-9), 3)}$<br><span class="muted">dx → 0 이면 귀퉁이가 사라져 $2x$</span>`;
}

// c·xⁿ 와 그 도함수: 접선 기울기(수치)와 공식 n·c·xⁿ⁻¹ 이 겹치는지 확인
function powerDraw(g, s) {
  const n = s.n, c = s.c, P = s.points.P;
  const f = x => (Number.isInteger(n) || x > 0 ? c * x ** n : NaN);
  const df = x => (Number.isInteger(n) || x > 0 ? n * c * x ** (n - 1) : NaN);
  if (!Number.isInteger(n) && P.x <= 0.05) P.x = 1;
  P.y = f(P.x);
  g.fn(f, COL.f, 2.5);
  if (s.showDf) g.fn(df, COL.df, 2, [6, 4]);
  const m = g.dfdx(f, P.x);
  if (Number.isFinite(m)) g.line(P.x, P.y, m, COL.tan, 2);
  if (s.showDf) g.dot(P.x, df(P.x), COL.df, 6);
  return `$f(x) = ${fmt(c, 2)}\\,x^{${fmt(n, 2)}}$<br>
    <span style="color:${COL.tan}">접선 기울기(측정) = ${fmt(m, 3)}</span><br>
    <span style="color:${COL.df}">공식 $${fmt(n * c, 2)}\\,x^{${fmt(n - 1, 2)}}$ = ${fmt(df(P.x), 3)}</span>`;
}

// 함수 xᵖ 의 여러 표기와 도함수 후보 (TeX)
const POW = [
  { f: '\\frac{1}{x}', p: '-1', right: '-\\frac{1}{x^2}', w: ['\\frac{1}{x^2}', '-\\frac{1}{x}', '\\ln x'] },
  { f: '\\sqrt{x}', p: '\\tfrac12', right: '\\frac{1}{2\\sqrt{x}}', w: ['\\frac{\\sqrt{x}}{2}', '2\\sqrt{x}', '\\frac{1}{\\sqrt{x}}'] },
  { f: '\\frac{1}{x^2}', p: '-2', right: '-\\frac{2}{x^3}', w: ['-\\frac{2}{x}', '\\frac{1}{2x}', '-\\frac{1}{x^3}'] },
  { f: 'x\\sqrt{x}', p: '\\tfrac32', right: '\\frac32\\sqrt{x}', w: ['\\frac32 x^{5/2}', '\\sqrt{x}', '\\frac{3}{2\\sqrt{x}}'] },
  { f: '\\frac{1}{\\sqrt{x}}', p: '-\\tfrac12', right: '-\\frac{1}{2x\\sqrt{x}}', w: ['-\\frac{1}{2\\sqrt{x}}', '\\frac{1}{2}x^{-3/2}', '\\frac{2}{\\sqrt{x}}'] },
  { f: '\\sqrt[3]{x}', p: '\\tfrac13', right: '\\frac{1}{3\\sqrt[3]{x^2}}', w: ['\\frac{1}{3}\\sqrt[3]{x}', '3\\sqrt[3]{x^2}', '\\frac{1}{\\sqrt[3]{x^2}}'] },
];

const generators = [
  rng => { // 다항식의 미분계수
    const a = nonzero(rng, -3, 3), n = randInt(rng, 2, 4), b = nonzero(rng, -5, 5), m = randInt(rng, 1, n - 1), c = randInt(rng, -6, 6), x0 = randInt(rng, -2, 2);
    const ans = a * n * x0 ** (n - 1) + b * m * x0 ** (m - 1);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${poly([[a, `x^{${n}}`], [b, m === 1 ? 'x' : `x^{${m}}`], [c, '']])}$ 일 때 $f'(${x0})$ 는?`,
      hints: ['항별로 미분합니다(선형성). 상수항의 도함수는 0입니다.', `$f'(x) = ${poly([[a * n, n - 1 === 1 ? 'x' : `x^{${n - 1}}`], [b * m, m - 1 === 0 ? '' : m - 1 === 1 ? 'x' : `x^{${m - 1}}`]])}$`],
      solution: `$f'(x) = ${poly([[a * n, n - 1 === 1 ? 'x' : `x^{${n - 1}}`], [b * m, m - 1 === 0 ? '' : m - 1 === 1 ? 'x' : `x^{${m - 1}}`]])}$ 이므로 $f'(${x0}) = ${ans}$`,
    };
  },
  rng => { // 음수·분수 지수
    const P = pick(rng, POW);
    const choices = shuffle(rng, [P.right, ...P.w]);
    const ans = choices.indexOf(P.right);
    return {
      kind: 'choice', choices: choices.map(c => `$${c}$`), answer: String(ans), expected: String(ans),
      prompt: `$\\dfrac{d}{dx}\\left(${P.f}\\right)$ 는? ($x > 0$)`,
      hints: [`먼저 $x^p$ 꼴로 바꾸세요: $${P.f} = x^{${P.p}}$`, '거듭제곱 법칙: $\\frac{d}{dx}x^p = p\\,x^{p-1}$ (지수를 앞으로 내리고 1을 뺀다)'],
      solution: `$${P.f} = x^{${P.p}}$ 이므로 도함수는 $${P.p}\\,x^{${P.p} - 1} = ${P.right}$`,
    };
  },
  rng => { // 조작: 기울기 k인 점 (x > 0)
    const t = pick(rng, [0.5, 1, 1.5, 2]), k = t * t;
    const f = x => x ** 3 / 3;
    return {
      kind: 'manipulate',
      prompt: `곡선 $y = \\dfrac{x^3}{3}$ 위의 점 P를 <b>$x > 0$</b> 쪽에서 접선 기울기가 $${k}$ 인 곳으로 옮기세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-3, 3], y: [-3, 3],
        points: [{ id: 'P', x: -2, on: f, color: COL.f, label: 'P', draggable: true, snap: 0.5 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), a * a, COL.tan, 2); return `접선 기울기 = <b>${fmt(a * a)}</b>`; } }),
      check: api => Math.abs(api.get().P - t) < 0.13,
      expected: { get: () => ({ P: t }) },
      hints: ['거듭제곱 법칙으로 $f\'(x) = x^2$', `$x^2 = ${k}$ 이고 $x > 0$`],
      solution: `$f'(x) = x^2 = ${k}$ 에서 $x = ${t}$ ($x = -${t}$ 도 기울기가 같지만 $x > 0$ 조건).`,
    };
  },
  rng => { // MSE 손실의 기울기
    const x = nonzero(rng, -3, 3), y = randInt(rng, -4, 4), w = randInt(rng, -2, 2);
    const ans = 2 * x * (w * x - y);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `데이터 한 점 $(x, y) = (${x}, ${y})$ 에 대한 손실 $L(w) = (${poly([[x, 'w'], [-y, '']])})^2$ 의 기울기 $L'(w)$ 를 $w = ${w}$ 에서 구하세요.`,
      hints: [`전개하면 $L(w) = ${poly([[x * x, 'w^2'], [-2 * x * y, 'w'], [y * y, '']])}$`, `거듭제곱 법칙: $L'(w) = ${poly([[2 * x * x, 'w'], [-2 * x * y, '']])}$`],
      solution: `$L'(w) = ${poly([[2 * x * x, 'w'], [-2 * x * y, '']])}$ 에 $w = ${w}$ 를 넣으면 $${ans}$. (예측 $${x}\\cdot(${w}) = ${x * w}$ 가 정답 ${y}보다 ${x * w > y ? '크므로 기울기가 양수' : x * w < y ? '작으므로 기울기가 음수' : '와 같으므로 기울기가 0'})`,
    };
  },
];

export default {
  id: 'c1u2-04',
  title: '거듭제곱 법칙과 선형성',
  skill: 'c1u2.power-rule',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>한 변이 $x$인 정사각형 타일이 있습니다. 변을 아주 조금($dx$) 늘리면 넓이 $x^2$ 은 대략 얼마나 늘어날까요? $dx$의 몇 배쯤일까요? 그림을 떠올려 보세요.</p>' },
    { kind: 'explore', title: '정사각형이 자라는 모습',
      html: '<p>$x$와 $dx$를 바꿔 보세요. 늘어난 넓이는 보라 띠 두 개와 주황 귀퉁이입니다. $dx$를 작게 하면 귀퉁이는 <b>훨씬 더 빨리</b> 사라집니다.</p>',
      mount: el => createGraph(el, { width: 380, height: 380, x: [-0.6, 4.4], y: [-0.6, 4.4], state: { x: 2, dx: 0.6 },
        controls: '<label class="row">x <input type="range" min="0.5" max="3.2" step="0.1" data-s="x"></label><label class="row">dx <input type="range" min="0" max="1" step="0.01" data-s="dx"></label>',
        draw: squareDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('거듭제곱 법칙', 'power rule')}: 지수를 앞으로 내리고 지수를 하나 줄인다. $\\dfrac{d}{dx}x^n = n\\,x^{n-1}$</p>
        <p class="big-idea">${term('선형성', 'linearity')}: 미분은 덧셈과 상수배를 그대로 통과한다. $(a f + b g)' = a f' + b g'$</p>
        <ul><li>정사각형 그림: $(x + dx)^2 - x^2 = 2x\\,dx + dx^2$. 띠가 $n = 2$ 개라서 계수 2가 나옵니다. 정육면체 $x^3$ 이면 판이 3장이라 $3x^2$.</li>
        <li>지수는 음수나 분수여도 됩니다: $\\frac1x = x^{-1} \\to -x^{-2}$, $\\sqrt x = x^{1/2} \\to \\frac12 x^{-1/2}$.</li>
        <li>상수의 도함수는 0(평평한 직선), $x$의 도함수는 1(기울기 1인 직선)입니다.</li></ul>` },
    { kind: 'explore', title: '공식이 정말 접선 기울기와 맞을까?',
      html: '<p>지수 $n$과 계수 $c$를 바꿔 보세요. 파란색 접선의 측정값과 공식 $n c\\,x^{n-1}$ 이 항상 같은지 확인하고, P를 끌어 보세요. 분수 지수에서는 $x > 0$ 에서만 그립니다.</p>',
      mount: el => createGraph(el, { x: [-3, 3], y: [-4, 4], state: { n: 3, c: 0.5, showDf: true },
        points: [{ id: 'P', x: 1, on: () => 0, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">n <input type="range" min="-2" max="4" step="0.5" data-s="n"><b data-out="n"></b></label>
          <label class="row">c <input type="range" min="-2" max="2" step="0.25" data-s="c"><b data-out="c"></b></label>
          <label class="row"><input type="checkbox" data-s="showDf"> 공식 $f'$ 그래프</label>`,
        draw: powerDraw }) },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = 4x^3 - 5x + \\dfrac{2}{x} + 7$ 의 도함수를 구하라.',
        '$\\frac2x$ 를 거듭제곱 꼴로 바꿉니다: $2x^{-1}$.',
        '선형성으로 항별로 미분: $4\\cdot 3x^2 - 5\\cdot 1 + 2\\cdot(-1)x^{-2} + 0$.',
        '$f\'(x) = 12x^2 - 5 - \\dfrac{2}{x^2}$',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 제곱 오차 손실의 기울기',
      html: `<ul><li>선형 모델 $\\hat y = wx$ 의 ${term('평균제곱오차', 'mean squared error')} $L(w) = \\frac1N\\sum_i (wx_i - y_i)^2$ 는 $w$에 대한 <b>이차식</b>입니다. 거듭제곱 법칙과 선형성만으로 $L'(w) = \\frac{2}{N}\\sum_i x_i(wx_i - y_i)$ 를 얻습니다.</li>
        <li>선형성 덕분에 "평균의 기울기 = 기울기의 평균"입니다. 데이터 일부(미니배치)의 기울기 평균으로 전체 기울기를 추정하는 ${term('확률적 경사 하강법', 'SGD')}이 이 성질에 기대고 있습니다.</li>
        <li>L2 정규화 $\\lambda w^2$ 를 더하면 기울기에 $2\\lambda w$ 가 더해집니다. 매 걸음 $w$를 0 쪽으로 조금씩 끌어당기는 것이 바로 <b>weight decay</b>입니다.</li></ul>` },
    { kind: 'code', title: '거듭제곱 법칙으로 선형회귀 학습하기',
      html: '<p>손으로 구한 기울기 공식으로 경사 하강법을 돌리고, 수치 미분(중앙 차분)과 일치하는지 확인합니다. 학습률 <code>lr</code>를 바꿔 보세요.</p>',
      code: `import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(-2, 2, 50)
y = 3.0 * x + rng.normal(0, 0.3, 50)     # 정답 기울기 3

L  = lambda w: np.mean((w * x - y) ** 2)
dL = lambda w: np.mean(2 * x * (w * x - y))   # 거듭제곱 법칙 + 선형성

w = 0.0
print("확인: 공식", round(dL(w), 6), " 수치", round((L(w + 1e-5) - L(w - 1e-5)) / 2e-5, 6))

lr = 0.1
for step in range(15):
    w -= lr * dL(w)
    if step % 3 == 0:
        print(f"step {step:2d}  w = {w:.4f}  L = {L(w):.4f}")
print("최종 w =", round(w, 4))` },
    { kind: 'rigor', title: '거듭제곱 법칙의 증명',
      html: `<p><b>자연수 $n$.</b> 이항정리로 $(x+h)^n = x^n + n x^{n-1}h + \\binom n2 x^{n-2}h^2 + \\cdots + h^n$. 따라서 $$\\frac{(x+h)^n - x^n}{h} = n x^{n-1} + h\\left(\\binom n2 x^{n-2} + \\cdots + h^{n-2}\\right) \\xrightarrow{h\\to0} n x^{n-1}.$$ 괄호 안의 $h^2$ 이상 항이 정사각형 그림의 "귀퉁이"입니다.</p>
        <p><b>선형성.</b> 극한의 합·상수배 법칙에서 바로 나옵니다: $\\frac{(af + bg)(x+h) - (af + bg)(x)}{h} = a\\frac{f(x+h) - f(x)}{h} + b\\frac{g(x+h) - g(x)}{h}$.</p>
        <p><b>실수 지수.</b> $x > 0$ 에서 $x^r = e^{r\\ln x}$ 로 쓰고 연쇄법칙(다음 단원)을 쓰면 $\\frac{d}{dx}x^r = e^{r\\ln x}\\cdot\\frac{r}{x} = r x^{r-1}$ 입니다. 음의 정수 지수는 몫의 법칙(다음 레슨)으로도 증명할 수 있습니다.</p>` },
  ],
  practice: { count: 6, generators },
};
