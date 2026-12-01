# 레슨 작성 지침 (카드형)

이 지침의 모범 레슨은 `content/lessons/c1u2-01.js`이다. 새로 쓰거나 바꾸기 전에 그 파일을 처음부터 끝까지 읽는다. 결정의 배경은 `docs/adr/0002-…`(설명 밀도와 스타일)와 `docs/adr/0003-…`(카드형 흐름)에 있다.

## 모듈 형식

```js
export default {
  id, title, skill,          // 기존 레슨을 바꿀 때 id·skill·title은 절대 바꾸지 않는다(진도 데이터가 skill에 묶여 있음)
  cards: [ { tag, title, html, mount?, steps?, check?, after? }, ... ],
  extras: [ { kind: 'code', title, html, code }, { kind: 'rigor', title, html } ],
  practice: { count: 7, generators },
};
```

- 카드의 구성 요소는 `html` → `mount`(시각화) → `steps`(계속을 누를 때마다 한 단계씩) → `check`(확인 질문) → `after`(질문 뒤의 HTML) 순서로 그려진다.
- `check`: `{ kind: 'numeric'|'choice', prompt, answer, choices?, tol?, expected, hint, why }`.
  - 맞히거나 답을 봐야 다음 카드로 넘어간다. 숙달도에는 반영하지 않는다.
  - `expected`는 채점을 통과하는 입력 문자열이다(choice라면 정답 인덱스 문자열).
  - `why`는 정답과 함께 보여 주는 해설이다. 진짜 설명을 쓴다.
- `extras`: 기존 `code`, `rigor` 섹션은 여기로 옮긴다. 완료 화면에서 선택 항목으로 보인다.
- 기존 `sections` 필드는 지운다. `cards`가 있으면 카드 모드로 그려진다.

## 카드 흐름과 분량

- **카드 수**: 레슨당 대략 14~20장. 카드 한 장에는 아이디어 하나만 담고, 짧은 문단 1~3개로 쓴다. 긴 글이 필요하면 카드를 나눈다.
- **기본 순서**(`tag` 값), 내용에 맞게 조절한다:
  1. `생각해 보기`: 질문 하나로 시작한다.
  2. `왜 필요한가`
  3. `숫자로 먼저`: 구체적인 숫자 예와 표. 표의 숫자는 반드시 코드로 계산한다.
  4. `직접 해 보기`: 조작하는 시각화.
  5. `일반화`: 정의식과 기호 읽기. 기호마다 그림의 어디에 해당하는지 `steps`로 하나씩 설명한다.
  6. `유도`: 공식이 왜 그렇게 되는지 `steps`로 단계별로 보인다.
  7. `흔한 오해`: `<div class="note warn"><b>오해 N. "…"</b> 설명</div>` 형식, 오해 2~4개.
  8. `풀이 예제`: 1~2개, `steps` 사용.
  9. `AI 연결`: 원래 AI 섹션이 있던 레슨만.
- **시각화**: 카드의 3분의 1 이상에 그림이 있으면 좋다. 기존 위젯(`createGraph`, `createPlane`, `createSpace`, `gd1d`, `slope-field`, `compute-graph` 등)을 다시 쓰고, 필요하면 레슨 파일 안에서 `createGraph`로 작은 그림을 새로 만든다.
- **확인 질문**: 레슨당 3~4개. 계산 질문과 개념 질문을 섞는다.

## 글쓰기

- 대상 수준은 칸아카데미보다 조금 높게 잡는다. 유도 과정은 본문에 넣고, ε-δ 같은 형식적 내용은 `extras`의 rigor에 둔다.
- 모든 수식 앞에는 그 식이 무엇을 말하는지 먼저 문장으로 쓴다. 한 줄짜리 글머리표 나열은 피하고 문단으로 풀어 쓴다.
- 존댓말 평서문으로 쓰고("~입니다"), 한국어 맞춤법을 지킨다. 용어는 처음 나올 때 `term('한글', 'english')`로 영어를 함께 적는다.
- 범위를 지킨다. 다음 레슨의 주제를 미리 가져오지 말고 "다음 레슨에서 다룹니다" 정도로 예고만 한다. 커리큘럼은 `content/curriculum.js`에서 확인한다.
- 사실과 숫자를 검산한다. 풀이 예제의 계산은 직접 다시 해 본다.
- 이모지는 쓰지 않는다. 필요하면 `<i class="ic ok|bad|warn|hint"></i>`를 쓴다.

## 색

- 그래프 색은 `COL`의 역할 이름으로 고른다(`js/viz/graph.js`):
  - `f`: 주 곡선, 잉크색
  - `tan`: 강조와 접선, 파랑
  - `df`: 주황
  - `ddf`: 녹색
  - `sec`: 보라
  - `gray`, `area`, `neg`, `axis`
- 반투명 채우기는 `import { P as PAL } from '../../js/viz/palette.js'`의 `PAL.blueSoft`, `PAL.orangeSoft`, `PAL.greenSoft`, `PAL.violetSoft`, `PAL.inkSoft`를 쓴다. hex나 rgba를 직접 쓰지 않는다(다크 모드가 깨진다).
- 글에서 색을 가리킬 때는 "파란 곡선"처럼 색 이름만 쓰지 말고, 그 색으로 칠한 span을 쓴다: `` const c = (col, s) => `<span style="color:${col}">${s}</span>` ``. 이 함수는 c1u2-01에 있다.

## 연습 문제

- 기존 생성기는 그대로 둔다(고쳐야 할 버그만 고친다). 여기에 생성기 두 개를 더한다:
  - (a) 여러 단계를 거치는 숫자 문제 하나. 힌트를 단계별로 준다.
  - (b) "왜?"를 묻는 객관식 하나. 보기는 `shuffle`로 섞고, 정답 인덱스는 `indexOf`로 계산한다.
- `count: 7`.
- 모든 문제 객체에는 `prompt`, `hints`, `solution`, `expected`가 있어야 한다. 테스트가 시드 200개로 `expected`가 채점을 통과하는지 확인한다.

## 기술 주의

- JS 템플릿 리터럴 안의 KaTeX는 백슬래시를 두 번 쓴다(`\\frac`). 작은따옴표 문자열 안의 프라임은 `f\'(a)`로 쓴다.
- HTML 안에 `<`가 필요하면 `\\lt`(KaTeX)나 `&lt;`를 쓴다.
- 외부 관점 카드(예: 깨봉수학)는 내용을 직접 확인한 영상만 인용한다. 문장은 다시 쓰고 출처 링크를 단다.

## 검증 (모두 통과해야 완료)

```sh
ONLY=c1u3 bun run test                        # 문제 생성기와 확인 질문 채점
timeout 600 bun serve.ts 8141 &               # 레슨마다 카드 흐름 검사(KaTeX 오류, 콘솔 예외, 질문 잠금)
bun tests/card-flow.ts c1u3-01 8141 9341
```
