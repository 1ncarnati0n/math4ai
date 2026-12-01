// C1-U5 함수 분석 · 레슨 5: 경사하강법, 기울기를 따라 내려가기 (AI★)
import { createGD, simulate } from '../../js/viz/gd1d.js';
import { randInt, nonzero, pick } from '../../js/practice/engine.js';
import { fmt } from '../../js/viz/graph.js';
import { terms } from '../../js/core/term.js';

const term = terms();
const num = s => { const t = String(s).trim().replace(',', '.'); return t.includes('/') ? t.split('/').reduce((a, b) => +a / +b) : parseFloat(t); };
const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
const mono = (c, v) => (c ? `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}` : ''); // ±1 계수는 숫자 생략

const generators = [
  rng => { // 한 걸음 계산
    const a = pick(rng, [1, 2, 3]), b = randInt(rng, -4, 4), lr = pick(rng, [0.1, 0.05, 0.25]), x0 = nonzero(rng, -3, 3);
    const g = 2 * a * x0 + b, x1 = +(x0 - lr * g).toFixed(6);
    return {
      kind: 'numeric', answer: x1, tol: 1e-3, expected: String(x1),
      prompt: `$f(x) = ${a === 1 ? '' : a}x^2 ${mono(b, 'x')}$ 에서 $x_0 = ${x0}$, 학습률 $\\eta = ${lr}$ 로 경사하강법을 한 번 적용하면 $x_1$ 은?`,
      hints: ['$x_1 = x_0 - \\eta\\, f\'(x_0)$', `$f'(x) = ${2 * a}x ${b ? sgn(b) : ''}$ 이므로 $f'(${x0}) = ${g}$`],
      solution: `$x_1 = ${x0} - ${lr}\\cdot(${g}) = ${fmt(x1, 4)}$`,
    };
  },
  rng => { // 발산 경계 학습률
    const c = pick(rng, [0.5, 1, 2, 2.5, 4, 5]), crit = 1 / c;
    return {
      kind: 'numeric', answer: crit, tol: 1e-3, expected: String(crit),
      check: s => Math.abs(num(s) - crit) < 1e-3,
      prompt: `$f(x) = ${c === 1 ? '' : c}x^2$ 에 경사하강법을 쓸 때, 학습률 $\\eta$ 가 어떤 값 $\\eta^*$ 보다 크면 발산합니다. $\\eta^*$ 는? <span class="muted">(분수 가능)</span>`,
      hints: [`$x_{k+1} = x_k - \\eta\\cdot ${2 * c}x_k = (1 - ${2 * c}\\eta)\\,x_k$`, '매 걸음 곱해지는 수 $r = 1 - ' + 2 * c + '\\eta$ 가 $|r| < 1$ 이어야 수렴합니다.'],
      solution: `$|1 - ${2 * c}\\eta| < 1 \\iff 0 < \\eta < \\dfrac{2}{${2 * c}} = ${fmt(crit, 4)}$. 일반적으로 곡률 $f'' = ${2 * c}$ 에 대해 $\\eta < 2/f''$ 입니다.`,
    };
  },
  rng => { // 학습률에 따른 거동
    const c = pick(rng, [0.5, 1, 2, 2.5, 5]), cat = randInt(rng, 0, 3);
    const q = pick(rng, [[0.2, 0.5, 0.8], [1.2, 1.5, 1.8], [2], [2.4, 3]][cat]);
    const lr = +(q / (2 * c)).toFixed(6), r = +(1 - 2 * c * lr).toFixed(6);
    const choices = ['한쪽에서 단조롭게 수렴', '좌우로 진동하며 수렴', '같은 크기로 영원히 진동', '발산'];
    return {
      kind: 'choice', choices, answer: String(cat), expected: String(cat),
      prompt: `$f(x) = ${c === 1 ? '' : c}x^2$, 시작점 $x_0 = 1$, 학습률 $\\eta = ${lr}$ 로 경사하강법을 반복하면?`,
      hints: [`$x_{k+1} = (1 - ${2 * c}\\eta)x_k$ 이므로 $x_k = r^k$ 꼴입니다.`, '$r$ 의 부호(양수면 한쪽, 음수면 좌우 교대)와 크기(1보다 작은지)를 보세요.'],
      solution: `$r = 1 - ${2 * c}\\cdot ${lr} = ${r}$. ${['$0 < r < 1$ 이므로 부호를 유지하며 0으로 줄어듭니다.', '$-1 < r < 0$ 이므로 부호가 바뀌며(좌우로 튀며) 0으로 줄어듭니다.', '$r = -1$ 이므로 $1, -1, 1, \\dots$ 를 영원히 오갑니다.', '$|r| > 1$ 이므로 걸음마다 커져 발산합니다.'][cat]}`,
    };
  },
  rng => { // 그림 조작: 수렴하는 학습률 고르기
    const c = pick(rng, [1, 2, 4]), m = randInt(rng, -1, 1), w = 4 / Math.sqrt(c), x0 = +(m + 0.8 * w).toFixed(2), N = 10;
    const custom = { name: `f(x) = ${c}(x - ${m})²`, f: x => c * (x - m) ** 2, df: x => 2 * c * (x - m), x: [m - w, m + w], y: [-0.08 * c * w * w, 1.1 * c * w * w], x0 };
    const lrMax = +(1.3 / c).toFixed(3);
    return {
      kind: 'manipulate',
      prompt: `학습률 슬라이더를 조절해, 시작점 $x_0 = ${x0}$ 에서 <b>${N}걸음 안에</b> 최솟값 $x = ${m}$ 에 $0.01$ 이내로 다가가게 만드세요. ("실행"으로 확인할 수 있습니다.)`,
      mount: el => createGD(el, { custom, lr: 0.01, lrMin: 0.005, lrMax, lrStep: 0.005, x0, maxRun: N, width: 380, height: 280 }),
      check: api => { const xs = simulate(custom.df, x0, api.get().lr, N); return Math.abs(xs[xs.length - 1] - m) < 0.01; },
      expected: { get: () => ({ lr: 1 / (2 * c) }) },
      hints: ['너무 작은 학습률은 너무 느리고, 너무 크면 좌우로 튀거나 발산합니다.', `$${m ? `x_{k+1} ${sgn(-m)}` : 'x_{k+1}'} = (1 - ${2 * c}\\eta)${m ? `(x_k ${sgn(-m)})` : 'x_k'}$. 곱해지는 수가 0에 가까울수록 빠릅니다.`],
      solution: `$\\eta = \\dfrac{1}{${2 * c}} = ${fmt(1 / (2 * c), 4)}$ 이면 $r = 0$ 이라 한 걸음에 도착합니다. 대략 $${fmt(0.21 / c, 3)} \\lesssim \\eta \\lesssim ${fmt(0.79 / c, 3)}$ 정도면 ${N}걸음 안에 들어옵니다.`,
    };
  },
];

export default {
  id: 'c1u5-05',
  title: '경사하강법: 기울기를 따라 내려가기',
  skill: 'c1u5.gradient-descent',
  sections: [
    { kind: 'hook', title: '먼저 예측해 보기',
      html: `<p>짙은 안개 속 산비탈에 서 있습니다. 발밑의 경사만 느낄 수 있을 때, 골짜기 바닥으로 내려가려면 어느 쪽으로, 얼마나 크게 걸어야 할까요? 보폭을 아주 크게 하면 무슨 일이 생길까요?</p>` },
    { kind: 'explore', title: '경사하강법 놀이터',
      html: `<p>검은 시작점을 끌어 놓고 "한 걸음"이나 "실행"을 눌러 보세요. 보라 점이 반복점 $x_0, x_1, x_2, \\dots$ 이고, 아래 주황 화살표는 다음 걸음입니다.</p>
        <ul><li>그릇에서 학습률을 0.1 → 0.6 → 0.95 → 1.05 로 바꿔 보세요. 언제 좌우로 튀고, 언제 날아가나요?</li>
        <li>두 골짜기와 울퉁불퉁 곡선에서는 시작점에 따라 도착하는 골짜기가 달라집니다. 학습률 0.1에서 모멘텀 $\\beta$ 를 0.8까지 올리면 언덕을 넘어 더 깊은 골짜기로 가나요?</li></ul>`,
      mount: el => createGD(el, { losses: ['bowl', 'narrow', 'double', 'bumpy'], lr: 0.1, lrMax: 1.1, momentum: true, maxRun: 150 }) },
    { kind: 'explain', title: '핵심 아이디어',
      html: `<p class="big-idea">${term('경사하강법', 'gradient descent')}은 기울기의 반대 방향으로, 기울기에 비례하는 걸음을 반복해서 내딛는다.</p>
        <p>$$x_{k+1} = x_k - \\eta\\, f'(x_k)$$</p>
        <ul><li>$f'(x_k) > 0$ (오르막)이면 왼쪽으로, $f'(x_k) < 0$ 이면 오른쪽으로 갑니다. 바닥($f' = 0$)에 가까울수록 걸음이 저절로 작아집니다.</li>
        <li>$\\eta$ 는 ${term('학습률', 'learning rate')}(보폭 배율)입니다. $f(x) = \\frac a2 x^2$ 이면 $x_{k+1} = (1 - \\eta a)x_k$ 이므로
          <ul><li>$0 < \\eta < \\frac1a$: 한쪽에서 수렴 · $\\frac1a < \\eta < \\frac2a$: 진동하며 수렴 · $\\eta > \\frac2a$: 발산</li></ul>
          곡률 $a = f''$ 가 클수록(좁은 골짜기일수록) 안전한 학습률이 작아집니다.</li>
        <li>볼록하지 않은 ${term('손실 함수', 'loss function')}에서는 시작점에 따라 다른 ${term('지역 최솟값', 'local minimum')}에 멈출 수 있습니다.</li>
        <li>${term('모멘텀', 'momentum')}: $v_{k+1} = \\beta v_k - \\eta f'(x_k)$, $x_{k+1} = x_k + v_{k+1}$. 공이 관성을 갖고 굴러가듯 이전 걸음을 일부 이어갑니다.</li></ul>` },
    { kind: 'example', title: '풀이 예제',
      steps: [
        '문제: $f(x) = x^2$, $x_0 = 5$ 에서 학습률 $\\eta = 0.1, 0.6, 1.1$ 일 때 각각 어떻게 되는가?',
        '$f\'(x) = 2x$ 이므로 $x_{k+1} = x_k - 2\\eta x_k = (1 - 2\\eta)x_k$, 즉 $x_k = 5(1 - 2\\eta)^k$.',
        '$\\eta = 0.1$: $r = 0.8$. $5 \\to 4 \\to 3.2 \\to 2.56 \\to \\cdots$ 한쪽에서 천천히 0으로.',
        '$\\eta = 0.6$: $r = -0.2$. $5 \\to -1 \\to 0.2 \\to -0.04 \\to \\cdots$ 좌우로 튀지만 빠르게 0으로.',
        '$\\eta = 1.1$: $r = -1.2$. $5 \\to -6 \\to 7.2 \\to -8.64 \\to \\cdots$ 점점 커지며 발산. 경계는 $\\eta = 2/f\'\' = 1$ 입니다.',
      ] },
    { kind: 'ai', level: 'star', title: 'AI 연결: 신경망 학습은 거대한 경사하강법',
      html: `<ul><li>신경망의 학습은 수백만~수십억 개의 가중치 $\\mathbf w$ 에 대해 $\\mathbf w \\leftarrow \\mathbf w - \\eta\\,\\nabla L(\\mathbf w)$ 를 반복하는 것입니다. 1차원의 $f'$ 가 다변수의 ${term('기울기 벡터', 'gradient')} $\\nabla L$ 로 바뀔 뿐입니다.</li>
        <li><b>학습률 조정</b>: 너무 크면 손실이 튀다가 <code>NaN</code>이 되고(발산), 너무 작으면 학습이 끝나지 않습니다. 실무에서는 처음엔 작게 올리고(warmup) 점점 줄이는(cosine decay) 스케줄을 씁니다.</li>
        <li><b>곡률과 학습률</b>: 위에서 본 $\\eta < 2/f''$ 는 다차원에서 $\\eta < 2/\\lambda_{\\max}$ (헤세 행렬의 가장 큰 고유값)이 됩니다. 가장 가파른 방향이 학습률의 상한을 정합니다.</li>
        <li><b>SGD·모멘텀·Adam</b>: 미니배치로 기울기를 근사(SGD)하고, 모멘텀으로 진동을 줄이며 언덕을 넘고, Adam은 방향마다 걸음 크기를 자동으로 맞춥니다. 모두 이 한 줄 업데이트의 변형입니다.</li></ul>` },
    { kind: 'code', title: '경사하강법 루프 직접 돌려 보기',
      html: '<p>학습률을 바꿔 가며 수렴·진동·발산을 숫자로 확인하고, 두 골짜기 함수에서 모멘텀의 효과를 비교합니다.</p>',
      code: `import numpy as np

def gd(df, x0, lr, steps=30, beta=0.0):
    x, v, xs = x0, 0.0, [x0]
    for _ in range(steps):
        v = beta * v - lr * df(x)
        x = x + v
        xs.append(x)
    return np.array(xs)

# 1) f(x) = x^2 : 학습률에 따른 거동
df = lambda x: 2 * x
for lr in [0.1, 0.6, 0.99, 1.1]:
    xs = gd(df, 5.0, lr, steps=10)
    print(f"lr={lr:<5} x_10 = {xs[-1]: .4g}   앞부분: {np.round(xs[:5], 3)}")

# 2) 두 골짜기 f(x) = x^4/4 - x^2 + 0.3x : 모멘텀이 있으면?
df2 = lambda x: x**3 - 2 * x + 0.3
for beta in [0.0, 0.8]:
    xs = gd(df2, 2.2, 0.1, steps=300, beta=beta)
    print(f"beta={beta}: 도착 x = {xs[-1]:.4f}")` },
    { kind: 'rigor', title: '수렴 조건: 2차 함수와 하강 보조정리',
      html: `<p><b>2차 함수.</b> $f(x) = \\frac a2 (x - m)^2$ ($a > 0$)이면 $x_{k+1} - m = (1 - \\eta a)(x_k - m)$ 이므로 $x_k - m = (1 - \\eta a)^k (x_0 - m)$. 따라서 수렴 $\\iff |1 - \\eta a| < 1 \\iff 0 < \\eta < 2/a$.</p>
        <p><b>일반 함수(하강 보조정리).</b> 모든 $x$에서 $|f''(x)| \\le M$ 이면 테일러 정리로
        $$f\\big(x - \\eta f'(x)\\big) \\le f(x) - \\eta\\Big(1 - \\frac{M\\eta}{2}\\Big) f'(x)^2.$$
        그러므로 $0 < \\eta < 2/M$ 이면 $f'(x) \\ne 0$ 인 한 매 걸음 $f$ 가 줄어듭니다. 특히 $\\eta = 1/M$ 이면 $f(x_{k+1}) \\le f(x_k) - \\frac{1}{2M} f'(x_k)^2$.</p>
        <p>이 부등식을 $k = 0, \\dots, K-1$ 에 대해 더하면 $\\sum_k f'(x_k)^2 \\le 2M\\,(f(x_0) - \\inf f)$ 이므로 $f$ 가 아래로 유계이면 $f'(x_k) \\to 0$: 경사하강법은 임계점으로 다가갑니다(최솟값이라는 보장은 볼록할 때만).</p>` },
  ],
  practice: { count: 6, generators },
};
