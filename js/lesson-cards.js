// 카드 모드 레슨(Brilliant식 흐름, ADR 0003·0004)
// 한 화면에 카드 한 장. 위: 칸으로 나뉜 진행 막대(이미 본 카드로만 이동). 아래: 고정 막대(이전 / 힌트·답 보기 / 확인·계속).
// lesson.cards = [{ tag, title, html, mount?, steps?, check?, after? }]
//   그림이 있는 카드는 첫 문단 → 그림 → 나머지 글 순서로 놓는다.
//   steps: "다음 단계"로 하나씩 펼친다. check: 하단 막대의 "확인"으로 채점하고, 맞히거나 답을 봐야 넘어간다.
// 카드 다음에는 연습 문제가 한 문제씩 카드로 나오고(숙달도 반영), 마지막이 완료 화면이다.
// lesson.extras = [{ kind: 'code'|'rigor', title, html, code? }]: 완료 화면의 선택 항목. ?view=all 이면 한 페이지로 펼친다.
import { renderMath } from './core/katex-render.js';
import { mulberry32, shuffle, recordPractice } from './practice/engine.js';
import { mountQuestion, mountCheck } from './practice/check.js';
import { mountCodeCell } from './practice/pycell.js';
import { getState, update } from './core/store.js';
import { LABELS } from './core/mastery.js';

const X_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const POS_KEY = id => `mathapp:pos:${id}`;
const SCROLL_TAGS = ['유도', '풀이 예제']; // 이 태그와 단계형(steps) 카드만 한 화면을 넘어도 된다(ADR 0004)

export function runCards(main, lesson, meta) {
  const unitHref = `unit.html?u=${meta.unit.id}`;
  const sibs = meta.unit.lessons.filter(l => l.ready);
  const next = sibs[sibs.findIndex(l => l.id === lesson.id) + 1];
  const viewAll = new URLSearchParams(location.search).get('view') === 'all';

  document.body.classList.add('cards-mode');
  const header = document.querySelector('header.top');
  header.querySelector('.logo').outerHTML = `<a class="icon-btn" href="${unitHref}" title="단원으로" aria-label="단원으로">${X_ICON}</a>`;
  header.querySelector('nav').outerHTML = `<div class="progress" role="progressbar"></div>
    <a class="small view-toggle" href="lesson.html?id=${lesson.id}${viewAll ? '' : '&view=all'}">${viewAll ? '카드로 보기' : '한 페이지로 보기'}</a>`;
  const prog = header.querySelector('.progress');
  if (viewAll) { prog.remove(); return renderAll(main, lesson); }

  const C = lesson.cards.length, P = lesson.practice.count, total = C + P + 1; // 카드 + 연습 + 완료
  const solved = new Set();   // 확인 질문을 통과한 카드
  let i = Math.min(+(localStorage.getItem(POS_KEY(lesson.id)) ?? 0) || 0, C - 1); // 연습 도중 위치는 기억하지 않는다
  let seen = i;               // 가장 멀리 본 카드
  let revealed = 0;           // 현재 카드에서 펼친 단계 수
  let q = null;               // 현재 카드의 문제 컨트롤러
  let problems = null, results = [];

  main.className = 'card-stage';
  const foot = document.createElement('footer');
  foot.className = 'card-bar';
  foot.innerHTML = `<div class="sheet" hidden></div><div class="card-bar-in">
    <button data-a="back" class="ghost">이전</button><span class="aux"></span><span class="status"></span><button class="primary" data-a="next">계속</button></div>`;
  document.body.append(foot);
  const $ = s => foot.querySelector(s);
  const btn = $('[data-a=next]'), back = $('[data-a=back]'), aux = $('.aux'), status = $('.status'), sheet = $('.sheet');

  // ---------- 진행 막대 ----------
  const isQ = k => k < C ? !!lesson.cards[k].check : k < C + P;
  prog.innerHTML = Array.from({ length: total - 1 }, (_, k) => `<span data-k="${k}" class="${isQ(k) ? 'q' : ''}${k === C ? ' gap' : ''}" title="${k < C ? (lesson.cards[k].title ?? '') : `연습 ${k - C + 1}`}"></span>`).join('');
  prog.onclick = e => { const k = +e.target.dataset?.k; if (Number.isInteger(k) && k < C && k <= seen && i < C && k !== i) show(k); };
  function paintProgress() {
    prog.querySelectorAll('span').forEach((s, k) => {
      s.classList.toggle('done', k < i);
      s.classList.toggle('cur', k === i);
      s.classList.toggle('nav', k < C && k <= seen && i < C);
    });
  }

  // ---------- 하단 막대 ----------
  function setSheet(html, tone) {
    foot.classList.remove('ok', 'bad');
    if (tone) foot.classList.add(tone);
    sheet.hidden = !html;
    sheet.innerHTML = html ?? '';
    if (html) renderMath(sheet);
    requestAnimationFrame(() => { main.style.paddingBottom = `${foot.offsetHeight + 48}px`; });
  }
  function setAux(buttons) { // [[label, fn], ...]
    aux.innerHTML = '';
    for (const [label, fn] of buttons) { const b = document.createElement('button'); b.className = 'ghost'; b.textContent = label; b.onclick = fn; aux.append(b); }
  }
  function primary(label, enabled = true) { btn.textContent = label; btn.disabled = !enabled; btn.style.display = ''; }

  // ---------- 화면 전환 ----------
  function show(n, dir = n >= i ? 1 : -1) {
    i = n; revealed = 0; q = null;
    seen = Math.max(seen, Math.min(i, C - 1));
    if (i < C) localStorage.setItem(POS_KEY(lesson.id), String(i));
    paintProgress();
    setSheet(null); setAux([]); status.textContent = '';
    back.style.visibility = i > 0 && i < C ? 'visible' : 'hidden';
    main.innerHTML = '';
    const card = document.createElement('article');
    card.className = 'card ' + (dir > 0 ? 'in-next' : 'in-prev');
    main.append(card);
    window.scrollTo(0, 0);
    if (i < C) { btn.onclick = cardNext; fillCard(card, lesson.cards[i]); }
    else if (i < C + P) practiceCard(card, i - C); // practiceCard가 btn.onclick을 정한다
    else finishCard(card);
  }

  function fillCard(card, c) {
    card.classList.toggle('scroll-ok', SCROLL_TAGS.includes(c.tag) || !!c.steps); // 단계형 카드도 스크롤 허용
    card.innerHTML = `${c.tag ? `<div class="card-tag">${c.tag}</div>` : ''}${c.title ? `<h2>${c.title}</h2>` : ''}`;
    const body = document.createElement('div');
    body.innerHTML = c.html ?? '';
    const parts = [...body.childNodes].filter(nd => nd.nodeType === 1 || nd.textContent.trim());
    if (c.mount) { // 첫 문단 → 큰 그림 → 나머지 글
      const lead = parts.findIndex(nd => nd.nodeType === 1 && nd.tagName === 'P');
      parts.slice(0, lead + 1).forEach(nd => card.append(nd));
      const host = document.createElement('div'); host.className = 'card-fig'; card.append(host); c.mount(host);
      parts.slice(lead + 1).forEach(nd => card.append(nd));
    } else parts.forEach(nd => card.append(nd));
    if (c.steps) {
      const box = document.createElement('div');
      box.className = 'steps';
      box.innerHTML = c.steps.map(t => `<div class="step hidden">${t}</div>`).join('');
      card.append(box);
      revealStep(card);
    }
    if (c.check) {
      const host = document.createElement('div'); host.className = 'check card-q'; card.append(host);
      q = mountQuestion(host, c.check, { render: renderMath, onSubmit: () => btn.click() });
      host.insertAdjacentHTML('afterbegin', '<div class="check-head">확인 질문</div>');
      if (solved.has(i)) { q.lock(); }
      else q.onInput(() => { if (!foot.classList.contains('ok')) { setSheet(null); gate(); } });
    }
    if (c.after) card.insertAdjacentHTML('beforeend', c.after);
    renderMath(card);
    gate();
  }

  // 현재 카드에서 버튼 상태 정하기
  function gate() {
    const c = lesson.cards[i];
    const stepsLeft = c?.steps && revealed < c.steps.length;
    if (stepsLeft) { primary('다음 단계'); setAux([]); return; }
    if (c?.check && !solved.has(i)) {
      primary('확인', q.value() != null);
      setAux([...(q.hasHint() ? [['힌트', () => { q.showHint(); gate(); }]] : []), ['답 보기', reveal]]);
      status.textContent = '';
      return;
    }
    setAux([]);
    primary(i === C - 1 ? '연습 문제로' : '계속');
  }

  function revealStep(card) {
    const s = card.querySelector('.step.hidden');
    if (!s) return;
    s.classList.remove('hidden'); s.classList.add('fresh');
    revealed++;
    renderMath(s);
    if (revealed > 1) s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  function whyToggle(label, html) {
    return `<details class="why"><summary>${label}</summary><div>${html}</div></details>`;
  }
  function submitCheck() {
    const r = q.grade();
    if (r === null) return;
    if (r) {
      solved.add(i); q.lock();
      setSheet(`<div class="verdict"><i class="ic ok"></i>맞습니다</div>${whyToggle('왜 그런가요?', q.explain())}`, 'ok');
      gate();
    } else {
      q.showHint();
      setSheet(`<div class="verdict"><i class="ic bad"></i>아직 아닙니다</div><div class="muted small">힌트를 보고 다시 시도해 보세요.</div>`, 'bad');
      gate();
      btn.disabled = true; // 답을 고치면 다시 켜진다
    }
  }
  function reveal() {
    solved.add(i); q.lock();
    setSheet(`<div class="verdict">정답: ${q.answerText()}</div><div class="why-open">${q.explain()}</div>`, null);
    gate();
  }

  // ---------- 연습 문제: 한 문제씩 카드로 ----------
  function practiceCard(card, k) {
    if (!problems) {
      const rng = mulberry32(Date.now() & 0xffffffff), g = lesson.practice.generators;
      problems = shuffle(rng, Array.from({ length: P }, (_, j) => g[j % g.length])).map(gen => gen(rng));
      results = [];
    }
    const p = problems[k];
    card.innerHTML = `<div class="card-tag">연습 ${k + 1} / ${P}</div>${k === 0 ? '<p class="muted small">힌트 없이 처음에 맞힌 문제만 점수가 되고, 결과가 스킬 레벨에 반영됩니다.</p>' : ''}`;
    const host = document.createElement('div'); host.className = 'card-q practice-q'; card.append(host);
    q = mountQuestion(host, p, { render: renderMath, onSubmit: () => btn.click() });
    renderMath(card);
    let tried = false, done = false;
    const setButtons = () => {
      if (done) return;
      primary('확인', p.kind === 'manipulate' || q.value() != null);
      setAux([...(q.hasHint() ? [['힌트', () => { tried = true; q.showHint(); setButtons(); }]] : []), ['모르겠어요', giveUp],
        ...(k === 0 && !tried ? [['연습 건너뛰기', () => { problems = null; show(C + P); }]] : [])]);
      status.textContent = '';
    };
    const finishProblem = (firstTry, html, tone) => {
      done = true; results[k] = firstTry; q.lock();
      setSheet(html, tone); setAux([]);
      primary(k === P - 1 ? '결과 보기' : '다음 문제');
    };
    const giveUp = () => finishProblem(false, `<div class="verdict">풀이</div><div class="why-open">${p.solution}</div>`, null);
    q.onInput(() => { if (!done && foot.classList.contains('bad')) setSheet(null); setButtons(); });
    btn.onclick = () => {
      if (done) return show(i + 1);
      const r = q.grade();
      if (r === null) return;
      if (r) finishProblem(!tried, `<div class="verdict"><i class="ic ok"></i>맞습니다${tried ? '' : ' (첫 시도)'}</div>${whyToggle('풀이 보기', p.solution)}`, 'ok');
      else { tried = true; q.showHint(); setSheet('<div class="verdict"><i class="ic bad"></i>아직 아닙니다</div><div class="muted small">힌트를 보고 다시 시도해 보세요.</div>', 'bad'); setButtons(); btn.disabled = p.kind !== 'manipulate'; }
    };
    setButtons();
  }

  function finishCard(card) {
    const answered = results.filter(r => r !== undefined).length;
    let line = '';
    if (problems && answered === P) {
      const correct = results.filter(Boolean).length;
      const { before, after } = recordPractice(lesson.skill, correct / P);
      line = `<p>연습: 첫 시도 정답 <b>${correct} / ${P}</b> · 스킬 레벨 <span class="lvl ${before}">${LABELS[before]}</span> → <span class="lvl ${after}">${LABELS[after]}</span></p>
        <p class="muted small">${after === 'proficient' ? '능숙함에 도달했습니다. 단원 테스트에서 만점이면 숙달이 됩니다.' : after === 'mastered' ? '숙달 상태입니다.' : '만점을 받으면 다음 레벨로 올라갑니다.'}</p>`;
    } else {
      const lvl = getState().skills[lesson.skill] ?? 'notStarted';
      line = `<p>현재 스킬 레벨: <span class="lvl ${lvl}">${LABELS[lvl]}</span> <span class="muted small">(연습을 건너뛰었습니다)</span></p>`;
    }
    problems = null;
    update(s => { (s.lessons ??= {})[lesson.id] = { done: true, at: Date.now() }; });
    localStorage.setItem(POS_KEY(lesson.id), '0');
    card.innerHTML = `<div class="card-tag">완료</div><h2>${lesson.title}</h2>${line}
      <div class="finish-actions">${next ? `<a class="button primary" href="lesson.html?id=${next.id}">다음 레슨: ${next.title}</a>` : ''}
        <a class="button" href="${unitHref}">${next ? '단원으로' : '단원 테스트 보기'}</a>
        <button data-a="again">연습 다시 하기</button>
        <a class="button" href="lesson.html?id=${lesson.id}&view=all">한 페이지로 복습</a></div>
      ${(lesson.extras ?? []).length ? '<h3>더 해 보기 (선택)</h3>' : ''}`;
    card.querySelector('[data-a=again]').onclick = () => show(C);
    for (const x of lesson.extras ?? []) {
      const d = document.createElement('details');
      d.className = 'extra';
      d.innerHTML = `<summary>${x.kind === 'code' ? '코드 실습' : '더 엄밀하게'} · ${x.title}</summary>${x.html ?? ''}`;
      card.append(d);
      if (x.code) { const host = document.createElement('div'); host.className = 'wide'; d.append(host); mountCodeCell(host, x.code); }
    }
    renderMath(card);
    btn.style.display = 'none';
  }

  // ---------- 버튼과 키보드 ----------
  const cardNext = () => {
    const c = lesson.cards[i];
    if (c?.steps && revealed < c.steps.length) { revealStep(main.querySelector('.card')); gate(); return; }
    if (c?.check && !solved.has(i)) return submitCheck();
    show(i + 1);
  };
  back.onclick = () => { if (i > 0 && i < C) show(i - 1, -1); };
  document.addEventListener('keydown', e => {
    if (e.target !== document.body || e.altKey || e.ctrlKey || e.metaKey) return; // 입력 중에는 무시
    if (e.key === 'Enter' || e.key === 'ArrowRight') { if (!btn.disabled && btn.style.display !== 'none') btn.click(); }
    else if (e.key === 'ArrowLeft') back.click();
  });
  show(i);
}

// 한 페이지 보기: 카드를 차례로 펼치고(단계도 모두 펼침), 피드백은 본문 안에 둔다. 연습과 선택 항목을 뒤에 붙인다.
async function renderAll(main, lesson) {
  const { runPractice } = await import('./practice/engine.js');
  main.className = 'all-stage';
  main.innerHTML = `<h1>${lesson.title}</h1>`;
  for (const c of lesson.cards) {
    const sec = document.createElement('section');
    sec.className = 'section';
    sec.innerHTML = `${c.tag ? `<div class="tag">${c.tag}</div>` : ''}${c.title ? `<h2>${c.title}</h2>` : ''}${c.html ?? ''}`;
    main.append(sec);
    if (c.mount) { const host = document.createElement('div'); host.className = 'card-fig'; sec.append(host); c.mount(host); }
    if (c.steps) sec.insertAdjacentHTML('beforeend', `<div class="steps">${c.steps.map(t => `<div class="step">${t}</div>`).join('')}</div>`);
    if (c.check) { const host = document.createElement('div'); sec.append(host); mountCheck(host, c.check, renderMath); }
    if (c.after) sec.insertAdjacentHTML('beforeend', c.after);
  }
  for (const x of lesson.extras ?? []) {
    const d = document.createElement('details');
    d.className = 'section rigor';
    d.innerHTML = `<summary><div class="tag">${x.kind === 'code' ? '코드 실습' : '더 엄밀하게'}</div><h2>${x.title}</h2></summary>${x.html ?? ''}`;
    main.append(d);
    if (x.code) { const host = document.createElement('div'); host.className = 'wide'; d.append(host); mountCodeCell(host, x.code); }
  }
  const prac = document.createElement('section');
  prac.className = 'section practice';
  prac.innerHTML = '<div class="tag">연습</div><h2>연습 문제</h2><div class="practice-root"></div>';
  main.append(prac);
  renderMath(main);
  runPractice(prac.querySelector('.practice-root'), { skill: lesson.skill, ...lesson.practice, render: renderMath });
}
