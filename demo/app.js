(function () {
    'use strict';

    const LANG = (document.documentElement.lang || 'ko').toLowerCase().startsWith('en') ? 'en' : 'ko';
    const DEFAULT_LAYOUT = LANG === 'en' ? 'en' : 'ko';

    const STRINGS = {
        ko: {
            copied: '복사됨',
            emptyChip: '없음',
            logCount: (n) => `${n}건 기록됨`,
            logCleared: '로그를 비웠습니다. 키를 눌러 이벤트를 확인하세요.',
            logOn: '전역 로깅: 기록 중',
            logOff: '전역 로깅: 일시정지',
            logResumed: '전역 이벤트 로깅을 재개했습니다.',
            logPaused: '이벤트 로깅을 일시정지했습니다.',
            physOn: '실제 키보드 연동: 켜짐',
            physOff: '실제 키보드 연동: 꺼짐',
            physOnMsg: '실제 키보드 입력을 가상 키보드에 실시간으로 반영합니다.',
            physOffMsg: '실제 키보드 입력 연동을 껐습니다.',
            typingOn: '타이핑 시뮬레이터: 실행 중',
            typingOff: '타이핑 시뮬레이터',
            resetAll: '모든 키의 마킹, 숨김, 고정, 툴팁 상태를 초기화했습니다.',
            themeChanged: (t) => `키보드 테마를 ${t} 모드로 변경했습니다.`,
            layoutChanged: (label) => `키보드 배열을 ${label}(으)로 전환했습니다.`,
            unpressedChip: (code) => `${code} 키 고정을 해제했습니다.`,
            markedKeys: (ks, bg) => `${ks} 키에 색상(${bg})을 적용했습니다.`,
            clearedTargetMarks: (ks) => `${ks} 키의 마킹만 제거했습니다.`,
            clearedAllMarks: '모든 키의 마킹을 초기화했습니다.',
            clearedGroup: (ks) => `${ks} 키 그룹의 마킹을 제거했습니다.`,
            presetHangul: '한글 자모 키 이름으로 두벌식 모음 영역과 한/영·한자 키를 표시했습니다.',
            presetGaming: '게이밍 WASD + Space + Left Shift/Ctrl 키를 강조했습니다.',
            presetShortcut: '물리 코드 controlleft로 왼쪽 Ctrl 키만 지정하고 C/V/Z를 표시했습니다.',
            presetCombined: '배경·테두리·그림자 조합 마킹을 Space, Enter, 양쪽 Shift에 적용했습니다.',
            presetFn: 'F1부터 F12까지 순차적으로 마킹하고 클릭 효과를 실행했습니다.',
            presetSpectrum: '숫자열 1–0에 10단계 색상을 순차 적용했습니다.',
            presetMultiGroup: '3개 그룹을 마킹했습니다. 아래 선택 해제 버튼으로 그룹별 제거를 테스트하세요.',
            clickedKeys: (ks, ms) => `${ks} 키를 ${ms}ms 동안 클릭했습니다.`,
            lockedKeys: (ks) => `${ks} 키를 고정했습니다. unpress()로만 해제됩니다.`,
            unlockedKeys: (ks) => `${ks} 키의 고정을 해제했습니다.`,
            flowStart: (n) => `${n}개 키 시퀀스를 실행합니다.`,
            flowDone: '시퀀스 실행을 완료했습니다.',
            flowStop: '진행 중인 시퀀스를 중단했습니다.',
            optionsUpdated: '키보드 레이아웃 옵션을 반영했습니다. 이벤트 리스너는 유지됩니다.',
            hiddenKeys: (ks) => `${ks} 키를 숨겼습니다. 행 정렬 위치는 유지됩니다.`,
            shownKeys: (ks) => `${ks} 키를 다시 표시했습니다.`,
            selectiveReset: (ks) => `${ks} 키만 초기 상태로 복구했습니다.`,
            waveStart: 'QWERTY 행을 순차적으로 숨겼다가 복구합니다.',
            waveDone: '순차 숨김/복구 시퀀스를 완료했습니다.',
            tooltipApplied: (ks, on, pos) => `${ks} 키에 ${on} (${pos}) 툴팁을 연결했습니다.`,
            tooltipCleared: '등록된 툴팁을 모두 제거했습니다.',
            tipDefault: '키 설명 툴팁',
            tipWasd: 'W, A, S, D 키에 마우스를 올리면 상대 위치 툴팁이 열립니다.',
            tipClickMods: 'Enter 또는 Space 키를 클릭해 토글 툴팁을 확인하세요.',
            tipPressQer: 'Q, E, R 키를 길게 누르고 있으면 툴팁이 유지됩니다.',
            tipCenterEsc: 'ESC 키를 클릭하면 화면 중앙 툴팁이 열립니다.',
            tipHtmlTab: 'Tab 키에 마우스를 올리면 HTML 구조 툴팁이 표시됩니다.',
            tipDigits: '숫자 1~5 키 각각에 호버 툴팁을 설정했습니다.',
            specificListenerBound: 'A키(상태 알림)와 S키(누르는 동안 색상 전환)에 전용 리스너를 바인딩했습니다.',
            specificListenerHit: (k, code) => `특정 키 리스너 응답: '${k}' (${code}) 눌림`,
            spaceClicked: 'Space 키 클릭 효과를 실행했습니다.',
            rowsLabel: (r, a) => `${r}행 · ${a}`,
            layouts: {
                ko: '한국어 표준 (KS X 5002 한/영 병기)',
                en: '영어 표준 (US ANSI)',
                ja: '일본어 표준 (JIS 가나 + 영문)',
                zh: '중국어 주음 (注音 + 영문)',
                'zh-cn': '중국어 간체 병음 (简体)'
            }
        },
        en: {
            copied: 'Copied',
            emptyChip: 'None',
            logCount: (n) => `${n} events`,
            logCleared: 'Log cleared. Press any virtual or physical key to inspect events.',
            logOn: 'Global logging: On',
            logOff: 'Global logging: Paused',
            logResumed: 'Global event logging resumed.',
            logPaused: 'Event logging paused.',
            physOn: 'Hardware keyboard: On',
            physOff: 'Hardware keyboard: Off',
            physOnMsg: 'Hardware keystrokes now mirror onto the virtual keyboard live.',
            physOffMsg: 'Hardware keyboard mirroring paused.',
            typingOn: 'Typing simulator: Active',
            typingOff: 'Typing simulator',
            resetAll: 'Reset all key marks, hidden states, locks, and tooltips.',
            themeChanged: (t) => `Switched keyboard theme to ${t}.`,
            layoutChanged: (label) => `Switched keyboard layout to ${label}.`,
            unpressedChip: (code) => `Released programmatic lock on ${code}.`,
            markedKeys: (ks, bg) => `Applied color (${bg}) to ${ks}.`,
            clearedTargetMarks: (ks) => `Cleared marks on ${ks}.`,
            clearedAllMarks: 'Cleared all key marks.',
            clearedGroup: (ks) => `Cleared marks for group: ${ks}.`,
            presetHangul: 'Marked 2-beolsik Korean vowels plus Hangul/Hanja keys by jamo name.',
            presetGaming: 'Marked gaming WASD, Space, Left Shift, and Left Ctrl keys.',
            presetShortcut: 'Marked ControlLeft specifically alongside C, V, and Z.',
            presetCombined: 'Applied combined background, border, and shadow styles.',
            presetFn: 'Highlighted F1–F12 sequentially with key actuation.',
            presetSpectrum: 'Applied 10-step color spectrum across digits 1–0.',
            presetMultiGroup: 'Marked 3 key groups. Use selective clear buttons below to test.',
            clickedKeys: (ks, ms) => `Clicked ${ks} for ${ms}ms.`,
            lockedKeys: (ks) => `Locked ${ks} down. Mouse cannot release until unpress().`,
            unlockedKeys: (ks) => `Released programmatic lock on ${ks}.`,
            flowStart: (n) => `Running ${n}-key sequence.`,
            flowDone: 'Sequence completed.',
            flowStop: 'Stopped active sequence.',
            optionsUpdated: 'Updated keyboard layout options while preserving event listeners.',
            hiddenKeys: (ks) => `Hid ${ks} while preserving row alignment.`,
            shownKeys: (ks) => `Restored visibility on ${ks}.`,
            selectiveReset: (ks) => `Reset only ${ks} to default state.`,
            waveStart: 'Running sequential hide/show wave across the QWERTY row.',
            waveDone: 'Completed hide/show wave.',
            tooltipApplied: (ks, on, pos) => `Attached ${on} (${pos}) tooltip to ${ks}.`,
            tooltipCleared: 'Removed all tooltips.',
            tipDefault: 'Key description',
            tipWasd: 'Hover over W, A, S, or D to preview relative tooltips.',
            tipClickMods: 'Click Enter or Space to toggle persistent tooltips.',
            tipPressQer: 'Hold down Q, E, or R to show press-triggered tooltips.',
            tipCenterEsc: 'Click ESC to open the centered modal tooltip.',
            tipHtmlTab: 'Hover over Tab to preview rich HTML tooltip markup.',
            tipDigits: 'Attached individual hover tooltips to digits 1–5.',
            specificListenerBound: 'Bound dedicated listeners to A (status notice) and S (highlight while held).',
            specificListenerHit: (k, code) => `Key listener fired: '${k}' (${code})`,
            spaceClicked: 'Triggered Space key click actuation.',
            rowsLabel: (r, a) => `${r} rows · ${a}`,
            layouts: {
                ko: 'Korean Standard (KS X 5002 KR/EN)',
                en: 'English Standard (US ANSI)',
                ja: 'Japanese Standard (JIS Kana)',
                zh: 'Chinese Zhuyin (Bopomofo)',
                'zh-cn': 'Chinese Simplified Pinyin'
            }
        }
    };

    const T = STRINGS[LANG];

    const state = {
        kb: null,
        labKb: null,
        typingSim: null,
        matrixInstances: [],
        loggingEnabled: true,
        logCount: 0,
        lockedKeys: new Set(),
        specificTestCleanup: null,
        waveTimers: []
    };

    const $ = (id) => document.getElementById(id);

    function parseKeyList(raw) {
        return raw.split(',').map(s => s.trim()).filter(Boolean);
    }

    function setCodePreview(code) {
        const el = $('liveCodeSnippet');
        if (el) el.textContent = code;
    }

    function setStatus(message) {
        const el = $('statusMessage');
        if (el) el.textContent = message;
    }

    function copyText(text, buttonEl) {
        const done = () => {
            const orig = buttonEl.textContent;
            buttonEl.textContent = T.copied;
            setTimeout(() => { buttonEl.textContent = orig; }, 1500);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
        } else {
            fallbackCopy(text, done);
        }
    }

    function fallbackCopy(text, cb) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            cb();
        } catch (_) {}
        ta.remove();
    }

    function formatKeyArg(keys) {
        if (keys.length === 1) return `'${keys[0]}'`;
        return `[${keys.map(k => `'${k}'`).join(', ')}]`;
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function appendLog(type, key, el, detail) {
        const code = detail?.code || el?.dataset?.code || '-';
        const sub = detail?.sub || el?.dataset?.sub || '';
        const source = detail?.source || 'api';
        const displayKey = sub ? `${key} (${sub})` : key;

        $('lastInputKey').textContent = displayKey;
        $('lastInputCode').textContent = code;

        if (!state.loggingEnabled) return;

        const body = $('eventLogBody');
        const emptyRow = body.querySelector('.log-row--empty');
        if (emptyRow) emptyRow.remove();

        state.logCount++;
        $('logCountText').textContent = T.logCount(state.logCount);

        const ts = new Date().toTimeString().slice(0, 8);
        const row = document.createElement('div');
        row.className = 'log-row';
        row.innerHTML = `
            <span class="log-meta">${ts}</span>
            <span class="${type === 'PRESS' ? 'log-type--press' : 'log-type--unpress'}">${type}</span>
            <span>${escapeHtml(displayKey)}</span>
            <span class="log-code">${escapeHtml(code)}</span>
            <span class="log-meta">${escapeHtml(source)}</span>
        `;

        body.prepend(row);
        while (body.children.length > 80) {
            body.lastElementChild.remove();
        }
    }

    function renderLockedChips() {
        const row = $('lockedKeysRow');
        row.innerHTML = '';

        if (state.lockedKeys.size === 0) {
            const hint = document.createElement('span');
            hint.className = 'status-strip__hint';
            hint.textContent = T.emptyChip;
            row.appendChild(hint);
            return;
        }

        state.lockedKeys.forEach(code => {
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.innerHTML = `<span>${escapeHtml(code)}</span>`;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip__x';
            btn.setAttribute('aria-label', `${code} unlock`);
            btn.textContent = '×';
            btn.addEventListener('click', () => {
                state.kb.unpress(code, { triggerEvent: true });
                state.lockedKeys.delete(code);
                renderLockedChips();
                setCodePreview(`kb.unpress('${code}', { triggerEvent: true });`);
                setStatus(T.unpressedChip(code));
            });
            chip.appendChild(btn);
            row.appendChild(chip);
        });
    }

    function clearWaveTimers() {
        state.waveTimers.forEach(id => clearTimeout(id));
        state.waveTimers = [];
    }

    function applyMainLayout(layoutId) {
        clearWaveTimers();
        state.kb.setLayout(layoutId);
        state.lockedKeys.clear();
        renderLockedChips();

        document.querySelectorAll('[data-layout]').forEach(btn => {
            btn.setAttribute('aria-pressed', String(btn.dataset.layout === layoutId));
        });
        const sel = $('optLayoutSelect');
        if (sel) sel.value = layoutId;

        setCodePreview(`kb.setLayout('${layoutId}');`);
        setStatus(T.layoutChanged(T.layouts[layoutId] || layoutId));

        if (state.typingSim && state.typingSim.isActive()) {
            state.typingSim.onLayoutChange();
        }
    }

    function initMainSimulator() {
        state.kb = new KeyBoard('#keyboard-area', {
            layout: DEFAULT_LAYOUT,
            theme: 'light',
            arrowPosition: 'right',
            syncPhysicalKeyboard: true
        });

        state.kb.onpress((key, el, detail) => appendLog('PRESS', key, el, detail));
        state.kb.onunpress((key, el, detail) => appendLog('UNPRESS', key, el, detail));

        document.querySelectorAll('[data-layout]').forEach(btn => {
            btn.addEventListener('click', () => applyMainLayout(btn.dataset.layout));
        });

        document.querySelectorAll('[data-theme]').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                document.querySelectorAll('[data-theme]').forEach(b =>
                    b.setAttribute('aria-pressed', String(b === btn))
                );
                state.kb.setTheme(theme);
                $('stageCanvas').dataset.stageBg = theme === 'dark' ? 'dark' : 'light';
                setCodePreview(`kb.setTheme('${theme}');`);
                setStatus(T.themeChanged(theme));
            });
        });

        const physicalBtn = $('togglePhysicalBtn');
        physicalBtn.addEventListener('click', () => {
            const enabled = physicalBtn.getAttribute('aria-pressed') === 'true';
            if (enabled) {
                state.kb.disablePhysicalKeyboard();
                physicalBtn.setAttribute('aria-pressed', 'false');
                physicalBtn.textContent = T.physOff;
                setCodePreview('kb.disablePhysicalKeyboard();');
                setStatus(T.physOffMsg);
            } else {
                state.kb.enablePhysicalKeyboard();
                physicalBtn.setAttribute('aria-pressed', 'true');
                physicalBtn.textContent = T.physOn;
                setCodePreview('kb.enablePhysicalKeyboard();');
                setStatus(T.physOnMsg);
            }
        });

        const typingBtn = $('toggleTypingSimBtn');
        if (typingBtn && window.KeyBoardTypingSimulator) {
            state.typingSim = new window.KeyBoardTypingSimulator.TypingSimulator({
                kb: state.kb,
                lang: LANG,
                trayEl: $('typingTray'),
                targetEl: $('typingTargetLine'),
                outputWrapEl: $('typingOutputWrap'),
                outputEl: $('typingOutputText'),
                caretEl: $('typingCaret'),
                manualInputEl: $('typingManualInput'),
                statsEl: $('typingStats'),
                speedSelect: $('typingSpeedSelect'),
                pauseBtn: $('typingPauseBtn'),
                nextBtn: $('typingNextBtn'),
                modeBtns: Array.from(document.querySelectorAll('[data-typing-mode]')),
                onCode: setCodePreview,
                onStatus: setStatus
            });

            typingBtn.addEventListener('click', () => {
                const isRunning = state.typingSim.toggle();
                typingBtn.setAttribute('aria-pressed', String(isRunning));
                typingBtn.textContent = isRunning ? T.typingOn : T.typingOff;
            });
        }

        $('stageResetBtn').addEventListener('click', () => {
            clearWaveTimers();
            if (state.typingSim && state.typingSim.isActive()) {
                state.typingSim.stop();
                if (typingBtn) {
                    typingBtn.setAttribute('aria-pressed', 'false');
                    typingBtn.textContent = T.typingOff;
                }
            }
            state.kb.reset();
            state.lockedKeys.clear();
            renderLockedChips();
            setCodePreview('kb.reset();');
            setStatus(T.resetAll);
        });

        $('copyCodeBtn').addEventListener('click', () => copyText($('liveCodeSnippet').textContent, $('copyCodeBtn')));
        $('copyQuickStartBtn').addEventListener('click', () => copyText($('quickStartCode').textContent, $('copyQuickStartBtn')));

        setupTabs();
        setupMarkPanel();
        setupActuatePanel();
        setupLayoutPanel();
        setupTooltipPanel();
        setupEventsPanel();
        setupApiTryButtons();
    }

    function selectTab(tabId) {
        const tabs = Array.from(document.querySelectorAll('.tab[role="tab"]'));
        tabs.forEach(tab => {
            const active = tab.id === tabId;
            tab.setAttribute('aria-selected', String(active));
            const panel = $(tab.getAttribute('aria-controls'));
            if (panel) panel.hidden = !active;
        });
    }

    function setupTabs() {
        const tabs = Array.from(document.querySelectorAll('.tab[role="tab"]'));
        tabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => selectTab(tab.id));
            tab.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = tabs[(idx + 1) % tabs.length];
                    selectTab(next.id);
                    next.focus();
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
                    selectTab(prev.id);
                    prev.focus();
                }
            });
        });
    }

    function setupMarkPanel() {
        const swatches = document.querySelectorAll('[data-swatch]');
        const colorPicker = $('markColorPicker');

        swatches.forEach(sw => {
            sw.addEventListener('click', () => {
                swatches.forEach(s => s.classList.remove('is-selected'));
                sw.classList.add('is-selected');
                colorPicker.value = sw.dataset.swatch;
            });
        });

        colorPicker.addEventListener('input', () => {
            swatches.forEach(s => s.classList.remove('is-selected'));
        });

        $('applyMarkBtn').addEventListener('click', () => {
            const keys = parseKeyList($('markKeysInput').value);
            if (keys.length === 0) return;

            const bg = colorPicker.value;
            const useBorder = $('markBorderCheck').checked;
            const useShadow = $('markShadowCheck').checked;

            if (!useBorder && !useShadow) {
                state.kb.mark(keys, bg);
                setCodePreview(`kb.mark(${formatKeyArg(keys)}, '${bg}');`);
            } else {
                const opts = { backgroundColor: bg };
                if (useBorder) opts.borderColor = '#111111';
                if (useShadow) opts.shadowColor = bg;
                state.kb.mark(keys, opts);
                setCodePreview(`kb.mark(${formatKeyArg(keys)}, ${JSON.stringify(opts)});`);
            }
            setStatus(T.markedKeys(keys.join(', '), bg));
        });

        $('clearTargetMarkBtn').addEventListener('click', () => {
            const keys = parseKeyList($('markKeysInput').value);
            if (keys.length === 0) return;
            state.kb.clearMarks(keys);
            setCodePreview(`kb.clearMarks(${formatKeyArg(keys)});`);
            setStatus(T.clearedTargetMarks(keys.join(', ')));
        });

        $('clearAllMarksBtn').addEventListener('click', () => {
            state.kb.clearMarks();
            setCodePreview('kb.clearMarks();');
            setStatus(T.clearedAllMarks);
        });

        document.querySelectorAll('[data-mark-preset]').forEach(btn => {
            btn.addEventListener('click', () => runMarkPreset(btn.dataset.markPreset));
        });

        document.querySelectorAll('[data-clear-group]').forEach(btn => {
            btn.addEventListener('click', () => {
                const map = {
                    wasd: ['w', 'a', 's', 'd'],
                    digits: ['1', '2', '3', '4', '5'],
                    space: ['space']
                };
                const target = map[btn.dataset.clearGroup];
                state.kb.clearMarks(target);
                setCodePreview(`kb.clearMarks(${formatKeyArg(target)});`);
                setStatus(T.clearedGroup(target.join(', ')));
            });
        });
    }

    function runMarkPreset(preset) {
        clearWaveTimers();
        state.kb.clearMarks();

        if (preset === 'hangul-vowels') {
            if (state.kb.options.layout !== 'ko') applyMainLayout('ko');
            state.kb.mark(['ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ', 'ㅠ', 'ㅜ', 'ㅡ'], '#1a4be0');
            state.kb.mark(['한/영', '한자'], '#c93b1d');
            setCodePreview("kb.mark(['ㅛ','ㅕ','ㅑ','ㅐ','ㅔ','ㅗ','ㅓ','ㅏ','ㅣ','ㅠ','ㅜ','ㅡ'], '#1a4be0'); kb.mark(['한/영','한자'], '#c93b1d');");
            setStatus(T.presetHangul);
        } else if (preset === 'gaming') {
            state.kb.mark(['w', 'a', 's', 'd'], { backgroundColor: '#147a4b', borderColor: '#0c5232' });
            state.kb.mark('space', { backgroundColor: '#c93b1d', borderColor: '#8f2610' });
            state.kb.mark(['shiftleft', 'controlleft'], { backgroundColor: '#181817', color: '#ffffff' });
            setCodePreview("kb.mark(['w','a','s','d'], { backgroundColor: '#147a4b' }); kb.mark('space', '#c93b1d');");
            setStatus(T.presetGaming);
        } else if (preset === 'shortcut') {
            state.kb.mark('controlleft', { backgroundColor: '#181817', color: '#ffffff' });
            state.kb.mark(['c', 'v', 'z'], { backgroundColor: '#1a4be0', borderColor: '#103199' });
            setCodePreview("kb.mark('controlleft', '#181817'); kb.mark(['c','v','z'], '#1a4be0');");
            setStatus(T.presetShortcut);
        } else if (preset === 'combined') {
            state.kb.mark('space', { backgroundColor: '#1a4be0', color: '#ffffff', borderColor: '#0e2d8c', shadowColor: '#1a4be0' });
            state.kb.mark('enter', { backgroundColor: '#147a4b', color: '#ffffff', borderColor: '#0b4f2f', shadowColor: '#147a4b' });
            state.kb.mark('shift', { backgroundColor: '#d18b00', color: '#111111', borderColor: '#8a5a00', shadowColor: '#d18b00' });
            setCodePreview("kb.mark('space', { backgroundColor: '#1a4be0', borderColor: '#0e2d8c', shadowColor: '#1a4be0' });");
            setStatus(T.presetCombined);
        } else if (preset === 'fn') {
            const palette = ['#1a4be0', '#2558e8', '#147a4b', '#1b8f5a', '#c93b1d', '#d18b00'];
            for (let i = 1; i <= 12; i++) {
                const key = `f${i}`;
                const color = palette[Math.floor((i - 1) / 2) % palette.length];
                const t = setTimeout(() => {
                    state.kb.mark(key, color);
                    state.kb.click(key, { pressDelay: 120, triggerEvent: false });
                }, i * 55);
                state.waveTimers.push(t);
            }
            setCodePreview("for (let i = 1; i <= 12; i++) kb.mark('f' + i, color);");
            setStatus(T.presetFn);
        } else if (preset === 'spectrum') {
            const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
            const colors = ['#c93b1d', '#d45a15', '#d18b00', '#7e8f16', '#147a4b', '#0d7480', '#1a4be0', '#27439c', '#3c4654', '#181817'];
            keys.forEach((k, idx) => {
                const t = setTimeout(() => state.kb.mark(k, colors[idx]), idx * 50);
                state.waveTimers.push(t);
            });
            setCodePreview("['1','2',...,'0'].forEach((k, i) => kb.mark(k, palette[i]));");
            setStatus(T.presetSpectrum);
        } else if (preset === 'multi-group') {
            state.kb.mark(['w', 'a', 's', 'd'], '#c93b1d');
            state.kb.mark(['1', '2', '3', '4', '5'], '#1a4be0');
            state.kb.mark('space', '#147a4b');
            setCodePreview("kb.mark(['w','a','s','d'], '#c93b1d'); kb.mark(['1','2','3','4','5'], '#1a4be0'); kb.mark('space', '#147a4b');");
            setStatus(T.presetMultiGroup);
        }
    }

    function setupActuatePanel() {
        const clickDelayRange = $('clickDelayRange');
        clickDelayRange.addEventListener('input', () => { $('clickDelayVal').textContent = `${clickDelayRange.value}ms`; });

        const flowDelayRange = $('flowDelayRange');
        flowDelayRange.addEventListener('input', () => { $('flowDelayVal').textContent = `${flowDelayRange.value}ms`; });

        const flowHoldRange = $('flowHoldRange');
        flowHoldRange.addEventListener('input', () => { $('flowHoldVal').textContent = `${flowHoldRange.value}ms`; });

        $('clickKeyBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            const pressDelay = Number(clickDelayRange.value);
            state.kb.click(keys, { pressDelay, triggerEvent: true });
            setCodePreview(`kb.click(${formatKeyArg(keys)}, { pressDelay: ${pressDelay}, triggerEvent: true });`);
            setStatus(T.clickedKeys(keys.join(', '), pressDelay));
        });

        $('pressLockBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            state.kb.press(keys, { triggerEvent: true });
            state.kb.getKeyElements(keys).forEach(el => state.lockedKeys.add(el.dataset.code));
            renderLockedChips();
            setCodePreview(`kb.press(${formatKeyArg(keys)}, { triggerEvent: true });`);
            setStatus(T.lockedKeys(keys.join(', ')));
        });

        $('unpressLockBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            state.kb.unpress(keys, { triggerEvent: true });
            state.kb.getKeyElements(keys).forEach(el => state.lockedKeys.delete(el.dataset.code));
            renderLockedChips();
            setCodePreview(`kb.unpress(${formatKeyArg(keys)}, { triggerEvent: true });`);
            setStatus(T.unlockedKeys(keys.join(', ')));
        });

        $('toggleLockBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            const firstState = state.kb.getKeyState(keys[0]);
            if (firstState && firstState.programmaticPress) $('unpressLockBtn').click();
            else $('pressLockBtn').click();
        });

        $('runFlowBtn').addEventListener('click', () => {
            const raw = $('flowInput').value.trim();
            if (!raw) return;
            const keys = raw.includes(',') ? parseKeyList(raw) : raw.split('');
            const delay = Number(flowDelayRange.value);
            const pressDelay = Number(flowHoldRange.value);
            setCodePreview(`kb.flow(${JSON.stringify(keys)}, { delay: ${delay}, pressDelay: ${pressDelay}, triggerEvent: true });`);
            setStatus(T.flowStart(keys.length));
            state.kb.flow(keys, { delay, pressDelay, triggerEvent: true }).then((completed) => {
                if (completed) setStatus(T.flowDone);
            });
        });

        $('stopFlowBtn').addEventListener('click', () => {
            state.kb.stopFlow();
            setCodePreview('kb.stopFlow();');
            setStatus(T.flowStop);
        });

        document.querySelectorAll('[data-flow-preset]').forEach(btn => {
            btn.addEventListener('click', () => {
                const preset = btn.dataset.flowPreset;
                const map = {
                    hangul: 'ㅎ, ㅏ, ㄴ, ㄱ, ㅡ, ㄹ',
                    hello: 'h, e, l, l, o',
                    'keyboard.js': 'keyboard.js',
                    wasd: 'w, a, s, d, space'
                };
                if (preset === 'hangul' && state.kb.options.layout !== 'ko') applyMainLayout('ko');
                $('flowInput').value = map[preset];
                $('runFlowBtn').click();
            });
        });
    }

    function setupLayoutPanel() {
        const applyLayoutOptions = () => {
            const opts = {
                hiddenEscape: $('optHiddenEscape').checked,
                hiddenFunction: $('optHiddenFunction').checked,
                hiddenArrow: $('optHiddenArrow').checked,
                arrowPosition: $('optArrowPosition').value
            };
            state.kb.updateOptions(opts);
            state.lockedKeys.clear();
            renderLockedChips();
            setCodePreview(`kb.updateOptions(${JSON.stringify(opts)});`);
            setStatus(T.optionsUpdated);
        };

        $('optLayoutSelect').addEventListener('change', () => applyMainLayout($('optLayoutSelect').value));
        $('optHiddenEscape').addEventListener('change', applyLayoutOptions);
        $('optHiddenFunction').addEventListener('change', applyLayoutOptions);
        $('optHiddenArrow').addEventListener('change', applyLayoutOptions);
        $('optArrowPosition').addEventListener('change', applyLayoutOptions);

        $('hideKeysBtn').addEventListener('click', () => {
            const keys = parseKeyList($('hideKeysInput').value);
            if (!keys.length) return;
            state.kb.hide(keys);
            setCodePreview(`kb.hide(${formatKeyArg(keys)});`);
            setStatus(T.hiddenKeys(keys.join(', ')));
        });

        $('showKeysBtn').addEventListener('click', () => {
            const keys = parseKeyList($('hideKeysInput').value);
            if (!keys.length) return;
            state.kb.show(keys);
            setCodePreview(`kb.show(${formatKeyArg(keys)});`);
            setStatus(T.shownKeys(keys.join(', ')));
        });

        $('selectiveResetBtn').addEventListener('click', () => {
            const keys = parseKeyList($('hideKeysInput').value);
            if (!keys.length) return;
            state.kb.reset(keys);
            setCodePreview(`kb.reset(${formatKeyArg(keys)});`);
            setStatus(T.selectiveReset(keys.join(', ')));
        });

        $('waveHideDemoBtn').addEventListener('click', () => {
            clearWaveTimers();
            const rowKeys = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
            setCodePreview("['q','w',...,'p'].forEach((k, i) => { kb.hide(k); setTimeout(() => kb.show(k), 450); });");
            setStatus(T.waveStart);

            rowKeys.forEach((key, idx) => {
                const t1 = setTimeout(() => {
                    state.kb.hide(key);
                    const t2 = setTimeout(() => {
                        state.kb.show(key);
                        state.kb.mark(key, '#1a4be0');
                    }, 420);
                    state.waveTimers.push(t2);
                }, idx * 90);
                state.waveTimers.push(t1);
            });

            const tEnd = setTimeout(() => {
                state.kb.clearMarks(rowKeys);
                setStatus(T.waveDone);
            }, rowKeys.length * 90 + 700);
            state.waveTimers.push(tEnd);
        });
    }

    function setupTooltipPanel() {
        $('applyTooltipBtn').addEventListener('click', () => {
            const keys = parseKeyList($('tooltipKeysInput').value);
            if (!keys.length) return;
            const on = $('tooltipTriggerSelect').value;
            const position = $('tooltipPositionSelect').value;
            const html = $('tooltipContentInput').value.trim() || T.tipDefault;

            state.kb.tooltip(keys, { on, position }, html);
            setCodePreview(`kb.tooltip(${formatKeyArg(keys)}, { on: '${on}', position: '${position}' }, ${JSON.stringify(html)});`);
            setStatus(T.tooltipApplied(keys.join(', '), on, position));
        });

        $('clearTooltipsBtn').addEventListener('click', () => {
            state.kb.clearTooltips();
            setCodePreview('kb.clearTooltips();');
            setStatus(T.tooltipCleared);
        });

        document.querySelectorAll('[data-tooltip-preset]').forEach(btn => {
            btn.addEventListener('click', () => runTooltipPreset(btn.dataset.tooltipPreset));
        });
    }

    function runTooltipPreset(preset) {
        state.kb.clearTooltips();

        if (preset === 'hover-wasd') {
            if (LANG === 'en') {
                state.kb.tooltip('w', { on: 'hover', position: 'relative' }, '<strong>W</strong> — Move forward');
                state.kb.tooltip('a', { on: 'hover', position: 'relative' }, '<strong>A</strong> — Strafe left');
                state.kb.tooltip('s', { on: 'hover', position: 'relative' }, '<strong>S</strong> — Move backward');
                state.kb.tooltip('d', { on: 'hover', position: 'relative' }, '<strong>D</strong> — Strafe right');
            } else {
                state.kb.tooltip('w', { on: 'hover', position: 'relative' }, '<strong>W</strong> — 앞으로 이동');
                state.kb.tooltip('a', { on: 'hover', position: 'relative' }, '<strong>A</strong> — 왼쪽 이동');
                state.kb.tooltip('s', { on: 'hover', position: 'relative' }, '<strong>S</strong> — 뒤로 이동');
                state.kb.tooltip('d', { on: 'hover', position: 'relative' }, '<strong>D</strong> — 오른쪽 이동');
            }
            setCodePreview("kb.tooltip('w', { on: 'hover', position: 'relative' }, '<strong>W</strong> — Forward');");
            setStatus(T.tipWasd);
        } else if (preset === 'click-mods') {
            const msg = LANG === 'en' ? 'Click toggle tooltip. Click outside or press close to dismiss.' : '클릭으로 열고 닫는 토글 툴팁입니다. 바깥을 눌러도 닫힙니다.';
            state.kb.tooltip(['enter', 'space'], { on: 'click', position: 'relative' }, msg);
            setCodePreview("kb.tooltip(['enter', 'space'], { on: 'click', position: 'relative' }, 'Toggle tooltip');");
            setStatus(T.tipClickMods);
        } else if (preset === 'press-qer') {
            const msg = LANG === 'en' ? 'Visible only while the key is held down.' : '키를 누르고 있는 동안만 표시됩니다.';
            state.kb.tooltip(['q', 'e', 'r'], { on: 'press', position: 'relative' }, msg);
            setCodePreview("kb.tooltip(['q', 'e', 'r'], { on: 'press' }, 'Shown while pressed');");
            setStatus(T.tipPressQer);
        } else if (preset === 'center-esc') {
            const msg = LANG === 'en'
                ? '<strong>Escape (ESC)</strong><br>Centered modal tooltip anchored to the viewport.'
                : '<strong>Escape (ESC)</strong><br>화면 중앙에 고정되는 모달형 툴팁입니다. 닫기 버튼이나 외부를 클릭해 닫습니다.';
            state.kb.tooltip('escape', { on: 'click', position: 'center' }, msg);
            setCodePreview("kb.tooltip('escape', { on: 'click', position: 'center' }, '<strong>Escape</strong>...');");
            setStatus(T.tipCenterEsc);
        } else if (preset === 'html-tab') {
            const html = LANG === 'en'
                ? '<div style="line-height:1.5"><strong>Tab</strong><div style="color:#a3a39e;font-size:12px">Focus navigation · Indent</div></div>'
                : '<div style="line-height:1.5"><strong>Tab</strong><div style="color:#a3a39e;font-size:12px">포커스 이동 · 들여쓰기</div></div>';
            state.kb.tooltip('tab', { on: 'hover', position: 'relative' }, html);
            setCodePreview("kb.tooltip('tab', { on: 'hover' }, '<div><strong>Tab</strong>...</div>');");
            setStatus(T.tipHtmlTab);
        } else if (preset === 'multi-digits') {
            ['1', '2', '3', '4', '5'].forEach(k => {
                const label = LANG === 'en' ? `Slot ${k} shortcut (Digit${k})` : `슬롯 ${k} 단축키 (Digit${k})`;
                state.kb.tooltip(k, { on: 'hover', position: 'relative' }, label);
            });
            setCodePreview("['1','2','3','4','5'].forEach(k => kb.tooltip(k, { on: 'hover' }, `Slot ${k}`));");
            setStatus(T.tipDigits);
        }
    }

    function setupEventsPanel() {
        const toggleBtn = $('toggleLogBtn');
        toggleBtn.addEventListener('click', () => {
            state.loggingEnabled = !state.loggingEnabled;
            toggleBtn.setAttribute('aria-pressed', String(state.loggingEnabled));
            toggleBtn.textContent = state.loggingEnabled ? T.logOn : T.logOff;
            setStatus(state.loggingEnabled ? T.logResumed : T.logPaused);
        });

        $('clearLogBtn').addEventListener('click', () => {
            state.logCount = 0;
            $('logCountText').textContent = T.logCount(0);
            $('eventLogBody').innerHTML = `<div class="log-row log-row--empty">${escapeHtml(T.logCleared)}</div>`;
        });

        $('bindSpecificTestBtn').addEventListener('click', () => {
            if (state.specificTestCleanup) {
                state.specificTestCleanup();
                state.specificTestCleanup = null;
            }
            const un1 = state.kb.onpress('a', (key, el, detail) => setStatus(T.specificListenerHit(key, detail.code)));
            const un2 = state.kb.onpress('s', () => state.kb.mark('s', '#d18b00'));
            const un3 = state.kb.onunpress('s', () => state.kb.clearMarks('s'));
            state.specificTestCleanup = () => { un1(); un2(); un3(); };

            state.kb.mark(['a', 's'], '#1a4be0');
            setCodePreview("kb.onpress('a', (k, el, d) => ...); kb.onpress('s', () => kb.mark('s', '#d18b00'));");
            setStatus(T.specificListenerBound);
        });
    }

    function setupApiTryButtons() {
        document.querySelectorAll('[data-try-api]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.tryApi;
                $('simulator').scrollIntoView({ behavior: 'smooth' });

                switch (action) {
                    case 'mark':
                        selectTab('tab-mark');
                        runMarkPreset('gaming');
                        break;
                    case 'clearMarks':
                        selectTab('tab-mark');
                        state.kb.clearMarks();
                        setCodePreview('kb.clearMarks();');
                        setStatus(T.clearedAllMarks);
                        break;
                    case 'click':
                        selectTab('tab-actuate');
                        state.kb.click('space', { pressDelay: 350, triggerEvent: true });
                        setCodePreview("kb.click('space', { pressDelay: 350, triggerEvent: true });");
                        setStatus(T.spaceClicked);
                        break;
                    case 'press':
                        selectTab('tab-actuate');
                        $('stateKeyInput').value = 'shiftleft';
                        $('pressLockBtn').click();
                        break;
                    case 'flow':
                        selectTab('tab-actuate');
                        $('flowInput').value = 'keyboard.js';
                        $('runFlowBtn').click();
                        break;
                    case 'hide':
                        selectTab('tab-layout');
                        $('waveHideDemoBtn').click();
                        break;
                    case 'tooltip':
                        selectTab('tab-tooltip');
                        runTooltipPreset('hover-wasd');
                        break;
                    case 'events':
                        selectTab('tab-events');
                        $('bindSpecificTestBtn').click();
                        break;
                    case 'layout': {
                        const order = ['ko', 'ja', 'zh', 'zh-cn', 'en'];
                        const next = order[(order.indexOf(state.kb.options.layout) + 1) % order.length];
                        applyMainLayout(next);
                        break;
                    }
                    case 'options':
                        selectTab('tab-layout');
                        $('optArrowPosition').value = $('optArrowPosition').value === 'right' ? 'bottom' : 'right';
                        $('optArrowPosition').dispatchEvent(new Event('change'));
                        break;
                    case 'reset':
                        $('stageResetBtn').click();
                        break;
                }
            });
        });
    }

    function initResponsiveLab() {
        const frame = $('labFrame');
        const widthRange = $('labWidthRange');
        const heightRange = $('labHeightRange');
        const arrowSelect = $('labArrowSelect');

        const stageEl = frame.parentElement;
        const maxInitialW = stageEl ? Math.max(240, Math.min(720, Math.floor((stageEl.clientWidth - 24) / 10) * 10)) : 720;
        const initialH = maxInitialW < 420 ? 200 : 280;
        frame.style.width = `${maxInitialW}px`;
        frame.style.height = `${initialH}px`;
        widthRange.value = String(maxInitialW);
        heightRange.value = String(initialH);
        $('labWidthVal').textContent = `${maxInitialW}px`;
        $('labHeightVal').textContent = `${initialH}px`;

        state.labKb = new KeyBoard(frame, {
            layout: DEFAULT_LAYOUT,
            theme: 'light',
            arrowPosition: 'right'
        });
        state.labKb.mark(['w', 'a', 's', 'd'], '#1a4be0');

        const updateTelemetry = () => {
            requestAnimationFrame(() => {
                const m = state.labKb.getLayoutMetrics();
                if (!m) return;
                $('metricBox').textContent = `${m.containerWidth} × ${m.containerHeight}`;
                $('metricRatio').textContent = m.ratio ? `${m.ratio}:1` : '-';
                $('metricKeySize').textContent = `${m.keySize}px`;
                $('metricScale').textContent = `${m.scale.toFixed(3)}×`;
                $('metricRows').textContent = T.rowsLabel(m.rows, arrowSelect.value);
            });
        };

        if (typeof ResizeObserver !== 'undefined') {
            const labRo = new ResizeObserver(() => updateTelemetry());
            labRo.observe(frame);
        }

        const applyFrameSize = (w, h) => {
            widthRange.value = String(w);
            heightRange.value = String(h);
            $('labWidthVal').textContent = `${w}px`;
            $('labHeightVal').textContent = `${h}px`;
            frame.style.width = `${w}px`;
            frame.style.height = `${h}px`;
            state.labKb.adjustKeyboardSize();
            updateTelemetry();
        };

        widthRange.addEventListener('input', () => applyFrameSize(Number(widthRange.value), Number(heightRange.value)));
        heightRange.addEventListener('input', () => applyFrameSize(Number(widthRange.value), Number(heightRange.value)));

        arrowSelect.addEventListener('change', () => {
            const val = arrowSelect.value;
            if (val === 'hidden') state.labKb.updateOptions({ hiddenArrow: true });
            else state.labKb.updateOptions({ hiddenArrow: false, arrowPosition: val });
            state.labKb.mark(['w', 'a', 's', 'd'], '#1a4be0');
            updateTelemetry();
        });

        document.querySelectorAll('[data-lab-size]').forEach(btn => {
            btn.addEventListener('click', () => {
                const [w, h] = btn.dataset.labSize.split(',').map(Number);
                applyFrameSize(w, h);
            });
        });

        updateTelemetry();

        const matrixConfigs = [
            { id: 'matrix-banner', opts: { layout: 'ko', theme: 'light', arrowPosition: 'right' }, mark: ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', '한/영'], color: '#1a4be0' },
            { id: 'matrix-standard', opts: { layout: 'ja', theme: 'dark', arrowPosition: 'right' }, mark: ['あ', 'い', 'う', 'え', 'お', '変換'], color: '#147a4b' },
            { id: 'matrix-square', opts: { layout: 'zh', theme: 'light', arrowPosition: 'bottom' }, mark: ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ'], color: '#c93b1d' },
            { id: 'matrix-compact', opts: { layout: 'zh-cn', theme: 'light', hiddenEscape: true, hiddenFunction: true, hiddenArrow: true }, mark: ['enter', 'backspace'], color: '#181817' },
            { id: 'matrix-tower', opts: { layout: 'en', theme: 'mono', arrowPosition: 'bottom' }, mark: ['1', '2', '3', '4'], color: '#1a4be0' },
            { id: 'matrix-micro', opts: { layout: 'ko', theme: 'light', arrowPosition: 'right' }, mark: ['esc'], color: '#c93b1d' }
        ];

        const updateMatrixDims = () => {
            state.matrixInstances.forEach(({ id, instance }) => {
                const m = instance.getLayoutMetrics();
                const el = document.querySelector(`[data-dim-for="${id}"]`);
                if (m && el) el.textContent = `${m.containerWidth}×${m.containerHeight} · ${m.scale.toFixed(2)}×`;
            });
        };

        matrixConfigs.forEach(cfg => {
            const mount = $(cfg.id);
            if (!mount) return;
            const instance = new KeyBoard(mount, cfg.opts);
            instance.mark(cfg.mark, cfg.color);
            state.matrixInstances.push({ id: cfg.id, instance });
        });

        requestAnimationFrame(updateMatrixDims);
        window.addEventListener('resize', () => requestAnimationFrame(updateMatrixDims));
    }

    window.addEventListener('DOMContentLoaded', () => {
        initMainSimulator();
        initResponsiveLab();
    });
}());
