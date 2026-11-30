# Triage Labels

스킬들은 다섯 가지 표준 트리아지 역할로 말한다. 이 파일은 그 역할을 이 저장소의 실제(한국어) 라벨 문자열에 매핑한다.

| Label in mattpocock/skills | Label in our tracker | 의미 |
| -------------------------- | -------------------- | ---- |
| `needs-triage`             | `분류 필요`          | 내가 검토해서 분류해야 함 |
| `needs-info`               | `정보 필요`          | 진행 전에 정보나 결정이 더 필요함 |
| `ready-for-agent`          | `에이전트 작업`      | 명세가 완료되어 Claude가 혼자 구현할 수 있음 |
| `ready-for-human`          | `직접 작업`          | 내가 직접 해야 함 (콘텐츠 검수, 단원명 대조 등) |
| `wontfix`                  | `안 함`              | 진행하지 않기로 함 |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

라벨이 GitHub에 아직 없으면 `gh label create "<라벨>"`로 만든 뒤 적용한다.
