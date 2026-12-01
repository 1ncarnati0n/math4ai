// C1-U1 극한과 연속 · 레슨 3: 연속성과 불연속의 종류 (+ 중간값 정리)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();

// 조각 함수 f(x) = x^2 (x<1), m x + b (x>=1). b를 조절해 이음새를 맞추는 탐험
function seamDraw(g, s) {
  const left = x => x * x, right = x => s.m * x + s.b;
  g.fn(left, COL.f, 2.5, null, g.X[0], 1 - 1e-9);
  g.fn(right, COL.f, 2.5, null, 1, g.X[1]);
  const L = 1, R = s.m + s.b;
  g.dot(1, L, COL.f, 5, true);
  g.dot(1, R, COL.f, 6);
  const ok = Math.abs(L - R) < 1e-9;
  return `좌극한 = 1 · 우극한 = f(1) = ${fmt(R)}<br>${ok ? '<i class="ic ok"></i><b>연속</b>: 이음새가 맞았습니다. 연필을 떼지 않고 그릴 수 있어요.' : `<i class="ic bad"></i>점프 크기 ${fmt(R - L)}: 불연속`}`;
}

// 중간값 정리: 연속함수가 f(a)<0<f(b)이면 사이에 근이 있다. 이분법으로 찾기
function ivtDraw(g, s) {
  const f = x => x ** 3 - x - 1;
  g.fn(f, COL.f, 2.5);
  g.hline(0, COL.axis, 1, null);
  g.rect(s.lo, -6, s.hi - s.lo, 12, 'rgba(122,94,168,0.10)');
  g.dot(s.lo, f(s.lo), COL.df, 6); g.dot(s.hi, f(s.hi), COL.ddf, 6);
  return `구간 [${fmt(s.lo, 5)}, ${fmt(s.hi, 5)}] (폭 ${fmt(s.hi - s.lo, 5)})<br>f(왼끝) = ${fmt(f(s.lo))} &lt; 0 &lt; f(오른끝) = ${fmt(f(s.hi))}<br><span class="muted">부호가 바뀌는 구간 안에는 반드시 근이 있습니다.</span>`;
}

const generators = [
  rng => { // 조각 함수가 연속이 되는 상수
    const a = randInt(rng, -2, 2), m = nonzero(rng), c = randInt(rng, -3, 3);
    // f(x) = x^2 + c (x < a), m x + k (x >= a). 연속이려면 a^2 + c = m a + k
    const k = a * a + c - m * a;
    return {
      kind: 'numeric', answer: k, expected: String(k),
      prompt: `$f(x) = \\begin{cases} x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)} & x < ${a} \\\\ ${m}x + k & x \\ge ${a} \\end{cases}$ 가 $x = ${a}$ 에서 연속이 되는 $k$ 는?`,
      hints: ['두 조각이 $x = ' + a + '$ 에서 같은 높이에서 만나야 합니다.', `$(${a})^2 + (${c}) = ${m}\\cdot(${a}) + k$`],
      solution: `$${a * a + c} = ${m * a} + k$ 이므로 $k = ${k}$`,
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
    const c = pick(rng, cases);
    const choices = ['제거 가능한 불연속 (구멍)', '점프 불연속', '무한 불연속 (수직 점근선)'];
    return {
      kind: 'choice', choices, answer: String(c.ans), expected: String(c.ans),
      prompt: `$${c.tex}$ 에서의 불연속은 어떤 종류인가?`,
      hints: ['극한이 존재하면 구멍, 좌우 극한이 유한하지만 다르면 점프, 값이 무한히 커지면 무한 불연속입니다.'],
      solution: choices[c.ans],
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
];

export default {
  id: 'c1u1-03',
  title: '연속성과 불연속의 종류',
  skill: 'c1u1.continuity',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>두 조각으로 된 함수가 있습니다. 왼쪽은 $y = x^2$ 이고 오른쪽은 직선입니다. 직선의 절편 $b$를 얼마로 하면 연필을 떼지 않고 한 번에 그릴 수 있을까요?</p>' },
    { kind: 'explore', title: '이음새 맞추기',
      html: '<p>$m$(기울기)과 $b$(절편)를 움직여 $x = 1$에서 두 조각이 만나게 하세요. 여러 $m$ 값에서 해 보면 $m + b$에 어떤 규칙이 있나요?</p>',
      mount: el => createGraph(el, { x: [-2, 3], y: [-2, 6], state: { m: 1, b: 2 },
        controls: '<label class="row">m <input type="range" min="-2" max="3" step="0.5" data-s="m"></label><label class="row">b <input type="range" min="-3" max="4" step="0.5" data-s="b"></label>', draw: seamDraw }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('연속', 'continuous')}은 "극한값 = 함숫값", 즉 그래프에 끊김이 없다는 뜻이다.</p>
        <p>$f$가 $x = a$에서 연속 $\\iff$ ① $f(a)$가 정의되고, ② $\\lim_{x\\to a} f(x)$가 존재하고, ③ 둘이 같다.</p>
        <ul><li><b>제거 가능한 불연속</b>: 극한은 있는데 함숫값이 없거나 다름 (구멍). 한 점만 고치면 연속이 됩니다.</li>
        <li><b>점프 불연속</b>: 좌극한 ≠ 우극한.</li>
        <li><b>무한 불연속</b>: 값이 $\\pm\\infty$로 발산 (수직 점근선).</li></ul>
        <p class="big-idea">${term('중간값 정리', 'intermediate value theorem')}: 닫힌 구간에서 연속인 함수는 양 끝값 사이의 모든 값을 지난다.</p>` },
    { kind: 'explore', title: '중간값 정리로 근 찾기 (이분법)',
      html: '<p>$f(x) = x^3 - x - 1$ 은 연속이고 $f(1) < 0 < f(2)$ 입니다. <b>반으로 나누기</b>를 누를 때마다 부호가 바뀌는 쪽 절반만 남깁니다.</p>',
      mount: el => createGraph(el, { x: [0, 2.5], y: [-3, 6], state: { lo: 1, hi: 2 }, controls: '<button data-act="half">반으로 나누기</button><button data-act="reset">처음으로</button>', draw: ivtDraw,
        actions: {
          half: api => { const s = api.state, f = x => x ** 3 - x - 1, m = (s.lo + s.hi) / 2; if (f(m) < 0) s.lo = m; else s.hi = m; api.redraw(); },
          reset: api => { api.state.lo = 1; api.state.hi = 2; api.redraw(); },
        } }) },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = \\begin{cases} x^2 & x < 1 \\\\ 2x + b & x \\ge 1 \\end{cases}$ 가 연속이 되는 $b$를 구하라.',
        '다항식 조각들은 각자의 구간에서 연속이므로, 이음새 $x = 1$만 확인하면 됩니다.',
        '좌극한 $= 1^2 = 1$, 우극한 $= f(1) = 2 + b$.',
        '$1 = 2 + b$ 이므로 $b = -1$.',
      ] },
    { kind: 'rigor', title: '연속의 ε-δ 정의와 중간값 정리',
      html: `<p>$f$가 $a$에서 연속 $\\iff \\forall\\varepsilon > 0\\ \\exists\\delta > 0:\\ |x - a| < \\delta \\Rightarrow |f(x) - f(a)| < \\varepsilon$. (극한의 정의에서 $0 < |x - a|$ 조건이 빠지고 $L$ 자리에 $f(a)$가 들어갔습니다.)</p>
        <p>중간값 정리는 실수의 <b>완비성</b>(빈틈이 없음)에 기대고 있습니다. 증명 개요: $S = \\{x \\in [a, b] : f(x) < k\\}$ 의 상한 $c$를 잡으면, 연속성 때문에 $f(c) < k$ 도 $f(c) > k$ 도 모순이 되어 $f(c) = k$ 입니다. 유리수만 있는 세계에서는 $x^2 - 2$ 가 부호를 바꿔도 근이 없으므로 이 정리가 실패합니다.</p>` },
  ],
  practice: { count: 6, generators },
};
