// C1-U2 도함수: 정의와 기본 규칙 · 레슨 4: 거듭제곱 법칙과 선형성
// 카드형(2026-12): 지금까지의 결과에서 규칙 찾기 → 정사각형·정육면체 그림 → 일반 n 유도(곱 펼치기) → 음수·분수 지수 → 상수배·합(선형성).
// 범위: 곱·몫의 법칙은 c1u2-05, 지수함수 bˣ(지수가 변수)는 c1u2-06, 실수 지수의 증명(연쇄법칙)은 c1u3.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const num = x => String(+x.toFixed(6));

// ---------- 숫자로 먼저: x⁴ 의 x = 1 에서의 차분몫 ----------
const q4 = h => ((1 + h) ** 4 - 1) / h;
const HS = [0.5, 0.1, 0.01, 0.001];
const x4Table = `<table class="numtab">
  <tr><th>$h$</th>${HS.map(h => `<td>${h}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{(1+h)^4 - 1}{h}$</th>${HS.map(h => `<td>${num(q4(h))}</td>`).join('')}</tr></table>`;
function x4Draw(g) {
  const f = x => x ** 4;
  g.fn(f, COL.f, 2.5);
  for (const h of [0.5, 0.1]) { g.line(1, 1, q4(h), COL.sec, 1.5); g.dot(1 + h, f(1 + h), COL.sec, 4); }
  g.line(1, 1, 4, COL.tan, 2, [6, 4]);
  g.dot(1, 1, COL.f, 5);
  return `${c(COL.sec, '할선')}($h = 0.5, 0.1$) · ${c(COL.tan, '기울기 4인 직선')}`;
}

// ---------- 정사각형 넓이 x²: 변을 dx만큼 늘리면 늘어난 넓이 = 띠 두 개(2x·dx) + 귀퉁이(dx²) ----------
function squareDraw(g, s) {
  const x = s.x, d = s.dx;
  g.rect(g.X[0], g.Y[0], g.X[1] - g.X[0], g.Y[1] - g.Y[0], COL.bg); // 격자 가리기
  g.rect(0, 0, x, x, PAL.inkSoft, COL.f);
  g.rect(x, 0, d, x, PAL.violetSoft, COL.sec);
  g.rect(0, x, x, d, PAL.violetSoft, COL.sec);
  g.rect(x, x, d, d, PAL.orangeSoft, COL.df);
  g.text(x / 2 - 0.2, x / 2, 'x²', COL.f, 15);
  g.text(-0.35, x / 2, 'x', COL.ink); g.text(x / 2, -0.05, 'x', COL.ink);
  const dA = (x + d) ** 2 - x * x;
  return `$x = ${fmt(x, 2)},\\ dx = ${fmt(d, 2)}$ · ${c(COL.sec, `띠 두 개 $2x\\,dx = ${fmt(2 * x * d, 3)}$`)} · ${c(COL.df, `귀퉁이 $dx^2 = ${fmt(d * d, 3)}$`)}<br>
    $\\dfrac{\\Delta A}{dx} = 2x + dx = ${d ? fmt(dA / d, 3) : fmt(2 * x, 3)}$<br><span class="muted">dx → 0 이면 귀퉁이가 사라져 $2x$</span>`;
}

// ---------- 직접 해 보기: c·xⁿ 와 그 도함수 ----------
function powerDraw(g, s) {
  const n = s.n, k = s.c, P = s.points.P;
  const f = x => (Number.isInteger(n) || x > 0 ? k * x ** n : NaN);
  const df = x => (Number.isInteger(n) || x > 0 ? n * k * x ** (n - 1) : NaN);
  if (!Number.isInteger(n) && P.x <= 0.05) P.x = 1;
  P.y = f(P.x);
  g.fn(f, COL.f, 2.5);
  if (s.showDf) g.fn(df, COL.df, 2, [6, 4]);
  const m = g.dfdx(f, P.x);
  if (Number.isFinite(m)) g.line(P.x, P.y, m, COL.tan, 2);
  if (s.showDf) g.dot(P.x, df(P.x), COL.df, 6);
  return `$f(x) = ${fmt(k, 2)}\\,x^{${fmt(n, 2)}}$<br>
    ${c(COL.tan, `접선 기울기(측정) = ${fmt(m, 3)}`)}<br>
    ${c(COL.df, `공식 $${fmt(n * k, 2)}\\,x^{${fmt(n - 1, 2)}}$ = ${fmt(df(P.x), 3)}`)}`;
}

// ---------- 음수 지수: 1/x 과 그 도함수 ----------
function invDraw(g) {
  g.fn(x => 1 / x, COL.f, 2.5);
  g.fn(x => -1 / (x * x), COL.df, 2, [6, 4]);
  return `${c(COL.f, '$y = x^{-1}$')} · ${c(COL.df, "$y' = -x^{-2}$")}: 어디서나 음수(내리막)`;
}

// ---------- 상수배: 세로로 늘이면 기울기도 같은 배수 ----------
function scaleDraw(g, s) {
  const k = s.k, f = x => x * x / 2;
  g.fn(f, COL.gray, 2, [4, 4]);
  g.fn(x => k * f(x), COL.f, 2.5);
  g.line(1, f(1), 1, COL.gray, 1.5, [4, 4]);
  g.line(1, k * f(1), k, COL.tan, 2);
  g.dot(1, k * f(1), COL.tan, 6);
  return `${c(COL.gray, '$f(x) = \\frac{x^2}{2}$ (점선), $x = 1$ 의 기울기 1')}<br>
    ${c(COL.f, `$${fmt(k, 2)}f(x)$`)}, ${c(COL.tan, `$x = 1$ 의 기울기 $${fmt(k, 2)}$`)}`;
}

// ---------- 연습 문제 ----------
// 함수 xᵖ 의 여러 표기와 도함수 후보 (TeX)
const POW = [
  { f: '\\frac{1}{x}', p: '-1', right: '-\\frac{1}{x^2}', w: ['\\frac{1}{x^2}', '-\\frac{1}{x}', '\\ln x'] },
  { f: '\\sqrt{x}', p: '\\tfrac12', right: '\\frac{1}{2\\sqrt{x}}', w: ['\\frac{\\sqrt{x}}{2}', '2\\sqrt{x}', '\\frac{1}{\\sqrt{x}}'] },
  { f: '\\frac{1}{x^2}', p: '-2', right: '-\\frac{2}{x^3}', w: ['-\\frac{2}{x}', '\\frac{1}{2x}', '-\\frac{1}{x^3}'] },
  { f: 'x\\sqrt{x}', p: '\\tfrac32', right: '\\frac32\\sqrt{x}', w: ['\\frac32 x^{5/2}', '\\sqrt{x}', '\\frac{3}{2\\sqrt{x}}'] },
  { f: '\\frac{1}{\\sqrt{x}}', p: '-\\tfrac12', right: '-\\frac{1}{2x\\sqrt{x}}', w: ['-\\frac{1}{2\\sqrt{x}}', '\\frac{1}{2}x^{-3/2}', '\\frac{2}{\\sqrt{x}}'] },
  { f: '\\sqrt[3]{x}', p: '\\tfrac13', right: '\\frac{1}{3\\sqrt[3]{x^2}}', w: ['\\frac{1}{3}\\sqrt[3]{x}', '3\\sqrt[3]{x^2}', '\\frac{1}{\\sqrt[3]{x^2}}'] },
];

const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$(x + h)^n$ 을 전개했을 때 $h$ 의 1차 항이 $n x^{n-1} h$ 인 이유는?',
    '$n$ 개의 괄호 중 정확히 하나에서 $h$ 를, 나머지에서 $x$ 를 고르는 방법이 $n$ 가지이기 때문',
    ['$h$ 가 아주 작아서 $n$ 배로 근사하기 때문', '$x^n$ 을 $n$ 으로 나눈 값이기 때문', '마지막 괄호에서만 $h$ 를 고를 수 있기 때문'],
    '$(x+h)(x+h)\\cdots(x+h)$ 를 펼치면 각 괄호에서 $x$ 나 $h$ 를 하나씩 골라 곱한 항들이 나옵니다. $h$ 를 딱 한 번 고르는 방법은 $n$ 가지이고 각각 $x^{n-1}h$ 이므로 합이 $n x^{n-1}h$ 입니다. 정사각형의 띠 2개, 정육면체의 판 3장이 이것입니다.'],
  ['$\\dfrac{d}{dx}(5x^3) = 5\\cdot\\dfrac{d}{dx}(x^3)$ 인 이유는?',
    '차분몫에서 상수 5를 밖으로 묶어 낼 수 있고, 극한에서도 상수배는 그대로 남기 때문',
    ['5는 상수라서 미분하면 0이 되기 때문', '거듭제곱 법칙이 계수에도 적용되기 때문', '$x^3$ 의 지수와 5를 곱하기 때문'],
    '$\\frac{5(x+h)^3 - 5x^3}{h} = 5\\cdot\\frac{(x+h)^3 - x^3}{h}$. 그래프로는 세로로 5배 늘인 것이라 모든 기울기도 5배가 됩니다. "상수의 도함수는 0"은 상수가 <b>더해질</b> 때의 이야기입니다.'],
  ['상수함수 $f(x) = 7$ 의 도함수가 0인 이유는?',
    '그래프가 수평선이라 어느 점에서든 기울기가 0이기 때문',
    ['7은 거듭제곱이 없어서 공식을 쓸 수 없기 때문', '7을 미분하면 지수 0을 앞으로 내려 7·0이 되지만, 그건 우연이기 때문', '함숫값이 양수이기 때문'],
    '차분몫이 $\\frac{7 - 7}{h} = 0$ 으로 언제나 0입니다. 그래프로는 수평선이고, 높이가 얼마든 수평선의 기울기는 0입니다.'],
  ['$\\sqrt{x}$ 를 미분하기 전에 $x^{1/2}$ 로 바꿔 쓰는 이유는?',
    '거듭제곱 법칙 $\\frac{d}{dx}x^p = p x^{p-1}$ 은 $x^p$ 꼴에만 바로 쓸 수 있기 때문',
    ['제곱근은 미분할 수 없기 때문', '$x^{1/2}$ 이 $\\sqrt{x}$ 보다 큰 값이기 때문', '분수 지수를 쓰면 도함수가 0이 되기 때문'],
    '$\\sqrt{x} = x^{1/2}$ 로 쓰면 규칙을 그대로 적용해 $\\frac12 x^{-1/2} = \\frac{1}{2\\sqrt{x}}$ 를 얻습니다. 레슨 2에서 유리화로 힘들게 구한 결과와 같습니다.'],
];

const generators = [
  rng => { // 다항식의 미분계수
    const a = nonzero(rng, -3, 3), n = randInt(rng, 2, 4), b = nonzero(rng, -5, 5), m = randInt(rng, 1, n - 1), k = randInt(rng, -6, 6), x0 = randInt(rng, -2, 2);
    const ans = a * n * x0 ** (n - 1) + b * m * x0 ** (m - 1);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${poly([[a, `x^{${n}}`], [b, m === 1 ? 'x' : `x^{${m}}`], [k, '']])}$ 일 때 $f'(${x0})$ 는?`,
      hints: ['항별로 미분합니다(선형성). 상수항의 도함수는 0입니다.', `$f'(x) = ${poly([[a * n, n - 1 === 1 ? 'x' : `x^{${n - 1}}`], [b * m, m - 1 === 0 ? '' : m - 1 === 1 ? 'x' : `x^{${m - 1}}`]])}$`],
      solution: `$f'(x) = ${poly([[a * n, n - 1 === 1 ? 'x' : `x^{${n - 1}}`], [b * m, m - 1 === 0 ? '' : m - 1 === 1 ? 'x' : `x^{${m - 1}}`]])}$ 이므로 $f'(${x0}) = ${ans}$`,
    };
  },
  rng => { // 음수·분수 지수
    const P = pick(rng, POW);
    const choices = shuffle(rng, [P.right, ...P.w]);
    const ans = choices.indexOf(P.right);
    return {
      kind: 'choice', choices: choices.map(t => `$${t}$`), answer: String(ans), expected: String(ans),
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
        draw: (g, s) => { g.fn(f, COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), a * a, COL.tan, 2); return `${c(COL.tan, '접선 기울기')} = <b>${fmt(a * a)}</b>`; } }),
      check: api => Math.abs(api.get().P - t) < 0.13,
      expected: { get: () => ({ P: t }) },
      hints: ['거듭제곱 법칙으로 $f\'(x) = x^2$', `$x^2 = ${k}$ 이고 $x > 0$`],
      solution: `$f'(x) = x^2 = ${k}$ 에서 $x = ${t}$ ($x = -${t}$ 도 기울기가 같지만 $x > 0$ 조건).`,
    };
  },
  rng => { // MSE 손실의 기울기
    const x = nonzero(rng, -3, 3), y = randInt(rng, -4, 4), w = randInt(rng, -2, 2);
    const ans = 2 * x * (w * x - y), e = w * x - y;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `데이터 한 점 $(x, y) = (${x}, ${y})$ 에 대한 손실 $L(w) = (${poly([[x, 'w'], [-y, '']])})^2$ 의 기울기 $L'(w)$ 를 $w = ${w}$ 에서 구하세요.`,
      hints: [`전개하면 $L(w) = ${poly([[x * x, 'w^2'], [-2 * x * y, 'w'], [y * y, '']])}$`, `거듭제곱 법칙: $L'(w) = ${poly([[2 * x * x, 'w'], [-2 * x * y, '']])}$`],
      solution: `$L'(w) = ${poly([[2 * x * x, 'w'], [-2 * x * y, '']])}$ 에 $w = ${w}$ 를 넣으면 $${ans}$. 이 값은 $2x \\cdot (\\text{오차})$, 즉 $${2 * x} \\times (${e})$ 입니다. 오차 $wx - y = ${x * w} - (${y})$ 가 0이면 기울기도 0이고, 부호는 오차의 부호와 입력 $x$ 의 부호가 함께 정합니다.`,
    };
  },
  rng => { // 여러 단계: 접선의 y절편
    const a = nonzero(rng, -2, 2), b = randInt(rng, -3, 3), r = randInt(rng, -5, 5), x0 = nonzero(rng, -2, 2);
    const f = x => a * x ** 3 + b * x * x + r, m = 3 * a * x0 * x0 + 2 * b * x0, y0 = f(x0), ans = y0 - x0 * m;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `곡선 $y = ${poly([[a, 'x^3'], [b, 'x^2'], [r, '']])}$ 위의 점 $x = ${x0}$ 에서 그은 접선이 $y$ 축과 만나는 점의 $y$ 좌표(접선의 $y$ 절편)는?`,
      hints: [
        `1단계: 접점의 높이 $f(${x0}) = ${y0}$.`,
        `2단계: 거듭제곱 법칙으로 $f'(x) = ${poly([[3 * a, 'x^2'], [2 * b, 'x']])}$, 따라서 접선 기울기 $f'(${x0}) = ${m}$.`,
        `3단계: 접선은 $y - (${y0}) = ${m}\\,(x - (${x0}))$. 여기에 $x = 0$ 을 넣고 $y$ 를 구하세요.`,
      ],
      solution: `접점 $(${x0}, ${y0})$, 기울기 $${m}$. $y$ 절편은 $${y0} - (${x0})\\cdot(${m}) = ${ans}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['정의 $\\lim_{h\\to0}\\frac{f(x+h) - f(x)}{h}$ 로 돌아가 무엇이 남고 무엇이 지워지는지 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u2-04',
  title: '거듭제곱 법칙과 선형성',
  skill: 'c1u2.power-rule',
  cards: [
    { tag: '생각해 보기', title: '타일이 조금 자라면',
      html: `<p>한 변이 $x$ 인 정사각형 타일이 있습니다. 넓이는 $x^2$ 입니다. 변을 아주 조금, $dx$ 만큼 늘리면 넓이는 대략 얼마나 늘어날까요? $dx$ 의 몇 배쯤일까요?</p>
        <p>머릿속에서 정사각형을 오른쪽과 위로 살짝 늘려 보세요. 새로 생긴 부분은 어떤 모양들로 이루어져 있나요? 이번 레슨의 규칙 하나가 이 그림 안에 통째로 들어 있습니다.</p>` },

    { tag: '왜 필요한가', title: '매번 정의로 계산할 수는 없다',
      html: `<p>지금까지 정의 $\\lim_{h\\to0}\\frac{f(x+h) - f(x)}{h}$ 로 여러 도함수를 구했습니다. 전개하고, 통분하고, 유리화하는 과정이 매번 필요했습니다. $x^{10}$ 이나 $5x^7 - 3x^4 + x$ 를 이렇게 계산하려면 끝이 없습니다.</p>
        <p>그래서 결과들을 모아 놓고 <b>규칙</b>을 찾아봅니다.</p>
        <table class="numtab"><tr><th>$f(x)$</th><td>$x$</td><td>$x^2$</td><td>$x^3$</td><td>$x^{-1} = \\frac1x$</td><td>$x^{1/2} = \\sqrt{x}$</td></tr>
          <tr><th>$f'(x)$</th><td>$1$</td><td>$2x$</td><td>$3x^2$</td><td>$-x^{-2}$</td><td>$\\frac12 x^{-1/2}$</td></tr></table>
        <p>$x^2$ 과 $x^3$ 은 레슨 1, $\\frac1x$ 과 $\\sqrt{x}$ 는 레슨 2에서 정의로 구한 결과입니다. 지수와 계수 사이에 어떤 관계가 보이나요?</p>`,
      check: { kind: 'numeric', answer: 4, expected: '4',
        prompt: '표의 규칙이 계속된다면, $x^4$ 의 도함수의 $x = 1$ 에서의 값은?',
        hint: '각 열에서 원래 지수가 도함수의 어디로 갔는지 보세요. $x^3 \\to 3x^2$.',
        why: '지수가 앞으로 내려와 계수가 되고, 지수는 하나 줄어듭니다. 그러면 $(x^4)\' = 4x^3$ 이고 $x = 1$ 에서 4입니다. 다음 카드에서 숫자로 확인합니다.' } },

    { tag: '숫자로 먼저', title: '추측을 숫자로 확인',
      html: `<p>추측이 맞는지 $x^4$ 의 $x = 1$ 에서 할선 기울기를 직접 계산합니다.</p>
        ${x4Table}
        <p>간격이 줄수록 4에 다가갑니다. 그리고 4와의 차이가 대략 $h$ 의 6배라는 점도 보입니다($h = 0.01$ 이면 약 0.06). 이 "6"이 어디서 왔는지도 곧 알게 됩니다.</p>`,
      mount: el => createGraph(el, { x: [0, 1.8], y: [-0.5, 6], height: 260, draw: x4Draw }) },

    { tag: '직접 해 보기', title: '정사각형이 자라는 모습',
      html: `<p>$x$ 와 $dx$ 를 바꿔 보세요. 늘어난 넓이는 ${c(COL.sec, '띠 두 개')}와 ${c(COL.df, '귀퉁이')} 하나입니다.</p>
        <p>띠 하나의 넓이는 $x\\cdot dx$, 귀퉁이는 $dx\\cdot dx = dx^2$ 입니다.</p>`,
      mount: el => createGraph(el, { width: 380, height: 380, x: [-0.6, 4.4], y: [-0.6, 4.4], state: { x: 2, dx: 0.6 },
        controls: '<label class="row">x <input type="range" min="0.5" max="3.2" step="0.1" data-s="x"></label><label class="row">dx <input type="range" min="0" max="1" step="0.01" data-s="dx"></label>',
        draw: squareDraw }) },

    { tag: '직접 해 보기', title: '귀퉁이가 먼저 사라진다',
      html: `<p>이번에는 $dx$ 를 0 쪽으로 줄여 보세요.</p>
        <p>${c(COL.sec, '띠')}는 $dx$ 에 비례해 얇아지지만, ${c(COL.df, '귀퉁이')}는 $dx^2$ 이라서 <b>훨씬 더 빨리</b> 사라집니다. $dx = 0.1$ 이면 띠 하나는 $0.1x$ 인데 귀퉁이는 0.01입니다.</p>`,
      mount: el => createGraph(el, { width: 380, height: 380, x: [-0.6, 4.4], y: [-0.6, 4.4], state: { x: 2, dx: 0.3 },
        controls: '<label class="row">x <input type="range" min="0.5" max="3.2" step="0.1" data-s="x"></label><label class="row">dx <input type="range" min="0" max="1" step="0.01" data-s="dx"></label>',
        draw: squareDraw }) },

    { tag: '유도', title: '그림을 식으로: x²',
      html: '<p>방금 본 그림을 그대로 식으로 옮기면 $(x^2)\' = 2x$ 가 나옵니다.</p>',
      steps: [
        '<b>1단계.</b> 늘어난 넓이: $\\Delta A = (x + dx)^2 - x^2 = 2x\\,dx + dx^2$. 앞의 $2x\\,dx$ 가 띠 두 개, 뒤의 $dx^2$ 이 귀퉁이입니다.',
        '<b>2단계.</b> 변화율을 보려면 가로 변화 $dx$ 로 나눕니다: $\\dfrac{\\Delta A}{dx} = 2x + dx$.',
        '<b>3단계.</b> $dx \\to 0$ 이면 귀퉁이에서 온 $dx$ 가 사라지고 $2x$ 만 남습니다. 계수 2는 <b>띠가 두 개</b>라서 생긴 것입니다.',
      ] },

    { tag: '유도', title: '한 차원 올려서: x³',
      html: `<p>이번에는 한 변이 $x$ 인 정육면체(부피 $x^3$)를 세 방향으로 $dx$ 만큼 늘립니다. 늘어난 부피는 세 종류의 조각으로 나뉩니다.</p>
        <p>$$(x + dx)^3 - x^3 = \\underbrace{3x^2\\,dx}_{\\text{판 3장}} + \\underbrace{3x\\,dx^2}_{\\text{막대 3개}} + \\underbrace{dx^3}_{\\text{작은 정육면체}}$$</p>
        <p>세 면에 붙는 얇은 판이 3장($x \\times x \\times dx$), 모서리를 따라 붙는 가는 막대가 3개($x \\times dx \\times dx$), 꼭짓점의 작은 정육면체가 1개입니다. $dx$ 로 나누고 $dx \\to 0$ 으로 보내면 막대와 작은 정육면체는 사라지고 <b>판 3장</b> $3x^2$ 만 남습니다. "추측을 숫자로 확인" 카드의 $x^4$ 표에서 보인 오차 "6h"는 이런 막대 조각들($\\binom42 = 6$ 개)에서 온 것입니다.</p>` },

    { tag: '유도', title: '아무 n에서나: 괄호 n개 펼치기',
      html: `<p>4차원 이상은 그림으로 그릴 수 없지만, 같은 생각을 식으로 할 수 있습니다. $(x + h)^n$ 은 괄호 $n$ 개의 곱입니다.</p>
        <p>$$(x + h)^n = \\underbrace{(x + h)(x + h)\\cdots(x + h)}_{n\\text{개}}$$</p>`,
      steps: [
        '<b>1단계.</b> 곱을 펼치면, 각 괄호에서 $x$ 와 $h$ 중 하나씩 골라 곱한 항들의 합이 됩니다.',
        '<b>2단계.</b> 모든 괄호에서 $x$ 를 고르면 $x^n$. 이 항은 $f(x+h) - f(x)$ 에서 $-x^n$ 과 지워집니다.',
        '<b>3단계.</b> 정확히 한 괄호에서만 $h$ 를 고르면 $x^{n-1}h$. 어느 괄호에서 $h$ 를 고를지 $n$ 가지이므로 합은 $n\\,x^{n-1}h$. 이것이 "띠 $n$ 개"입니다.',
        '<b>4단계.</b> 두 개 이상의 괄호에서 $h$ 를 고른 항은 모두 $h^2$ 이상을 포함합니다(귀퉁이와 막대). 그래서 $$\\frac{(x+h)^n - x^n}{h} = n\\,x^{n-1} + h\\cdot(\\text{나머지}) \\xrightarrow{h\\to0} n\\,x^{n-1}.$$',
      ] },

    { tag: '일반화', title: '거듭제곱 법칙',
      html: `<p>이렇게 얻은 규칙을 ${term('거듭제곱 법칙', 'power rule')}이라고 합니다. 말로 하면 "지수를 앞으로 내려 곱하고, 지수를 하나 줄인다"입니다.</p>
        <p class="big-idea">$$\\frac{d}{dx}\\,x^n = n\\,x^{n-1}$$</p>
        <p>$n = 1$ 이면 $\\frac{d}{dx}x = 1\\cdot x^0 = 1$ 로, 기울기 1인 직선과 맞습니다. $n = 0$ 이면 $x^0 = 1$ 이라는 상수이고 도함수는 $0\\cdot x^{-1} = 0$, 수평선의 기울기와 맞습니다.</p>`,
      check: { kind: 'numeric', answer: 80, expected: '80',
        prompt: '$f(x) = x^5$ 일 때 $f\'(2)$ 는?',
        hint: '$f\'(x) = 5x^4$ 이고 $2^4 = 16$ 입니다.',
        why: '$f\'(2) = 5\\cdot 2^4 = 80$. $x = 2$ 근처에서 $x$ 가 0.01 늘면 $x^5$ 은 약 0.8 늘어난다는 뜻입니다.' } },

    { tag: '일반화', title: '음수·분수 지수에서도',
      html: `<p>앞의 유도는 $n$ 이 자연수일 때만 통합니다(괄호를 $n$ 개 셀 수 있어야 하니까요). 그런데 표의 마지막 두 열을 보면 음수와 분수 지수에서도 같은 규칙이 맞았습니다. $(x^{-1})' = -1\\cdot x^{-2}$, $(x^{1/2})' = \\frac12 x^{-1/2}$.</p>
        <p>위 그림은 $x^{-1}$ 과 그 도함수입니다. 실제로 거듭제곱 법칙은 모든 실수 지수 $p$ 에서 성립합니다($x > 0$ 에서). 일반적인 증명은 연쇄법칙이 필요해서 다음 단원으로 미룹니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-4, 4], height: 260, draw: invDraw }) },

    { tag: '일반화', title: '먼저 xᵖ 꼴로 바꿔 쓰기',
      html: `<p>음수·분수 지수에 거듭제곱 법칙을 쓰는 요령은 하나입니다. <b>먼저 $x^p$ 꼴로 바꿔 쓴다.</b></p>
        <p>$\\frac{1}{x^2} = x^{-2}$, $\\frac{1}{\\sqrt x} = x^{-1/2}$, $x\\sqrt{x} = x^{3/2}$, $\\sqrt[3]{x} = x^{1/3}$ 처럼요. 그다음 지수를 앞으로 내리고 1을 뺍니다.</p>`,
      check: { kind: 'numeric', answer: -2, expected: '-2',
        prompt: '$f(x) = \\dfrac{1}{x^2}$ 일 때 $f\'(1)$ 은?',
        hint: '$\\frac{1}{x^2} = x^{-2}$ 로 바꾸세요. 지수 $-2$ 를 내리고 1을 빼면 지수는 $-3$.',
        why: '$f\'(x) = -2x^{-3} = -\\dfrac{2}{x^3}$ 이므로 $f\'(1) = -2$. 지수에서 1을 뺄 때 $-2 - 1 = -3$ 이지 $-1$ 이 아니라는 점을 조심하세요.' } },

    { tag: '직접 해 보기', title: '공식이 정말 접선 기울기와 맞을까',
      html: `<p>지수 $n$ 과 계수 $c$ 를 바꾸고 P를 끌어 보세요. 그림에서 직접 잰 ${c(COL.tan, '접선 기울기')}와 공식 ${c(COL.df, '$nc\\,x^{n-1}$')} 이 언제나 같은지 확인합니다. 분수 지수에서는 $x > 0$ 에서만 그립니다.</p>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-4, 4], state: { n: 3, c: 0.5, showDf: true },
        points: [{ id: 'P', x: 1, on: () => 0, color: COL.f, label: 'P', draggable: true }],
        controls: `<label class="row">n <input type="range" min="-2" max="4" step="0.5" data-s="n"><b data-out="n"></b></label>
          <label class="row">c <input type="range" min="-2" max="2" step="0.25" data-s="c"><b data-out="c"></b></label>
          <label class="row"><input type="checkbox" data-s="showDf"> 공식 $f'$ 그래프</label>`,
        draw: powerDraw }) },

    { tag: '유도', title: '상수배: 세로로 늘이면 기울기도 늘어난다',
      html: `<p>$f$ 의 그래프를 세로로 $k$ 배 늘이면 모든 오르막과 내리막도 $k$ 배 가팔라집니다. 슬라이더로 확인해 보세요. 정의로는 차분몫에서 $k$ 를 묶어 내면 끝입니다.</p>
        <p>$$\\frac{k f(x+h) - k f(x)}{h} = k\\cdot\\frac{f(x+h) - f(x)}{h} \\xrightarrow{h\\to0} k f'(x)$$</p>
        <p>그래서 $(5x^3)' = 5\\cdot 3x^2 = 15x^2$ 처럼 계수는 그대로 두고 나머지만 미분합니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-0.5, 6], height: 260, state: { k: 3 },
        controls: '<label class="row">k <input type="range" min="0.5" max="4" step="0.5" data-s="k"><b data-out="k"></b></label>', draw: scaleDraw }) },

    { tag: '유도', title: '합: 따로 미분해서 더한다',
      html: `<p>두 함수를 더한 $f + g$ 의 차분몫은 두 차분몫의 합으로 갈라집니다.</p>
        <p>$$\\frac{\\big(f(x+h) + g(x+h)\\big) - \\big(f(x) + g(x)\\big)}{h} = \\frac{f(x+h) - f(x)}{h} + \\frac{g(x+h) - g(x)}{h}$$</p>
        <p>극한의 합 법칙으로 $h \\to 0$ 이면 $f'(x) + g'(x)$ 입니다. 상수배와 합을 함께 쓰면 $(af + bg)' = af' + bg'$ 이고, 이 성질을 미분의 ${term('선형성', 'linearity')}이라고 부릅니다. 덕분에 다항식은 항마다 따로 미분해 더하면 됩니다. 상수항은 수평선이라 도함수가 0입니다.</p>`,
      check: { kind: 'numeric', answer: 8, expected: '8',
        prompt: '$f(x) = 3x^4 - 2x^2 + 7$ 일 때 $f\'(1)$ 은?',
        hint: '항별로: $(3x^4)\' = 12x^3$, $(-2x^2)\' = -4x$, $(7)\' = 0$.',
        why: '$f\'(x) = 12x^3 - 4x$ 이므로 $f\'(1) = 12 - 4 = 8$. 상수 7은 그래프를 위로 옮길 뿐 기울기에 영향을 주지 않습니다.' } },

    { tag: '흔한 오해', title: '거듭제곱 법칙을 쓸 때의 실수',
      html: `<div class="note warn"><b>오해 1. "지수만 내리면 된다: $(x^3)' = 3x^3$"</b>
          지수를 하나 줄이는 것까지가 한 세트입니다. $3x^2$ 입니다. 정육면체에서 남는 것은 판 3장($x^2$ 크기)이었습니다.</div>
        <div class="note warn"><b>오해 2. "상수의 도함수는 그 상수다: $(7)' = 7$"</b>
          상수함수는 수평선이므로 도함수는 0입니다. 반면 상수가 <b>곱해진</b> $7x$ 의 도함수는 7입니다. 더해진 상수는 사라지고, 곱해진 상수는 남습니다.</div>
        <div class="note warn"><b>오해 3. "$(\\sqrt{x})' = \\frac12\\sqrt{x}$"</b>
          지수 $\\frac12$ 에서 1을 빼면 $-\\frac12$ 입니다. $\\frac12 x^{-1/2} = \\frac{1}{2\\sqrt{x}}$ 가 맞습니다. 음수 지수에서도 $-2 - 1 = -3$ 처럼 빼는 방향을 조심하세요.</div>
        <div class="note warn"><b>오해 4. "$2^x$ 도 거듭제곱이니 $x\\cdot 2^{x-1}$"</b>
          거듭제곱 법칙은 밑이 변수 $x$ 이고 지수가 상수일 때의 규칙입니다. $2^x$ 처럼 지수가 변수인 함수는 전혀 다르게 행동하고, 레슨 6에서 다룹니다.</div>` },

    { tag: '풀이 예제', title: '여러 종류의 항이 섞인 식',
      html: '<p>문제: $f(x) = 4x^3 - 5x + \\dfrac{2}{x} + 7$ 의 도함수를 구하라. 먼저 직접 풀어 본 뒤 펼쳐 보세요.</p>',
      steps: [
        '<b>꼴 바꾸기.</b> $\\frac2x$ 를 거듭제곱 꼴로 바꿉니다: $2x^{-1}$. 이제 모든 항이 (상수) × $x^p$ 꼴입니다.',
        '<b>선형성.</b> 항별로 미분하고 계수는 그대로 둡니다: $4\\cdot 3x^2 - 5\\cdot 1 + 2\\cdot(-1)x^{-2} + 0$.',
        '<b>정리.</b> $f\'(x) = 12x^2 - 5 - \\dfrac{2}{x^2}$',
        '<b>점검.</b> $x = 1$ 에서 $12 - 5 - 2 = 5$. 수치로 $\\frac{f(1.001) - f(0.999)}{0.002}$ 를 계산해도 5가 나옵니다. 상수 7은 답에 아무 흔적도 남기지 않았습니다.',
      ] },

    { tag: '풀이 예제', title: '먼저 풀어 쓰고 미분하기',
      html: '<p>문제: $f(x) = \\dfrac{x^2 + 1}{\\sqrt{x}}$ 의 $f\'(4)$ 를 구하라. 분수 꼴이라 막막해 보이지만, 분자를 나눠 쓰면 거듭제곱의 합이 됩니다.</p>',
      steps: [
        '<b>나눠 쓰기.</b> $\\sqrt{x} = x^{1/2}$ 로 각 항을 나눕니다: $f(x) = \\dfrac{x^2}{x^{1/2}} + \\dfrac{1}{x^{1/2}} = x^{3/2} + x^{-1/2}$.',
        '<b>거듭제곱 법칙.</b> $f\'(x) = \\frac32 x^{1/2} - \\frac12 x^{-3/2}$.',
        '<b>대입.</b> $4^{1/2} = 2$, $4^{-3/2} = \\frac{1}{8}$ 이므로 $f\'(4) = \\frac32\\cdot 2 - \\frac12\\cdot\\frac18 = 3 - \\frac{1}{16} = 2.9375$.',
        '<b>교훈.</b> 분모가 단항식이면 이렇게 풀어 쓰는 것이 가장 빠릅니다. 분모가 $x + 1$ 처럼 여러 항이면 나눠 쓸 수 없고, 다음 레슨의 몫의 법칙이 필요합니다.',
      ] },

    { tag: 'AI 연결', title: '제곱 오차 손실의 기울기',
      html: `<p>가장 단순한 모델 $\\hat y = wx$ 를 데이터에 맞추는 상황을 봅시다. 예측이 정답에서 벗어난 정도를 제곱해 평균 낸 ${term('평균제곱오차', 'mean squared error')} $L(w) = \\frac1N\\sum_i (wx_i - y_i)^2$ 는 $w$ 에 대한 <b>이차식</b>입니다. 그래서 이번 레슨의 두 규칙만으로 기울기를 구할 수 있습니다: $L'(w) = \\frac{2}{N}\\sum_i x_i(wx_i - y_i)$.</p>
        <p>선형성은 여기서 한 번 더 중요합니다. "평균의 기울기 = 기울기의 평균"이므로, 데이터 전체 대신 일부(미니배치)의 기울기를 평균 내어 전체 기울기를 추정할 수 있습니다. ${term('확률적 경사하강법', 'stochastic gradient descent')}이 이 성질에 기대고 있습니다.</p>
        <p>L2 정규화 $\\lambda w^2$ 를 손실에 더하면 기울기에 $2\\lambda w$ 가 더해집니다. 매 걸음마다 $w$ 를 0 쪽으로 조금씩 끌어당기는 효과라서 <b>weight decay</b>라고 부릅니다.</p>` },
  ],
  extras: [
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
  practice: { count: 7, generators },
};
