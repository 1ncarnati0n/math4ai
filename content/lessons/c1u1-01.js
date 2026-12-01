// C1-U1 극한과 연속 · 레슨 1: 극한은 "가까이 가면 어디로 가는가"
// 카드형(2026-12-01): 숫자로 먼저 → 그래프 → 정의식 읽기 → 한쪽 극한 → 극한이 없는 경우 → 오해 순서.
// 범위: 극한의 뜻과 한쪽 극한, 극한이 없는 경우까지. 계산 기법(인수분해·유리화)은 c1u1-02, 연속은 c1u1-03.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(6)); // 부동소수점 꼬리 제거
const pm = b => (b < 0 ? `- ${-b}` : `+ ${b}`); // "x + 3", "x - 2"
const xp = b => (b ? `x ${pm(b)}` : 'x'); // "x + 3", "x - 2", 상수가 0이면 "x"
const cf = m => (m === 1 ? '' : m === -1 ? '-' : m); // 계수 1, −1은 숫자를 생략

// ---------- 숫자로 먼저: f(x) = (x² − 1)/(x − 1), x → 1 ----------
const hole = x => (x * x - 1) / (x - 1);
const XL = [0.9, 0.99, 0.999], XR = [1.1, 1.01, 1.001];
const holeTable = `<table class="numtab">
  <tr><th>$x$ (왼쪽에서)</th>${XL.map(x => `<td>${x}</td>`).join('')}<td>→ 1</td></tr>
  <tr><th>$f(x)$</th>${XL.map(x => `<td>${num(hole(x))}</td>`).join('')}<td>→ ?</td></tr>
  <tr><th>$x$ (오른쪽에서)</th>${XR.map(x => `<td>${x}</td>`).join('')}<td>→ 1</td></tr>
  <tr><th>$f(x)$</th>${XR.map(x => `<td>${num(hole(x))}</td>`).join('')}<td>→ ?</td></tr></table>`;

// 오해 카드: sin(π/x)를 x = 0.1, 0.01, 0.001에서만 보면 모두 0처럼 보인다. 그 사이(0.01과 0.1 사이)의 2/23, 2/21에서는 −1, 1
const trap = x => Math.sin(Math.PI / x);
const TX = [0.1, 0.01, 0.001];
const trapTable = `<table class="numtab"><tr><th>$x$</th>${TX.map(x => `<td>${x}</td>`).join('')}<td>$2/23$</td><td>$2/21$</td></tr>
  <tr><th>$\\sin(\\pi/x)$</th>${TX.map(x => `<td>${fmt(trap(x), 6)}</td>`).join('')}<td>${fmt(trap(2 / 23), 6)}</td><td>${fmt(trap(2 / 21), 6)}</td></tr></table>`;

// 풀이 예제 2: sin x / x
const sinc = x => Math.sin(x) / x;
const sincTable = `<table class="numtab"><tr><th>$x$</th>${TX.map(x => `<td>$\\pm ${x}$</td>`).join('')}</tr>
  <tr><th>$\\dfrac{\\sin x}{x}$</th>${TX.map(x => `<td>${sinc(x).toFixed(7)}</td>`).join('')}</tr></table>`;

// 탐험용 함수 모음: 구멍, 점프, 값이 다른 점, 진동
const FUNCS = {
  hole: { tex: 'f(x) = \\dfrac{x^2 - 1}{x - 1}', f: x => (Math.abs(x - 1) < 1e-12 ? NaN : (x * x - 1) / (x - 1)), a: 1, L: 2, note: 'x = 1에서 정의되지 않지만(구멍), 양쪽에서 모두 2로 다가갑니다. <b>극한은 그 점의 값과 무관합니다.</b>' },
  moved: { tex: 'f(x) = \\begin{cases} x + 1 & x \\ne 1 \\\\ 3 & x = 1 \\end{cases}', f: x => (Math.abs(x - 1) < 1e-12 ? 3 : x + 1), a: 1, L: 2, special: [1, 3], note: 'f(1) = 3 이지만 다가가는 값은 2입니다. 극한 = 2, 함숫값 = 3.' },
  jump: { tex: 'f(x) = \\begin{cases} x & x < 1 \\\\ x + 1.5 & x \\ge 1 \\end{cases}', f: x => (x < 1 ? x : x + 1.5), a: 1, L: NaN, note: '왼쪽에서는 1, 오른쪽에서는 2.5로 갑니다. 두 값이 다르므로 <b>극한이 존재하지 않습니다.</b>' },
  wild: { tex: 'f(x) = \\sin\\!\\left(\\dfrac{1}{x - 1}\\right)', f: x => Math.sin(1 / (x - 1)), a: 1, L: NaN, note: '1에 가까워질수록 −1과 1 사이를 점점 빠르게 오갑니다. 한 값으로 모이지 않으므로 극한이 없습니다.' },
};

function limitDraw(g, s) {
  const F = FUNCS[s.which];
  g.fn(F.f, COL.f, 2.5);
  if (F.special) { g.dot(1, F.f(1 - 1e-9), COL.f, 5, true); g.dot(...F.special, COL.f, 5); }
  else if (s.which === 'hole') g.dot(1, 2, COL.f, 5, true);
  else if (s.which === 'jump') { g.dot(1, 1, COL.f, 5, true); g.dot(1, 2.5, COL.f, 5); }
  const h = 10 ** -s.k; // 거리
  const xl = F.a - h, xr = F.a + h;
  g.vline(F.a);
  for (const [x, col] of [[xl, COL.sec], [xr, COL.tan]]) { g.segment(x, 0, x, F.f(x), col, 1.5, [3, 3]); g.dot(x, F.f(x), col, 6); }
  if (Number.isFinite(F.L)) g.hline(F.L, COL.df, 1.5);
  return `거리 h = ${fmt(h, 6)}<br>
    ${c(COL.sec, `왼쪽 점: f(${fmt(xl, 6)}) = <b>${fmt(F.f(xl), 6)}</b>`)} · 
    ${c(COL.tan, `오른쪽 점: f(${fmt(xr, 6)}) = <b>${fmt(F.f(xr), 6)}</b>`)}<br>
    <span class="muted">${F.note}</span>`;
}

// 구멍 난 직선: y = x + 1에서 (1, 2)만 빠진 그래프
function holeDraw(g) {
  g.fn(x => x + 1, COL.f, 2.5);
  g.dot(1, 2, COL.f, 6, true);
  g.segment(1, 0, 1, 2, COL.gray, 1.5, [3, 3]);
  g.segment(0, 2, 1, 2, COL.df, 1.5, [3, 3]);
  g.text(1, 2, '(1, 2) 구멍', COL.f);
  return `${c(COL.df, '구멍의 높이 2')}가 $\\lim_{x\\to1} f(x)$ 입니다. 그 자리에 점은 없습니다.`;
}

// 점프: 왼쪽 조각은 1로, 오른쪽 조각은 2.5로 다가간다
const jumpF = x => (x < 1 ? x : x + 1.5);
function jumpDraw(g) {
  g.fn(jumpF, COL.sec, 2.5, null, g.X[0], 1 - 1e-9);
  g.fn(jumpF, COL.tan, 2.5, null, 1, g.X[1]);
  g.dot(1, 1, COL.sec, 6, true); g.dot(1, 2.5, COL.tan, 6);
  g.vline(1);
  return `${c(COL.sec, '왼쪽 조각')}은 높이 1로, ${c(COL.tan, '오른쪽 조각')}은 높이 2.5로 다가갑니다.`;
}

// 극한이 없는 세 모습: 점프, 진동, 발산
const NOLIM = {
  osc: { f: x => Math.sin(1 / x), y: [-1.6, 1.6], msg: '0에 가까울수록 −1과 1 사이를 점점 빠르게 오갑니다.' },
  blow: { f: x => 1 / (x * x), y: [-1, 30], msg: '0에 가까울수록 한없이 커집니다. $x = 0.1$ 에서 이미 100입니다.' },
  jump: { f: x => (x < 0 ? -1 : 1), y: [-2, 2], msg: '왼쪽은 −1, 오른쪽은 1로 다가갑니다.' },
};
function noLimDraw(g, s) {
  const F = NOLIM[s.which];
  g.fn(F.f, COL.f, 2, null, g.X[0], -1e-6); g.fn(F.f, COL.f, 2, null, 1e-6, g.X[1]);
  g.vline(0);
  return F.msg;
}

// 풀이 예제 1의 조각 함수
const ex1 = x => (x < 2 ? 3 - x : x / 2);
function ex1Draw(g) {
  g.fn(ex1, COL.f, 2.5, null, g.X[0], 2 - 1e-9); g.fn(ex1, COL.f, 2.5, null, 2 + 1e-9, g.X[1]);
  g.dot(2, 1, COL.f, 6, true); g.dot(2, 4, COL.f, 6);
  g.hline(1, COL.df, 1.5); g.vline(2);
  g.text(2, 4, 'f(2) = 4', COL.f);
  return `양쪽 조각이 모두 ${c(COL.df, '높이 1')}의 구멍으로 다가가고, 함숫값 $f(2) = 4$ 는 따로 떠 있습니다.`;
}

// ---------- 연습 문제 ----------
const WHY = [ // "왜?"를 묻는 개념 문제: [질문, 정답, 오답들, 해설]
  ['$f(1)$ 이 정의되지 않아도 $\\displaystyle\\lim_{x\\to1} f(x)$ 는 존재할 수 있다. 왜일까?',
    '극한은 $x = 1$ 자체가 아니라 1 근처의 $x$ 에서의 값들만 보기 때문',
    ['정의되지 않은 값은 0으로 치기 때문', '극한은 항상 대입한 값과 같기 때문', '$f(1)$ 이 없으면 극한도 없기 때문'],
    '극한의 정의에는 "$x \\ne a$" 조건이 들어 있습니다. 그 점의 값은 아예 보지 않으므로, 구멍이 있든 엉뚱한 값이 찍혀 있든 극한에는 영향이 없습니다.'],
  ['좌극한이 2이고 우극한이 5일 때 극한이 존재하지 않는다고 하는 이유는?',
    '극한은 양쪽 어느 방향에서 다가가도 같은 한 값으로 모일 때만 정해지기 때문',
    ['두 값의 평균 3.5가 극한이기 때문', '더 큰 값 5가 극한이기 때문', '한쪽 극한은 극한이 아니기 때문'],
    '"$x$ 를 $a$ 에 충분히 가깝게 하면 $f(x)$ 가 $L$ 근처에 있다"가 양쪽에서 모두 성립해야 합니다. 왼쪽 값은 2 근처, 오른쪽 값은 5 근처에 머무르므로 둘을 동시에 만족하는 $L$ 이 없습니다.'],
  ['$x = 0.1, 0.01, 0.001$ 에서 $f(x)$ 가 모두 0이었다. 그래도 $\\displaystyle\\lim_{x\\to0} f(x) = 0$ 이라고 단정할 수 없는 이유는?',
    '표는 몇 개의 점만 보여 줄 뿐이고, 그 사이의 값들이 전혀 다를 수 있기 때문',
    ['0.001보다 작은 수는 없기 때문', '음수 쪽은 항상 다른 값이기 때문', '표의 값은 반올림되어 늘 틀리기 때문'],
    '예를 들어 $\\sin(\\pi/x)$ 는 표의 세 점에서 모두 0이지만, 그 사이의 $x = 2/23$ 에서 $-1$, $x = 2/21$ 에서 $1$ 처럼 0 근처에서도 계속 −1과 1 사이를 오갑니다. 표는 추측의 출발점이지 증거가 아닙니다.'],
  ['$\\dfrac{x^2 - 1}{x - 1}$ 과 $x + 1$ 은 다른 함수인데도 $x \\to 1$ 에서의 극한이 같다. 왜일까?',
    '두 함수는 $x = 1$ 을 뺀 모든 곳에서 값이 같고, 극한은 $x = 1$ 을 보지 않기 때문',
    ['두 함수는 사실 완전히 같은 함수이기 때문', '분모가 0이면 무시해도 되기 때문', '극한은 항상 직선의 값을 따르기 때문'],
    '첫 함수는 $x = 1$ 에서 정의되지 않고 두 번째는 2입니다. 차이는 그 한 점뿐인데, 극한은 바로 그 한 점을 빼고 보므로 두 극한은 같습니다.'],
];

const generators = [
  rng => { // 그래프 읽기: 구멍이 있는 함수의 극한 (인수분해 가능한 유리함수)
    const a = nonzero(rng, -3, 3), b = randInt(rng, -3, 3);
    const L = a + b; // (x-a)(x+b)/(x-a) → x + b, x→a 이면 a + b
    return {
      kind: 'numeric', answer: L, expected: String(L),
      prompt: `$\\displaystyle\\lim_{x\\to ${a}} \\frac{(x ${pm(-a)})(${xp(b)})}{x ${pm(-a)}}$ 는?`,
      hints: [`$x \\ne ${a}$ 이면 분자와 분모의 $(x ${pm(-a)})$ 를 약분할 수 있습니다.`, `약분하면 $${xp(b)}$ 이고, $x$가 ${a}에 다가가면?`],
      solution: `약분하면 $${xp(b)}$. $x \\to ${a}$ 이면 $${b ? `${a} ${pm(b)} = ` : ''}${L}$. $x = ${a}$에서는 정의되지 않지만 극한은 존재합니다.`,
    };
  },
  rng => { // 한쪽 극한과 극한의 존재 (그래프 제시)
    const a = randInt(rng, -1, 2), l = randInt(rng, -2, 2), r = pick(rng, [l, l, l + randInt(rng, 1, 2)]);
    const val = Math.max(l, r) + 2; // 함숫값은 항상 극한과 다른 곳에 찍어 함정으로 쓴다
    const f = x => (x < a ? (x - a) + l : x > a ? -(x - a) * 0.5 + r : val);
    const ex = l === r;
    return {
      kind: 'choice', choices: [`존재하고 ${l}`, '존재하지 않음 (좌극한 ≠ 우극한)', `존재하고 ${val}`],
      answer: ex ? '0' : '1', expected: ex ? '0' : '1',
      prompt: `그래프의 함수에서 $\\displaystyle\\lim_{x\\to ${a}} f(x)$ 는? (채워진 점은 $f(${a})$ 의 값)`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [a - 3, a + 3], y: [-4, 7], draw: g => {
        g.fn(f, COL.f, 2.5, null, a - 3, a - 1e-9); g.fn(f, COL.f, 2.5, null, a + 1e-9, a + 3);
        g.dot(a, l, COL.f, 5, true); g.dot(a, r, COL.f, 5, true); g.dot(a, val, COL.f, 5); return ''; } }),
      hints: ['왼쪽에서 다가갈 때와 오른쪽에서 다가갈 때의 높이를 따로 읽으세요.', '극한은 두 한쪽 극한이 같을 때만 존재하고, 채워진 점의 위치와는 상관없습니다.'],
      solution: ex ? `양쪽 모두 ${l}로 다가가므로 극한은 ${l}입니다 ($f(${a}) = ${val}$ 과 다르더라도).` : `왼쪽 극한 ${l} ≠ 오른쪽 극한 ${r} 이므로 극한은 존재하지 않습니다.`,
    };
  },
  rng => { // 표로 추정
    const k = pick(rng, [2, 3, 4, 5]);
    const f = x => Math.sin(k * x) / x;
    const xs = [0.1, 0.01, 0.001];
    return {
      kind: 'numeric', answer: k, tol: 0.05, expected: String(k),
      prompt: `$f(x) = \\dfrac{\\sin(${k}x)}{x}$ 의 값이 아래와 같을 때, $\\displaystyle\\lim_{x\\to 0} f(x)$ 를 추정하세요.<br>
        <table class="result"><tr><th>$x$</th>${xs.map(x => `<td>$\\pm${x}$</td>`).join('')}</tr><tr><th>$f(x)$</th>${xs.map(x => `<td>${f(x).toFixed(5)}</td>`).join('')}</tr></table>`,
      hints: ['$x$가 0에 가까워질수록 값이 어떤 수에 모이는지 보세요.', `$f(x)$는 짝함수라 $\\pm$ 양쪽 값이 같습니다.`],
      solution: `값이 ${k}로 모입니다. 실제로 $\\lim_{x\\to0}\\frac{\\sin(${k}x)}{x} = ${k}$ 입니다($\\sin u \\approx u$ 이므로 $\\frac{\\sin ${k}x}{x} \\approx \\frac{${k}x}{x}$).`,
    };
  },
  rng => { // 여러 단계: 양쪽 극한을 맞추는 상수 k
    const a = randInt(rng, -2, 2), m = nonzero(rng, -3, 3), r = randInt(rng, -4, 4), v = randInt(rng, -5, 5);
    const k = m * a + r - a * a; // 좌극한 a² + k = 우극한 m·a + r
    const R = m * a + r;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$f(x) = \\begin{cases} x^2 + k & x \\lt ${a} \\\\ ${v} & x = ${a} \\\\ ${cf(m)}x${r ? ` ${pm(r)}` : ''} & x \\gt ${a} \\end{cases}$ 에서 $\\displaystyle\\lim_{x\\to ${a}} f(x)$ 가 존재하도록 하는 상수 $k$ 는?`,
      hints: [
        `1단계: 좌극한. $x \\to ${a}^-$ 에서는 위 조각 $x^2 + k$ 를 씁니다: $${a * a} + k$.`,
        `2단계: 우극한. $x \\to ${a}^+$ 에서는 아래 조각을 씁니다: $${m}\\cdot(${a})${r ? ` ${pm(r)}` : ''} = ${R}$.`,
        `3단계: 극한이 존재하려면 둘이 같아야 합니다: $${a * a} + k = ${R}$. $f(${a}) = ${v}$ 은 상관없습니다.`,
      ],
      solution: `좌극한 $${a * a} + k$, 우극한 $${R}$. 같아야 하므로 $k = ${k}$. 이때 극한은 ${R}이고, 함숫값 $f(${a}) = ${v}$ 는 극한과 무관합니다.`,
    };
  },
  rng => { // "왜?" 개념 문제: 보기 순서를 섞고 정답 위치를 계산한다
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['극한은 "그 점에서의 값"이 아니라 "그 점으로 다가갈 때 모이는 값"이라는 것을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u1-01',
  title: '극한: 가까이 가면 어디로 가는가',
  skill: 'c1u1.limit-concept',
  cards: [
    { tag: '생각해 보기', title: '계산할 수 없는 자리',
      html: `<p>함수 $f(x) = \\dfrac{x^2 - 1}{x - 1}$ 에 $x = 1$ 을 넣어 보면 분자도 $1 - 1 = 0$, 분모도 $1 - 1 = 0$ 이 되어 $\\frac00$ 이 나옵니다. $\\frac00$ 은 어떤 수로도 정할 수 없으므로, $f(1)$ 은 <b>정의되지 않습니다</b>.</p>
        <p>그런데 $x$ 가 1과 <b>아주 가까운</b> 수라면 사정이 다릅니다. $x = 0.99$ 나 $x = 1.01$ 은 분모가 0이 아니니 얼마든지 계산할 수 있습니다.</p>
        <p>질문은 이것입니다. $x$ 를 1에 점점 더 가까이 가져가면 $f(x)$ 는 어떤 값 근처에 머무를까요? 계산기 없이 먼저 짐작해 보세요.</p>` },

    { tag: '왜 필요한가', title: '"그 점"이 아니라 "그 근처"를 묻는 이유',
      html: `<p>함숫값 $f(a)$ 는 "$x = a$ 를 넣으면 무엇이 나오는가"라는 질문의 답입니다. 그런데 미적분에서는 $x = a$ 에 넣을 수 없거나, 넣으면 의미가 없는 상황이 자주 나옵니다.</p>
        <p>대표적인 예가 다음 단원의 <b>순간속도</b>입니다. 속도는 "거리 ÷ 시간"인데, 한 순간에는 시간 간격이 0이라 계산하면 $\\frac00$ 이 됩니다. 그래도 속도계에는 숫자가 찍힙니다. 그 숫자는 "시간 간격을 0에 <b>가깝게</b> 할 때 비율이 모이는 값"입니다.</p>
        <p>이렇게 "그 점에서의 값" 대신 "그 점으로 다가갈 때 모이는 값"을 묻는 도구가 ${term('극한', 'limit')}입니다. 이번 레슨에서는 극한이 무엇인지, 언제 존재하고 언제 존재하지 않는지를 다룹니다.</p>` },

    { tag: '숫자로 먼저', title: '1에 가까운 수를 넣어 보면',
      html: `<p>$f(x) = \\dfrac{x^2 - 1}{x - 1}$ 에 1보다 조금 작은 수와 조금 큰 수를 넣어 실제로 계산한 값입니다. 왼쪽에서 다가가는 줄과 오른쪽에서 다가가는 줄을 따로 적었습니다.</p>
        ${holeTable}
        <p>왼쪽에서는 1.9, 1.99, 1.999로 아래에서 올라오고, 오른쪽에서는 2.1, 2.01, 2.001로 위에서 내려옵니다. 양쪽 모두 같은 수 <b>2</b>를 향합니다. 정작 $x = 1$ 에서는 값이 없는데도 말입니다.</p>`,
      check: { kind: 'numeric', answer: 1.9999, tol: 1e-9, expected: '1.9999',
        prompt: '규칙을 이어 가면 $x = 0.9999$ 일 때 $f(x)$ 는? (계산기 없이 규칙으로 맞혀 보세요.)',
        hint: '$x = 0.9$ 이면 1.9, $x = 0.99$ 이면 1.99였습니다. $f(x)$ 와 $x$ 사이에 어떤 관계가 보이나요?',
        why: '표의 값은 언제나 $x + 1$ 이었습니다. 그래서 $f(0.9999) = 1.9999$ 입니다. 분자 $x^2 - 1 = (x - 1)(x + 1)$ 이므로 $x \\ne 1$ 이면 정확히 $x + 1$ 이 됩니다.' } },

    { tag: '숫자로 먼저', title: '그래프로 보면 구멍 하나',
      html: `<p>$x \\ne 1$ 인 모든 곳에서 $f(x) = x + 1$ 이므로, 그래프는 직선 $y = x + 1$ 과 똑같습니다. 단 하나, $x = 1$ 에서만 값이 없으므로 그 자리에 <b>속이 빈 점</b>(구멍)이 뚫립니다.</p>
        <p>표에서 본 "2로 다가간다"는 그림으로는 "직선을 따라 구멍 쪽으로 걸어가면 높이가 2에 가까워진다"는 뜻입니다. 구멍이 있든 없든 걸어가는 길의 높이는 정해져 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-0.5, 4], width: 460, height: 300, draw: holeDraw }) },

    { tag: '직접 해 보기', title: '양쪽에서 다가가기',
      html: `<p>슬라이더 $k$ 를 밀면 ${c(COL.sec, '왼쪽 점')} $1 - h$ 와 ${c(COL.tan, '오른쪽 점')} $1 + h$ 가 $x = 1$ 에 다가갑니다($h = 10^{-k}$). 극한이 있으면 그 높이를 ${c(COL.df, '가로 선')}으로 표시했습니다.</p>
        <p>함수를 바꿔 가며 두 점의 높이가 <b>한 값으로 모이는지</b> 보세요. "값이 다른 점"에서는 엉뚱하게 찍힌 $f(1)$ 대신 두 점이 가는 곳에 주목하세요.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-1.5, 4.5], state: { which: 'hole', k: 0.3 },
        controls: `<label class="row">함수 <select data-s="which">${Object.keys(FUNCS).map(k => `<option value="${k}">${{ hole: '구멍', moved: '값이 다른 점', jump: '점프', wild: '진동' }[k]}</option>`).join('')}</select></label>
          <label class="row">k <input type="range" min="0" max="4" step="0.05" data-s="k"></label>`, draw: limitDraw }) },

    { tag: '일반화', title: '극한의 기호 읽기',
      html: `<p>지금까지 본 것을 기호로 적으면 다음과 같습니다. "$x$ 가 1로 다가갈 때 $f(x)$ 의 극한은 2이다"라고 읽습니다.</p>
        <p class="big-idea">$$\\lim_{x\\to a} f(x) = L$$</p>
        <p>기호 하나하나가 앞의 그림 속 무언가에 대응합니다. "다음 단계"를 눌러 하나씩 읽어 봅시다.</p>`,
      steps: [
        '$a$: 다가가는 목표 지점의 $x$ 좌표. 앞의 예에서는 1이었습니다. 그림의 세로 점선 자리입니다.',
        `$x \\to a$: $x$ 가 $a$ 에 <b>다가가되 $a$ 와 같아지지는 않는다</b>는 뜻입니다. ${c(COL.sec, '왼쪽 점')}과 ${c(COL.tan, '오른쪽 점')}이 양쪽에서 좁혀 오는 모습입니다.`,
        '$f(x)$: 다가가는 동안 지나는 점들의 높이입니다. 표의 아래 줄 숫자들입니다.',
        `$= L$: 그 높이들이 모이는 목표값. 앞의 예에서는 2였고, 그림의 ${c(COL.df, '가로 선')} 높이입니다.`,
        '전체를 한 문장으로: "$x$ 를 $a$ 에 충분히 가깝게(단, $a$ 는 빼고) 잡으면, $f(x)$ 를 $L$ 에 원하는 만큼 가깝게 만들 수 있다." 이 문장을 정확하게 수식으로 쓴 것이 완료 화면의 ε-δ 정의입니다.',
      ] },

    { tag: '일반화', title: '그 점의 값은 상관없다',
      html: `<p>정의에서 가장 중요한 부분은 "$a$ 는 뺀다"입니다. 극한은 $x = a$ <b>근처</b>의 값만 보고, $x = a$ 바로 그 점의 값은 쳐다보지도 않습니다.</p>
        <p>그래서 세 가지 경우가 모두 가능합니다. $f(a)$ 가 정의되지 않아도(구멍), $f(a)$ 가 엉뚱한 값이어도(위 탐험의 "값이 다른 점"), $f(a)$ 가 극한과 같아도 극한은 똑같이 정해집니다. 극한과 함숫값이 같은 경우는 특별한 이름이 있는데, 레슨 3의 "연속"입니다.</p>`,
      check: { kind: 'choice', answer: 1, expected: '1',
        choices: ['극한은 3이다. $f(1) = 3$ 이기 때문이다', '극한은 2이다. 1 근처의 값들이 2로 모이기 때문이다', '극한은 존재하지 않는다. 함숫값과 다가가는 값이 다르기 때문이다', '극한은 2.5이다. 두 값의 평균이기 때문이다'],
        prompt: '$f(x) = \\begin{cases} x + 1 & x \\ne 1 \\\\ 3 & x = 1 \\end{cases}$ 일 때 $\\displaystyle\\lim_{x\\to1} f(x)$ 에 대해 옳은 것은?',
        hint: '$x = 0.999$ 나 $1.001$ 에서는 어느 줄의 식을 쓰나요?',
        why: '$x \\ne 1$ 이면 언제나 $f(x) = x + 1$ 이므로 1 근처의 값들은 2로 모입니다. $f(1) = 3$ 은 그 점 하나의 값일 뿐 극한에 영향을 주지 않습니다. 극한은 존재하고 2이며, 다만 함숫값과 다를 뿐입니다.' } },

    { tag: '일반화', title: '왼쪽과 오른쪽을 따로 보기',
      html: `<p>다가가는 방향을 한쪽으로 제한할 수도 있습니다. $x$ 가 $a$ 보다 작은 쪽에서만 다가갈 때 모이는 값을 ${term('좌극한', 'left-hand limit')}, 큰 쪽에서만 다가갈 때를 ${term('우극한', 'right-hand limit')}이라 하고 이렇게 씁니다.</p>
        <p>$$\\lim_{x\\to a^-} f(x) \\quad (\\text{왼쪽에서}), \\qquad \\lim_{x\\to a^+} f(x) \\quad (\\text{오른쪽에서})$$</p>
        <p>위 그래프에서 ${c(COL.sec, '왼쪽 조각')}의 좌극한은 1, ${c(COL.tan, '오른쪽 조각')}의 우극한은 2.5입니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-1, 4.5], width: 460, height: 300, draw: jumpDraw }) },

    { tag: '일반화', title: '좌극한과 우극한이 다르면',
      html: `<p>앞 카드의 그래프처럼 좌극한은 1, 우극한은 2.5로 양쪽이 서로 다른 곳을 향하면 "어디로 가는가"에 하나의 답을 줄 수 없습니다. 그래서 극한은 <b>좌극한과 우극한이 같을 때만</b> 존재하고, 그때의 공통값이 극한입니다.</p>`,
      check: { kind: 'numeric', answer: 2.5, tol: 1e-9, expected: '2.5',
        prompt: '앞 카드 그래프의 함수 $f(x) = \\begin{cases} x & x \\lt 1 \\\\ x + 1.5 & x \\ge 1 \\end{cases}$ 에서 우극한 $\\displaystyle\\lim_{x\\to1^+} f(x)$ 는?',
        hint: '1보다 조금 큰 $x$ (예: 1.001)에서는 아래 줄 식 $x + 1.5$ 를 씁니다.',
        why: '$x \\gt 1$ 이면 $f(x) = x + 1.5$ 이므로 $x \\to 1^+$ 일 때 $1 + 1.5 = 2.5$ 로 다가갑니다. 좌극한은 1이라 둘이 다르고, 따라서 $\\lim_{x\\to1} f(x)$ 는 존재하지 않습니다.' } },

    { tag: '일반화', title: '극한이 없는 세 가지 모습',
      html: `<p>극한이 존재하지 않는 경우는 대부분 점프, 진동, 발산 중 하나입니다. 그림의 메뉴로 세 모양을 바꿔 가며 확인해 보세요.</p>
        <p><b>점프.</b> 좌극한과 우극한이 각각 있지만 서로 다릅니다. 앞에서 본 그래프가 그 예입니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 1], y: [-1.6, 1.6], width: 460, height: 280, state: { which: 'osc' },
        controls: '<label class="row">모양 <select data-s="which"><option value="osc">진동: sin(1/x)</option><option value="blow">발산: 1/x²</option><option value="jump">점프</option></select></label>',
        view: s => ({ x: [-1, 1], y: NOLIM[s.which].y }), draw: noLimDraw }) },

    { tag: '일반화', title: '진동과 발산',
      html: `<p><b>진동.</b> $\\sin\\!\\left(\\frac{1}{x - 1}\\right)$ 처럼 $a$ 에 가까워질수록 점점 빠르게 위아래로 흔들려 한 값으로 모이지 않습니다. 어떤 $L$ 을 골라도, $a$ 에 아무리 가까운 곳에서도 $L$ 에서 멀리 떨어진 값이 계속 나타납니다.</p>
        <p><b>발산.</b> $\\frac{1}{x^2}$ 은 $x \\to 0$ 일 때 $x = 0.1$ 에서 100, $0.01$ 에서 10000, $0.001$ 에서 1000000으로 한없이 커집니다. 모이는 유한한 값이 없으므로 극한은 존재하지 않고, 이런 경우를 $\\lim = \\infty$ 라고 적기도 합니다. 무한대와 관련된 극한은 레슨 4에서 자세히 다룹니다.</p>` },

    { tag: '유도', title: '약분해도 되는 이유',
      html: `<p>처음 예제의 극한 2를 표 없이 식으로 구해 봅시다. 핵심은 "$x \\ne 1$ 이면 약분할 수 있다"는 점이 왜 정당한지입니다. 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        '<b>1단계.</b> 분자를 인수분해합니다: $x^2 - 1 = (x - 1)(x + 1)$. 분자와 분모에 같은 인수 $(x - 1)$ 이 숨어 있었습니다. 이 인수가 $x = 1$ 에서 0이 되어 $\\frac00$ 을 만든 범인입니다.',
        '<b>2단계.</b> $x \\ne 1$ 이면 $x - 1 \\ne 0$ 이므로 나눌 수 있습니다: $$\\frac{(x - 1)(x + 1)}{x - 1} = x + 1 \\quad (x \\ne 1).$$ 이 등식은 $x = 1$ 에서는 성립하지 않습니다. 왼쪽은 정의되지 않고 오른쪽은 2이기 때문입니다.',
        '<b>3단계.</b> 그런데 극한은 $x = 1$ 을 보지 않습니다. 그러므로 "$x = 1$ 만 빼고 같은 두 함수는 극한도 같다"를 쓸 수 있습니다: $$\\lim_{x\\to1}\\frac{x^2 - 1}{x - 1} = \\lim_{x\\to1}(x + 1).$$',
        '<b>4단계.</b> $x + 1$ 은 끊김 없는 직선이므로 $x \\to 1$ 이면 그냥 $1 + 1 = 2$ 에 다가갑니다. 표와 그래프에서 본 2와 일치합니다.',
        '<b>정리.</b> $\\frac00$ 은 "답이 없다"가 아니라 "식에 숨은 공통 인수를 찾아보라"는 신호입니다. 이런 계산 기법(인수분해, 유리화)은 다음 레슨에서 본격적으로 다룹니다.',
      ] },

    { tag: '흔한 오해', title: '함숫값과 극한을 섞는 오해',
      html: `<div class="note warn"><b>오해 1. "극한은 그냥 $x = a$ 를 대입한 값이다"</b>
          대입한 값과 극한이 같은 경우가 많아서 생기는 착각입니다. "값이 다른 점" 예에서 $f(1) = 3$ 이지만 극한은 2였습니다. 대입이 통하는 것은 함수가 연속일 때뿐이고, 그것은 레슨 3에서 따로 확인하는 성질입니다.</div>
        <div class="note warn"><b>오해 2. "$\\frac00$ 이 나오면 극한은 없다"</b>
          $\\frac00$ 은 극한이 없다는 뜻이 아니라, 대입만으로는 알 수 없다는 뜻입니다. $\\frac{x^2 - 1}{x - 1}$ 은 $\\frac00$ 꼴이지만 극한은 2였습니다. 반대로 같은 $\\frac00$ 꼴이라도 극한이 없는 함수도 있습니다.</div>` },

    { tag: '흔한 오해', title: '다가가는 것에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "표의 몇 개 값이 같으면 그게 극한이다"</b>
          $\\sin(\\pi/x)$ 를 0에 가까운 몇 점에서 계산해 보면 이렇습니다.
          ${trapTable}
          표의 세 점에서는 모두 0이라 극한이 0처럼 보이지만, 그 사이의 $x = 2/23 \\approx 0.087$ 과 $x = 2/21 \\approx 0.095$ 에서는 −1과 1입니다. 실제로 이 함수는 0 근처에서 계속 진동하므로 극한이 없습니다. 표는 추측을 돕는 도구일 뿐입니다.</div>
        <div class="note warn"><b>오해 4. "$f(x)$ 는 극한값 $L$ 에 영원히 도달하지 못한다"</b>
          극한은 도달 여부와 상관이 없습니다. 상수함수 $f(x) = 5$ 는 모든 점에서 이미 5이고, $\\lim_{x\\to a} 5 = 5$ 입니다. 극한이 말하는 것은 "충분히 가까이 가면 $L$ 에 원하는 만큼 가깝다"는 것뿐입니다.</div>` },

    { tag: '풀이 예제', title: '그래프에서 극한 읽기',
      html: `<p>문제: 다음 함수에서 $\\lim_{x\\to2^-} f(x)$, $\\lim_{x\\to2^+} f(x)$, $\\lim_{x\\to2} f(x)$, $f(2)$ 를 각각 구하라.</p>
        <p>$$f(x) = \\begin{cases} 3 - x & x \\lt 2 \\\\ 4 & x = 2 \\\\ \\dfrac{x}{2} & x \\gt 2 \\end{cases}$$</p>
        <p>먼저 직접 풀어 본 뒤 한 단계씩 펼쳐 보세요.</p>`,
      steps: [
        '좌극한: $x \\lt 2$ 에서는 $3 - x$ 를 씁니다. $x \\to 2^-$ 이면 $3 - 2 = 1$. 따라서 $\\lim_{x\\to2^-} f(x) = 1$.',
        '우극한: $x \\gt 2$ 에서는 $\\frac{x}{2}$ 를 씁니다. $x \\to 2^+$ 이면 $\\frac22 = 1$. 따라서 $\\lim_{x\\to2^+} f(x) = 1$.',
        '양쪽이 모두 1이므로 극한은 존재하고 $\\lim_{x\\to2} f(x) = 1$ 입니다.',
        '함숫값은 정의에 적힌 대로 $f(2) = 4$ 입니다. 극한(1)과 다르지만 아무 문제가 없습니다. 그래프로는 두 조각이 높이 1의 구멍에서 만나고, 그 위 높이 4에 점 하나가 따로 떠 있는 모양입니다.',
      ],
      mount: el => createGraph(el, { x: [-0.5, 5], y: [-0.5, 5], width: 440, height: 280, draw: ex1Draw }) },

    { tag: '풀이 예제', title: '식을 정리할 수 없을 때: 표로 추정하기',
      html: `<p>문제: $\\displaystyle\\lim_{x\\to0}\\frac{\\sin x}{x}$ 를 추정하라. ($x$ 는 라디안)</p>
        <p>이 식은 인수분해로 약분할 수 없으니, 먼저 숫자로 감을 잡습니다.</p>`,
      steps: [
        '대입하면 $\\frac{\\sin 0}{0} = \\frac00$ 이므로 대입으로는 알 수 없습니다.',
        `0에 가까운 값을 넣어 계산합니다. $\\frac{\\sin x}{x}$ 는 $x$ 와 $-x$ 에서 값이 같으므로(분자, 분모 모두 부호가 바뀜) 양쪽을 한 줄로 적었습니다. ${sincTable}`,
        '값이 1보다 아주 조금 작은 쪽에서 1로 모입니다. 그래서 $\\lim_{x\\to0}\\frac{\\sin x}{x} = 1$ 로 추정합니다.',
        '주의: 오해 3에서 보았듯 표만으로는 증명이 되지 않습니다. 이 극한이 정확히 1이라는 사실은 원의 넓이 비교(조임 정리)로 증명하며, 삼각함수의 도함수를 구할 때 다시 씁니다.',
      ] },

    { tag: 'AI 연결', title: '도함수는 0/0 꼴 극한이다',
      html: `<p>다음 단원의 도함수는 정확히 이번 레슨의 극한입니다. 함수 $f$ 의 기울기를 $$f'(x) = \\lim_{h\\to0}\\frac{f(x + h) - f(x)}{h}$$ 로 정의하는데, $h = 0$ 을 넣으면 $\\frac00$ 이 되므로 "다가갈 때 모이는 값"으로만 정할 수 있습니다. 신경망 학습에 쓰는 기울기가 모두 여기서 나옵니다.</p>
        <p>컴퓨터는 극한을 직접 계산하지 못하므로 작은 $h$ 를 넣어 근사할 수 있습니다. 하지만 수학의 "충분히 가깝게"와 컴퓨터의 계산은 다릅니다. $f(x) = x^2$, $x = 1$ (정답 2)에서 $h = 10^{-8}$ 이면 약 1.99999999, $h = 10^{-15}$ 이면 2.22, $h = 10^{-16}$ 이면 0이 나옵니다. 숫자를 유한한 자릿수로만 저장하기 때문에 생기는 반올림 오차입니다.</p>
        <p>그래서 딥러닝 프레임워크는 작은 $h$ 로 근사하는 대신, 미분 규칙을 기계적으로 적용해 기울기를 정확히 계산하는 <b>자동 미분</b>을 씁니다. 완료 화면의 코드 실습에서 직접 확인할 수 있습니다.</p>` },
  ],
  extras: [
    { kind: 'code', title: '컴퓨터로 극한에 다가가면',
      html: '<p>$\\frac{(1+h)^2 - 1}{h}$ (정답 2)를 $h$ 를 줄여 가며 계산합니다. 어느 지점부터 값이 망가지는지 보세요.</p>',
      code: `for k in range(1, 18):
    h = 10.0**-k
    q = ((1 + h)**2 - 1) / h
    print(f"h = 1e-{k:02d}   값 = {q:.10f}")

# 수학적으로는 h가 작을수록 2에 가까워져야 하지만,
# 부동소수점은 유효숫자가 약 16자리라 1 + h 에서 h의 정보가 사라진다.` },
    { kind: 'rigor', title: 'ε-δ 정의',
      html: `<p>$\\displaystyle\\lim_{x\\to a} f(x) = L$ 의 엄밀한 정의:</p>
        <p>$$\\forall \\varepsilon > 0\\ \\exists \\delta > 0:\\ 0 < |x - a| < \\delta \\Rightarrow |f(x) - L| < \\varepsilon$$</p>
        <p>그림으로는 "높이 $L \\pm \\varepsilon$ 의 가로 띠를 아무리 좁게 줘도, $a \\pm \\delta$ 의 세로 띠를 적당히 좁히면 (점 $a$ 자신을 빼고) 그래프가 가로 띠 안에 들어온다"입니다. $0 < |x - a|$ 조건이 "그 점의 값은 상관없다"를 수식으로 쓴 것입니다.</p>
        <p><b>예.</b> $\\lim_{x\\to1}(2x + 1) = 3$: $|f(x) - 3| = 2|x - 1|$ 이므로 $\\delta = \\varepsilon/2$ 로 잡으면 됩니다.</p>
        <p><b>한쪽 극한.</b> 좌극한은 조건을 $a - \\delta < x < a$ 로, 우극한은 $a < x < a + \\delta$ 로 바꾼 것입니다. 정의에서 바로 "극한이 존재 $\\iff$ 좌극한과 우극한이 존재하고 같다"가 나옵니다.</p>` },
  ],
  practice: { count: 7, generators },
};
