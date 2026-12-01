// C1-U6 적분 · 레슨 5: 치환적분 (변수를 바꾸면 넓이는 그대로, 폭이 g'(x)배)
// 카드형(2026-12-01): 왜 필요한가(공식표에 없는 합성함수) → 숫자로 먼저(리만 합으로 답 예상) → 유도(연쇄법칙 거꾸로) → du 읽기 → 두 세계 그림 → 끝 바꾸기 → 흔한 오해.
// 범위: u = g(x) 치환과 정적분의 끝 바꾸기, 일차 치환까지. 부분적분 등 다른 적분 기법은 이후 단원.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`;
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
const dec = (x, d = 6) => String(+x.toFixed(d));

function riemann(f, a, b, n, t) {
  const dx = (b - a) / n;
  let S = 0;
  for (let i = 0; i < n; i++) S += f(a + (i + t) * dx) * dx;
  return S;
}

// 탐험: ∫_0^a 2x cos(x²) dx  ↔  ∫_0^{a²} cos u du
const fx = x => 2 * x * Math.cos(x * x);
const fu = Math.cos;

function subMount(el) {
  const L = document.createElement('div'), R = document.createElement('div');
  el.append(L, R);
  let right = null;
  const left = createGraph(L, { width: 400, height: 190, x: [-0.2, 2.3], y: [-4.2, 4.2], state: { a: 1.2 },
    points: [{ id: 'x', x: 0.8, on: x => fx(x), color: COL.sec, draggable: true, min: 0, max: 2.2 }],
    controls: '<label class="row">a <input type="range" min="0" max="2.2" step="0.01" data-s="a"> <span data-out="a"></span></label>',
    draw(g, s) {
      const a = s.a, x = s.points.x.x, dx = 0.06;
      g.fillUnder(fx, 0, a);
      g.fn(fx, COL.f, 2.5);
      g.rect(x, 0, dx, fx(x), PAL.violetSoft, COL.sec);
      g.vline(a, COL.ink, 1);
      const I = Math.sin(a * a);
      return `<b>x 세계</b>: $\\int_0^{${fmt(a, 2)}} 2x\\cos(x^2)\\,dx = ${fmt(I, 4)}$<br>
        ${c(COL.sec, `띠: 폭 $dx$, 위치 $x = ${fmt(x, 2)}$`)}`;
    },
    onChange: () => right?.redraw(),
  });
  right = createGraph(R, { width: 400, height: 190, x: [-0.3, 5], y: [-1.6, 1.6],
    draw(g) {
      const a = left.state.a, x = left.state.points.x.x, u = x * x, du = 2 * x * 0.06;
      g.fillUnder(fu, 0, a * a);
      g.fn(fu, COL.ddf, 2.5);
      g.rect(u, 0, du, fu(u), PAL.violetSoft, COL.sec);
      g.vline(a * a, COL.ink, 1);
      return `<b>u 세계</b> ($u = x^2$): $\\int_0^{${fmt(a * a, 3)}} \\cos u\\,du = ${fmt(Math.sin(a * a), 4)}$<br>
        ${c(COL.sec, `같은 띠가 $u = ${fmt(u, 3)}$ 로 옮겨 가고 폭이 $du = 2x\\,dx = ${fmt(2 * x, 2)}\\,dx$ 로 바뀝니다.`)}`;
    },
  });
}

// 숫자로 먼저: ∫_0^1 2x cos(x²) dx 를 리만 합으로
const NS = [10, 100, 1000];
const numTable = `<table class="numtab">
  <tr><th>$n$</th>${NS.map(n => `<td>${n}</td>`).join('')}</tr>
  <tr><th>중점 리만 합</th>${NS.map(n => `<td>${dec(riemann(fx, 0, 1, n, 0.5), 6)}</td>`).join('')}</tr>
  <tr><th>$\\sin(1^2)$</th>${NS.map(() => `<td>${dec(Math.sin(1), 6)}</td>`).join('')}</tr></table>`;

const GUESS = [ // u 고르기: 정답 + 서로 다른 오답 3개
  { tex: '\\int 2x(x^2 + 1)^5\\,dx', ok: 'u = x^2 + 1', bad: ['u = 2x', 'u = (x^2 + 1)^5', 'u = x'] },
  { tex: '\\int \\cos x\\, e^{\\sin x}\\,dx', ok: 'u = \\sin x', bad: ['u = \\cos x', 'u = x\\sin x', 'u = e^x'] },
  { tex: '\\int \\frac{3x^2}{x^3 + 4}\\,dx', ok: 'u = x^3 + 4', bad: ['u = 3x^2', 'u = \\frac{1}{x^3 + 4}', 'u = x^2'] },
  { tex: '\\int \\frac{\\ln x}{x}\\,dx', ok: 'u = \\ln x', bad: ['u = \\frac1x', 'u = x\\ln x', 'u = e^x'] },
  { tex: '\\int x\\sqrt{x^2 - 9}\\,dx', ok: 'u = x^2 - 9', bad: ['u = \\sqrt{x}', 'u = x^3', 'u = \\sqrt{x^2 - 9}\\,x'] },
  { tex: '\\int \\sin^4 x\\cos x\\,dx', ok: 'u = \\sin x', bad: ['u = \\cos x', 'u = \\sin^4 x\\cos x', 'u = x^4'] },
];

const WHY = [
  ['치환적분 $\\int f(g(x))\\,g\'(x)\\,dx = F(g(x)) + C$ 가 맞는 이유는?',
    '연쇄법칙으로 $\\big(F(g(x))\\big)\' = f(g(x))\\,g\'(x)$ 이기 때문',
    ['$g\'(x)$ 는 상수라서 밖으로 나오기 때문', '적분은 합성함수를 항별로 나누기 때문', '$u$ 와 $x$ 는 같은 변수이기 때문'],
    '치환적분은 새로운 규칙이 아니라 연쇄법칙을 거꾸로 읽은 것입니다. 답을 미분하면 피적분함수가 나오는지 확인하면 언제든 검산할 수 있습니다.'],
  ['정적분에서 $u = g(x)$ 로 치환하면 적분의 끝도 $g(a)$, $g(b)$ 로 바꿔야 하는 이유는?',
    '새 적분은 $u$ 축 위의 넓이이므로, $x$ 가 $a$ 에서 $b$ 로 갈 때 $u$ 가 어디서 어디까지 움직이는지를 끝으로 써야 하기 때문',
    ['끝을 바꾸지 않으면 $C$ 가 남기 때문', '$g$ 가 증가함수일 때만 끝을 바꾸면 되기 때문', '끝은 항상 0과 1로 바뀌기 때문'],
    '$\\int_{g(a)}^{g(b)} f(u)\\,du$ 는 $u$ 세계의 넓이입니다. $x = a$ 인 띠는 $u = g(a)$ 로, $x = b$ 인 띠는 $u = g(b)$ 로 옮겨 가므로 끝도 같이 옮겨야 합니다.'],
  ['$\\int x\\,e^{x^2}dx$ 는 치환으로 풀리지만 $\\int e^{x^2}dx$ 는 풀리지 않는 이유는?',
    '$du = 2x\\,dx$ 에서 필요한 $x$ 가 첫째 식에는 있고 둘째 식에는 없어, $x$ 를 없앨 수 없기 때문',
    ['$e^{x^2}$ 은 연속함수가 아니기 때문', '둘째 식은 상수 2가 모자라기 때문', '$u = x^2$ 은 음수 $x$ 에서 쓸 수 없기 때문'],
    '빠진 것이 상수라면 앞에 곱했다 나누면 됩니다. 하지만 빠진 것이 $x$ 처럼 변수이면 적분 밖으로 꺼낼 수 없습니다. 실제로 $\\int e^{x^2}dx$ 는 기본 함수로 쓸 수 없습니다.'],
  ['$\\int \\cos(3x)\\,dx = \\frac13\\sin(3x) + C$ 에서 $\\frac13$ 이 붙는 이유는?',
    '$u = 3x$ 이면 $du = 3\\,dx$ 이므로 $dx = \\frac13 du$ 이기 때문. 그래프가 가로로 3배 압축되어 넓이도 $\\frac13$ 이 된다',
    ['$\\cos$ 의 주기가 3이기 때문', '$\\sin(3x)$ 를 미분하면 $\\frac13\\cos(3x)$ 이기 때문', '적분상수 때문에'],
    '$\\left(\\frac13\\sin 3x\\right)\' = \\frac13\\cdot3\\cos 3x = \\cos 3x$. 연쇄법칙이 앞에 내놓는 3을 미리 나눠 둔 것입니다.'],
];

const generators = [
  rng => { // 정적분 치환: ∫_0^b 2x (x² + c)^m dx
    const b = randInt(rng, 1, 2), cc = randInt(rng, 0, 2), m = randInt(rng, 1, 2);
    const N = (b * b + cc) ** (m + 1) - cc ** (m + 1), D = m + 1;
    return {
      kind: 'numeric', answer: N / D, expected: fracStr(N, D), check: near(N / D),
      prompt: `$\\displaystyle\\int_0^{${b}} 2x\\left(x^2${cc ? ` + ${cc}` : ''}\\right)^{${m}}dx$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [`$u = x^2${cc ? ` + ${cc}` : ''}$ 로 두면 $du = 2x\\,dx$ 입니다.`, `끝도 바꿉니다: $x = 0 \\Rightarrow u = ${cc}$, $x = ${b} \\Rightarrow u = ${b * b + cc}$.`],
      solution: `$\\displaystyle\\int_{${cc}}^{${b * b + cc}} u^{${m}}\\,du = \\left[\\frac{u^{${m + 1}}}{${m + 1}}\\right]_{${cc}}^{${b * b + cc}} = \\frac{${(b * b + cc) ** (m + 1)} - ${cc ** (m + 1)}}{${m + 1}} = ${fracTex(N, D)}$`,
    };
  },
  rng => { // u 고르기
    const row = pick(rng, GUESS), opts = shuffle(rng, [row.ok, ...row.bad]), ans = String(opts.indexOf(row.ok));
    return {
      kind: 'choice', choices: opts.map(t => `$${t}$`), answer: ans, expected: ans,
      prompt: `$\\displaystyle ${row.tex}$ 를 치환적분으로 풀 때 가장 알맞은 치환은?`,
      hints: ['"안쪽 함수"를 $u$ 로 두고, 그 도함수가 바깥에 곱해져 있는지 보세요.'],
      solution: `$${row.ok}$ 로 두면 $du$ 가 피적분함수에 그대로(또는 상수배로) 들어 있어 $u$ 만의 적분이 됩니다.`,
    };
  },
  rng => { // 끝 바꾸기: u = px + q
    const p = pick(rng, [2, 3, -1, -2]), q = nonzero(rng, -3, 3), a = randInt(rng, 0, 2), b = a + randInt(rng, 1, 3);
    const upper = rng() < 0.5, ans = upper ? p * b + q : p * a + q;
    const coef = `${p < 0 ? '-' : ''}${Math.abs(p) === 1 ? '' : `\\frac{1}{${Math.abs(p)}}`}`; // p = −1 이면 \frac11 대신 부호만
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\displaystyle\\int_{${a}}^{${b}} g(${p === -1 ? '-' : p}x ${q < 0 ? '-' : '+'} ${Math.abs(q)})\\,dx$ 에서 $u = ${p === -1 ? '-' : p}x ${q < 0 ? '-' : '+'} ${Math.abs(q)}$ 로 치환하면 $\\displaystyle${coef}\\int_{\\alpha}^{\\beta} g(u)\\,du$ 꼴이 됩니다. ${upper ? '위끝 $\\beta$' : '아래끝 $\\alpha$'} 는?`,
      hints: ['정적분에서 치환하면 끝도 $u$ 값으로 바꿔야 합니다.', `$x = ${upper ? b : a}$ 를 $u$ 식에 넣으세요.`],
      solution: `$u = ${p}\\cdot ${upper ? b : a} + (${q}) = ${ans}$. (계수가 음수이면 $\\alpha > \\beta$ 일 수도 있지만 공식은 그대로 성립합니다.)`,
    };
  },
  rng => { // ∫_0^{π/2} sin^n x cos x dx = 1/(n+1)
    const n = randInt(rng, 1, 6), useCos = rng() < 0.5;
    return {
      kind: 'numeric', answer: 1 / (n + 1), expected: `1/${n + 1}`, check: near(1 / (n + 1)),
      prompt: useCos ? `$\\displaystyle\\int_0^{\\pi/2} \\cos^{${n}}x\\,\\sin x\\,dx$ 는? <span class="muted">(분수 가능)</span>`
        : `$\\displaystyle\\int_0^{\\pi/2} \\sin^{${n}}x\\,\\cos x\\,dx$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [useCos ? '$u = \\cos x$, $du = -\\sin x\\,dx$' : '$u = \\sin x$, $du = \\cos x\\,dx$', useCos ? '끝: $x = 0 \\Rightarrow u = 1$, $x = \\frac\\pi2 \\Rightarrow u = 0$. 음수 부호와 끝의 순서가 함께 뒤집힙니다.' : '끝: $x = 0 \\Rightarrow u = 0$, $x = \\frac\\pi2 \\Rightarrow u = 1$'],
      solution: useCos ? `$\\displaystyle -\\int_1^0 u^{${n}}\\,du = \\int_0^1 u^{${n}}\\,du = \\frac{1}{${n + 1}}$` : `$\\displaystyle\\int_0^1 u^{${n}}\\,du = \\frac{1}{${n + 1}}$`,
    };
  },
  rng => { // 여러 단계: 일차 치환 정적분 ∫_0^b (px + q)^m dx
    const p = pick(rng, [2, 3]), q = randInt(rng, 0, 2), m = randInt(rng, 1, 2), b = randInt(rng, 1, 2);
    const hi = p * b + q, N = hi ** (m + 1) - q ** (m + 1), D = p * (m + 1);
    return {
      kind: 'numeric', answer: N / D, expected: fracStr(N, D), check: near(N / D),
      prompt: `$\\displaystyle\\int_0^{${b}} (${p}x${q ? ` + ${q}` : ''})^{${m}}\\,dx$ 를 치환적분으로 구하세요. <span class="muted">(분수 가능)</span>`,
      hints: [
        `1단계: $u = ${p}x${q ? ` + ${q}` : ''}$ 로 두면 $du = ${p}\\,dx$, 즉 $dx = \\frac{1}{${p}}du$.`,
        `2단계: 끝 바꾸기: $x = 0 \\Rightarrow u = ${q}$, $x = ${b} \\Rightarrow u = ${hi}$.`,
        `3단계: $\\displaystyle\\frac{1}{${p}}\\int_{${q}}^{${hi}} u^{${m}}\\,du = \\frac{1}{${p}}\\left[\\frac{u^{${m + 1}}}{${m + 1}}\\right]_{${q}}^{${hi}}$ 를 계산하세요.`,
      ],
      solution: `$\\dfrac{1}{${p}}\\cdot\\dfrac{${hi ** (m + 1)} - ${q ** (m + 1)}}{${m + 1}} = \\dfrac{${N}}{${D}} = ${fracTex(N, D)}$`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['치환적분은 연쇄법칙을 거꾸로 읽은 것입니다. 답을 미분하면 무엇이 나오는지 생각해 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u6-05',
  title: '치환적분',
  skill: 'c1u6.substitution',
  cards: [
    { tag: '생각해 보기', title: '공식표에 없는 적분',
      html: `<p>$\\int 2x\\cos(x^2)\\,dx$ 는 지난 레슨의 기본 공식표에 없습니다. $\\cos$ 의 역도함수는 $\\sin$ 이지만, 안에 $x^2$ 이 들어 있고 앞에 $2x$ 까지 곱해져 있습니다.</p>
        <p>그런데 미분 단원의 연쇄법칙을 떠올려 보세요. $\\big(\\sin(x^2)\\big)' = \\cos(x^2)\\cdot 2x$ 였습니다. 연쇄법칙을 <b>거꾸로</b> 쓰면 어떤 적분 기법이 될까요?</p>` },

    { tag: '왜 필요한가', title: '연쇄법칙이 남긴 흔적',
      html: `<p>합성함수를 미분하면 연쇄법칙 때문에 언제나 "바깥 함수의 도함수(안쪽 그대로) × 안쪽 함수의 도함수" 꼴이 나옵니다. 그래서 피적분함수가 이 꼴이면, 그것은 어떤 합성함수를 미분한 결과라고 짐작할 수 있습니다.</p>
        <p>위 그림에서 ${c(COL.ddf, '$\\sin(x^2)$')}의 기울기가 ${c(COL.f, '$2x\\cos(x^2)$')}의 높이와 같습니다. 그러니 $\\int 2x\\cos(x^2)\\,dx = \\sin(x^2) + C$ 입니다. 이번 레슨은 이런 짐작을 체계적인 절차로 만듭니다. 이것이 ${term('치환적분', 'u-substitution')}입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.2, 2.3], y: [-4.2, 3], width: 420, height: 260,
        draw: g => { g.fn(fx, COL.f, 2.5); g.fn(x => Math.sin(x * x), COL.ddf, 2.5); return ''; } }) },

    { tag: '숫자로 먼저', title: '리만 합으로 답을 먼저 확인',
      html: `<p>짐작이 맞다면 기본정리로 $\\int_0^1 2x\\cos(x^2)\\,dx = \\sin(1) - \\sin(0) = \\sin 1$ 이어야 합니다. 공식을 믿기 전에 리만 합으로 직접 확인해 봅시다.</p>`,
      mount: el => createGraph(el, { x: [-0.1, 1.3], y: [-0.2, 1.4], width: 380, height: 240,
        draw: g => { g.fillUnder(fx, 0, 1); g.fn(fx, COL.f, 2.5, null, 0, 1.25); return `${c(COL.tan, '색칠한 넓이')} $= \\int_0^1 2x\\cos(x^2)\\,dx$`; } }) },

    { tag: '숫자로 먼저', title: '리만 합이 sin 1에 모인다',
      html: `<p>앞 카드의 색칠한 넓이를 중점 리만 합으로 계산했습니다.</p>
        ${numTable}
        <p>중점 리만 합이 $\\sin 1 \\approx ${dec(Math.sin(1), 4)}$ 에 빠르게 모입니다. 짐작이 맞았습니다. 이제 왜 맞는지, 그리고 짐작 없이 어떻게 찾는지 봅시다.</p>` },

    { tag: '유도', title: '연쇄법칙을 거꾸로 읽기',
      html: `<p>일반적인 형태로 써 봅시다. 바깥 함수를 $f$, 안쪽 함수를 $g$ 라 하고, $F$ 는 $f$ 의 역도함수($F' = f$)입니다.</p>`,
      steps: [
        '<b>1단계.</b> 연쇄법칙: $\\dfrac{d}{dx}F\\big(g(x)\\big) = F\'\\big(g(x)\\big)\\cdot g\'(x) = f\\big(g(x)\\big)\\,g\'(x)$.',
        '<b>2단계.</b> 미분해서 $f(g(x))\\,g\'(x)$ 가 되는 함수를 찾았으므로, 그것이 역도함수입니다. $$\\int f\\big(g(x)\\big)\\,g\'(x)\\,dx = F\\big(g(x)\\big) + C$$',
        '<b>3단계.</b> 앞 예에 맞춰 보면 $f = \\cos$, $g(x) = x^2$, $g\'(x) = 2x$, $F = \\sin$ 이므로 $\\int \\cos(x^2)\\cdot 2x\\,dx = \\sin(x^2) + C$.',
        '<b>핵심.</b> 피적분함수에 <b>안쪽 함수</b> $g(x)$ 와 <b>그 도함수</b> $g\'(x)$ 가 함께 곱해져 있으면 이 방법을 쓸 수 있습니다.',
      ] },

    { tag: '일반화', title: 'u와 du로 쓰기',
      html: `<p>안쪽 함수에 새 이름 $u = g(x)$ 를 붙이면 계산이 기계적으로 됩니다. 이때 $du$ 라는 기호가 등장합니다.</p>`,
      steps: [
        '$u = g(x)$: 안쪽 함수를 하나의 변수로 봅니다. 예에서 $u = x^2$.',
        '$\\dfrac{du}{dx} = g\'(x)$: $u$ 가 $x$ 에 대해 변하는 빠르기. 예에서 $2x$.',
        '$du = g\'(x)\\,dx$: "$x$ 가 아주 조금($dx$) 움직이면 $u$ 는 그 $g\'(x)$ 배만큼($du$) 움직인다"는 뜻입니다. 분수처럼 양변에 $dx$ 를 곱한 모양이지만, 실제 의미는 이 작은 변화량 사이의 관계입니다.',
        '그러면 $f(g(x))\\,g\'(x)\\,dx$ 의 $g(x)$ 는 $u$ 로, $g\'(x)\\,dx$ 는 $du$ 로 바뀌어 $$\\int f(u)\\,du = F(u) + C = F\\big(g(x)\\big) + C$$ 가 됩니다. $x$ 의 흔적이 모두 사라지면 성공입니다.',
      ] },

    { tag: '일반화', title: '치환적분의 네 단계',
      html: `<p>절차를 예제 하나로 정리합니다. $\\int 2x(x^2 + 1)^5\\,dx$ 를 구해 봅시다. 전개하면 11차 다항식을 다뤄야 하지만 치환을 쓰면 한 줄입니다.</p>`,
      steps: [
        '<b>① $u$ 고르기.</b> 거듭제곱 안에 있는 안쪽 함수 $u = x^2 + 1$. 그 도함수 $2x$ 가 바깥에 곱해져 있는지 확인합니다. 있습니다.',
        '<b>② $du$ 구하기.</b> $du = 2x\\,dx$.',
        '<b>③ 바꿔 쓰고 적분.</b> $\\int (x^2 + 1)^5\\cdot 2x\\,dx = \\int u^5\\,du = \\dfrac{u^6}{6} + C$.',
        '<b>④ 되돌리기.</b> $u$ 에 $x^2 + 1$ 을 넣어 $\\dfrac{(x^2 + 1)^6}{6} + C$. 검산: 미분하면 $\\frac{6(x^2+1)^5}{6}\\cdot 2x = 2x(x^2+1)^5$.',
      ] },

    { tag: '일반화', title: '상수는 맞출 수 있다, 변수는 안 된다',
      html: `<p>$du$ 가 피적분함수에 정확히 들어 있지 않아도 <b>상수배만 다르면</b> 괜찮습니다. $\\int x\\,e^{x^2}dx$ 에서 $u = x^2$ 이면 $du = 2x\\,dx$ 인데, 식에는 $x\\,dx$ 만 있습니다. 이때 $x\\,dx = \\frac12 du$ 로 바꾸면 됩니다.</p>
        <p>$$\\int x\\,e^{x^2}dx = \\int e^u\\cdot\\tfrac12\\,du = \\tfrac12 e^{x^2} + C$$</p>
        <p>하지만 빠진 것이 <b>변수</b>이면 안 됩니다. $\\int e^{x^2}dx$ 에서 $u = x^2$ 으로 두면 $dx = \\frac{du}{2x}$ 가 되어 $x$ 가 남습니다. 상수는 적분 밖으로 꺼낼 수 있지만 변수는 꺼낼 수 없기 때문입니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$\\int \\cos(x^2)\\,dx$', '$\\int x^2\\cos(x^2)\\,dx$', '$\\int x\\cos(x^2)\\,dx$', '$\\int \\cos^2 x\\,dx$'],
        prompt: '$u = x^2$ 으로 치환해 바로 $\\int(\\text{상수})\\cos u\\,du$ 꼴로 만들 수 있는 것은?',
        hint: '$du = 2x\\,dx$ 입니다. $\\cos(x^2)$ 옆에 $x$ 가 정확히 하나 곱해져 있어야 합니다.',
        why: '$\\int x\\cos(x^2)\\,dx = \\int \\cos u\\cdot\\frac12du = \\frac12\\sin(x^2) + C$. 첫째는 $x$ 가 모자라고, 둘째는 $x$ 가 하나 남으며, 넷째는 안쪽 함수가 $x^2$ 이 아닙니다.' } },

    { tag: '직접 해 보기', title: '두 세계의 넓이',
      html: `<p>치환을 그림으로 봅시다. 위는 $x$ 세계의 $2x\\cos(x^2)$, 아래는 $u = x^2$ 로 바꾼 $u$ 세계의 $\\cos u$ 입니다. 슬라이더 $a$ 를 움직이며 두 넓이가 <b>항상 같은지</b> 확인하세요.</p>`,
      mount: subMount },

    { tag: '직접 해 보기', title: '띠 하나가 옮겨 가는 곳',
      html: `<p>위쪽 그래프의 점을 끌면 ${c(COL.sec, '얇은 띠')} 하나가 아래쪽 그래프의 어디로, 어떤 폭으로 옮겨 가는지 보입니다. $x$ 가 클수록 띠가 넓어지고 낮아지는 것에 주목하세요.</p>`,
      mount: subMount },

    { tag: '유도', title: '띠 하나는 넓이를 보존한다',
      html: `<p>두 넓이가 같은 이유를 띠 하나로 설명할 수 있습니다. $x$ 세계에서 위치 $x$, 폭 $dx$ 인 ${c(COL.sec, '띠')}를 봅시다.</p>`,
      steps: [
        '<b>위치.</b> 띠는 $u$ 세계에서 $u = g(x)$ 로 옮겨 갑니다. 예에서 $x = 1.5$ 이면 $u = 2.25$.',
        '<b>폭.</b> $x$ 가 $dx$ 만큼 움직이면 $u$ 는 $du = g\'(x)\\,dx$ 만큼 움직이므로, 띠의 폭이 $g\'(x)$ 배가 됩니다. 예에서 $2x = 3$ 배.',
        '<b>높이.</b> $u$ 세계의 높이는 $f(u) = f(g(x))$ 입니다. $x$ 세계의 높이 $f(g(x))\\,g\'(x)$ 는 이것의 $g\'(x)$ 배입니다.',
        '<b>넓이.</b> $u$ 세계: $f(u)\\,du = f(g(x))\\cdot g\'(x)\\,dx$. $x$ 세계: $f(g(x))\\,g\'(x)\\cdot dx$. 폭이 늘어난 만큼 높이가 줄어 <b>띠마다 넓이가 같습니다</b>. 띠를 모두 더한 정적분도 같습니다.',
      ] },

    { tag: '유도', title: '정적분은 끝도 함께 바꾼다',
      html: `<p>정적분에서 치환하면 끝을 $u$ 의 값으로 바꿔야 합니다. 앞 카드의 그림에서 $x$ 가 $0$ 에서 $a$ 까지 갈 때 띠들은 $u = 0$ 에서 $a^2$ 까지 늘어섰습니다.</p>`,
      steps: [
        '기본정리 2부로: $\\displaystyle\\int_a^b f(g(x))\\,g\'(x)\\,dx = \\Big[F(g(x))\\Big]_a^b = F(g(b)) - F(g(a))$.',
        '같은 값을 $u$ 로 쓰면 $F(g(b)) - F(g(a)) = \\Big[F(u)\\Big]_{g(a)}^{g(b)} = \\displaystyle\\int_{g(a)}^{g(b)} f(u)\\,du$.',
        '<p class="big-idea">$$\\int_a^b f\\big(g(x)\\big)\\,g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du$$</p> 끝을 바꿔 두면 $x$ 로 되돌릴 필요 없이 $u$ 세계에서 바로 계산을 끝낼 수 있습니다.',
      ],
      check: { kind: 'numeric', answer: 5, expected: '5',
        prompt: '$\\displaystyle\\int_0^2 2x(x^2 + 1)^5\\,dx$ 를 $u = x^2 + 1$ 로 치환하면 $\\displaystyle\\int_{1}^{\\beta} u^5\\,du$ 가 됩니다. 위끝 $\\beta$ 는?',
        hint: '$x = 2$ 를 $u = x^2 + 1$ 에 넣으세요.',
        why: '$u = 2^2 + 1 = 5$. 아래끝은 $x = 0$ 에서 $u = 1$ 입니다. 값은 $\\big[\\frac{u^6}{6}\\big]_1^5 = \\frac{15625 - 1}{6} = 2604$.' } },

    { tag: '일반화', title: '가장 자주 쓰는 경우: 일차 치환',
      html: `<p>안쪽 함수가 $ax + b$ 같은 일차식이면 $du = a\\,dx$ 로 늘 상수배만 다르므로, 언제나 치환이 됩니다.</p>
        <p>$$\\int f(ax + b)\\,dx = \\frac1a F(ax + b) + C$$</p>` },

    { tag: '일반화', title: '일차 치환은 가로 압축',
      html: `<p>그림으로는 그래프를 가로로 $a$ 배 압축한 것입니다.</p>
        <p>그림에서 ${c(COL.tan, '$\\cos x$ 의 $[0, \\frac\\pi2]$ 넓이')}는 1이고, 가로로 3배 압축한 ${c(COL.df, '$\\cos 3x$ 의 $[0, \\frac\\pi6]$ 넓이')}는 같은 모양이 3배 좁아졌으므로 그 $\\frac13$ 입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.1, 1.8], y: [-0.2, 1.2], width: 420, height: 200,
        draw: g => {
          g.fillBetween(Math.cos, () => 0, 0, Math.PI / 2, COL.area);
          g.fillBetween(x => Math.cos(3 * x), () => 0, 0, Math.PI / 6, PAL.orangeSoft);
          g.fn(Math.cos, COL.tan, 2.2, null, 0, Math.PI / 2); g.fn(x => Math.cos(3 * x), COL.df, 2.2, null, 0, Math.PI / 6);
          return `${c(COL.tan, '넓이 1')}, ${c(COL.df, '넓이 1/3')}`;
        } }),
      check: { kind: 'numeric', answer: 1 / 3, expected: '1/3', check: near(1 / 3, 1e-4),
        prompt: '$\\displaystyle\\int_0^{\\pi/6} \\cos(3x)\\,dx$ 는? <span class="muted">(분수 가능)</span>',
        hint: '역도함수는 $\\frac13\\sin(3x)$ 입니다. $x = \\frac\\pi6$ 이면 $3x = \\frac\\pi2$.',
        why: '$\\frac13\\sin\\frac\\pi2 - \\frac13\\sin 0 = \\frac13$. 그림의 압축된 넓이와 같습니다.' } },

    { tag: '흔한 오해', title: '끝과 dx에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "치환한 뒤에도 끝은 그대로 둔다"</b>
          $\\int_0^2 2x(x^2+1)^5dx$ 를 $\\int_0^2 u^5\\,du$ 로 쓰면 틀립니다. 새 적분은 $u$ 세계의 넓이이므로 끝도 $u$ 의 값 $1$, $5$ 로 바꿔야 합니다. 끝을 바꾸기 싫다면, 부정적분을 구해 $x$ 로 되돌린 뒤 원래 끝을 넣어도 됩니다.</div>
        <div class="note warn"><b>오해 2. "$dx$ 를 그냥 $du$ 로 바꿔 쓰면 된다"</b>
          $du = g'(x)\\,dx$ 이므로 둘은 $g'(x)$ 배 차이입니다. $\\int \\cos(3x)\\,dx$ 를 $\\int \\cos u\\,du$ 로 바꾸면 $\\frac13$ 을 잃습니다. 띠의 폭이 바뀐다는 그림을 떠올리세요.</div>` },

    { tag: '흔한 오해', title: '남은 x와 끝의 순서에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "남은 $x$ 는 상수처럼 밖으로 빼면 된다"</b>
          $\\int e^{x^2}dx = \\int e^u\\frac{du}{2x}$ 에서 $\\frac{1}{2x}$ 을 밖으로 빼는 것은 틀렸습니다. $x$ 는 $u$ 에 따라 바뀌는 변수입니다. 치환 뒤에 남은 $x$ 를 $u$ 의 식으로 바꿔도 더 쉬운 적분이 되지 않으면 그 치환은 실패한 것이고 다른 방법을 찾아야 합니다.</div>
        <div class="note warn"><b>오해 4. "치환 뒤 위끝이 아래끝보다 작으면 잘못한 것이다"</b>
          $u = \\cos x$ 처럼 감소하는 치환이면 끝의 순서가 뒤집히는 것이 정상입니다. 정적분은 방향이 있으므로 $\\int_1^0$ 을 그대로 계산하거나, $-\\int_0^1$ 로 바꿔 쓰면 됩니다.</div>` },

    { tag: '풀이 예제', title: '상수를 맞추는 정적분',
      html: '<p>문제: $\\displaystyle\\int_0^1 x\\,e^{x^2}\\,dx$ 를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.1, 1.3], y: [-0.3, 3.2], width: 380, height: 220,
        draw: g => { const h = x => x * Math.exp(x * x); g.fillUnder(h, 0, 1); g.fn(h, COL.f, 2.5, null, 0, 1.2); return `${c(COL.tan, '넓이')} $\\approx ${fmt(riemann(h, 0, 1, 1000, 0.5), 4)}$ (리만 합)`; } }),
      steps: [
        '$u = x^2$ 로 두면 $du = 2x\\,dx$, 즉 $x\\,dx = \\frac12 du$.',
        '끝 바꾸기: $x = 0 \\Rightarrow u = 0$, $x = 1 \\Rightarrow u = 1$.',
        `$\\displaystyle\\int_0^1 e^{u}\\cdot\\tfrac12\\,du = \\tfrac12\\big[e^u\\big]_0^1 = \\tfrac12(e - 1) \\approx ${dec((Math.E - 1) / 2, 4)}$.`,
        '검산: $\\left(\\tfrac12 e^{x^2}\\right)\' = \\tfrac12 e^{x^2}\\cdot 2x = x e^{x^2}$. 그림의 리만 합과도 일치합니다.',
      ] },

    { tag: '풀이 예제', title: '끝이 뒤집히는 치환',
      html: '<p>문제: $\\displaystyle\\int_0^{\\pi/2} \\cos^2 x\\,\\sin x\\,dx$ 를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.1, 1.8], y: [-0.1, 0.5], width: 380, height: 220,
        draw: g => { const h = x => Math.cos(x) ** 2 * Math.sin(x); g.fillUnder(h, 0, Math.PI / 2); g.fn(h, COL.f, 2.5, null, 0, Math.PI / 2); return `${c(COL.tan, '넓이')} $\\approx ${fmt(riemann(h, 0, Math.PI / 2, 1000, 0.5), 4)}$ (리만 합)`; } }),
      steps: [
        '안쪽 함수는 $\\cos x$ 이고, 그 도함수 $-\\sin x$ 가 (부호만 빼고) 곱해져 있습니다. $u = \\cos x$, $du = -\\sin x\\,dx$, 즉 $\\sin x\\,dx = -du$.',
        '끝 바꾸기: $x = 0 \\Rightarrow u = 1$, $x = \\frac\\pi2 \\Rightarrow u = 0$. 순서가 뒤집혔습니다.',
        '$\\displaystyle\\int_1^0 u^2\\,(-du) = \\int_0^1 u^2\\,du = \\Big[\\frac{u^3}{3}\\Big]_0^1 = \\frac13$. 마이너스와 뒤집힌 끝이 서로 상쇄되었습니다.',
        '점검: 피적분함수가 $[0, \\frac\\pi2]$ 에서 양수이므로 답도 양수여야 합니다. $\\frac13 \\approx 0.3333$ 은 그림의 리만 합과 같습니다.',
      ] },

    { tag: '풀이 예제', title: '남은 x를 u로 바꾸기',
      html: '<p>문제: $\\displaystyle\\int x\\sqrt{x + 1}\\,dx$ 를 구하라. 안쪽 함수 $x + 1$ 의 도함수는 1이라 $du = dx$ 인데, 앞에 $x$ 가 남습니다.</p>',
      steps: [
        '$u = x + 1$ 로 두면 $du = dx$. 남은 $x$ 는 버리지 말고 $u$ 로 표현합니다: $x = u - 1$. 상수 배가 아니라 <b>$u$ 의 식</b>으로 바꿀 수 있으면 치환은 성공입니다.',
        '$\\int (u - 1)\\sqrt{u}\\,du = \\int \\left(u^{3/2} - u^{1/2}\\right)du = \\frac25 u^{5/2} - \\frac23 u^{3/2} + C$.',
        '되돌리기: $\\frac25 (x+1)^{5/2} - \\frac23 (x+1)^{3/2} + C$.',
        '검산: 미분하면 $(x+1)^{3/2} - (x+1)^{1/2} = (x+1)^{1/2}\\big((x + 1) - 1\\big) = x\\sqrt{x+1}$. 맞습니다.',
      ] },

    { tag: 'AI 연결', title: '변수 변환과 재매개화',
      html: `<p>VAE의 ${term('재매개화 기법', 'reparameterization trick')} $z = \\mu + \\sigma\\varepsilon$ 은 치환입니다. 기댓값 $\\mathbb E_{z\\sim\\mathcal N(\\mu,\\sigma^2)}[f(z)]$ 를 고정된 분포 $\\varepsilon \\sim \\mathcal N(0, 1)$ 위의 적분으로 바꾸면, $\\mu, \\sigma$ 가 적분의 끝이나 분포가 아닌 피적분함수 안으로 들어가 기울기를 계산할 수 있게 됩니다.</p>
        <p>정규화 흐름은 $u = g(x)$ 로 확률밀도를 옮길 때 띠의 폭이 $g'(x)$ 배 되는 것을 보정해 $p_X(x) = p_U(g(x))\\,|g'(x)|$ 로 씁니다. 두 세계 그림에서 본 "폭이 늘어나는 만큼 높이를 맞춘다"가 그대로 이 ${term('변수 변환', 'change of variables')} 공식입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '치환 공식의 증명',
      html: `<p>$f$ 가 연속, $g'$ 이 $[a, b]$ 에서 연속이라 하자. $F$ 를 $f$ 의 역도함수라 하면 연쇄법칙으로</p>
        $$\\frac{d}{dx}F(g(x)) = F'(g(x))\\,g'(x) = f(g(x))\\,g'(x)$$
        <p>즉 $F\\circ g$ 는 좌변 피적분함수의 역도함수입니다. 기본정리 2부를 쓰면</p>
        $$\\int_a^b f(g(x))\\,g'(x)\\,dx = F(g(b)) - F(g(a)) = \\int_{g(a)}^{g(b)} f(u)\\,du. \\quad ∎$$
        <p>$g$ 가 단조일 필요는 없습니다. $g$ 가 되돌아가면 $u$ 축의 같은 구간을 갔다가 돌아오며 넓이가 상쇄되기 때문입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
