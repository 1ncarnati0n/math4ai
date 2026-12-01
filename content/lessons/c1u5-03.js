// C1-U5 함수 분석 · 레슨 3: 닫힌 구간의 최댓값·최솟값 (AI★)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);

// 탐험: f(x) = x^4/4 - x^3/3 - x^2 + 1, 임계점 -1, 0, 2
const F = x => x ** 4 / 4 - x ** 3 / 3 - x * x + 1, CRIT = [-1, 0, 2];

function cands(f, crit, a, b) {
  const list = [{ x: a, tag: '끝점' }, ...crit.filter(c => c > a + 1e-9 && c < b - 1e-9).map(x => ({ x, tag: '임계점' })), { x: b, tag: '끝점' }];
  for (const c of list) c.y = f(c.x);
  return list;
}

function closedDraw(g, s) {
  const a = Math.min(s.points.a.x, s.points.b.x), b = Math.max(s.points.a.x, s.points.b.x);
  g.rect(a, g.Y[0], b - a, g.Y[1] - g.Y[0], 'rgba(55,114,187,0.07)');
  g.fn(F, 'rgba(55,114,187,0.3)', 2);
  g.fn(F, COL.f, 3, null, a, b);
  const list = cands(F, CRIT, a, b);
  const ymax = Math.max(...list.map(c => c.y)), ymin = Math.min(...list.map(c => c.y));
  for (const c of list) {
    const top = Math.abs(c.y - ymax) < 1e-9, bot = Math.abs(c.y - ymin) < 1e-9;
    g.dot(c.x, c.y, top ? COL.ddf : bot ? COL.df : COL.axis, 6, !(top || bot));
    if (top) g.text(c.x, c.y, '최댓값', COL.ddf, 12);
    if (bot) g.text(c.x, c.y, '최솟값', COL.df, 12);
  }
  g.hline(ymax, COL.ddf, 1); g.hline(ymin, COL.df, 1);
  return `구간 [${fmt(a, 2)}, ${fmt(b, 2)}]의 후보<br>${list.map(c => `${c.tag} x = ${fmt(c.x, 2)}: f = ${fmt(c.y, 3)}`).join('<br>')}<br><b style="color:${COL.ddf}">최댓값 ${fmt(ymax, 3)}</b> · <b style="color:${COL.df}">최솟값 ${fmt(ymin, 3)}</b>`;
}

// 연습용: f(x) = x^3 - 3k^2 x + d, 정수 구간 [a, b]
const cubic = (k, d) => x => x ** 3 - 3 * k * k * x + d;
const ctex = (k, d) => `x^3 - ${3 * k * k}x ${d ? sgn(d) : ''}`;
// 최댓값·최솟값의 위치가 각각 유일한 설정만 미리 모아 둔다 (생성기가 항상 끝나도록)
const UNIQUE = [];
for (const k of [1, 2]) for (let a = -3 * k; a <= k; a++) for (let b = a + 1; b <= 3 * k; b++) {
  const L = cands(cubic(k, 0), [-k, k], a, b), ys = L.map(c => c.y), M = Math.max(...ys), m = Math.min(...ys);
  if (ys.filter(y => Math.abs(y - M) < 1e-9).length === 1 && ys.filter(y => Math.abs(y - m) < 1e-9).length === 1) UNIQUE.push({ k, a, b, L, M, m });
}

// 최댓값 위치 문제용: 끝점이 임계점(±k)이기도 한 구간은 답이 모호하므로 뺀다
const UNIQUE_POS = UNIQUE.filter(C => Math.abs(C.a) !== C.k && Math.abs(C.b) !== C.k);

const generators = [
  rng => { // 최댓값 또는 최솟값
    const k = pick(rng, [1, 2]), a = randInt(rng, -3 * k, k), b = randInt(rng, a + 1, 3 * k), d = randInt(rng, -5, 5), which = randInt(rng, 0, 1);
    const f = cubic(k, d), L = cands(f, [-k, k], a, b), ys = L.map(c => c.y), ans = which ? Math.min(...ys) : Math.max(...ys);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${ctex(k, d)}$ 의 닫힌 구간 $[${a}, ${b}]$ 에서의 <b>${which ? '최솟값' : '최댓값'}</b>은?`,
      hints: [`임계점: $f'(x) = 3x^2 - ${3 * k * k} = 0 \\Rightarrow x = \\pm ${k}$. 구간 안에 있는 것만 후보입니다.`, '후보 = 구간 안의 임계점 + 두 끝점. 모두 함숫값을 계산해 비교하세요.'],
      solution: `후보: ${L.map(c => `$f(${c.x}) = ${c.y}$`).join(', ')} → ${which ? '최솟값' : '최댓값'} $${ans}$`,
    };
  },
  rng => { // 최댓값의 위치
    const C = pick(rng, UNIQUE_POS), i = C.L.findIndex(c => Math.abs(c.y - C.M) < 1e-9);
    const ans = i === 0 ? 0 : i === C.L.length - 1 ? 1 : 2;
    const choices = [`왼쪽 끝점 $x = ${C.a}$`, `오른쪽 끝점 $x = ${C.b}$`, '구간 안의 임계점'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f(x) = ${ctex(C.k, 0)}$ 은 닫힌 구간 $[${C.a}, ${C.b}]$ 에서 어디서 최댓값을 갖는가?`,
      hints: [`임계점은 $x = \\pm ${C.k}$ 입니다. 구간 안에 있는지 확인하세요.`, '후보마다 함숫값을 계산해 비교합니다.'],
      solution: `후보: ${C.L.map(c => `$f(${c.x}) = ${c.y}$`).join(', ')} → 최댓값 $${C.M}$ 은 ${ans === 2 ? `임계점 $x = ${C.L[i].x}$` : `끝점 $x = ${C.L[i].x}$`} 에서.`,
    };
  },
  rng => { // 최대·최소 정리의 조건
    const cases = [
      { tex: 'f(x) = x^2,\\ [-1, 2]', ans: 0 }, { tex: 'f(x) = \\sin x,\\ [0, 10]', ans: 0 }, { tex: 'f(x) = \\dfrac1x,\\ [1, 3]', ans: 0 }, { tex: 'f(x) = e^{-x^2},\\ [-5, 5]', ans: 0 },
      { tex: 'f(x) = \\dfrac1x,\\ (0, 1]', ans: 1 }, { tex: 'f(x) = x,\\ (0, 1)', ans: 1 }, { tex: 'f(x) = \\tan x,\\ [0, \\tfrac{\\pi}{2})', ans: 1 }, { tex: 'f(x) = \\dfrac{1}{x - 2},\\ [0, 3]', ans: 1 },
    ];
    const c = pick(rng, cases);
    const choices = ['최댓값과 최솟값이 반드시 존재한다', '최대·최소 정리로는 존재가 보장되지 않는다'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$${c.tex}$ 에 대해 옳은 것은?`,
      hints: ['최대·최소 정리의 조건: <b>닫힌</b> 구간, 그리고 그 구간에서 <b>연속</b>.'],
      solution: c.ans ? '구간이 닫혀 있지 않거나 구간 안에 불연속점이 있어 정리의 조건이 깨집니다. 실제로 값이 끝없이 커지거나, 끝점에 다가가기만 하고 도달하지 못합니다.' : '닫힌 구간에서 연속이므로 최대·최소 정리에 의해 둘 다 존재합니다.',
    };
  },
  rng => { // 그림 조작: 최솟점
    const C = pick(rng, UNIQUE), f = cubic(C.k, 0), lo = C.L.find(c => Math.abs(c.y - C.m) < 1e-9).x, hi = C.L.find(c => Math.abs(c.y - C.M) < 1e-9).x;
    const pad = (C.M - C.m) * 0.15 + 0.5;
    return {
      kind: 'manipulate',
      prompt: `$f(x) = ${ctex(C.k, 0)}$, 구간 $[${C.a}, ${C.b}]$. 점을 끌어 이 구간에서 <b>최솟값</b>을 갖는 위치에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [C.a - 0.8, C.b + 0.8], y: [C.m - pad, C.M + pad],
        points: [{ id: 'p', x: hi, color: COL.ink, draggable: true, on: f, min: C.a, max: C.b, snap: 0.05 }],
        draw: (g, s) => { g.rect(C.a, g.Y[0], C.b - C.a, g.Y[1] - g.Y[0], 'rgba(55,114,187,0.07)'); g.fn(f, 'rgba(55,114,187,0.3)', 2); g.fn(f, COL.f, 3, null, C.a, C.b); return `x = ${fmt(s.points.p.x, 2)} · f(x) = ${fmt(f(s.points.p.x), 3)}`; } }),
      check: api => Math.abs(api.get().p - lo) < 0.06,
      expected: { get: () => ({ p: lo }) },
      hints: ['극소점만 보지 말고 끝점도 후보입니다.', `후보: 끝점 $${C.a}, ${C.b}$ 와 구간 안의 임계점`],
      solution: `후보: ${C.L.map(c => `$f(${c.x}) = ${c.y}$`).join(', ')} → 최솟값 $${C.m}$ 은 $x = ${lo}$ 에서.`,
    };
  },
];

export default {
  id: 'c1u5-03',
  title: '닫힌 구간의 최댓값·최솟값',
  skill: 'c1u5.closed-interval',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>등산로의 한 구간에서 가장 높은 지점을 찾으려면 봉우리만 보면 될까요? 구간이 오르막 중간에서 끝난다면, 가장 높은 곳은 어디일까요?</p>' },
    { kind: 'explore', title: '후보를 모두 비교하기',
      html: `<p>보라 끝점 $a$, $b$ 를 끌어 구간을 바꿔 보세요. 회색 빈 점은 후보(끝점과 구간 안의 임계점)이고, 초록은 최댓값, 주황은 최솟값입니다. 최댓값이 <b>끝점</b>으로 옮겨 가는 구간을 찾아보세요.</p>`,
      mount: el => createGraph(el, { x: [-2.4, 3.2], y: [-2.5, 4],
        points: [{ id: 'a', x: -1.6, color: COL.sec, label: 'a', draggable: true, on: F }, { id: 'b', x: 2.6, color: COL.sec, label: 'b', draggable: true, on: F }],
        draw: closedDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">닫힌 구간에서 연속인 함수의 ${term('최댓값', 'absolute maximum')}·${term('최솟값', 'absolute minimum')}은 반드시 존재하고, <b>구간 안의 임계점</b> 아니면 <b>끝점</b>에서 나온다.</p>
        <p>${term('닫힌 구간 방법', 'closed interval method')}:</p>
        <ol><li>$(a, b)$ 안의 임계점($f' = 0$ 또는 $f'$ 없음)을 모두 찾는다.</li>
        <li>임계점과 두 끝점 $a, b$ 에서 함숫값을 계산한다.</li>
        <li>가장 큰 값이 최댓값, 가장 작은 값이 최솟값.</li></ol>
        <p>부호표도 2계 판정도 필요 없습니다. 후보끼리 값만 비교하면 됩니다. 이를 보장하는 것이 ${term('최대·최소 정리', 'extreme value theorem')}입니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^3 - 3x^2 + 1$ 의 $[-1, 4]$ 에서의 최댓값과 최솟값.',
        '$f\'(x) = 3x^2 - 6x = 3x(x - 2) = 0 \\Rightarrow x = 0, 2$. 둘 다 구간 안에 있습니다.',
        '후보값: $f(-1) = -3$, $f(0) = 1$, $f(2) = -3$, $f(4) = 17$.',
        '최댓값 $17$ (끝점 $x = 4$), 최솟값 $-3$ ($x = -1$ 과 $x = 2$ 두 곳). 극대점 $x = 0$ 의 값 1은 최댓값이 아닙니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 제약이 있는 최적화와 끝점의 해',
      html: `<ul><li><b>파라미터에 범위가 있을 때</b>: 확률은 $[0, 1]$, 드롭아웃 비율·학습률 같은 하이퍼파라미터도 구간 안에서 고릅니다. 이때 최적값은 기울기가 0인 곳이 아니라 <b>경계(끝점)</b>일 수 있습니다.</li>
        <li><b>투영 경사하강법</b>: 한 걸음 내디딘 뒤 구간 밖으로 나가면 다시 구간 안으로 잘라 넣습니다(<code>clip</code>). 최솟값이 끝점에 있으면 반복점은 그 끝점에 붙어 멈추고, 그곳에서는 $f' \\ne 0$ 입니다. WGAN의 가중치 클리핑도 같은 구조입니다.</li>
        <li><b>양자화 범위 정하기</b>: 모델을 8비트로 줄일 때, 입력 구간에서 활성값의 최댓값·최솟값을 찾아 눈금 범위를 정합니다. 닫힌 구간 방법 그대로입니다.</li></ul>` },
    { kind: 'rigor', title: '최대·최소 정리와 방법의 정당성',
      html: `<p><b>최대·최소 정리.</b> $f$ 가 닫힌 구간 $[a, b]$ 에서 연속이면 $f(c) \\ge f(x) \\ge f(d)$ ($\\forall x \\in [a, b]$) 인 $c, d \\in [a, b]$ 가 존재한다. (증명에는 실수의 완비성이 필요하며 해석학에서 다룹니다.)</p>
        <p><b>조건이 필요한 이유.</b> $(0, 1]$ 에서 $\\frac1x$ 는 한없이 커지고, $(0, 1)$ 에서 $x$ 는 0과 1에 다가가기만 할 뿐 도달하지 않습니다. 닫혀 있음과 연속성 중 하나만 빠져도 결론이 깨집니다.</p>
        <p><b>왜 후보만 보면 되는가.</b> 최댓값이 내부의 점 $c$ 에서 나오면 $c$ 는 극대점이므로, $f'(c)$ 가 존재한다면 페르마 정리로 $f'(c) = 0$. 즉 $c$ 는 임계점이다. 그렇지 않으면 끝점이다. ∎</p>` },
  ],
  practice: { count: 6, generators },
};
