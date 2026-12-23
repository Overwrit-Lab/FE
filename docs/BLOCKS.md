# 블록 형식

글 본문을 저장하는 JSON의 형식이다. 원본은 `src/features/post/model/post-document.ts` 의 타입이고, BE의 블록 정의도 이 형식을 따른다.

```json
{ "schemaVersion": 1, "blocks": [] }
```

모든 블록은 `id`, `type`, `props`, `children` 을 갖고, `children` 에 다른 블록을 담을 수 있다. 블록의 종류나 속성을 바꾸면 `schemaVersion` 을 올린다.

## 블록

| 블록 | `type` | `props` | `content` |
|---|---|---|---|
| 제목 | `heading` | `level`(1~6) | 인라인 |
| 본문 | `paragraph` | - | 인라인 |
| 목록 | `bulletListItem`, `numberedListItem` | `start`(번호 목록) | 인라인 |
| 인용 | `quote` | - | 인라인 |
| 코드 | `codeBlock` | `language` | 텍스트 |
| 이미지 | `image` | `url`, `name`(대체 텍스트), `caption` | 없음 |
| 표 | `table` | - | `headerRows`, `rows[].cells[]` |
| 수식 | `mathBlock` | - | 텍스트(LaTeX 원문) |
| 논문 카드 | `paperCard` | `title`, `authors`, `url`, `license` | 없음 |
| 실행 근거 카드 | `evidenceCard` | 아래 참고 | 없음 |

- 인라인은 `text`(굵게, 기울임, 밑줄, 취소선, 코드), `link`, `math` 다. 링크는 블록이 아니라 인라인이다.
- 본문, 제목, 목록, 이미지, 표의 칸은 정렬(`textAlignment`)을 갖는다.
- BlockNote가 `backgroundColor`, `textColor` 를 기본값으로 함께 저장한다. 색은 테마가 정하므로 화면에서 쓰지 않는다.

### 실행 근거 카드

| 속성 | 뜻 | 값 |
|---|---|---|
| `environment` | 실행 환경 | 문자열 |
| `repositoryUrl` | 코드 저장소 | 문자열 |
| `errorLog` | 오류 기록 | 문자열 |
| `metrics` | 전후 수치 | `[{ "name", "before", "after" }]`. 단위를 포함한 문자열 |
| `result` | 재현 결과 | `""`(선택 안 함), `reproduced`, `partial`, `failed` |
| `note` | 조건을 고른 이유, 막힌 곳, 판단 | 문자열 |

BlockNote의 블록 속성에는 배열을 담을 수 없다. 에디터 안에서만 `metrics` 를 JSON 문자열로 두고, 저장하거나 열 때 바꾼다.

## 마크다운 변환에서 사라지는 것

| 내용 | 내보내기 | 다시 가져오기 |
|---|---|---|
| 수식 | `$…$`, `$$…$$` | 수식으로 돌아온다 |
| 논문 카드, 실행 근거 카드 | 모든 항목이 목록, 표, 코드로 남는다 | 카드가 아니라 일반 목록과 표가 된다 |
| 목록 안에 넣은 본문 | 목록 밖의 문단이 된다 | 돌아오지 않는다 |
| 정렬, 밑줄 | 사라진다 | 돌아오지 않는다 |
| 설명이 있는 이미지 | HTML `<figure>` 로 나간다 | 이미지로 돌아온다 |

- BlockNote의 기본 변환은 `<li>` 바로 아래의 글자를 버린다. 카드의 목록은 글자를 `<p>` 로 감싼다.
- BlockNote의 기본 가져오기는 수식을 모르고 `\\` 를 `\` 로 바꾼다. `markdown-math.ts` 가 수식을 따로 빼 두었다가 되돌린다.
