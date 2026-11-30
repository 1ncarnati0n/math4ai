// 모든 레슨의 문제 생성기를 여러 seed로 돌려, 생성기가 내놓은 정답(expected)이 실제로 채점을 통과하는지 확인한다.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { COURSES } from '../content/curriculum.js';
import { grade, mulberry32 } from '../js/practice/engine.js';

const dir = new URL('../content/lessons/', import.meta.url);
const files = readdirSync(dir).filter(f => f.endsWith('.js'));
const ready = COURSES.flatMap(c => c.units.flatMap(u => u.lessons.filter(l => l.ready).map(l => l.id)));
for (const id of ready) assert.ok(files.includes(`${id}.js`), `curriculum의 ready 레슨 ${id}.js 파일이 없음`);

let n = 0;
for (const f of files) {
  const lesson = (await import(new URL(f, dir))).default;
  assert.ok(lesson.id && lesson.skill && lesson.sections?.length, `${f}: 필수 필드 누락`);
  for (let seed = 1; seed <= 200; seed++) {
    const rng = mulberry32(seed);
    for (const g of lesson.practice.generators) {
      const p = g(rng);
      assert.ok(p.prompt && p.solution && p.hints?.length, `${f}: 문제 필드 누락`);
      assert.ok(p.expected !== undefined, `${f}: expected 누락`);
      assert.ok(grade(p, p.expected), `${f} seed=${seed}: expected가 채점을 통과하지 못함\n${p.prompt}`);
      n++;
    }
  }
}
console.log(`lesson tests passed (${files.length} lessons, ${n} problems)`);
