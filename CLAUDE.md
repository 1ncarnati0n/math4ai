# math4ai

칸아카데미 미적분·선형대수를 뼈대로 한 시각화 중심 AI 수학 학습 정적 사이트(개인 학습용).
실행: `bun dev` (http://localhost:8000) · 테스트: `bun run test`
레슨 기준: `content/lessons/c1u2-01.js` · 작성 지침: `docs/lesson-authoring.md` · 결정 기록: `docs/adr/` · 커리큘럼: `content/curriculum.js`
응답과 문서는 한국어로 쓴다.

## Agent skills

### Issue tracker

GitHub Issues(`1ncarnati0n/math4ai`)를 `gh` CLI로 사용한다. See `docs/agents/issue-tracker.md`.

### Triage labels

5개 트리아지 역할을 한국어 라벨로 매핑한다. See `docs/agents/triage-labels.md`.

### Domain docs

단일 컨텍스트: 루트의 `GLOSSARY.md`와 `docs/adr/`. See `docs/agents/domain.md`.
