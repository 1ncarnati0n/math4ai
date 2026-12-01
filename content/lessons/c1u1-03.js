// C1-U1 극한과 연속 · 레슨 3: 연속성과 불연속의 종류 (+ 중간값 정리)
// 카드형(2026-12-01): 이음새 숫자 → 이음새 맞추기 → 연속의 세 조건 → 불연속 세 종류 → 구간에서의 연속 → 중간값 정리 → 이분법.
// 범위: 한 점과 구간에서의 연속, 불연속 분류, 중간값 정리. 무한대 극한·점근선은 c1u1-04.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(6));
const pm = b => (b < 0 ? `- ${-b}` : `+ ${b}`);
const xp = b => (b ? `x ${pm(b)}` : 'x'); // "x + 3", "x - 2", 상수가 0이면 "x"

// ---------- 숫자로 먼저: 왼쪽 x², 오른쪽 2x + 1 ----------
const XL = [0.9, 0.99, 0.999], XR = [1.1, 1.01, 1.001];
const seamTable = `<table class="numtab">
  <tr><th>$x$ (왼쪽)</th>${XL.map(x => `<td>${x}</td>`).join('')}<th>$x$ (오른쪽)</th>${XR.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$x^2$</th>${XL.map(x => `<td>${num(x * x)}</td>`).join('')}<th>$2x + 1$</th>${XR.map(x => `<td>${num(2 * x + 1)}</td>`).join('')}</tr></table>`;

// 조각 함수 f(x) = x^2 (x<1), m x + b (x>=1). b를 조절해 이음새를 맞추는 탐험
function seamDraw(g, s) {
  const left = x => x * x, right = x => s.m * x + s.b;
  g.fn(left, COL.f, 2.5, null, g.X[0], 1 - 1e-9);
  g.fn(right, COL.f, 2.5, null, 1, g.X[1]);
  const L = 1, R = s.m + s.b;
  g.dot(1, L, COL.sec, 6, true);
  g.dot(1, R, COL.tan, 6);
  const ok = Math.abs(L - R) < 1e-9;
  return `${c(COL.sec, '좌극한 = 1')} · ${c(COL.tan, `우극한 = f(1) = ${fmt(R)}`)}<br>${ok ? '<i class="ic ok"></i><b>연속</b>: 이음새가 맞았습니다. 연필을 떼지 않고 그릴 수 있어요.' : `<i class="ic bad"></i>점프 크기 ${fmt(R - L)}: 불연속`}`;
}

// 불연속 세 종류
const DISC = {
  hole: { f: x => (x * x - 1) / (x - 1), y: [-1, 4], draw: g => { g.dot(1, 2, COL.f, 6, true); }, msg: '극한 2는 있는데 $f(1)$ 이 없습니다. 점 하나만 채우면 연속이 됩니다.' },
  jump: { f: x => (x < 1 ? x : x + 1.5), y: [-1, 4], draw: g => { g.dot(1, 1, COL.f, 6, true); g.dot(1, 2.5, COL.f, 6); }, msg: '좌극한 1, 우극한 2.5. 한 점을 고쳐서는 이을 수 없습니다.' },
  inf: { f: x => 1 / ((x - 1) * (x - 1)), y: [-1, 12], draw: () => {}, msg: '값이 한없이 커집니다. 수직 점근선 $x = 1$.' },
};
function discDraw(g, s) {
  const D = DISC[s.which];
  g.fn(D.f, COL.f, 2.5, null, g.X[0], 1 - 1e-6); g.fn(D.f, COL.f, 2.5, null, 1 + 1e-6, g.X[1]);
  g.vline(1);
  D.draw(g);
  return D.msg;
}

// 중간값 정리: 연속 곡선은 높이 k의 가로선을 반드시 가로지른다
const ivtF = x => 0.5 * x ** 3 - 1.5 * x + 1.2;
function ivtLineDraw(g, s) {
  const a = -2, b = 2, fa = ivtF(a), fb = ivtF(b);
  g.fn(ivtF, COL.gray, 1, [3, 3]);
  g.fn(ivtF, COL.f, 2.5, null, a, b);
  g.rect(a, Math.min(fa, fb), b - a, Math.abs(fb - fa), PAL.blueSoft);
  g.hline(s.k, COL.tan, 2, null);
  g.dot(a, fa, COL.f, 5); g.dot(b, fb, COL.f, 5);
  // k와 만나는 점 찾기(부호 변화). 격자점에서 정확히 0이면 이웃한 두 칸에서 함께 잡히므로 하나로 합친다
  const hits = [];
  for (let i = 0; i < 400; i++) {
    const x0 = a + (b - a) * i / 400, x1 = x0 + (b - a) / 400;
    const m = (x0 + x1) / 2, dup = hits.length && m - hits[hits.length - 1] < 1.5 * (b - a) / 400;
    if ((ivtF(x0) - s.k) * (ivtF(x1) - s.k) <= 0 && !dup) hits.push(m);
  }
  for (const x of hits) g.dot(x, s.k, COL.df, 6);
  const inside = s.k >= Math.min(fa, fb) && s.k <= Math.max(fa, fb);
  return `$f(-2) = ${fmt(fa)}$, $f(2) = ${fmt(fb)}$, ${c(COL.tan, `$k = ${fmt(s.k)}$`)}<br>
    ${inside ? `${c(COL.df, `만나는 점 ${hits.length}개`)}: $k$ 가 양 끝값 사이(${c(COL.tan, '옅은 띠')})에 있으면 적어도 하나는 반드시 있습니다.` : `$k$ 가 양 끝값 사이 밖에 있습니다. 만나는 점: ${hits.length}개 (보장되지 않음)`}`;
}

// 중간값 정리: 연속함수가 f(a)<0<f(b)이면 사이에 근이 있다. 이분법으로 찾기
function ivtDraw(g, s) {
  const f = x => x ** 3 - x - 1;
  g.fn(f, COL.f, 2.5);
  g.hline(0, COL.axis, 1, null);
  g.rect(s.lo, -6, s.hi - s.lo, 12, PAL.violetSoft);
  g.dot(s.lo, f(s.lo), COL.df, 6); g.dot(s.hi, f(s.hi), COL.ddf, 6);
  return `구간 [${fmt(s.lo, 5)}, ${fmt(s.hi, 5)}] (폭 ${fmt(s.hi - s.lo, 5)}) · ${c(COL.df, `f(왼끝) = ${fmt(f(s.lo))}`)} &lt; 0 &lt; ${c(COL.ddf, `f(오른끝) = ${fmt(f(s.hi))}`)}<br><span class="muted">부호가 바뀌는 구간 안에는 반드시 근이 있습니다.</span>`;
}

// 풀이 예제 1의 그래프: x² (x<1), 2x − 1 (x≥1)
function ex1Draw(g) {
  g.fn(x => x * x, COL.f, 2.5, null, g.X[0], 1);
  g.fn(x => 2 * x - 1, COL.f, 2.5, null, 1, g.X[1]);
  g.dot(1, 1, COL.tan, 6);
  return '$b = -1$ 이면 두 조각이 $(1, 1)$ 에서 이어집니다.';
}

// ---------- 연습 문제 ----------
const WHY = [
  ['$f(x) = |x|$ 는 $x = 0$ 에서 뾰족하게 꺾여 있다. 그래도 $x = 0$ 에서 연속인 이유는?',
    '$f(0) = 0$ 이 정의되고, 좌극한과 우극한이 모두 0이라 극한값과 함숫값이 같기 때문',
    ['꺾인 점은 정의역에서 빠지기 때문', '직선 두 개로 이루어진 함수는 항상 미분가능하기 때문', '$|x|$ 는 0에서 정의되지 않기 때문'],
    '연속은 "끊김 없음"이지 "매끄러움"이 아닙니다. 세 조건(함숫값 존재, 극한 존재, 둘이 같음)만 확인하면 되고, $|x|$ 는 모두 만족합니다. 꺾임은 다음 단원의 "미분가능성"에서 문제가 됩니다.'],
  ['$f(1) = -1$, $f(3) = 5$ 이고 $f$ 가 $[1, 3]$ 에서 연속이다. $f(c) = 2$ 인 $c$ 가 $(1, 3)$ 에 있다고 확신할 수 있는 이유는?',
    '연속함수는 양 끝값 사이의 모든 값을 지나며, 2는 −1과 5 사이에 있기 때문(중간값 정리)',
    ['2는 1과 3의 평균이기 때문', '모든 함수는 −1과 5 사이 값을 지나기 때문', '$f$ 가 증가함수이기 때문'],
    '중간값 정리는 연속성 하나만 요구합니다. 증가하는지, 몇 번 오르내리는지는 상관없습니다. 그래프가 끊기지 않고 높이 −1에서 5로 가려면 높이 2를 반드시 한 번은 지나야 합니다.'],
  ['$f(x) = \\dfrac{1}{x}$ 는 $f(-1) = -1 < 0 < 1 = f(1)$ 인데도 $(-1, 1)$ 에 근이 없다. 중간값 정리와 모순이 아닌 이유는?',
    '$f$ 가 $x = 0$ 에서 정의되지 않아 $[-1, 1]$ 에서 연속이 아니므로 정리의 조건을 만족하지 않기 때문',
    ['$1/x$ 는 사실 $x = 0$ 에서 근을 갖기 때문', '중간값 정리는 음수 값에는 쓰지 않기 때문', '구간의 길이가 2라서 너무 짧기 때문'],
    '중간값 정리의 조건은 "닫힌 구간 전체에서 연속"입니다. $1/x$ 는 $x = 0$ 에서 무한 불연속이라 그래프가 끊기고, 그 틈으로 0을 건너뜁니다.'],
  ['제거 가능한 불연속을 "제거 가능"이라고 부르는 이유는?',
    '극한이 존재하므로, 그 점의 함숫값 하나만 극한값으로 정해 주면 연속이 되기 때문',
    ['그 점을 정의역에서 빼면 되기 때문', '그래프의 한 조각을 지우면 되기 때문', '극한이 존재하지 않아 무시해도 되기 때문'],
    '구멍이나 엉뚱하게 찍힌 점은 극한값 $L$ 이 있는데 $f(a)$ 만 어긋난 경우입니다. $f(a) = L$ 로 다시 정하면 세 조건이 모두 맞습니다. 점프나 무한 불연속은 한 점을 고쳐서는 이을 수 없습니다.'],
];

const generators = [
  rng => { // 조각 함수가 연속이 되는 상수
    const a = randInt(rng, -2, 2), m = nonzero(rng), q = randInt(rng, -3, 3);
    // f(x) = x^2 + q (x < a), m x + k (x >= a). 연속이려면 a^2 + q = m a + k
    const k = a * a + q - m * a;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$f(x) = \\begin{cases} x^2${q ? ` ${pm(q)}` : ''} & x < ${a} \\\\ ${m === 1 ? '' : m === -1 ? '-' : m}x + k & x \\ge ${a} \\end{cases}$ 가 $x = ${a}$ 에서 연속이 되는 $k$ 는?`,
      hints: ['두 조각이 $x = ' + a + '$ 에서 같은 높이에서 만나야 합니다.', `$(${a})^2 + (${q}) = ${m}\\cdot(${a}) + k$`],
      solution: `$${a * a + q} = ${m * a} + k$ 이므로 $k = ${k}$`,
    };
  },
  rng => { // 불연속 종류 판별
    const cases = [
      { tex: '\\frac{x^2 - 4}{x - 2}\\ \\text{at}\\ x = 2', ans: 0 },
      { tex: '\\lfloor x \\rfloor\\ \\text{at}\\ x = 1', ans: 1 },
      { tex: '\\frac{1}{x - 3}\\ \\text{at}\\ x = 3', ans: 2 },
      { tex: '\\frac{x^2 - 9}{x + 3}\\ \\text{at}\\ x = -3', ans: 0 },
      { tex: '\\frac{|x|}{x}\\ \\text{at}\\ x = 0', ans: 1 },
      { tex: '\\frac{1}{x^2}\\ \\text{at}\\ x = 0', ans: 2 },
    ];
    const cs = pick(rng, cases);
    const choices = ['제거 가능한 불연속 (구멍)', '점프 불연속', '무한 불연속 (수직 점근선)'];
    return {
      kind: 'choice', choices, answer: String(cs.ans), expected: String(cs.ans),
      prompt: `$${cs.tex}$ 에서의 불연속은 어떤 종류인가?`,
      hints: ['극한이 존재하면 구멍, 좌우 극한이 유한하지만 다르면 점프, 값이 무한히 커지면 무한 불연속입니다.'],
      solution: choices[cs.ans],
    };
  },
  rng => { // 중간값 정리 구간
    const r = pick(rng, [1.3, 2.4, -0.6, 0.7, -1.8]);
    const f = x => (x - r) * (x * x + 1);
    const ints = [[-3, -2], [-2, -1], [-1, 0], [0, 1], [1, 2], [2, 3]];
    const k = ints.findIndex(([a, b]) => f(a) * f(b) < 0);
    const p = (x) => `${fmt(f(x), 2)}`;
    return {
      kind: 'choice', choices: ints.map(([a, b]) => `[${a}, ${b}]`), answer: String(k), expected: String(k),
      prompt: `연속함수 $f$의 값이 다음과 같다. 중간값 정리로 근이 있다고 <b>보장되는</b> 구간은?<br>
        <table class="result"><tr><th>$x$</th>${[-3, -2, -1, 0, 1, 2, 3].map(x => `<td>${x}</td>`).join('')}</tr><tr><th>$f(x)$</th>${[-3, -2, -1, 0, 1, 2, 3].map(x => `<td>${p(x)}</td>`).join('')}</tr></table>`,
      hints: ['양 끝값의 부호가 바뀌는 구간을 찾으세요.'],
      solution: `$f(${ints[k][0]})$ 과 $f(${ints[k][1]})$ 의 부호가 다르므로 그 사이에 $f(c) = 0$ 인 $c$가 있습니다.`,
    };
  },
  rng => { // 여러 단계: 제거 가능한 불연속 메우기
    const a = nonzero(rng, -4, 4);
    let b; do b = randInt(rng, -4, 4); while (b === a);
    const B = -(a + b), C = a * b, k = a - b;
    const numTex = `x^2 ${B ? (Math.abs(B) === 1 ? (B < 0 ? '- ' : '+ ') : pm(B)) + 'x' : ''} ${C ? pm(C) : ''}`;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$f(x) = \\begin{cases} \\dfrac{${numTex}}{x ${pm(-a)}} & x \\ne ${a} \\\\ k & x = ${a} \\end{cases}$ 가 모든 실수에서 연속이 되는 $k$ 는?`,
      hints: [
        `1단계: $x \\ne ${a}$ 인 곳은 분모가 0이 아닌 유리식이라 이미 연속입니다. $x = ${a}$ 만 확인하면 됩니다.`,
        `2단계: 연속이려면 $k = f(${a}) = \\lim_{x\\to ${a}} f(x)$ 여야 합니다. 분자를 인수분해하면 $(x ${pm(-a)})(${xp(-b)})$.`,
        `3단계: 약분한 $${xp(-b)}$ 에 $x = ${a}$ 를 대입하세요.`,
      ],
      solution: `$\\lim_{x\\to ${a}} f(x) = \\lim_{x\\to ${a}} ${b ? `(${xp(-b)})` : 'x'} = ${k}$. 함숫값을 이 극한과 같게 $k = ${k}$ 로 정하면 구멍이 메워져 연속이 됩니다.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['연속의 세 조건(함숫값, 극한, 둘이 같음)과 중간값 정리의 조건(닫힌 구간에서 연속)을 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u1-03',
  title: '연속성과 불연속의 종류',
  skill: 'c1u1.continuity',
  cards: [
    { tag: '생각해 보기', title: '연필을 떼지 않고 그리기',
      html: `<p>두 조각으로 된 함수가 있습니다. $x \\lt 1$ 에서는 포물선 $y = x^2$ 이고, $x \\ge 1$ 에서는 직선 $y = 2x + b$ 입니다.</p>
        <p>$b$ 를 아무렇게나 정하면 두 조각이 $x = 1$ 에서 어긋나 그래프가 툭 끊깁니다. $b$ 를 얼마로 하면 <b>연필을 종이에서 떼지 않고</b> 한 번에 그릴 수 있을까요? 짐작해 보세요.</p>` },

    { tag: '왜 필요한가', title: '끊기지 않는다는 것의 쓸모',
      html: `<p>"끊김 없이 이어진다"는 성질은 당연해 보이지만 미적분 곳곳에서 쓰입니다.</p>
        <p>첫째, 지난 레슨에서 다항식은 극한을 <b>그냥 대입</b>해서 구했습니다. 대입이 통하는 이유가 바로 이 성질입니다. 둘째, 끊기지 않는 함수의 값이 음수에서 양수로 바뀌었다면 그 사이 어딘가에서 반드시 0을 지납니다. 방정식을 직접 풀지 못해도 해가 있다는 것을 보장할 수 있습니다. 셋째, 다음 단원의 미분은 끊긴 곳에서는 할 수 없습니다.</p>
        <p>이번 레슨에서는 이 성질, ${term('연속', 'continuous')}을 극한의 언어로 정확히 정의하고, 연속이 깨지는 방식을 분류합니다.</p>` },

    { tag: '숫자로 먼저', title: '이음새 양쪽의 값',
      html: `<p>먼저 $b = 1$ 로 놓고 $x = 1$ 양쪽의 값을 계산해 보았습니다. 왼쪽은 $x^2$, 오른쪽은 $2x + 1$ 을 씁니다.</p>
        ${seamTable}
        <p>왼쪽 값은 0.81, 0.9801, 0.998001로 <b>1</b>을 향하고, 오른쪽 값은 3.2, 3.02, 3.002로 <b>3</b>을 향합니다. 좌극한 1, 우극한 3으로 서로 달라 높이 2만큼 점프가 생깁니다.</p>`,
      check: { kind: 'numeric', answer: -1, expected: '-1',
        prompt: '두 조각이 이어지려면 $b$ 는 얼마여야 할까요?',
        hint: '좌극한은 $1^2 = 1$ 입니다. 오른쪽 조각의 $x = 1$ 에서의 값 $2 \\cdot 1 + b$ 가 이와 같아야 합니다.',
        why: '$2 + b = 1$ 이므로 $b = -1$. 이때 오른쪽 조각은 $2x - 1$ 이 되고, $x = 1$ 에서 높이 1로 왼쪽 조각과 정확히 만납니다.' } },

    { tag: '직접 해 보기', title: '이음새 맞추기',
      html: `<p>이번에는 직선의 기울기 $m$ 도 바꿀 수 있습니다. ${c(COL.sec, '빈 점')}은 왼쪽 조각이 다가가는 높이(좌극한 1), ${c(COL.tan, '채워진 점')}은 오른쪽 조각의 시작점 $f(1) = m + b$ 입니다.</p>
        <p>두 점이 겹치게 $b$ 를 맞춰 보세요. $m$ 을 바꿀 때마다 맞는 $b$ 도 바뀝니다. $m$ 과 $b$ 사이에 어떤 규칙이 있나요?</p>`,
      mount: el => createGraph(el, { x: [-2, 3], y: [-2, 6], state: { m: 1, b: 2 },
        controls: '<label class="row">m <input type="range" min="-2" max="3" step="0.5" data-s="m"><b data-out="m"></b></label><label class="row">b <input type="range" min="-3" max="4" step="0.5" data-s="b"><b data-out="b"></b></label>', draw: seamDraw }) },

    { tag: '일반화', title: '연속의 세 조건',
      html: `<p>"끊김이 없다"를 극한으로 말하면 "<b>다가가는 값과 실제 값이 같다</b>"입니다. 함수 $f$ 가 $x = a$ 에서 연속이라는 것은 다음 식이 성립한다는 뜻입니다.</p>
        <p class="big-idea">$$\\lim_{x\\to a} f(x) = f(a)$$</p>
        <p>이 짧은 식에는 사실 조건이 세 개 들어 있습니다. 하나씩 펼쳐 봅시다.</p>`,
      steps: [
        '<b>① $f(a)$ 가 정의된다.</b> 그 점에 실제로 점이 찍혀 있어야 합니다. 구멍이 있으면 여기서 실패합니다.',
        '<b>② $\\lim_{x\\to a} f(x)$ 가 존재한다.</b> 좌극한과 우극한이 같아야 합니다. 점프가 있거나 값이 무한히 커지면 여기서 실패합니다.',
        '<b>③ 둘이 같다.</b> 다가가는 높이와 찍힌 점의 높이가 일치해야 합니다. 점이 엉뚱한 곳에 찍혀 있으면 여기서 실패합니다.',
        '세 조건이 모두 맞으면 그래프는 $x = a$ 에서 끊기지 않습니다. 그리고 이때는 극한을 구할 때 <b>그냥 대입</b>해도 됩니다. 극한값이 곧 함숫값이기 때문입니다.',
      ] },

    { tag: '일반화', title: '대입이 통하는 함수들',
      html: `<p>다행히 우리가 자주 쓰는 함수는 대부분 정의된 모든 곳에서 연속입니다. 다항식은 모든 실수에서 연속이고, 유리함수는 분모가 0이 아닌 모든 곳에서 연속입니다. $\\sqrt x$, $\\sin x$, $\\cos x$, $e^x$, $\\ln x$ 도 정의역 안에서 연속입니다.</p>
        <p>또한 연속함수끼리 더하고, 빼고, 곱하고, (분모가 0이 아닐 때) 나누어도 연속입니다. 극한 법칙을 그대로 쓰면 바로 나오는 결과입니다. 그래서 $\\dfrac{x^2 + \\sin x}{e^x}$ 같은 식도 어디서나 대입해 극한을 구할 수 있습니다.</p>
        <p>그러니 실제로 불연속을 걱정해야 하는 곳은 분모가 0이 되는 점과 조각 함수의 이음새 정도입니다.</p>` },

    { tag: '일반화', title: '불연속의 세 종류',
      html: `<p>세 조건 중 어느 것이 깨지느냐에 따라 불연속을 세 가지로 나눕니다. 모양을 바꿔 가며 보세요.</p>
        <p><b>${term('제거 가능한 불연속', 'removable discontinuity')}</b>: 극한은 있는데 함숫값이 없거나 다릅니다(구멍). 그 점 하나만 고치면 연속이 됩니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 3], y: [-1, 4], width: 460, height: 280, state: { which: 'hole' },
        controls: '<label class="row">종류 <select data-s="which"><option value="hole">제거 가능(구멍)</option><option value="jump">점프</option><option value="inf">무한</option></select></label>',
        view: s => ({ x: [-1, 3], y: DISC[s.which].y }), draw: discDraw }) },

    { tag: '일반화', title: '점프 불연속과 무한 불연속',
      html: `<p>앞 카드의 그림에서 "점프"와 "무한"을 고르면 나머지 두 종류가 보입니다.</p>
        <p><b>${term('점프 불연속', 'jump discontinuity')}</b>: 좌극한과 우극한이 각각 유한하지만 서로 다릅니다. 한 점을 고쳐서는 이을 수 없습니다.</p>
        <p><b>${term('무한 불연속', 'infinite discontinuity')}</b>: 값이 $\\pm\\infty$ 로 커집니다. 그래프에 수직 점근선이 생깁니다.</p>`,
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['제거 가능한 불연속', '점프 불연속', '무한 불연속', '연속이다'],
        prompt: '$f(x) = \\dfrac{x^2 - 4}{x - 2}$ 는 $x = 2$ 에서 어떤 불연속인가?',
        hint: '$x = 2$ 근처에서 약분하면 어떤 식이 되나요? 극한은 존재하나요?',
        why: '$x \\ne 2$ 이면 $f(x) = x + 2$ 이므로 극한은 4로 존재합니다. 하지만 $f(2)$ 는 정의되지 않으므로 조건 ①이 깨진 구멍입니다. $f(2) = 4$ 로 정해 주면 연속이 되므로 제거 가능한 불연속입니다.' } },

    { tag: '일반화', title: '구간에서의 연속',
      html: `<p>한 점에서의 연속을 정했으니, 구간 전체로 넓힙니다. 열린 구간 $(a, b)$ 의 모든 점에서 연속이면 "$(a, b)$ 에서 연속"이라고 합니다.</p>
        <p>닫힌 구간 $[a, b]$ 는 끝점이 문제입니다. 왼쪽 끝 $a$ 에서는 $a$ 보다 작은 쪽을 볼 필요가 없으므로 <b>우극한만</b> $f(a)$ 와 같으면 되고, 오른쪽 끝 $b$ 에서는 <b>좌극한만</b> $f(b)$ 와 같으면 됩니다.</p>
        <p>예를 들어 $\\sqrt x$ 는 $x \\lt 0$ 에서 정의되지 않지만, $x \\to 0^+$ 일 때 $\\sqrt x \\to 0 = \\sqrt0$ 이므로 $[0, \\infty)$ 에서 연속입니다. 반면 $\\frac1x$ 는 $x = 0$ 을 품은 구간 $[-1, 1]$ 에서는 연속이 아닙니다.</p>` },

    { tag: '일반화', title: '중간값 정리',
      html: `<p>구간에서 연속인 함수에는 강력한 성질이 있습니다. ${term('중간값 정리', 'intermediate value theorem')}는 이렇게 말합니다. "$f$ 가 닫힌 구간 $[a, b]$ 에서 연속이고 $k$ 가 $f(a)$ 와 $f(b)$ 사이의 값이면, $f(c) = k$ 인 $c$ 가 $[a, b]$ 안에 적어도 하나 있다."</p>
        <p>그래프로 보면 당연합니다. 끊기지 않는 곡선이 높이 $f(a)$ 에서 출발해 높이 $f(b)$ 에 도착하려면, 그 사이의 모든 높이를 한 번은 지나야 합니다. 다음 카드에서 그림으로 확인해 봅시다.</p>` },

    { tag: '일반화', title: '중간값 정리를 그림으로',
      html: `<p>슬라이더로 ${c(COL.tan, '가로선')}의 높이 $k$ 를 바꿔 보며 ${c(COL.df, '만나는 점')}이 항상 생기는지 보세요. 두 개 이상 생길 수도 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 2.5], y: [-2, 4], width: 460, height: 300, state: { k: 1 },
        controls: '<label class="row">k <input type="range" min="-1.5" max="3.5" step="0.05" data-s="k"><b data-out="k"></b></label>', draw: ivtLineDraw }) },

    { tag: '직접 해 보기', title: '중간값 정리로 근 찾기: 이분법',
      html: `<p>$f(x) = x^3 - x - 1$ 은 연속이고 $f(1) = -1 \\lt 0$, $f(2) = 5 \\gt 0$ 이므로, 중간값 정리를 $k = 0$ 에 쓰면 $[1, 2]$ 에 근이 있습니다.</p>
        <p><b>반으로 나누기</b>를 누를 때마다 가운데 점의 부호를 보고 ${c(COL.df, '음수인 끝')}과 ${c(COL.ddf, '양수인 끝')}이 유지되도록 절반만 남깁니다.</p>`,
      mount: el => createGraph(el, { x: [0, 2.5], y: [-3, 6], state: { lo: 1, hi: 2 }, controls: '<button data-act="half">반으로 나누기</button><button data-act="reset">처음으로</button>', draw: ivtDraw,
        actions: {
          half: api => { const s = api.state, f = x => x ** 3 - x - 1, m = (s.lo + s.hi) / 2; if (f(m) < 0) s.lo = m; else s.hi = m; api.redraw(); },
          reset: api => { api.state.lo = 1; api.state.hi = 2; api.redraw(); },
        } }) },

    { tag: '직접 해 보기', title: '이분법을 손으로 두 번',
      html: `<p>앞 카드처럼 부호가 바뀌는 구간을 절반씩 줄여 근을 실제로 찾는 방법을 ${term('이분법', 'bisection method')}이라고 합니다. 손으로 따라가 봅시다. $f(x) = x^3 - x - 1$, 시작 구간은 $[1, 2]$ 이고, 가운데 점의 부호가 음수이면 그 점이 새 왼쪽 끝, 양수이면 새 오른쪽 끝이 됩니다.</p>`,
      check: { kind: 'numeric', answer: 1.25, tol: 1e-9, expected: '1.25',
        prompt: '$[1, 2]$ 에서 시작해 두 번 반으로 나누면 구간은 $[\\,?\\,, 1.5]$ 가 됩니다. 왼쪽 끝은?',
        hint: '첫 번째: $f(1.5) = 0.875 \\gt 0$ 이므로 $[1, 1.5]$. 두 번째 가운데 점은 1.25입니다. $f(1.25)$ 의 부호는?',
        why: '$f(1.25) = 1.953125 - 1.25 - 1 = -0.296875 \\lt 0$ 이므로 1.25가 새 왼쪽 끝이 되어 $[1.25, 1.5]$ 입니다. 한 번 나눌 때마다 폭이 절반이 되니, 10번이면 폭이 약 $\\frac{1}{1000}$ 로 줄어듭니다. 실제 근은 약 1.3247입니다.' } },

    { tag: '흔한 오해', title: '연속에 대한 오해',
      html: `<div class="note warn"><b>오해 1. "연속이면 매끄럽다"</b>
          $|x|$ 는 $x = 0$ 에서 뾰족하게 꺾이지만 끊기지 않았으므로 연속입니다. 연속은 "끊김 없음"만 요구합니다. 꺾인 점은 다음 단원에서 "미분 불가능"이라는 다른 문제로 다룹니다.</div>
        <div class="note warn"><b>오해 2. "$\\frac1x$ 는 불연속 함수다"</b>
          $\\frac1x$ 는 정의역(0을 뺀 모든 실수)의 모든 점에서 연속입니다. $x = 0$ 은 애초에 정의역에 없습니다. 다만 0을 품은 구간에서는 연속이 아니므로 그런 구간에 중간값 정리를 쓸 수 없습니다.</div>` },

    { tag: '흔한 오해', title: '중간값 정리에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "양 끝의 부호가 같으면 근이 없다"</b>
          중간값 정리는 한 방향만 말합니다. $f(x) = x^2 - 1$ 은 $f(-2) = 3$, $f(2) = 3$ 으로 부호가 같지만 $x = \\pm1$ 에서 근이 두 개 있습니다. 부호가 같으면 "보장이 안 될" 뿐입니다.</div>
        <div class="note warn"><b>오해 4. "중간값 정리는 근이 어디 있는지, 몇 개인지 알려 준다"</b>
          정리는 "적어도 하나 있다"는 것만 보장합니다. 위치는 이분법처럼 직접 좁혀 가야 알 수 있고, 개수는 알려 주지 않습니다. 앞의 그래프에서 가로선과 세 번 만나는 경우도 있었습니다.</div>` },

    { tag: '풀이 예제', title: '조각 함수를 연속으로 만들기',
      html: '<p>문제: $f(x) = \\begin{cases} x^2 & x \\lt 1 \\\\ 2x + b & x \\ge 1 \\end{cases}$ 가 모든 실수에서 연속이 되는 $b$ 를 구하라. (처음 질문입니다.)</p>',
      steps: [
        '각 조각은 다항식이라 자기 구간 안에서는 연속입니다. 확인할 곳은 이음새 $x = 1$ 하나뿐입니다.',
        '조건 ①: $f(1) = 2 \\cdot 1 + b = 2 + b$ 로 정의됩니다.',
        '조건 ②: 좌극한 $\\lim_{x\\to1^-} x^2 = 1$, 우극한 $\\lim_{x\\to1^+} (2x + b) = 2 + b$. 극한이 존재하려면 $1 = 2 + b$.',
        '조건 ③: 우극한과 $f(1)$ 은 같은 식이라 자동으로 같습니다. 따라서 $b = -1$.',
      ],
      mount: el => createGraph(el, { x: [-2, 3], y: [-1, 5], width: 420, height: 260, draw: ex1Draw }) },

    { tag: '풀이 예제', title: '방정식에 해가 있음을 보이기',
      html: '<p>문제: 방정식 $x^3 + x = 3$ 이 1과 2 사이에 해를 가짐을 보여라.</p>',
      steps: [
        '$f(x) = x^3 + x - 3$ 으로 놓으면 방정식의 해는 $f(x) = 0$ 인 $x$ 입니다.',
        '$f$ 는 다항식이므로 $[1, 2]$ 에서 연속입니다. 중간값 정리의 조건이 맞습니다.',
        '양 끝값: $f(1) = 1 + 1 - 3 = -1 \\lt 0$, $f(2) = 8 + 2 - 3 = 7 \\gt 0$.',
        '0은 −1과 7 사이에 있으므로 $f(c) = 0$ 인 $c$ 가 $(1, 2)$ 에 있습니다. 즉 방정식의 해가 있습니다.',
        '더 좁히기: $f(1.5) = 1.875 \\gt 0$ 이므로 해는 $(1, 1.5)$ 에, $f(1.25) = 0.203125 \\gt 0$ 이므로 $(1, 1.25)$ 에 있습니다.',
      ] },
  ],
  extras: [
    { kind: 'rigor', title: '연속의 ε-δ 정의와 중간값 정리',
      html: `<p>$f$가 $a$에서 연속 $\\iff \\forall\\varepsilon > 0\\ \\exists\\delta > 0:\\ |x - a| < \\delta \\Rightarrow |f(x) - f(a)| < \\varepsilon$. (극한의 정의에서 $0 < |x - a|$ 조건이 빠지고 $L$ 자리에 $f(a)$가 들어갔습니다.)</p>
        <p>중간값 정리는 실수의 <b>완비성</b>(빈틈이 없음)에 기대고 있습니다. 증명 개요: $S = \\{x \\in [a, b] : f(x) < k\\}$ 의 상한 $c$를 잡으면, 연속성 때문에 $f(c) < k$ 도 $f(c) > k$ 도 모순이 되어 $f(c) = k$ 입니다. 유리수만 있는 세계에서는 $x^2 - 2$ 가 부호를 바꿔도 근이 없으므로 이 정리가 실패합니다.</p>
        <p><b>이분법의 오차.</b> $n$ 번 나누면 구간 폭이 $\\frac{b - a}{2^n}$ 이므로, 근과 구간 가운데 점의 거리는 $\\frac{b - a}{2^{n+1}}$ 이하입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
