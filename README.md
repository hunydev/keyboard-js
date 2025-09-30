# 🎹 KeyBoard.js

지정된 div 영역에 표준 키보드 배열을 렌더링하는 JavaScript 라이브러리입니다. 키에 색상을 적용하거나, 키 누름 효과, 키 시퀀스 애니메이션 등 다양한 시각적 효과를 제공합니다.

## ✨ 주요 기능

- **🎨 키보드 렌더링**: 표준 QWERTY 키보드 배열을 완전히 구현
- **🌈 키 색상 변경**: 특정 키에 원하는 색상 적용
- **⚡ 키 누름 효과**: 키를 누른 듯한 시각적 피드백
- **🎬 키 시퀀스**: 여러 키를 순서대로 누르는 애니메이션
- **📱 반응형**: 컨테이너 크기에 맞춰 자동 조정
- **🎪 쉬운 사용법**: 간단한 API로 빠른 구현

## 🚀 빠른 시작

### 1. HTML에 포함
```html
<!DOCTYPE html>
<html>
<head>
    <title>KeyBoard.js 예제</title>
</head>
<body>
    <!-- 키보드가 렌더링될 영역 -->
    <div id="my-keyboard"></div>
    
    <!-- 라이브러리 로드 -->
    <script src="keyboard.js"></script>
    <script>
        // 키보드 생성
        const kb = new KeyBoard('#my-keyboard');
    </script>
</body>
</html>
```

### 2. 기본 사용법
```javascript
// 키보드 인스턴스 생성 (디버그 로그 활성화 예시)
const kb = new KeyBoard('#keyboard-container', { debug: true });

// 키에 색상 적용
kb.mark('a', { backgroundColor: '#ff6b6b' });        // 'a' 키를 빨간색으로
kb.mark('enter', { backgroundColor: '#4ecdc4' });    // Enter 키를 청록색으로

// 키 누름 효과 (누르고 떼기)
kb.click('space', { pressDelay: 300 });

// 키를 프로그램matically 눌러 유지
kb.press('shift', { triggerEvent: true });
kb.unpress('shift', { triggerEvent: true });

// 키 시퀀스 실행
kb.flow(['h','e','l','l','o'], {
    delay: 200,      // 키 사이 간격 (ms)
    pressDelay: 150, // 각 키 누름 지속시간 (ms)
    triggerEvent: true
});
```

## ⚠️ 중요: 컨테이너 구성 가이드

**keyboard.js는 컨테이너 크기에 따라 자동으로 키보드 크기를 조정합니다.** 올바른 렌더링을 위해 다음 가이드를 반드시 따라주세요:

### 🔸 최소 높이 요구사항

| 컨테이너 유형 | 너비:높이 비율 | 최소 높이 | 중요도 |
|---|---|---|---|
| **일반 비율** | ~3:1 이하 | `300px` | 권장 |
| **가로가 긴 형태** | 3:1 ~ 5:1 | `480px` | **필수** |
| **배너형 (매우 가로가 긴)** | 5:1 이상 | `500px` | **필수** |

### 🔸 크기 조정 원리

- **가로 기준 조정**: 컨테이너가 정사각형에 가까우면 가로 크기에 맞춰 키보드 크기 결정
- **세로 기준 조정**: 컨테이너가 매우 가로로 길면 세로 크기에 맞춰 키보드 크기 결정
- **키보드는 총 6행**: 높이가 부족하면 아래쪽 방향키가 잘려 보일 수 있음

### 🔸 올바른 CSS 설정 예시

```css
/* ✅ 올바른 설정들 */
.keyboard-container {
    width: 600px;
    min-height: 300px;  /* 일반 비율 - 안전함 */
}

.wide-container {
    width: 900px;
    min-height: 480px;  /* 가로가 긴 형태 - 필수 */
}

.banner-container {
    width: 1200px;
    min-height: 500px;  /* 배너형 - 반드시 필요 */
}

/* ❌ 잘못된 설정들 */
.bad-container {
    width: 800px;
    height: 150px;  /* 너무 낮음 - 키보드 잘림! */
}

.too-short {
    width: 1000px;
    height: 200px;  /* 배너형인데 높이 부족 - 문제 발생! */
}
```

### 🔸 문제 해결

만약 키보드가 잘려 보인다면:
1. 컨테이너의 `min-height`를 500px 이상으로 설정
2. CSS에서 `height` 대신 `min-height` 사용 권장
3. 매우 가로가 긴 레이아웃에서는 높이 확보가 필수

## 📋 API 레퍼런스

### `new KeyBoard(selector, options)`
새로운 키보드 인스턴스를 생성합니다.

**매개변수:**
- `selector` (string): 키보드를 렌더링할 DOM 요소의 CSS 선택자
- `options` (object, 선택사항): 렌더링 옵션
  - `hiddenEscape` (boolean): ESC 키 숨김
  - `hiddenFunction` (boolean): F1~F12 키 숨김
  - `hiddenArrow` (boolean): 방향키 숨김
  - `debug` (boolean): `adjustKeyboardSize()` 디버그 로그 출력
  - `injectStyles` (boolean): 기본 스타일을 자동으로 주입할지 여부 (기본값: `true`)
  - `styleId` (string): 주입되는 `<style>` 요소의 ID (기본값: `keyboard-js-styles`)

**예제:**
```javascript
const kb = new KeyBoard('#my-div');
const kb2 = new KeyBoard('.keyboard-area', { hiddenFunction: true });
```

### `mark(keys, options)`
지정된 키에 색상과 스타일을 적용합니다.

**매개변수:**
- `keys` (string | string[]): 키 이름 또는 배열
- `options` (object, 선택사항): 스타일 옵션
  - `backgroundColor` (string): 배경색 (기본값: `#ff6b6b`)
  - `color` (string): 텍스트 색상 (미지정 시 자동 대비색)
  - `borderColor` (string): 테두리 색상
  - `shadowColor` (string): 그림자 색상

**예제:**
```javascript
kb.mark('a');
kb.mark('space', {
    backgroundColor: '#ff6b6b',
    borderColor: '#ff5252',
    shadowColor: '#f44336'
});
kb.mark(['ctrl', 'c'], { backgroundColor: '#ffd54f' });
```

### `click(keys, options)`
키를 눌렀다가 떼는 효과를 제공합니다.

**매개변수:**
- `keys` (string | string[]): 키 이름 또는 배열
- `options` (object, 선택사항)
  - `pressDelay` (number): 눌림 유지 시간(ms, 기본값: 200)
  - `triggerEvent` (boolean): 커스텀 이벤트 발생 여부 (기본값: `true`)

**예제:**
```javascript
kb.click('enter');
kb.click('space', { pressDelay: 500, triggerEvent: false });
```

### `press(keys, options)`
키를 프로그램적으로 눌러 유지합니다.

**매개변수:**
- `keys` (string | string[]): 키 이름 또는 배열
- `options` (object, 선택사항)
  - `triggerEvent` (boolean): 커스텀 이벤트 발생 여부 (기본값: `false`)

**예제:**
```javascript
kb.press('shift');
kb.press(['ctrl', 'alt'], { triggerEvent: true });
```

### `unpress(keys, options)`
`press()`로 누른 키를 해제합니다.

**매개변수:**
- `keys` (string | string[]): 키 이름 또는 배열
- `options` (object, 선택사항)
  - `triggerEvent` (boolean): 커스텀 이벤트 발생 여부 (기본값: `false`)

**예제:**
```javascript
kb.unpress('shift');
kb.unpress(['ctrl', 'alt'], { triggerEvent: true });
```

### `flow(keys, options)`
키 배열을 순서대로 눌렀다가 떼는 애니메이션을 실행합니다.

**매개변수:**
- `keys` (string[]): 키 이름 배열
- `options` (object, 선택사항)
  - `delay` (number): 키 사이 간격(ms, 기본값: 300)
  - `pressDelay` (number): 각 키가 눌린 시간(ms, 기본값: 200)
  - `triggerEvent` (boolean): 커스텀 이벤트 발생 여부 (기본값: `false`)

**예제:**
```javascript
await kb.flow(['h','e','l','l','o']);
await kb.flow(['q','w','e','r','t','y'], {
    delay: 150,
    pressDelay: 120,
    triggerEvent: true
});
```

### `tooltip(keys, options, html)`
툴팁을 설정합니다.

**매개변수:**
- `keys` (string | string[]): 키 이름 또는 배열
- `options` (object, 선택사항)
  - `position` (string): `'relative'` 또는 `'center'`
  - `on` (string): `'hover'`, `'click'`, `'press'`
- `html` (string): 툴팁에 표시할 HTML 문자열

**예제:**
```javascript
kb.tooltip('a', { on: 'hover' }, 'A 키 설명');
kb.tooltip(['w','a','s','d'], { on: 'click' }, 'WASD 이동키');
```

### `onpress(keyOrCallback, callback)`
키가 눌렸을 때 실행될 콜백을 등록합니다.

**호출 형태:**
- `onpress(callback)` : 모든 키에 대해 콜백 등록
- `onpress('a', callback)` : 특정 키에 콜백 등록
- `onpress(['ctrl','c'], callback)` : 여러 키에 콜백 등록

**예제:**
```javascript
kb.onpress((key) => console.log('PRESS', key));
kb.onpress('enter', () => console.log('엔터 키 눌림'));
```

### `onunpress(keyOrCallback, callback)`
키가 떼어졌을 때 실행될 콜백을 등록합니다.

**호출 형태:** `onpress()`와 동일

**예제:**
```javascript
kb.onunpress((key) => console.log('UNPRESS', key));
kb.onunpress(['ctrl','c'], () => console.log('Ctrl+C 해제'));
```

### `clearAllEventListeners()`
등록된 모든 커스텀 이벤트 리스너를 제거합니다.

```javascript
kb.clearAllEventListeners();
```

### `clearMarks(keys)`
마킹을 제거합니다.

**매개변수:**
- `keys` (string | string[], 선택사항): 지정하지 않으면 전체 제거

**예제:**
```javascript
kb.clearMarks();
kb.clearMarks('a');
kb.clearMarks(['w','a','s','d']);
```

### `hide(keys)` / `show(keys)`
특정 키를 숨기거나 다시 표시합니다.

**매개변수:**
- `keys` (string | string[]): 키 이름 또는 배열

**예제:**
```javascript
kb.hide('f1');
kb.show(['f1', 'f2', 'f3']);
```

### `reset(keys)`
색상, 숨김, 눌림, 툴팁 상태를 초기화합니다.

**예제:**
```javascript
kb.reset();        // 전체 초기화
kb.reset('space'); // 특정 키만 초기화
```

### `destroy()`
키보드를 DOM에서 제거하고 내부 리소스를 정리합니다.

**예제:**
```javascript
kb.destroy();
```

## 🎯 지원되는 키

### 문자 키
- **알파벳**: `a` ~ `z`
- **숫자**: `1` ~ `0`
- **특수문자**: `` ` ``, `-`, `=`, `[`, `]`, `\`, `;`, `'`, `,`, `.`, `/`

### 기능 키
- **펑션키**: `f1` ~ `f12`
- **특수키**: `esc`, `tab`, `caps lock`, `shift`, `ctrl`, `alt`, `space`, `enter`, `backspace`
- **윈도우키**: `win`, `menu`
- **방향키**: `↑`, `↓`, `←`, `→` (또는 `arrowup`, `arrowdown`, `arrowleft`, `arrowright`)

### 키 이름 규칙
- 대소문자 구분하지 않음
- 공백이 있는 키는 소문자로 연결: `caps lock`, `page up`
- 심볼 키는 그대로: `+`, `-`, `=`, `[`, `]`

## 🎨 스타일 커스터마이징

CSS를 사용하여 키보드 스타일을 자유롭게 커스터마이징할 수 있습니다:

```css
/* 키보드 전체 컨테이너 */
.keyboard-js {
    background: #2c3e50;
    border-radius: 12px;
}

/* 개별 키 스타일 */
.keyboard-key {
    background: #34495e;
    color: #ecf0f1;
    border: 2px solid #4a90e2;
    font-weight: bold;
}

/* 키 호버 효과 */
.keyboard-key:hover {
    background: #4a90e2;
    transform: scale(1.05);
}

/* 특수 키 (Shift, Ctrl 등) */
.keyboard-key.special-key {
    background: #e74c3c;
    font-size: 11px;
}

/* 방향키 */
.keyboard-key.arrow-key {
    background: #27ae60;
    font-size: 16px;
}
```

## 🌟 실제 사용 예제

### 게이밍 키보드 하이라이트
```javascript
const kb = new KeyBoard('#gaming-keyboard');

// WASD 키 하이라이트
kb.mark('w', '#00ff00');
kb.mark('a', '#00ff00');
kb.mark('s', '#00ff00');
kb.mark('d', '#00ff00');
kb.mark('space', '#ff0000');
```

### 타이핑 시뮬레이션
```javascript
const kb = new KeyBoard('#typing-demo');

async function simulateTyping(text) {
    const keys = text.toLowerCase().split('');
    await kb.flow(keys, { delay: 150, pressDelay: 100 });
}

simulateTyping("Hello, World!");
```

### 단축키 가이드
```javascript
const kb = new KeyBoard('#shortcut-guide');

// Ctrl+C 조합 표시
kb.mark('ctrl', '#ffd700');
kb.mark('c', '#ffd700');

setTimeout(() => {
    kb.press('ctrl', 200);
    kb.press('c', 200);
}, 1000);
```

## 🔧 고급 기능

### 색상 자동 대비 조정
라이브러리는 배경색에 따라 텍스트 색상을 자동으로 조정합니다:

```javascript
kb.mark('a', '#000000');  // 검은 배경 → 흰색 텍스트
kb.mark('b', '#ffffff');  // 흰 배경 → 검은색 텍스트
```

### 비동기 키 시퀀스
`flow` 메서드는 Promise를 반환하므로 async/await와 함께 사용할 수 있습니다:

```javascript
async function demo() {
    await kb.flow(['h','e','l','l','o']);
    console.log('첫 번째 시퀀스 완료!');
    
    await kb.flow(['w','o','r','l','d']);
    console.log('모든 시퀀스 완료!');
}

demo();
```

## 🌐 브라우저 지원

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- 모바일 브라우저 (iOS Safari, Chrome Mobile)

## 📦 파일 구조

```
keyboard-js/
├── keyboard.js     # 메인 라이브러리 파일
├── index.html      # 데모 페이지
└── README.md       # 문서
```

## 🤝 기여하기

버그 리포트나 기능 제안은 언제든 환영합니다!

## 📄 라이선스

MIT License - 자유롭게 사용하세요!

## 💡 사용 팁

1. **성능 최적화**: 많은 키를 동시에 조작할 때는 `requestAnimationFrame`을 사용하세요
2. **접근성**: 스크린 리더 사용자를 위해 적절한 ARIA 레이블을 추가하세요
3. **반응형**: 작은 화면에서는 키보드 크기를 조정하는 CSS 미디어 쿼리를 사용하세요

---

**KeyBoard.js**로 더욱 인터랙티브한 웹 경험을 만들어보세요! 🚀
