// 카드형 레슨을 헤드리스 크롬으로 끝까지 넘겨 보며 검사한다.
// 사용: bun tests/card-flow.ts <레슨id> [서버포트=8140] [디버그포트=9340] [폭=1280]
//   (서버는 따로 띄워 둔다: timeout 300 bun serve.ts 8140 &)   폭 375 → 모바일(높이 812)
// 검사: 카드마다 KaTeX 오류 0, 콘솔 예외 0, 확인 질문은 "확인" 상태였다가 "답 보기"로 풀림,
//       연습 문제를 "모르겠어요"로 끝까지 넘겨 완료 화면 도착.
// 경고(실패 아님): '유도'·'풀이 예제'가 아닌 카드가 한 화면(하단 막대 제외)을 넘으면 "높이 경고".
import { readdirSync } from 'node:fs';
import { homedir } from 'node:os';

const [id, port = '8140', dport = '9340', width = '1280'] = process.argv.slice(2);
const W = +width, H = W < 600 ? 812 : 900;
if (!id) { console.error('레슨 id를 주세요'); process.exit(2); }
const base = `${homedir()}/.cache/ms-playwright`;
const shell = readdirSync(base).find(d => d.startsWith('chromium_headless_shell'));
const sub = readdirSync(`${base}/${shell}`, { withFileTypes: true }).find(d => d.isDirectory()).name;
const C = `${base}/${shell}/${sub}/chrome-headless-shell`;

const proc = Bun.spawn([C, '--headless', `--remote-debugging-port=${dport}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--window-size=${W},${H}`, 'about:blank'], { stderr: 'ignore', stdout: 'ignore' });
let ws;
try {
  for (let k = 0; k < 20 && !ws; k++) {
    await Bun.sleep(300);
    try { const t = (await (await fetch(`http://127.0.0.1:${dport}/json`)).json()).find(t => t.type === 'page'); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch {}
  }
  await new Promise(r => ws.onopen = r);
  let n = 0; const pend = new Map(); const errs = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errs.push('예외: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console.error: ' + m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++n; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.result.value;
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
  await send('Page.navigate', { url: `http://localhost:${port}/lesson.html?id=${id}` }); await Bun.sleep(2000);
  await ev(`localStorage.removeItem('mathapp:pos:${id}'); location.reload()`); await Bun.sleep(2500);
  const state = async () => JSON.parse(await ev(`(() => { const card = document.querySelector('.card'), btn = document.querySelector('[data-a=next]'), foot = document.querySelector('.card-bar');
    return JSON.stringify({ title: card?.querySelector('h2')?.textContent ?? null, tag: card?.querySelector('.card-tag')?.textContent ?? null,
      btn: btn?.textContent, disabled: btn?.disabled, hidden: btn?.style.display === 'none',
      aux: [...document.querySelectorAll('.card-bar .aux button')].map(b => b.textContent),
      check: !!card?.querySelector('.card-q'), katex: document.querySelectorAll('.card .katex-error, .card-bar .katex-error').length,
      canvas: card?.querySelectorAll('canvas').length ?? 0, len: card?.innerText.length ?? 0,
      over: Math.round(card ? card.getBoundingClientRect().bottom + window.scrollY - (innerHeight - (foot?.offsetHeight ?? 0)) : 0),
      scrollOk: card?.classList.contains('scroll-ok') }); })()`));
  const clickAux = label => ev(`[...document.querySelectorAll('.card-bar .aux button')].find(b => b.textContent === ${JSON.stringify(label)})?.click()`);
  const lines = []; let bad = 0, cards = 0, checks = 0, viz = 0, warns = 0, last = '', lastOver = null;
  const flushOver = () => { if (lastOver && lastOver.over > 0 && !lastOver.scrollOk) { warns++; lines.push(`   높이 경고: 화면을 ${lastOver.over}px 넘음`); } };
  for (let k = 0; k < 220; k++) {
    const s = await state();
    if (!s.title && !s.tag) { lines.push('카드를 찾지 못함 (카드 모드가 아닌가?)'); bad++; break; }
    if (s.tag?.startsWith('연습')) { flushOver(); lines.push('→ 연습 도착'); break; }
    if (s.title !== last) { flushOver(); cards++; if (s.canvas) viz++; lines.push(`${String(cards).padStart(2)}. [${s.tag}] ${s.title}  (${s.len}자${s.canvas ? ', 그림' : ''}${s.check ? ', 질문' : ''})`); last = s.title; }
    lastOver = s;
    if (s.katex) { lines.push(`   KaTeX 오류 ${s.katex}개`); bad++; }
    if (s.btn === '확인') {
      if (!s.check) { lines.push('   질문 없는데 확인 버튼'); bad++; break; }
      checks++;
      await clickAux('답 보기'); await Bun.sleep(150);
      const s2 = await state();
      if (s2.btn === '확인' || s2.disabled) { lines.push('   답 보기 후에도 잠김'); bad++; break; }
      if (s2.katex) { lines.push(`   해설 KaTeX 오류 ${s2.katex}개`); bad++; }
    } else if (s.disabled) { lines.push(`   버튼이 꺼져 있음: ${s.btn}`); bad++; break; }
    await ev(`document.querySelector('[data-a=next]').click()`); await Bun.sleep(250);
  }
  // 연습: 문제마다 "모르겠어요" → 다음 문제, 끝나면 완료 화면
  let probs = 0;
  for (let k = 0; k < 20; k++) {
    const s = await state();
    if (!s.tag?.startsWith('연습')) break;
    probs++;
    if (s.katex) { lines.push(`   연습 ${probs} KaTeX 오류 ${s.katex}개`); bad++; }
    await clickAux('모르겠어요'); await Bun.sleep(150);
    const s2 = await state();
    if (s2.katex) { lines.push(`   연습 ${probs} 풀이 KaTeX 오류 ${s2.katex}개`); bad++; }
    if (s2.disabled || !/다음 문제|결과 보기/.test(s2.btn)) { lines.push(`   연습 ${probs}: 모르겠어요 후 버튼 ${s2.btn}`); bad++; break; }
    await ev(`document.querySelector('[data-a=next]').click()`); await Bun.sleep(250);
  }
  const fin = await state();
  if (fin.tag !== '완료') { lines.push(`완료 화면에 도착하지 못함 (${fin.tag})`); bad++; } else lines.push(`→ 연습 ${probs}문제 → 완료`);
  console.log(lines.join('\n'));
  console.log(`카드 ${cards}장 · 그림 있는 카드 ${viz} · 확인 질문 ${checks} · 높이 경고 ${warns}`);
  if (errs.length) { console.log(errs.join('\n')); bad += errs.length; }
  console.log(bad ? `실패 ${bad}건` : '통과');
  proc.kill(); await proc.exited; process.exit(bad ? 1 : 0); // 크롬이 디버그 포트를 놓을 때까지 기다린다
} catch (e) { console.error(e); proc.kill(); await proc.exited; process.exit(1); }
