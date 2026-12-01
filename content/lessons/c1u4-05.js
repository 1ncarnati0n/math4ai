// C1-U4 도함수의 응용 · 레슨 5: 평균값 정리 (AI★)
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략

const FUNCS = {
  cubic: { name: '삼차함수', tex: 'f(x) = \\tfrac13(x^3 - 4x)', f: x => (x ** 3 - 4 * x) / 3, x: [-2.6, 2.6], y: [-2, 2], a: -1.8, b: 2, c: 0.3, lo: -2.6, hi: 2.6 },
  sin: { name: '사인', tex: 'f(x) = \\sin x', f: Math.sin, x: [-0.5, 6.8], y: [-2.2, 2.2], a: 0.5, b: 4, c: 2.5, lo: -0.5, hi: 6.8 },
  sqrt: { name: '제곱근', tex: 'f(x) = 2\\sqrt x', f: x => 2 * Math.sqrt(x), x: [-0.5, 7], y: [-0.8, 6], a: 0, b: 6, c: 4, lo: 0, hi: 7 },
};

/** (lo, hi) 안에서 f'(x) = m 인 점들 (부호 바뀜 + 이분법) */
function mvtPoints(f, lo, hi, m, n = 400) {
  const h = x => dfdx(f, x) - m, out = [];
  let x0 = lo + 1e-6, h0 = h(x0);
  for (let i = 1; i <= n; i++) {
    const x1 = lo + (hi - lo) * i / n - (i === n ? 1e-6 : 0), h1 = h(x1);
    if (h0 === 0) out.push(x0);
    else if (h0 * h1 < 0) { let p = x0, q = x1; for (let k = 0; k < 50; k++) { const r = (p + q) / 2; h(p) * h(r) <= 0 ? (q = r) : (p = r); } out.push((p + q) / 2); }
    x0 = x1; h0 = h1;
  }
  return out;
}

let curKey = 'cubic';
function mvtDraw(g, s) {
  const F = FUNCS[s.which], { a: pa, b: pb, c: pc } = s.points;
  const a = Math.min(pa.x, pb.x), b = Math.max(pa.x, pb.x);
  g.fn(F.f, COL.f, 2.5);
  if (b - a < 1e-3) return '두 끝점을 떨어뜨려 놓으세요.';
  const m = (F.f(b) - F.f(a)) / (b - a);
  g.line(a, F.f(a), m, 'rgba(122,94,168,0.45)', 1.5, [6, 4]);
  g.segment(a, F.f(a), b, F.f(b), COL.sec, 3);
  const mc = dfdx(F.f, pc.x), ok = Math.abs(mc - m) < 0.02 && pc.x > a && pc.x < b;
  g.line(pc.x, F.f(pc.x), mc, ok ? COL.ddf : COL.tan, 2.5);
  if (s.show) for (const c of mvtPoints(F.f, a, b, m)) { g.vline(c, COL.ddf, 1.5); g.dot(c, F.f(c), COL.ddf, 6, true); }
  return `할선 기울기 (f(b) − f(a))/(b − a) = <b style="color:${COL.sec}">${fmt(m)}</b><br>
    접선 기울기 f′(c) = <b style="color:${ok ? COL.ddf : COL.tan}">${fmt(mc)}</b><br>
    ${ok ? '<i class="ic ok"></i>평행! 이 c가 평균값 정리가 약속한 점입니다.' : pc.x <= a || pc.x >= b ? 'c를 a와 b 사이로 옮기세요.' : '접선이 할선과 평행해지도록 c를 움직여 보세요.'}`;
}

const cubicGen = rng => { // 그림 조작: c 찾기
  const a = pick(rng, [-2, -1.5, -1, -0.5, 0]), b = pick(rng, [0.5, 1, 1.5, 2].filter(v => v - a >= 1.5));
  const f = FUNCS.cubic.f, m = (f(b) - f(a)) / (b - a), r = Math.sqrt((a * a + a * b + b * b) / 3);
  const valid = [r, -r].filter(c => c > a && c < b);
  return {
    kind: 'manipulate',
    prompt: `$${FUNCS.cubic.tex}$, 구간 $[${a}, ${b}]$. 파란색 점 $c$ 를 끌어 접선이 할선(보라)과 <b>평행</b>해지게 하세요.`,
    mount: el => createGraph(el, { width: 380, height: 280, x: [-2.6, 2.6], y: [-2, 2],
      points: [{ id: 'c', x: a + 0.1, color: COL.tan, label: 'c', draggable: true, on: f, min: a, max: b }],
      draw: (g, s) => {
        g.fn(f, COL.f, 2.5); g.segment(a, f(a), b, f(b), COL.sec, 3); g.dot(a, f(a), COL.sec, 5); g.dot(b, f(b), COL.sec, 5);
        const c = s.points.c.x; g.line(c, f(c), dfdx(f, c), COL.tan, 2);
        return `할선 기울기 = ${fmt(m)} · f′(c) = ${fmt(dfdx(f, c))}`;
      } }),
    check: api => valid.some(c => Math.abs(api.get().c - c) < 0.05),
    expected: { get: () => ({ c: valid[0] }) },
    hints: ['두 기울기 숫자가 같아지는 곳을 찾으세요.', `$f'(c) = c^2 - \\tfrac43$ 를 할선 기울기 $${fmt(m)}$ 와 같게 놓으면 $c^2 = ${fmt(r * r)}$`],
    solution: `$c = ${valid.map(c => fmt(c, 3)).join('$ 또는 $c = ')}$ 에서 접선이 할선과 평행합니다.`,
  };
};

const generators = [
  rng => { // 이차함수: c는 구간의 중점
    const p = pick(rng, [1, 2, -1, 3]), q = randInt(rng, -4, 4), a = randInt(rng, -3, 2), b = a + randInt(rng, 1, 4);
    const c = (a + b) / 2;
    return {
      kind: 'numeric', answer: c, tol: 1e-3, expected: String(c), check: s => Math.abs(num(s) - c) < 1e-3,
      prompt: `$f(x) = ${p === 1 ? '' : p === -1 ? '-' : p}x^2 ${mono(q, 'x')}$ 에 구간 $[${a}, ${b}]$ 에서 평균값 정리를 적용할 때, 정리가 보장하는 $c$ 는? <span class="muted">(분수나 소수)</span>`,
      hints: ['$f\'(c) = \\dfrac{f(b) - f(a)}{b - a}$ 를 풀면 됩니다.', `할선 기울기 $= \\dfrac{${p * b * b + q * b} - (${p * a * a + q * a})}{${b - a}} = ${p * (a + b) + q}$`],
      solution: `$f'(c) = ${2 * p}c ${q ? sgn(q) : ''} = ${p * (a + b) + q}$ 이므로 $c = ${c}$. 이차함수에서는 항상 구간의 <b>중점</b>입니다.`,
    };
  },
  rng => { // x^3 에서 c 구하기
    const a = pick(rng, [0, 1]), b = a + randInt(rng, 1, 3), c = Math.sqrt((a * a + a * b + b * b) / 3);
    return {
      kind: 'numeric', answer: c, tol: 0.01, expected: c.toFixed(3),
      prompt: `$f(x) = x^3$, 구간 $[${a}, ${b}]$ 에서 평균값 정리의 $c$ 는? <span class="muted">(소수 둘째 자리까지)</span>`,
      hints: [`할선 기울기 $= \\dfrac{${b ** 3} - ${a ** 3}}{${b - a}} = ${(b ** 3 - a ** 3) / (b - a)}$`, '$3c^2$ 을 할선 기울기와 같게 놓고, 구간 안의 해를 고르세요.'],
      solution: `$3c^2 = ${(b ** 3 - a ** 3) / (b - a)}$ 이므로 $c = \\sqrt{${fmt((a * a + a * b + b * b) / 3, 4)}} \\approx ${fmt(c, 3)}$ (구간 안에 있음).`,
    };
  },
  rng => { // 과속 단속: 평균 속력 = 어떤 순간의 속력
    const T = pick(rng, [0.5, 1, 1.5, 2]), v = pick(rng, [80, 90, 100, 110, 120]), D = v * T;
    return {
      kind: 'numeric', answer: v, tol: 1e-6, expected: String(v),
      prompt: `구간 단속 카메라 두 대 사이 ${D} km를 자동차가 정확히 ${T}시간에 달렸습니다. 평균값 정리에 따르면, 어떤 순간 자동차의 (순간) 속력은 반드시 몇 km/h 였을까요?`,
      hints: ['위치 $s(t)$ 는 연속이고 미분 가능합니다.', '어떤 순간 $c$에서 $s\'(c) = \\dfrac{s(T) - s(0)}{T}$'],
      solution: `$\\dfrac{${D}}{${T}} = ${v}$ km/h. 평균 속력이 ${v}이므로, 그 속력을 정확히 지나는 순간이 반드시 있습니다(구간 단속의 수학적 근거).`,
    };
  },
  rng => { // 정리의 조건
    const cases = [
      { tex: 'f(x) = x^2,\\ [0, 3]', ans: 0 }, { tex: 'f(x) = \\sqrt{x},\\ [0, 4]', ans: 0 }, { tex: 'f(x) = \\sin x,\\ [0, \\pi]', ans: 0 },
      { tex: 'f(x) = \\dfrac1x,\\ [-1, 1]', ans: 1 }, { tex: 'f(x) = \\lfloor x \\rfloor,\\ [0, 2]', ans: 1 },
      { tex: 'f(x) = |x|,\\ [-1, 2]', ans: 2 }, { tex: 'f(x) = x^{2/3},\\ [-1, 1]', ans: 2 },
    ];
    const k = pick(rng, cases);
    const choices = ['조건을 만족한다 (c가 보장됨)', '조건 위반: 구간에서 연속이 아님', '조건 위반: 구간 안에 미분 불가능한 점이 있음'];
    return {
      kind: 'choice', choices, answer: String(k.ans), expected: String(k.ans),
      prompt: `$${k.tex}$ 에 평균값 정리를 적용할 수 있는가?`,
      hints: ['조건 두 가지: 닫힌 구간 $[a, b]$ 에서 연속, 열린 구간 $(a, b)$ 에서 미분 가능.', '끝점에서는 미분 가능하지 않아도 됩니다.'],
      solution: [
        '닫힌 구간에서 연속이고 열린 구간에서 미분 가능하므로 적용됩니다. (끝점에서 미분 불가능해도 괜찮습니다.)',
        '구간 안에서 값이 끊기거나(점프) 정의되지 않는 점이 있어 연속이 아닙니다.',
        '구간 안에 뾰족한 점(접선이 하나로 정해지지 않는 점)이 있습니다. 실제로 할선과 평행한 접선이 없을 수 있습니다.',
      ][k.ans],
    };
  },
  cubicGen,
];

export default {
  id: 'c1u4-05',
  title: '평균값 정리',
  skill: 'c1u4.mvt',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>고속도로 구간 단속 카메라는 두 지점 사이 평균 속력만 잽니다. 평균이 시속 110 km였다면, 운전자가 "한 순간도 110 km로 달린 적이 없다"고 주장할 수 있을까요?</p>' },
    { kind: 'explore', title: '할선과 평행한 접선 찾기',
      html: `<p>끝점 $a$, $b$ 와 점 $c$ 를 끌어 보세요. 보라 선은 두 끝점을 잇는 할선, 파랑 선은 $c$에서의 접선입니다. 할선과 <b>평행한 접선</b>이 항상 생기나요? "정답 보기"로 그런 점을 모두 표시할 수 있습니다.</p>`,
      mount: el => { curKey = 'cubic'; return createGraph(el, { state: { which: 'cubic', show: false },
        x: FUNCS.cubic.x, y: FUNCS.cubic.y,
        points: ['a', 'b', 'c'].map(id => ({ id, x: FUNCS.cubic[id], color: id === 'c' ? COL.tan : COL.sec, label: id, draggable: true, on: x => FUNCS[curKey].f(x) })),
        controls: `<label class="row">함수 <select data-s="which">${Object.entries(FUNCS).map(([k, F]) => `<option value="${k}">${F.name}</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" data-s="show"> 정답(평행한 접선의 위치) 보기</label>`,
        view: s => {
          if (s.which !== curKey) { curKey = s.which; for (const id of ['a', 'b', 'c']) s.points[id].x = FUNCS[curKey][id]; }
          for (const id of ['a', 'b', 'c']) { s.points[id].min = FUNCS[curKey].lo; s.points[id].max = FUNCS[curKey].hi; }
          return { x: FUNCS[curKey].x, y: FUNCS[curKey].y };
        },
        draw: mvtDraw }); } },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('평균값 정리', 'mean value theorem')}: 매끄러운 곡선에는 두 끝점을 잇는 할선과 평행한 접선이 적어도 하나 있다. 즉 평균 변화율은 어떤 순간의 순간 변화율과 같다.</p>
        <p>$f$ 가 $[a, b]$ 에서 연속이고 $(a, b)$ 에서 미분 가능하면, 어떤 $c \\in (a, b)$ 에 대해
        $$f'(c) = \\frac{f(b) - f(a)}{b - a}.$$</p>
        <ul><li>특수한 경우 $f(a) = f(b)$ 이면 $f'(c) = 0$: ${term('롤의 정리', "Rolle's theorem")}. 같은 높이로 돌아오려면 어딘가에서 평평해야 합니다.</li>
        <li>정리는 $c$가 <b>있다</b>고만 말하고 어디인지는 알려 주지 않습니다. 여러 개일 수도 있습니다.</li>
        <li>조건이 깨지면(점프, 뾰족한 점) 결론도 깨질 수 있습니다. $|x|$ 의 $[-1, 2]$ 를 생각해 보세요.</li>
        <li>중요한 결과: $f' = 0$ 이면 $f$는 상수, $f' > 0$ 이면 $f$는 증가. 다음 단원의 모든 그래프 분석이 여기서 나옵니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^3 - x$, 구간 $[0, 2]$ 에서 평균값 정리를 만족하는 $c$ 를 구하라.',
        '조건 확인: 다항식이므로 어디서나 연속이고 미분 가능합니다.',
        '할선 기울기: $\\dfrac{f(2) - f(0)}{2 - 0} = \\dfrac{6 - 0}{2} = 3$.',
        '$f\'(c) = 3c^2 - 1 = 3 \\Rightarrow c^2 = \\dfrac43 \\Rightarrow c = \\pm\\dfrac{2}{\\sqrt3}$.',
        '구간 $(0, 2)$ 안에 있는 것은 $c = \\dfrac{2}{\\sqrt3} \\approx 1.155$ 하나입니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 립시츠 조건, 기울기 클리핑, 수치 기울기 검사',
      html: `<ul><li><b>${term('립시츠 연속', 'Lipschitz continuity')}</b>: $|f'(x)| \\le M$ 이면 평균값 정리로 $|f(x) - f(y)| = |f'(c)|\\,|x - y| \\le M|x - y|$. 입력이 조금 바뀌면 출력도 조금만 바뀐다는 보장입니다. 적대적 예제에 강한 모델, WGAN의 판별자, 스펙트럼 정규화가 모두 이 상수 $M$ 을 작게 묶으려는 기법입니다.</li>
        <li><b>학습률의 상한</b>: 손실의 기울기 $L'$ 이 $M$-립시츠(즉 $|L''| \\le M$)이면 학습률 $\\eta < 2/M$ 에서 경사하강법이 손실을 줄입니다. 증명의 핵심 단계가 평균값 정리입니다(단원 5에서 다룹니다).</li>
        <li><b>기울기 클리핑</b>: 기울기 크기를 $M$ 이하로 자르면 한 걸음에 파라미터가 움직이는 양, 따라서 손실이 바뀌는 양도 평균값 정리로 묶입니다.</li>
        <li><b>기울기 검사</b>: 차분 $\\frac{f(x + h) - f(x)}{h}$ 는 정확히 어떤 $c \\in (x, x + h)$ 에서의 $f'(c)$ 입니다. 그래서 $h$가 작으면 자동 미분 결과와 거의 같아야 하고, 다르면 버그입니다.</li></ul>` },
    { kind: 'rigor', title: '롤의 정리와 평균값 정리의 증명',
      html: `<p><b>롤의 정리.</b> $f$ 가 $[a, b]$ 에서 연속, $(a, b)$ 에서 미분 가능, $f(a) = f(b)$ 이면 $f'(c) = 0$ 인 $c \\in (a, b)$ 가 있다.</p>
        <p><b>증명.</b> 최대·최소 정리로 $f$ 는 $[a, b]$ 에서 최댓값과 최솟값을 가진다. 둘 다 끝점에서만 나오면 $f$ 는 상수이므로 아무 $c$나 된다. 아니면 극값 하나가 내부의 점 $c$ 에서 나오고, 페르마 정리(내부 극값에서 $f'(c) = 0$)로 끝난다. ∎</p>
        <p><b>평균값 정리.</b> 할선을 빼서 양 끝 높이를 맞춘다: $h(x) = f(x) - \\Big[f(a) + \\frac{f(b) - f(a)}{b - a}(x - a)\\Big]$. 그러면 $h(a) = h(b) = 0$ 이므로 롤의 정리로 $h'(c) = f'(c) - \\frac{f(b) - f(a)}{b - a} = 0$. ∎</p>
        <p><b>따름정리.</b> $(a, b)$ 에서 $f' > 0$ 이면 $x_1 < x_2$ 에 대해 $f(x_2) - f(x_1) = f'(c)(x_2 - x_1) > 0$ 이므로 $f$ 는 증가한다.</p>` },
  ],
  practice: { count: 6, generators },
};
