// C1-U5 함수 분석 · 레슨 4: 최적화 문제 (AI★)
// 카드형(2026-12-01). 생각해 보기(상자) → 숫자로 먼저 → 직접 해 보기 → 일반화(풀이 단계, 목적함수·제약) → 유도(상자) → 열린 구간의 판정 → 흔한 오해 → 풀이 예제 → AI 연결(최소제곱, 최대 가능도).
// 범위: 한 변수로 줄여 미분으로 푸는 문제까지. 식으로 풀 수 없을 때의 경사하강법은 c1u5-05.
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };

const S = 12, V = x => x * (S - 2 * x) ** 2;

/** 정사각형 종이(한 변 S)의 네 귀퉁이에서 x × x 를 잘라 낸 전개도 */
function sheetDraw(g, x) {
  g.rect(0, 0, S, S, PAL.inkSoft, COL.f);
  for (const [cx, cy] of [[0, 0], [S - x, 0], [0, S - x], [S - x, S - x]]) g.rect(cx, cy, x, x, PAL.orangeSoft, COL.df);
  g.rect(x, x, S - 2 * x, S - 2 * x, PAL.blueSoft);
  for (const t of [x, S - x]) { g.segment(t, x, t, S - x, COL.ink, 1, [4, 3]); g.segment(x, t, S - x, t, COL.ink, 1, [4, 3]); }
  g.text(S / 2 - 1.2, S / 2, `밑면 ${fmt(S - 2 * x, 2)}`, COL.tan, 12);
  g.text(-0.6, x / 2 - 0.6, `x`, COL.df, 12);
}

// ---------- 숫자로 먼저: 상자 부피 표 ----------
const XS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
const VMAX = Math.max(...XS.map(V));
const numTable = `<table class="numtab">
  <tr><th>자르는 길이 $x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>밑면 한 변 $12 - 2x$</th>${XS.map(x => `<td>${12 - 2 * x}</td>`).join('')}</tr>
  <tr><th>부피 $V(x)$</th>${XS.map(x => `<td>${V(x) === VMAX ? c(COL.tan, `<b>${V(x)}</b>`) : V(x)}</td>`).join('')}</tr></table>`;

// ---------- 직사각형: 둘레 20 ----------
const A = x => x * (10 - x);
function rectDraw(g, s) {
  const x = s.x, y = 10 - x;
  g.fn(A, COL.f, 2.5, null, 0, 10);
  g.segment(x, 0, x, A(x), COL.tan, 1.5, [4, 3]);
  g.dot(x, A(x), COL.tan, 6);
  g.dot(5, 25, COL.sec, 5, true); g.text(5, 25, '최대', COL.sec, 12);
  return `가로 $x = ${fmt(x, 2)}$, 세로 $y = 10 - x = ${fmt(y, 2)}$<br>${c(COL.tan, `넓이 $A(x) = x(10 - x) = ${fmt(A(x), 2)}$`)}`;
}

// ---------- x + 9/x ----------
const h9 = x => x + 9 / x;

// ---------- 풀이 예제: 캔, 거리 ----------
const Scan = r => 2 * Math.PI * r * r + 32 * Math.PI / r; // 부피 16π
const sq = x => Math.sqrt(Math.max(0, x));
function distDraw(g, s) {
  const x = s.points.p.x, y = sq(x);
  g.fn(sq, COL.f, 2.5, null, 0, g.X[1]);
  g.segment(3, 0, x, y, COL.df, 2);
  g.dot(3, 0, COL.sec, 6); g.text(3, 0, '(3, 0)', COL.sec, 12);
  g.dot(2.5, sq(2.5), COL.tan, 5, true);
  const D2 = (x - 3) ** 2 + x;
  return `점 $(${fmt(x, 2)}, ${fmt(y, 3)})$ · ${c(COL.df, `거리 $= ${fmt(Math.sqrt(D2), 4)}$`)} · 거리의 제곱 $= ${fmt(D2, 4)}$<br><span class="muted">빈 점이 미분으로 구한 가장 가까운 점입니다.</span>`;
}

// ---------- AI 연결: 최소제곱 ----------
const DX = [1, 2, 3, 4], DY = [2, 3, 7, 8];
const SXY = DX.reduce((a, x, i) => a + x * DY[i], 0), SXX = DX.reduce((a, x) => a + x * x, 0), WSTAR = SXY / SXX;
const E = w => DX.reduce((a, x, i) => a + (DY[i] - w * x) ** 2, 0);
function lsDraw(g, s) {
  const w = s.w;
  g.line(0, 0, w, COL.tan, 2);
  DX.forEach((x, i) => { g.segment(x, DY[i], x, w * x, COL.df, 2); g.dot(x, DY[i], COL.f, 5); });
  return `${c(COL.tan, `직선 $y = ${fmt(w, 3)}x$`)} · ${c(COL.df, '잔차')} 제곱합 $E(w) = ${fmt(E(w), 4)}$<br><span class="muted">$E$ 가 가장 작아지는 $w$ 를 슬라이더로 찾아보세요.</span>`;
}

const WHY = [ // "왜?" 개념 문제
  ['최적화 문제에서 변수가 두 개일 때 제약식을 써서 변수 하나를 없애는 이유는?',
    '한 변수 함수로 만들어야 지금까지 배운 미분(임계점, 닫힌 구간 방법)을 그대로 쓸 수 있기 때문',
    ['제약식이 목적함수보다 중요하기 때문', '변수가 두 개면 최댓값이 존재하지 않기 때문', '제약식을 미분하면 답이 바로 나오기 때문'],
    '이 단원의 도구는 모두 한 변수 함수 $f(x)$ 에 대한 것입니다. 둘레가 정해진 직사각형이라면 $y = 10 - x$ 로 바꿔 넣어 $A(x) = x(10 - x)$ 라는 한 변수 함수로 만든 뒤 미분합니다.'],
  ['거리 $\\sqrt{(x - 3)^2 + x}$ 를 최소화하는 대신 그 제곱 $(x - 3)^2 + x$ 를 최소화해도 되는 이유는?',
    '거리는 0 이상이고 제곱은 0 이상에서 증가함수라, 거리가 가장 작은 곳에서 제곱도 가장 작기 때문',
    ['제곱하면 값이 커져 계산이 정확해지기 때문', '거리는 미분할 수 없기 때문', '제곱하면 최솟값 자체가 같아지기 때문'],
    '$t \\ge 0$ 에서 $t^2$ 은 증가하므로 크기 순서를 바꾸지 않습니다. 최솟값을 주는 <b>위치</b>는 같고, 최솟값 자체는 제곱근을 씌워 되돌립니다.'],
  ['가능도 $L(p)$ 대신 로그 가능도 $\\ln L(p)$ 를 최대화해도 같은 $p$ 를 얻는 이유는?',
    '$\\ln$ 은 증가함수라 값의 크기 순서를 보존하므로, 가장 큰 곳의 위치가 바뀌지 않기 때문',
    ['로그를 취하면 함수가 볼록해지기 때문', '$\\ln L(p)$ 의 최댓값이 $L(p)$ 의 최댓값과 같기 때문', '로그를 취하면 $p$ 가 정수가 되기 때문'],
    '$L(p_1) \\lt L(p_2) \\iff \\ln L(p_1) \\lt \\ln L(p_2)$. 순서가 같으니 최댓값의 위치가 같습니다. 로그는 곱을 합으로 바꿔 미분을 쉽게 해 줄 뿐입니다.'],
  ['정의역이 열린 구간일 때 "임계점이 하나뿐이고 그곳이 극대"이면 최댓값이라고 결론 내릴 수 있는 이유는?',
    '다른 곳에 더 높은 점이 있다면 그 사이에 또 다른 극소(임계점)가 생겨야 해서 "하나뿐"에 모순이기 때문',
    ['열린 구간에서는 극대가 언제나 최대이기 때문', '열린 구간에는 끝점이 없어 비교할 대상이 없기 때문', '임계점이 하나면 함수가 2차 함수이기 때문'],
    '극대 $c$ 에서 내려갔다가 더 높은 점 $d$ 로 다시 올라가려면 그 사이에 골짜기가 있어야 하고, 그 골짜기 바닥은 또 하나의 임계점입니다. 임계점이 하나뿐이라는 가정과 모순입니다.'],
];

const generators = [
  rng => { // 상자: 자를 길이
    const k = randInt(rng, 1, 5), s = 6 * k;
    return {
      kind: 'numeric', answer: k, tol: 1e-6, expected: String(k),
      prompt: `한 변이 ${s} cm 인 정사각형 종이의 네 귀퉁이에서 한 변 $x$ 인 정사각형을 잘라 내고 접어 뚜껑 없는 상자를 만듭니다. 부피가 최대가 되는 $x$ 는?`,
      hints: [`$V(x) = x(${s} - 2x)^2$, $0 < x < ${s / 2}$`, `$V'(x) = (${s} - 2x)(${s} - 6x) = 0$`],
      solution: `$V'(x) = (${s} - 2x)(${s} - 6x)$ 이므로 정의역 안의 임계점은 $x = ${k}$. 끝점에서 $V = 0$ 이므로 최대는 $x = ${k}$, $V = ${16 * k ** 3}$ cm³.`,
    };
  },
  rng => { // 강가의 울타리
    const L = pick(rng, [40, 60, 80, 100, 120]), A = L * L / 8;
    return {
      kind: 'numeric', answer: A, tol: 1e-6, expected: String(A),
      prompt: `강가에 직사각형 목장을 만듭니다. 강 쪽에는 울타리가 필요 없고 나머지 세 변에 울타리 ${L} m 를 모두 씁니다. 목장의 최대 넓이는? <span class="muted">(m²)</span>`,
      hints: [`강에 수직인 변을 $x$ 라 하면 강과 나란한 변은 $${L} - 2x$, 넓이 $A(x) = x(${L} - 2x)$`, `$A'(x) = ${L} - 4x = 0$`],
      solution: `$x = ${L / 4}$, 나란한 변 $${L / 2}$, 넓이 $${L / 4}\\cdot ${L / 2} = ${A}$ m²`,
    };
  },
  rng => { // x + k/x 최소
    const r = randInt(rng, 1, 6), k = r * r, ans = 2 * r;
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `$x > 0$ 에서 $f(x) = x + \\dfrac{${k}}{x}$ 의 최솟값은?`,
      hints: [`$f'(x) = 1 - \\dfrac{${k}}{x^2}$`, `$x > 0$ 에서 $f' = 0$ 인 점은 $x = ${r}$ 하나이고, 그 앞뒤로 부호가 $- \\to +$`],
      solution: `$x = ${r}$ 에서 $f = ${r} + ${k}/${r} = ${ans}$. 임계점이 하나뿐이고 극소이므로 최솟값입니다.`,
    };
  },
  rng => { // 최대 가능도 추정
    const n = pick(rng, [5, 8, 10, 20]), h = randInt(rng, 1, n - 1), p = h / n;
    const pw = (b, e) => (e === 1 ? b : `${b}^{${e}}`), k1 = k => (k === 1 ? '' : k); // 지수·계수 1은 생략
    return {
      kind: 'numeric', answer: p, tol: 1e-3, expected: String(p), check: s => Math.abs(num(s) - p) < 1e-3,
      prompt: `동전을 ${n}번 던져 앞면이 ${h}번 나왔습니다. 앞면 확률 $p$ 의 가능도 $L(p) = ${pw('p', h)}${pw('(1 - p)', n - h)}$ 를 최대로 만드는 $p$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['곱을 미분하는 대신 로그를 취하세요: $\\ell(p) = \\ln L(p)$ 는 같은 곳에서 최대입니다.', `$\\ell'(p) = \\dfrac{${h}}{p} - \\dfrac{${n - h}}{1 - p} = 0$`],
      solution: `$${k1(h)}(1 - p) = ${k1(n - h)}p \\Rightarrow p = \\dfrac{${h}}{${n}} = ${fmt(p, 4)}$. 관찰한 비율 그대로가 최대 가능도 추정값입니다.`,
    };
  },
  rng => { // 목적함수와 제약 고르기
    const cases = [
      { q: '둘레가 $P$ 로 정해진 직사각형의 넓이를 최대로', choices: ['목적 $A = xy$, 제약 $2x + 2y = P$', '목적 $P = 2x + 2y$, 제약 $A = xy$', '목적 $A = x + y$, 제약 $xy = P$'] },
      { q: '부피가 $V$ 로 정해진 원기둥 캔의 겉넓이를 최소로', choices: ['목적 $S = 2\\pi r^2 + 2\\pi rh$, 제약 $\\pi r^2h = V$', '목적 $V = \\pi r^2 h$, 제약 $S = 2\\pi r^2 + 2\\pi rh$', '목적 $S = \\pi r^2 h$, 제약 $2\\pi r + h = V$'] },
      { q: '데이터 $(x_i, y_i)$ 에 직선 $y = wx$ 를 가장 잘 맞추도록', free: true, choices: ['목적 $E(w) = \\sum_i (y_i - wx_i)^2$ 최소, 제약 없음', '목적 $E(w) = \\sum_i (y_i - wx_i)$ 최소, 제약 없음', '목적 $w = \\sum_i y_i$, 제약 $\\sum_i x_i = 1$'] },
    ];
    const c = pick(rng, cases);
    const sh = randInt(rng, 0, 2), ch = [0, 1, 2].map(i => c.choices[(i + sh) % 3]), ans = (3 - sh) % 3;
    return {
      kind: 'choice', choices: ch, answer: String(ans), expected: String(ans),
      prompt: `${c.q} 만드는 문제를 식으로 옮긴 것으로 알맞은 것은?`,
      hints: ['"최대로/최소로" 만들 양이 목적함수, "정해진" 양이 제약입니다.'],
      solution: `${c.choices[0]}. ${c.free ? '변수가 $w$ 하나뿐이라 제약 없이 $E(w)$ 를 바로 미분합니다.' : '제약식으로 변수 하나를 없애 목적함수를 한 변수 함수로 만든 뒤 미분합니다.'}`,
    };
  },
  rng => { // 그림 조작: 최대 부피
    const k = randInt(rng, 1, 4), s = 6 * k, Vk = x => x * (s - 2 * x) ** 2, M = 16 * k ** 3;
    return {
      kind: 'manipulate',
      prompt: `한 변 ${s} 인 종이로 만든 상자의 부피 $V(x) = x(${s} - 2x)^2$ 그래프입니다. 점을 끌어 부피가 <b>최대</b>인 $x$ 에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-0.2 * k, 3.3 * k], y: [-0.12 * M, 1.2 * M],
        points: [{ id: 'x', x: 2.4 * k, color: COL.ink, draggable: true, on: Vk, min: 0, max: 3 * k, snap: 0.05 }],
        draw: (g, st) => { g.fn(Vk, COL.f, 2.5, null, 0, 3 * k); g.tangent(Vk, st.points.x.x, COL.tan, 1.5); return `x = ${fmt(st.points.x.x, 2)} · V = ${fmt(Vk(st.points.x.x), 1)} · V′ = ${fmt(dfdx(Vk, st.points.x.x), 1)}`; } }),
      check: api => Math.abs(api.get().x - k) < 0.06,
      expected: { get: () => ({ x: k }) },
      hints: ['접선이 수평이 되는 봉우리를 찾으세요.', `$V'(x) = (${s} - 2x)(${s} - 6x)$`],
      solution: `$x = ${s}/6 = ${k}$ 에서 $V = ${M}$ 으로 최대입니다.`,
    };
  },
  rng => { // 여러 단계: 칸막이가 있는 목장
    const L = pick(rng, [60, 120, 240]), x = L / 6, y = L / 4, ans = x * y;
    return {
      kind: 'numeric', answer: ans, tol: 1e-6, expected: String(ans),
      prompt: `울타리 ${L} m 로 직사각형 목장을 둘러싸고, 가운데에 한 변과 나란한 칸막이 하나를 세워 두 칸으로 나눕니다. 칸막이도 같은 울타리 ${L} m 중 일부로 만듭니다. 전체 넓이의 최댓값은? <span class="muted">(m²)</span>`,
      hints: [
        '1단계: 칸막이와 나란한 변의 길이를 $x$, 다른 변을 $y$ 라 하면 길이 $x$ 인 울타리가 3개, $y$ 인 울타리가 2개입니다.',
        `2단계: 제약 $3x + 2y = ${L}$ 에서 $y = \\dfrac{${L} - 3x}{2}$. 목적함수 $A(x) = x\\cdot\\dfrac{${L} - 3x}{2}$, 정의역 $0 \\lt x \\lt ${L / 3}$.`,
        `3단계: $A'(x) = \\dfrac{${L} - 6x}{2} = 0$ 에서 $x = ${x}$. 임계점이 하나뿐이고 극대이므로 최대입니다.`,
      ],
      solution: `$x = ${x}$, $y = \\dfrac{${L} - ${3 * x}}{2} = ${y}$, 최대 넓이 $${x}\\times${y} = ${ans}$ m².`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['증가함수를 씌우면 크기 순서가 바뀌지 않는다는 점, 그리고 한 변수 함수로 줄인다는 목표를 떠올리세요.'], solution: why };
  },
];

export default {
  id: 'c1u5-04',
  title: '최적화 문제',
  skill: 'c1u5.optimization',
  cards: [
    { tag: '생각해 보기', title: '가장 큰 상자를 접으려면',
      html: `<p>한 변이 12 cm 인 정사각형 종이가 있습니다. 네 귀퉁이에서 같은 크기의 정사각형을 잘라 내고 옆면을 접어 올리면 뚜껑 없는 상자가 됩니다.</p>
        <p>조금만 잘라 내면 바닥은 넓지만 높이가 낮은 납작한 상자가 되고, 많이 잘라 내면 높이는 높지만 바닥이 좁아집니다. 부피가 가장 큰 상자를 만들려면 몇 cm 를 잘라야 할까요? 1? 2? 3? 먼저 짐작해 보세요.</p>` },

    { tag: '왜 필요한가', title: '최적화는 맞바꾸기의 문제',
      html: `<p>상자 문제의 핵심은 <b>맞바꾸기</b>입니다. 높이를 얻으면 바닥을 잃습니다. 하나를 늘리면 다른 하나가 줄어드는 상황에서 가장 좋은 균형점을 찾는 문제를 ${term('최적화', 'optimization')} 문제라고 합니다.</p>
        <p>세상의 많은 문제가 이런 모양입니다. 재료를 아끼면서 용량은 크게, 비용은 낮추면서 품질은 높게. 그리고 머신러닝도 그렇습니다. 모델이 훈련 데이터에 너무 맞추면 새 데이터에서 틀리고, 너무 덜 맞추면 둘 다 틀립니다. 이번 레슨은 레슨 1~3의 도구로 이런 문제를 푸는 일반적인 절차를 세웁니다.</p>` },

    { tag: '숫자로 먼저', title: '몇 가지 길이로 계산해 보기',
      html: `<p>자르는 길이를 $x$ 라 하면 상자의 높이는 $x$, 바닥은 한 변이 $12 - 2x$ 인 정사각형입니다. 그래서 부피는 $V(x) = x(12 - 2x)^2$ 입니다. 여러 $x$ 에 대해 계산했습니다.</p>
        ${numTable}
        <p>부피는 $x$ 가 커지면서 늘다가 $x = 2$ 근처에서 ${c(COL.tan, '가장 크고')} 다시 줄어듭니다. 하지만 표만으로는 2가 정확한 답인지, 1.9나 2.1이 더 나은지 알 수 없습니다. 레슨 3에서 본 표의 한계입니다.</p>` },

    { tag: '직접 해 보기', title: '상자 부피 실험',
      html: `<p>오른쪽 부피 그래프의 점(또는 슬라이더)으로 자르는 길이 $x$ 를 바꾸면 왼쪽 전개도가 따라 바뀝니다. ${c(COL.df, '귀퉁이 정사각형')}을 잘라 내고 점선을 따라 접으면 높이 $x$, ${c(COL.tan, '밑면')} $(12 - 2x)^2$ 인 상자가 됩니다.</p>
        <p>부피가 가장 클 때 ${c(COL.tan, '접선')}이 어떻게 되는지, 그리고 그때 $V'(x)$ 의 값을 확인하세요.</p>`,
      mount: el => {
        el.style.display = 'flex'; el.style.flexWrap = 'wrap'; el.style.gap = '0.5rem';
        const left = document.createElement('div'), right = document.createElement('div');
        el.style.justifyContent = 'center'; left.style.flex = '0 0 220px'; right.style.flex = '0 1 400px'; right.style.minWidth = '0'; // 두 그림을 한 줄에
        el.append(left, right);
        const sheet = createGraph(left, { width: 220, height: 220, x: [-1.5, 13.5], y: [-1.5, 13.5], state: { x: 3 }, draw: (g, s) => { sheetDraw(g, s.x); return `높이 x = ${fmt(s.x, 2)}`; } });
        return createGraph(right, { width: 400, height: 300, x: [-0.4, 6.4], y: [-14, 150], state: { x: 3 },
          points: [{ id: 'p', x: 3, color: COL.ink, draggable: true, on: V, min: 0, max: 6 }],
          controls: '<label class="row">x <input type="range" min="0" max="6" step="0.01" data-s="x"></label>',
          view: s => { if (Math.abs(s.points.p.x - s.lastP) > 1e-12) s.x = s.points.p.x; else s.points.p.x = s.x; s.lastP = s.points.p.x; return { x: [-0.4, 6.4], y: [-14, 150] }; },
          onChange: s => { sheet.state.x = s.points.p.x; sheet.redraw(); },
          draw: (g, s) => {
            const x = s.points.p.x;
            g.fn(V, COL.f, 2.5, null, 0, 6);
            g.tangent(V, x, COL.tan, 1.5);
            g.segment(x, 0, x, V(x), COL.f, 1, [3, 3]);
            return `x = ${fmt(x, 2)} · 밑면 ${fmt(12 - 2 * x, 2)} × ${fmt(12 - 2 * x, 2)}<br>V(x) = x(12 − 2x)² = <b>${fmt(V(x), 2)}</b> · V′(x) = ${fmt(dfdx(V, x), 2)}`;
          } });
      } },

    { tag: '일반화', title: '최적화 문제를 푸는 다섯 단계',
      html: '<p>상자 문제를 풀어 본 경험을 일반적인 절차로 정리합니다. 문장으로 된 문제를 미분 문제로 바꾸는 과정이 핵심이고, 실제로 어려운 부분도 미분보다 이 번역입니다.</p>',
      steps: [
        '<b>1. 변수 정하기.</b> 그림을 그리고, 우리가 바꿀 수 있는 양에 이름을 붙입니다. 상자에서는 자르는 길이 $x$ 입니다.',
        `<b>2. 목적함수 쓰기.</b> 최대·최소로 만들 양을 변수의 식으로 씁니다. 이것이 ${term('목적함수', 'objective function')}입니다. 상자: $V(x) = x(12 - 2x)^2$.`,
        '<b>3. 정의역 정하기.</b> 현실적으로 가능한 $x$ 의 범위를 정합니다. 길이는 음수일 수 없고, 양쪽에서 $2x$ 를 잘라 내므로 $12 - 2x \\ge 0$. 그래서 $0 \\le x \\le 6$.',
        '<b>4. 미분해 후보 찾기.</b> 임계점을 구하고, 정의역이 닫힌 구간이면 레슨 3의 닫힌 구간 방법으로, 아니면 부호표나 2계 판정으로 최대·최소를 확인합니다.',
        '<b>5. 질문에 답하기.</b> 질문이 묻는 양(자를 길이? 최대 부피?)으로 답하고, 단위와 상식을 점검합니다. 자를 길이가 6 cm 를 넘는다면 어딘가 틀렸습니다.',
      ] },

    { tag: '일반화', title: '변수가 둘이면 제약으로 하나를 없앤다',
      html: `<p>둘레가 20 인 직사각형 중 넓이가 가장 큰 것을 찾는다고 합시다. 가로 $x$, 세로 $y$ 로 두면 목적함수는 $A = xy$ 로 변수가 두 개입니다. 하지만 둘은 자유롭지 않습니다. "둘레가 20" 이라는 ${term('제약', 'constraint')} $2x + 2y = 20$ 이 둘을 묶습니다.</p>
        <p>제약식을 $y = 10 - x$ 로 풀어 목적함수에 넣으면 $A(x) = x(10 - x)$, 한 변수 함수가 됩니다. 슬라이더로 $x$ 를 바꿔 넓이가 어떻게 변하는지 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.5, 10.5], y: [-3, 30], width: 460, height: 260, state: { x: 2 },
        controls: '<label class="row">가로 x <input type="range" min="0" max="10" step="0.05" data-s="x"><b data-out="x"></b></label>',
        draw: rectDraw }) },

    { tag: '일반화', title: '한 변수 함수로 바꾼 뒤 미분하기',
      html: `<p>이제 한 변수 함수 $A(x) = x(10 - x)$ 를 정의역 $[0, 10]$ 에서 최대로 만들면 됩니다. 앞 카드의 그림에서 본 봉우리를 미분으로 정확히 찾아보세요.</p>`,
      check: { kind: 'numeric', answer: 25, expected: '25',
        prompt: '둘레가 20 인 직사각형의 넓이의 최댓값은?',
        hint: '$A(x) = 10x - x^2$ 을 미분해 $A\'(x) = 0$ 인 $x$ 를 구하세요. 정의역은 $[0, 10]$.',
        why: '$A\'(x) = 10 - 2x = 0 \\Rightarrow x = 5$, 그때 $y = 5$. 후보값 $A(0) = 0$, $A(5) = 25$, $A(10) = 0$ 이므로 최댓값 25. 둘레가 정해지면 정사각형이 가장 넓습니다.' } },

    { tag: '유도', title: '상자 문제를 끝까지 풀기',
      html: '<p>이제 처음 질문으로 돌아가 다섯 단계를 그대로 적용합니다. 목적함수 $V(x) = x(12 - 2x)^2$, 정의역 $[0, 6]$ 까지는 정했습니다.</p>',
      steps: [
        '<b>곱의 법칙.</b> $x$ 와 $(12 - 2x)^2$ 의 곱이므로 $V\'(x) = 1\\cdot(12 - 2x)^2 + x\\cdot 2(12 - 2x)\\cdot(-2)$. 두 번째 항의 $-2$ 는 연쇄법칙에서 나온 안쪽 함수의 도함수입니다.',
        '<b>공통인수로 묶기.</b> 두 항에 모두 $(12 - 2x)$ 가 있습니다. $V\'(x) = (12 - 2x)\\big[(12 - 2x) - 4x\\big] = (12 - 2x)(12 - 6x)$.',
        '<b>임계점.</b> $V\'(x) = 0$ 이면 $x = 6$ 또는 $x = 2$. $x = 6$ 은 정의역의 끝점이기도 합니다.',
        '<b>닫힌 구간 방법.</b> 후보값 $V(0) = 0$, $V(2) = 2\\cdot 8^2 = 128$, $V(6) = 6\\cdot 0 = 0$.',
        '<b>답.</b> 2 cm 를 잘라 내면 부피가 최대 128 cm³ 입니다. 표에서 본 1.5일 때 121.5, 2.5일 때 122.5 보다 크고, 실험의 봉우리와도 일치합니다.',
      ] },

    { tag: '일반화', title: '정의역이 열려 있거나 끝이 없을 때',
      html: `<p>정의역이 $x > 0$ 처럼 열려 있거나 끝이 없으면 닫힌 구간 방법을 쓸 수 없습니다. 비교할 끝점이 없기 때문입니다. 이때 자주 쓰는 원리가 있습니다.</p>
        <p class="big-idea">연속함수의 정의역 안에 임계점이 <b>하나뿐</b>이고 그곳이 극소이면, 그곳이 최솟값이다. (극대이면 최댓값)</p>
        <p>이유는 이렇습니다. 극소에서 올라가기 시작한 곡선이 다른 곳에서 더 낮아지려면 어딘가에서 다시 내려와야 하고, 그러려면 봉우리(또 하나의 임계점)가 필요합니다. 임계점이 하나뿐이니 그럴 수 없습니다.</p>` },

    { tag: '일반화', title: '임계점이 하나뿐인 예',
      html: `<p>그림의 $f(x) = x + \\dfrac9x$ 는 $x > 0$ 에서 임계점이 $x = 3$ 하나뿐입니다. 점을 끌어 접선 기울기의 부호를 확인해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 9], y: [-1, 14], width: 460, height: 260,
        points: [{ id: 'p', x: 1.2, color: COL.ink, draggable: true, on: h9, min: 0.4, max: 9 }],
        draw: (g, s) => { g.fn(h9, COL.f, 2.5, null, 0.3, 9); g.tangent(h9, s.points.p.x, COL.tan, 1.5); g.dot(3, 6, COL.sec, 6, true); g.text(3, 6, '유일한 임계점', COL.sec, 12);
          return `$x = ${fmt(s.points.p.x, 2)}$ · $f = ${fmt(h9(s.points.p.x), 3)}$ · ${c(COL.tan, `$f' = ${fmt(1 - 9 / s.points.p.x ** 2, 3)}$`)}`; } }),
      check: { kind: 'numeric', answer: 4, expected: '4',
        prompt: '$x > 0$ 에서 $f(x) = x + \\dfrac4x$ 의 최솟값은?',
        hint: '$f\'(x) = 1 - \\dfrac{4}{x^2} = 0$ 을 $x > 0$ 에서 푸세요.',
        why: '$x^2 = 4$, $x > 0$ 이므로 $x = 2$ 하나뿐입니다. $f\'$ 의 부호가 $- \\to +$ 라 극소이고, 유일한 임계점이므로 최솟값 $f(2) = 2 + 2 = 4$ 입니다.' } },

    { tag: '흔한 오해', title: '풀이 과정의 오해',
      html: `<div class="note warn"><b>오해 1. "임계점을 찾으면 그것이 답이다"</b>
          임계점은 후보일 뿐입니다. 극소일 수도, 극대일 수도, 정의역 밖일 수도 있습니다. 상자 문제의 $x = 6$ 은 임계점이지만 부피가 0인 최악의 답입니다.</div>
        <div class="note warn"><b>오해 2. "$x$ 를 구했으면 끝이다"</b>
          질문이 최대 부피를 물으면 $x = 2$ 가 아니라 128 cm³ 이 답입니다. 마지막에 질문을 다시 읽으세요.</div>` },

    { tag: '흔한 오해', title: '정의역과 변형에 대한 오해',
      html: `<div class="note warn"><b>오해 3. "정의역은 생각하지 않아도 미분이 알아서 걸러 준다"</b>
          미분은 정의역을 모릅니다. $V'(x) = 0$ 의 해에는 현실에서 불가능한 값이 섞일 수 있고, 반대로 최댓값이 정의역의 끝점에 있으면 임계점만 봐서는 찾지 못합니다.</div>
        <div class="note warn"><b>오해 4. "목적함수를 바꾸면 답이 달라진다"</b>
          거리 대신 거리의 제곱, 가능도 대신 로그 가능도처럼 <b>증가함수</b>를 씌우는 것은 괜찮습니다. 크기 순서가 그대로라 최적의 위치가 같습니다. 계산이 훨씬 쉬워져서 실제로 자주 씁니다. 뒤의 "곡선 위에서 가장 가까운 점" 예제와 AI 연결의 최대 가능도에서 확인합니다.</div>` },

    { tag: '풀이 예제', title: '재료를 가장 적게 쓰는 캔',
      html: '<p>문제: 부피가 $16\\pi$ cm³ 인 원기둥 캔(뚜껑과 바닥 포함)을 만들 때 겉넓이를 최소로 하는 반지름 $r$ 과 높이 $h$ 는?</p>',
      mount: el => createGraph(el, { x: [-0.2, 5], y: [-10, 200], width: 460, height: 240,
        draw: g => { g.fn(Scan, COL.f, 2.5, null, 0.3, 5); g.dot(2, Scan(2), COL.sec, 6); g.text(2, Scan(2), '최소: r = 2', COL.sec, 12);
          return `$S(r) = 2\\pi r^2 + \\dfrac{32\\pi}{r}$ · $S(2) = 24\\pi \\approx ${fmt(Scan(2), 2)}$`; } }),
      steps: [
        '<b>변수와 목적함수.</b> 반지름 $r$, 높이 $h$. 겉넓이 = 위아래 원 두 개 + 옆면: $S = 2\\pi r^2 + 2\\pi r h$.',
        '<b>제약으로 변수 줄이기.</b> 부피 $\\pi r^2 h = 16\\pi$ 에서 $h = \\dfrac{16}{r^2}$. 넣으면 $S(r) = 2\\pi r^2 + \\dfrac{32\\pi}{r}$, 정의역 $r > 0$ (열린 구간).',
        '<b>미분.</b> $S\'(r) = 4\\pi r - \\dfrac{32\\pi}{r^2} = \\dfrac{4\\pi(r^3 - 8)}{r^2}$. $r > 0$ 에서 0이 되는 점은 $r = 2$ 하나뿐입니다.',
        '<b>판정.</b> $r \\lt 2$ 이면 $r^3 - 8 \\lt 0$ 이라 $S\' \\lt 0$, $r > 2$ 이면 $S\' > 0$. 유일한 임계점이 극소이므로 최솟값입니다.',
        '<b>답.</b> $r = 2$ cm, $h = 16/4 = 4$ cm, 최소 겉넓이 $S = 8\\pi + 16\\pi = 24\\pi$ cm². 높이가 지름과 같을 때($h = 2r$) 재료가 가장 적게 듭니다.',
      ] },

    { tag: '풀이 예제', title: '곡선 위에서 가장 가까운 점',
      html: '<p>문제: 곡선 $y = \\sqrt{x}$ 위에서 점 $(3, 0)$ 에 가장 가까운 점을 구하라. 곡선 위의 점을 끌어 거리가 어떻게 변하는지 먼저 보세요.</p>',
      mount: el => createGraph(el, { x: [-0.3, 5.5], y: [-0.5, 2.6], width: 460, height: 240,
        points: [{ id: 'p', x: 0.8, color: COL.ink, draggable: true, on: sq, min: 0, max: 5.5 }],
        draw: distDraw }),
      steps: [
        '<b>목적함수.</b> 곡선 위의 점은 $(x, \\sqrt x)$ 이므로 거리는 $D(x) = \\sqrt{(x - 3)^2 + (\\sqrt x)^2} = \\sqrt{(x - 3)^2 + x}$, 정의역 $x \\ge 0$.',
        '<b>제곱으로 바꾸기.</b> 제곱근을 미분하는 대신 $D^2 = (x - 3)^2 + x$ 를 최소화합니다(오해 4). 거리가 가장 작은 곳에서 제곱도 가장 작습니다.',
        '<b>미분.</b> $\\dfrac{d}{dx}D^2 = 2(x - 3) + 1 = 2x - 5 = 0 \\Rightarrow x = 2.5$. 이 2차 함수는 아래로 볼록이라 극소가 곧 최소입니다(끝점 $x = 0$ 의 값 9보다도 작음).',
        '<b>답.</b> 가장 가까운 점은 $(2.5, \\sqrt{2.5}) \\approx (2.5, 1.581)$, 최단 거리 $\\sqrt{0.25 + 2.5} = \\sqrt{2.75} \\approx 1.658$.',
      ] },

    { tag: 'AI 연결', title: '데이터에 직선 맞추기: 최소제곱',
      html: `<p>머신러닝에서 "학습"은 바로 최적화입니다. 가장 단순한 예로, 데이터 네 점 $(1, 2)$, $(2, 3)$, $(3, 7)$, $(4, 8)$ 에 원점을 지나는 ${c(COL.tan, '직선 $y = wx$')} 를 맞춰 봅시다. 변수는 기울기 $w$ 하나이고, 목적함수는 ${c(COL.df, '잔차')}(직선과 점의 세로 차이)의 제곱합입니다.</p>
        <p>슬라이더로 $E$ 가 가장 작은 $w$ 를 먼저 어림해 보세요.</p>`,
      mount: el => createGraph(el, { x: [-0.3, 4.8], y: [-0.5, 10], width: 460, height: 280, state: { w: 1.2 },
        controls: '<label class="row">기울기 w <input type="range" min="0" max="3" step="0.01" data-s="w"><b data-out="w"></b></label>',
        draw: lsDraw }) },

    { tag: 'AI 연결', title: '최소제곱의 답을 미분으로 구하기',
      html: `<p>앞 카드의 목적함수를 식으로 쓰면 다음과 같습니다.</p>
        <p>$$E(w) = \\sum_i (y_i - wx_i)^2$$</p>
        <p>제곱을 쓰는 이유는 위아래 오차가 서로 상쇄되지 않게 하고, 미분하기 좋게 만들기 위해서입니다. 앞 카드에서 어림한 $w$ 를 이제 미분으로 정확히 구해 보세요.</p>`,
      check: { kind: 'numeric', answer: +WSTAR.toFixed(4), tol: 0.005, expected: WSTAR.toFixed(3),
        prompt: '$E\'(w) = -2\\sum_i x_i(y_i - wx_i) = 0$ 을 풀면 $w^* = \\dfrac{\\sum x_iy_i}{\\sum x_i^2}$ 입니다. 앞 카드의 데이터 $(1, 2)$, $(2, 3)$, $(3, 7)$, $(4, 8)$ 에서 $w^*$ 는? (소수 셋째 자리까지)',
        hint: `$\\sum x_iy_i = 1\\cdot2 + 2\\cdot3 + 3\\cdot7 + 4\\cdot8$, $\\sum x_i^2 = 1 + 4 + 9 + 16$.`,
        why: `$\\sum x_iy_i = ${SXY}$, $\\sum x_i^2 = ${SXX}$ 이므로 $w^* = \\frac{${SXY}}{${SXX}} \\approx ${fmt(WSTAR, 4)}$, 그때 $E(w^*) \\approx ${fmt(E(WSTAR), 4)}$ 로 $w = 2$ 일 때의 $E(2) = ${E(2)}$ 보다 작습니다. $E(w)$ 는 $w$ 의 2차 함수이고 $w^2$ 의 계수 $\\sum x_i^2$ 이 양수라 아래로 볼록하므로, 이 임계점이 최솟값입니다. 다변수 선형 회귀도 같은 원리입니다.` } },

    { tag: 'AI 연결', title: '최대 가능도: 데이터를 가장 잘 설명하는 확률',
      html: `<p>분류 모델의 학습에도 같은 원리가 숨어 있습니다. 동전을 10번 던져 앞면이 7번 나왔다면, 앞면 확률 $p$ 가 이 결과를 만들어 낼 가능성은 ${term('가능도', 'likelihood')} $L(p) = p^7(1 - p)^3$ 입니다. 데이터를 가장 그럴듯하게 만드는 $p$ 를 고르는 것이 최대 가능도 추정입니다.</p>
        <p>곱을 미분하기는 번거로우니 로그를 씌웁니다. $\\ell(p) = 7\\ln p + 3\\ln(1 - p)$ 이고, $\\ell'(p) = \\dfrac7p - \\dfrac{3}{1 - p} = 0$ 에서 $7(1 - p) = 3p$, 곧 $p^* = 0.7$ 입니다. 관찰한 비율 그대로라는 자연스러운 답이 미분으로 나옵니다. 분류 모델이 쓰는 ${term('교차 엔트로피', 'cross-entropy')} 손실이 바로 이 로그 가능도에 음의 부호를 붙인 것입니다.</p>
        <p>문제는 신경망입니다. 가중치가 수백만 개이고 $E'(w) = 0$ 을 식으로 풀 수 없습니다. 그때는 미분값만 이용해 골짜기를 한 걸음씩 내려가는데, 이것이 다음 레슨의 경사하강법입니다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['로그를 취하면 함수가 아래로 볼록해지기 때문', '$\\ln L(p)$ 의 최댓값이 $L(p)$ 의 최댓값과 같기 때문', '$\\ln$ 이 증가함수라 크기 순서가 그대로이기 때문'],
        prompt: '$L(p)$ 대신 $\\ln L(p)$ 를 최대화해도 같은 $p^*$ 를 얻는 이유는?',
        hint: '$L(p_1) \\lt L(p_2)$ 이면 $\\ln L(p_1)$ 과 $\\ln L(p_2)$ 의 크기는 어떻게 되나요?',
        why: '$\\ln$ 은 증가함수라 $L(p_1) \\lt L(p_2) \\iff \\ln L(p_1) \\lt \\ln L(p_2)$ 입니다. 가장 큰 곳의 위치가 같습니다. 최댓값 자체는 다릅니다($\\ln$ 을 씌운 값). 볼록성과도 관계없습니다.' } },
  ],
  extras: [
    { kind: 'code', title: '미분으로 푼 답과 수치 탐색 비교',
      html: '<p>상자 부피와 동전의 로그 가능도를 촘촘한 격자에서 계산해 최댓값의 위치를 찾고, 미분으로 구한 답과 비교합니다. 최소제곱 기울기도 공식과 수치로 확인합니다.</p>',
      code: `import numpy as np

# 1) 상자: V(x) = x(12 - 2x)^2
x = np.linspace(0, 6, 60001)
V = x * (12 - 2*x)**2
print("격자 탐색: x* =", x[V.argmax()], " V =", V.max(), "  (미분: x* = 2, V = 128)")

# 2) 동전 10번 중 앞면 7번: 로그 가능도
p = np.linspace(0.001, 0.999, 9981)
ell = 7*np.log(p) + 3*np.log(1 - p)
print("최대 가능도: p* =", p[ell.argmax()].round(4), " (미분: 7/10)")

# 3) 최소제곱 y = w x
rng = np.random.default_rng(0)
xs = rng.uniform(0, 5, 50); ys = 2.5*xs + rng.normal(0, 1, 50)
w_formula = (xs @ ys) / (xs @ xs)
ws = np.linspace(0, 5, 50001)
E = ((ys[None, :] - ws[:, None]*xs[None, :])**2).sum(axis=1)
print("최소제곱: 공식 w* =", w_formula.round(4), " 격자 w* =", ws[E.argmin()].round(4))` },
    { kind: 'rigor', title: '임계점이 하나뿐일 때의 판정',
      html: `<p><b>정리.</b> $f$ 가 구간 $I$ 에서 연속이고 $I$ 의 내부에 임계점이 $c$ 하나뿐이라고 하자. $c$ 가 극대이면 $f(c)$ 는 $I$ 전체에서의 최댓값이다 (극소이면 최솟값).</p>
        <p><b>증명.</b> $f(d) > f(c)$ 인 $d \\in I$ 가 있다고 하자 ($d > c$ 라 하자). $c$ 가 극대이므로 $c$ 바로 오른쪽에 $f(c)$ 보다 값이 작은 점이 있다(모두 같다면 그 근처 모든 점이 임계점이 되어 모순). 그러면 $[c, d]$ 에서 $f$ 의 최솟값은 두 끝값 $f(c), f(d)$ 보다 작으므로 내부의 점 $e$ 에서 나오고(최대·최소 정리), $e$ 는 극소점이므로 임계점이다. $e \\ne c$ 이므로 임계점이 하나라는 가정에 모순. ∎</p>
        <p>이 정리 덕분에 열린 구간이나 무한 구간(예: $x > 0$ 에서 $x + \\frac{k}{x}$)에서도 임계점 하나만 확인하면 됩니다. 정의역이 닫힌 구간이면 그냥 닫힌 구간 방법을 쓰면 됩니다.</p>
        <p><b>주의.</b> 이 정리는 한 변수에서만 성립합니다. 두 변수 이상에서는 임계점이 하나뿐인 극소인데도 최솟값이 아닌 함수가 있습니다. 다변수 최적화가 더 까다로운 이유 중 하나입니다.</p>` },
  ],
  practice: { count: 7, generators },
};
