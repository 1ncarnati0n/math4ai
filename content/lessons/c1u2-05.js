// C1-U2 도함수: 정의와 기본 규칙 · 레슨 5: 곱의 법칙과 몫의 법칙
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const poly = ts => ts.filter(([c]) => c).map(([c, v], i) => (c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v).join('') || '0';

// 넓이 u(x)·v(x) 인 직사각형: x가 dx 늘면 가로 u, 세로 v가 함께 자란다
const u = x => 1 + 0.6 * x, v = x => 0.8 + 0.3 * x * x;
const du = () => 0.6, dv = x => 0.6 * x;
function rectDraw(g, s) {
  const x = s.x, d = s.dx, U = u(x), V = v(x), U2 = u(x + d), V2 = v(x + d);
  g.rect(g.X[0], g.Y[0], g.X[1] - g.X[0], g.Y[1] - g.Y[0], '#fff');
  g.rect(0, 0, U, V, 'rgba(55,114,187,0.25)', COL.f);
  g.rect(U, 0, U2 - U, V, 'rgba(122,94,168,0.45)', COL.sec);   // v·Δu
  g.rect(0, V, U, V2 - V, 'rgba(122,94,168,0.40)', COL.tan);   // u·Δv
  g.rect(U, V, U2 - U, V2 - V, 'rgba(192,105,46,0.6)', COL.df); // Δu·Δv
  g.text(U / 2 - 0.3, V / 2, 'u·v', COL.f, 15);
  g.text(U / 2, -0.05, `u = ${fmt(U, 2)}`, COL.ink, 11); g.text(-0.55, V / 2, `v = ${fmt(V, 2)}`, COL.ink, 11);
  const dd = d || 1e-9;
  return `<span style="color:${COL.sec}">$v\\,\\Delta u = ${fmt(V * (U2 - U), 3)}$</span><br>
    <span style="color:${COL.tan}">$u\\,\\Delta v = ${fmt(U * (V2 - V), 3)}$</span><br>
    <span style="color:${COL.df}">$\\Delta u\\,\\Delta v = ${fmt((U2 - U) * (V2 - V), 4)}$</span><br>
    $\\dfrac{\\Delta(uv)}{dx} = ${fmt((U2 * V2 - U * V) / dd, 3)}$<br>
    $u'v + uv' = ${fmt(du(x) * V + U * dv(x), 3)}$`;
}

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
    const a = randInt(rng, -3, 3), b = nonzero(rng, -3, 3), c = randInt(rng, -4, 4), x0 = randInt(rng, -2, 2);
    // f = (x² + a)(bx + c) → f' = 2x(bx + c) + (x² + a)b
    const ans = 2 * x0 * (b * x0 + c) + (x0 * x0 + a) * b;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = (${poly([[1, 'x^2'], [a, '']])})(${poly([[b, 'x'], [c, '']])})$ 일 때 $f'(${x0})$ 는?`,
      hints: ['전개하지 않고 곱의 법칙을 써 보세요.', `$f'(x) = 2x(${poly([[b, 'x'], [c, '']])}) + (${poly([[1, 'x^2'], [a, '']])})\\cdot ${b < 0 ? `(${b})` : b}$`],
      solution: `$f'(${x0}) = 2(${x0})(${b * x0 + c}) + (${x0 * x0 + a})(${b}) = ${2 * x0 * (b * x0 + c)} + ${(x0 * x0 + a) * b < 0 ? `(${(x0 * x0 + a) * b})` : (x0 * x0 + a) * b} = ${ans}$`,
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
];

export default {
  id: 'c1u2-05',
  title: '곱의 법칙과 몫의 법칙',
  skill: 'c1u2.product-quotient',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: "<p>직사각형의 가로 $u$와 세로 $v$가 둘 다 자라고 있습니다. 가로는 초당 $u'$, 세로는 초당 $v'$ 만큼. 넓이 $uv$는 초당 $u'v'$ 만큼 늘어날까요? 그림을 상상해 보면 뭔가 빠져 있지 않나요?</p>" },
    { kind: 'explore', title: '자라는 직사각형',
      html: '<p>가로 $u(x) = 1 + 0.6x$, 세로 $v(x) = 0.8 + 0.3x^2$ 인 직사각형입니다. $dx$를 줄이면 주황 귀퉁이 $\\Delta u\\,\\Delta v$ 는 사라지고 보라·파랑 띠 두 개만 남습니다.</p>',
      mount: el => createGraph(el, { width: 380, height: 380, x: [-1, 4.8], y: [-0.6, 5.2], state: { x: 2, dx: 0.5 },
        controls: '<label class="row">x <input type="range" min="0" max="2.8" step="0.1" data-s="x"></label><label class="row">dx <input type="range" min="0" max="0.8" step="0.01" data-s="dx"></label>',
        draw: rectDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('곱의 법칙', 'product rule')}: 한 번에 하나씩만 미분해서 더한다. $(fg)' = f'g + fg'$</p>
        <p class="big-idea">${term('몫의 법칙', 'quotient rule')}: $\\left(\\dfrac fg\\right)' = \\dfrac{f'g - fg'}{g^2}$</p>
        <ul><li>그림으로: 넓이 변화 = (가로 변화 × 세로) + (가로 × 세로 변화) + 귀퉁이. 귀퉁이는 $dx^2$ 크기라 극한에서 사라집니다.</li>
        <li>$(fg)' \\ne f'g'$ 입니다. 예: $x \\cdot x = x^2$ 인데 $1 \\cdot 1 \\ne 2x$.</li>
        <li>몫의 법칙은 외우기보다 $\\frac fg = f\\cdot g^{-1}$ 로 보고 곱의 법칙 + 연쇄법칙으로 유도할 수 있습니다(다음 단원).</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $h(x) = \\dfrac{x^2}{x + 1}$ 의 도함수를 구하라.',
        '$f = x^2,\\ f\' = 2x$, $g = x + 1,\\ g\' = 1$.',
        '몫의 법칙: $h\' = \\dfrac{2x(x + 1) - x^2\\cdot 1}{(x + 1)^2}$.',
        '정리하면 $h\'(x) = \\dfrac{x^2 + 2x}{(x + 1)^2} = \\dfrac{x(x + 2)}{(x + 1)^2}$. $x = 0$ 과 $x = -2$ 에서 수평 접선입니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 곱셈 노드는 기울기를 "맞바꾼다"',
      html: `<ul><li>신경망의 가장 흔한 연산은 곱 $z = w\\cdot x$ 입니다. 곱의 법칙에서 $\\frac{\\partial z}{\\partial w} = x$, $\\frac{\\partial z}{\\partial x} = w$: 역전파 때 곱셈 노드는 <b>상대편 입력값</b>을 기울기에 곱해 보냅니다. 그래서 순전파 때 입력값을 메모리에 저장해 둬야 합니다.</li>
        <li><b>게이트</b>: LSTM, GLU, SwiGLU는 $x \\odot \\sigma(g)$ 처럼 두 신호를 곱합니다. 곱의 법칙 덕분에 기울기가 값 경로와 게이트 경로 <b>두 갈래</b>로 나뉘어 흐릅니다.</li>
        <li><b>정규화와 softmax</b>: $\\frac{e^{z_i}}{\\sum_j e^{z_j}}$ 와 LayerNorm의 $\\frac{x - \\mu}{\\sigma}$ 는 몫입니다. 몫의 법칙에서 분모가 모든 입력에 의존하므로, 하나의 입력이 바뀌면 모든 출력의 기울기가 함께 움직입니다.</li></ul>` },
    { kind: 'rigor', title: '곱의 법칙과 몫의 법칙의 증명',
      html: `<p><b>곱의 법칙.</b> 가운데에 $f(x+h)g(x)$ 를 빼고 더합니다: $$\\frac{f(x+h)g(x+h) - f(x)g(x)}{h} = f(x+h)\\frac{g(x+h) - g(x)}{h} + g(x)\\frac{f(x+h) - f(x)}{h}.$$ $f$가 미분가능하므로 연속이고 $f(x+h) \\to f(x)$. 따라서 극한은 $f(x)g'(x) + g(x)f'(x)$. ∎ ("미분가능 ⇒ 연속"이 여기서 쓰입니다.)</p>
        <p><b>몫의 법칙.</b> $g(x) \\ne 0$ 일 때 먼저 $\\left(\\frac1g\\right)' = -\\frac{g'}{g^2}$: $\\dfrac{\\frac{1}{g(x+h)} - \\frac{1}{g(x)}}{h} = -\\dfrac{g(x+h) - g(x)}{h}\\cdot\\dfrac{1}{g(x+h)g(x)} \\to -\\dfrac{g'(x)}{g(x)^2}$. 이제 $\\frac fg = f\\cdot\\frac1g$ 에 곱의 법칙: $\\frac{f'}{g} - \\frac{fg'}{g^2} = \\frac{f'g - fg'}{g^2}$. ∎</p>` },
  ],
  practice: { count: 6, generators },
};
