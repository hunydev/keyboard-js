/**
 * KeyBoard.js
 * Zero-dependency virtual keyboard renderer and interactive controller.
 * Supports Korean (KS X 5002 default), English (US ANSI), Japanese (JIS),
 * Chinese Zhuyin (Bopomofo), and Chinese Pinyin layouts.
 * https://github.com/hunydev/keyboard-js
 */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.KeyBoard = factory();
    }
}(typeof globalThis !== 'undefined' ? globalThis : window, function () {
    'use strict';

    const SUPPORTED_LAYOUTS = [
        { id: 'ko', name: '한국어 표준 (한/영)', short: 'KR', description: 'KS X 5002 두벌식 + 영문 병기 · 한자/한영 키' },
        { id: 'en', name: '영어 표준 (US ANSI)', short: 'EN', description: '표준 US ANSI 87키 QWERTY 배열' },
        { id: 'ja', name: '일본어 표준 (JIS)', short: 'JP', description: 'JIS 가나 + 영문 병기 · 半/全 · 無変換 · 変換 · かな' },
        { id: 'zh', name: '중국어 주음 (注音)', short: 'ZH', description: '대천식 주음부호(ㄅㄆㄇㄈ) + 영문 병기 배열' },
        { id: 'zh-cn', name: '중국어 병음 (简体)', short: 'CN', description: '중국 간체 병음 표준 · 中/英 · 回车 · 退格' }
    ];

    const KEY_ALIASES = {
        esc: ['escape'],
        escape: ['escape'],
        backspace: ['backspace'],
        bksp: ['backspace'],
        '退格': ['backspace'],
        tab: ['tab'],
        caps: ['capslock'],
        capslock: ['capslock'],
        'caps lock': ['capslock'],
        enter: ['enter'],
        return: ['enter'],
        '回车': ['enter'],
        shift: ['shiftleft', 'shiftright'],
        lshift: ['shiftleft'],
        rshift: ['shiftright'],
        ctrl: ['controlleft', 'controlright'],
        control: ['controlleft', 'controlright'],
        lctrl: ['controlleft'],
        rctrl: ['controlright'],
        win: ['metaleft', 'metaright'],
        meta: ['metaleft', 'metaright'],
        cmd: ['metaleft', 'metaright'],
        command: ['metaleft', 'metaright'],
        super: ['metaleft', 'metaright'],
        alt: ['altleft', 'altright'],
        option: ['altleft', 'altright'],
        lalt: ['altleft'],
        ralt: ['altright'],
        space: ['space'],
        spacebar: ['space'],
        ' ': ['space'],
        '空格': ['space'],
        menu: ['contextmenu'],
        contextmenu: ['contextmenu'],
        '↑': ['arrowup'],
        up: ['arrowup'],
        arrowup: ['arrowup'],
        '↓': ['arrowdown'],
        down: ['arrowdown'],
        arrowdown: ['arrowdown'],
        '←': ['arrowleft'],
        left: ['arrowleft'],
        arrowleft: ['arrowleft'],
        '→': ['arrowright'],
        right: ['arrowright'],
        arrowright: ['arrowright'],
        // Korean special keys
        '한/영': ['lang1'],
        '한영': ['lang1'],
        hangul: ['lang1'],
        hangulmode: ['lang1'],
        lang1: ['lang1'],
        '한자': ['lang2'],
        hanja: ['lang2'],
        hanjamode: ['lang2'],
        lang2: ['lang2'],
        '₩': ['backslash'],
        // Japanese special keys
        '半/全': ['backquote'],
        '半角/全角': ['backquote'],
        zenkaku: ['backquote'],
        hankaku: ['backquote'],
        '無変換': ['nonconvert'],
        nonconvert: ['nonconvert'],
        '変換': ['convert'],
        convert: ['convert'],
        'かな': ['kanamode'],
        kanamode: ['kanamode'],
        // Chinese special keys
        '中/英': ['capslock'],
        '、': ['backslash']
    };

    const BASE_LAYOUT = [
        // Row 0: Function keys (sum = 15u)
        [
            { key: 'ESC', code: 'Escape', width: 1 },
            { key: '', code: '', width: 1, isSpace: true },
            { key: 'F1', code: 'F1', width: 1 },
            { key: 'F2', code: 'F2', width: 1 },
            { key: 'F3', code: 'F3', width: 1 },
            { key: 'F4', code: 'F4', width: 1 },
            { key: '', code: '', width: 0.5, isSpace: true },
            { key: 'F5', code: 'F5', width: 1 },
            { key: 'F6', code: 'F6', width: 1 },
            { key: 'F7', code: 'F7', width: 1 },
            { key: 'F8', code: 'F8', width: 1 },
            { key: '', code: '', width: 0.5, isSpace: true },
            { key: 'F9', code: 'F9', width: 1 },
            { key: 'F10', code: 'F10', width: 1 },
            { key: 'F11', code: 'F11', width: 1 },
            { key: 'F12', code: 'F12', width: 1 }
        ],
        // Row 1: Number row (sum = 15u)
        [
            { key: '`', code: 'Backquote', width: 1 },
            { key: '1', code: 'Digit1', width: 1 },
            { key: '2', code: 'Digit2', width: 1 },
            { key: '3', code: 'Digit3', width: 1 },
            { key: '4', code: 'Digit4', width: 1 },
            { key: '5', code: 'Digit5', width: 1 },
            { key: '6', code: 'Digit6', width: 1 },
            { key: '7', code: 'Digit7', width: 1 },
            { key: '8', code: 'Digit8', width: 1 },
            { key: '9', code: 'Digit9', width: 1 },
            { key: '0', code: 'Digit0', width: 1 },
            { key: '-', code: 'Minus', width: 1 },
            { key: '=', code: 'Equal', width: 1 },
            { key: 'Backspace', code: 'Backspace', width: 2 }
        ],
        // Row 2: QWERTY (sum = 15u)
        [
            { key: 'Tab', code: 'Tab', width: 1.5 },
            { key: 'Q', code: 'KeyQ', width: 1 },
            { key: 'W', code: 'KeyW', width: 1 },
            { key: 'E', code: 'KeyE', width: 1 },
            { key: 'R', code: 'KeyR', width: 1 },
            { key: 'T', code: 'KeyT', width: 1 },
            { key: 'Y', code: 'KeyY', width: 1 },
            { key: 'U', code: 'KeyU', width: 1 },
            { key: 'I', code: 'KeyI', width: 1 },
            { key: 'O', code: 'KeyO', width: 1 },
            { key: 'P', code: 'KeyP', width: 1 },
            { key: '[', code: 'BracketLeft', width: 1 },
            { key: ']', code: 'BracketRight', width: 1 },
            { key: '\\', code: 'Backslash', width: 1.5 }
        ],
        // Row 3: Home row (sum = 15u)
        [
            { key: 'Caps Lock', code: 'CapsLock', width: 1.75 },
            { key: 'A', code: 'KeyA', width: 1 },
            { key: 'S', code: 'KeyS', width: 1 },
            { key: 'D', code: 'KeyD', width: 1 },
            { key: 'F', code: 'KeyF', width: 1 },
            { key: 'G', code: 'KeyG', width: 1 },
            { key: 'H', code: 'KeyH', width: 1 },
            { key: 'J', code: 'KeyJ', width: 1 },
            { key: 'K', code: 'KeyK', width: 1 },
            { key: 'L', code: 'KeyL', width: 1 },
            { key: ';', code: 'Semicolon', width: 1 },
            { key: "'", code: 'Quote', width: 1 },
            { key: 'Enter', code: 'Enter', width: 2.25 }
        ],
        // Row 4: Shift row (sum = 15u)
        [
            { key: 'Shift', code: 'ShiftLeft', width: 2.25 },
            { key: 'Z', code: 'KeyZ', width: 1 },
            { key: 'X', code: 'KeyX', width: 1 },
            { key: 'C', code: 'KeyC', width: 1 },
            { key: 'V', code: 'KeyV', width: 1 },
            { key: 'B', code: 'KeyB', width: 1 },
            { key: 'N', code: 'KeyN', width: 1 },
            { key: 'M', code: 'KeyM', width: 1 },
            { key: ',', code: 'Comma', width: 1 },
            { key: '.', code: 'Period', width: 1 },
            { key: '/', code: 'Slash', width: 1 },
            { key: 'Shift', code: 'ShiftRight', width: 2.75 }
        ],
        // Row 5: Bottom modifier row (US ANSI default, sum = 15u)
        [
            { key: 'Ctrl', code: 'ControlLeft', width: 1.25 },
            { key: 'Win', code: 'MetaLeft', width: 1.25 },
            { key: 'Alt', code: 'AltLeft', width: 1.25 },
            { key: 'Space', code: 'Space', width: 6.25 },
            { key: 'Alt', code: 'AltRight', width: 1.25 },
            { key: 'Win', code: 'MetaRight', width: 1.25 },
            { key: 'Menu', code: 'ContextMenu', width: 1.25 },
            { key: 'Ctrl', code: 'ControlRight', width: 1.25 }
        ],
        // Row 6: Inverted-T arrow cluster
        [
            { key: '↑', code: 'ArrowUp', width: 1, isArrow: true },
            { key: '←', code: 'ArrowLeft', width: 1, isArrow: true },
            { key: '↓', code: 'ArrowDown', width: 1, isArrow: true },
            { key: '→', code: 'ArrowRight', width: 1, isArrow: true }
        ]
    ];

    // Per-layout sub-legends (keyed by DOM code) and optional overrides
    const LAYOUT_PROFILES = {
        en: {
            sub: {},
            labelOverrides: {},
            bottomRow: null
        },
        // Korean KS X 5002 (2-beolsik) dual-legend + Hanja/Hangul keys
        ko: {
            sub: {
                KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ',
                KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyO: 'ㅐ', KeyP: 'ㅔ',
                Backslash: '₩',
                KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ',
                KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ',
                KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ',
                KeyN: 'ㅜ', KeyM: 'ㅡ'
            },
            labelOverrides: {},
            // Sum = 1.25 + 1.25 + 1.25 + 1.0 + 4.25 + 1.0 + 1.25 + 1.25 + 1.25 + 1.25 = 15.0u
            bottomRow: [
                { key: 'Ctrl', code: 'ControlLeft', width: 1.25 },
                { key: 'Win', code: 'MetaLeft', width: 1.25 },
                { key: 'Alt', code: 'AltLeft', width: 1.25 },
                { key: '한자', code: 'Lang2', width: 1, isSpecial: true },
                { key: 'Space', code: 'Space', width: 4.25 },
                { key: '한/영', code: 'Lang1', width: 1, isSpecial: true },
                { key: 'Alt', code: 'AltRight', width: 1.25 },
                { key: 'Win', code: 'MetaRight', width: 1.25 },
                { key: 'Menu', code: 'ContextMenu', width: 1.25 },
                { key: 'Ctrl', code: 'ControlRight', width: 1.25 }
            ]
        },
        // Japanese JIS Kana + Romaji dual-legend + NonConvert / Convert / KanaMode
        ja: {
            sub: {
                Digit1: 'ぬ', Digit2: 'ふ', Digit3: 'あ', Digit4: 'う', Digit5: 'え',
                Digit6: 'お', Digit7: 'や', Digit8: 'ゆ', Digit9: 'よ', Digit0: 'わ',
                Minus: 'ほ', Equal: 'へ',
                KeyQ: 'た', KeyW: 'て', KeyE: 'い', KeyR: 'す', KeyT: 'か',
                KeyY: 'ん', KeyU: 'な', KeyI: 'に', KeyO: 'ら', KeyP: 'せ',
                BracketLeft: '゛', BracketRight: '゜', Backslash: 'む',
                KeyA: 'ち', KeyS: 'と', KeyD: 'し', KeyF: 'は', KeyG: 'き',
                KeyH: 'く', KeyJ: 'ま', KeyK: 'の', KeyL: 'り', Semicolon: 'れ', Quote: 'け',
                KeyZ: 'つ', KeyX: 'さ', KeyC: 'そ', KeyV: 'ひ', KeyB: 'こ',
                KeyN: 'み', KeyM: 'も', Comma: 'ね', Period: 'る', Slash: 'め'
            },
            labelOverrides: {
                Backquote: { key: '半/全', isSpecial: true }
            },
            // Sum = 1.25*4 + 3.0 + 1.25*2 + 1.0*2 + 1.25*2 = 5 + 3 + 2.5 + 2 + 2.5 = 15.0u
            bottomRow: [
                { key: 'Ctrl', code: 'ControlLeft', width: 1.25 },
                { key: 'Win', code: 'MetaLeft', width: 1.25 },
                { key: 'Alt', code: 'AltLeft', width: 1.25 },
                { key: '無変換', code: 'NonConvert', width: 1.25, isSpecial: true },
                { key: 'Space', code: 'Space', width: 3 },
                { key: '変換', code: 'Convert', width: 1.25, isSpecial: true },
                { key: 'かな', code: 'KanaMode', width: 1.25, isSpecial: true },
                { key: 'Alt', code: 'AltRight', width: 1 },
                { key: 'Win', code: 'MetaRight', width: 1 },
                { key: 'Menu', code: 'ContextMenu', width: 1.25 },
                { key: 'Ctrl', code: 'ControlRight', width: 1.25 }
            ]
        },
        // Chinese Standard Zhuyin (Daqian Bopomofo) + English dual-legend
        zh: {
            sub: {
                Digit1: 'ㄅ', Digit2: 'ㄉ', Digit3: 'ˇ', Digit4: 'ˋ', Digit5: 'ㄓ',
                Digit6: 'ˊ', Digit7: '˙', Digit8: 'ㄚ', Digit9: 'ㄞ', Digit0: 'ㄢ',
                Minus: 'ㄦ',
                KeyQ: 'ㄆ', KeyW: 'ㄊ', KeyE: 'ㄍ', KeyR: 'ㄐ', KeyT: 'ㄔ',
                KeyY: 'ㄗ', KeyU: 'ㄧ', KeyI: 'ㄛ', KeyO: 'ㄟ', KeyP: 'ㄣ',
                KeyA: 'ㄇ', KeyS: 'ㄋ', KeyD: 'ㄎ', KeyF: 'ㄑ', KeyG: 'ㄕ',
                KeyH: 'ㄘ', KeyJ: 'ㄨ', KeyK: 'ㄜ', KeyL: 'ㄠ', Semicolon: 'ㄤ',
                KeyZ: 'ㄈ', KeyX: 'ㄌ', KeyC: 'ㄏ', KeyV: 'ㄒ', KeyB: 'ㄖ',
                KeyN: 'ㄙ', KeyM: 'ㄩ', Comma: 'ㄝ', Period: 'ㄡ', Slash: 'ㄥ'
            },
            labelOverrides: {},
            bottomRow: null
        },
        // Mainland China Simplified Pinyin standard (US-ANSI + CN punctuation & labels)
        'zh-cn': {
            sub: {
                Backquote: '·',
                Digit4: '¥',
                Digit6: '……',
                Minus: '——',
                BracketLeft: '【',
                BracketRight: '】',
                Backslash: '、',
                Semicolon: '；',
                Quote: '‘',
                Comma: '，',
                Period: '。',
                Slash: '？',
                CapsLock: '中/英'
            },
            labelOverrides: {
                Backspace: { key: '退格', sub: 'Bksp', isSpecial: true },
                Enter: { key: '回车', sub: 'Enter', isSpecial: true },
                Space: { key: '空格 Space', isSpecial: true }
            },
            bottomRow: null
        }
    };

    class KeyBoard {
        static getSupportedLayouts() {
            return SUPPORTED_LAYOUTS.map(item => ({ ...item }));
        }

        constructor(selectorOrElement, options = {}) {
            if (typeof selectorOrElement === 'string') {
                this.container = document.querySelector(selectorOrElement);
            } else if (selectorOrElement && selectorOrElement.nodeType === 1) {
                this.container = selectorOrElement;
            } else {
                this.container = null;
            }

            if (!this.container) {
                throw new Error(`선택자 "${selectorOrElement}"에 해당하는 요소를 찾을 수 없습니다.`);
            }

            this.options = this._normalizeOptions(options);

            this.keyboardElement = null;
            this.keyElements = new Map();
            this._codeToElement = new Map();
            this._labelToCodes = new Map();
            this.keyStates = new Map();
            this.eventListeners = new Map();

            this._clickTimers = new Map();
            this._flowRunId = 0;
            this._resizeObserver = null;
            this._resizeRaf = null;
            this._resizeHandler = null;
            this._scrollHandler = null;
            this._physicalKeydownHandler = null;
            this._physicalKeyupHandler = null;
            this._physicalBlurHandler = null;
            this._layoutMetrics = null;
            this._destroyed = false;

            this.init();
        }

        _normalizeOptions(options = {}) {
            const {
                layout = 'ko',
                hiddenEscape = false,
                hiddenFunction = options.hiddenFuntion ?? false,
                hiddenArrow = false,
                arrowPosition = 'right',
                theme = 'light',
                syncPhysicalKeyboard = false,
                captureInputs = false,
                debug = false,
                styleId = 'keyboard-js-styles',
                injectStyles = true
            } = options;

            const normalizedLayout = String(layout || 'ko').toLowerCase();
            const validLayout = Object.prototype.hasOwnProperty.call(LAYOUT_PROFILES, normalizedLayout)
                ? normalizedLayout
                : 'ko';

            return {
                layout: validLayout,
                hiddenEscape: Boolean(hiddenEscape),
                hiddenFunction: Boolean(hiddenFunction),
                hiddenArrow: Boolean(hiddenArrow),
                arrowPosition: arrowPosition === 'bottom' ? 'bottom' : 'right',
                theme: ['light', 'dark', 'mono'].includes(theme) ? theme : 'light',
                syncPhysicalKeyboard: Boolean(syncPhysicalKeyboard),
                captureInputs: Boolean(captureInputs),
                debug: Boolean(debug),
                styleId,
                injectStyles: Boolean(injectStyles)
            };
        }

        getKeyboardLayout(layoutName = this.options.layout) {
            const key = Object.prototype.hasOwnProperty.call(LAYOUT_PROFILES, layoutName)
                ? layoutName
                : 'ko';
            const profile = LAYOUT_PROFILES[key];

            return BASE_LAYOUT.map((row, rowIndex) => {
                const sourceRow = rowIndex === 5 && profile.bottomRow ? profile.bottomRow : row;
                return sourceRow.map(item => {
                    if (item.isSpace) return { ...item };
                    const override = profile.labelOverrides[item.code] || {};
                    const sub = override.sub !== undefined ? override.sub : (profile.sub[item.code] || '');
                    return {
                        ...item,
                        ...override,
                        sub
                    };
                });
            });
        }

        init() {
            this.setupStyles();
            this.setupContainerStyles();
            this.createKeyboard();
            this._setupObservers();

            if (this.options.syncPhysicalKeyboard) {
                this.enablePhysicalKeyboard();
            }
        }

        setupContainerStyles() {
            const computed = window.getComputedStyle(this.container);
            const containerStyle = this.container.style;

            if (computed.display === 'inline' || computed.display === 'inline-block') {
                containerStyle.display = 'flex';
            } else if (!containerStyle.display && computed.display === 'block') {
                containerStyle.display = 'flex';
            }

            const finalDisplay = containerStyle.display || computed.display;
            if (finalDisplay === 'flex' || finalDisplay === 'inline-flex') {
                if (!containerStyle.justifyContent) containerStyle.justifyContent = 'center';
                if (!containerStyle.alignItems) containerStyle.alignItems = 'center';
            }
        }

        createKeyboard() {
            this._clearDomResources();

            this.keyboardElement = document.createElement('div');
            this.keyboardElement.className = `keyboard-js keyboard-arrows-${this.options.arrowPosition}`;
            this.keyboardElement.dataset.kbTheme = this.options.theme;
            this.keyboardElement.dataset.kbLayout = this.options.layout;
            this.keyboardElement.setAttribute('role', 'group');
            this.keyboardElement.setAttribute('aria-label', `Virtual Keyboard (${this.options.layout.toUpperCase()})`);

            const layout = this.getKeyboardLayout(this.options.layout);
            const mainSection = document.createElement('div');
            mainSection.className = 'keyboard-main';

            const hideTopRow = this.options.hiddenEscape && this.options.hiddenFunction;
            const startRow = hideTopRow ? 1 : 0;

            for (let i = startRow; i < 6; i++) {
                let rowKeys = layout[i];

                if (i === 0) {
                    if (this.options.hiddenEscape && !this.options.hiddenFunction) {
                        rowKeys = rowKeys.map(item =>
                            item.code === 'Escape' ? { key: '', code: '', width: item.width, isSpace: true } : item
                        );
                    } else if (!this.options.hiddenEscape && this.options.hiddenFunction) {
                        rowKeys = rowKeys.map(item =>
                            item.code === 'Escape' ? item : { key: '', code: '', width: item.width, isSpace: true }
                        );
                    }
                }

                const row = this.createRow(rowKeys, i);
                mainSection.appendChild(row);
            }

            this.keyboardElement.appendChild(mainSection);

            if (!this.options.hiddenArrow) {
                const arrowSection = document.createElement('div');
                arrowSection.className = 'keyboard-arrows';

                const arrowKeys = layout[6];
                const arrowContainer = document.createElement('div');
                arrowContainer.className = 'arrow-container';

                const arrowRow1 = document.createElement('div');
                arrowRow1.className = 'arrow-row arrow-row-top';
                arrowRow1.appendChild(this.createKey(arrowKeys[0]));

                const arrowRow2 = document.createElement('div');
                arrowRow2.className = 'arrow-row arrow-row-bottom';
                arrowRow2.appendChild(this.createKey(arrowKeys[1]));
                arrowRow2.appendChild(this.createKey(arrowKeys[2]));
                arrowRow2.appendChild(this.createKey(arrowKeys[3]));

                arrowContainer.appendChild(arrowRow1);
                arrowContainer.appendChild(arrowRow2);
                arrowSection.appendChild(arrowContainer);

                this.keyboardElement.appendChild(arrowSection);
            }

            this.container.appendChild(this.keyboardElement);
            this.adjustKeyboardSize();
        }

        createRow(keys, rowIndex) {
            const row = document.createElement('div');
            row.className = `keyboard-row row-${rowIndex}`;

            keys.forEach(keyData => {
                if (keyData.isSpace) {
                    const spacer = document.createElement('div');
                    spacer.className = 'key-spacer';
                    spacer.dataset.width = String(keyData.width);
                    row.appendChild(spacer);
                } else {
                    row.appendChild(this.createKey(keyData));
                }
            });

            return row;
        }

        createKey(keyData) {
            const key = document.createElement('div');
            const codeLower = keyData.code.toLowerCase();
            const labelLower = keyData.key.toLowerCase();
            const subText = keyData.sub || '';
            const subLower = subText.toLowerCase();

            key.className = 'keyboard-key';
            key.dataset.code = keyData.code;
            key.dataset.key = labelLower;
            if (subText) {
                key.dataset.sub = subText;
            }
            key.dataset.width = String(keyData.width);
            key.setAttribute('role', 'button');
            key.setAttribute(
                'aria-label',
                subText ? `${keyData.key} / ${subText} (${keyData.code})` : `${keyData.key} (${keyData.code})`
            );
            key.setAttribute('aria-pressed', 'false');

            const isSpecial = Boolean(keyData.isSpecial || keyData.key.length > 1);
            if (isSpecial) {
                key.classList.add('special-key');
            }
            if (keyData.isArrow) {
                key.classList.add('arrow-key');
            }

            if (subText) {
                key.classList.add('has-sub');
                const primarySpan = document.createElement('span');
                primarySpan.className = 'key-primary';
                primarySpan.textContent = keyData.key;

                const subSpan = document.createElement('span');
                subSpan.className = 'key-sub';
                subSpan.textContent = subText;

                key.appendChild(primarySpan);
                key.appendChild(subSpan);
            } else {
                key.textContent = keyData.key;
            }

            this._bindPointerEvents(key, codeLower);

            // Canonical 1:1 mapping
            this._codeToElement.set(codeLower, key);

            // Register primary label -> codes
            this._registerLabelMapping(labelLower, codeLower);

            // Register localized sub-legend -> codes (e.g. 'ㅂ', 'た', 'ㄆ', '₩')
            if (subLower) {
                this._registerLabelMapping(subLower, codeLower);
            }

            // Backward-compatible keyElements map
            if (!this.keyElements.has(labelLower)) {
                this.keyElements.set(labelLower, key);
            }
            if (subLower && !this.keyElements.has(subLower)) {
                this.keyElements.set(subLower, key);
            }
            this.keyElements.set(codeLower, key);

            this.keyStates.set(codeLower, {
                code: keyData.code,
                key: labelLower,
                label: keyData.key,
                sub: subText,
                visible: true,
                originalBackgroundColor: '',
                originalColor: '',
                originalBorder: '',
                originalBoxShadow: '',
                isMarked: false,
                isPressed: false,
                programmaticPress: false,
                tooltip: {
                    content: null,
                    position: 'relative',
                    trigger: 'hover',
                    element: null,
                    isActive: false,
                    abortController: null,
                    outsideHandler: null
                }
            });

            return key;
        }

        _registerLabelMapping(labelLower, codeLower) {
            if (!labelLower) return;
            if (!this._labelToCodes.has(labelLower)) {
                this._labelToCodes.set(labelLower, []);
            }
            const list = this._labelToCodes.get(labelLower);
            if (!list.includes(codeLower)) {
                list.push(codeLower);
            }
        }

        _bindPointerEvents(keyEl, codeLower) {
            const releasePointer = () => {
                const keyState = this.keyStates.get(codeLower);
                if (!keyState || keyState.programmaticPress || !keyState.isPressed) return;
                this._setPressedVisual(keyEl, keyState, false);
                this.triggerCustomEvent('unpress', keyState.key, keyEl, 'pointer');
            };

            keyEl.addEventListener('pointerdown', (e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                const keyState = this.keyStates.get(codeLower);
                if (!keyState || !keyState.visible || keyState.programmaticPress || keyState.isPressed) return;

                this._setPressedVisual(keyEl, keyState, true);
                this.triggerCustomEvent('press', keyState.key, keyEl, 'pointer');
            });

            keyEl.addEventListener('pointerup', releasePointer);
            keyEl.addEventListener('pointerleave', releasePointer);
            keyEl.addEventListener('pointercancel', releasePointer);
        }

        _setPressedVisual(keyEl, keyState, pressed, locked = false) {
            keyState.isPressed = pressed;
            keyState.programmaticPress = pressed ? locked : false;
            keyEl.classList.toggle('pressed', pressed);
            keyEl.classList.toggle('is-locked', pressed && locked);
            keyEl.setAttribute('aria-pressed', pressed ? 'true' : 'false');
        }

        _setupObservers() {
            this._resizeHandler = () => this._scheduleResize();
            window.addEventListener('resize', this._resizeHandler);

            this._scrollHandler = () => this._repositionActiveTooltips();
            window.addEventListener('scroll', this._scrollHandler, { passive: true });

            if (typeof ResizeObserver !== 'undefined') {
                this._resizeObserver = new ResizeObserver(() => this._scheduleResize());
                this._resizeObserver.observe(this.container);
            }
        }

        _scheduleResize() {
            if (this._destroyed) return;
            if (this._resizeRaf) cancelAnimationFrame(this._resizeRaf);
            this._resizeRaf = requestAnimationFrame(() => {
                this._resizeRaf = null;
                this.adjustKeyboardSize();
            });
        }

        _resolveCodes(keys) {
            const inputArray = Array.isArray(keys) ? keys : [keys];
            const result = [];
            const seen = new Set();

            inputArray.forEach(raw => {
                if (raw === null || raw === undefined) return;
                const normalized = String(raw).toLowerCase();
                const trimmed = normalized === ' ' ? ' ' : normalized.trim();
                if (!trimmed) return;

                let matchedCodes = null;
                if (this._codeToElement.has(trimmed)) {
                    matchedCodes = [trimmed];
                } else if (this._labelToCodes.has(trimmed)) {
                    matchedCodes = this._labelToCodes.get(trimmed);
                } else if (KEY_ALIASES[trimmed]) {
                    matchedCodes = KEY_ALIASES[trimmed].filter(code => this._codeToElement.has(code));
                }

                if (matchedCodes) {
                    matchedCodes.forEach(code => {
                        if (!seen.has(code)) {
                            seen.add(code);
                            result.push(code);
                        }
                    });
                }
            });

            return result;
        }

        setupStyles() {
            if (!this.options.injectStyles) return;
            const styleId = this.options.styleId || 'keyboard-js-styles';
            let style = document.getElementById(styleId);
            if (!style) {
                style = document.createElement('style');
                style.id = styleId;
                document.head.appendChild(style);
            }
            style.textContent = this.getCSS();
        }

        adjustKeyboardSize() {
            if (!this.keyboardElement || this._destroyed) return;

            const containerRect = this.container.getBoundingClientRect();
            const containerWidth = containerRect.width || this.container.clientWidth;
            if (containerWidth <= 0) return;

            const computed = window.getComputedStyle(this.container);
            const padX = (parseFloat(computed.paddingLeft) || 0) + (parseFloat(computed.paddingRight) || 0);
            const padY = (parseFloat(computed.paddingTop) || 0) + (parseFloat(computed.paddingBottom) || 0);
            const innerWidth = Math.max(40, containerWidth - padX);

            const hasConstrainedHeight =
                computed.height !== 'auto' &&
                (this.container.style.height !== '' ||
                    computed.maxHeight !== 'none' ||
                    computed.overflowY === 'hidden' ||
                    computed.overflow === 'hidden' ||
                    this.container.classList.contains('keyboard-panel') ||
                    this.container.classList.contains('modal-keyboard-container'));

            const containerHeight = containerRect.height || this.container.clientHeight;
            const innerHeight = hasConstrainedHeight && containerHeight > 0
                ? Math.max(40, containerHeight - padY)
                : Infinity;

            const hideTopRow = this.options.hiddenEscape && this.options.hiddenFunction;
            const mainRows = hideTopRow ? 5 : 6;
            const showArrows = !this.options.hiddenArrow;
            const arrowRight = showArrows && this.options.arrowPosition === 'right';
            const arrowBottom = showArrows && this.options.arrowPosition === 'bottom';

            const totalWidthUnits = arrowRight ? 18.5 : 15;
            const totalWidthGaps = arrowRight ? 16 : 14;

            const totalRows = arrowBottom ? mainRows + 2 : mainRows;
            const totalVerticalGaps = arrowBottom ? totalRows : totalRows - 1;

            const minDim = Number.isFinite(innerHeight) ? Math.min(innerWidth, innerHeight) : innerWidth;
            const shellPad = Math.round(Math.max(6, Math.min(18, minDim * 0.03)));
            const keyGap = Math.max(2, Math.min(6, Math.round(innerWidth * 0.006)));

            const usableW = Math.max(40, innerWidth - shellPad * 2);
            const usableH = Number.isFinite(innerHeight)
                ? Math.max(40, innerHeight - shellPad * 2)
                : Infinity;

            const keySizeByW = (usableW - totalWidthGaps * keyGap) / totalWidthUnits;
            const keySizeByH = Number.isFinite(usableH)
                ? (usableH - totalVerticalGaps * keyGap) / totalRows
                : Infinity;

            const rawKeySize = Math.min(keySizeByW, keySizeByH);
            const minReadableKeySize = 18;
            const maxKeySize = 58;

            const keySize = Math.max(minReadableKeySize, Math.min(maxKeySize, rawKeySize));
            const clusterGap = Math.max(4, Math.round(keySize * 0.5));

            const mainWidthPx = 15 * keySize + 14 * keyGap;
            const arrowWidthPx = 3 * keySize + 2 * keyGap;
            const naturalWidth = (arrowRight ? mainWidthPx + clusterGap + arrowWidthPx : mainWidthPx) + shellPad * 2;
            const naturalHeight = (totalRows * keySize + totalVerticalGaps * keyGap) + shellPad * 2;

            let scale = 1;
            if (naturalWidth > innerWidth) {
                scale = Math.min(scale, innerWidth / naturalWidth);
            }
            if (Number.isFinite(innerHeight) && naturalHeight > innerHeight) {
                scale = Math.min(scale, innerHeight / naturalHeight);
            }

            const kbStyle = this.keyboardElement.style;
            kbStyle.setProperty('--key-size', `${keySize.toFixed(2)}px`);
            kbStyle.setProperty('--key-gap', `${keyGap}px`);
            kbStyle.setProperty('--kb-pad', `${shellPad}px`);
            kbStyle.setProperty('--cluster-gap', `${clusterGap}px`);
            kbStyle.width = `${naturalWidth.toFixed(2)}px`;
            kbStyle.height = `${naturalHeight.toFixed(2)}px`;

            if (scale < 0.999) {
                kbStyle.transform = `scale(${scale.toFixed(4)})`;
                kbStyle.transformOrigin = 'center center';
            } else {
                kbStyle.transform = 'none';
            }

            this._codeToElement.forEach(keyEl => {
                const u = parseFloat(keyEl.dataset.width) || 1;
                const pxW = u * keySize + (u - 1) * keyGap;
                keyEl.style.width = `${pxW.toFixed(2)}px`;
                keyEl.style.height = `${keySize.toFixed(2)}px`;
            });

            const spacers = this.keyboardElement.querySelectorAll('.key-spacer');
            spacers.forEach(spacer => {
                const u = parseFloat(spacer.dataset.width) || 1;
                const pxW = Math.max(0, u * keySize + (u - 1) * keyGap);
                spacer.style.width = `${pxW.toFixed(2)}px`;
                spacer.style.height = `${keySize.toFixed(2)}px`;
            });

            this._layoutMetrics = {
                layout: this.options.layout,
                containerWidth: Math.round(containerWidth),
                containerHeight: Math.round(containerHeight),
                ratio: containerHeight > 0 ? Number((containerWidth / containerHeight).toFixed(2)) : 0,
                keySize: Number(keySize.toFixed(1)),
                keyGap,
                scale: Number(scale.toFixed(3)),
                rows: totalRows,
                arrowPosition: this.options.arrowPosition,
                naturalWidth: Math.round(naturalWidth),
                naturalHeight: Math.round(naturalHeight)
            };

            if (this.options.debug) {
                console.log('KeyBoard Size Debug:', this._layoutMetrics);
            }
        }

        getLayoutMetrics() {
            return this._layoutMetrics ? { ...this._layoutMetrics } : null;
        }

        setLayout(layout) {
            this.updateOptions({ layout });
        }

        updateOptions(partialOptions = {}) {
            const prevPhysical = this.options.syncPhysicalKeyboard;
            this.options = this._normalizeOptions({ ...this.options, ...partialOptions });

            if (this.keyboardElement) {
                this.keyboardElement.dataset.kbTheme = this.options.theme;
                this.keyboardElement.dataset.kbLayout = this.options.layout;
            }

            const structuralChanged =
                'layout' in partialOptions ||
                'hiddenEscape' in partialOptions ||
                'hiddenFunction' in partialOptions ||
                'hiddenFuntion' in partialOptions ||
                'hiddenArrow' in partialOptions ||
                'arrowPosition' in partialOptions;

            if (structuralChanged) {
                this.createKeyboard();
            } else {
                this.adjustKeyboardSize();
            }

            if (this.options.syncPhysicalKeyboard !== prevPhysical) {
                if (this.options.syncPhysicalKeyboard) {
                    this.enablePhysicalKeyboard();
                } else {
                    this.disablePhysicalKeyboard();
                }
            }
        }

        setTheme(theme) {
            if (!['light', 'dark', 'mono'].includes(theme)) return;
            this.options.theme = theme;
            if (this.keyboardElement) {
                this.keyboardElement.dataset.kbTheme = theme;
            }
        }

        enablePhysicalKeyboard() {
            if (this._physicalKeydownHandler) return;
            this.options.syncPhysicalKeyboard = true;

            const isEditableTarget = (target) => {
                if (this.options.captureInputs || !target) return false;
                const tag = target.tagName;
                return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
            };

            const resolvePhysicalCode = (e) => {
                const raw = (e.code || '').toLowerCase();
                if (this._codeToElement.has(raw)) return raw;
                if (raw === 'hangulmode' && this._codeToElement.has('lang1')) return 'lang1';
                if (raw === 'hanja' && this._codeToElement.has('lang2')) return 'lang2';
                return raw;
            };

            this._physicalKeydownHandler = (e) => {
                if (isEditableTarget(e.target) || e.repeat) return;
                const codeLower = resolvePhysicalCode(e);
                const keyEl = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyEl || !keyState || !keyState.visible || keyState.programmaticPress) return;

                if (!keyState.isPressed) {
                    this._setPressedVisual(keyEl, keyState, true);
                    this.triggerCustomEvent('press', keyState.key, keyEl, 'physical');
                }
            };

            this._physicalKeyupHandler = (e) => {
                const codeLower = resolvePhysicalCode(e);
                const keyEl = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyEl || !keyState || keyState.programmaticPress) return;

                if (keyState.isPressed) {
                    this._setPressedVisual(keyEl, keyState, false);
                    this.triggerCustomEvent('unpress', keyState.key, keyEl, 'physical');
                }
            };

            this._physicalBlurHandler = () => {
                this.keyStates.forEach((keyState, codeLower) => {
                    if (keyState.isPressed && !keyState.programmaticPress) {
                        const keyEl = this._codeToElement.get(codeLower);
                        if (keyEl) {
                            this._setPressedVisual(keyEl, keyState, false);
                            this.triggerCustomEvent('unpress', keyState.key, keyEl, 'physical');
                        }
                    }
                });
            };

            window.addEventListener('keydown', this._physicalKeydownHandler);
            window.addEventListener('keyup', this._physicalKeyupHandler);
            window.addEventListener('blur', this._physicalBlurHandler);
        }

        disablePhysicalKeyboard() {
            this.options.syncPhysicalKeyboard = false;
            if (this._physicalKeydownHandler) {
                window.removeEventListener('keydown', this._physicalKeydownHandler);
                this._physicalKeydownHandler = null;
            }
            if (this._physicalKeyupHandler) {
                window.removeEventListener('keyup', this._physicalKeyupHandler);
                this._physicalKeyupHandler = null;
            }
            if (this._physicalBlurHandler) {
                window.removeEventListener('blur', this._physicalBlurHandler);
                this._physicalBlurHandler = null;
            }
        }

        mark(keys, options = {}) {
            const normalizedOpts = typeof options === 'string'
                ? { backgroundColor: options }
                : (options || {});

            const finalOptions = {
                backgroundColor: normalizedOpts.backgroundColor || normalizedOpts.bg || '#1a4be0',
                color: normalizedOpts.color || null,
                borderColor: normalizedOpts.borderColor || null,
                shadowColor: normalizedOpts.shadowColor || null
            };

            const codes = this._resolveCodes(keys);

            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                if (!keyState.isMarked) {
                    keyState.originalBackgroundColor = keyElement.style.backgroundColor || '';
                    keyState.originalColor = keyElement.style.color || '';
                    keyState.originalBorder = keyElement.style.border || '';
                    keyState.originalBoxShadow = keyElement.style.boxShadow || '';
                    keyState.isMarked = true;
                }

                keyElement.classList.add('is-marked');
                keyElement.style.backgroundColor = finalOptions.backgroundColor;
                keyElement.style.color = finalOptions.color || this.getContrastColor(finalOptions.backgroundColor);

                if (finalOptions.borderColor) {
                    keyElement.style.borderColor = finalOptions.borderColor;
                    keyElement.style.borderWidth = '1.5px';
                } else {
                    keyElement.style.borderColor = '';
                    keyElement.style.borderWidth = '';
                }

                if (finalOptions.shadowColor) {
                    keyElement.style.boxShadow = `0 2px 0 0 ${finalOptions.shadowColor}, 0 6px 14px -4px ${finalOptions.shadowColor}`;
                } else {
                    keyElement.style.boxShadow = '';
                }
            });
        }

        click(keys, options = {}) {
            const normalizedOpts = typeof options === 'number'
                ? { pressDelay: options }
                : (options || {});

            const finalOptions = {
                pressDelay: normalizedOpts.pressDelay ?? 200,
                triggerEvent: normalizedOpts.triggerEvent ?? true
            };

            const codes = this._resolveCodes(keys);

            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                if (this._clickTimers.has(codeLower)) {
                    clearTimeout(this._clickTimers.get(codeLower));
                    this._clickTimers.delete(codeLower);
                }

                const wasPressed = keyState.isPressed;
                this._setPressedVisual(keyElement, keyState, true, false);

                if (finalOptions.triggerEvent && !wasPressed) {
                    this.triggerCustomEvent('press', keyState.key, keyElement, 'api');
                }

                const timerId = setTimeout(() => {
                    this._clickTimers.delete(codeLower);
                    if (this._destroyed || keyState.programmaticPress) return;
                    this._setPressedVisual(keyElement, keyState, false, false);
                    if (finalOptions.triggerEvent) {
                        this.triggerCustomEvent('unpress', keyState.key, keyElement, 'api');
                    }
                }, finalOptions.pressDelay);

                this._clickTimers.set(codeLower, timerId);
            });
        }

        press(keys, options = {}) {
            if (typeof options === 'number' || (options && typeof options.pressDelay === 'number')) {
                this.click(keys, options);
                return;
            }

            const finalOptions = {
                triggerEvent: options?.triggerEvent ?? false
            };

            const codes = this._resolveCodes(keys);

            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                if (this._clickTimers.has(codeLower)) {
                    clearTimeout(this._clickTimers.get(codeLower));
                    this._clickTimers.delete(codeLower);
                }

                if (keyState.isPressed && keyState.programmaticPress) return;

                this._setPressedVisual(keyElement, keyState, true, true);

                if (finalOptions.triggerEvent) {
                    this.triggerCustomEvent('press', keyState.key, keyElement, 'api');
                }
            });
        }

        unpress(keys, options = {}) {
            const finalOptions = {
                triggerEvent: options?.triggerEvent ?? false
            };

            const codes = this._resolveCodes(keys);

            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                if (this._clickTimers.has(codeLower)) {
                    clearTimeout(this._clickTimers.get(codeLower));
                    this._clickTimers.delete(codeLower);
                }

                if (!keyState.isPressed) return;

                this._setPressedVisual(keyElement, keyState, false, false);

                if (finalOptions.triggerEvent) {
                    this.triggerCustomEvent('unpress', keyState.key, keyElement, 'api');
                }
            });
        }

        async flow(keys, options = {}) {
            const sequence = typeof keys === 'string'
                ? keys.split('')
                : (Array.isArray(keys) ? keys : [keys]);

            const finalOptions = {
                delay: options?.delay ?? 220,
                pressDelay: options?.pressDelay ?? 160,
                triggerEvent: options?.triggerEvent ?? false,
                onStep: typeof options?.onStep === 'function' ? options.onStep : null
            };

            const runId = ++this._flowRunId;

            for (let i = 0; i < sequence.length; i++) {
                if (this._destroyed || runId !== this._flowRunId) return false;

                const currentKey = sequence[i];
                this.click(currentKey, {
                    pressDelay: finalOptions.pressDelay,
                    triggerEvent: finalOptions.triggerEvent
                });

                if (finalOptions.onStep) {
                    try {
                        finalOptions.onStep(currentKey, i, sequence.length);
                    } catch (err) {
                        console.error('KeyBoard.js flow onStep 오류:', err);
                    }
                }

                if (i < sequence.length - 1) {
                    await this.sleep(finalOptions.delay);
                }
            }

            if (runId === this._flowRunId) {
                await this.sleep(finalOptions.pressDelay);
            }

            return runId === this._flowRunId;
        }

        stopFlow() {
            this._flowRunId++;
        }

        onpress(keyOrCallback, callback) {
            return this._registerListener('press', keyOrCallback, callback);
        }

        onunpress(keyOrCallback, callback) {
            return this._registerListener('unpress', keyOrCallback, callback);
        }

        offpress(keyOrCallback, callback) {
            this._unregisterListener('press', keyOrCallback, callback);
        }

        offunpress(keyOrCallback, callback) {
            this._unregisterListener('unpress', keyOrCallback, callback);
        }

        _registerListener(eventType, keyOrCallback, callback) {
            if (typeof keyOrCallback === 'function' && callback === undefined) {
                if (!this.eventListeners.has('*')) {
                    this.eventListeners.set('*', { press: [], unpress: [] });
                }
                this.eventListeners.get('*')[eventType].push(keyOrCallback);
                return () => this._unregisterListener(eventType, keyOrCallback);
            }

            if (typeof callback !== 'function') return () => {};

            const keys = Array.isArray(keyOrCallback) ? keyOrCallback : [keyOrCallback];
            const normalizedTargets = [];

            keys.forEach(k => {
                const name = String(k).toLowerCase().trim();
                if (!name) return;
                normalizedTargets.push(name);
                if (!this.eventListeners.has(name)) {
                    this.eventListeners.set(name, { press: [], unpress: [] });
                }
                this.eventListeners.get(name)[eventType].push(callback);
            });

            return () => {
                normalizedTargets.forEach(name => {
                    const entry = this.eventListeners.get(name);
                    if (entry) {
                        entry[eventType] = entry[eventType].filter(fn => fn !== callback);
                    }
                });
            };
        }

        _unregisterListener(eventType, keyOrCallback, callback) {
            if (typeof keyOrCallback === 'function' && callback === undefined) {
                const globalEntry = this.eventListeners.get('*');
                if (globalEntry) {
                    globalEntry[eventType] = globalEntry[eventType].filter(fn => fn !== keyOrCallback);
                }
                return;
            }

            const keys = Array.isArray(keyOrCallback) ? keyOrCallback : [keyOrCallback];
            keys.forEach(k => {
                const name = String(k).toLowerCase().trim();
                const entry = this.eventListeners.get(name);
                if (!entry) return;
                if (typeof callback === 'function') {
                    entry[eventType] = entry[eventType].filter(fn => fn !== callback);
                } else {
                    entry[eventType] = [];
                }
            });
        }

        triggerCustomEvent(eventType, key, element, source = 'api') {
            const keyName = String(key).toLowerCase();
            const codeName = element?.dataset?.code ? element.dataset.code.toLowerCase() : '';
            const subName = element?.dataset?.sub ? element.dataset.sub.toLowerCase() : '';
            const keyState = codeName ? this.keyStates.get(codeName) : null;

            const detail = {
                key: keyName,
                code: element?.dataset?.code || '',
                label: keyState?.label || element?.textContent || key,
                sub: keyState?.sub || element?.dataset?.sub || '',
                layout: this.options.layout,
                source,
                type: eventType
            };

            const invoked = new Set();
            const runList = (list, label) => {
                if (!list) return;
                list.slice().forEach(fn => {
                    if (invoked.has(fn)) return;
                    invoked.add(fn);
                    try {
                        fn(keyName, element, detail);
                    } catch (error) {
                        console.error(`KeyBoard.js ${label} 이벤트 오류 (${eventType}):`, error);
                    }
                });
            };

            const keyListeners = this.eventListeners.get(keyName);
            if (keyListeners) runList(keyListeners[eventType], '키');

            if (subName && subName !== keyName) {
                const subListeners = this.eventListeners.get(subName);
                if (subListeners) runList(subListeners[eventType], '보조키');
            }

            if (codeName && codeName !== keyName) {
                const codeListeners = this.eventListeners.get(codeName);
                if (codeListeners) runList(codeListeners[eventType], '코드');
            }

            const globalListeners = this.eventListeners.get('*');
            if (globalListeners) runList(globalListeners[eventType], '전역');
        }

        getKeyElement(key) {
            const codes = this._resolveCodes(key);
            if (codes.length === 0) return undefined;
            return this._codeToElement.get(codes[0]);
        }

        getKeyElements(keys) {
            return this._resolveCodes(keys).map(code => this._codeToElement.get(code)).filter(Boolean);
        }

        getKeyState(key) {
            const codes = this._resolveCodes(key);
            if (codes.length === 0) return null;
            const state = this.keyStates.get(codes[0]);
            return state ? {
                code: state.code,
                key: state.key,
                label: state.label,
                sub: state.sub,
                visible: state.visible,
                isMarked: state.isMarked,
                isPressed: state.isPressed,
                programmaticPress: state.programmaticPress,
                hasTooltip: Boolean(state.tooltip.content)
            } : null;
        }

        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        getContrastColor(cssColor) {
            const rgb = this._parseColorToRgb(cssColor);
            if (!rgb) return '#ffffff';

            const toLinear = (c) => {
                const s = c / 255;
                return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
            };
            const lum = 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
            return lum > 0.36 ? '#111111' : '#ffffff';
        }

        _parseColorToRgb(colorStr) {
            if (!colorStr || typeof colorStr !== 'string') return null;
            const str = colorStr.trim();

            if (str.startsWith('#')) {
                const hex = str.slice(1);
                if (hex.length === 3) {
                    return {
                        r: parseInt(hex[0] + hex[0], 16),
                        g: parseInt(hex[1] + hex[1], 16),
                        b: parseInt(hex[2] + hex[2], 16)
                    };
                }
                if (hex.length === 6 || hex.length === 8) {
                    return {
                        r: parseInt(hex.slice(0, 2), 16),
                        g: parseInt(hex.slice(2, 4), 16),
                        b: parseInt(hex.slice(4, 6), 16)
                    };
                }
            }

            const rgbMatch = str.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
            if (rgbMatch) {
                return {
                    r: Number(rgbMatch[1]),
                    g: Number(rgbMatch[2]),
                    b: Number(rgbMatch[3])
                };
            }

            if (typeof document !== 'undefined' && document.body) {
                const probe = document.createElement('span');
                probe.style.color = str;
                probe.style.display = 'none';
                document.body.appendChild(probe);
                const computed = window.getComputedStyle(probe).color;
                probe.remove();
                const match = computed.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
                if (match) {
                    return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
                }
            }

            return null;
        }

        clearMarks(keys = null) {
            const codes = keys === null || keys === undefined
                ? Array.from(this._codeToElement.keys())
                : this._resolveCodes(keys);

            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                this.clearSingleKeyMark(keyElement, codeLower);
            });
        }

        clearSingleKeyMark(keyElement, codeLower) {
            const keyState = this.keyStates.get(codeLower);
            if (!keyElement || !keyState) return;

            keyElement.classList.remove('is-marked');
            keyElement.style.backgroundColor = keyState.originalBackgroundColor;
            keyElement.style.color = keyState.originalColor;
            keyElement.style.removeProperty('border-color');
            keyElement.style.removeProperty('border-width');
            keyElement.style.removeProperty('border');
            keyElement.style.removeProperty('box-shadow');

            keyState.isMarked = false;
            keyState.originalBackgroundColor = '';
            keyState.originalColor = '';
            keyState.originalBorder = '';
            keyState.originalBoxShadow = '';
        }

        hide(keys) {
            const codes = this._resolveCodes(keys);
            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                keyElement.style.visibility = 'hidden';
                keyElement.style.opacity = '0';
                keyElement.style.pointerEvents = 'none';
                keyElement.setAttribute('aria-hidden', 'true');
                keyState.visible = false;
                this.hideTooltip(codeLower);
            });
        }

        show(keys) {
            const codes = this._resolveCodes(keys);
            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                keyElement.style.visibility = 'visible';
                keyElement.style.opacity = '1';
                keyElement.style.pointerEvents = 'auto';
                keyElement.removeAttribute('aria-hidden');
                keyState.visible = true;
            });
        }

        reset(keys) {
            if (keys === undefined || keys === null) {
                this.stopFlow();
                this._codeToElement.forEach((keyElement, codeLower) => {
                    this.resetSingleKey(keyElement, codeLower);
                });
            } else {
                const codes = this._resolveCodes(keys);
                codes.forEach(codeLower => {
                    const keyElement = this._codeToElement.get(codeLower);
                    if (keyElement) {
                        this.resetSingleKey(keyElement, codeLower);
                    }
                });
            }
        }

        resetSingleKey(keyElement, codeLower) {
            const keyState = this.keyStates.get(codeLower);
            if (!keyElement || !keyState) return;

            if (this._clickTimers.has(codeLower)) {
                clearTimeout(this._clickTimers.get(codeLower));
                this._clickTimers.delete(codeLower);
            }

            this.clearSingleKeyMark(keyElement, codeLower);

            keyElement.style.visibility = 'visible';
            keyElement.style.opacity = '1';
            keyElement.style.pointerEvents = 'auto';
            keyElement.removeAttribute('aria-hidden');
            keyState.visible = true;

            this._setPressedVisual(keyElement, keyState, false, false);
            this._removeTooltipFromKey(codeLower);
        }

        tooltip(keys, options = {}, htmlContent = '') {
            const finalOptions = {
                position: options?.position === 'center' ? 'center' : 'relative',
                on: ['hover', 'click', 'press'].includes(options?.on) ? options.on : 'hover'
            };

            const codes = this._resolveCodes(keys);

            codes.forEach(codeLower => {
                const keyElement = this._codeToElement.get(codeLower);
                const keyState = this.keyStates.get(codeLower);
                if (!keyElement || !keyState) return;

                this._removeTooltipFromKey(codeLower);

                keyState.tooltip.content = htmlContent;
                keyState.tooltip.position = finalOptions.position;
                keyState.tooltip.trigger = finalOptions.on;
                keyElement.classList.add('has-tooltip');

                this._addTooltipListeners(keyElement, codeLower, finalOptions.on);
            });
        }

        clearTooltips(keys = null) {
            const codes = keys === null || keys === undefined
                ? Array.from(this._codeToElement.keys())
                : this._resolveCodes(keys);

            codes.forEach(codeLower => this._removeTooltipFromKey(codeLower));
        }

        _addTooltipListeners(keyElement, codeLower, trigger) {
            const keyState = this.keyStates.get(codeLower);
            if (!keyState) return;

            const controller = new AbortController();
            const { signal } = controller;
            keyState.tooltip.abortController = controller;

            switch (trigger) {
                case 'hover':
                    keyElement.addEventListener('pointerenter', () => this.showTooltip(codeLower), { signal });
                    keyElement.addEventListener('pointerleave', () => this.hideTooltip(codeLower), { signal });
                    break;
                case 'click':
                    keyElement.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (keyState.tooltip.isActive) {
                            this.hideTooltip(codeLower);
                        } else {
                            this.showTooltip(codeLower);
                        }
                    }, { signal });
                    break;
                case 'press':
                    keyElement.addEventListener('pointerdown', () => this.showTooltip(codeLower), { signal });
                    keyElement.addEventListener('pointerup', () => this.hideTooltip(codeLower), { signal });
                    keyElement.addEventListener('pointerleave', () => this.hideTooltip(codeLower), { signal });
                    keyElement.addEventListener('pointercancel', () => this.hideTooltip(codeLower), { signal });
                    break;
            }
        }

        _removeTooltipFromKey(codeLower) {
            const keyElement = this._codeToElement.get(codeLower);
            const keyState = this.keyStates.get(codeLower);
            if (!keyState) return;

            this.hideTooltip(codeLower);

            if (keyState.tooltip.abortController) {
                keyState.tooltip.abortController.abort();
                keyState.tooltip.abortController = null;
            }
            keyState.tooltip.content = null;
            if (keyElement) {
                keyElement.classList.remove('has-tooltip');
            }
        }

        showTooltip(keyOrCode) {
            const codes = this._resolveCodes(keyOrCode);
            if (codes.length === 0) return;
            const codeLower = codes[0];

            const keyElement = this._codeToElement.get(codeLower);
            const keyState = this.keyStates.get(codeLower);
            if (!keyElement || !keyState || !keyState.tooltip.content || !keyState.visible) return;

            this.hideTooltip(codeLower);

            const tooltip = document.createElement('div');
            tooltip.className = 'keyboard-tooltip';
            tooltip.setAttribute('role', 'tooltip');
            tooltip.innerHTML = keyState.tooltip.content;

            const hasClose = keyState.tooltip.trigger === 'click' || keyState.tooltip.position === 'center';
            if (hasClose) {
                tooltip.classList.add('has-close');
                const closeBtn = document.createElement('button');
                closeBtn.type = 'button';
                closeBtn.className = 'tooltip-close';
                closeBtn.setAttribute('aria-label', 'Close tooltip');
                closeBtn.textContent = '×';
                closeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.hideTooltip(codeLower);
                });
                tooltip.appendChild(closeBtn);
            }

            if (keyState.tooltip.position === 'center') {
                tooltip.classList.add('tooltip-center');
                document.body.appendChild(tooltip);
            } else {
                tooltip.classList.add('tooltip-relative');
                document.body.appendChild(tooltip);
                this._positionRelativeTooltip(keyElement, tooltip);
            }

            keyState.tooltip.element = tooltip;
            keyState.tooltip.isActive = true;

            if (keyState.tooltip.trigger === 'click') {
                const outsideHandler = (e) => {
                    if (tooltip && !tooltip.contains(e.target) && !keyElement.contains(e.target)) {
                        this.hideTooltip(codeLower);
                    }
                };
                keyState.tooltip.outsideHandler = outsideHandler;
                setTimeout(() => {
                    if (keyState.tooltip.isActive) {
                        document.addEventListener('click', outsideHandler);
                    }
                }, 0);
            }
        }

        _positionRelativeTooltip(keyElement, tooltip) {
            const keyRect = keyElement.getBoundingClientRect();
            const tooltipRect = tooltip.getBoundingClientRect();
            const pad = 12;

            let left = keyRect.left + keyRect.width / 2 - tooltipRect.width / 2;
            let top = keyRect.top - tooltipRect.height - 10;

            if (left < pad) {
                left = pad;
            } else if (left + tooltipRect.width > window.innerWidth - pad) {
                left = Math.max(pad, window.innerWidth - tooltipRect.width - pad);
            }

            tooltip.classList.remove('tooltip-below');
            if (top < pad) {
                top = keyRect.bottom + 10;
                tooltip.classList.add('tooltip-below');
            }

            tooltip.style.left = `${Math.round(left)}px`;
            tooltip.style.top = `${Math.round(top)}px`;
        }

        _repositionActiveTooltips() {
            this.keyStates.forEach((keyState, codeLower) => {
                if (keyState.tooltip.isActive && keyState.tooltip.element && keyState.tooltip.position === 'relative') {
                    const keyEl = this._codeToElement.get(codeLower);
                    if (keyEl) {
                        this._positionRelativeTooltip(keyEl, keyState.tooltip.element);
                    }
                }
            });
        }

        hideTooltip(keyOrCode) {
            const codes = this._resolveCodes(keyOrCode);
            const targetCodes = codes.length > 0 ? codes : [String(keyOrCode).toLowerCase()];

            targetCodes.forEach(codeLower => {
                const keyState = this.keyStates.get(codeLower);
                if (!keyState) return;

                if (keyState.tooltip.outsideHandler) {
                    document.removeEventListener('click', keyState.tooltip.outsideHandler);
                    keyState.tooltip.outsideHandler = null;
                }
                if (keyState.tooltip.element) {
                    keyState.tooltip.element.remove();
                    keyState.tooltip.element = null;
                }
                keyState.tooltip.isActive = false;
            });
        }

        removeEventListener(key, eventType = 'both') {
            const keyName = String(key).toLowerCase().trim();
            const listeners = this.eventListeners.get(keyName);
            if (!listeners) return;

            if (eventType === 'both' || eventType === 'press') {
                listeners.press = [];
            }
            if (eventType === 'both' || eventType === 'unpress') {
                listeners.unpress = [];
            }
        }

        clearAllEventListeners() {
            this.eventListeners.clear();
        }

        _clearDomResources() {
            this._clickTimers.forEach(timerId => clearTimeout(timerId));
            this._clickTimers.clear();
            this.clearTooltips();

            if (this.keyboardElement) {
                this.keyboardElement.remove();
                this.keyboardElement = null;
            }

            this.keyElements.clear();
            this._codeToElement.clear();
            this._labelToCodes.clear();
            this.keyStates.clear();
        }

        destroy() {
            this._destroyed = true;
            this.stopFlow();
            this.disablePhysicalKeyboard();

            if (this._resizeRaf) {
                cancelAnimationFrame(this._resizeRaf);
                this._resizeRaf = null;
            }
            if (this._resizeObserver) {
                this._resizeObserver.disconnect();
                this._resizeObserver = null;
            }
            if (this._resizeHandler) {
                window.removeEventListener('resize', this._resizeHandler);
                this._resizeHandler = null;
            }
            if (this._scrollHandler) {
                window.removeEventListener('scroll', this._scrollHandler);
                this._scrollHandler = null;
            }

            this._clearDomResources();
            this.clearAllEventListeners();
        }

        getCSS() {
            return `
                .keyboard-js {
                    --kb-bg: #e8e6e0;
                    --kb-border: rgba(17, 17, 17, 0.14);
                    --kb-key-bg: #ffffff;
                    --kb-key-special-bg: #f3f2ee;
                    --kb-key-hover-bg: #fafaf8;
                    --kb-key-pressed-bg: #e2e0da;
                    --kb-key-text: #181817;
                    --kb-key-sub-text: #5c5b56;
                    --kb-key-special-text: #454440;
                    --kb-key-border: #d4d1c9;
                    --kb-key-ledge: #c2bfb5;
                    --kb-radius: 6px;
                    --kb-shell-radius: 10px;
                    --kb-lock-ring: #1a4be0;
                    --kb-font: 'IBM Plex Sans', 'IBM Plex Sans KR', 'Hiragino Sans', 'Yu Gothic UI', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, sans-serif;

                    display: inline-flex;
                    flex-direction: row;
                    align-items: flex-end;
                    gap: var(--cluster-gap, 16px);
                    padding: var(--kb-pad, 14px);
                    background: var(--kb-bg);
                    border: 1px solid var(--kb-border);
                    border-radius: var(--kb-shell-radius);
                    font-family: var(--kb-font);
                    user-select: none;
                    -webkit-user-select: none;
                    box-sizing: border-box;
                    flex-shrink: 0;
                    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 2px rgba(17, 17, 17, 0.06);
                }

                .keyboard-js.keyboard-arrows-bottom {
                    flex-direction: column;
                    align-items: center;
                    gap: calc(var(--key-gap, 4px) * 2);
                }

                .keyboard-js[data-kb-theme="dark"] {
                    --kb-bg: #18181a;
                    --kb-border: rgba(255, 255, 255, 0.12);
                    --kb-key-bg: #26262a;
                    --kb-key-special-bg: #1f1f23;
                    --kb-key-hover-bg: #2e2e33;
                    --kb-key-pressed-bg: #1c1c20;
                    --kb-key-text: #f2f2f0;
                    --kb-key-sub-text: #a5a5ad;
                    --kb-key-special-text: #b3b3b8;
                    --kb-key-border: #36363c;
                    --kb-key-ledge: #0d0d0f;
                    --kb-lock-ring: #5b82ff;
                    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 8px 24px rgba(0, 0, 0, 0.25);
                }

                .keyboard-js[data-kb-theme="mono"] {
                    --kb-bg: #ffffff;
                    --kb-border: #111111;
                    --kb-key-bg: #ffffff;
                    --kb-key-special-bg: #f4f4f4;
                    --kb-key-hover-bg: #f4f4f4;
                    --kb-key-pressed-bg: #111111;
                    --kb-key-text: #111111;
                    --kb-key-sub-text: #4a4a4a;
                    --kb-key-special-text: #111111;
                    --kb-key-border: #111111;
                    --kb-key-ledge: #111111;
                    --kb-radius: 3px;
                    --kb-shell-radius: 4px;
                    box-shadow: none;
                }

                .keyboard-js[data-kb-theme="mono"] .keyboard-key.pressed,
                .keyboard-js[data-kb-theme="mono"] .keyboard-key.pressed .key-sub {
                    color: #ffffff;
                }

                .keyboard-main {
                    display: flex;
                    flex-direction: column;
                    gap: var(--key-gap, 4px);
                }

                .keyboard-row {
                    display: flex;
                    gap: var(--key-gap, 4px);
                    justify-content: flex-start;
                }

                .keyboard-key {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--kb-key-bg);
                    border: 1px solid var(--kb-key-border);
                    border-radius: var(--kb-radius);
                    cursor: pointer;
                    transition: transform 80ms cubic-bezier(0.2, 0.8, 0.2, 1),
                                box-shadow 80ms cubic-bezier(0.2, 0.8, 0.2, 1),
                                background-color 110ms ease,
                                opacity 140ms ease;
                    font-size: max(9px, calc(var(--key-size, 40px) * 0.29));
                    font-weight: 500;
                    letter-spacing: -0.01em;
                    line-height: 1;
                    color: var(--kb-key-text);
                    box-shadow: 0 2px 0 0 var(--kb-key-ledge);
                    box-sizing: border-box;
                    flex-shrink: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    touch-action: manipulation;
                    -webkit-tap-highlight-color: transparent;
                }

                /* Dual-legend (KR / JP / ZH + EN) keycap typography */
                .keyboard-key.has-sub {
                    display: block;
                }

                .keyboard-key .key-primary {
                    position: absolute;
                    top: 13%;
                    left: 14%;
                    font-size: max(8px, calc(var(--key-size, 40px) * 0.26));
                    font-weight: 500;
                    line-height: 1;
                    color: inherit;
                }

                .keyboard-key .key-sub {
                    position: absolute;
                    bottom: 12%;
                    right: 13%;
                    font-size: max(7px, calc(var(--key-size, 40px) * 0.24));
                    font-weight: 400;
                    line-height: 1;
                    color: var(--kb-key-sub-text);
                }

                .keyboard-key.special-key.has-sub .key-primary {
                    top: 15%;
                    left: 10%;
                    font-size: max(7.5px, calc(var(--key-size, 40px) * 0.21));
                }

                .keyboard-key.special-key.has-sub .key-sub {
                    bottom: 13%;
                    right: 10%;
                    font-size: max(7px, calc(var(--key-size, 40px) * 0.19));
                }

                .keyboard-key.is-marked .key-sub {
                    color: inherit;
                    opacity: 0.86;
                }

                .keyboard-key:hover {
                    background: var(--kb-key-hover-bg);
                }

                .keyboard-key.is-marked:hover {
                    filter: brightness(0.95);
                }

                .keyboard-key.pressed {
                    transform: translateY(2px);
                    box-shadow: 0 0 0 0 var(--kb-key-ledge) !important;
                    background: var(--kb-key-pressed-bg);
                }

                .keyboard-key.is-marked.pressed {
                    filter: brightness(0.88);
                }

                .keyboard-key.is-locked {
                    outline: 2px solid var(--kb-lock-ring);
                    outline-offset: -2px;
                }

                .keyboard-key.has-tooltip::after {
                    content: '';
                    position: absolute;
                    top: 3px;
                    right: 3px;
                    width: 4px;
                    height: 4px;
                    border-radius: 50%;
                    background: currentColor;
                    opacity: 0.45;
                    pointer-events: none;
                }

                .keyboard-key.special-key {
                    font-size: max(8px, calc(var(--key-size, 40px) * 0.22));
                    background: var(--kb-key-special-bg);
                    color: var(--kb-key-special-text);
                }

                .keyboard-arrows {
                    display: flex;
                    justify-content: center;
                    align-items: flex-end;
                }

                .arrow-container {
                    display: flex;
                    flex-direction: column;
                    gap: var(--key-gap, 4px);
                }

                .arrow-row {
                    display: flex;
                    gap: var(--key-gap, 4px);
                    justify-content: center;
                }

                .arrow-key {
                    font-size: max(10px, calc(var(--key-size, 40px) * 0.34));
                    font-weight: 500;
                }

                .key-spacer {
                    flex-shrink: 0;
                    pointer-events: none;
                }

                /* Tooltips */
                .keyboard-tooltip {
                    background: #141413;
                    color: #f7f6f2;
                    padding: 10px 14px;
                    border-radius: 6px;
                    border: 1px solid rgba(255, 255, 255, 0.14);
                    font-family: 'IBM Plex Sans', 'IBM Plex Sans KR', -apple-system, sans-serif;
                    font-size: 13px;
                    line-height: 1.5;
                    box-shadow: 0 12px 28px rgba(17, 17, 17, 0.22);
                    z-index: 9999;
                    min-width: 110px;
                    max-width: 300px;
                    word-wrap: break-word;
                    white-space: pre-wrap;
                    pointer-events: auto;
                    box-sizing: border-box;
                }

                .tooltip-relative {
                    position: fixed;
                }

                .tooltip-relative.has-close {
                    padding-right: 34px;
                }

                .tooltip-relative::after {
                    content: '';
                    position: absolute;
                    bottom: -6px;
                    left: 50%;
                    transform: translateX(-50%);
                    border: 6px solid transparent;
                    border-bottom: 0;
                    border-top-color: #141413;
                }

                .tooltip-relative.tooltip-below::after {
                    bottom: auto;
                    top: -6px;
                    border: 6px solid transparent;
                    border-top: 0;
                    border-bottom-color: #141413;
                }

                .tooltip-center {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: #ffffff;
                    color: #141413;
                    border: 1px solid rgba(17, 17, 17, 0.18);
                    z-index: 10000;
                    min-width: 240px;
                    max-width: 400px;
                    padding: 20px 38px 20px 20px;
                    box-shadow: 0 20px 50px rgba(17, 17, 17, 0.2);
                }

                .tooltip-close {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    width: 22px;
                    height: 22px;
                    border: 0;
                    border-radius: 4px;
                    background: rgba(128, 128, 128, 0.18);
                    color: inherit;
                    font-size: 15px;
                    line-height: 1;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0;
                }

                .tooltip-close:hover {
                    background: rgba(128, 128, 128, 0.32);
                }
            `;
        }
    }

    return KeyBoard;
}));
