// C1-U6 적분 · 레슨 5: 치환적분 (변수를 바꾸면 넓이는 그대로, 폭이 g'(x)배)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };

// 탐험: ∫_0^a 2x cos(x²) dx  ↔  ∫_0^{a²} cos u du
const fx = x => 2 * x * Math.cos(x * x);
const fu = Math.cos;

function subMount(el) {
  const L = document.createElement('div'), R = document.createElement('div');
  el.append(L, R);
  let right = null;
  const left = createGraph(L, { width: 400, height: 300, x: [-0.2, 2.3], y: [-4.2, 4.2], state: { a: 1.2 },
    points: [{ id: 'x', x: 0.8, on: x => fx(x), color: COL.sec, draggable: true, min: 0, max: 2.2 }],
    controls: '<label class="row">a <input type="range" min="0" max="2.2" step="0.01" data-s="a"> <span data-out="a"></span></label>',
    draw(g, s) {
      const a = s.a, x = s.points.x.x, dx = 0.06;
      g.fillUnder(fx, 0, a);
      g.fn(fx, COL.f, 2.5);
      g.rect(x, 0, dx, fx(x), 'rgba(122,94,168,0.55)');
      g.vline(a, COL.ink, 1);
      const I = Math.sin(a * a);
      return `<b>x 세계</b>: $\\int_0^{${fmt(a, 2)}} 2x\\cos(x^2)\\,dx = ${fmt(I, 4)}$<br>
        보라 띠: 폭 $dx$, 위치 $x = ${fmt(x, 2)}$`;
    },
    onChange: () => right?.redraw(),
  });
  right = createGraph(R, { width: 400, height: 300, x: [-0.3, 5], y: [-1.6, 1.6],
    draw(g) {
      const a = left.state.a, x = left.state.points.x.x, u = x * x, du = 2 * x * 0.06;
      g.fillUnder(fu, 0, a * a);
      g.fn(fu, COL.ddf, 2.5);
      g.rect(u, 0, du, fu(u), 'rgba(122,94,168,0.55)');
      g.vline(a * a, COL.ink, 1);
      return `<b>u 세계</b> ($u = x^2$): $\\int_0^{${fmt(a * a, 3)}} \\cos u\\,du = ${fmt(Math.sin(a * a), 4)}$<br>
        같은 띠가 $u = ${fmt(u, 3)}$ 로 옮겨 가고 폭이 $du = 2x\\,dx = ${fmt(2 * x, 2)}\\,dx$ 로 늘어납니다.`;
    },
  });
}

const GUESS = [ // u 고르기: 정답 + 서로 다른 오답 3개
  { tex: '\\int 2x(x^2 + 1)^5\\,dx', ok: 'u = x^2 + 1', bad: ['u = 2x', 'u = (x^2 + 1)^5', 'u = x'] },
  { tex: '\\int \\cos x\\, e^{\\sin x}\\,dx', ok: 'u = \\sin x', bad: ['u = \\cos x', 'u = x\\sin x', 'u = e^x'] },
  { tex: '\\int \\frac{3x^2}{x^3 + 4}\\,dx', ok: 'u = x^3 + 4', bad: ['u = 3x^2', 'u = \\frac{1}{x^3 + 4}', 'u = x^2'] },
  { tex: '\\int \\frac{\\ln x}{x}\\,dx', ok: 'u = \\ln x', bad: ['u = \\frac1x', 'u = x\\ln x', 'u = e^x'] },
  { tex: '\\int x\\sqrt{x^2 - 9}\\,dx', ok: 'u = x^2 - 9', bad: ['u = \\sqrt{x}', 'u = x^3', 'u = \\sqrt{x^2 - 9}\\,x'] },
  { tex: '\\int \\sin^4 x\\cos x\\,dx', ok: 'u = \\sin x', bad: ['u = \\cos x', 'u = \\sin^4 x\\cos x', 'u = x^4'] },
];

const generators = [
  rng => { // 정적분 치환: ∫_0^b 2x (x² + c)^m dx
    const b = randInt(rng, 1, 2), c = randInt(rng, 0, 2), m = randInt(rng, 1, 2);
    const N = (b * b + c) ** (m + 1) - c ** (m + 1), D = m + 1;
    return {
      kind: 'numeric', answer: N / D, expected: fracStr(N, D), check: near(N / D),
      prompt: `$\\displaystyle\\int_0^{${b}} 2x\\left(x^2${c ? ` + ${c}` : ''}\\right)^{${m}}dx$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [`$u = x^2${c ? ` + ${c}` : ''}$ 로 두면 $du = 2x\\,dx$ 입니다.`, `끝도 바꿉니다: $x = 0 \\Rightarrow u = ${c}$, $x = ${b} \\Rightarrow u = ${b * b + c}$.`],
      solution: `$\\displaystyle\\int_{${c}}^{${b * b + c}} u^{${m}}\\,du = \\left[\\frac{u^{${m + 1}}}{${m + 1}}\\right]_{${c}}^{${b * b + c}} = \\frac{${(b * b + c) ** (m + 1)} - ${c ** (m + 1)}}{${m + 1}} = ${fracTex(N, D)}$`,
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
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$\\displaystyle\\int_{${a}}^{${b}} g(${p === -1 ? '-' : p}x ${q < 0 ? '-' : '+'} ${Math.abs(q)})\\,dx$ 에서 $u = ${p === -1 ? '-' : p}x ${q < 0 ? '-' : '+'} ${Math.abs(q)}$ 로 치환하면 $\\displaystyle${p < 0 ? '-' : ''}\\frac{1}{${Math.abs(p)}}\\int_{\\alpha}^{\\beta} g(u)\\,du$ 꼴이 됩니다. ${upper ? '위끝 $\\beta$' : '아래끝 $\\alpha$'} 는?`,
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
];

export default {
  id: 'c1u6-05',
  title: '치환적분',
  skill: 'c1u6.substitution',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>$\\int 2x\\cos(x^2)\\,dx$ 는 기본 공식표에 없습니다. 그런데 $(\\sin(x^2))' = \\cos(x^2)\\cdot 2x$ 라는 연쇄법칙을 기억한다면? 미분의 연쇄법칙을 <b>거꾸로</b> 쓰면 어떤 적분 기법이 될까요?</p>` },
    { kind: 'explore', title: '두 세계의 넓이',
      html: `<p>왼쪽은 $x$ 세계의 $2x\\cos(x^2)$, 오른쪽은 $u = x^2$ 로 바꾼 $u$ 세계의 $\\cos u$ 입니다. 슬라이더 $a$ 를 움직이면 두 넓이가 <b>항상 같은지</b> 확인하세요. 왼쪽의 보라 점을 끌면 얇은 띠 하나가 오른쪽의 어디로, 어떤 폭으로 옮겨 가는지 보입니다.</p>`,
      mount: subMount },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('치환적분', 'u-substitution')}은 연쇄법칙을 거꾸로 쓰는 것이다. 안쪽 함수를 $u = g(x)$ 로 두면 $du = g'(x)\\,dx$ 이고, 적분이 $u$ 만의 식이 된다.</p>
        $$\\int f(g(x))\\,g'(x)\\,dx = \\int f(u)\\,du$$
        <p>정적분은 끝도 함께 바꿉니다: $$\\int_a^b f(g(x))\\,g'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du$$</p>
        <p>그림으로는 $x$ 축을 $u = g(x)$ 로 <b>늘이거나 줄이는</b> 것입니다. 폭 $dx$ 인 띠가 폭 $du = g'(x)\\,dx$ 로 바뀌므로, 높이에 $g'(x)$ 를 곱해 두면 넓이가 보존됩니다. 확률론에서는 이것을 ${term('변수 변환', 'change of variables')} 공식이라 부릅니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $\\displaystyle\\int_0^1 x\\,e^{x^2}\\,dx$ 를 구하라.',
        '$u = x^2$ 로 두면 $du = 2x\\,dx$, 즉 $x\\,dx = \\tfrac12 du$.',
        '끝 바꾸기: $x = 0 \\Rightarrow u = 0$, $x = 1 \\Rightarrow u = 1$.',
        '$\\displaystyle\\int_0^1 e^{u}\\cdot\\tfrac12\\,du = \\tfrac12\\big[e^u\\big]_0^1 = \\tfrac12(e - 1) \\approx 0.859$.',
        '확인(부정적분): $\\left(\\tfrac12 e^{x^2}\\right)\' = \\tfrac12 e^{x^2}\\cdot 2x = x e^{x^2}$ ✓',
      ] },
    { kind: 'ai', level: 'link', title: 'AI 연결: 변수 변환과 재매개화',
      html: `<ul><li>VAE의 ${term('재매개화 기법', 'reparameterization trick')} $z = \\mu + \\sigma\\varepsilon$ 는 치환입니다. 기댓값 $\\mathbb E_{z\\sim\\mathcal N(\\mu,\\sigma^2)}[f(z)]$ 를 고정된 분포 $\\varepsilon \\sim \\mathcal N(0, 1)$ 위의 적분으로 바꾸면 $\\mu, \\sigma$ 에 대한 기울기를 적분 안으로 가져갈 수 있습니다.</li>
        <li>정규화 흐름은 $u = g(x)$ 로 밀도를 옮길 때 폭이 $g'(x)$ 배 되는 것을 보정해 $p_X(x) = p_U(g(x))\\,|g'(x)|$ 로 씁니다. 탐험에서 본 "띠의 폭이 늘어나는 만큼 높이를 맞춘다"가 그대로 이 공식입니다.</li></ul>` },
    { kind: 'rigor', title: '치환 공식의 증명',
      html: `<p>$f$ 가 연속, $g'$ 이 $[a, b]$ 에서 연속이라 하자. $F$ 를 $f$ 의 역도함수라 하면 연쇄법칙으로</p>
        $$\\frac{d}{dx}F(g(x)) = F'(g(x))\\,g'(x) = f(g(x))\\,g'(x)$$
        <p>즉 $F\\circ g$ 는 좌변 피적분함수의 역도함수입니다. 기본정리 2부를 쓰면</p>
        $$\\int_a^b f(g(x))\\,g'(x)\\,dx = F(g(b)) - F(g(a)) = \\int_{g(a)}^{g(b)} f(u)\\,du. \\quad ∎$$
        <p>$g$ 가 단조일 필요는 없습니다. $g$ 가 되돌아가면 $u$ 축의 같은 구간을 갔다가 돌아오며 넓이가 상쇄되기 때문입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
