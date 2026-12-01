// C1-U2 도함수: 정의와 기본 규칙 · 레슨 3: f와 f′ 그래프 함께 읽기
// 카드형(2026-12): 기울기를 높이로 옮겨 찍기 → 부호와 증감 → 꼭대기·바닥과 가장 가파른 곳 → 높이는 f′에 없다 → 거꾸로 읽기.
// 범위: 극값 판정·오목볼록은 c1u5, 평균값 정리는 c1u4-05에서 본격적으로 다룬다. 여기서는 그래프 읽기까지.
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { P as PAL } from '../../js/viz/palette.js';
import { randInt, nonzero, pick, shuffle } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const c = (col, s) => `<span style="color:${col}">${s}</span>`; // 그림 속 색과 같은 색으로 글자 칠하기
const num = x => String(+x.toFixed(3));
const poly = ts => ts.filter(([k]) => k).map(([k, v], i) => (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';

const FN = {
  cubic: { label: 'x³/3 − x', f: x => x ** 3 / 3 - x, df: x => x * x - 1 },
  sin: { label: '2 sin x', f: x => 2 * Math.sin(x), df: x => 2 * Math.cos(x) },
  bump: { label: '종 모양 3e^(−x²/2)', f: x => 3 * Math.exp(-x * x / 2), df: x => -3 * x * Math.exp(-x * x / 2) },
  loss: { label: '손실 곡선 (x−1)²/2 + 0.5', f: x => (x - 1) ** 2 / 2 + 0.5, df: x => x - 1 },
};
const cub = FN.cubic.f, dcub = FN.cubic.df;

// ---------- 숫자로 먼저: x³/3 − x 의 높이와 기울기 ----------
const XS = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
const table = `<table class="numtab">
  <tr><th>$x$</th>${XS.map(x => `<td>${x}</td>`).join('')}</tr>
  <tr><th>$f(x)$</th>${XS.map(x => `<td>${num(cub(x))}</td>`).join('')}</tr>
  <tr><th>$f'(x)$</th>${XS.map(x => `<td>${num(dcub(x))}</td>`).join('')}</tr></table>`;
function tableDraw(g) {
  g.hline(0, COL.axis, 1, null);
  g.fn(cub, COL.f, 2.5);
  for (const x of XS) { g.dot(x, cub(x), COL.f, 3.5); g.dot(x, dcub(x), COL.df, 5); }
  return `${c(COL.f, '$f$ 의 점')} · ${c(COL.df, '같은 $x$ 에서의 기울기 $f\'(x)$')}`;
}

// ---------- 직접 해 보기: P를 끌면 기울기가 같은 x 위의 점(높이 = 기울기)으로 찍히고, 자취가 f′ 그래프가 된다 ----------
function pairDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  if (s.last !== s.which) { s.trail = []; s.last = s.which; }
  P.y = F.f(P.x);
  const x = P.x, m = F.df(x);
  s.trail.push([x, m]);
  if (s.trail.length > 600) s.trail.shift();
  g.hline(0, COL.axis, 1, null);
  g.fn(F.f, COL.f, 2.5);
  if (s.reveal) g.fn(F.df, COL.df, 2, [6, 4]);
  for (const [tx, ty] of s.trail) g.dot(tx, ty, COL.df, 1.8);
  g.line(x, P.y, m, COL.tan, 2);
  g.segment(x, P.y, x, m, COL.axis, 1.5, [3, 3]);
  g.dot(x, m, COL.df, 7);
  const mood = Math.abs(m) < 0.05 ? '거의 평평함: $f\'(x) \\approx 0$' : m > 0 ? '올라가는 중: $f\'(x) > 0$' : '내려가는 중: $f\'(x) \\lt 0$';
  return `${c(COL.f, `$f(${fmt(x, 2)}) = ${fmt(P.y, 2)}$`)}<br>
    ${c(COL.df, `$f'(${fmt(x, 2)}) = ${fmt(m, 2)}$`)}<br>${mood}`;
}

// ---------- 꼭대기와 바닥 ----------
function peakDraw(g) {
  g.hline(0, COL.axis, 1, null);
  g.fn(cub, COL.f, 2.5);
  g.fn(dcub, COL.df, 2, [6, 4]);
  for (const x of [-1, 1]) { g.line(x, cub(x), 0, COL.tan, 1.5); g.dot(x, cub(x), COL.tan, 6); g.dot(x, 0, COL.df, 6); g.segment(x, cub(x), x, 0, COL.gray, 1, [3, 3]); }
  g.text(-1, cub(-1) + 0.15, '극대', COL.tan); g.text(1, cub(1) - 0.25, '극소', COL.tan);
  return `${c(COL.f, '$f(x) = \\frac{x^3}{3} - x$')} · ${c(COL.df, "$f'(x) = x^2 - 1$")}<br>${c(COL.tan, '수평 접선')}이 있는 곳에서 $f'$ 이 가로축을 지납니다.`;
}

function cubeDraw(g) {
  g.hline(0, COL.axis, 1, null);
  g.fn(x => x ** 3, COL.f, 2.5);
  g.fn(x => 3 * x * x, COL.df, 2, [6, 4]);
  g.line(0, 0, 0, COL.tan, 1.5);
  g.dot(0, 0, COL.tan, 6);
  return `${c(COL.f, '$y = x^3$')} · ${c(COL.df, "$y' = 3x^2$")}<br>$f'$ 은 0에서 가로축에 닿기만 하고 다시 올라갑니다.`;
}

function steepDraw(g) {
  const f = FN.sin.f, df = FN.sin.df;
  g.hline(0, COL.axis, 1, null);
  g.fn(f, COL.f, 2.5);
  g.fn(df, COL.df, 2, [6, 4]);
  for (const x of [0, Math.PI, 2 * Math.PI]) { g.line(x, f(x), df(x), COL.tan, 1.5); g.dot(x, f(x), COL.tan, 5); g.dot(x, df(x), COL.df, 6); }
  return `${c(COL.f, '$f(x) = 2\\sin x$')} · ${c(COL.df, "$f'(x) = 2\\cos x$")}<br>
    ${c(COL.tan, '가장 가파른 곳')}($x = 0, \\pi, 2\\pi$)에서 $f'$ 은 꼭대기나 바닥에 있습니다.`;
}

// ---------- 높이는 f′에 나타나지 않는다 ----------
function shiftDraw(g, s) {
  const C = s.C, f = x => cub(x) + C, x0 = s.x0;
  g.hline(0, COL.axis, 1, null);
  g.fn(cub, COL.gray, 1.5, [4, 4]);
  g.fn(f, COL.f, 2.5);
  g.fn(dcub, COL.df, 2.5);
  g.line(x0, f(x0), dcub(x0), COL.tan, 2);
  g.dot(x0, f(x0), COL.tan, 6);
  return `${c(COL.f, `$f(x) = \\frac{x^3}{3} - x ${C < 0 ? '-' : '+'} ${fmt(Math.abs(C), 2)}$`)}<br>
    ${c(COL.tan, `$x = ${fmt(x0, 2)}$ 의 접선 기울기 = ${fmt(dcub(x0), 3)}`)}<br>
    ${c(COL.df, "$f'(x) = x^2 - 1$")}: $C$ 를 바꿔도 그대로`;
}

// ---------- 거꾸로 읽기: f′ 그래프만 주어졌을 때 ----------
const dg = x => (x + 1) * (x - 2), G = x => x ** 3 / 3 - x * x / 2 - 2 * x;
function reverseDraw(g, s) {
  g.hline(0, COL.axis, 1, null);
  g.fillBetween(x => Math.max(0, dg(x)), () => 0, -3, 4, PAL.greenSoft);
  g.fillBetween(x => Math.min(0, dg(x)), () => 0, -3, 4, PAL.orangeSoft);
  g.fn(dg, COL.df, 2.5);
  if (s.showF) g.fn(G, COL.f, 2.5);
  return `${c(COL.df, "$f'(x) = (x + 1)(x - 2)$")}<br>${c(COL.ddf, '가로축 위: $f$ 증가')} · ${c(COL.df, '가로축 아래: $f$ 감소')}<br>
    ${s.showF ? c(COL.f, '$f$ 의 한 예: $\\frac{x^3}{3} - \\frac{x^2}{2} - 2x$') : '<span class="muted">먼저 $f$ 의 모양을 머릿속으로 그린 뒤 켜 보세요.</span>'}`;
}

// ---------- AI 연결: 기울기의 부호대로 한 걸음 ----------
const L = FN.loss.f, dL = FN.loss.df;
function gdDraw(g, s) {
  g.fn(L, COL.f, 2.5);
  for (let i = 1; i < s.path.length; i++) { const [a, b] = [s.path[i - 1], s.path[i]]; g.arrow(a, L(a), b, L(b), COL.sec, 1.5); }
  const w = s.path[s.path.length - 1];
  g.line(w, L(w), dL(w), COL.tan, 2);
  g.dot(w, L(w), COL.tan, 7);
  return `$w = ${fmt(w, 4)}$, ${c(COL.tan, `$L'(w) = ${fmt(dL(w), 4)}$`)}<br>
    다음 걸음: $w - \\eta L'(w) = ${fmt(w - s.eta * dL(w), 4)}$<br><span class="muted">${c(COL.sec, '화살표')}가 지나온 길입니다.</span>`;
}

// ---------- 연습 문제 ----------
const WHY = [ // [질문, 정답, 오답들, 해설]
  ['$f$ 의 그래프를 위로 5만큼 올린 $f(x) + 5$ 의 도함수가 $f\'(x)$ 와 같은 이유는?',
    '모든 점이 똑같이 올라가 각 점의 기울기(가파른 정도)는 바뀌지 않기 때문',
    ['상수 5는 미분하면 5가 되기 때문', '높이가 높아지면 기울기도 커지기 때문', '$f\'$ 은 $f$ 의 최댓값만 알려 주기 때문'],
    '차분몫 $\\frac{(f(x+h) + 5) - (f(x) + 5)}{h}$ 에서 5가 서로 지워집니다. 그래프 전체를 들어 올려도 오르막은 오르막, 내리막은 내리막 그대로입니다. 그래서 $f\'$ 그래프만 보고는 $f$ 의 높이를 알 수 없습니다.'],
  ['$f\'(c) = 0$ 이어도 $x = c$ 가 극대나 극소가 아닐 수 있는 이유는?',
    '$f\'$ 이 0을 찍고도 부호가 바뀌지 않으면 그래프가 잠깐 평평했다가 같은 방향으로 계속 가기 때문',
    ['$f\'(c) = 0$ 이면 $f(c) = 0$ 이어야 하기 때문', '극값에서는 $f\'$ 이 존재하지 않기 때문', '$f\'(c) = 0$ 이면 항상 극대이기 때문'],
    '$x^3$ 은 $x = 0$ 에서 $f\' = 0$ 이지만 왼쪽도 오르막, 오른쪽도 오르막입니다. 꼭대기나 바닥이 되려면 $f\'$ 의 부호가 바뀌어야 합니다.'],
  ['$f\'$ 의 그래프가 가로축 위에 있으면서 내려가고 있을 때, $f$ 는?',
    '여전히 증가하지만 점점 완만하게 증가한다',
    ['감소한다', '증가하면서 점점 가팔라진다', '평평하다'],
    '$f\' > 0$ 이므로 $f$ 는 오르막입니다. 다만 $f\'$ 의 값(기울기)이 줄고 있으니 오르막이 점점 완만해집니다. "$f\'$ 이 내려간다"와 "$f$ 가 내려간다"는 다른 말입니다.'],
  ['$f$ 가 가장 가파르게 올라가는 점에서 $f\'$ 그래프는 어떤 모습일까?',
    '$f\'$ 이 그 근처에서 가장 큰 값, 즉 $f\'$ 그래프의 꼭대기에 있다',
    ['$f\'$ 이 0이다', '$f\'$ 이 가로축 아래에 있다', '$f\'$ 그래프도 가장 가파르다'],
    '$f\'$ 의 높이가 곧 $f$ 의 가파른 정도입니다. 가장 가파른 오르막은 기울기가 가장 큰 곳이므로 $f\'$ 그래프의 꼭대기에 대응합니다. $2\\sin x$ 는 $x = 0$ 에서 가장 가파르고, 거기서 $2\\cos x$ 가 최댓값 2입니다.'],
];

const generators = [
  rng => { // 조작: 극대/극소 위치로 점 옮기기
    const p = pick(rng, [1, 1.5, 2]), wantMax = rng() < 0.5;
    const f = x => (x ** 3 - 3 * p * p * x) / p ** 3; // 극대 x = -p, 극소 x = p
    const target = wantMax ? -p : p;
    return {
      kind: 'manipulate',
      prompt: `점 P를 끌어서 $f$가 <b>${wantMax ? '극대' : '극소'}</b>가 되는 곳, 즉 $f'(x) = 0$ 이고 ${wantMax ? '왼쪽은 오르막·오른쪽은 내리막' : '왼쪽은 내리막·오른쪽은 오르막'}인 곳에 놓으세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-4, 4], y: [-4, 4],
        points: [{ id: 'P', x: 0, on: f, color: COL.f, label: 'P', draggable: true, snap: 0.5 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), (3 * a * a - 3 * p * p) / p ** 3, COL.tan, 2); return `${c(COL.tan, '접선 기울기')} = <b>${fmt((3 * a * a - 3 * p * p) / p ** 3, 2)}</b>`; } }),
      check: api => Math.abs(api.get().P - target) < 0.13,
      expected: { get: () => ({ P: target }) },
      hints: [`${c(COL.tan, '접선')}이 수평이 되는 곳을 찾으세요.`, `이 곡선에는 수평 접선이 $x = \\pm${p}$ 두 곳에 있습니다. ${wantMax ? '언덕 꼭대기는' : '골짜기 바닥은'} 어느 쪽인가요?`],
      solution: `$x = ${target}$: 기울기가 ${wantMax ? '양수 → 0 → 음수' : '음수 → 0 → 양수'}로 바뀌므로 ${wantMax ? '극대' : '극소'}입니다.`,
    };
  },
  rng => { // f′ 그래프에서 f의 극대·극소 읽기
    const r1 = randInt(rng, -3, 0), r2 = r1 + randInt(rng, 2, 3), wantMax = rng() < 0.5;
    const df = x => 0.5 * (x - r1) * (x - r2);
    const ans = wantMax ? r1 : r2;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `그림은 <b style="color:${COL.df}">도함수 $f'$</b>의 그래프입니다($f$가 아님!). $f$가 <b>${wantMax ? '극대' : '극소'}</b>인 $x$는?`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-4, 4], y: [-3, 4], draw: g => { g.fn(df, COL.df, 2.5); return `<span style="color:${COL.df}">y = f′(x)</span>`; } }),
      hints: ['$f\'$가 0인 곳(가로축과 만나는 곳)이 후보입니다.', '극대: $f\'$의 부호가 + 에서 − 로 바뀌는 곳. 극소: − 에서 + 로 바뀌는 곳.'],
      solution: `$f'$는 $x = ${r1}, ${r2}$ 에서 0입니다. $x = ${r1}$ 에서 $+ \\to -$ (극대), $x = ${r2}$ 에서 $- \\to +$ (극소). 답: $x = ${ans}$`,
    };
  },
  rng => { // f 그래프에서 f′(c)의 부호
    const sgn = pick(rng, [1, -1]), c0 = pick(rng, [-2, -1, 0, 1, 2]);
    const f = x => sgn * (x ** 3 - 3 * x) / 2, dsign = Math.sign(sgn * (3 * c0 * c0 - 3));
    const ans = dsign > 0 ? 0 : dsign < 0 ? 1 : 2;
    const choices = ['$f\'(c) > 0$', '$f\'(c) \\lt 0$', '$f\'(c) = 0$'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `그래프의 함수 $f$에서 $c = ${c0}$ 일 때 $f'(c)$ 의 부호는?`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-3, 3], y: [-4, 4], draw: g => { g.fn(f, COL.f, 2.5); g.vline(c0, COL.sec, 1.5); g.dot(c0, f(c0), COL.sec, 6); return ''; } }),
      hints: ['그 점에서 왼쪽에서 오른쪽으로 걸어간다고 상상하세요. 오르막? 내리막? 평지?'],
      solution: ['그 점에서 그래프가 올라가므로 접선 기울기가 양수입니다.', '그 점에서 그래프가 내려가므로 접선 기울기가 음수입니다.', '그 점은 언덕 꼭대기나 골짜기 바닥이라 접선이 수평입니다.'][ans],
    };
  },
  rng => { // f′의 부호 → f의 증감 구간
    const r = randInt(rng, -2, 2), up = rng() < 0.5;
    const choices = [`$x \\lt ${r}$ 에서 증가, $x > ${r}$ 에서 감소`, `$x \\lt ${r}$ 에서 감소, $x > ${r}$ 에서 증가`, '항상 증가', '항상 감소'];
    const ans = up ? 1 : 0;
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f'(x) = ${up ? '' : '-'}2(${r < 0 ? `x + ${-r}` : r === 0 ? 'x' : `x - ${r}`})$ 일 때 $f$의 증가·감소는?`,
      hints: ['$f\'(x) > 0$ 인 구간에서 $f$는 증가, $f\'(x) \\lt 0$ 인 구간에서 감소합니다.', `$x = ${r}$ 의 왼쪽과 오른쪽에서 $f'$의 부호를 따져 보세요.`],
      solution: up ? `$x \\lt ${r}$ 이면 $f' \\lt 0$ (감소), $x > ${r}$ 이면 $f' > 0$ (증가). $x = ${r}$ 에서 극소.` : `$x \\lt ${r}$ 이면 $f' > 0$ (증가), $x > ${r}$ 이면 $f' \\lt 0$ (감소). $x = ${r}$ 에서 극대.`,
    };
  },
  rng => { // 여러 단계: 도함수로 극댓값 구하기
    const p = pick(rng, [1, 2]), k = nonzero(rng, -3, 3), ans = 2 * p ** 3 + k;
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${poly([[1, 'x^3'], [-3 * p * p, 'x'], [k, '']])}$ 의 도함수가 $f'(x) = 3x^2 - ${3 * p * p}$ 일 때, $f$ 의 <b>극댓값</b>(극대인 점의 높이)은?`,
      hints: [
        `1단계: $f'(x) = 0$ 인 $x$ 를 찾으세요. $3x^2 = ${3 * p * p}$ 에서 $x = \\pm ${p}$.`,
        `2단계: 부호를 봅니다. $x \\lt -${p}$ 이면 $f' > 0$, $-${p} \\lt x \\lt ${p}$ 이면 $f' \\lt 0$, $x > ${p}$ 이면 $f' > 0$. 오르막에서 내리막으로 바뀌는 곳이 극대입니다.`,
        `3단계: 극대인 $x = -${p}$ 를 $f$ 에 넣으세요(도함수가 아니라 원래 함수에).`,
      ],
      solution: `$f'$ 의 부호가 $x = -${p}$ 에서 $+ \\to -$ 이므로 극대입니다. $f(-${p}) = (-${p})^3 - ${3 * p * p}\\cdot(-${p}) ${k < 0 ? '-' : '+'} ${Math.abs(k)} = ${-(p ** 3)} + ${3 * p ** 3} ${k < 0 ? '-' : '+'} ${Math.abs(k)} = ${ans}$.`,
    };
  },
  rng => { // "왜?" 개념 문제
    const [prompt, right, wrongs, why] = pick(rng, WHY);
    const choices = shuffle(rng, [right, ...wrongs]);
    const k = String(choices.indexOf(right));
    return { kind: 'choice', choices, answer: k, expected: k, prompt, hints: ['$f\'$ 그래프의 <b>높이</b>는 $f$ 그래프의 <b>기울기</b>라는 한 문장으로 돌아가 보세요.'], solution: why };
  },
];

export default {
  id: 'c1u2-03',
  title: 'f와 f′ 그래프 함께 읽기',
  skill: 'c1u2.graph-f-fprime',
  cards: [
    { tag: '생각해 보기', title: '기울기만 모아 그리면',
      html: `<p>언덕 모양의 산길을 왼쪽에서 오른쪽으로 걷는다고 상상해 보세요. 오르막에서는 기울기가 양수이고, 꼭대기에서 잠깐 0이 되고, 내리막에서는 음수가 됩니다.</p>
        <p>걷는 동안 발밑의 기울기만 기록해서 그래프로 그리면 어떤 모양이 될까요? 높이는 버리고 가파른 정도만 남기는 것입니다. 지난 레슨에서 이 "기울기의 그래프"가 바로 도함수 $f'$ 의 그래프라고 했습니다.</p>
        <p>이번 레슨에서는 식 없이 그래프만 보고 $f$ 에서 $f'$ 을, 또 $f'$ 에서 $f$ 를 읽어 내는 연습을 합니다. 종이에 대충 예상 모양을 그려 두고 시작해 보세요.</p>` },

    { tag: '왜 필요한가', title: '식이 없어도 읽어야 한다',
      html: `<p>현실의 그래프에는 식이 없는 경우가 많습니다. 주가 차트, 체온 기록, 신경망의 손실 곡선은 모두 측정값을 이은 선입니다. 이런 그래프에서 "어디서 가장 빨리 변했나", "어디서 방향이 바뀌었나"를 묻는 것이 곧 도함수를 읽는 일입니다.</p>
        <p>식이 있을 때도 그래프 읽기는 쓸모가 있습니다. 미분 계산을 마친 뒤 $f$ 와 $f'$ 의 그래프를 나란히 놓고 부호와 0인 곳이 맞는지 보면, 계산 실수를 빠르게 잡을 수 있습니다.</p>` },

    { tag: '숫자로 먼저', title: '높이와 기울기를 한 표에',
      html: `<p>$f(x) = \\frac{x^3}{3} - x$ 의 여러 점에서 높이 $f(x)$ 와 기울기 $f'(x)$ 를 계산했습니다. 식 $f'(x) = x^2 - 1$ 은 다음 레슨의 규칙으로 얻으니, 지금은 결과만 봅니다.</p>
        ${table}
        <p>$f$ 의 줄을 왼쪽부터 읽으면 $-2$ 에서 $-1$ 까지는 커지고, $-1$ 에서 $1$ 까지는 작아지고, 그 뒤로는 다시 커집니다. 같은 구간에서 $f'$ 의 줄은 양수, 음수, 양수입니다. 그리고 방향이 바뀌는 $x = \\pm1$ 에서 $f'$ 은 정확히 0입니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-1.6, 3.4], height: 240, draw: tableDraw }) },

    { tag: '숫자로 먼저', title: '표 밖의 점에서 기울기 구하기',
      html: `<p>표의 오른쪽 끝 너머, $x = 2.5$ 에서도 같은 식으로 기울기를 구해 봅시다.</p>`,
      check: { kind: 'numeric', answer: 5.25, expected: '5.25',
        prompt: '$x = 2.5$ 에서 $f\'(2.5)$ 는? (표와 같은 $f\'(x) = x^2 - 1$ 을 쓰세요.)',
        hint: '$2.5^2 = 6.25$ 입니다.',
        why: '$f\'(2.5) = 6.25 - 1 = 5.25$. $x = 2$ 의 3보다 훨씬 큽니다. 오른쪽으로 갈수록 오르막이 점점 가팔라진다는 뜻입니다.' } },

    { tag: '직접 해 보기', title: '기울기를 높이로 옮겨 찍기',
      html: `<p>${c(COL.f, '곡선')} 위의 점 P를 천천히 좌우로 끌어 보세요. P에서의 ${c(COL.tan, '접선')} 기울기를 같은 $x$ 위의 ${c(COL.df, '점')}의 <b>높이</b>로 찍습니다. 끌고 다니면 자취가 남는데, 그 자취가 $f'$ 의 그래프입니다.</p>
        <p>함수를 바꿔 가며 먼저 자취를 예상해 보고, 다 그린 뒤 "정답 보기"를 켜서 비교하세요. 종 모양 함수에서 $f'$ 이 어떤 모양이 되는지 특히 눈여겨보세요.</p>`,
      mount: el => createGraph(el, { x: [-3.5, 3.5], y: [-3.5, 3.5], height: 300, state: { which: 'cubic', reveal: false, trail: [] },
        points: [{ id: 'P', x: -2, on: () => 0, color: COL.f, label: 'P', draggable: true, min: -3.4, max: 3.4 }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="reveal"> f′ 정답 보기</label>
          <button data-act="sweep">자동으로 쓸어 보기</button>`,
        draw: pairDraw,
        actions: { sweep: api => { api.state.trail = []; api.animate(t => { api.state.points.P.x = -3.4 + 6.8 * t; }, 3000); } } }) },

    { tag: '일반화', title: '한 문장 규칙: 높이는 기울기',
      html: `<p>표와 그림에서 본 것을 한 문장으로 줄이면 이렇습니다. <b>$f'$ 그래프의 높이는 $f$ 그래프의 기울기입니다.</b> 여기서 나머지 규칙이 모두 따라 나옵니다. 하나씩 펼쳐 봅시다.</p>`,
      steps: [
        `$f'(x) > 0$ (${c(COL.df, '$f\'$')} 이 가로축 위): 그 점의 접선이 오른쪽 위로 향하므로 $f$ 는 오르막입니다. 이런 구간에서 $f$ 가 ${term('증가', 'increasing')}한다고 합니다.`,
        `$f'(x) \\lt 0$ (가로축 아래): 접선이 오른쪽 아래로 향하므로 $f$ 는 내리막, 즉 ${term('감소', 'decreasing')}합니다.`,
        '$f\'(x) = 0$ (가로축과 만남): 접선이 수평입니다. 언덕 꼭대기, 골짜기 바닥, 또는 잠깐 평평한 곳입니다.',
        '$|f\'(x)|$ 가 크다(가로축에서 멀다): 그 점에서 $f$ 가 가파릅니다. 가로축 위로 멀면 가파른 오르막, 아래로 멀면 가파른 내리막입니다.',
      ] },

    { tag: '일반화', title: '꼭대기와 바닥에서 일어나는 일',
      html: `<p>언덕 꼭대기에서는 무슨 일이 일어날까요? 꼭대기 직전까지는 오르막($f' > 0$), 직후부터는 내리막($f' \\lt 0$)입니다. 그래서 $f'$ 은 양수에서 음수로 <b>가로축을 뚫고 내려갑니다</b>. 이런 점을 ${term('극대', 'local maximum')}라고 합니다.</p>
        <p>골짜기 바닥은 반대입니다. $f'$ 이 음수에서 양수로 가로축을 뚫고 올라가고, 이런 점을 ${term('극소', 'local minimum')}라고 합니다. 위 그림에서 $x = -1$ 은 극대, $x = 1$ 은 극소입니다. ("극"은 그 근처에서만 가장 높거나 낮다는 뜻입니다. 오른쪽 끝으로 가면 $f$ 는 극대보다 더 높아집니다.)</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-1.6, 3], height: 280, draw: peakDraw }) },

    { tag: '일반화', title: '부호만 보고 극대·극소 가리기',
      html: `<p>이번에는 그래프 없이 $f'$ 의 부호만 보고 판단해 봅시다.</p>`,
      check: { kind: 'choice', answer: 0, expected: '0',
        choices: ['극대', '극소', '극대도 극소도 아니다', '알 수 없다'],
        prompt: '어떤 함수의 $f\'$ 이 $x = 4$ 에서 0이고, $x = 4$ 의 왼쪽에서는 양수, 오른쪽에서는 음수입니다. $x = 4$ 에서 $f$ 는?',
        hint: '왼쪽은 오르막, 오른쪽은 내리막입니다. 어떤 모양인가요?',
        why: '오르막을 올라와서 내리막으로 바뀌는 곳은 언덕 꼭대기, 즉 극대입니다. $f\'$ 이 $+$ 에서 $-$ 로 가로축을 지납니다.' } },

    { tag: '생각해 보기', title: 'f′ = 0이면 언제나 꼭대기나 바닥일까',
      html: `<p>$f(x) = x^3$ 을 봅시다. 도함수는 $f'(x) = 3x^2$ 이고 $x = 0$ 에서 0입니다. 접선도 수평입니다. 그런데 그래프를 보면 $x = 0$ 은 꼭대기도 바닥도 아닙니다. 왼쪽에서도 올라오고 오른쪽으로도 계속 올라갑니다.</p>
        <p>차이는 부호에 있습니다. $3x^2$ 은 $x = 0$ 의 양쪽에서 모두 양수라서, $f'$ 그래프가 가로축에 <b>닿기만 하고</b> 뚫고 지나가지 않습니다. 오르막이 잠깐 평평해졌다가 다시 오르막이 될 뿐입니다.</p>`,
      mount: el => createGraph(el, { x: [-1.7, 1.7], y: [-2.5, 4], height: 260, draw: cubeDraw }) },

    { tag: '생각해 보기', title: '극값이 되는 조건',
      html: `<p>$x^3$ 에서 본 것을 극대·극소의 조건으로 정리해 봅시다.</p>`,
      check: { kind: 'choice', answer: 2, expected: '2',
        choices: ['$f\'(c) = 0$ 이면 반드시 극대다', '$f\'(c) = 0$ 이면 반드시 극대 또는 극소다', '$f\'(c) = 0$ 이고, $c$ 의 양쪽에서 $f\'$ 의 부호가 바뀌어야 극대나 극소다', '$f\'(c) \\ne 0$ 이어야 극값이다'],
        prompt: '지금까지 본 내용을 바르게 정리한 것은?',
        hint: '$x^3$ 은 $f\'(0) = 0$ 인데 극값이 아니었습니다. 무엇이 부족했나요?',
        why: '$f\'(c) = 0$ 은 후보를 찾는 조건일 뿐입니다. 부호가 $+ \\to -$ 로 바뀌면 극대, $- \\to +$ 로 바뀌면 극소, 바뀌지 않으면 극값이 아닙니다. 이 판정법은 함수 분석 단원에서 자세히 다룹니다.' } },

    { tag: '일반화', title: '가장 가파른 곳은 f′의 꼭대기',
      html: `<p>$f'$ 의 높이가 $f$ 의 가파른 정도이므로, $f$ 가 가장 가파르게 올라가는 곳은 $f'$ 이 가장 높은 곳, 즉 $f'$ 그래프의 꼭대기입니다. 가장 가파르게 내려가는 곳은 $f'$ 그래프의 바닥입니다.</p>
        <p>$f(x) = 2\\sin x$ 로 확인합니다. $x = 0$ 에서 가장 가파르게 오르고 $2\\cos 0 = 2$ 로 $f'$ 이 최대입니다. $x = \\pi$ 에서 가장 가파르게 내려가고 $2\\cos\\pi = -2$ 로 $f'$ 이 최소입니다. 주의할 점은 $f$ 의 꼭대기($x = \\frac\\pi2$)가 $f'$ 의 꼭대기가 <b>아니라</b> $f'$ 이 0인 곳이라는 것입니다. 두 그래프의 특징적인 점들은 서로 엇갈려 있습니다.</p>`,
      mount: el => createGraph(el, { x: [-1, 7], y: [-2.8, 2.8], height: 260, draw: steepDraw }) },

    { tag: '직접 해 보기', title: '높이는 f′에 나타나지 않는다',
      html: `<p>$f$ 의 그래프 전체를 위아래로 옮겨 보세요($C$). 모든 점이 똑같이 움직이므로 각 점의 ${c(COL.tan, '접선')}은 평행하게 옮겨질 뿐 기울기는 그대로입니다. 그래서 ${c(COL.df, '$f\'$')} 은 꿈쩍도 하지 않습니다.</p>
        <p>정의로 보면 더 분명합니다. $\\dfrac{(f(x+h) + C) - (f(x) + C)}{h}$ 에서 $C$ 가 서로 지워집니다. 거꾸로 말하면, $f'$ 그래프만 보고는 $f$ 의 <b>모양</b>은 알 수 있어도 <b>높이</b>는 알 수 없습니다.</p>`,
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-3, 4], height: 270, state: { C: 1, x0: -1.5 },
        controls: `<label class="row">C <input type="range" min="-2" max="2" step="0.1" data-s="C"><b data-out="C"></b></label>
          <label class="row">접선 위치 <input type="range" min="-2.3" max="2.3" step="0.1" data-s="x0"></label>`,
        draw: shiftDraw }) },

    { tag: '유도', title: '왜 f′ > 0이면 오르막인가',
      html: `<p>그림으로는 당연해 보이지만, 정의에서 직접 이유를 찾을 수 있습니다. $f'(a) > 0$ 이라고 해 봅시다.</p>`,
      steps: [
        '<b>1단계.</b> 정의에 따라 $h$ 가 충분히 작으면 차분몫 $\\dfrac{f(a+h) - f(a)}{h}$ 는 $f\'(a)$ 에 아주 가깝습니다. $f\'(a)$ 가 양수이므로, 충분히 작은 $h$ 에서는 차분몫도 양수입니다.',
        '<b>2단계.</b> $h > 0$ (오른쪽 점)이면, 양수인 차분몫에 양수 $h$ 를 곱해 $f(a+h) - f(a) > 0$. 즉 $a$ 바로 오른쪽의 점은 $f(a)$ 보다 <b>높습니다</b>.',
        '<b>3단계.</b> $h \\lt 0$ (왼쪽 점)이면, 양수인 차분몫에 음수 $h$ 를 곱해 $f(a+h) - f(a) \\lt 0$. 즉 $a$ 바로 왼쪽의 점은 $f(a)$ 보다 <b>낮습니다</b>.',
        '<b>결론.</b> $a$ 근처에서 왼쪽은 낮고 오른쪽은 높습니다. 이것이 "$a$ 에서 오르막"의 정확한 뜻입니다. 구간 전체에서 $f\' > 0$ 이면 구간 전체에서 증가한다는 더 강한 결론에는 평균값 정리가 필요합니다(완료 화면의 "더 엄밀하게", 그리고 평균값 정리 레슨).',
      ] },

    { tag: '흔한 오해', title: '두 그래프를 섞어 읽는 오해',
      html: `<div class="note warn"><b>오해 1. "$f'$ 이 크면 $f$ 도 크다"</b>
          $f'$ 의 높이는 $f$ 의 기울기이지 높이가 아닙니다. 위의 $x^3/3 - x$ 에서 $f'(-2) = 3$ 으로 크지만 $f(-2) \\approx -0.67$ 은 음수입니다. $f$ 를 위아래로 옮겨도 $f'$ 은 그대로라는 것을 떠올리세요.</div>
        <div class="note warn"><b>오해 2. "$f'$ 그래프가 내려가면 $f$ 도 내려간다"</b>
          $f$ 의 증감을 정하는 것은 $f'$ 의 <b>부호</b>입니다. $f'$ 이 양수이면서 줄고 있으면 $f$ 는 여전히 오르막이고, 오르막이 점점 완만해질 뿐입니다.</div>
        <div class="note warn"><b>오해 3. "$f'(c) = 0$ 이면 극값이다"</b>
          $x^3$ 이 반례입니다. 부호가 바뀌어야 극값입니다.</div>` },

    { tag: '풀이 예제', title: 'f에서 f′ 그리기',
      html: '<p>문제: $f(x) = \\frac{x^3}{3} - x$ 의 그래프만 보고 $f\'$ 의 그래프를 그려라. 식은 쓰지 않고 그래프에서 읽습니다.</p>',
      mount: el => createGraph(el, { x: [-2.6, 2.6], y: [-1.6, 3.2], height: 240, draw: g => { g.hline(0, COL.axis, 1, null); g.fn(cub, COL.f, 2.5); return c(COL.f, '$f$ 만 그린 그림'); } }),
      steps: [
        '<b>평평한 곳부터.</b> 수평 접선은 언덕 꼭대기 $x = -1$ 과 골짜기 바닥 $x = 1$ 에 있습니다. 여기서 $f\' = 0$ 이므로 $f\'$ 그래프는 $x = \\pm1$ 에서 가로축을 지납니다.',
        '<b>부호.</b> $x \\lt -1$ 과 $x > 1$ 은 오르막이므로 $f\' > 0$ (가로축 위). $-1 \\lt x \\lt 1$ 은 내리막이므로 $f\' \\lt 0$ (가로축 아래).',
        '<b>가장 가파른 곳.</b> 내리막 구간에서 가장 가파른 곳은 가운데 $x = 0$ 입니다. 그래서 $f\'$ 은 $x = 0$ 에서 가장 낮습니다. 양 끝으로 갈수록 오르막이 점점 가팔라지므로 $f\'$ 은 양쪽으로 계속 커집니다.',
        '<b>종합.</b> $x = \\pm1$ 을 지나고 $x = 0$ 에서 가장 낮으며 양쪽으로 올라가는 U자 모양입니다. 실제로 $f\'(x) = x^2 - 1$ 이고, 가장 낮은 값은 $f\'(0) = -1$ 입니다. "직접 해 보기" 카드의 자취와 같습니다.',
      ] },

    { tag: '풀이 예제', title: 'f′에서 f 읽기',
      html: `<p>문제: 어떤 함수의 도함수가 $f'(x) = (x + 1)(x - 2)$ 이고 아래가 그 그래프입니다. $f$ 는 어디서 증가·감소하고, 극대와 극소는 어디인가?</p>`,
      mount: el => createGraph(el, { x: [-3, 4], y: [-4, 5], height: 280, state: { showF: false },
        controls: '<label class="row"><input type="checkbox" data-s="showF"> f 의 한 예 보기</label>', draw: reverseDraw }),
      steps: [
        '<b>가로축과 만나는 곳.</b> $f\'(x) = 0$ 인 곳은 $x = -1$ 과 $x = 2$ 입니다. 여기가 극대·극소의 후보입니다.',
        `<b>부호 읽기.</b> $x \\lt -1$ 이면 두 인수가 모두 음수라 곱은 양수(${c(COL.ddf, '가로축 위')}). $-1 \\lt x \\lt 2$ 이면 하나만 음수라 음수(${c(COL.df, '가로축 아래')}). $x > 2$ 이면 둘 다 양수라 양수입니다.`,
        '<b>증감.</b> $f$ 는 $x \\lt -1$ 에서 증가, $-1 \\lt x \\lt 2$ 에서 감소, $x > 2$ 에서 다시 증가합니다.',
        '<b>극값.</b> $x = -1$ 에서 부호가 $+ \\to -$ 이므로 극대, $x = 2$ 에서 $- \\to +$ 이므로 극소입니다. 다만 극대·극소의 <b>높이</b>는 $f\'$ 만으로는 정할 수 없습니다. 그림의 $f$ 는 가능한 여러 함수 중 하나($C = 0$ 인 것)일 뿐입니다.',
      ],
      check: { kind: 'numeric', answer: 1, expected: '1',
        prompt: '같은 방법으로: $g\'(x) = (x - 1)(x - 5)$ 일 때, $g$ 가 <b>극대</b>인 $x$ 는?',
        hint: '$g\' = 0$ 인 곳은 $x = 1, 5$ 입니다. 각 점에서 부호가 어느 쪽으로 바뀌나요?',
        why: '$x \\lt 1$ 에서 $g\' > 0$, $1 \\lt x \\lt 5$ 에서 $g\' \\lt 0$, $x > 5$ 에서 $g\' > 0$. $x = 1$ 에서 $+ \\to -$ 이므로 극대, $x = 5$ 는 극소입니다.' } },

    { tag: 'AI 연결', title: '기울기의 부호가 학습 방향을 정한다',
      html: `<p>신경망 학습은 손실 $L(w)$ 의 골짜기 바닥을 찾는 일입니다. 이번 레슨의 규칙을 그대로 쓰면, $L'(w) > 0$ 인 곳(오르막)에서는 $w$ 를 <b>줄이고</b>, $L'(w) \\lt 0$ 인 곳(내리막)에서는 <b>늘리면</b> 바닥 쪽으로 갑니다. 한 줄로 쓰면 ${term('경사하강법', 'gradient descent')} $$w \\leftarrow w - \\eta\\, L'(w)$$ 입니다. $\\eta$ 는 걸음 크기를 정하는 학습률입니다.</p>` },

    { tag: 'AI 연결', title: '경사하강법을 한 걸음씩',
      html: `<p>"한 걸음"을 여러 번 눌러 보세요.</p>
        <p>바닥에 가까워질수록 $|L'(w)|$ 이 작아져서 걸음이 저절로 줄어듭니다. $\\eta$ 를 크게 하면 바닥을 건너뛰어 반대편으로 넘어가기도 합니다. $L'(w) = 0$ 인 곳에서 학습이 멈추는데, 앞에서 본 대로 그런 곳이 항상 바닥인 것은 아닙니다. 자세한 내용은 함수 분석 단원의 경사하강법 레슨에서 다룹니다.</p>`,
      mount: el => createGraph(el, { x: [-2.5, 4], y: [-0.3, 6.5], height: 280, state: { eta: 0.5, path: [-2] },
        controls: `<label class="row">η <input type="range" min="0.1" max="1.9" step="0.1" data-s="eta"><b data-out="eta"></b></label>
          <div class="row"><button data-act="step">한 걸음</button><button data-act="reset">처음으로</button></div>`,
        draw: gdDraw,
        actions: {
          step: api => { const s = api.state, w = s.path[s.path.length - 1]; s.path = [...s.path, w - s.eta * dL(w)]; api.redraw(); },
          reset: api => { api.state.path = [-2]; api.redraw(); },
        } }) },
  ],
  extras: [
    { kind: 'rigor', title: '평균값 정리: 부호와 증감을 잇는 다리',
      html: `<p>"구간에서 $f' > 0$ 이면 그 구간에서 증가"를 증명하려면 한 점 근처의 정보(유도 카드)를 구간 전체로 넓혀야 합니다. 그 다리가 ${term('평균값 정리', 'mean value theorem')}입니다.</p>
        <p><b>평균값 정리.</b> $f$ 가 $[a, b]$ 에서 연속이고 $(a, b)$ 에서 미분가능하면, 어떤 $c \\in (a, b)$ 에서 $f'(c) = \\dfrac{f(b) - f(a)}{b - a}$. (할선과 평행한 접선이 반드시 있다.)</p>
        <p><b>따름정리.</b> 구간에서 항상 $f' > 0$ 이면, 그 구간의 $x_1 \\lt x_2$ 에 대해 $f(x_2) - f(x_1) = f'(c)(x_2 - x_1) > 0$ 이므로 $f$ 는 증가합니다. 같은 논리로 $f' \\equiv 0$ 이면 $f$ 는 상수이고, $f' = g'$ 이면 $f - g$ 는 상수입니다. "$f'$ 만으로는 높이를 알 수 없다"의 정확한 형태가 이것입니다.</p>
        <p><b>페르마 정리.</b> $f$ 가 $c$ 에서 극값을 갖고 미분가능하면 $f'(c) = 0$. 증명은 유도 카드의 논리와 같습니다. $f'(c) > 0$ 이면 오른쪽이 더 높아 극대가 아니고 왼쪽이 더 낮아 극소도 아닙니다. 역은 성립하지 않습니다: $x^3$ 은 $x = 0$ 에서 $f' = 0$ 이지만 극값이 아닙니다.</p>` },
  ],
  practice: { count: 7, generators },
};
