// C1-U2 도함수: 정의와 기본 규칙 · 레슨 3: f와 f′ 그래프 함께 읽기
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

const FN = {
  cubic: { label: 'x³/3 − x', f: x => x ** 3 / 3 - x, df: x => x * x - 1 },
  sin: { label: '2 sin x', f: x => 2 * Math.sin(x), df: x => 2 * Math.cos(x) },
  bump: { label: '종 모양 3e^(−x²/2)', f: x => 3 * Math.exp(-x * x / 2), df: x => -3 * x * Math.exp(-x * x / 2) },
  loss: { label: '손실 곡선 (x−1)²/2 + 0.5', f: x => (x - 1) ** 2 / 2 + 0.5, df: x => x - 1 },
};

// P를 끌면 그 점의 접선 기울기가 같은 x 위의 주황 점(높이 = 기울기)으로 찍히고, 자취가 f′ 그래프가 된다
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
  for (const [tx, ty] of s.trail) g.dot(tx, ty, 'rgba(192,105,46,0.45)', 2.5);
  g.line(x, P.y, m, COL.tan, 2);
  g.segment(x, P.y, x, m, COL.axis, 1.5, [3, 3]);
  g.dot(x, m, COL.df, 7);
  const mood = Math.abs(m) < 0.05 ? '평평함: $f\'(x) = 0$ (극대·극소 후보)' : m > 0 ? '올라가는 중: $f\'(x) > 0$' : '내려가는 중: $f\'(x) < 0$';
  return `<span style="color:${COL.f}">$f(${fmt(x, 2)}) = ${fmt(P.y, 2)}$</span><br>
    <span style="color:${COL.df}">$f'(${fmt(x, 2)}) = ${fmt(m, 2)}$</span><br>${mood}`;
}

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
        draw: (g, s) => { g.fn(f, COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), (3 * a * a - 3 * p * p) / p ** 3, COL.tan, 2); return `접선 기울기 = <b>${fmt((3 * a * a - 3 * p * p) / p ** 3, 2)}</b>`; } }),
      check: api => Math.abs(api.get().P - target) < 0.13,
      expected: { get: () => ({ P: target }) },
      hints: ['접선(파란색)이 수평이 되는 곳을 찾으세요.', `이 곡선에는 수평 접선이 $x = \\pm${p}$ 두 곳에 있습니다. ${wantMax ? '언덕 꼭대기' : '골짜기 바닥'}는 어느 쪽인가요?`],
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
    const sgn = pick(rng, [1, -1]), c = pick(rng, [-2, -1, 0, 1, 2]);
    const f = x => sgn * (x ** 3 - 3 * x) / 2, dsign = Math.sign(sgn * (3 * c * c - 3));
    const ans = dsign > 0 ? 0 : dsign < 0 ? 1 : 2;
    const choices = ['$f\'(c) > 0$', '$f\'(c) < 0$', '$f\'(c) = 0$'];
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `그래프의 함수 $f$에서 $c = ${c}$ 일 때 $f'(c)$ 의 부호는?`,
      mount: el => createGraph(el, { width: 380, height: 260, x: [-3, 3], y: [-4, 4], draw: g => { g.fn(f, COL.f, 2.5); g.vline(c, COL.sec, 1.5); g.dot(c, f(c), COL.sec, 6); return ''; } }),
      hints: ['그 점에서 왼쪽에서 오른쪽으로 걸어간다고 상상하세요. 오르막? 내리막? 평지?'],
      solution: ['그 점에서 그래프가 올라가므로 접선 기울기가 양수입니다.', '그 점에서 그래프가 내려가므로 접선 기울기가 음수입니다.', '그 점은 언덕 꼭대기나 골짜기 바닥이라 접선이 수평입니다.'][ans],
    };
  },
  rng => { // f′의 부호 → f의 증감 구간
    const r = randInt(rng, -2, 2), up = rng() < 0.5;
    const choices = [`$x < ${r}$ 에서 증가, $x > ${r}$ 에서 감소`, `$x < ${r}$ 에서 감소, $x > ${r}$ 에서 증가`, '항상 증가', '항상 감소'];
    const ans = up ? 1 : 0;
    return {
      kind: 'choice', choices, answer: String(ans), expected: String(ans),
      prompt: `$f'(x) = ${up ? '' : '-'}2(${r < 0 ? `x + ${-r}` : r === 0 ? 'x' : `x - ${r}`})$ 일 때 $f$의 증가·감소는?`,
      hints: ['$f\'(x) > 0$ 인 구간에서 $f$는 증가, $f\'(x) < 0$ 인 구간에서 감소합니다.', `$x = ${r}$ 의 왼쪽과 오른쪽에서 $f'$의 부호를 따져 보세요.`],
      solution: up ? `$x < ${r}$ 이면 $f' < 0$ (감소), $x > ${r}$ 이면 $f' > 0$ (증가). $x = ${r}$ 에서 극소.` : `$x < ${r}$ 이면 $f' > 0$ (증가), $x > ${r}$ 이면 $f' < 0$ (감소). $x = ${r}$ 에서 극대.`,
    };
  },
];

export default {
  id: 'c1u2-03',
  title: 'f와 f′ 그래프 함께 읽기',
  skill: 'c1u2.graph-f-fprime',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>언덕 모양 그래프 위를 왼쪽에서 오른쪽으로 걸어간다고 상상해 보세요. 오르막에서는 기울기가 양수, 꼭대기에서는 0, 내리막에서는 음수입니다. 그렇다면 "기울기"만 모아서 그래프로 그리면 어떤 모양이 될까요? 먼저 손으로 대충 그려 보세요.</p>' },
    { kind: 'explore', title: '기울기를 높이로 옮겨 찍기',
      html: '<p>검은 곡선 위의 점 P를 천천히 좌우로 끌어 보세요. 주황 점의 <b>높이</b>가 P에서의 <b>접선 기울기</b>입니다. 끌고 다니면 주황 자취가 남는데, 이것이 도함수 $f\'$의 그래프입니다. 다 그렸으면 정답을 켜서 비교하세요.</p>',
      mount: el => createGraph(el, { x: [-3.5, 3.5], y: [-3.5, 3.5], state: { which: 'cubic', reveal: false, trail: [] },
        points: [{ id: 'P', x: -2, on: () => 0, color: COL.f, label: 'P', draggable: true, min: -3.4, max: 3.4 }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="reveal"> f′ 정답 보기</label>
          <button data-act="sweep">자동으로 쓸어 보기</button>`,
        draw: pairDraw,
        actions: { sweep: api => { api.state.trail = []; api.animate(t => { api.state.points.P.x = -3.4 + 6.8 * t; }, 3000); } } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">$f'$의 <b>높이</b>는 $f$의 <b>기울기</b>다. 그래서 $f'$의 부호는 $f$가 오르는지 내리는지를, $f' = 0$ 인 곳은 평평한 곳을 알려 준다.</p>
        <table class="result"><tr><th>$f$ 그래프</th><th>$f'$ 그래프</th></tr>
          <tr><td>${term('증가', 'increasing')}</td><td>가로축 위 ($f' > 0$)</td></tr>
          <tr><td>${term('감소', 'decreasing')}</td><td>가로축 아래 ($f' < 0$)</td></tr>
          <tr><td>${term('극대', 'local maximum')} (언덕 꼭대기)</td><td>$+$ 에서 $-$ 로 가로축을 통과</td></tr>
          <tr><td>${term('극소', 'local minimum')} (골짜기 바닥)</td><td>$-$ 에서 $+$ 로 가로축을 통과</td></tr>
          <tr><td>가장 가파른 곳</td><td>$|f'|$ 가 가장 큰 곳</td></tr></table>
        <p class="muted">주의: $f'$ 그래프의 높이는 $f$의 높이와 아무 관계가 없습니다. $f$를 위로 3만큼 올려도 $f'$는 그대로입니다.</p>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = \\frac{x^3}{3} - x$ 의 그래프만 보고 $f\'$ 의 그래프를 그려라.',
        '평평한 곳(수평 접선)을 먼저 찾습니다: 언덕 꼭대기 $x = -1$, 골짜기 바닥 $x = 1$. 여기서 $f\' = 0$ 이므로 $f\'$ 그래프는 $x = \\pm1$ 에서 가로축을 지납니다.',
        '$x < -1$ 과 $x > 1$ 은 오르막 → $f\' > 0$. $-1 < x < 1$ 은 내리막 → $f\' < 0$. 가장 가파른 내리막은 $x = 0$ (기울기 $-1$).',
        '종합하면 $x = \\pm1$ 을 지나고 $x = 0$ 에서 최저 $-1$ 인 아래로 볼록한(골짜기 모양) 포물선: 실제로 $f\'(x) = x^2 - 1$ 입니다. 탐험에서 자취로 확인해 보세요.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 기울기의 부호가 학습 방향을 정한다',
      html: `<ul><li>탐험의 "손실 곡선"을 골라 보세요. 손실 $L(w)$를 줄이려면 $L'(w) > 0$ 인 곳에서는 $w$를 <b>줄이고</b>, $L'(w) < 0$ 인 곳에서는 <b>늘리면</b> 됩니다. 한 줄로 쓰면 ${term('경사 하강법', 'gradient descent')} $w \\leftarrow w - \\eta\\,L'(w)$.</li>
        <li>$L'(w) = 0$ 인 곳에서 학습이 멈춥니다. 이것이 최솟값일 수도 있지만, 극대점이나 평평한 고원일 수도 있습니다. 고차원 손실 지형에서는 이런 ${term('안장점', 'saddle point')}이 특히 많습니다.</li>
        <li>$|L'(w)|$ 가 크면 한 걸음이 커지고, 바닥 근처에서는 기울기가 작아져 걸음이 저절로 줄어듭니다. 학습률 $\\eta$는 이 걸음의 배율입니다.</li></ul>` },
    { kind: 'rigor', title: '평균값 정리: 부호와 증감을 잇는 다리',
      html: `<p>"$f' > 0$ 이면 증가"는 그림으로는 당연하지만, 증명에는 ${term('평균값 정리', 'mean value theorem')}가 필요합니다.</p>
        <p><b>평균값 정리.</b> $f$가 $[a, b]$에서 연속이고 $(a, b)$에서 미분가능하면, 어떤 $c \\in (a, b)$ 에서 $f'(c) = \\dfrac{f(b) - f(a)}{b - a}$. (할선과 평행한 접선이 반드시 있다.)</p>
        <p><b>따름정리.</b> 구간에서 항상 $f' > 0$ 이면, 그 구간의 $x_1 < x_2$ 에 대해 $f(x_2) - f(x_1) = f'(c)(x_2 - x_1) > 0$ 이므로 $f$는 증가합니다. 같은 논리로 $f' \\equiv 0$ 이면 $f$는 상수입니다.</p>
        <p><b>페르마 정리.</b> $f$가 $c$에서 극값을 갖고 미분가능하면 $f'(c) = 0$. 역은 성립하지 않습니다: $x^3$ 은 $x = 0$ 에서 $f' = 0$ 이지만 극값이 아닙니다.</p>` },
  ],
  practice: { count: 6, generators },
};
