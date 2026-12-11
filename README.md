# Jin Hyunjung | Portfolio

순수 HTML, CSS, JavaScript만으로 만든 반응형 포트폴리오 웹사이트입니다. 외부 라이브러리 없이 "사용자 이벤트 → 상태 변경 → DOM 업데이트" 흐름을 직접 구현하는 데 초점을 맞췄습니다.

- 배포 URL: https://seaofjuly.github.io/portfolio/
- 저장소: https://github.com/seaofjuly/portfolio

## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱 화면](screenshots/desktop.png) | ![모바일 화면](screenshots/mobile.png) | ![다크 모드 화면](screenshots/dark.png) |

## 사용 기술

- HTML5 (시맨틱 마크업: `header`, `nav`, `main`, `section`, `article`, `footer`)
- CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, 모바일 퍼스트)
- JavaScript ES6+ (화살표 함수, 구조분해 할당, 템플릿 리터럴, `map`/`filter`/`forEach`, `async/await`)
- Web API: `fetch`, `localStorage`, `IntersectionObserver`, `matchMedia`
- 외부 API: GitHub REST API (`/users/{username}/repos`)
- 폰트: Google Fonts (Noto Serif KR)

React, jQuery, Bootstrap 등 외부 라이브러리는 사용하지 않았습니다.

## 주요 기능

| 기능 | 설명 |
|---|---|
| 반응형 레이아웃 | 모바일 퍼스트, 브레이크포인트 768px(태블릿) / 1024px(데스크톱) |
| 햄버거 메뉴 | 모바일에서 메뉴 토글 (`classList.toggle('active')` 방식) |
| 부드러운 스크롤 | 메뉴 클릭 시 해당 섹션으로 부드럽게 이동 |
| 스크롤 탑 버튼 | 스크롤 **300px** 이상에서 표시, 클릭 시 맨 위로 이동 |
| 네비게이션 스타일 변경 | 스크롤 **60px** 이상에서 배경색 변경 |
| 다크 모드 | 토글 버튼, `localStorage`에 저장해 새로고침 후에도 유지, 저장값이 없으면 시스템 설정(`prefers-color-scheme`) 따름 |
| 스크롤 애니메이션 | Intersection Observer, threshold **0.2** |
| 타이핑 효과 (보너스) | Hero 문구가 한 글자씩 나타남. 움직임 줄이기 설정이면 건너뜀 |
| 폼 유효성 검사 | 필수값, 이메일 형식, 메시지 길이 검증 / 입력칸 아래에 에러 메시지 표시 / 제출 시 성공 메시지 |
| GitHub API 연동 | 저장소 목록을 카드로 렌더링, 로딩/성공/에러/빈 상태 UI, 언어별 필터 |

### 기준값 (자유 변경 가능, `js/main.js` 상단 상수)

| 상수 | 값 | 의미 |
|---|---|---|
| `NAV_SCROLL_THRESHOLD` | 60px | 이 값 이상 스크롤하면 네비게이션 배경 변경 |
| `SCROLL_TOP_THRESHOLD` | 300px | 이 값 이상 스크롤하면 스크롤 탑 버튼 표시 |
| `REVEAL_THRESHOLD` | 0.2 | 요소가 20% 보이면 나타나는 애니메이션 시작 |
| `TYPING_SPEED_MS` | 90 | Hero 문구가 한 글자씩 나타나는 간격 (ms) |

## 설계: 이벤트 → 상태 → 렌더링

DOM을 직접 여기저기서 바꾸지 않고, 상태 객체를 먼저 바꾼 뒤 `render` 함수가 화면에 반영합니다.

| 흐름 | 상태 | 화면 변화 |
|---|---|---|
| 다크 모드 | `state.theme` | `<html data-theme>` 속성 변경 → CSS 변수 교체 |
| 메뉴/스크롤 | `state.isMenuOpen`, `isScrolled`, `showScrollTop` | 클래스 토글 |
| 폼 입력 | `formState.errors` | 에러 메시지 표시/숨김 |
| API 호출 | `projectsState.status` (`loading`/`success`/`error`) | 스피너/카드/에러/빈 상태 |
| 필터 클릭 | `projectsState.filter` | 카드 목록 변경 |

## 폴더 구조

```
.
├─ index.html        # 메인 페이지 (시맨틱 마크업)
├─ css/style.css     # 스타일 (변수, 다크 모드, 반응형)
├─ js/main.js        # 동작 (이벤트, 상태, API)
├─ images/           # 이미지
└─ screenshots/      # README용 스크린샷
```

## 실행 방법

1. 저장소를 내려받습니다.
   ```bash
   git clone https://github.com/seaofjuly/portfolio.git
   ```
2. VS Code로 폴더를 열고 **Live Server**로 `index.html`을 실행합니다.
   (파일을 직접 열면 일부 브라우저에서 스크립트와 API가 제한될 수 있습니다.)

## 사용 시 참고

- GitHub API는 인증 없이 **시간당 60회** 호출 제한이 있습니다. 초과(403)하면 "프로젝트를 불러올 수 없습니다" 화면과 다시 시도 버튼이 표시됩니다.
- 본인 계정으로 바꾸려면 `js/main.js`의 `GITHUB_USERNAME` 값을 수정하세요.
- 문의 폼은 화면상 검증과 성공 메시지만 제공하며, 실제 이메일 전송은 하지 않습니다.

## 개발 환경

- 최신 Chrome 기준으로 확인했습니다.
- VS Code + Live Server
