// 대시보드 공용: 진도 읽기, "다음 레슨" 고르기, 단원 경로(지그재그 노드) 그리기.
// 메인(index.html)은 과목 카드만, 과목 페이지(course.html?c=<id>)는 단원 경로를 보여 준다.
import { COURSES, ORDER, findUnit } from '../content/curriculum.js';
import { getState } from './core/store.js';
import { LABELS, unitMastery, POINTS } from './core/mastery.js';

export const COURSE_DESC = {
  la: '벡터와 공간, 행렬 변환, 기저 바꾸기. 임베딩과 신경망 층을 이해하는 언어입니다.',
  c1: '극한에서 출발해 도함수와 적분까지. 경사하강법과 역전파의 뿌리입니다.',
  c2: '적분 기법, 미분방정식, 매개변수·극좌표, 급수와 테일러 근사.',
  mv: '여러 변수의 함수, 편미분과 그래디언트, 손실 곡면 위의 최적화.',
  x: 'PCA, SVD, 행렬 미분과 역전파, 최적화 알고리즘의 기하학.',
};

/** 진도와 레슨별 스킬 이름(레슨 모듈에서 읽음)을 한 번에 불러온다 */
export async function loadProgress() {
  const st = getState();
  const done = st.lessons ?? {};
  const ready = COURSES.flatMap(c => c.units.flatMap(u => u.lessons.filter(l => l.ready)));
  const skillOf = Object.fromEntries(await Promise.all(ready.map(async l => [l.id, (await import(`../content/lessons/${l.id}.js`)).default.skill])));
  const level = id => st.skills[skillOf[id]] ?? 'notStarted';
  const isDone = id => !!done[id]?.done || ['proficient', 'mastered'].includes(level(id));
  return { st, done, level, isDone };
}

/** units(순서대로)에서 아직 끝내지 않은 첫 레슨 */
export function nextIn(units, isDone) {
  for (const x of units) for (const l of x.unit.lessons) if (l.ready && !isDone(l.id)) return { ...l, unit: x.unit, course: x.course };
  return null;
}
export const orderUnits = () => ORDER.map(findUnit).filter(Boolean);
export const courseUnits = c => c.units.map(unit => ({ unit, course: c }));

/** 과목 진척도: 공개된 레슨의 스킬 점수 평균(0~1)과 완료한 레슨 수 */
export function courseStats(c, prog) {
  const ls = c.units.flatMap(u => u.lessons);
  const ready = ls.filter(l => l.ready);
  const mastery = ready.length ? ready.reduce((a, l) => a + POINTS[prog.level(l.id)], 0) / (ready.length * 100) : 0;
  return { units: c.units.length, total: ls.length, ready: ready.length, done: ready.filter(l => prog.isDone(l.id)).length, mastery };
}

export const badge = u => (u.ai === 'star' ? '<span class="badge ai-star">AI 핵심</span>' : u.ai === 'link' ? '<span class="badge ai-link">AI</span>' : '')
  + (u.verified ? '' : ' <span class="badge unverified" title="칸아카데미 원문과 대조 필요">단원명 확인 전</span>');

export function continueCard(next, prog, label) {
  if (!next) return '';
  const started = +(localStorage.getItem('mathapp:pos:' + next.id) ?? 0) > 0;
  return `<div class="continue">
    <div><div class="label">${label ?? (Object.keys(prog.done).length || Object.keys(prog.st.skills).length ? '이어서 학습' : '여기서 시작')}</div>
      <div class="title">${next.title}</div><div class="where">${next.course.title} · ${next.unit.title}</div></div>
    <a class="button primary" href="lesson.html?id=${next.id}">${started ? '이어서 하기' : '시작하기'}</a></div>`;
}

const ROW = 76, NODE = 56, off = i => Math.round(56 + 56 * Math.sin(i * Math.PI / 3)); // 지그재그 경로

export function unitBlock(u, kicker, prog, next) {
  const ls = u.lessons;
  const lv = ls.filter(l => l.ready).map(l => prog.level(l.id));
  const rows = ls.map((l, i) => {
    const lvl = prog.level(l.id);
    const cls = !l.ready ? 'locked' : next?.id === l.id ? 'next' : prog.isDone(l.id) && lvl === 'notStarted' ? 'familiar' : lvl;
    const node = l.ready ? `<a class="node ${cls}" href="lesson.html?id=${l.id}" title="${l.title}">${i + 1}</a>` : `<span class="node locked">${i + 1}</span>`;
    const sub = !l.ready ? '준비 중' : next?.id === l.id ? '<span class="go">다음 레슨</span>' : LABELS[lvl] + (prog.done[l.id]?.done ? ' · 레슨 완료' : '');
    return `<div class="node-row" style="padding-left:${off(i)}px">${node}<div class="node-label">${l.ready ? `<a href="lesson.html?id=${l.id}">${l.title}</a>` : `<span class="t muted">${l.title}</span>`}<div class="sub">${sub}</div></div></div>`;
  });
  if (lv.length) rows.push(`<div class="node-row" style="padding-left:${off(ls.length)}px"><a class="node test" href="unit.html?u=${u.id}">테스트</a><div class="node-label"><a href="unit.html?u=${u.id}">단원 테스트</a><div class="sub">단원 마스터리 ${Math.round(unitMastery(lv) * 100)}%</div></div></div>`);
  const n = rows.length;
  const pts = Array.from({ length: n }, (_, i) => `${off(i) + NODE / 2},${i * ROW + ROW / 2}`).join(' ');
  return `<div class="unit-block"><div class="unit-head"><span class="kicker">${kicker}</span><h3><a href="unit.html?u=${u.id}">${u.title}</a></h3>${badge(u)}
      ${lv.length ? `<div class="meter" title="단원 마스터리"><div style="width:${Math.round(unitMastery(lv) * 100)}%"></div></div>` : ''}</div>
    ${n ? `<div class="path"><svg class="link" width="200" height="${n * ROW}"><polyline points="${pts}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/></svg>${rows.join('')}</div>` : '<p class="muted small">준비 중</p>'}</div>`;
}
