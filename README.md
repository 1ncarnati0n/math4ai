# 수학 시각화 (칸아카데미 미적분·선형대수 + AI 트랙)

개인 학습용 정적 사이트로, 빌드 도구가 없다. 전체 계획은 `~/.claude/plans/harmonic-percolating-music-*.md`에 있다.

- 실행: `python3 -m http.server 8000` 후 http://localhost:8000 (오프라인 PWA는 localhost/https에서 동작)
- 테스트: `node tests/core.test.mjs && node tests/lessons.test.mjs`
- 커리큘럼: `content/curriculum.js`. `verified:false`인 단원명은 칸아카데미 원문과 대조해야 한다.

## 레슨 추가 방법
1. `content/lessons/<id>.js`를 작성한다. `la2-01.js`가 템플릿이다. `sections`는 hook → explore → explain → example → ai 순서이고, 연습 문제는 `practice.generators`에 둔다.
2. 생성기는 `(rng) => problem` 형태이며, 정답 입력 `expected`를 반드시 넣는다. `tests/lessons.test.mjs`가 seed 200개로 자동 검증한다.
3. `content/curriculum.js`에서 해당 단원의 `lessons`에 `{ id, title, ready: true }`를 추가한다.
