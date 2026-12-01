// 카드형 레슨을 헤드리스 크롬으로 끝까지 넘겨 보며 검사한다.
// 사용: bun tests/card-flow.ts <레슨id> [서버포트=8140] [디버그포트=9340]
//   (서버는 따로 띄워 둔다: timeout 300 bun serve.ts 8140 &)
// 검사: 카드마다 KaTeX 오류 0, 콘솔 예외 0, 확인 질문은 잠겼다가 "답 보기"로 풀림, 끝까지 가면 연습 카드.
import { readdirSync } from 'node:fs';
import { homedir } from 'node:os';

const [id, port = '8140', dport = '9340'] = process.argv.slice(2);
if (!id) { console.error('레슨 id를 주세요'); process.exit(2); }
const base = `${homedir()}/.cache/ms-playwright`;
const shell = readdirSync(base).find(d => d.startsWith('chromium_headless_shell'));
const sub = readdirSync(`${base}/${shell}`, { withFileTypes: true }).find(d => d.isDirectory()).name;
const C = `${base}/${shell}/${sub}/chrome-headless-shell`;

const proc = Bun.spawn([C, '--headless', `--remote-debugging-port=${dport}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1280,900', 'about:blank'], { stderr: 'ignore', stdout: 'ignore' });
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
  await send('Page.navigate', { url: `http://localhost:${port}/lesson.html?id=${id}` }); await Bun.sleep(2000);
  await ev(`localStorage.removeItem('mathapp:pos:${id}'); location.reload()`); await Bun.sleep(2500);
  const state = async () => JSON.parse(await ev(`JSON.stringify({ title: document.querySelector('.card h2')?.textContent ?? null, tag: document.querySelector('.card .card-tag')?.textContent ?? null,
    btn: document.querySelector('[data-a=next]')?.textContent, disabled: document.querySelector('[data-a=next]')?.disabled,
    check: !!document.querySelector('.card .check'), katex: document.querySelectorAll('.card .katex-error').length,
    canvas: document.querySelectorAll('.card canvas').length, len: document.querySelector('.card')?.innerText.length ?? 0 })`));
  const lines = []; let bad = 0, cards = 0, checks = 0, viz = 0, last = '';
  for (let k = 0; k < 200; k++) {
    const s = await state();
    if (!s.title) { lines.push('카드를 찾지 못함 (카드 모드가 아닌가?)'); bad++; break; }
    if (s.tag === '연습') { lines.push(`→ 연습 카드 도착`); break; }
    if (s.title !== last) { cards++; if (s.canvas) viz++; lines.push(`${String(cards).padStart(2)}. [${s.tag}] ${s.title}  (${s.len}자${s.canvas ? ', 그림' : ''}${s.check ? ', 질문' : ''})`); last = s.title; }
    if (s.katex) { lines.push(`   KaTeX 오류 ${s.katex}개`); bad++; }
    if (s.disabled) {
      if (!s.check) { lines.push('   질문 없는데 잠김'); bad++; break; }
      checks++;
      await ev(`document.querySelector('.card .check [data-a=show]').click()`); await Bun.sleep(150);
      if ((await state()).disabled) { lines.push('   답 보기 후에도 잠김'); bad++; break; }
    }
    await ev(`document.querySelector('[data-a=next]').click()`); await Bun.sleep(250);
  }
  console.log(lines.join('\n'));
  console.log(`카드 ${cards}장 · 그림 있는 카드 ${viz} · 확인 질문 ${checks}`);
  if (errs.length) { console.log(errs.join('\n')); bad += errs.length; }
  console.log(bad ? `실패 ${bad}건` : '통과');
  proc.kill(); await proc.exited; process.exit(bad ? 1 : 0); // 크롬이 디버그 포트를 놓을 때까지 기다린다
} catch (e) { console.error(e); proc.kill(); await proc.exited; process.exit(1); }
