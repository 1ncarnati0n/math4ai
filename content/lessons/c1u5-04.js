// C1-U5 함수 분석 · 레슨 4: 최적화 문제 (AI★)
import { createGraph, COL, fmt, dfdx } from '../../js/viz/graph.js';
import { randInt, pick } from '../../js/practice/engine.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };

const S = 12, V = x => x * (S - 2 * x) ** 2;

/** 정사각형 종이(한 변 S)의 네 귀퉁이에서 x × x 를 잘라 낸 전개도 */
function sheetDraw(g, x) {
  g.rect(0, 0, S, S, 'rgba(55,114,187,0.12)', COL.f);
  for (const [cx, cy] of [[0, 0], [S - x, 0], [0, S - x], [S - x, S - x]]) g.rect(cx, cy, x, x, 'rgba(192,105,46,0.35)', COL.df);
  g.rect(x, x, S - 2 * x, S - 2 * x, 'rgba(55,114,187,0.22)');
  for (const t of [x, S - x]) { g.segment(t, x, t, S - x, COL.ink, 1, [4, 3]); g.segment(x, t, S - x, t, COL.ink, 1, [4, 3]); }
  g.text(S / 2 - 1.2, S / 2, `밑면 ${fmt(S - 2 * x, 2)}`, COL.ink, 12);
  g.text(-0.6, x / 2 - 0.6, `x`, COL.df, 12);
}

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
    return {
      kind: 'numeric', answer: p, tol: 1e-3, expected: String(p), check: s => Math.abs(num(s) - p) < 1e-3,
      prompt: `동전을 ${n}번 던져 앞면이 ${h}번 나왔습니다. 앞면 확률 $p$ 의 가능도 $L(p) = p^{${h}}(1 - p)^{${n - h}}$ 를 최대로 만드는 $p$ 는? <span class="muted">(분수 가능)</span>`,
      hints: ['곱을 미분하는 대신 로그를 취하세요: $\\ell(p) = \\ln L(p)$ 는 같은 곳에서 최대입니다.', `$\\ell'(p) = \\dfrac{${h}}{p} - \\dfrac{${n - h}}{1 - p} = 0$`],
      solution: `$${h}(1 - p) = ${n - h}p \\Rightarrow p = \\dfrac{${h}}{${n}} = ${fmt(p, 4)}$. 관찰한 비율 그대로가 최대 가능도 추정값입니다.`,
    };
  },
  rng => { // 목적함수와 제약 고르기
    const cases = [
      { q: '둘레가 $P$ 로 정해진 직사각형의 넓이를 최대로', choices: ['목적 $A = xy$, 제약 $2x + 2y = P$', '목적 $P = 2x + 2y$, 제약 $A = xy$', '목적 $A = x + y$, 제약 $xy = P$'] },
      { q: '부피가 $V$ 로 정해진 원기둥 캔의 겉넓이를 최소로', choices: ['목적 $S = 2\\pi r^2 + 2\\pi rh$, 제약 $\\pi r^2h = V$', '목적 $V = \\pi r^2 h$, 제약 $S = 2\\pi r^2 + 2\\pi rh$', '목적 $S = \\pi r^2 h$, 제약 $2\\pi r + h = V$'] },
      { q: '데이터 $(x_i, y_i)$ 에 직선 $y = wx$ 를 가장 잘 맞추도록', choices: ['목적 $E(w) = \\sum_i (y_i - wx_i)^2$ 최소, 제약 없음', '목적 $E(w) = \\sum_i (y_i - wx_i)$ 최소, 제약 없음', '목적 $w = \\sum_i y_i$, 제약 $\\sum_i x_i = 1$'] },
    ];
    const c = pick(rng, cases);
    const sh = randInt(rng, 0, 2), ch = [0, 1, 2].map(i => c.choices[(i + sh) % 3]), ans = (3 - sh) % 3;
    return {
      kind: 'choice', choices: ch, answer: String(ans), expected: String(ans),
      prompt: `${c.q} 만드는 문제를 식으로 옮긴 것으로 알맞은 것은?`,
      hints: ['"최대로/최소로" 만들 양이 목적함수, "정해진" 양이 제약입니다.'],
      solution: `${c.choices[0]}. 제약식으로 변수 하나를 없애 목적함수를 한 변수 함수로 만든 뒤 미분합니다.`,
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
];

export default {
  id: 'c1u5-04',
  title: '최적화 문제',
  skill: 'c1u5.optimization',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: '<p>한 변 12 cm 정사각형 종이의 네 귀퉁이를 똑같이 잘라 내고 접어 뚜껑 없는 상자를 만듭니다. 조금만 자르면 납작하고, 많이 자르면 밑면이 작아집니다. 부피가 가장 큰 상자는 몇 cm 를 잘라야 할까요? 1? 2? 3?</p>' },
    { kind: 'explore', title: '상자 부피 실험',
      html: `<p>오른쪽 부피 그래프의 점(또는 슬라이더)으로 자르는 길이 $x$ 를 바꾸면 왼쪽 전개도가 따라 바뀝니다. 주황 정사각형을 잘라 내고 점선을 따라 접으면 높이 $x$, 밑면 $(12 - 2x)^2$ 인 상자가 됩니다.</p>`,
      mount: el => {
        el.style.display = 'flex'; el.style.flexWrap = 'wrap'; el.style.gap = '0.5rem';
        const left = document.createElement('div'), right = document.createElement('div');
        el.append(left, right);
        const sheet = createGraph(left, { width: 240, height: 240, x: [-1.5, 13.5], y: [-1.5, 13.5], state: { x: 3 }, draw: (g, s) => { sheetDraw(g, s.x); return `높이 x = ${fmt(s.x, 2)}`; } });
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
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('최적화', 'optimization')} 문제는 "무엇을 최대/최소로 할지"를 한 변수 함수로 쓰는 순간 미분 문제가 된다.</p>
        <ol><li><b>변수와 그림</b>: 바꿀 수 있는 양을 $x$ 로 놓습니다.</li>
        <li><b>${term('목적함수', 'objective function')}</b>: 최대·최소로 만들 양을 식으로 씁니다. 변수가 둘이면 ${term('제약', 'constraint')}식으로 하나를 없앱니다.</li>
        <li><b>정의역</b>: 현실적으로 가능한 $x$ 의 범위를 정합니다 (상자: $0 \\le x \\le 6$).</li>
        <li><b>미분</b>: 임계점을 구하고, 닫힌 구간 방법이나 부호표로 최대·최소를 확인합니다.</li>
        <li><b>답</b>: 질문이 묻는 양(길이? 부피?)으로 답하고 상식에 맞는지 봅니다.</li></ol>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: 한 변 12 cm 종이로 만든 뚜껑 없는 상자의 최대 부피.',
        '변수: 자르는 길이 $x$. 목적함수 $V(x) = x(12 - 2x)^2$, 정의역 $[0, 6]$.',
        '$V\'(x) = (12 - 2x)^2 + x\\cdot 2(12 - 2x)(-2) = (12 - 2x)(12 - 6x)$.',
        '임계점 $x = 2$ (와 끝점 $x = 6$). 후보값: $V(0) = 0$, $V(2) = 2\\cdot 64 = 128$, $V(6) = 0$.',
        '최대 부피는 $x = 2$ cm 일 때 $128$ cm³. 실험에서 본 봉우리와 같습니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 학습 = 목적함수 최적화',
      html: `<ul><li><b>머신러닝의 공식</b>: 모델 학습은 "목적함수(손실)를 정하고 파라미터로 최소화"하는 최적화 문제입니다. 이 레슨의 5단계가 그대로 적용됩니다.</li>
        <li><b>최소제곱</b>: 직선 $y = wx$ 를 데이터에 맞추려면 $E(w) = \\sum_i (y_i - wx_i)^2$ 을 최소화합니다. $E'(w) = -2\\sum_i x_i(y_i - wx_i) = 0$ 에서 $w^* = \\dfrac{\\sum x_iy_i}{\\sum x_i^2}$. 선형 회귀의 1차원 버전입니다.</li>
        <li><b>최대 가능도</b>: 동전 $n$ 번 중 앞면 $h$ 번이면 $L(p) = p^h(1 - p)^{n - h}$ 를 최대화합니다. 로그를 씌운 $\\ell(p) = h\\ln p + (n - h)\\ln(1 - p)$ 를 미분하면 $p^* = h/n$. 분류 모델의 교차 엔트로피 손실은 바로 이 음의 로그 가능도입니다.</li>
        <li>식으로 풀 수 없을 만큼 복잡하면(신경망) 미분값만 이용해 한 걸음씩 내려가는 <b>경사하강법</b>을 씁니다. 다음 레슨의 주제입니다.</li></ul>` },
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
        <p>이 정리 덕분에 열린 구간이나 무한 구간(예: $x > 0$ 에서 $x + \\frac{k}{x}$)에서도 임계점 하나만 확인하면 됩니다. 정의역이 닫힌 구간이면 그냥 닫힌 구간 방법을 쓰면 됩니다.</p>` },
  ],
  practice: { count: 6, generators },
};
