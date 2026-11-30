// C1-U2 도함수: 정의와 기본 규칙 · 레슨 1: 할선에서 접선으로 (순간변화율)
import { createGraph, COL, fmt } from '../../js/viz/graph.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
// 다항식 TeX: poly([[3, 'x^2'], [-1, 'x'], [2, '']]) → "3x^2 - x + 2"
const poly = ts => ts.filter(([c]) => c).map(([c, v], i) => (c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + (Math.abs(c) === 1 && v ? '' : Math.abs(c)) + v).join('') || '0';

const FN = {
  sq: { label: 'x²', f: x => x * x, df: x => 2 * x },
  cub: { label: '½x³ − 1.5x', f: x => 0.5 * x ** 3 - 1.5 * x, df: x => 1.5 * x * x - 1.5 },
};

// 점 P(a, f(a))와 Q(a+h, f(a+h))를 잇는 할선. h → 0 이면 접선이 된다.
function secDraw(g, s) {
  const F = FN[s.which], P = s.points.P;
  P.y = F.f(P.x);
  const a = P.x, h = Math.abs(s.h) < 1e-9 ? 1e-9 : s.h, fa = F.f(a), fb = F.f(a + h);
  const m = (fb - fa) / h;
  g.fn(F.f, COL.f, 2.5);
  if (s.showTan) g.line(a, fa, F.df(a), COL.tan, 2, [6, 4]);
  g.line(a, fa, m, COL.sec, 2.5);
  g.segment(a, fa, a + h, fa, COL.axis, 1.5, [3, 3]);           // Δx
  g.segment(a + h, fa, a + h, fb, COL.df, 2);                    // Δy
  g.dot(a + h, fb, COL.sec, 6);
  g.text(a + h, fb, 'Q', COL.sec);
  return `$h = ${fmt(h, 4)}$<br>
    <span style="color:${COL.sec}">할선 기울기 $\\dfrac{f(a+h) - f(a)}{h} = ${fmt(m, 4)}$</span><br>
    <span style="color:${COL.tan}">접선 기울기 $f'(a) = ${fmt(F.df(a), 4)}$</span><br>
    <span class="muted">차이: ${fmt(m - F.df(a), 4)}</span>`;
}

const generators = [
  rng => { // 평균변화율
    const p = nonzero(rng, -3, 3), q = randInt(rng, -4, 4), a = randInt(rng, -3, 2), b = a + randInt(rng, 1, 3);
    const f = x => p * x * x + q * x, ans = (f(b) - f(a)) / (b - a);
    return {
      kind: 'numeric', answer: ans, expected: String(ans),
      prompt: `$f(x) = ${poly([[p, 'x^2'], [q, 'x']])}$ 의 구간 $[${a}, ${b}]$ 에서의 평균변화율은?`,
      hints: ['평균변화율 = 할선의 기울기 $= \\dfrac{f(b) - f(a)}{b - a}$', `$f(${b}) = ${f(b)}$, $f(${a}) = ${f(a)}$`],
      solution: `$\\dfrac{f(${b}) - f(${a})}{${b} - (${a})} = \\dfrac{${f(b)} - (${f(a)})}{${b - a}} = ${ans}$`,
    };
  },
  rng => { // 표로 순간속도 추정
    const c = pick(rng, [2, 3, 4, 5]), t0 = randInt(rng, 1, 4);
    const s = t => c * t * t, hs = [0.1, 0.01, 0.001], v = 2 * c * t0;
    return {
      kind: 'numeric', answer: v, tol: 0.05, expected: String(v),
      prompt: `물체의 위치가 $s(t) = ${c}t^2$ (m) 이다. 구간 $[${t0}, ${t0} + h]$ 의 평균속도가 아래와 같을 때, $t = ${t0}$ 에서의 순간속도(m/s)를 추정하세요.<br>
        <table class="result"><tr><th>$h$</th>${hs.map(h => `<td>${h}</td>`).join('')}</tr><tr><th>평균속도</th>${hs.map(h => `<td>${((s(t0 + h) - s(t0)) / h).toFixed(4)}</td>`).join('')}</tr></table>`,
      hints: ['$h$가 0에 가까워질 때 평균속도가 모이는 값이 순간속도입니다.', `평균속도는 $${2 * c * t0} + ${c}h$ 꼴입니다.`],
      solution: `$\\dfrac{${c}(${t0} + h)^2 - ${c}\\cdot${t0}^2}{h} = ${2 * c * t0} + ${c}h \\to ${v}$ m/s`,
    };
  },
  rng => { // 조작: 접선 기울기가 k인 점 찾기
    const k = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), target = 2 * k;
    const f = x => x * x / 4;
    return {
      kind: 'manipulate',
      prompt: `곡선 $y = \\dfrac{x^2}{4}$ 위의 점 P를 끌어서, P에서의 <b>접선 기울기가 ${k}</b>가 되게 하세요.`,
      mount: el => createGraph(el, { width: 380, height: 280, x: [-5, 5], y: [-1, 6],
        points: [{ id: 'P', x: 0, on: f, color: COL.f, label: 'P', draggable: true, snap: 0.5 }],
        draw: (g, s) => { g.fn(f, COL.f, 2.5); const a = s.points.P.x; g.line(a, f(a), a / 2, COL.tan, 2); return `접선 기울기 = <b>${fmt(a / 2)}</b>`; } }),
      check: api => Math.abs(api.get().P - target) < 0.13,
      expected: { get: () => ({ P: target }) },
      hints: ['P를 움직이며 보라색 접선이 얼마나 기울었는지 보세요.', '이 곡선에서 $x = a$ 의 접선 기울기는 $\\dfrac{a}{2}$ 입니다.'],
      solution: `$\\dfrac{a}{2} = ${k}$ 이므로 $a = ${target}$. 기울기가 음수인 곳은 왼쪽(내려가는 쪽)입니다.`,
    };
  },
  rng => { // 해석: 평균 vs 순간
    const a = randInt(rng, 0, 3), b = a + randInt(rng, 1, 4);
    const choices = [`구간 $[${a}, ${b}]$ 의 평균속도`, `$t = ${b}$ 에서의 순간속도`, `$t = ${a}$ 에서의 순간속도`, `$t = ${b}$ 에서의 위치`];
    const ask = pick(rng, [0, 1]);
    const prompt = ask === 0
      ? `$s(t)$ 가 위치일 때, $\\dfrac{s(${b}) - s(${a})}{${b} - ${a}}$ 가 뜻하는 것은?`
      : `$s(t)$ 가 위치일 때, $\\displaystyle\\lim_{h\\to 0}\\dfrac{s(${b} + h) - s(${b})}{h}$ 가 뜻하는 것은?`;
    return {
      kind: 'choice', choices, answer: String(ask), expected: String(ask), prompt,
      hints: ['극한이 없으면 두 점을 잇는 할선(평균), 극한이 있으면 한 점의 접선(순간)입니다.'],
      solution: ask === 0 ? '두 시각 사이의 위치 변화 ÷ 걸린 시간: 평균속도(할선의 기울기)입니다.' : `$h \\to 0$ 으로 간격을 없앴으므로 $t = ${b}$ 에서의 순간속도(접선의 기울기)입니다.`,
    };
  },
];

export default {
  id: 'c1u2-01',
  title: '할선에서 접선으로: 순간변화율',
  skill: 'c1u2.secant-tangent',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>자동차 속도계는 "지금 이 순간" 시속 60km라고 알려 줍니다. 그런데 속도는 원래 <b>거리 ÷ 시간</b>이고, 한 순간에는 지나간 거리도 시간도 0입니다. $\\frac00$ 인데 어떻게 "순간 속도"라는 숫자가 나올까요?</p>` },
    { kind: 'explore', title: '할선을 접선으로 접어 넣기',
      html: `<p>주황색 직선은 두 점 P와 Q를 잇는 <b>${term('할선', 'secant line')}</b>입니다. 슬라이더로 간격 $h$를 줄이거나 <b>h → 0</b> 버튼을 눌러 보세요. P를 끌어 다른 위치에서도 해 보세요.</p>
        <ul><li>$h$가 작아질수록 할선은 어떤 직선에 달라붙나요?</li><li>$h$가 음수(Q가 왼쪽)일 때도 같은 직선으로 가나요?</li></ul>`,
      mount: el => createGraph(el, { x: [-3, 3], y: [-2.5, 6], state: { which: 'sq', h: 1.5, showTan: false },
        points: [{ id: 'P', x: 0.8, on: () => 0, color: COL.f, label: 'P', draggable: true, min: -2.5, max: 2.5 }],
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FN).map(([k, F]) => `<option value="${k}">${F.label}</option>`).join('')}</select></label>
          <label class="row">h <input type="range" min="-2" max="2" step="0.01" data-s="h"><b data-out="h"></b></label>
          <label class="row"><input type="checkbox" data-s="showTan"> 접선 보기</label>
          <div class="row"><button data-act="shrink">h → 0</button><button data-act="reset">h = 1.5</button></div>`,
        draw: secDraw,
        actions: {
          shrink: api => { const h0 = api.state.h || 1.5; api.animate(t => { api.state.h = h0 * (1 - t) ** 3 + Math.sign(h0) * 0.001 * t; }, 1800); },
          reset: api => { api.state.h = 1.5; api.redraw(); },
        } }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('순간변화율', 'instantaneous rate of change')}은 ${term('할선', 'secant line')}의 기울기에서 간격 $h$를 0으로 보낸 극한이고, 그림으로는 ${term('접선', 'tangent line')}의 기울기다.</p>
        <p>$$\\underbrace{\\frac{f(a+h) - f(a)}{h}}_{\\text{평균변화율 (할선)}} \\xrightarrow{\\;h \\to 0\\;} \\underbrace{f'(a)}_{\\text{순간변화율 (접선)}}$$</p>
        <ul><li>${term('평균변화율', 'average rate of change')}은 두 점 사이의 "평균 기울기"입니다. 계산은 그냥 나눗셈입니다.</li>
        <li>순간변화율은 그 나눗셈이 $\\frac00$ 꼴이 되는 극한입니다. 앞 단원에서 배운 극한 기술이 여기서 쓰입니다.</li>
        <li>위치 $s(t)$의 순간변화율은 속도, 비용의 순간변화율은 한계비용, <b>손실의 순간변화율은 기울기(gradient)</b>입니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^2$ 의 $x = 3$ 에서의 순간변화율을 구하라.',
        '할선 기울기: $\\dfrac{(3 + h)^2 - 9}{h} = \\dfrac{9 + 6h + h^2 - 9}{h} = \\dfrac{6h + h^2}{h}$',
        '$h \\ne 0$ 이므로 약분: $6 + h$. 이것이 간격 $h$짜리 할선의 기울기입니다 (탐험에서 본 "차이"가 바로 $h$).',
        '$h \\to 0$ 이면 $6 + h \\to 6$. 따라서 $x = 3$ 에서의 순간변화율(접선 기울기)은 $6$ 입니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 기울기는 "손실의 순간변화율"',
      html: `<ul><li>신경망 학습은 손실 $L(w)$를 줄이는 방향으로 가중치 $w$를 움직입니다. 어느 방향으로 얼마나 움직일지 알려 주는 것이 $w$에 대한 순간변화율, 곧 ${term('기울기', 'gradient')} $\\frac{dL}{dw}$ 입니다.</li>
        <li><b>수치 미분</b>: 할선 기울기 $\\frac{L(w+h) - L(w)}{h}$ 를 작은 $h$로 계산하면 기울기를 근사할 수 있습니다. 실제로 역전파 구현을 검증하는 <b>gradient check</b>가 이 방법을 씁니다.</li>
        <li>하지만 파라미터가 $n$개면 손실을 $n$번 더 계산해야 하고, $h$를 너무 작게 하면 부동소수점 오차가 커집니다. 그래서 학습에는 정확한 공식(미분 규칙 + 연쇄법칙 = 자동 미분)을 씁니다. 아래 코드로 직접 확인해 보세요.</li></ul>` },
    { kind: 'code', title: 'h를 줄이면 할선 기울기는 정말 정확해질까?',
      html: '<p>$f(x) = x^2$ 의 $x = 1$ 에서 기울기(정답 2)를 할선으로 근사합니다. $h$가 너무 작아지면 어떤 일이 생기는지 보세요. 중앙 차분 $\\frac{f(a+h) - f(a-h)}{2h}$ 과도 비교합니다.</p>',
      code: `import numpy as np

f = lambda x: x**2
a, exact = 1.0, 2.0

print(" h          전방 차분 오차     중앙 차분 오차")
for k in range(1, 16, 2):
    h = 10.0**-k
    fwd = (f(a + h) - f(a)) / h
    ctr = (f(a + h) - f(a - h)) / (2 * h)
    print(f"1e-{k:02d}   {abs(fwd - exact):.2e}         {abs(ctr - exact):.2e}")

# h가 작아지면 오차가 줄다가, 어느 순간부터 다시 커진다(반올림 오차).
# 딥러닝 프레임워크가 수치 미분 대신 자동 미분을 쓰는 이유 중 하나다.` },
    { kind: 'rigor', title: '순간변화율의 정의',
      html: `<p>$f$가 $a$ 근처에서 정의되어 있을 때, 극한 $$f'(a) = \\lim_{h\\to 0}\\frac{f(a+h) - f(a)}{h}$$ 이 (유한한 값으로) 존재하면 이를 $a$에서의 순간변화율이라 하고, 점 $(a, f(a))$를 지나고 기울기가 $f'(a)$인 직선을 접선이라고 <b>정의</b>합니다.</p>
        <p>즉 "접선"은 원처럼 "한 점에서만 만나는 직선"이 아닙니다. $y = x^3$ 의 $x = 1$ 에서의 접선은 곡선과 다른 점에서 또 만납니다. 접선은 극한으로 정의되는 개념입니다.</p>
        <p>오차의 크기: $f$가 두 번 미분 가능하면 테일러 정리로 $\\frac{f(a+h) - f(a)}{h} = f'(a) + \\frac{f''(\\xi)}{2}h$ 이므로 전방 차분의 오차는 $O(h)$, 중앙 차분은 $O(h^2)$ 입니다. 코드 실습에서 중앙 차분이 더 정확했던 이유입니다.</p>` },
  ],
  practice: { count: 6, generators },
};
