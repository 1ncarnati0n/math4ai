// C1-U1 극한과 연속 · 레슨 4: 무한대에서의 극한과 점근선
// 카드형(2026-12-01): 큰 x 숫자 → 멀리서 보기 → 정의 → 최고차항 유도 → 차수 비교 → 성장 서열 → 수직 점근선 → 오해.
// 범위: x → ±∞ 극한, 수평·수직 점근선, 유리함수 차수 비교. 로피탈 정리는 다루지 않는다.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const pm = b => (b < 0 ? `- ${-b}` : `+ ${b}`);
const lin = r => (r === 0 ? 'x' : `x ${pm(-r)}`); // (x − r) 을 "x - 3", "x + 2", "x" 로
const cf = m => (m === 1 ? '' : m === -1 ? '-' : m); // 계수 1, −1은 숫자를 생략
const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p));
const sci = x => { const e = Math.floor(Math.log10(x)); return e < 6 ? fmt(x, 1) : `${(x / 10 ** e).toFixed(2)} \\times 10^{${e}}`; };

// ---------- 숫자로 먼저 ----------
const big = x => (3 * x * x + x) / (x * x + 1);
const BX = [10, 100, 1000, 10000];
const bigTable = `<table class="numtab">
  <tr><th>$x$</th>${BX.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>분자의 $3x^2$</th>${BX.map(x => `<td>$${sci(3 * x * x)}$</td>`).join('')}</tr>
  <tr><th>분자의 $x$</th>${BX.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$\\dfrac{3x^2 + x}{x^2 + 1}$</th>${BX.map(x => `<td>${big(x).toFixed(6)}</td>`).join('')}</tr></table>`;

const GX = [10, 50, 100];
const growTable = `<table class="numtab">
  <tr><th>$x$</th>${GX.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$\\ln x$</th>${GX.map(x => `<td>${Math.log(x).toFixed(2)}</td>`).join('')}</tr>
  <tr><th>$x^3$</th>${GX.map(x => `<td>$${sci(x ** 3)}$</td>`).join('')}</tr>
  <tr><th>$e^x$</th>${GX.map(x => `<td>$${sci(Math.exp(x))}$</td>`).join('')}</tr></table>`;

// 유리함수 (a x^n + ...)/(b x^m + ...) 의 차수 비교를 x 범위를 넓혀 가며 본다
const RAT = {
  same: { tex: '\\frac{3x^2 + x}{x^2 + 1}', f: x => (3 * x * x + x) / (x * x + 1), H: 3, note: '분자·분모 차수가 같음 → 최고차항 계수의 비 3/1 = 3' },
  lower: { tex: '\\frac{5x + 2}{x^2 + 1}', f: x => (5 * x + 2) / (x * x + 1), H: 0, note: '분모 차수가 더 큼 → 0' },
  higher: { tex: '\\frac{x^2}{x + 1}', f: x => (x * x) / (x + 1), H: NaN, note: '분자 차수가 더 큼 → 발산 (대신 비스듬한 점근선 y = x − 1)' },
};

function farDraw(g, s) {
  const F = RAT[s.which];
  g.fn(F.f, COL.f, 2.5);
  if (Number.isFinite(F.H)) g.hline(F.H, COL.df, 2);
  if (s.which === 'higher') { g.line(0, -1, 1, COL.df, 1.5, [6, 4]); g.vline(-1, COL.df, 1.5); }
  const X = 10 ** s.zoom;
  return `$f(x) = ${F.tex}$<br>보이는 범위 x ∈ [${fmt(-X, 0)}, ${fmt(X, 0)}] · f(${fmt(X, 0)}) = <b>${fmt(F.f(X), 4)}</b><br><span class="muted">${F.note}</span>`;
}

// 1/x, 1/x² 은 x가 커지면 0으로 줄어든다
function recipDraw(g) {
  g.fn(x => 1 / x, COL.tan, 2.5, null, 0.3, g.X[1]);
  g.fn(x => 1 / (x * x), COL.sec, 2.5, null, 0.3, g.X[1]);
  return `${c(COL.tan, '$\\frac1x$')}와 ${c(COL.sec, '$\\frac{1}{x^2}$')} 모두 $x$ 가 커질수록 가로축(높이 0)에 붙습니다. $x = 20$ 에서 각각 0.05, 0.0025입니다.`;
}

// 수직 점근선: 1/(x − 2) 는 양쪽에서 부호가 다르다
function vertDraw(g) {
  const f = x => 1 / (x - 2);
  g.fn(f, COL.sec, 2.5, null, g.X[0], 2 - 1e-4);
  g.fn(f, COL.tan, 2.5, null, 2 + 1e-4, g.X[1]);
  g.vline(2, COL.df, 1.5);
  return `${c(COL.sec, '왼쪽')}: $x \\to 2^-$ 이면 $-\\infty$, ${c(COL.tan, '오른쪽')}: $x \\to 2^+$ 이면 $+\\infty$. ${c(COL.df, '세로 점선')} $x = 2$ 가 수직 점근선입니다.`;
}

// 점근선을 가로지르는 그래프
function crossDraw(g) {
  const f = x => (5 * x + 2) / (x * x + 1);
  g.fn(f, COL.f, 2.5);
  g.hline(0, COL.df, 2, [6, 4]);
  g.dot(-0.4, 0, COL.tan, 6); g.text(-0.4, 0, 'x = −0.4', COL.tan);
  return `${c(COL.df, '점근선 $y = 0$')}을 ${c(COL.tan, '$x = -0.4$')}에서 가로지르지만, $x \\to \\pm\\infty$ 에서는 0에 다가갑니다.`;
}

// AI: 시그모이드와 그 기울기
const sig = x => 1 / (1 + Math.exp(-x));
function sigDraw(g, s) {
  g.hline(1, COL.gray, 1.5); g.hline(0, COL.gray, 1.5);
  g.fn(sig, COL.f, 2.5);
  g.fn(x => sig(x) * (1 - sig(x)), COL.df, 2);
  const x = s.points.P.x;
  g.dot(x, sig(x) * (1 - sig(x)), COL.df, 5);
  return `$\\sigma(${fmt(x, 1)}) = ${fmt(sig(x), 4)}$, ${c(COL.df, `기울기 $\\sigma'(${fmt(x, 1)}) = ${fmt(sig(x) * (1 - sig(x)), 4)}$`)}<br><span class="muted">점 P를 오른쪽 끝까지 끌어 보세요. 출력은 1에 붙고 기울기는 0에 가까워집니다.</span>`;
}

// ---------- 연습 문제 ----------
const WHY = [
  ['$\\displaystyle\\lim_{x\\to\\infty}\\frac{3x^2 + x}{x^2 + 1}$ 을 구할 때 분자·분모를 $x^2$ 으로 나누는 이유는?',
    '$\\frac1x$, $\\frac{1}{x^2}$ 처럼 0으로 가는 항을 만들어 최고차항만 남기기 위해',
    ['$x^2$ 으로 나누면 식의 값이 바뀌어 계산이 쉬워지기 때문', '분모를 0으로 만들기 위해', '$x^2$ 이 가장 작은 항이기 때문'],
    '위아래를 같은 수로 나누면 값은 그대로입니다. 나눈 뒤에는 $\\frac{3 + 1/x}{1 + 1/x^2}$ 이 되어 $1/x$, $1/x^2$ 이 0으로 가고, 최고차항 계수의 비 3만 남습니다.'],
  ['$f(x) = \\dfrac{(x - 2)(x + 1)}{(x - 2)(x - 5)}$ 에서 $x = 2$ 가 수직 점근선이 아닌 이유는?',
    '$(x - 2)$ 가 약분되어 $x \\to 2$ 일 때 값이 유한한 수로 다가가므로, 구멍일 뿐이기 때문',
    ['분자에도 $x - 2$ 가 있으면 함수가 정의되기 때문', '2는 5보다 작기 때문', '수직 점근선은 하나만 있을 수 있기 때문'],
    '약분하면 $\\frac{x + 1}{x - 5}$ 이고 $x \\to 2$ 이면 $\\frac{3}{-3} = -1$ 로 유한합니다. 값이 한없이 커지지 않으므로 점근선이 아니라 구멍입니다. $x = 5$ 는 약분되지 않아 점근선입니다.'],
  ['$x \\to \\infty$ 에서 $\\dfrac{x^{10}}{e^x} \\to 0$ 인 이유는?',
    '지수함수 $e^x$ 는 어떤 거듭제곱보다도 결국 훨씬 빨리 커지기 때문',
    ['$x^{10}$ 이 $e^x$ 보다 항상 작기 때문', '분자의 차수가 10이라 분모보다 작기 때문', '$e^x$ 는 $x \\to \\infty$ 에서 0으로 가기 때문'],
    '$x = 10$ 에서는 $x^{10} = 10^{10}$ 이 $e^{10} \\approx 22026$ 보다 훨씬 크지만, $x$ 가 충분히 커지면 순서가 뒤집혀 $e^x$ 가 압도합니다. 극한은 "결국" 어떻게 되는지만 봅니다.'],
  ['$\\displaystyle\\lim_{x\\to\\infty}\\frac{\\infty\\text{로 가는 식}}{\\infty\\text{로 가는 식}}$ 이 항상 1이 아닌 이유는?',
    '두 식이 커지는 빠르기가 다를 수 있고, 극한은 그 빠르기의 비율로 정해지기 때문',
    ['$\\frac{\\infty}{\\infty}$ 는 언제나 $\\infty$ 이기 때문', '무한대끼리는 나눌 수 없어 극한이 항상 없기 때문', '$\\infty$ 는 수라서 $\\infty/\\infty = 1$ 이 맞기 때문'],
    '$\\frac{3x^2}{x^2} \\to 3$, $\\frac{x}{x^2} \\to 0$, $\\frac{x^2}{x} \\to \\infty$ 처럼 결과는 제각각입니다. $\\frac{\\infty}{\\infty}$ 도 $\\frac00$ 처럼 부정형이라 식을 정리해 확인해야 합니다.'],
];

const generators = [
  rng => { // 같은 차수
    const a = nonzero(rng, -6, 6), b = pick(rng, [1, 2, 3, 4]), p = nonzero(rng, -5, 5), q = nonzero(rng, -5, 5);
    const L = a / b;
    return {
      kind: 'numeric', answer: L, tol: 1e-3, expected: String(L),
      check: s => { const t = String(s).trim(); const v = t.includes('/') ? t.split('/').reduce((x, y) => +x / +y) : parseFloat(t); return Math.abs(v - L) < 1e-3; },
      prompt: `$\\displaystyle\\lim_{x\\to\\infty} \\frac{${cf(a)}x^2 ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x}{${cf(b)}x^2 ${pm(q)}}$ 는? <span class="muted">(분수 가능, 예: <code>3/2</code>)</span>`,
      hints: ['분자와 분모를 $x^2$ 으로 나누세요.', '$\\frac{1}{x}, \\frac{1}{x^2} \\to 0$ 이므로 최고차항만 남습니다.'],
      solution: `$\\dfrac{${a} ${pm(p)}/x}{${b} ${pm(q)}/x^2} \\to \\dfrac{${a}}{${b}}${Number.isInteger(L) ? ` = ${L}` : gcd(a, b) > 1 ? ` = \\dfrac{${a / gcd(a, b)}}{${b / gcd(a, b)}}` : ''}$`,
    };
  },
  rng => { // 차수 비교 판별
    const cases = [
      { tex: '\\frac{4x^3 - 1}{2x^3 + x}', ans: 0 }, { tex: '\\frac{x + 7}{x^2 - 3}', ans: 1 }, { tex: '\\frac{x^3}{5x^2 + 1}', ans: 2 },
      { tex: '\\frac{1}{e^{x}}', ans: 1 }, { tex: '\\frac{6x^2}{3x^2 - x}', ans: 0 }, { tex: '\\frac{\\sqrt{x}}{x}', ans: 1 },
    ];
    const cs = pick(rng, cases);
    const choices = ['0이 아닌 유한한 값', '0', '무한대로 발산'];
    return {
      kind: 'choice', choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: `$\\displaystyle\\lim_{x\\to\\infty} ${cs.tex}$ 는?`,
      hints: ['분자와 분모 중 어느 쪽이 더 빨리 커지는지 비교하세요.'],
      solution: ['분자·분모가 같은 속도로 커지므로 최고차항 계수의 비로 수렴합니다.', '분모가 더 빨리 커지므로 0으로 갑니다.', '분자가 더 빨리 커지므로 발산합니다.'][cs.ans],
    };
  },
  rng => { // 수직 점근선 위치 (구멍 s0와 점근선 r는 서로 다르고, 분자의 (x + 1)과도 약분되지 않게)
    let r, s0;
    do { r = nonzero(rng, -4, 4); s0 = randInt(rng, -4, 4); } while (s0 === r || r === -1 || s0 === -1);
    return {
      kind: 'numeric', answer: r, expected: String(r),
      prompt: `$f(x) = \\dfrac{(${lin(s0)})(x + 1)}{(${lin(s0)})(${lin(r)})}$ 의 수직 점근선은 $x = ?$`,
      hints: ['분모를 0으로 만드는 값 중, 약분되어 사라지는 것은 구멍이지 점근선이 아닙니다.'],
      solution: `$x = ${s0}$ 은 약분되어 구멍이고, $x = ${r}$ 에서만 값이 발산하므로 수직 점근선은 $x = ${r}$ 입니다.`,
    };
  },
  rng => { // 여러 단계: x → −∞ 에서 √ 가 있는 극한 (부호 주의)
    const a = nonzero(rng, -5, 5), b = nonzero(rng, -5, 5), k = pick(rng, [1, 2, 4, 9]);
    const L = -a;
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to-\\infty} \\frac{${cf(a)}x ${pm(b)}}{\\sqrt{x^2 + ${k}}}$ 는?`,
      hints: [
        '1단계: 분모의 최고차 부분은 $\\sqrt{x^2} = |x|$ 입니다. $x \\lt 0$ 이면 $|x| = -x$.',
        `2단계: 분자·분모를 $|x| = -x$ 로 나누면 분자는 $\\dfrac{${cf(a)}x ${pm(b)}}{-x} = ${-a} ${pm(-b)}\\cdot\\dfrac{1}{x}$, 분모는 $\\sqrt{1 + ${k}/x^2}$.`,
        '3단계: $x \\to -\\infty$ 이면 $\\frac1x \\to 0$, $\\frac{1}{x^2} \\to 0$.',
      ],
      solution: `$|x| = -x$ 로 나누면 $\\dfrac{${-a} ${pm(-b)}/x}{\\sqrt{1 + ${k}/x^2}} \\to \\dfrac{${-a}}{1} = ${L}$. $x \\to +\\infty$ 였다면 $${a}$ 였을 것입니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['무한대에서는 "가장 빨리 커지는 부분"이 결과를 정합니다.'], solution: why };
  },
];

export default {
  id: 'c1u1-04',
  title: '무한대에서의 극한과 점근선',
  skill: 'c1u1.limit-infinity',
  cards: [
    { tag: '생각해 보기', title: '아주 큰 x를 넣으면',
      html: `<p>$f(x) = \\dfrac{3x^2 + x}{x^2 + 1}$ 에 $x = 1000$ 을 넣으면 대략 얼마일까요? $x = 1{,}000{,}000$ 이면요?</p>
        <p>분자에는 $3x^2$ 와 $x$, 분모에는 $x^2$ 과 $1$ 이 있습니다. $x$ 가 커질 때 이 네 항 중 결과를 좌우하는 것은 어느 것일까요? 계산하기 전에 짐작해 보세요.</p>` },

    { tag: '왜 필요한가', title: '먼 미래의 모습',
      html: `<p>지금까지의 극한은 $x$ 가 어떤 <b>수</b> $a$ 에 다가갈 때를 다뤘습니다. 이번에는 $x$ 가 한없이 커질 때, 즉 그래프의 오른쪽(또는 왼쪽) 끝에서 함수가 어떻게 되는지를 묻습니다.</p>
        <p>이런 질문은 자주 나옵니다. 약을 먹은 뒤 오랜 시간이 지나면 혈중 농도는 어디로 가는지, 학습을 오래 하면 손실은 어디로 가는지처럼 "결국 어떻게 되나"를 묻는 것입니다. 또 함숫값이 한없이 커지는 지점(수직 점근선)을 찾으면 그래프의 전체 모양을 그릴 수 있습니다.</p>` },

    { tag: '숫자로 먼저', title: '어느 항이 이기는가',
      html: `<p>$x$ 를 10배씩 키워 가며 분자의 두 항과 전체 값을 계산했습니다.</p>
        ${bigTable}
        <p>$x = 10000$ 이면 분자의 $3x^2$ 은 3억인데 $x$ 는 1만입니다. 전체의 0.003%에 불과합니다. 분모의 $+1$ 도 마찬가지입니다. $x$ 가 커질수록 작은 항들은 존재감이 사라지고, $\\frac{3x^2}{x^2} = 3$ 만 남습니다. 표의 값도 3.07, 3.0097, 3.000997로 3에 다가갑니다.</p>`,
      check: { kind: 'numeric', answer: 3, expected: '3',
        prompt: '표의 값이 다가가는 수는?',
        hint: '최고차항끼리의 비 $\\frac{3x^2}{x^2}$ 은?',
        why: '분자와 분모 모두 $x^2$ 항이 압도하므로 비는 $\\frac{3x^2}{x^2} = 3$ 에 다가갑니다. 이 값 3이 수평 점근선의 높이입니다.' } },

    { tag: '직접 해 보기', title: '멀리서 보기',
      html: `<p>함수를 고르고 "범위" 슬라이더로 그래프를 점점 멀리서 보세요. 가까이서는 구불구불하던 ${c(COL.f, '곡선')}이 멀어질수록 ${c(COL.df, '점근선')}과 구별되지 않게 됩니다.</p>
        <p>세 함수는 분자와 분모의 차수 관계가 다릅니다. 각각 어떤 선에 다가가는지 비교해 보세요.</p>`,
      mount: el => createGraph(el, { state: { which: 'same', zoom: 1 },
        controls: `<label class="row">함수 <select data-s="which"><option value="same">같은 차수</option><option value="lower">분모 차수가 큼</option><option value="higher">분자 차수가 큼</option></select></label>
          <label class="row">범위 10^ <input type="range" min="0.7" max="3" step="0.05" data-s="zoom"></label>`, draw: farDraw,
        view: s => { const X = 10 ** s.zoom, F = RAT[s.which]; const cc = Number.isFinite(F.H) ? F.H : 0, h = Number.isFinite(F.H) ? Math.max(4, X * 0.15) : X; return { x: [-X, X], y: [cc - h, cc + h] }; } }) },

    { tag: '일반화', title: '무한대에서의 극한 읽기',
      html: `<p>"$x$ 가 한없이 커질 때 $f(x)$ 가 $L$ 에 다가간다"를 기호로 이렇게 씁니다.</p>
        <p class="big-idea">$$\\lim_{x\\to\\infty} f(x) = L$$</p>
        <p>모양은 이전 극한과 같지만 뜻이 조금 다릅니다. 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$x \\to \\infty$: $x$ 가 어떤 수에 다가가는 것이 아니라 <b>한없이 커진다</b>는 뜻입니다. $\\infty$ 는 수가 아니라 "끝없이"를 나타내는 기호입니다. 왼쪽 끝은 $x \\to -\\infty$ 로 씁니다.',
        '$= L$: $x$ 가 충분히 크면 $f(x)$ 를 $L$ 에 원하는 만큼 가깝게 만들 수 있다는 뜻입니다. 표에서 $x$ 가 커질수록 3과의 차이가 0.07, 0.0097, 0.000997로 줄었습니다.',
        `그림으로는 그래프가 오른쪽 끝에서 가로선 $y = L$ 에 한없이 가까워집니다. 이 선을 ${term('수평 점근선', 'horizontal asymptote')}이라고 합니다. 앞 그림의 ${c(COL.df, '가로선')}입니다.`,
        '양쪽 끝의 극한이 다를 수도 있습니다. 예를 들어 역삼각함수 $\\arctan x$ 는 오른쪽에서 $\\frac{\\pi}{2}$, 왼쪽에서 $-\\frac{\\pi}{2}$ 로 가서 수평 점근선이 두 개입니다.',
      ] },

    { tag: '유도', title: '최고차항으로 나누기',
      html: `<p>"최고차항만 남는다"를 식으로 확인해 봅시다. 열쇠는 $x \\to \\infty$ 일 때 $\\frac{1}{x} \\to 0$ 이라는 사실입니다. $x$ 가 1000이면 $\\frac1x = 0.001$, 100만이면 $0.000001$ 입니다.</p>`,
      steps: [
        '<b>1단계.</b> 분모의 최고차 거듭제곱 $x^2$ 으로 분자와 분모를 모두 나눕니다. 위아래를 같은 수로 나누므로 값은 그대로입니다: $$\\frac{3x^2 + x}{x^2 + 1} = \\frac{3 + \\frac{1}{x}}{1 + \\frac{1}{x^2}}.$$',
        '<b>2단계.</b> 이제 남은 항은 상수이거나, $x$ 의 거듭제곱으로 나눈 꼴입니다. $x \\to \\infty$ 이면 $\\frac1x \\to 0$, $\\frac{1}{x^2} \\to 0$.',
        '<b>3단계.</b> 극한 법칙(합과 몫)을 적용합니다. 분모의 극한이 $1 \\ne 0$ 이므로 몫의 법칙을 쓸 수 있습니다: $$\\lim_{x\\to\\infty}\\frac{3 + \\frac1x}{1 + \\frac{1}{x^2}} = \\frac{3 + 0}{1 + 0} = 3.$$',
        '<b>왜 분모의 최고차로 나누나.</b> 그래야 분모가 0이 아닌 상수로 수렴해 몫의 법칙을 쓸 수 있습니다. 표에서 본 "작은 항이 존재감을 잃는다"가 바로 $\\frac1x \\to 0$ 이었습니다.',
      ],
      mount: el => createGraph(el, { x: [0, 20], y: [-0.1, 1.2], width: 440, height: 220, draw: recipDraw }) },

    { tag: '일반화', title: '차수 비교: 세 가지 경우',
      html: `<p>같은 방법을 모든 유리함수에 쓰면 분자 차수 $n$ 과 분모 차수 $m$ 의 관계만으로 결과가 정해집니다.</p>
        <p><b>$n = m$ (같은 차수):</b> 최고차항 계수의 비로 갑니다. $\\frac{3x^2 + x}{x^2 + 1} \\to 3$.</p>
        <p><b>$n \\lt m$ (분모가 더 높음):</b> 0으로 갑니다. 분모를 $x^2$ 으로 나누면 $\\frac{5x + 2}{x^2 + 1} = \\frac{5/x + 2/x^2}{1 + 1/x^2} \\to \\frac{0}{1} = 0$.</p>
        <p><b>$n \\gt m$ (분자가 더 높음):</b> $\\pm\\infty$ 로 발산해 수평 점근선이 없습니다. 이때 $n = m + 1$ 이면 나눗셈으로 비스듬한 점근선을 찾을 수 있습니다. 예를 들어 $\\frac{x^2}{x + 1} = x - 1 + \\frac{1}{x + 1}$ 이고 마지막 항이 0으로 가므로, 그래프는 직선 $y = x - 1$ 에 다가갑니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['$\\frac{4}{3}$', '0', '$\\infty$ (발산)', '4'],
        prompt: '$\\displaystyle\\lim_{x\\to\\infty}\\frac{4x^2 - 7}{3x^3 + x}$ 는?',
        hint: '분자 차수와 분모 차수를 비교하세요.',
        why: '분자 차수 2 < 분모 차수 3 이므로 0입니다. 분모의 $x^3$ 으로 나누면 $\\frac{4/x - 7/x^3}{3 + 1/x^2} \\to \\frac{0}{3} = 0$. 계수 4와 3은 차수가 같을 때만 의미가 있습니다.' } },

    { tag: '일반화', title: '성장 속도의 서열',
      html: `<p>유리함수가 아닌 경우에도 "누가 더 빨리 커지는가"가 결과를 정합니다. 대표적인 세 함수를 비교한 표입니다.</p>
        ${growTable}
        <p>$x = 100$ 에서 $\\ln x$ 는 겨우 4.6, $x^3$ 은 100만, $e^x$ 는 $10^{43}$ 이 넘습니다. 이처럼 충분히 큰 $x$ 에서 $$\\ln x \\ll x^p \\ll e^x \\quad (p \\gt 0)$$ 의 서열이 성립합니다. 그래서 $\\frac{x^3}{e^x} \\to 0$, $\\frac{\\ln x}{x} \\to 0$ 입니다. 거듭제곱의 차수가 아무리 커도 지수함수가 결국 이깁니다.</p>` },

    { tag: '일반화', title: '수직 점근선: 값이 무한히 커지는 곳',
      html: `<p>반대 방향의 무한대도 있습니다. $x$ 가 어떤 수 $a$ 에 다가갈 때 $f(x)$ 가 한없이 커지거나 작아지면 $\\lim_{x\\to a} f(x) = \\pm\\infty$ 로 쓰고, 직선 $x = a$ 를 ${term('수직 점근선', 'vertical asymptote')}이라고 합니다. 레슨 2에서 본 $\\frac{c}{0}$ 꼴이 바로 이 경우입니다.</p>
        <p>$\\frac{1}{x - 2}$ 는 $x$ 가 2보다 조금 크면 분모가 아주 작은 양수라 $+\\infty$ 로, 조금 작으면 아주 작은 음수라 $-\\infty$ 로 갑니다. 양쪽 부호가 다를 수 있으므로 한쪽 극한으로 나누어 확인합니다.</p>
`,
      mount: el => createGraph(el, { x: [-2, 6], y: [-6, 6], width: 460, height: 280, draw: vertDraw }) },

    { tag: '일반화', title: '수직 점근선 찾기',
      html: `<p>유리함수에서는 분모를 0으로 만드는 값이 수직 점근선의 후보입니다. 단, 분자와 약분되는 인수는 점근선이 아니라 구멍입니다.</p>`,
      check: { kind: 'numeric', answer: 3, expected: '3',
        prompt: '$f(x) = \\dfrac{(x - 1)(x + 2)}{(x - 1)(x - 3)}$ 의 수직 점근선은 $x = ?$',
        hint: '분모를 0으로 만드는 값은 1과 3입니다. 이 중 약분되는 것은?',
        why: '$(x - 1)$ 은 약분되어 $x = 1$ 은 구멍입니다(값은 $\\frac{3}{-2}$ 로 유한). $x = 3$ 에서는 분자가 $(3 + 2) = 5 \\ne 0$ 이고 분모만 0이 되므로 값이 발산합니다. 수직 점근선은 $x = 3$ 입니다.' } },

    { tag: '흔한 오해', title: '점근선에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "그래프는 점근선을 절대 가로지르지 않는다"</b>
          수평 점근선은 "끝에서 다가가는 선"일 뿐, 중간에서는 만날 수 있습니다. 위 그래프 $\\frac{5x + 2}{x^2 + 1}$ 은 $y = 0$ 을 $x = -0.4$ 에서 가로지릅니다. 수직 점근선은 함숫값이 정의되지 않는 곳이라 가로지르지 않습니다.</div>
        <div class="note warn"><b>오해 2. "분모가 0이 되는 곳은 모두 수직 점근선이다"</b>
          약분되는 인수가 만든 0은 구멍입니다. 약분한 뒤에도 분모가 0인 곳만 점근선입니다.</div>`,
      mount: el => createGraph(el, { x: [-8, 8], y: [-3, 3], width: 460, height: 260, draw: crossDraw }) },

    { tag: '흔한 오해', title: '무한대 계산에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "$\\frac{\\infty}{\\infty} = 1$ 이다"</b>
          $\\frac{3x^2}{x^2} \\to 3$, $\\frac{x}{x^2} \\to 0$, $\\frac{x^2}{x} \\to \\infty$ 처럼 결과는 제각각입니다. $\\frac{\\infty}{\\infty}$ 는 $\\frac00$ 처럼 부정형입니다.</div>
        <div class="note warn"><b>오해 4. "$\\infty - \\infty = 0$ 이다"</b>
          $\\sqrt{x^2 + x} - x$ 는 두 항이 모두 무한대로 가지만, $x = 1000$ 에서 약 0.49988이고 극한은 $\\frac12$ 입니다. 켤레식을 곱하면 $\\frac{x}{\\sqrt{x^2 + x} + x} = \\frac{1}{\\sqrt{1 + 1/x} + 1} \\to \\frac12$ 로 확인됩니다. $\\infty$ 는 수가 아니므로 산수 규칙을 그대로 쓸 수 없습니다.</div>` },

    { tag: '풀이 예제', title: '같은 차수의 유리함수',
      html: '<p>문제: $\\displaystyle\\lim_{x\\to\\infty}\\frac{3x^2 + x}{x^2 + 1}$ 을 구하고 수평 점근선을 말하라. (처음 질문입니다.)</p>',
      steps: [
        '분자·분모를 분모의 최고차 $x^2$ 으로 나누기: $\\dfrac{3 + \\frac1x}{1 + \\frac{1}{x^2}}$.',
        '$x \\to \\infty$ 이면 $\\frac1x \\to 0$, $\\frac{1}{x^2} \\to 0$.',
        '극한 $= \\frac{3 + 0}{1 + 0} = 3$. 수평 점근선은 $y = 3$ 입니다.',
        '$x \\to -\\infty$ 도 같은 계산으로 3입니다. 그래서 양쪽 끝 모두 $y = 3$ 에 다가갑니다. 분모 $x^2 + 1$ 은 0이 되지 않으므로 수직 점근선은 없습니다.',
      ] },

    { tag: '풀이 예제', title: '음의 무한대와 근호: 부호 함정',
      html: '<p>문제: $\\displaystyle\\lim_{x\\to-\\infty}\\frac{2x + 1}{\\sqrt{x^2 + 1}}$ 을 구하라.</p>',
      steps: [
        '분모의 최고차 부분은 $\\sqrt{x^2} = |x|$ 입니다. $x$ 가 아니라 $|x|$ 라는 점이 중요합니다. $x \\lt 0$ 이면 $|x| = -x$.',
        '분자·분모를 $|x| = -x$ 로 나눕니다. 분자: $\\dfrac{2x + 1}{-x} = -2 - \\dfrac1x$. 분모: $\\dfrac{\\sqrt{x^2 + 1}}{|x|} = \\sqrt{1 + \\dfrac{1}{x^2}}$.',
        '$x \\to -\\infty$ 이면 $\\frac1x \\to 0$ 이므로 극한은 $\\dfrac{-2}{1} = -2$.',
        '점검: $x = -1000$ 이면 $\\frac{-1999}{\\sqrt{1000001}} \\approx -1.999$. 부호를 무시하고 $x$ 로 나눴다면 2라는 틀린 답이 나옵니다. $x \\to +\\infty$ 에서는 2이므로, 이 함수는 수평 점근선이 $y = 2$, $y = -2$ 두 개입니다.',
      ] },

    { tag: 'AI 연결', title: '시그모이드의 포화',
      html: `<p>신경망의 활성화 함수 ${term('시그모이드', 'sigmoid')} $\\sigma(x) = \\dfrac{1}{1 + e^{-x}}$ 는 $x \\to \\infty$ 에서 $e^{-x} \\to 0$ 이라 1로, $x \\to -\\infty$ 에서 $e^{-x} \\to \\infty$ 라 0으로 갑니다. 수평 점근선이 $y = 1$, $y = 0$ 두 개입니다.</p>
        <p>입력이 커서 출력이 점근선에 붙어 버리면(포화) 입력을 조금 바꿔도 출력이 거의 변하지 않습니다. 즉 ${c(COL.df, '기울기')}가 0에 가까워져 학습 신호가 사라집니다. 이것이 <b>기울기 소실</b> 문제이고, 요즘 신경망이 ReLU 같은 다른 활성화 함수를 주로 쓰는 이유 중 하나입니다.</p>
`,
      mount: el => createGraph(el, { x: [-8, 8], y: [-0.2, 1.2], width: 460, height: 260,
        points: [{ id: 'P', x: 0, on: x => sig(x) * (1 - sig(x)), color: COL.df, label: 'P', draggable: true, hidden: true, min: -7.5, max: 7.5 }],
        controls: '', draw: sigDraw }) },

    { tag: 'AI 연결', title: '학습률 스케줄도 0으로 다가간다',
      html: `<p>무한대에서의 극한은 학습률을 정할 때도 쓰입니다. 학습률을 $\\eta_t = \\frac{\\eta_0}{1 + kt}$ 처럼 줄이는 스케줄은 $t \\to \\infty$ 에서 0으로 가서, 학습 후반에 걸음을 작게 해 한 점에 안정적으로 수렴하게 합니다.</p>` },
  ],
  extras: [
    { kind: 'rigor', title: '무한대 극한의 정의',
      html: `<p>$\\lim_{x\\to\\infty} f(x) = L \\iff \\forall\\varepsilon > 0\\ \\exists M:\\ x > M \\Rightarrow |f(x) - L| < \\varepsilon$.</p>
        <p>$\\lim_{x\\to a} f(x) = \\infty \\iff \\forall N\\ \\exists\\delta > 0:\\ 0 < |x - a| < \\delta \\Rightarrow f(x) > N$.</p>
        <p><b>예.</b> $\\lim_{x\\to\\infty}\\frac1x = 0$: $\\varepsilon$ 이 주어지면 $M = 1/\\varepsilon$ 로 잡으면 $x > M$ 일 때 $0 < \\frac1x < \\varepsilon$.</p>
        <p><b>성장 서열의 근거.</b> $\\frac{x^p}{e^x} \\to 0$ 은 $e^x = \\sum \\frac{x^k}{k!} \\gt \\frac{x^{n}}{n!}$ ($n \\gt p$) 에서 $\\frac{x^p}{e^x} \\lt \\frac{n!}{x^{n-p}} \\to 0$ 으로 보일 수 있습니다.</p>` },
  ],
  practice: { count: 7, generators },
};
