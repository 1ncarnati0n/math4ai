// 레슨 셸: lesson.html?id=<레슨id> 의 레슨 모듈을 불러와 템플릿 순서대로 렌더링한다.
// 섹션 kind: hook, explore, explain, example(steps), ai(level), code(code), rigor(접이식)
// 섹션 필드: html, steps, mount, code, body. body는 차례대로 그리는 항목 배열이다:
//   문자열(HTML) | { check } 중간 확인 질문 | { mount } 시각화 | { steps } 단계별 풀이 | { code } 코드 셀
import { findLesson } from '../content/curriculum.js';
import { renderMath } from './core/katex-render.js';
import { runPractice } from './practice/engine.js';
import { getState } from './core/store.js';
import { LABELS } from './core/mastery.js';
import { mountCodeCell } from './practice/pycell.js';
import { mountCheck } from './practice/check.js';
import { runCards } from './lesson-cards.js';
import './core/pwa.js';

const TAGS = { why: '왜 필요한가', numbers: '숫자로 먼저', general: '일반화', derive: '유도', pitfall: '흔한 오해', hook: '예측', explore: '탐험', explain: '설명', example: '풀이 예제', ai: 'AI 연결', code: '코드 실습 (Python)', rigor: '더 엄밀하게' };
const main = document.querySelector('main');
const id = new URLSearchParams(location.search).get('id');
const meta = findLesson(id);

if (!meta || !meta.lesson.ready) {
  main.innerHTML = `<p>레슨을 찾을 수 없거나 아직 작성되지 않았습니다: <code>${id}</code></p><a href="index.html">← 대시보드</a>`;
} else {
  const lesson = (await import(`../content/lessons/${id}.js`)).default;
  document.title = `${lesson.title} · math4ai`;
  if (lesson.cards) runCards(main, lesson, meta); // 카드 모드(Brilliant식). 아래는 기존 스크롤형 레슨
  else {
  const lvl = getState().skills[lesson.skill] ?? 'notStarted';
  const sibs = meta.unit.lessons.filter(l => l.ready);
  const k = sibs.findIndex(l => l.id === id);
  main.innerHTML = `<p class="crumbs"><a href="index.html">과목</a> / <a href="course.html?c=${meta.course.id}">${meta.course.title}</a> / <a href="unit.html?u=${meta.unit.id}">${meta.unit.title}</a></p>
    <h1>${lesson.title} <span class="lvl ${lvl}">${LABELS[lvl]}</span></h1>`;

  for (const s of lesson.sections) {
    const sec = document.createElement(s.kind === 'rigor' ? 'details' : 'section');
    sec.className = 'section ' + s.kind;
    const tag = `<div class="tag">${TAGS[s.kind] ?? s.kind}${s.kind === 'ai' ? ` <span class="badge ai-${s.level}">${s.level === 'star' ? 'AI 핵심' : 'AI'}</span>` : ''}</div>`;
    sec.innerHTML = s.kind === 'rigor'
      ? `<summary>${tag}<h2>${s.title}</h2></summary>${s.html ?? ''}`
      : `${tag}<h2>${s.title}</h2>${s.html ?? ''}`;
    main.append(sec); // mount 전에 문서에 붙여야 3D 렌더 루프가 동작한다
    for (const it of [s.steps && { steps: s.steps }, s.mount && { mount: s.mount }, s.code && { code: s.code }, ...(s.body ?? [])].filter(Boolean)) addItem(sec, it);
  }

  const prac = document.createElement('section');
  prac.className = 'section practice';
  prac.innerHTML = '<div class="tag">연습</div><h2>연습 문제</h2><div class="practice-root"></div>';
  main.append(prac);

  const nav = document.createElement('nav');
  nav.className = 'lesson-nav';
  nav.innerHTML = `${k > 0 ? `<a href="lesson.html?id=${sibs[k - 1].id}">← ${sibs[k - 1].title}</a>` : '<span></span>'}
    ${k < sibs.length - 1 ? `<a href="lesson.html?id=${sibs[k + 1].id}">${sibs[k + 1].title} →</a>` : `<a href="unit.html?u=${meta.unit.id}">단원 테스트 보기 →</a>`}`;
  main.append(nav);

  renderMath(main);
  runPractice(prac.querySelector('.practice-root'), { skill: lesson.skill, ...lesson.practice, render: renderMath });
  }
}

function addItem(sec, it) {
  if (typeof it === 'string') { sec.insertAdjacentHTML('beforeend', it); return; }
  const host = document.createElement('div');
  sec.append(host); // mount 전에 문서에 붙여야 3D 렌더 루프가 동작한다
  if (it.check) mountCheck(host, it.check, renderMath);
  else if (it.mount) it.mount(host);
  else if (it.code) { host.className = 'wide'; mountCodeCell(host, it.code); }
  else if (it.steps) { // 풀이 예제: 한 단계씩 펼치기
    host.className = 'steps';
    host.innerHTML = it.steps.map((t, n) => `<div class="step ${n ? 'hidden' : ''}">${t}</div>`).join('') + '<button>다음 단계</button>';
    const btn = host.querySelector('button');
    btn.onclick = () => {
      host.querySelector('.step.hidden')?.classList.remove('hidden');
      if (!host.querySelector('.step.hidden')) btn.remove();
    };
  }
}
