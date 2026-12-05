/**
 * Human-like Typing Practice Simulator for KeyBoard.js
 * Includes a real KS X 5002 (2-beolsik) Hangul composer/decomposer,
 * adjacent-key slip typo model, natural inter-key rhythm, and Backspace recovery.
 */
(function (root) {
    'use strict';

    const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
    const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

    const COMPOUND_JUNG_SPLIT = {
        'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'],
        'ㅝ': ['ㅜ', 'ㅓ'], 'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'],
        'ㅢ': ['ㅡ', 'ㅣ']
    };
    const COMPOUND_JUNG_JOIN = {
        'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ',
        'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ',
        'ㅡㅣ': 'ㅢ'
    };

    const COMPOUND_JONG_SPLIT = {
        'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'],
        'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'],
        'ㄽ': ['ㄹ', 'ㅅ'], 'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'],
        'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ']
    };
    const COMPOUND_JONG_JOIN = {
        'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ',
        'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ',
        'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ',
        'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ'
    };

    const JAMO_TO_KEY = {
        'ㅂ': { key: 'q' }, 'ㅃ': { key: 'q', shift: true },
        'ㅈ': { key: 'w' }, 'ㅉ': { key: 'w', shift: true },
        'ㄷ': { key: 'e' }, 'ㄸ': { key: 'e', shift: true },
        'ㄱ': { key: 'r' }, 'ㄲ': { key: 'r', shift: true },
        'ㅅ': { key: 't' }, 'ㅆ': { key: 't', shift: true },
        'ㅛ': { key: 'y' }, 'ㅕ': { key: 'u' }, 'ㅑ': { key: 'i' },
        'ㅐ': { key: 'o' }, 'ㅒ': { key: 'o', shift: true },
        'ㅔ': { key: 'p' }, 'ㅖ': { key: 'p', shift: true },
        'ㅁ': { key: 'a' }, 'ㄴ': { key: 's' }, 'ㅇ': { key: 'd' },
        'ㄹ': { key: 'f' }, 'ㅎ': { key: 'g' }, 'ㅗ': { key: 'h' },
        'ㅓ': { key: 'j' }, 'ㅏ': { key: 'k' }, 'ㅣ': { key: 'l' },
        'ㅋ': { key: 'z' }, 'ㅌ': { key: 'x' }, 'ㅊ': { key: 'c' },
        'ㅍ': { key: 'v' }, 'ㅠ': { key: 'b' }, 'ㅜ': { key: 'n' },
        'ㅡ': { key: 'm' }
    };

    const KEY_TO_KO_JAMO = {
        q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
        a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
        z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ'
    };

    const KEY_TO_JA_KANA = {
        '1': 'ぬ', '2': 'ふ', '3': 'あ', '4': 'う', '5': 'え', '6': 'お', '7': 'や', '8': 'ゆ', '9': 'よ', '0': 'わ',
        '-': 'ほ', '=': 'へ',
        q: 'た', w: 'て', e: 'い', r: 'す', t: 'か', y: 'ん', u: 'な', i: 'に', o: 'ら', p: 'せ',
        a: 'ち', s: 'と', d: 'し', f: 'は', g: 'き', h: 'く', j: 'ま', k: 'の', l: 'り', ';': 'れ', "'": 'け',
        z: 'つ', x: 'さ', c: 'そ', v: 'ひ', b: 'こ', n: 'み', m: 'も', ',': 'ね', '.': 'る', '/': 'め'
    };

    const KEY_TO_ZH_ZHUYIN = {
        '1': 'ㄅ', '2': 'ㄉ', '3': 'ˇ', '4': 'ˋ', '5': 'ㄓ', '6': 'ˊ', '7': '˙', '8': 'ㄚ', '9': 'ㄞ', '0': 'ㄢ', '-': 'ㄦ',
        q: 'ㄆ', w: 'ㄊ', e: 'ㄍ', r: 'ㄐ', t: 'ㄔ', y: 'ㄗ', u: 'ㄧ', i: 'ㄛ', o: 'ㄟ', p: 'ㄣ',
        a: 'ㄇ', s: 'ㄋ', d: 'ㄎ', f: 'ㄑ', g: 'ㄕ', h: 'ㄘ', j: 'ㄨ', k: 'ㄜ', l: 'ㄠ', ';': 'ㄤ',
        z: 'ㄈ', x: 'ㄌ', c: 'ㄏ', v: 'ㄒ', b: 'ㄖ', n: 'ㄙ', m: 'ㄩ', ',': 'ㄝ', '.': 'ㄡ', '/': 'ㄥ'
    };

    const ZHUYIN_TO_KEY = Object.fromEntries(Object.entries(KEY_TO_ZH_ZHUYIN).map(([k, v]) => [v, k]));
    const KANA_TO_KEY = Object.fromEntries(Object.entries(KEY_TO_JA_KANA).map(([k, v]) => [v, k]));

    // Physical QWERTY adjacent keys for realistic slip typos
    const NEIGHBORS = {
        q: ['w', 'a'], w: ['q', 'e', 's'], e: ['w', 'r', 'd'], r: ['e', 't', 'f'], t: ['r', 'y', 'g'],
        y: ['t', 'u', 'h'], u: ['y', 'i', 'j'], i: ['u', 'o', 'k'], o: ['i', 'p', 'l'], p: ['o', 'l'],
        a: ['q', 's', 'z'], s: ['a', 'd', 'w', 'x'], d: ['s', 'f', 'e', 'c'], f: ['d', 'g', 'r', 'v'],
        g: ['f', 'h', 't', 'b'], h: ['g', 'j', 'y', 'n'], j: ['h', 'k', 'u', 'm'], k: ['j', 'l', 'i'],
        l: ['k', 'o'], z: ['a', 'x'], x: ['z', 'c', 's'], c: ['x', 'v', 'd'], v: ['c', 'b', 'f'],
        b: ['v', 'n', 'g'], n: ['b', 'm', 'h'], m: ['n', 'j', 'k']
    };

    const LEFT_HAND_KEYS = new Set(['q', 'w', 'e', 'r', 't', 'a', 's', 'd', 'f', 'g', 'z', 'x', 'c', 'v', 'b', '1', '2', '3', '4', '5']);

    const PRACTICE_SENTENCES = {
        ko: [
            '키보드 입력을 눈으로 확인하는 가상 키보드 라이브러리입니다.',
            '한글 두벌식과 영문 배열을 한 화면에 깔끔하게 표현합니다.',
            '빠른 갈색 여우가 게으른 개를 가볍게 뛰어넘습니다.',
            '브라우저 DOM 위에서 실제 타자 리듬과 오타 수정까지 재현합니다.'
        ],
        en: [
            'The quick brown fox jumps over the lazy dog.',
            'Zero-dependency virtual keyboard for interactive web tools.',
            'ResizeObserver keeps every key aligned at any viewport size.'
        ],
        ja: [
            'にほんごの きーぼーど にゅうりょく てすと です',
            'かなと えいじを ならべて ひょうじ します',
            'あいうえお かきくけこ さしすせそ たちつてと'
        ],
        zh: [
            'ㄅㄆㄇㄈ ㄉㄊㄋㄌ ㄍㄎㄏ ㄐㄑㄒ',
            'ㄓㄔㄕㄖ ㄗㄘㄙ ㄧㄨㄩ ㄚㄛㄜㄝ',
            'ㄒㄩ ㄋㄧˇ ㄐㄧㄢˋ ㄆㄢˊ ㄇㄛˊ ㄋㄧˇ ㄑㄧˋ'
        ],
        'zh-cn': [
            'zhe shi yi ge xu ni jian pan mo ni qi.',
            'zhi chi zhong wen he ying wen shuang yu jian pan.',
            'wu yi lai dan wen jian qing liang ji jian pan ku.'
        ]
    };

    // Compose an array of Hangul jamo + literal chars using authentic 2-beolsik rules
    function composeHangulTokens(tokens) {
        let result = '';
        let cho = -1;
        let jung = -1;
        let jong = 0;

        const flush = () => {
            if (cho !== -1 && jung !== -1) {
                result += String.fromCharCode(0xAC00 + cho * 21 * 28 + jung * 28 + jong);
            } else if (cho !== -1) {
                result += CHO[cho];
            } else if (jung !== -1) {
                result += JUNG[jung];
            }
            cho = -1;
            jung = -1;
            jong = 0;
        };

        for (let i = 0; i < tokens.length; i++) {
            const ch = tokens[i];
            const choIdx = CHO.indexOf(ch);
            const jungIdx = JUNG.indexOf(ch);

            if (choIdx !== -1) {
                // Consonant
                if (cho === -1) {
                    cho = choIdx;
                } else if (jung === -1) {
                    flush();
                    cho = choIdx;
                } else if (jong === 0) {
                    const asJong = JONG.indexOf(ch);
                    if (asJong > 0) {
                        jong = asJong;
                    } else {
                        flush();
                        cho = choIdx;
                    }
                } else {
                    const combined = COMPOUND_JONG_JOIN[JONG[jong] + ch];
                    if (combined) {
                        jong = JONG.indexOf(combined);
                    } else {
                        flush();
                        cho = choIdx;
                    }
                }
            } else if (jungIdx !== -1) {
                // Vowel
                if (cho === -1) {
                    if (jung === -1) {
                        jung = jungIdx;
                    } else {
                        const combined = COMPOUND_JUNG_JOIN[JUNG[jung] + ch];
                        if (combined) {
                            jung = JUNG.indexOf(combined);
                        } else {
                            flush();
                            jung = jungIdx;
                        }
                    }
                } else if (jung === -1) {
                    jung = jungIdx;
                } else if (jong === 0) {
                    const combined = COMPOUND_JUNG_JOIN[JUNG[jung] + ch];
                    if (combined) {
                        jung = JUNG.indexOf(combined);
                    } else {
                        flush();
                        jung = jungIdx;
                    }
                } else {
                    // Linking (도깨비불): move trailing jongseong to next syllable's choseong
                    const jongChar = JONG[jong];
                    const split = COMPOUND_JONG_SPLIT[jongChar];
                    if (split) {
                        jong = JONG.indexOf(split[0]);
                        flush();
                        cho = CHO.indexOf(split[1]);
                        jung = jungIdx;
                    } else {
                        jong = 0;
                        flush();
                        cho = CHO.indexOf(jongChar);
                        jung = jungIdx;
                    }
                }
            } else {
                flush();
                result += ch;
            }
        }
        flush();
        return result;
    }

    // Decompose a target sentence into per-keystroke steps: [{ token, key, shift }]
    function decomposeSentence(sentence, layout) {
        const steps = [];

        for (const ch of sentence) {
            if (layout === 'ko') {
                const code = ch.charCodeAt(0);
                if (code >= 0xAC00 && code <= 0xD7A3) {
                    const s = code - 0xAC00;
                    const choChar = CHO[Math.floor(s / (21 * 28))];
                    const jungChar = JUNG[Math.floor((s % (21 * 28)) / 28)];
                    const jongChar = JONG[s % 28];

                    const pushJamo = (j) => {
                        const map = JAMO_TO_KEY[j];
                        if (map) steps.push({ token: j, key: map.key, shift: Boolean(map.shift) });
                    };

                    pushJamo(choChar);
                    if (COMPOUND_JUNG_SPLIT[jungChar]) {
                        COMPOUND_JUNG_SPLIT[jungChar].forEach(pushJamo);
                    } else {
                        pushJamo(jungChar);
                    }
                    if (jongChar) {
                        if (COMPOUND_JONG_SPLIT[jongChar]) {
                            COMPOUND_JONG_SPLIT[jongChar].forEach(pushJamo);
                        } else {
                            pushJamo(jongChar);
                        }
                    }
                    continue;
                }
                if (JAMO_TO_KEY[ch]) {
                    const map = JAMO_TO_KEY[ch];
                    steps.push({ token: ch, key: map.key, shift: Boolean(map.shift) });
                    continue;
                }
            }

            if (layout === 'ja') {
                // Handle voiced/semi-voiced kana (が -> か + ゛, ぱ -> は + ゜) and prolonged ー / small kana
                const dakutenMap = {
                    'が': 'か', 'ぎ': 'き', 'ぐ': 'く', 'げ': 'け', 'ご': 'こ',
                    'ざ': 'さ', 'じ': 'し', 'ず': 'す', 'ぜ': 'せ', 'ぞ': 'そ',
                    'だ': 'た', 'ぢ': 'ち', 'づ': 'つ', 'で': 'て', 'ど': 'と',
                    'ば': 'は', 'び': 'ひ', 'ぶ': 'ふ', 'べ': 'へ', 'ぼ': 'ほ'
                };
                const handakutenMap = { 'ぱ': 'は', 'ぴ': 'ひ', 'ぷ': 'ふ', 'ぺ': 'へ', 'ぽ': 'ほ' };
                const smallMap = { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'っ': 'つ', 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お' };

                if (dakutenMap[ch]) {
                    const baseKey = KANA_TO_KEY[dakutenMap[ch]];
                    steps.push({ token: ch, key: baseKey || 'a', shift: false, extraKey: '[' });
                    continue;
                }
                if (handakutenMap[ch]) {
                    const baseKey = KANA_TO_KEY[handakutenMap[ch]];
                    steps.push({ token: ch, key: baseKey || 'f', shift: false, extraKey: ']' });
                    continue;
                }
                if (smallMap[ch]) {
                    steps.push({ token: ch, key: KANA_TO_KEY[smallMap[ch]] || 'y', shift: true });
                    continue;
                }
                if (ch === 'ー') {
                    steps.push({ token: ch, key: '-', shift: false });
                    continue;
                }
                if (KANA_TO_KEY[ch]) {
                    steps.push({ token: ch, key: KANA_TO_KEY[ch], shift: false });
                    continue;
                }
            }

            if (layout === 'zh' && ZHUYIN_TO_KEY[ch]) {
                steps.push({ token: ch, key: ZHUYIN_TO_KEY[ch], shift: false });
                continue;
            }

            if (ch === ' ') {
                steps.push({ token: ' ', key: 'space', shift: false });
            } else if (/[A-Z]/.test(ch)) {
                steps.push({ token: ch, key: ch.toLowerCase(), shift: true });
            } else {
                steps.push({ token: ch, key: ch.toLowerCase(), shift: false });
            }
        }

        return steps;
    }

    function pickNeighborTypo(step, layout) {
        const list = NEIGHBORS[step.key];
        if (!list || list.length === 0) return null;
        const wrongKey = list[Math.floor(Math.random() * list.length)];

        if (layout === 'ko') {
            const wrongJamo = KEY_TO_KO_JAMO[wrongKey];
            if (!wrongJamo || wrongJamo === step.token) return null;
            return { token: wrongJamo, key: wrongKey, shift: false };
        }
        if (layout === 'ja') {
            const wrongKana = KEY_TO_JA_KANA[wrongKey];
            if (!wrongKana || wrongKana === step.token) return null;
            return { token: wrongKana, key: wrongKey, shift: false };
        }
        if (layout === 'zh') {
            const wrongZh = KEY_TO_ZH_ZHUYIN[wrongKey];
            if (!wrongZh || wrongZh === step.token) return null;
            return { token: wrongZh, key: wrongKey, shift: false };
        }
        return { token: step.shift ? wrongKey.toUpperCase() : wrongKey, key: wrongKey, shift: step.shift };
    }

    function randRange(min, max) {
        return Math.round(min + Math.random() * (max - min));
    }

    class TypingSimulator {
        constructor({ kb, trayEl, targetEl, outputEl, statsEl, speedSelect, pauseBtn, nextBtn, onCode, onStatus }) {
            this.kb = kb;
            this.trayEl = trayEl;
            this.targetEl = targetEl;
            this.outputEl = outputEl;
            this.statsEl = statsEl;
            this.speedSelect = speedSelect;
            this.pauseBtn = pauseBtn;
            this.nextBtn = nextBtn;
            this.onCode = onCode || (() => {});
            this.onStatus = onStatus || (() => {});

            this.active = false;
            this.paused = false;
            this.runId = 0;
            this.sentenceIndex = 0;
            this.typedTokens = [];
            this.currentSentence = '';
            this.typoCount = 0;
            this.totalKeystrokes = 0;
            this.startedAt = 0;
            this.isTypoState = false;
            this._pauseWaiters = [];

            this.pauseBtn.addEventListener('click', () => this.togglePause());
            this.nextBtn.addEventListener('click', () => {
                this.sentenceIndex++;
                if (this.active) this.restart();
            });
        }

        getSpeedFactor() {
            const val = this.speedSelect?.value || 'normal';
            if (val === 'fast') return 0.62;
            if (val === 'slow') return 1.48;
            return 1.0;
        }

        isActive() {
            return this.active;
        }

        start() {
            this.active = true;
            this.paused = false;
            this.pauseBtn.textContent = '일시정지';
            this.trayEl.hidden = false;
            this.onCode("kb.click(key, { pressDelay }); // 사람 리듬 타이핑 + 오타/Backspace 시뮬레이션");
            this.onStatus('타이핑 시뮬레이터를 시작했습니다. 자연스러운 리듬과 오타·백스페이스 교정을 확인하세요.');
            this.restart();
        }

        stop() {
            this.active = false;
            this.paused = false;
            this.runId++;
            this._resolvePauseWaiters();
            this.trayEl.hidden = true;
            this.outputEl.parentElement.classList.remove('is-typo');
            this.kb.unpress(['shiftleft', 'shiftright']);
            this.onStatus('타이핑 시뮬레이터를 종료했습니다.');
        }

        toggle() {
            if (this.active) this.stop();
            else this.start();
            return this.active;
        }

        togglePause() {
            if (!this.active) return;
            this.paused = !this.paused;
            this.pauseBtn.textContent = this.paused ? '재개' : '일시정지';
            if (!this.paused) {
                this._resolvePauseWaiters();
                this.onStatus('타이핑 시뮬레이션을 재개했습니다.');
            } else {
                this.onStatus('타이핑 시뮬레이션을 일시정지했습니다.');
            }
        }

        onLayoutChange() {
            if (!this.active) return;
            this.sentenceIndex = 0;
            this.restart();
        }

        restart() {
            if (!this.active) return;
            this.runId++;
            this.paused = false;
            this.pauseBtn.textContent = '일시정지';
            this._resolvePauseWaiters();
            this._runLoop(this.runId);
        }

        _resolvePauseWaiters() {
            const list = this._pauseWaiters.splice(0);
            list.forEach(fn => fn());
        }

        async _waitIfPaused(myRun) {
            while (this.paused && this.active && myRun === this.runId) {
                await new Promise(resolve => this._pauseWaiters.push(resolve));
            }
        }

        async _sleep(ms, myRun) {
            const scaled = Math.max(25, Math.round(ms * this.getSpeedFactor()));
            await new Promise(resolve => setTimeout(resolve, scaled));
            if (myRun !== this.runId || !this.active) return false;
            await this._waitIfPaused(myRun);
            return myRun === this.runId && this.active;
        }

        _renderLines() {
            const layout = this.kb.options.layout;
            const currentText = layout === 'ko'
                ? composeHangulTokens(this.typedTokens)
                : this.typedTokens.join('');

            this.outputEl.textContent = currentText;
            this.outputEl.parentElement.classList.toggle('is-typo', this.isTypoState);

            // Render target sentence with matched / current / typo coloring
            const target = this.currentSentence;
            const frag = document.createDocumentFragment();
            const typedLen = currentText.length;

            for (let i = 0; i < target.length; i++) {
                const span = document.createElement('span');
                span.textContent = target[i];
                if (i < typedLen) {
                    const isLastComposing = layout === 'ko' && i === typedLen - 1 && !this.isTypoState;
                    if (currentText[i] === target[i]) {
                        span.className = 'typing-char--done';
                    } else if (isLastComposing) {
                        span.className = 'typing-char--cur';
                    } else {
                        span.className = 'typing-char--err';
                    }
                } else if (i === typedLen) {
                    span.className = 'typing-char--cur';
                }
                frag.appendChild(span);
            }

            this.targetEl.innerHTML = '';
            this.targetEl.appendChild(frag);

            // Update CPM / progress / typo counter
            const elapsedMin = Math.max((performance.now() - this.startedAt) / 60000, 0.01);
            const cpm = Math.min(999, Math.round(this.totalKeystrokes / elapsedMin));
            const pct = Math.min(100, Math.round((currentText.length / Math.max(1, target.length)) * 100));
            this.statsEl.textContent = `${cpm} 타/분 · ${pct}% · 오타 수정 ${this.typoCount}회`;
        }

        async _actuateKey(key, shift, myRun, isTypo = false) {
            const hold = randRange(55, 100);
            let shiftKey = null;

            if (shift) {
                shiftKey = LEFT_HAND_KEYS.has(key) ? 'shiftright' : 'shiftleft';
                this.kb.press(shiftKey, { triggerEvent: false });
                if (!(await this._sleep(randRange(25, 45), myRun))) {
                    this.kb.unpress(shiftKey, { triggerEvent: false });
                    return false;
                }
            }

            if (isTypo) {
                this.kb.mark(key, '#c93b1d');
                setTimeout(() => {
                    if (this.kb) this.kb.clearMarks(key);
                }, Math.round(240 * this.getSpeedFactor()));
            }

            this.kb.click(key, { pressDelay: hold, triggerEvent: true });

            if (shiftKey) {
                setTimeout(() => {
                    if (this.kb) this.kb.unpress(shiftKey, { triggerEvent: false });
                }, Math.round((hold + 30) * this.getSpeedFactor()));
            }

            return true;
        }

        async _runLoop(myRun) {
            while (this.active && myRun === this.runId) {
                const layout = this.kb.options.layout;
                const pool = PRACTICE_SENTENCES[layout] || PRACTICE_SENTENCES.ko;
                this.currentSentence = pool[this.sentenceIndex % pool.length];
                this.typedTokens = [];
                this.typoCount = 0;
                this.totalKeystrokes = 0;
                this.isTypoState = false;
                this.startedAt = performance.now();

                const steps = decomposeSentence(this.currentSentence, layout);
                this._renderLines();

                if (!(await this._sleep(420, myRun))) return;

                let cleanStreak = 0;
                let plannedTypoIndex = Math.max(5, Math.min(steps.length - 5, randRange(6, Math.min(16, steps.length - 4))));

                for (let i = 0; i < steps.length; i++) {
                    if (!this.active || myRun !== this.runId) return;
                    const step = steps[i];

                    const canTypo =
                        step.key !== 'space' &&
                        NEIGHBORS[step.key] &&
                        i > 3 &&
                        i < steps.length - 3 &&
                        (i === plannedTypoIndex || (cleanStreak >= 7 && Math.random() < 0.085));

                    if (canTypo) {
                        const typo = pickNeighborTypo(step, layout);
                        if (typo) {
                            cleanStreak = 0;
                            plannedTypoIndex = -1;
                            this.typoCount++;
                            this.isTypoState = true;

                            // 1) Slip onto wrong adjacent key
                            this.typedTokens.push(typo.token);
                            this.totalKeystrokes++;
                            if (!(await this._actuateKey(typo.key, typo.shift, myRun, true))) return;
                            this._renderLines();

                            // 2) 38% chance the typist doesn't notice immediately and hits 1 extra key first
                            let backspacesNeeded = 1;
                            if (i + 1 < steps.length && steps[i + 1].key !== 'space' && Math.random() < 0.38) {
                                if (!(await this._sleep(randRange(75, 130), myRun))) return;
                                const extraStep = steps[i + 1];
                                this.typedTokens.push(extraStep.token);
                                this.totalKeystrokes++;
                                if (!(await this._actuateKey(extraStep.key, extraStep.shift, myRun, false))) return;
                                this._renderLines();
                                backspacesNeeded = 2;
                            }

                            // 3) Human notices mistake ("oops" pause)
                            if (!(await this._sleep(randRange(230, 390), myRun))) return;

                            // 4) Press Backspace to erase mistake(s)
                            for (let b = 0; b < backspacesNeeded; b++) {
                                this.typedTokens.pop();
                                this.totalKeystrokes++;
                                if (!(await this._actuateKey('backspace', false, myRun, false))) return;
                                if (b === backspacesNeeded - 1) this.isTypoState = false;
                                this._renderLines();
                                if (!(await this._sleep(randRange(95, 155), myRun))) return;
                            }

                            // Small beat before typing the right key
                            if (!(await this._sleep(randRange(65, 130), myRun))) return;
                        }
                    }

                    // Normal intended keystroke
                    this.isTypoState = false;
                    this.typedTokens.push(step.token);
                    this.totalKeystrokes++;
                    if (!(await this._actuateKey(step.key, step.shift, myRun, false))) return;
                    if (step.extraKey) {
                        if (!(await this._sleep(randRange(45, 80), myRun))) return;
                        if (!(await this._actuateKey(step.extraKey, false, myRun, false))) return;
                    }
                    this._renderLines();
                    cleanStreak++;

                    // Natural human inter-key rhythm
                    let pause;
                    if (step.key === 'space') {
                        pause = randRange(135, 240);
                    } else if (step.shift || step.key === '.' || step.key === ',') {
                        pause = randRange(120, 195);
                    } else if (Math.random() < 0.08) {
                        // Occasional brief thinking pause
                        pause = randRange(230, 360);
                    } else {
                        // Fluid typing burst
                        pause = randRange(65, 135);
                    }

                    if (!(await this._sleep(pause, myRun))) return;
                }

                // Completed sentence — natural rest before next sentence
                this.onStatus(`문장 입력 완료 (오타 수정 ${this.typoCount}회). 잠시 후 다음 문장을 시작합니다.`);
                if (!(await this._sleep(1900, myRun))) return;
                this.sentenceIndex++;
            }
        }
    }

    root.KeyBoardTypingSimulator = {
        TypingSimulator,
        composeHangulTokens,
        decomposeSentence
    };
}(window));
