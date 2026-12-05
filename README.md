# KeyBoard.js

의존성 없이 브라우저 DOM에 표준 ANSI 가상 키보드를 렌더링하고 제어하는 JavaScript 라이브러리입니다.

- 한국어 데모 (GitHub Pages): https://hunydev.github.io/keyboard-js/
- English Demo (GitHub Pages): https://hunydev.github.io/keyboard-js/en/
- GEO / LLM 요약 문서: https://hunydev.github.io/keyboard-js/llms.txt
- 단일 파일: `keyboard.js` (Zero-dependency, `window.KeyBoard` 및 CommonJS 지원)

## 주요 기능

- **한국어 표준 기본 + 한/영/중/일 다국어 배열**: 기본값 `layout: 'ko'`(KS X 5002 두벌식 한/영 병기 + `한자`/`한/영`/`₩`) 외에 영어(`en`), 일본어 JIS 가나(`ja`: `半/全`, `無変換`, `変換`, `かな`), 중국어 주음(`zh`: `ㄅㄆㄇㄈ`), 중국어 간체 병음(`zh-cn`)을 기본 지원하며 자모·가나·주음 문자로도 직접 키를 제어할 수 있습니다.
- **ANSI/CJK 서브픽셀 정렬**: 단위 폭 보정 공식(`u * keySize + (u - 1) * gap`)으로 모든 행의 좌우 경계를 픽셀 단위로 정렬
- **반응형 자동 스케일링**: `ResizeObserver`로 컨테이너 크기 변화를 실시간 감지하며, 방향키 포함 실제 행/열 수를 기준으로 잘림 없이 자동 맞춤
- **물리 키 코드 구분**: `keyStates`를 `ControlLeft`, `ControlRight`, `ShiftLeft`, `ShiftRight` 등 물리 코드 단위로 분리 관리
- **키 마킹 및 대비색 자동 계산**: `mark('a', '#1a4be0')` 문자열 단축형과 옵션 객체(`backgroundColor`, `color`, `borderColor`, `shadowColor`) 모두 지원, WCAG 상대 휘도 기반 자동 대비색
- **상태 제어**: 순간 클릭(`click`), 누름 고정/해제(`press`/`unpress`), 비동기 시퀀스(`flow`/`stopFlow`)
- **실제 키보드 연동**: `syncPhysicalKeyboard: true` 또는 `enablePhysicalKeyboard()`로 물리 키보드 입력을 가상 키보드에 실시간 동기화
- **테마 및 레이아웃 옵션**: `light` / `dark` / `mono` 내장 테마, `arrowPosition: 'right' | 'bottom'`, `hiddenEscape`, `hiddenFunction`, `hiddenArrow`
- **툴팁 및 이벤트**: `hover` / `click` / `press` 트리거, `relative` / `center` 위치, 전역(`*`) 및 특정 키·물리 코드 리스너(구독 해제 함수 반환)

## 빠른 시작

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>KeyBoard.js 예제</title>
</head>
<body>
  <div id="my-keyboard"></div>

  <script src="keyboard.js"></script>
  <script>
    // 기본값 layout: 'ko' (한국어 표준 한/영 병기)
    const kb = new KeyBoard('#my-keyboard', {
      layout: 'ko', // 'ko' | 'en' | 'ja' | 'zh' | 'zh-cn'
      theme: 'light',
      arrowPosition: 'right',
      syncPhysicalKeyboard: true
    });

    // 영문·한글 자모·특수키 이름 모두 지원
    kb.mark(['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ'], '#1a4be0');
    kb.mark(['한/영', '한자'], '#c93b1d');

    // 실행 중 배열 전환 (일본어 JIS / 중국어 주음 / 간체 병음 / 영어)
    // kb.setLayout('ja');
    // kb.setLayout('zh');

    // 물리 코드 구분 (Left Ctrl만 지정)
    kb.mark('controlleft', '#181817');

    // 전역 이벤트 리스너 (구독 해제 함수 반환)
    const unsubscribe = kb.onpress((key, element, detail) => {
      console.log('PRESS:', key, detail.sub, detail.code, detail.source);
    });
  </script>
</body>
</html>
```

## API 레퍼런스

### `new KeyBoard(selectorOrElement, options)`

CSS 선택자 문자열 또는 `HTMLElement`를 직접 전달할 수 있습니다.

| 옵션 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `layout` | `'ko' \| 'en' \| 'ja' \| 'zh' \| 'zh-cn'` | `'ko'` | 키보드 언어 배열 (기본값: 한국어 표준 한/영 병기) |
| `hiddenEscape` | `boolean` | `false` | ESC 키 숨김 |
| `hiddenFunction` | `boolean` | `false` | F1~F12 펑션키 숨김 |
| `hiddenArrow` | `boolean` | `false` | 방향키 클러스터 숨김 |
| `arrowPosition` | `'right' \| 'bottom'` | `'right'` | 방향키 배치 위치 (우측 TKL 또는 하단 중앙) |
| `theme` | `'light' \| 'dark' \| 'mono'` | `'light'` | 기본 내장 테마 |
| `syncPhysicalKeyboard` | `boolean` | `false` | 실제 키보드 입력 동기화 |
| `captureInputs` | `boolean` | `false` | `input`/`textarea` 포커스 중에도 물리 키보드 동기화 여부 |
| `injectStyles` | `boolean` | `true` | 기본 CSS 자동 주입 |
| `styleId` | `string` | `'keyboard-js-styles'` | 주입할 `<style>` 요소 ID |
| `debug` | `boolean` | `false` | 리사이즈 계산 지표 콘솔 출력 |

### 주요 메서드

- `mark(keys, colorOrOptions)` — 키 배경색·글자색·테두리·그림자 적용 (문자열 단축형 지원)
- `clearMarks(keys?)` — 지정한 키 또는 전체 키 마킹 제거
- `click(keys, { pressDelay, triggerEvent })` — 지정 시간 동안 눌렀다가 해제
- `press(keys, { triggerEvent })` / `unpress(keys, { triggerEvent })` — 프로그래밍 방식 키 고정 및 해제
- `flow(keysOrString, { delay, pressDelay, triggerEvent, onStep })` / `stopFlow()` — 순차 입력 애니메이션 실행 및 중단
- `hide(keys)` / `show(keys)` — 레이아웃 자리를 유지하면서 특정 키 숨김/표시
- `tooltip(keys, { on, position }, html)` / `clearTooltips(keys?)` — 툴팁 바인딩 및 제거
- `onpress(keyOrCb, cb?)` / `onunpress(keyOrCb, cb?)` — 전역 또는 특정 키/코드 리스너 등록 (해제 함수 반환)
- `offpress(keyOrCb, cb?)` / `offunpress(keyOrCb, cb?)` — 특정 리스너 제거
- `setLayout(layout)` — `'ko' | 'en' | 'ja' | 'zh' | 'zh-cn'` 키보드 배열 전환 (`KeyBoard.getSupportedLayouts()`로 목록 조회)
- `updateOptions(partialOptions)` — 이벤트 리스너를 유지한 채 레이아웃/테마 옵션 갱신
- `setTheme(theme)` — `'light' | 'dark' | 'mono'` 테마 전환
- `enablePhysicalKeyboard()` / `disablePhysicalKeyboard()` — 물리 키보드 동기화 제어
- `getKeyElement(key)` / `getKeyElements(keys)` / `getKeyState(key)` — 키 요소 및 상태 조회
- `getLayoutMetrics()` — 현재 컨테이너 크기, 종횡비, `keySize`, `scale` 지표 반환
- `reset(keys?)` — 마킹·숨김·고정·툴팁 상태 복구
- `destroy()` — DOM, `ResizeObserver`, 타이머, 전역 리스너, 열린 툴팁 전체 정리

## 파일 구조

```text
keyboard-js/
├── index.html                   # 한국어 GitHub Pages 시뮬레이터 (SEO/GEO 최적화)
├── en/index.html                # 영어 GitHub Pages 시뮬레이터 (hreflang 연동)
├── keyboard.js                  # 메인 라이브러리 (Zero-dependency)
├── share.png                    # Open Graph / Twitter 미리보기 이미지 (1200×630)
├── favicon.svg                  # 파비콘
├── robots.txt                   # 검색·AI 크롤러 허용 규칙
├── sitemap.xml                  # 한/영 hreflang 사이트맵
├── llms.txt                     # GEO용 라이브러리 요약 문서
├── .nojekyll                    # GitHub Pages 정적 서빙 설정
├── .github/workflows/pages.yml  # GitHub Pages 자동 배포 워크플로우
├── demo/
│   ├── style.css                # 시뮬레이터 반응형/모바일 스타일시트
│   ├── typing-simulator.js      # 두벌식 조합기 + 자동/수동 타이핑 시뮬레이터
│   └── app.js                   # 한/영 다국어 시뮬레이터 컨트롤러
└── README.md
```

## GitHub Pages 배포

저장소 설정(**Settings → Pages**)에서 아래 둘 중 하나를 선택하면 `index.html` 시뮬레이터가 바로 배포됩니다.

1. **GitHub Actions** 선택 (`.github/workflows/pages.yml` 자동 실행)
2. 또는 **Deploy from a branch** → `main` 브랜치 `/ (root)` 선택

## 라이선스

MIT License
