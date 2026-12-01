// C1-U2 도함수: 정의와 기본 규칙 · 레슨 5: 곱의 법칙과 몫의 법칙
// 카드형(2026-12): (fg)' ≠ f'g' → 자라는 직사각형(숫자·그림) → 곱의 법칙 유도 → (f/g)' ≠ f'/g' → f = q·g 로 몫의 법칙 유도.
// 범위: 연쇄법칙은 c1u3. 몫의 법칙은 연쇄법칙 없이 유도한다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const num = (x, d = 6) => String(+x.toFixed(d));
const paren = v => (v < 0 ? `(${v})` : String(v));

// 직사각형 그림: 원래 U×V, 늘어난 뒤 U2×V2. 조각마다 색을 나눈다.
function rectPic(g, U, V, U2, V2) {
  g.rect(g.X[0], g.Y[0], g.X[1] - g.X[0], g.Y[1] - g.Y[0], COL.bg); // 격자 가리기
  g.rect(0, 0, U, V, PAL.inkSoft, COL.f);
  g.rect(U, 0, U2 - U, V, PAL.violetSoft, COL.sec);   // v·Δu
  g.rect(0, V, U, V2 - V, PAL.blueSoft, COL.tan);     // u·Δv
  g.rect(U, V, U2 - U, V2 - V, PAL.orangeSoft, COL.df); // Δu·Δv
}

// ---------- 숫자로 먼저: 가로 3(초당 0.5), 세로 2(초당 0.4) ----------
const DT = [0.5, 0.1, 0.01, 0.001];
const grow = d => (3 + 0.5 * d) * (2 + 0.4 * d) - 6;
const rectTable = `<table class="numtab">
  <tr><th>$\\Delta t$</th>${DT.map(d => `<td>${d}</td>`).join('')}</tr>
  <tr><th>넓이 증가 $\\Delta A$</th>${DT.map(d => `<td>${num(grow(d), 8)}</td>`).join('')}</tr>
  <tr><th>$\\Delta A / \\Delta t$</th>${DT.map(d => `<td>${num(grow(d) / d)}</td>`).join('')}</tr>
  <tr><th>그중 귀퉁이 몫</th>${DT.map(d => `<td>${num(0.5 * d * 0.4 * d / d)}</td>`).join('')}</tr></table>`;
function staticRect(g) {
  rectPic(g, 3, 2, 3.5, 2.4);
  g.text(1.2, 1, '3 × 2', COL.f, 14);
  return `$\\Delta t = 1$ 일 때의 모습(과장): ${c(COL.sec, '오른쪽 띠 $2 \\times 0.5$')} · ${c(COL.tan, '위쪽 띠 $3 \\times 0.4$')} · ${c(COL.df, '귀퉁이 $0.5 \\times 0.4$')}`;
}

// ---------- 직접 해 보기: 넓이 u(x)·v(x) 인 직사각형 ----------
const u = x => 1 + 0.6 * x, v = x => 0.8 + 0.3 * x * x;
const du = () => 0.6, dv = x => 0.6 * x;
function rectDraw(g, s) {
  const x = s.x, d = s.dx, U = u(x), V = v(x), U2 = u(x + d), V2 = v(x + d);
  rectPic(g, U, V, U2, V2);
  g.text(U / 2 - 0.3, V / 2, 'u·v', COL.f, 15);
  g.text(U / 2, -0.05, `u = ${fmt(U, 2)}`, COL.ink, 11); g.text(-0.55, V / 2, `v = ${fmt(V, 2)}`, COL.ink, 11);
  return `${c(COL.sec, `$v\\,\\Delta u = ${fmt(V * (U2 - U), 3)}$`)} · ${c(COL.tan, `$u\\,\\Delta v = ${fmt(U * (V2 - V), 3)}$`)} · ${c(COL.df, `$\\Delta u\\,\\Delta v = ${fmt((U2 - U) * (V2 - V), 4)}$`)}<br>
    $\\dfrac{\\Delta(uv)}{dx} = ${d ? fmt((U2 * V2 - U * V) / d, 3) : fmt(du(x) * V + U * dv(x), 3)}$ · $u'v + uv' = ${fmt(du(x) * V + U * dv(x), 3)}$`;
}

// ---------- 몫: x³/x = x² 에서 f'/g' 가 틀리는 모습 ----------
function wrongQuotDraw(g) {
  g.fn(x => x * x, COL.f, 2.5);
  g.line(1, 1, 2, COL.tan, 2);
  g.line(1, 1, 3, COL.df, 2, [6, 4]);
  g.dot(1, 1, COL.f, 5);
  return `${c(COL.f, '$\\frac{x^3}{x} = x^2$')} · ${c(COL.tan, '실제 접선: 기울기 2')} · ${c(COL.df, "$\\frac{f'}{g'} = 3$ 으로 그은 직선")}`;
}

// ---------- 직접 해 보기: x²/(x+1) 의 접선 ----------
const Q = x => x * x / (x + 1), dQ = x => (x * x + 2 * x) / (x + 1) ** 2;
function quotDraw(g, s) {
  const P = s.points.P, x = P.x;
  g.fn(x => (x > -1 ? Q(x) : NaN), COL.f, 2.5);
  if (s.showDf) g.fn(x => (x > -1 ? dQ(x) : NaN), COL.df, 2, [6, 4]);
  g.line(x, Q(x), g.dfdx(Q, x), COL.tan, 2);
  return `${c(COL.tan, `접선 기울기(측정) = ${fmt(g.dfdx(Q, x), 3)}`)}<br>
    ${c(COL.df, `몫의 법칙 $\\dfrac{2x(x+1) - x^2}{(x+1)^2} = ${fmt(dQ(x), 3)}$`)}`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['직사각형의 넓이 $uv$ 가 변하는 속도를 구할 때 귀퉁이 $\\Delta u\\,\\Delta v$ 를 무시해도 되는 이유는?',
    '귀퉁이는 $\\Delta x$ 의 제곱 정도로 작아서, $\\Delta x$ 로 나눈 뒤에도 0으로 가기 때문',
    ['귀퉁이는 항상 넓이가 0이기 때문', '귀퉁이는 계산하기 어렵기 때문', '귀퉁이는 두 띠와 겹치기 때문'],
    '$\\Delta u \\approx u\'\\Delta x$, $\\Delta v \\approx v\'\\Delta x$ 이므로 귀퉁이는 약 $u\'v\'(\\Delta x)^2$ 입니다. $\\Delta x$ 로 나누면 $u\'v\'\\Delta x$ 가 남고, 이것은 $\\Delta x \\to 0$ 에서 사라집니다. 띠 두 개는 $\\Delta x$ 에 비례하므로 나눈 뒤에도 살아남습니다.'],
  ['곱의 법칙 유도에서 $f(x+h)g(x)$ 를 "빼고 더하는" 이유는?',
    '차분몫을 "$f$ 만 바뀐 부분"과 "$g$ 만 바뀐 부분"으로 나눠 각각을 이미 아는 극한으로 만들기 위해',
    ['식의 값을 바꾸기 위해', '$h = 0$ 을 대입할 수 있게 하려고', '분모를 없애기 위해'],
    '같은 것을 빼고 더하면 값은 그대로입니다. 그러면 $f(x+h)\\frac{g(x+h) - g(x)}{h} + g(x)\\frac{f(x+h) - f(x)}{h}$ 로 갈라지고, 각 차분몫이 $g\'$, $f\'$ 으로 갑니다. 직사각형 그림의 위쪽 띠와 오른쪽 띠에 해당합니다.'],
  ['몫의 법칙 $\\left(\\frac fg\\right)\' = \\frac{f\'g - fg\'}{g^2}$ 에서 분자의 순서가 중요한 이유는?',
    '빼기는 순서를 바꾸면 부호가 반대가 되므로, 순서를 바꾸면 도함수의 부호가 틀리기 때문',
    ['순서는 상관없다', '분모 $g^2$ 이 음수일 수 있기 때문', '곱셈은 순서를 바꿀 수 없기 때문'],
    '$f\'g - fg\'$ 와 $fg\' - f\'g$ 는 서로 부호만 반대입니다. 확인: $\\frac{1}{x}$ 은 $f = 1$, $g = x$ 이고 올바른 순서면 $\\frac{0\\cdot x - 1\\cdot1}{x^2} = -\\frac{1}{x^2}$ (내리막, 맞음), 반대 순서면 $+\\frac{1}{x^2}$ 이 되어 틀립니다.'],
  ['$\\dfrac{x^2 + 3}{5}$ 를 미분할 때 몫의 법칙이 필요 없는 이유는?',
    '분모가 상수라서 $\\frac15(x^2 + 3)$ 이라는 상수배로 볼 수 있기 때문',
    ['분자가 다항식이기 때문', '몫의 법칙은 분모가 $x$ 일 때만 쓰기 때문', '분모의 도함수가 0이라 식이 정의되지 않기 때문'],
    '$\\frac15(x^2 + 3)$ 의 도함수는 선형성으로 $\\frac{2x}{5}$ 입니다. 몫의 법칙을 써도 $\\frac{2x\\cdot5 - (x^2 + 3)\\cdot0}{25} = \\frac{2x}{5}$ 로 같지만, 돌아가는 길입니다.'],
];

const generators = [
  rng => { // 값 표로 곱의 법칙
    const a = randInt(rng, -2, 3), U = nonzero(rng, -4, 4), dU = randInt(rng, -3, 3), V = nonzero(rng, -4, 4), dV = randInt(rng, -3, 3);
    const ans = dU * V + U * dV;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(${a}) = ${U},\\ f'(${a}) = ${dU},\\ g(${a}) = ${V},\\ g'(${a}) = ${dV}$ 일 때, $h(x) = f(x)\\,g(x)$ 의 $h'(${a})$ 는?`,
      hints: ['곱의 법칙: $(fg)\' = f\'g + fg\'$', `$(${dU})(${V}) + (${U})(${dV})$`],
      solution: `$h'(${a}) = f'g + fg' = (${dU})(${V}) + (${U})(${dV}) = ${ans}$. 흔한 실수 $f'g' = ${dU * dV}$ 와 비교해 보세요.`,
    };
  },
  rng => { // 값 표로 몫의 법칙 (분모 제곱이 1, 4, 16, 25 → 유한소수)
    const a = randInt(rng, -2, 3), U = randInt(rng, -5, 5), dU = randInt(rng, -4, 4), V = pick(rng, [1, -1, 2, -2, 4, 5]), dV = nonzero(rng, -3, 3);
    const ans = (dU * V - U * dV) / (V * V);
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$f(${a}) = ${U},\\ f'(${a}) = ${dU},\\ g(${a}) = ${V},\\ g'(${a}) = ${dV}$ 일 때, $q(x) = \\dfrac{f(x)}{g(x)}$ 의 $q'(${a})$ 는? <span class="muted">(소수로)</span>`,
      hints: ['몫의 법칙: $\\left(\\dfrac fg\\right)\' = \\dfrac{f\'g - fg\'}{g^2}$ (분자의 순서 주의: "아래 × 위의 미분" 먼저)', `분자 $= (${dU})(${V}) - (${U})(${dV}) = ${dU * V - U * dV}$, 분모 $= ${V * V}$`],
      solution: `$\\dfrac{(${dU})(${V}) - (${U})(${dV})}{(${V})^2} = \\dfrac{${dU * V - U * dV}}{${V * V}} = ${ans}$`,
    };
  },
  rng => { // 식으로 곱의 법칙
    const a = randInt(rng, -3, 3), b = nonzero(rng, -3, 3), k = randInt(rng, -4, 4), x0 = randInt(rng, -2, 2);
    // f = (x² + a)(bx + k) → f' = 2x(bx + k) + (x² + a)b
    const ans = 2 * x0 * (b * x0 + k) + (x0 * x0 + a) * b;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = (${poly([[1, 'x^2'], [a, '']])})(${poly([[b, 'x'], [k, '']])})$ 일 때 $f'(${x0})$ 는?`,
      hints: ['전개하지 않고 곱의 법칙을 써 보세요.', `$f'(x) = 2x(${poly([[b, 'x'], [k, '']])}) + (${poly([[1, 'x^2'], [a, '']])})\\cdot ${paren(b)}$`],
      solution: `$f'(${x0}) = 2(${x0})(${b * x0 + k}) + (${x0 * x0 + a})(${b}) = ${2 * x0 * (b * x0 + k)} + ${paren((x0 * x0 + a) * b)} = ${ans}$`,
    };
  },
  rng => { // 공식 고르기
    const which = pick(rng, ['prod', 'quot']);
    const choices = ["$f'g'$", "$f'g + fg'$", "$\\dfrac{f'g - fg'}{g^2}$", "$\\dfrac{f'}{g'}$", "$\\dfrac{fg' - f'g}{g^2}$"];
    const ans = which === 'prod' ? 1 : 2;
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: which === 'prod' ? '$\\dfrac{d}{dx}\\big[f(x)\\,g(x)\\big]$ 와 같은 것은?' : '$\\dfrac{d}{dx}\\left[\\dfrac{f(x)}{g(x)}\\right]$ 와 같은 것은?',
      hints: [which === 'prod' ? '직사각형 그림: 가로가 자라서 생긴 띠 + 세로가 자라서 생긴 띠' : '$f = q\\,g$ 로 놓고 곱의 법칙을 쓴 뒤 $q\'$ 에 대해 풀어 보세요.'],
      solution: which === 'prod' ? '$(fg)\' = f\'g + fg\'$. 미분은 곱을 그대로 통과하지 않습니다($f\'g\'$ 가 아님).' : '$\\left(\\frac fg\\right)\' = \\dfrac{f\'g - fg\'}{g^2}$. 분자 순서를 바꾸면 부호가 반대가 됩니다.',
    };
  },
  rng => { // 여러 단계: 일차분수함수의 접선 기울기
    const a = nonzero(rng, -3, 3), b = randInt(rng, -4, 4), d = pick(rng, [1, -1, 2, -2]), x0 = randInt(rng, -2, 2), k = d - x0;
    const top = a * k - b, ans = top / (d * d);
    const den = poly([[1, 'x'], [k, '']]);
    const den2 = k ? `(${den})^2` : 'x^2', ca = a === 1 ? '' : a === -1 ? '-' : a;
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$q(x) = \\dfrac{${poly([[a, 'x'], [b, '']])}}{${den}}$ 일 때 $q'(${x0})$ 는? <span class="muted">(소수로)</span>`,
      hints: [
        `1단계: 위 $f(x) = ${poly([[a, 'x'], [b, '']])}$, $f'(x) = ${a}$. 아래 $g(x) = ${den}$, $g'(x) = 1$.`,
        `2단계: 몫의 법칙의 분자 $f'g - fg' = ${ca}(${den}) - (${poly([[a, 'x'], [b, '']])})\\cdot 1$. 정리하면 $x$ 가 지워져 상수 $${top}$ 만 남습니다.`,
        `3단계: 분모 $g(${x0})^2 = (${d})^2 = ${d * d}$ 로 나누세요.`,
      ],
      solution: `$q'(x) = \\dfrac{${ca}(${den}) - (${poly([[a, 'x'], [b, '']])})}{(${den})^2} = \\dfrac{${top}}{${den2}}$. $x = ${x0}$ 이면 $\\dfrac{${top}}{${d * d}} = ${ans}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['직사각형 그림(띠 두 개와 귀퉁이)이나 차분몫의 정의로 돌아가 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u2-05',
  title: '곱의 법칙과 몫의 법칙',
  skill: 'c1u2.product-quotient',
  cards: [
    { tag: '생각해 보기', title: '둘 다 자라는 직사각형',
      html: `<p>직사각형의 가로 $u$ 와 세로 $v$ 가 둘 다 자라고 있습니다. 가로는 초당 $u'$, 세로는 초당 $v'$ 만큼 늘어납니다. 그렇다면 넓이 $uv$ 는 초당 얼마나 늘어날까요?</p>
        <p>가장 먼저 떠오르는 답은 "$u' \\times v'$"입니다. 덧셈에서는 $(f + g)' = f' + g'$ 이었으니 곱셈에서도 $(fg)' = f'g'$ 이면 깔끔하겠지요. 하지만 직사각형이 자라는 모습을 머릿속에 그려 보면 뭔가 빠져 있는 것 같지 않나요?</p>` },

    { tag: '왜 필요한가', title: '곱은 미분을 그대로 통과하지 않는다',
      html: `<p>가장 간단한 예로 확인합니다. $f(x) = x$, $g(x) = x$ 이면 $f(x)g(x) = x^2$ 입니다. 지난 레슨의 거듭제곱 법칙으로 $(x^2)' = 2x$ 입니다. 그런데 $f'g' = 1 \\cdot 1 = 1$ 입니다. $2x$ 와 1은 다르므로 $(fg)' = f'g'$ 은 틀렸습니다.</p>
        <p>다항식끼리의 곱이라면 전개해서 거듭제곱 법칙을 쓰면 됩니다. 하지만 $x^2 \\sin x$ 나 $x e^x$ 처럼 전개할 수 없는 곱도 많습니다(다음 레슨에서 만납니다). 그래서 곱을 직접 미분하는 규칙이 필요합니다.</p>`,
      check: { kind: 'numeric', answer: 6, expected: '6',
        prompt: '$x \\cdot x = x^2$ 의 $x = 3$ 에서의 실제 기울기는? (틀린 공식 $f\'g\'$ 는 1을 줍니다.)',
        hint: '$(x^2)\' = 2x$ 입니다.',
        why: '$2 \\cdot 3 = 6$. 틀린 공식의 1과는 크게 다릅니다. 한 변이 $x$ 인 정사각형으로 보면, 가로가 자라서 생긴 띠($x \\cdot 1 = 3$)와 세로가 자라서 생긴 띠($3$)를 더한 $3 + 3$ 입니다. 다음 카드의 직사각형이 이 그림을 보여 줍니다.' } },

    { tag: '숫자로 먼저', title: '가로 3, 세로 2인 직사각형',
      html: `<p>가로 3, 세로 2인 직사각형에서 가로는 초당 0.5, 세로는 초당 0.4씩 자란다고 합시다.</p>
        <p>$\\Delta t$ 초 뒤의 넓이는 $(3 + 0.5\\Delta t)(2 + 0.4\\Delta t)$ 입니다. 처음 넓이 6에서 얼마나 늘었는지를 $\\Delta t$ 로 나누면 넓이의 증가 속도가 나옵니다.</p>`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-0.5, 4.3], y: [-0.4, 2.9], draw: staticRect }) },

    { tag: '숫자로 먼저', title: '넓이의 증가 속도는 2.2',
      html: `<p>앞 카드의 직사각형에서 처음 넓이 6과의 차이를 계산했습니다.</p>
        ${rectTable}
        <p>넓이의 증가 속도는 2.2에 다가갑니다. 틀린 공식 $u'v' = 0.5 \\times 0.4 = 0.2$ 와는 전혀 다릅니다. 2.2를 분해해 보면 $0.5 \\times 2 + 3 \\times 0.4 = 1 + 1.2$ 입니다. 마지막 줄의 귀퉁이 몫은 $\\Delta t$ 와 함께 0으로 사라집니다.</p>` },

    { tag: '직접 해 보기', title: '자라는 직사각형',
      html: `<p>이번에는 가로 $u(x) = 1 + 0.6x$, 세로 $v(x) = 0.8 + 0.3x^2$ 인 직사각형입니다. $x$ 와 $dx$ 를 바꿔 보세요.</p>
        <p>$x$ 가 $dx$ 만큼 늘면 넓이는 세 조각만큼 늘어납니다. 가로가 자라서 생긴 ${c(COL.sec, '오른쪽 띠 $v\\,\\Delta u$')}, 세로가 자라서 생긴 ${c(COL.tan, '위쪽 띠 $u\\,\\Delta v$')}, 둘 다 자라서 생긴 ${c(COL.df, '귀퉁이 $\\Delta u\\,\\Delta v$')} 입니다.</p>`,
      mount: el => createGraph(el, { width: 380, height: 380, x: [-1, 4.8], y: [-0.6, 5.2], state: { x: 2, dx: 0.5 },
        controls: '<label class="row">x <input type="range" min="0" max="2.8" step="0.1" data-s="x"></label><label class="row">dx <input type="range" min="0" max="0.8" step="0.01" data-s="dx"></label>',
        draw: rectDraw }) },

    { tag: '직접 해 보기', title: '귀퉁이가 먼저 사라진다',
      html: `<p>이번에는 $dx$ 를 0 쪽으로 줄여 보세요.</p>
        <p>${c(COL.df, '귀퉁이')}는 가로와 세로가 모두 작아서 훨씬 빨리 사라지고, 넓이 변화율이 $u'v + uv'$ 에 다가갑니다.</p>`,
      mount: el => createGraph(el, { width: 380, height: 380, x: [-1, 4.8], y: [-0.6, 5.2], state: { x: 2, dx: 0.25 },
        controls: '<label class="row">x <input type="range" min="0" max="2.8" step="0.1" data-s="x"></label><label class="row">dx <input type="range" min="0" max="0.8" step="0.01" data-s="dx"></label>',
        draw: rectDraw }) },

    { tag: '일반화', title: '곱의 법칙',
      html: `<p>그림에서 본 것을 함수 $f$, $g$ 로 쓰면 ${term('곱의 법칙', 'product rule')}이 됩니다.</p>
        <p class="big-idea">$$(fg)' = f'g + fg'$$</p>
        <p>말로 하면 "한 번에 하나씩만 미분해서 더한다"입니다. 각 항을 그림과 맞춰 읽어 봅시다.</p>`,
      steps: [
        `$f'g$: $f$ 만 변하고 $g$ 는 그대로일 때의 넓이 변화율. 그림의 ${c(COL.sec, '오른쪽 띠')}입니다(가로 변화 × 원래 세로).`,
        `$fg'$: $g$ 만 변하고 $f$ 는 그대로일 때의 넓이 변화율. ${c(COL.tan, '위쪽 띠')}입니다(원래 가로 × 세로 변화).`,
        `둘이 동시에 변해서 생기는 ${c(COL.df, '귀퉁이')}는 극한에서 사라지므로 공식에 없습니다. $x \\cdot x$ 예에서 빠졌던 것은 바로 띠 두 개였고, 틀린 공식 $f'g'$ 은 오히려 사라져야 할 귀퉁이 쪽에 가깝습니다.`,
      ] },

    { tag: '유도', title: '정의로 증명하기: 빼고 더하기',
      html: '<p>그림의 논리를 정의식으로 옮깁니다. 핵심은 같은 것을 빼고 더해서 식을 "띠 두 개"로 나누는 요령입니다.</p>',
      steps: [
        '<b>1단계.</b> 곱의 차분몫: $\\dfrac{f(x+h)g(x+h) - f(x)g(x)}{h}$. 두 함수가 동시에 바뀌어 있어서 이대로는 $f\'$ 이나 $g\'$ 이 보이지 않습니다.',
        '<b>2단계.</b> 분자에 $f(x+h)g(x)$ 를 빼고 더합니다(값은 그대로). $$f(x+h)g(x+h) - f(x+h)g(x) + f(x+h)g(x) - f(x)g(x)$$',
        '<b>3단계.</b> 앞의 두 항은 $f(x+h)$ 로, 뒤의 두 항은 $g(x)$ 로 묶습니다. $$\\frac{\\cdots}{h} = f(x+h)\\cdot\\frac{g(x+h) - g(x)}{h} + g(x)\\cdot\\frac{f(x+h) - f(x)}{h}$$ 앞 항이 위쪽 띠(세로만 변함), 뒤 항이 오른쪽 띠(가로만 변함)입니다.',
        '<b>4단계.</b> $h \\to 0$ 이면 두 차분몫은 $g\'(x)$, $f\'(x)$ 로 갑니다. 남은 것은 $f(x+h) \\to f(x)$ 인데, 이는 레슨 2의 "미분가능하면 연속"에서 보장됩니다. 따라서 극한은 $f(x)g\'(x) + g(x)f\'(x)$ 입니다.',
      ] },

    { tag: '일반화', title: '검산: 거듭제곱 법칙과 맞을까',
      html: `<p>새 규칙은 이미 아는 결과와 맞아야 합니다. $x^5 = x^2 \\cdot x^3$ 으로 보고 곱의 법칙을 쓰면</p>
        <p>$$(x^2)'\\cdot x^3 + x^2\\cdot(x^3)' = 2x\\cdot x^3 + x^2\\cdot 3x^2 = 2x^4 + 3x^4 = 5x^4$$</p>
        <p>거듭제곱 법칙의 $(x^5)' = 5x^4$ 과 정확히 같습니다. 지수 5가 2 + 3으로 나뉘어 들어간 셈입니다. 곱의 법칙은 식이 아니라 <b>값</b>만 알아도 쓸 수 있다는 점도 중요합니다.</p>`,
      check: { kind: 'numeric', answer: 11, expected: '11',
        prompt: '$f(2) = 3$, $f\'(2) = -1$, $g(2) = 4$, $g\'(2) = 5$ 일 때 $h(x) = f(x)g(x)$ 의 $h\'(2)$ 는?',
        hint: '$h\'(2) = f\'(2)g(2) + f(2)g\'(2)$ 에 값을 넣으세요.',
        why: '$(-1)(4) + (3)(5) = -4 + 15 = 11$. 틀린 공식 $f\'g\' = -5$ 와는 부호까지 다릅니다.' } },

    { tag: '왜 필요한가', title: '몫도 마찬가지다',
      html: `<p>나눗셈도 미분을 그대로 통과하지 않습니다. $f(x) = x^3$, $g(x) = x$ 이면 $\\frac fg = x^2$ 이고 도함수는 $2x$ 입니다. 그런데 $\\frac{f'}{g'} = \\frac{3x^2}{1} = 3x^2$ 입니다. $x = 1$ 에서 실제 기울기는 2인데 틀린 공식은 3을 줍니다.</p>
        <p>$\\frac{x^2}{x + 1}$ 처럼 분모가 여러 항이면 지난 레슨처럼 나눠 쓸 수도 없습니다. 그래서 몫을 위한 규칙도 따로 필요합니다.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 2.5], y: [-1, 4], height: 240, draw: wrongQuotDraw }) },

    { tag: '유도', title: '몫의 법칙: 곱의 법칙을 거꾸로',
      html: '<p>몫을 직접 다루는 대신, 이미 아는 곱의 법칙으로 바꿔서 풉니다. $q = \\dfrac fg$ ($g \\ne 0$) 라고 하고 $q$ 가 미분가능하다고 둡니다(이 가정 없이 하는 증명은 완료 화면의 "더 엄밀하게"에 있습니다).</p>',
      steps: [
        '<b>1단계.</b> 나눗셈을 곱셈으로 바꿉니다: $f = q\\cdot g$.',
        '<b>2단계.</b> 양변을 곱의 법칙으로 미분합니다: $f\' = q\'g + qg\'$.',
        '<b>3단계.</b> 모르는 것은 $q\'$ 하나입니다. 이항해서 풀면 $q\' = \\dfrac{f\' - qg\'}{g}$.',
        '<b>4단계.</b> $q = \\frac fg$ 를 다시 넣고, 분자·분모에 $g$ 를 곱해 정리합니다. $$q\' = \\frac{f\' - \\frac{f}{g}g\'}{g} = \\frac{f\'g - fg\'}{g^2}$$',
      ] },

    { tag: '일반화', title: '몫의 법칙 읽기',
      html: `<p>이렇게 얻은 규칙이 ${term('몫의 법칙', 'quotient rule')}입니다.</p>
        <p class="big-idea">$$\\left(\\frac fg\\right)' = \\frac{f'g - fg'}{g^2}$$</p>
        <p>곱의 법칙과 비슷하지만 두 군데가 다릅니다. 분자가 <b>빼기</b>라서 순서가 중요하고, 분모에 $g^2$ 이 붙습니다. "아래 × 위의 미분 − 위 × 아래의 미분, 나누기 아래의 제곱"처럼 읽으면 순서를 기억하기 쉽습니다. 분자가 빼기인 이유는 직관적으로도 이해됩니다. 분자 $f$ 가 커지면 몫이 커지고, 분모 $g$ 가 커지면 몫이 작아지기 때문입니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$\\dfrac{1}{x^2}$', '$-\\dfrac{1}{x^2}$', '$0$', '$-\\dfrac{1}{x}$'],
        prompt: '몫의 법칙으로 $\\dfrac{1}{x}$ 를 미분하면? ($f = 1$, $g = x$)',
        hint: '$f\' = 0$, $g\' = 1$ 을 공식에 넣으세요. 분자 순서에 주의하세요.',
        why: '$\\dfrac{0\\cdot x - 1\\cdot 1}{x^2} = -\\dfrac{1}{x^2}$. 레슨 2에서 정의로, 레슨 4에서 거듭제곱 법칙으로 구한 것과 같습니다. 분자 순서를 바꾸면 $+\\frac{1}{x^2}$ 이 되어, 내려가는 그래프에 양의 기울기를 주는 틀린 답이 됩니다.' } },

    { tag: '직접 해 보기', title: '몫의 법칙이 정말 맞을까',
      html: `<p>$q(x) = \\dfrac{x^2}{x + 1}$ ($x > -1$) 위의 점 P를 끌어 보세요. 그림에서 잰 ${c(COL.tan, '접선 기울기')}와 몫의 법칙으로 계산한 ${c(COL.df, '값')}이 언제나 같은지 확인합니다. P를 원점 근처로 가져가면 접선이 수평이 됩니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-1, 3], height: 300, state: { showDf: false },
        points: [{ id: 'P', x: 1, on: Q, color: COL.f, label: 'P', draggable: true, min: -0.7, max: 2.9 }],
        controls: '<label class="row"><input type="checkbox" data-s="showDf"> 도함수 그래프</label>', draw: quotDraw }) },

    { tag: '흔한 오해', title: '곱과 몫에서 자주 하는 실수',
      html: `<div class="note warn"><b>오해 1. "$(fg)' = f'g'$"</b>
          $x\\cdot x$ 가 반례입니다($2x \\ne 1$). 넓이 변화는 띠 두 개이고, $f'g'$ 은 극한에서 사라지는 귀퉁이 쪽입니다.</div>
        <div class="note warn"><b>오해 2. "몫의 법칙 분자는 순서와 상관없다"</b>
          $f'g - fg'$ 와 $fg' - f'g$ 는 부호가 반대입니다. $\\frac1x$ 로 검산하는 습관을 들이면 순서를 틀리지 않습니다.</div>
        <div class="note warn"><b>오해 3. "분수 꼴이면 무조건 몫의 법칙"</b>
          $\\frac{x^2 + 3}{5}$ 는 상수배 $\\frac15(x^2 + 3)$ 이고, $\\frac{x^3 + x}{x}$ 는 약분하면 $x^2 + 1$ 입니다. 분모가 단항식이면 풀어 쓰는 편이 빠르고 실수도 적습니다.</div>
        <div class="note warn"><b>오해 4. "몫의 법칙에서 분모는 $g$ 다"</b>
          분모는 $g^2$ 입니다. $\\frac1x$ 의 도함수가 $-\\frac1{x^2}$ 인 것을 떠올리면, 분모가 제곱이어야 한다는 것을 확인할 수 있습니다.</div>` },

    { tag: '풀이 예제', title: '분모가 여러 항인 몫',
      html: '<p>문제: $h(x) = \\dfrac{x^2}{x + 1}$ 의 도함수를 구하고, 수평 접선이 있는 곳을 찾아라.</p>',
      steps: [
        '<b>부품 준비.</b> 위 $f = x^2$, $f\' = 2x$. 아래 $g = x + 1$, $g\' = 1$.',
        '<b>몫의 법칙.</b> $h\' = \\dfrac{2x(x + 1) - x^2\\cdot 1}{(x + 1)^2}$.',
        '<b>정리.</b> 분자는 $2x^2 + 2x - x^2 = x^2 + 2x = x(x + 2)$. 따라서 $h\'(x) = \\dfrac{x(x + 2)}{(x + 1)^2}$.',
        '<b>해석.</b> 분모는 언제나 양수이므로 $h\'$ 의 부호는 분자가 정합니다. $x = 0$ 과 $x = -2$ 에서 $h\' = 0$, 즉 수평 접선입니다. "몫의 법칙이 정말 맞을까" 카드에서 P를 원점으로 가져갔을 때 접선이 수평이 된 이유입니다.',
      ],
      mount: el => createGraph(el, { x: [-4.5, 2.5], y: [-8, 4], height: 260, draw: g => {
        g.vline(-1, COL.gray, 1, [4, 4]);
        g.fn(Q, COL.f, 2.5);
        for (const x of [0, -2]) { g.line(x, Q(x), 0, COL.tan, 1.5); g.dot(x, Q(x), COL.tan, 6); }
        return `${c(COL.f, '$h(x) = \\frac{x^2}{x + 1}$')} · ${c(COL.tan, '수평 접선: $x = 0$, $x = -2$')} · ${c(COL.gray, '점선: $x = -1$ 에서 정의되지 않음')}`;
      } }),
      check: { kind: 'numeric', answer: 0.75, expected: '0.75',
        prompt: '이 함수의 $h\'(1)$ 은? (소수로)',
        hint: '$h\'(x) = \\dfrac{x(x + 2)}{(x + 1)^2}$ 에 $x = 1$ 을 넣으세요.',
        why: '$\\dfrac{1\\cdot 3}{2^2} = \\dfrac34 = 0.75$. "몫의 법칙이 정말 맞을까" 카드에서 P를 $x = 1$ 에 두었을 때 잰 접선 기울기와 같습니다.' } },

    { tag: '풀이 예제', title: '두 가지 길로 같은 답',
      html: '<p>문제: $p(x) = (x^2 + 1)(x^3 - x)$ 의 $p\'(1)$ 을 구하라. 곱의 법칙으로 한 번, 전개해서 한 번 풀어 답을 맞춰 봅니다.</p>',
      steps: [
        '<b>곱의 법칙.</b> $p\' = 2x\\,(x^3 - x) + (x^2 + 1)(3x^2 - 1)$.',
        '<b>대입.</b> $x = 1$ 에서 $x^3 - x = 0$ 이므로 첫 항은 0, 둘째 항은 $2 \\cdot 2 = 4$. 따라서 $p\'(1) = 4$.',
        '<b>전개해서 확인.</b> $p(x) = x^5 - x^3 + x^3 - x = x^5 - x$ 이므로 $p\'(x) = 5x^4 - 1$, $p\'(1) = 4$. 같습니다.',
        '<b>교훈.</b> 전개가 쉬우면 전개해도 되지만, 곱의 법칙은 특정 점의 값만 넣으면 되므로 계산이 짧을 때가 많습니다. 이 예처럼 한 인수가 0이 되는 점에서는 특히 그렇습니다.',
      ] },

    { tag: 'AI 연결', title: '곱셈 노드는 기울기를 맞바꾼다',
      html: `<p>신경망에서 가장 흔한 연산은 곱 $z = w\\cdot x$ 입니다. 곱의 법칙에서 $w$ 만 움직이면 $z$ 의 변화율은 $x$, $x$ 만 움직이면 $w$ 입니다. 그래서 역전파 때 곱셈 노드는 <b>상대편 입력값</b>을 기울기에 곱해 돌려보냅니다. 이를 위해 순전파 때 입력값을 메모리에 저장해 둡니다.</p>
        <p>LSTM, GLU, SwiGLU 같은 <b>게이트</b> 구조는 $x \\cdot \\sigma(g)$ 처럼 두 신호를 곱합니다. 곱의 법칙 덕분에 기울기가 값 경로와 게이트 경로 두 갈래로 나뉘어 흐르고, 두 경로가 함께 학습됩니다.</p>
        <p>softmax $\\frac{e^{z_i}}{\\sum_j e^{z_j}}$ 와 LayerNorm의 $\\frac{x - \\mu}{\\sigma}$ 는 몫입니다. 분모가 모든 입력에 의존하므로, 입력 하나가 바뀌면 몫의 법칙의 $-fg'$ 항을 통해 모든 출력의 기울기가 함께 움직입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '곱의 법칙과 몫의 법칙의 증명',
      html: `<p><b>곱의 법칙.</b> 가운데에 $f(x+h)g(x)$ 를 빼고 더합니다: $$\\frac{f(x+h)g(x+h) - f(x)g(x)}{h} = f(x+h)\\frac{g(x+h) - g(x)}{h} + g(x)\\frac{f(x+h) - f(x)}{h}.$$ $f$ 가 미분가능하므로 연속이고 $f(x+h) \\to f(x)$. 따라서 극한은 $f(x)g'(x) + g(x)f'(x)$. ∎ ("미분가능 ⇒ 연속"이 여기서 쓰입니다.)</p>
        <p><b>몫의 법칙($q$ 의 미분가능성을 가정하지 않는 증명).</b> $g(x) \\ne 0$ 이면 $g$ 가 연속이므로 $x$ 근처에서 $g \\ne 0$ 입니다. 먼저 $\\left(\\frac1g\\right)' = -\\frac{g'}{g^2}$: $$\\frac{\\frac{1}{g(x+h)} - \\frac{1}{g(x)}}{h} = -\\frac{g(x+h) - g(x)}{h}\\cdot\\frac{1}{g(x+h)g(x)} \\to -\\frac{g'(x)}{g(x)^2}.$$ 이제 $\\frac fg = f\\cdot\\frac1g$ 에 곱의 법칙: $\\frac{f'}{g} - \\frac{fg'}{g^2} = \\frac{f'g - fg'}{g^2}$. ∎</p>
        <p><b>여러 개의 곱.</b> 곱의 법칙을 반복하면 $(fgh)' = f'gh + fg'h + fgh'$ 처럼 "한 번에 하나씩 미분해서 모두 더한다"가 됩니다. $f = g = h = x$ 이면 $3x^2$ 으로, 정육면체의 판 3장과 같은 그림입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
