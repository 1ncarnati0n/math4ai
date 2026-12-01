// C1-U6 적분 · 레슨 3: 미적분의 기본정리 (누적 함수 A(x)의 기울기 = f(x))
// 카드형(2026-12-01): 왜 필요한가(리만 합 계산은 너무 길다) → 숫자로 먼저(A(x) 표) → 직접 해 보기 → 유도(얇은 띠 → A' = f → 2부) → 흔한 오해.
// 범위: 1부와 2부, 위끝이 함수일 때의 연쇄법칙까지. 역도함수 공식표와 F + C 가족은 c1u6-04가 다룬다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`;
const num = s => { const t = String(s).trim(); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const near = (v, tol = 1e-6) => s => Math.abs(num(s) - v) <= tol;
const P = v => (v < 0 ? `(${v})` : String(v));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fracStr = (n, d) => { const k = gcd(n, d) * Math.sign(d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const fracTex = (n, d) => { const k = gcd(n, d) * Math.sign(d), N = n / k, D = d / k; return D === 1 ? String(N) : `${N < 0 ? '-' : ''}\\frac{${Math.abs(N)}}{${D}}`; };
/** [[분자, 분모, '단항식'], ...] → 다항식 TeX (0 항 생략, 부호 정리) */
const polyTex = terms => terms.filter(([n]) => n !== 0).map(([n, d, s], i) => {
  const k = gcd(n, d), N = Math.abs(n / k), D = d / k, cc = D === 1 ? (N === 1 && s ? '' : String(N)) : `\\frac{${N}}{${D}}`;
  return `${n < 0 ? (i ? '- ' : '-') : i ? '+ ' : ''}${cc}${s}`;
}).join(' ') || '0';
const sgnTerm = (cc, s) => (cc === 0 ? '' : `${cc < 0 ? '-' : '+'} ${Math.abs(cc) === 1 && s ? '' : Math.abs(cc)}${s}`);
const dec = (x, d = 6) => String(+x.toFixed(d));

// 탐험: f(t) = 2cos t + 0.5,  A(x) = ∫_0^x f = 2 sin x + 0.5x
const f = t => 2 * Math.cos(t) + 0.5;
const A = x => 2 * Math.sin(x) + 0.5 * x;

function ftcDraw(g, s) {
  const x = s.points.x.x;
  g.fillUnder(f, Math.min(0, x), Math.max(0, x));
  g.fn(f, COL.f, 2.5);
  g.fn(A, COL.ddf, 2.5, null, -0.5, 6.5);
  g.tangent(A, x, COL.tan, 2);
  g.segment(x, 0, x, f(x), COL.f, 2, [4, 3]);
  g.dot(x, f(x), COL.f, 5);
  g.text(5.3, f(5.3) + 0.4, 'f', COL.f); g.text(5.6, A(5.6) + 0.4, 'A', COL.ddf);
  return `$x = ${fmt(x, 2)}$ &nbsp;·&nbsp; ${c(COL.ddf, `$A(x) = \\int_0^x f(t)\\,dt = ${fmt(A(x), 3)}$`)}<br>
    ${c(COL.tan, `$A$ 의 접선 기울기 $= ${fmt(g.dfdx(A, x), 3)}$`)} &nbsp;·&nbsp; ${c(COL.f, `$f(x) = ${fmt(f(x), 3)}$`)}<br>
    <span class="muted">A 곡선의 기울기가 f 곡선의 높이와 늘 같습니다.</span>`;
}

// 숫자로 먼저: f(t) = t, A(x) = x²/2
const XS = [0, 1, 2, 3, 4];
const accTable = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$A(x)$ (삼각형 넓이)</th>${XS.map(x => `<td>${dec(x * x / 2)}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{A(x + 0.1) - A(x)}{0.1}$</th>${XS.map(x => `<td>${dec(((x + 0.1) ** 2 / 2 - x * x / 2) / 0.1)}</td>`).join('')}</tr>
  <tr><th>$f(x) = x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr></table>`;

function triDraw(g, s) {
  const x = s.x;
  g.fillBetween(t => t, () => 0, 0, x, COL.area);
  g.fn(t => t, COL.f, 2.5, null, 0, 4.3);
  g.fn(t => t * t / 2, COL.ddf, 2.5, null, 0, 4.3);
  g.dot(x, x * x / 2, COL.ddf, 5);
  return `${c(COL.tan, `색칠한 삼각형 넓이 $A(${fmt(x, 2)}) = \\tfrac12 \\cdot ${fmt(x, 2)} \\cdot ${fmt(x, 2)} = ${fmt(x * x / 2, 3)}$`)}<br>${c(COL.ddf, '곡선 $y = A(x) = \\tfrac12x^2$')}`;
}

// 유도: 얇은 띠
const g1 = t => 0.25 * t * t + 1, G1 = t => t ** 3 / 12 + t;
function stripDraw(g, s) {
  const x = s.x, h = s.h;
  g.fillBetween(g1, () => 0, 0, x, COL.area);
  g.fillBetween(g1, () => 0, x, x + h, PAL.violetSoft);
  g.rect(x, 0, h, g1(x), PAL.orangeSoft, COL.df);
  g.fn(g1, COL.f, 2.5);
  const dA = G1(x + h) - G1(x);
  return `${c(COL.sec, `띠 넓이 $A(x + h) - A(x) = ${fmt(dA, 4)}$`)}<br>
    ${c(COL.df, `직사각형 $f(x)\\cdot h = ${fmt(g1(x) * h, 4)}$`)}<br>
    $\\dfrac{A(x+h) - A(x)}{h} = ${fmt(dA / h, 4)}$, &nbsp;$f(x) = ${fmt(g1(x), 4)}$`;
}

// 변화량: 물이 들어오는 속도 r(t) = 2t + 1
const rate = t => 2 * t + 1;

// ---------- 연습 문제 ----------
const WHY = [
  ['$A(x) = \\int_a^x f(t)\\,dt$ 일 때 $A\'(x) = f(x)$ 인 이유를 가장 잘 설명한 것은?',
    '$x$ 를 $h$ 만큼 늘리면 넓이가 폭 $h$, 높이 약 $f(x)$ 인 얇은 띠만큼 늘어나므로, 늘어난 넓이 ÷ $h$ 가 $f(x)$ 로 가기 때문',
    ['넓이와 높이는 단위가 같기 때문', '$A$ 와 $f$ 는 같은 그래프이기 때문', '적분과 미분은 정의상 서로의 역연산으로 약속했기 때문'],
    '$A(x + h) - A(x)$ 는 $[x, x + h]$ 위의 얇은 띠입니다. 띠는 높이 $f(x)$ 의 직사각형과 거의 같고, 그 차이는 $h$ 보다 훨씬 빨리 작아집니다. 그래서 차분몫이 $f(x)$ 로 모입니다. 약속이 아니라 증명할 수 있는 정리입니다.'],
  ['$\\int_a^b f(x)\\,dx = F(b) - F(a)$ 를 계산할 때 적분상수 $C$ 를 붙이지 않아도 되는 이유는?',
    '$F + C$ 를 써도 $\\big(F(b) + C\\big) - \\big(F(a) + C\\big)$ 에서 $C$ 가 지워지기 때문',
    ['$C$ 는 항상 0이기 때문', '정적분에서는 $C$ 가 위끝에만 붙기 때문', '$C$ 를 붙이면 답이 틀리기 때문'],
    '어떤 역도함수를 골라도 차이 $F(b) - F(a)$ 는 같습니다. 그래서 가장 간단한 것($C = 0$)을 씁니다.'],
  ['$\\dfrac{d}{dx}\\displaystyle\\int_{3}^{x} f(t)\\,dt$ 의 값이 아래끝 3과 상관없는 이유는?',
    '아래끝을 바꾸면 $A(x)$ 에 상수 넓이가 더해지거나 빠질 뿐이고, 상수는 미분하면 0이기 때문',
    ['아래끝은 항상 0으로 바꿔 계산하기 때문', '$t$ 는 $x$ 와 다른 변수이기 때문', '위끝과 아래끝은 대칭이기 때문'],
    '$\\int_3^x f = \\int_0^x f - \\int_0^3 f$ 이고 $\\int_0^3 f$ 는 수 하나입니다. 상수만큼 위아래로 옮긴 곡선은 기울기가 같습니다.'],
  ['$f$ 가 양수에서 음수로 바뀌는 점에서 $A(x) = \\int_0^x f(t)\\,dt$ 가 극대가 되는 이유는?',
    '$A\' = f$ 가 그 점에서 $+$ 에서 $-$ 로 바뀌므로 $A$ 가 증가하다가 감소하기 시작하기 때문',
    ['그 점에서 $A(x) = 0$ 이기 때문', '그 점에서 $f$ 가 최대이기 때문', '넓이는 항상 양수이기 때문'],
    '$f > 0$ 인 동안은 넓이가 계속 쌓이고, $f < 0$ 이 되면 음수 넓이가 더해져 $A$ 가 줄어듭니다. 도함수의 부호가 바뀌는 곳이 극값이라는 함수 분석 단원의 결과 그대로입니다.'],
];

const generators = [
  rng => { // FTC 2부: 다항식 정적분
    const p = nonzero(rng, -3, 3), q = randInt(rng, -4, 4), a = randInt(rng, -1, 1), b = a + randInt(rng, 1, 3);
    const N = 2 * p * (b ** 3 - a ** 3) + 3 * q * (b * b - a * a); // 정답 = N/6
    const I = N / 6;
    const poly = polyTex([[p, 1, 'x^2'], [q, 1, 'x']]), Ftex = polyTex([[p, 3, 'x^3'], [q, 2, 'x^2']]);
    return {
      kind: 'numeric', answer: I, expected: fracStr(N, 6), check: near(I),
      prompt: `$\\displaystyle\\int_{${a}}^{${b}} \\left(${poly}\\right)dx$ 는? <span class="muted">(분수 가능, 예: <code>7/3</code>)</span>`,
      hints: [`역도함수 $F(x) = ${Ftex}$ 를 찾으세요.`, `$F(${b}) - F(${a})$ 를 계산합니다.`],
      solution: `$F(x) = ${Ftex}$ 이므로 $F(${b}) - F(${a}) = ${fracTex(N, 6)}$`,
    };
  },
  rng => { // FTC 1부: d/dx ∫_c^x g(t) dt = g(x)
    const cc = randInt(rng, -2, 2), k = nonzero(rng, -4, 4), m = randInt(rng, -3, 3), x0 = nonzero(rng, -3, 3);
    const ans = x0 * x0 + k * x0 + m;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$G(x) = \\displaystyle\\int_{${cc}}^{x} \\left(t^2 ${sgnTerm(k, 't')} ${sgnTerm(m, '')}\\right)dt$ 일 때 $G'(${x0})$ 는?`,
      hints: ['미적분의 기본정리 1부: $\\frac{d}{dx}\\int_c^x g(t)\\,dt = g(x)$. 적분을 계산할 필요가 없습니다.', `아래끝 ${cc} 은 답에 영향을 주지 않습니다.`],
      solution: `$G'(x) = x^2 ${sgnTerm(k, 'x')} ${sgnTerm(m, '')}$ 이므로 $G'(${x0}) = ${ans}$`,
    };
  },
  rng => { // 연쇄법칙과 함께: d/dx ∫_0^{x^2} (t + k) dt
    const k = nonzero(rng, -4, 4), x0 = nonzero(rng, -2, 3);
    const ans = (x0 * x0 + k) * 2 * x0;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$H(x) = \\displaystyle\\int_{0}^{x^2} (t ${sgnTerm(k, '')})\\,dt$ 일 때 $H'(${x0})$ 는?`,
      hints: ['위끝이 $x$ 가 아니라 $u = x^2$ 입니다. $H(x) = A(u)$, $A(u) = \\int_0^u (t + \\cdots)dt$ 로 보고 연쇄법칙을 쓰세요.', `$H'(x) = (u ${sgnTerm(k, '')})\\cdot \\frac{du}{dx} = (x^2 ${sgnTerm(k, '')})\\cdot 2x$`],
      solution: `$H'(x) = (x^2 ${sgnTerm(k, '')})\\cdot 2x$ 이므로 $H'(${x0}) = (${x0 * x0 + k})\\cdot ${P(2 * x0)} = ${ans}$`,
    };
  },
  rng => { // 그래프로 A(x)의 최댓값 위치
    const r = randInt(rng, 1, 3);
    const opts = shuffle(rng, [r, 0, 2 * r]);
    const ans = String(opts.indexOf(r));
    return {
      kind: 'choice', choices: opts.map(v => `$x = ${v}$`), answer: ans, expected: ans,
      prompt: `그림은 $f(t) = ${r} - t$ 의 그래프입니다. $A(x) = \\displaystyle\\int_0^x f(t)\\,dt$ ($x \\ge 0$) 가 <b>최대</b>가 되는 곳은?`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-0.5, 2 * r + 1], y: [-r - 1, r + 1],
        draw: g => { g.fillUnder(t => r - t, 0, 2 * r); g.fn(t => r - t, COL.f, 2.5); return ''; } }),
      hints: ['$A\'(x) = f(x)$ 입니다. $A$ 는 $f > 0$ 인 동안 증가하고 $f < 0$ 이 되면 감소합니다.', `$x = ${2 * r}$ 에서는 $A$ 가 다시 0이 됩니다(위아래 넓이 상쇄).`],
      solution: `$f$ 가 양수에서 음수로 바뀌는 $x = ${r}$ 에서 $A$ 는 증가를 멈추고 감소하기 시작하므로 최대입니다. 최댓값은 삼각형 넓이 $${fracTex(r * r, 2)}$.`,
    };
  },
  rng => { // 여러 단계: 변화율을 적분해 양 구하기
    const p = randInt(rng, 1, 3), q = randInt(rng, 0, 5), T = randInt(rng, 2, 5), V0 = randInt(rng, 0, 20);
    const gain = p * T * T + q * T, ans = V0 + gain;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `물탱크에 처음 ${V0} L의 물이 있고, $t$ 분 뒤 물이 들어오는 속도는 $r(t) = ${2 * p}t${q ? ` + ${q}` : ''}$ (L/분) 입니다. ${T}분 뒤 탱크의 물은 몇 L일까요?`,
      hints: [
        `1단계: 들어온 양은 속도의 정적분 $\\int_0^{${T}} r(t)\\,dt$ 입니다.`,
        `2단계: 역도함수 $R(t) = ${p === 1 ? '' : p}t^2${q ? ` + ${q}t` : ''}$ (미분해서 확인해 보세요).`,
        `3단계: $R(${T}) - R(0) = ${gain}$ 을 처음 양 ${V0} L에 더하세요.`,
      ],
      solution: `$\\int_0^{${T}} r\\,dt = ${p === 1 ? '' : `${p}\\cdot`}${T}^2${q ? ` + ${q}\\cdot${T}` : ''} = ${gain}$ L가 들어왔으므로 $${V0} + ${gain} = ${ans}$ L.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['넓이 $A(x)$ 를 $x$ 의 함수로 보고, $x$ 를 조금 움직이면 무엇이 바뀌는지 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u6-03',
  title: '미적분의 기본정리',
  skill: 'c1u6.ftc',
  cards: [
    { tag: '생각해 보기', title: '물이 쌓이는 빠르기',
      html: `<p>수도꼭지에서 나오는 물의 <b>속도</b> $f(t)$ (L/분)가 아래 ${c(COL.f, '곡선')}처럼 바뀝니다. 지금까지 받은 물의 양은 ${c(COL.tan, '색칠한 넓이')}이고, 이것을 $A(x)$ 라고 합시다.</p>
        <p>바로 지금 $A$ 가 늘어나는 빠르기는 무엇과 같을까요? 수도꼭지를 잠그면($f = 0$) $A$ 의 그래프는 어떤 모양이 될까요? 답은 거의 당연해 보이지만, 그 "당연함"이 미적분 전체를 하나로 묶는 정리입니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.6], y: [-0.4, 3.4], width: 440, height: 240,
        draw: g => { const fl = t => 2 + Math.sin(1.3 * t); g.fillBetween(fl, () => 0, 0, 2.5, COL.area); g.fn(fl, COL.f, 2.5, null, 0, 4.5); g.vline(2.5, COL.gray, 1.5); g.text(2.5, 0.3, 'x', COL.gray); return ''; } }) },

    { tag: '왜 필요한가', title: '리만 합 계산은 너무 길다',
      html: `<p>지난 레슨에서 $\\int_0^b x^2\\,dx = \\frac{b^3}{3}$ 를 얻으려고 제곱의 합 공식까지 끌어와 네 단계를 밟았습니다. $x^3$ 이면 세제곱의 합 공식이, $\\sin x$ 나 $e^x$ 라면 훨씬 어려운 합이 필요합니다. 적분할 때마다 이렇게 할 수는 없습니다.</p>
        <p>그런데 결과를 보면 수상한 점이 있습니다. $\\frac{x^3}{3}$ 을 미분하면 $x^2$, 바로 적분하던 함수가 나옵니다. $\\int_0^b x\\,dx = \\frac{b^2}{2}$ 도 그렇습니다. $\\frac{x^2}{2}$ 를 미분하면 $x$ 입니다. 이번 레슨은 이것이 우연이 아님을 보이고, 이를 이용해 적분을 <b>미분을 거꾸로 하는 일</b>로 바꿉니다.</p>` },

    { tag: '숫자로 먼저', title: '넓이를 함수로 보기',
      html: `<p>핵심 발상은 위끝을 움직이는 것입니다. 위끝을 $x$ 로 두면 넓이는 $x$ 에 따라 바뀌는 <b>함수</b>가 됩니다. 이것을 ${term('누적 함수', 'accumulation function')}라고 부릅니다.</p>
        <p>$$A(x) = \\int_0^x f(t)\\,dt$$</p>
        <p>적분 변수를 $t$ 로 바꾼 것은 위끝의 $x$ 와 헷갈리지 않게 하려는 것입니다(지난 레슨: 적분 변수는 이름일 뿐).</p>` },

    { tag: '숫자로 먼저', title: '가장 쉬운 예: f(t) = t',
      html: `<p>가장 쉬운 $f(t) = t$ 로 해 봅시다. 넓이가 삼각형이라 $A(x) = \\frac12x^2$ 입니다.</p>
        <p>슬라이더로 $x$ 를 움직여 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.5], y: [-0.4, 8.5], width: 420, height: 280, state: { x: 2 },
        controls: '<label class="row">x <input type="range" min="0" max="4" step="0.05" data-s="x"> <span data-out="x"></span></label>', draw: triDraw }) },

    { tag: '숫자로 먼저', title: 'A가 늘어나는 빠르기',
      html: `<p>$A(x)$ 의 값과, $x$ 를 0.1만큼 늘렸을 때 넓이가 늘어나는 빠르기(평균변화율)를 계산했습니다.</p>
        ${accTable}
        <p>셋째 줄과 넷째 줄을 비교해 보세요. $A$ 의 변화율은 언제나 $f(x)$ 보다 딱 0.05 큽니다. 간격 0.1을 0으로 보내면 이 0.05도 사라지므로, <b>$A$ 의 순간변화율은 $f(x)$ 와 같습니다</b>. 실제로 $A(x) = \\frac12 x^2$ 을 미분하면 $x = f(x)$ 입니다.</p>`,
      check: { kind: 'numeric', answer: 3, expected: '3',
        prompt: '$f(t) = t$ 일 때 $x = 3$ 에서 넓이 $A(x)$ 가 늘어나는 순간 빠르기 $A\'(3)$ 은?',
        hint: '표에서 간격 0.1일 때 3.05였습니다. 간격을 0으로 보내면?',
        why: '$A\'(3) = f(3) = 3$. 그림으로는 $x = 3$ 에서 넓이에 새로 붙는 얇은 띠의 높이가 3이라는 뜻입니다.' } },

    { tag: '직접 해 보기', title: '누적 함수와 그 기울기',
      html: `<p>이번에는 오르내리는 함수 $f(t) = 2\\cos t + 0.5$ 입니다. 점 $x$ 를 좌우로 끌어 보세요. ${c(COL.tan, '색칠한 넓이')} $A(x)$ 가 ${c(COL.ddf, 'A 곡선')}으로 기록되고, ${c(COL.tan, '파란 직선')}은 그 접선입니다.</p>
        <p>읽기 창에서 <b>접선의 기울기</b>와 <b>$f(x)$</b> 를 비교해 보세요. ${c(COL.f, 'f 곡선')}이 $x$축 아래로 내려간 곳에서 A 곡선은 어떻게 되나요?</p>`,
      mount: el => createGraph(el, { x: [-0.5, 6.5], y: [-3, 5],
        points: [{ id: 'x', x: 1, on: () => 0, color: COL.sec, draggable: true, min: 0, max: 6.3, label: 'x' }],
        draw: ftcDraw }) },

    { tag: '직접 해 보기', title: 'f의 부호가 A의 증감을 정한다',
      html: `<p>앞 그림에서 본 것을 정리합니다. $f > 0$ 인 동안은 양수 넓이가 계속 쌓이므로 $A$ 가 <b>증가</b>합니다. $f < 0$ 인 동안은 음수 넓이가 더해지므로 $A$ 가 <b>감소</b>합니다. $f = 0$ 인 순간에는 넓이가 늘지도 줄지도 않아 $A$ 의 접선이 수평입니다.</p>
        <p>이것은 함수 분석 단원에서 배운 "도함수의 부호가 증감을 정한다"와 똑같은 말입니다. $A$ 의 도함수 자리에 $f$ 가 있을 뿐입니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$f$ 가 최대인 곳', '$f$ 가 음수에서 양수로 바뀌는 곳', '$f$ 가 양수에서 음수로 바뀌는 곳', '$A(x) = 0$ 인 곳'],
        prompt: '$A(x) = \\int_0^x f(t)\\,dt$ 가 <b>극대</b>가 되는 곳은?',
        hint: '$A$ 가 증가하다가 감소하기 시작하는 곳입니다. 그때 $f$ 의 부호는 어떻게 바뀌나요?',
        why: '$A\' = f$ 가 $+$ 에서 $-$ 로 바뀌면 $A$ 는 올라가다 내려가므로 극대입니다. 앞 그림에서는 $\\cos x = -\\frac14$ 인 $x \\approx 1.82$ 에서 A 곡선이 꼭대기에 닿습니다.' } },

    { tag: '유도', title: '얇은 띠 하나',
      html: `<p>왜 $A'(x) = f(x)$ 일까요? 미분의 정의대로, $x$ 를 조금($h$) 늘렸을 때 $A$ 가 얼마나 늘어나는지 봅니다. 아래 그림에서 ${c(COL.tan, '원래 넓이')} 오른쪽에 ${c(COL.sec, '얇은 띠')}가 붙습니다. $h$ 를 줄여 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.3], y: [-0.3, 5.3], width: 420, height: 280, state: { x: 2, h: 0.8 },
        controls: `<label class="row">x <input type="range" min="0.5" max="3" step="0.05" data-s="x"> <span data-out="x"></span></label>
          <label class="row">h <input type="range" min="0.01" max="1" step="0.01" data-s="h"> <span data-out="h"></span></label>`,
        draw: stripDraw }),
      steps: [
        `<b>1단계.</b> 늘어난 넓이 $A(x + h) - A(x)$ 는 $[x, x + h]$ 위의 ${c(COL.sec, '띠')}입니다(구간 잇기 성질).`,
        `<b>2단계.</b> 띠는 높이 $f(x)$, 폭 $h$ 인 ${c(COL.df, '직사각형')}과 거의 같습니다. 차이는 위쪽의 작은 조각뿐입니다. 그래서 $$A(x + h) - A(x) \\approx f(x)\\cdot h.$$`,
        '<b>3단계.</b> 양변을 $h$ 로 나누면 $\\dfrac{A(x+h) - A(x)}{h} \\approx f(x)$. 왼쪽은 바로 $A$ 의 차분몫입니다.',
        '<b>4단계.</b> $h$ 를 줄이면 위쪽 조각은 폭도 높이도 함께 줄어 $h$ 보다 훨씬 빨리 사라집니다. 읽기 창에서 차분몫이 $f(x)$ 에 다가가는 것을 확인하세요.',
      ] },

    { tag: '유도', title: '근사를 등식으로: 샌드위치',
      html: `<p>"거의 같다"를 정확한 등식으로 바꿉니다. $f$ 가 연속이라고 합시다.</p>`,
      steps: [
        '<b>1단계.</b> $[x, x + h]$ 에서 $f$ 의 최솟값을 $m_h$, 최댓값을 $M_h$ 라 하면, 띠는 높이 $m_h$ 인 직사각형보다 크고 높이 $M_h$ 인 직사각형보다 작습니다(크기 비교 성질). $$m_h\\,h \\le A(x + h) - A(x) \\le M_h\\,h$$',
        '<b>2단계.</b> $h$ 로 나누면 $$m_h \\le \\frac{A(x+h) - A(x)}{h} \\le M_h.$$',
        '<b>3단계.</b> $h \\to 0$ 이면 구간 $[x, x + h]$ 가 점 $x$ 로 줄어듭니다. $f$ 가 연속이므로 $m_h$ 와 $M_h$ 모두 $f(x)$ 로 갑니다.',
        `<b>4단계.</b> 가운데 식은 양쪽에 끼어 있으므로 같은 값으로 갑니다(샌드위치 정리). 이것이 ${term('미적분의 기본정리', 'fundamental theorem of calculus')} <b>1부</b>입니다. <p class="big-idea">$$f \\text{ 가 연속이면 } \\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$$</p>`,
      ] },

    { tag: '일반화', title: '1부 읽기: 쌓는 속도는 지금의 높이',
      html: `<p>1부를 말로 하면 "넓이를 쌓아 가는 속도는 지금 위치의 높이"입니다. 적분(쌓기)한 결과를 미분(쌓는 속도)하면 원래 함수로 돌아옵니다. 미분과 적분이 서로 거꾸로 가는 연산이라는 뜻입니다.</p>
        <p>아래끝 $a$ 는 결과에 영향을 주지 않습니다. 아래끝을 바꾸면 $A(x)$ 에 상수 넓이가 더해지거나 빠질 뿐이고, 상수는 미분하면 0이기 때문입니다. 그래서 적분을 실제로 계산하지 않아도 도함수는 바로 쓸 수 있습니다.</p>`,
      check: { kind: 'numeric', answer: 5, expected: '5',
        prompt: '$G(x) = \\displaystyle\\int_1^x (t^2 + 1)\\,dt$ 일 때 $G\'(2)$ 는?',
        hint: '1부: $G\'(x)$ 는 피적분함수에 $t = x$ 를 넣은 것입니다.',
        why: '$G\'(x) = x^2 + 1$ 이므로 $G\'(2) = 5$. 적분을 계산할 필요가 없었습니다.' } },

    { tag: '일반화', title: '위끝이 x의 함수라면',
      html: `<p>위끝이 $x$ 가 아니라 $x^2$ 처럼 $x$ 의 함수 $g(x)$ 이면 연쇄법칙이 하나 더 붙습니다. 아래 그림은 $f(t) = t + 1$ 아래 $[0, x^2]$ 의 넓이입니다. $x$ 를 움직이면 위끝 $x^2$ 이 $x$ 보다 점점 빠르게 달아납니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 5], y: [-0.4, 6.4], width: 420, height: 260, state: { x: 1.2 },
        controls: '<label class="row">x <input type="range" min="0" max="2.1" step="0.05" data-s="x"> <span data-out="x"></span></label>',
        draw: (g, s) => {
          const u = s.x * s.x, fl = t => t + 1;
          g.fillBetween(fl, () => 0, 0, u, COL.area); g.fn(fl, COL.f, 2.5, null, 0, 4.8);
          g.vline(u, COL.sec, 1.5); g.text(u, 0.3, 'u = x²', COL.sec);
          return `위끝 ${c(COL.sec, `$u = x^2 = ${fmt(u, 3)}$`)}, 움직이는 빠르기 $\\frac{du}{dx} = 2x = ${fmt(2 * s.x, 2)}$<br>
            그 자리의 높이 $f(u) = ${fmt(u + 1, 3)}$ &nbsp;→&nbsp; $H'(x) = ${fmt((u + 1) * 2 * s.x, 3)}$`;
        } }),
      steps: [
        '$A(u) = \\int_a^u f(t)\\,dt$ 라 두면 구하려는 함수는 $H(x) = A\\big(g(x)\\big)$, 즉 합성함수입니다.',
        '연쇄법칙: $H\'(x) = A\'\\big(g(x)\\big)\\cdot g\'(x)$.',
        '1부에 의해 $A\'(u) = f(u)$ 이므로 $$\\frac{d}{dx}\\int_a^{g(x)} f(t)\\,dt = f\\big(g(x)\\big)\\,g\'(x).$$',
        '그림으로: 위끝이 $g\'(x)$ 의 빠르기로 움직이므로, 높이 $f(g(x))$ 의 띠가 $g\'(x)$ 배 빠르게 붙습니다.',
      ] },

    { tag: '유도', title: '2부: 적분을 계산하는 지름길',
      html: `<p>이제 1부로 정적분을 <b>계산</b>하는 방법을 얻습니다. 미분해서 $f$ 가 되는 함수를 $f$ 의 ${term('역도함수', 'antiderivative')}라고 부릅니다. 1부는 누적 함수 $A$ 가 역도함수 중 하나라는 말입니다.</p>`,
      steps: [
        '<b>1단계.</b> $A(x) = \\int_a^x f(t)\\,dt$ 는 $A\' = f$ 이고, $A(a) = \\int_a^a f = 0$, $A(b) = \\int_a^b f$ 입니다.',
        '<b>2단계.</b> 다른 역도함수 $F$ 를 하나 찾았다고 합시다. $F\' = f = A\'$ 이므로 $(F - A)\' = 0$. 도함수가 어디서나 0인 함수는 상수이므로(다음 레슨에서 자세히) $F(x) = A(x) + C$.',
        '<b>3단계.</b> $F(b) - F(a) = \\big(A(b) + C\\big) - \\big(A(a) + C\\big) = A(b) - 0 = \\int_a^b f$. $C$ 는 지워집니다.',
        `<b>결론(기본정리 2부).</b> <p class="big-idea">$$\\int_a^b f(x)\\,dx = F(b) - F(a) = \\Big[F(x)\\Big]_a^b \\quad (F' = f)$$</p> 대괄호 $\\big[F(x)\\big]_a^b$ 는 "위끝 값에서 아래끝 값을 뺀다"는 줄임 표기입니다.`,
      ] },

    { tag: '숫자로 먼저', title: '긴 계산이 한 줄로',
      html: `<p>지난 레슨의 $\\int_0^1 x^2\\,dx$ 를 다시 해 봅시다. $\\left(\\frac{x^3}{3}\\right)' = x^2$ 이므로 $F(x) = \\frac{x^3}{3}$ 이 역도함수입니다.</p>
        <p>$$\\int_0^1 x^2\\,dx = \\Big[\\tfrac{x^3}{3}\\Big]_0^1 = \\tfrac13 - 0 = \\tfrac13$$</p>
        <p>제곱의 합 공식도, 극한도 필요 없었습니다. 리만 합의 극한이라는 어려운 문제가 "미분해서 $f$ 가 되는 함수 찾기"라는 문제로 바뀐 것입니다. 역도함수를 체계적으로 찾는 공식들은 다음 레슨에서 정리합니다.</p>`,
      check: { kind: 'numeric', answer: 3.75, expected: '3.75',
        prompt: '$\\left(\\frac{x^4}{4}\\right)\' = x^3$ 을 이용해 $\\displaystyle\\int_1^2 x^3\\,dx$ 를 구하세요.',
        hint: '$F(2) - F(1) = \\frac{16}{4} - \\frac14$ 입니다.',
        why: '$\\frac{16}{4} - \\frac{1}{4} = \\frac{15}{4} = 3.75$. 리만 합으로 했다면 세제곱의 합 공식이 필요했을 계산입니다.' } },

    { tag: '일반화', title: '변화율을 적분하면 변화량',
      html: `<p>2부를 거꾸로 읽으면 실용적인 문장이 됩니다. $F'$ 가 $F$ 의 변화율이므로</p>
        <p>$$\\int_a^b F'(t)\\,dt = F(b) - F(a)$$</p>
        <p>"변화율을 적분하면 전체 변화량"입니다. 속도를 적분하면 위치의 변화, 물이 들어오는 속도를 적분하면 늘어난 물의 양입니다.</p>` },

    { tag: '일반화', title: '예: 3분 동안 들어온 물',
      html: `<p>물이 $r(t) = 2t + 1$ L/분으로 들어오면 처음 3분 동안 $\\big[t^2 + t\\big]_0^3 = 12$ L가 들어옵니다.</p>
        <p>그림의 사다리꼴 넓이 $\\frac{(1 + 7)}{2}\\times 3 = 12$ 와 같습니다.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 3.6], y: [-0.5, 8], width: 400, height: 260,
        draw: g => { g.fillBetween(rate, () => 0, 0, 3, COL.area); g.fn(rate, COL.f, 2.5, null, 0, 3.4); return `$\\int_0^3 (2t + 1)\\,dt = 12$`; } }) },

    { tag: '흔한 오해', title: '기본정리를 쓸 때의 오해',
      html: `<div class="note warn"><b>오해 1. "$F(b) - F(a)$ 는 넓이다"</b>
          부호 있는 넓이입니다. $\\int_0^{2\\pi} \\sin x\\,dx = \\big[-\\cos x\\big]_0^{2\\pi} = -1 - (-1) = 0$ 이지만 색칠된 넓이의 총량은 4입니다.</div>
        <div class="note warn"><b>오해 2. "정적분을 계산할 때도 $+C$ 를 붙여야 한다"</b>
          $C$ 는 $F(b) - F(a)$ 에서 저절로 지워집니다. 정적분의 결과는 수 하나이고, $C$ 가 남지 않습니다.</div>` },

    { tag: '흔한 오해', title: '조건을 잊을 때의 오해',
      html: `<div class="note warn"><b>오해 3. "$\\frac{d}{dx}\\int_a^x f(t)\\,dt$ 를 구하려면 먼저 적분을 계산해야 한다"</b>
          1부는 계산 없이 $f(x)$ 를 줍니다. 또 아래끝 $a$ 는 답에 나타나지 않습니다.</div>
        <div class="note warn"><b>오해 4. "역도함수만 찾으면 언제나 $F(b) - F(a)$ 를 쓸 수 있다"</b>
          $f$ 가 구간에서 연속이어야 합니다. $\\int_{-1}^{1} \\frac{1}{x^2}\\,dx$ 에 $F(x) = -\\frac1x$ 를 넣으면 $-1 - 1 = -2$ 가 나오지만, 피적분함수가 늘 양수인데 결과가 음수일 수는 없습니다. $x = 0$ 에서 $f$ 가 무한히 커지므로 기본정리를 쓸 수 없는 경우입니다.</div>` },

    { tag: '풀이 예제', title: '다항식의 정적분',
      html: '<p>문제: $\\displaystyle\\int_1^2 (3x^2 - 2x)\\,dx$ 를 구하라.</p>',
      mount: el => createGraph(el, { x: [-0.3, 2.5], y: [-0.5, 9], width: 400, height: 260,
        draw: g => { const p = x => 3 * x * x - 2 * x; g.fillUnder(p, 1, 2); g.fn(p, COL.f, 2.5, null, -0.2, 2.4); return `${c(COL.tan, '색칠한 넓이')} $= \\int_1^2 (3x^2 - 2x)\\,dx$`; } }),
      steps: [
        '역도함수 찾기: $(x^3)\' = 3x^2$, $(x^2)\' = 2x$ 이므로 $F(x) = x^3 - x^2$. 미분해 보면 $3x^2 - 2x$ 가 맞습니다.',
        '양 끝 값: $F(2) = 8 - 4 = 4$, $F(1) = 1 - 1 = 0$.',
        '$\\int_1^2 (3x^2 - 2x)\\,dx = F(2) - F(1) = 4$.',
        '점검: $[1, 2]$ 에서 피적분함수는 $1$ 에서 $8$ 까지 증가하므로 넓이는 $1 \\times 1$ 과 $8 \\times 1$ 사이여야 합니다. 4는 그 안에 있습니다.',
      ] },

    { tag: '풀이 예제', title: '위끝이 x²인 누적 함수',
      html: '<p>문제: $H(x) = \\displaystyle\\int_0^{x^2} (t + 1)\\,dt$ 의 도함수를 두 가지 방법으로 구하고 비교하라.</p>',
      steps: [
        '방법 1(1부 + 연쇄법칙): $H\'(x) = f(x^2)\\cdot(x^2)\' = (x^2 + 1)\\cdot 2x = 2x^3 + 2x$.',
        '방법 2(먼저 적분): 역도함수 $\\frac{t^2}{2} + t$ 로 $H(x) = \\frac{(x^2)^2}{2} + x^2 = \\frac{x^4}{2} + x^2$.',
        '이것을 미분하면 $H\'(x) = 2x^3 + 2x$. 두 방법이 같습니다.',
        '예: $x = 2$ 이면 $H\'(2) = 16 + 4 = 20$. 위끝 $x^2$ 이 $x = 2$ 에서 $4$ 의 빠르기로 움직이고, 그 자리의 높이가 $f(4) = 5$ 이므로 $5 \\times 4 = 20$ 입니다.',
      ] },

    { tag: 'AI 연결', title: '누적분포함수와 그 미분',
      html: `<p>확률에서 ${term('누적분포함수', 'CDF')} $F(x) = P(X \\le x) = \\int_{-\\infty}^x p(t)\\,dt$ 는 확률밀도 $p$ 의 누적 함수이고, 기본정리 1부에 의해 $F'(x) = p(x)$ 입니다. 구간 확률은 2부로 $P(a \\le X \\le b) = F(b) - F(a)$ 가 됩니다.</p>
        <p>정규화 흐름(normalizing flow)이나 확산 모델에서는 "밀도를 적분해 확률을 얻고, 확률을 미분해 밀도를 얻는" 왕복이 계속 쓰입니다. 신경망 ODE처럼 적분으로 정의된 층을 학습할 때도, 적분 결과를 미분하는 이 정리가 기울기 계산의 바탕입니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '1부와 2부의 증명',
      html: `<p>$h > 0$ 일 때 $A(x + h) - A(x) = \\int_x^{x+h} f(t)\\,dt$ 는 폭 $h$ 의 얇은 띠의 넓이입니다. $f$ 가 $[x, x+h]$ 에서 갖는 최솟값을 $m_h$, 최댓값을 $M_h$ 라 하면</p>
        $$m_h\\,h \\le A(x+h) - A(x) \\le M_h\\,h \\quad\\Longrightarrow\\quad m_h \\le \\frac{A(x+h) - A(x)}{h} \\le M_h$$
        <p>$f$ 가 연속이므로 $h \\to 0$ 이면 $m_h, M_h \\to f(x)$. 샌드위치 정리로 $A'(x) = f(x)$ ($h < 0$ 도 같음). ∎</p>
        <p><b>2부.</b> $F' = f = A'$ 이므로 $(F - A)' = 0$, 평균값 정리로 $F - A$ 는 상수 $C$. 따라서 $F(b) - F(a) = A(b) - A(a) = \\int_a^b f - 0$. ∎</p>
        <p>2부는 $f$ 가 연속이 아니어도 $F' = f$ 가 $[a, b]$ 전체에서 성립하고 $f$ 가 적분 가능하면 성립합니다(평균값 정리를 각 칸에 써서 리만 합을 $F(b) - F(a)$ 로 바꾸는 증명). 오해 4의 $\\frac{1}{x^2}$ 은 $x = 0$ 에서 정의되지 않고 유계도 아니어서 이 조건을 어깁니다.</p>` },
  ],
  practice: { count: 7, generators },
};
