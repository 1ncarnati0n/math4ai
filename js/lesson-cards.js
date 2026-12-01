// 카드 모드 레슨(Brilliant식 흐름): 한 화면에 카드 한 장, 하단 "계속" 버튼, 상단 진행 막대.
// lesson.cards = [{ tag, title, html, mount?, steps?, check? }]
//   steps: "계속"을 누를 때마다 한 단계씩 펼친다. check: 맞히거나 답을 봐야 "계속"이 켜진다.
// lesson.extras = [{ kind: 'code'|'rigor', title, html, code? }]: 완료 화면의 선택 항목
// 카드 다음에 연습 문제(숙달도 반영), 그다음 완료 화면이 온다. ?view=all 이면 모든 카드를 한 페이지에 펼친다.
import { renderMath } from './core/katex-render.js';
import { runPractice } from './practice/engine.js';
import { mountCheck } from './practice/check.js';
import { mountCodeCell } from './practice/pycell.js';
import { getState, update } from './core/store.js';
import { LABELS } from './core/mastery.js';

const X_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const POS_KEY = id => `mathapp:pos:${id}`;

export function runCards(main, lesson, meta) {
  const unitHref = `unit.html?u=${meta.unit.id}`;
  const sibs = meta.unit.lessons.filter(l => l.ready);
  const k = sibs.findIndex(l => l.id === lesson.id);
  const next = sibs[k + 1];
  const viewAll = new URLSearchParams(location.search).get('view') === 'all';

  // 상단 바: 로고 → 닫기, 메뉴 → 진행 막대
  document.body.classList.add('cards-mode');
  const header = document.querySelector('header.top');
  header.querySelector('.logo').outerHTML = `<a class="icon-btn" href="${unitHref}" title="단원으로" aria-label="단원으로">${X_ICON}</a>`;
  header.querySelector('nav').outerHTML = `<div class="progress" role="progressbar"><div></div></div>
    <a class="small view-toggle" href="lesson.html?id=${lesson.id}${viewAll ? '' : '&view=all'}">${viewAll ? '카드로 보기' : '한 페이지로 보기'}</a>`;
  const bar = header.querySelector('.progress > div');

  if (viewAll) return renderAll(main, lesson);

  const total = lesson.cards.length + 2; // 카드 + 연습 + 완료
  const solved = new Set();               // 확인 질문을 통과한 카드
  let i = Math.min(+(localStorage.getItem(POS_KEY(lesson.id)) ?? 0) || 0, total - 1);
  let revealed = 0;                       // 현재 카드에서 펼친 단계 수

  main.className = 'card-stage';
  const foot = document.createElement('footer');
  foot.className = 'card-bar';
  foot.innerHTML = `<div class="card-bar-in"><button data-a="back">이전</button><span class="status"></span><button class="primary" data-a="next">계속</button></div>`;
  document.body.append(foot);
  const btnNext = foot.querySelector('[data-a=next]'), btnBack = foot.querySelector('[data-a=back]'), status = foot.querySelector('.status');

  function setGate() {
    const c = lesson.cards[i];
    const stepsLeft = c?.steps && revealed < c.steps.length;
    const blocked = c?.check && !solved.has(i);
    btnNext.disabled = !!blocked && !stepsLeft;
    btnNext.textContent = stepsLeft ? '다음 단계' : i === lesson.cards.length - 1 ? '연습 문제로' : '계속';
    status.textContent = blocked && !stepsLeft ? '질문에 답하면 넘어갈 수 있어요' : '';
    foot.classList.toggle('ok', !!c?.check && solved.has(i));
  }

  function show(n, dir = 1) {
    i = n; revealed = 0;
    localStorage.setItem(POS_KEY(lesson.id), String(i < total - 1 ? i : 0));
    bar.style.width = `${Math.round(i / (total - 1) * 100)}%`;
    btnBack.style.visibility = i > 0 ? 'visible' : 'hidden';
    foot.classList.remove('ok');
    main.innerHTML = '';
    const card = document.createElement('article');
    card.className = 'card ' + (dir > 0 ? 'in-next' : 'in-prev');
    main.append(card);
    window.scrollTo(0, 0);
    btnNext.style.display = '';
    if (i < lesson.cards.length) return fillCard(card, lesson.cards[i]);
    if (i === lesson.cards.length) return practiceCard(card);
    finishCard(card);
  }

  function fillCard(card, c) {
    card.innerHTML = `${c.tag ? `<div class="card-tag">${c.tag}</div>` : ''}${c.title ? `<h2>${c.title}</h2>` : ''}${c.html ?? ''}`;
    if (c.mount) { const host = document.createElement('div'); card.append(host); c.mount(host); }
    if (c.steps) {
      const box = document.createElement('div');
      box.className = 'steps';
      box.innerHTML = c.steps.map(t => `<div class="step hidden">${t}</div>`).join('');
      card.append(box);
      revealStep(card);
    }
    if (c.check) {
      const host = document.createElement('div'); card.append(host);
      mountCheck(host, c.check, renderMath, () => { solved.add(i); setGate(); });
    }
    if (c.after) card.insertAdjacentHTML('beforeend', c.after);
    renderMath(card);
    setGate();
  }

  function revealStep(card) {
    const s = card.querySelector('.step.hidden');
    if (!s) return;
    s.classList.remove('hidden'); s.classList.add('fresh');
    revealed++;
    if (revealed > 1) s.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function practiceCard(card) {
    card.innerHTML = `<div class="card-tag">연습</div><h2>연습 문제</h2>
      <p class="muted">${lesson.practice.count}문제를 풉니다. 힌트 없이 처음에 맞힌 문제만 점수가 되고, 결과가 스킬 레벨에 반영됩니다.</p><div class="practice-root"></div>`;
    btnNext.textContent = '건너뛰기'; btnNext.disabled = false; status.textContent = '';
    btnNext.classList.remove('primary');
    runPractice(card.querySelector('.practice-root'), { skill: lesson.skill, ...lesson.practice, render: renderMath,
      onFinish: () => { btnNext.textContent = '완료'; btnNext.classList.add('primary'); } });
    renderMath(card);
  }

  function finishCard(card) {
    btnNext.classList.add('primary');
    const lvl = getState().skills[lesson.skill] ?? 'notStarted';
    update(s => { (s.lessons ??= {})[lesson.id] = { done: true, at: Date.now() }; });
    card.innerHTML = `<div class="card-tag">완료</div><h2>${lesson.title}</h2>
      <p>레슨을 끝까지 마쳤습니다. 현재 스킬 레벨: <span class="lvl ${lvl}">${LABELS[lvl]}</span></p>
      <div class="finish-actions">${next ? `<a class="button primary" href="lesson.html?id=${next.id}">다음 레슨: ${next.title}</a>` : ''}
        <a class="button" href="${unitHref}">${next ? '단원으로' : '단원 테스트 보기'}</a>
        <a class="button" href="lesson.html?id=${lesson.id}&view=all">한 페이지로 복습</a></div>
      ${(lesson.extras ?? []).length ? '<h3>더 해 보기 (선택)</h3>' : ''}`;
    for (const x of lesson.extras ?? []) {
      const d = document.createElement('details');
      d.className = 'extra';
      d.innerHTML = `<summary>${x.kind === 'code' ? '코드 실습' : '더 엄밀하게'} · ${x.title}</summary>${x.html ?? ''}`;
      card.append(d);
      if (x.code) { const host = document.createElement('div'); host.className = 'wide'; d.append(host); mountCodeCell(host, x.code); }
    }
    renderMath(card);
    btnNext.style.display = 'none';
  }

  btnNext.onclick = () => {
    const c = lesson.cards[i];
    if (c?.steps && revealed < c.steps.length) { revealStep(main.querySelector('.card')); setGate(); return; }
    if (i < total - 1) show(i + 1, 1);
  };
  btnBack.onclick = () => { if (i > 0) show(i - 1, -1); };
  document.addEventListener('keydown', e => {
    if (e.target !== document.body || e.altKey || e.ctrlKey || e.metaKey) return; // 입력 중에는 무시
    if (e.key === 'Enter' || e.key === 'ArrowRight') { if (!btnNext.disabled && btnNext.style.display !== 'none') btnNext.click(); }
    else if (e.key === 'ArrowLeft') btnBack.click();
  });
  show(i);
}

// 한 페이지 보기: 카드를 차례로 펼치고(단계도 모두 펼침), 연습과 선택 항목을 뒤에 붙인다.
function renderAll(main, lesson) {
  main.className = 'all-stage';
  main.innerHTML = `<h1>${lesson.title}</h1>`;
  for (const c of lesson.cards) {
    const sec = document.createElement('section');
    sec.className = 'section';
    sec.innerHTML = `${c.tag ? `<div class="tag">${c.tag}</div>` : ''}${c.title ? `<h2>${c.title}</h2>` : ''}${c.html ?? ''}`;
    main.append(sec);
    if (c.mount) { const host = document.createElement('div'); sec.append(host); c.mount(host); }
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
