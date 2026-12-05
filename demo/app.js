(function () {
    'use strict';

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

    // DOM shortcuts
    const $ = (id) => document.getElementById(id);

    function parseKeyList(raw) {
        return raw
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
    }

    function setCodePreview(code) {
        $('liveCodeSnippet').textContent = code;
    }

    function setStatus(message) {
        $('statusMessage').textContent = message;
    }

    function copyText(text, buttonEl) {
        const done = () => {
            const orig = buttonEl.textContent;
            buttonEl.textContent = '복사됨';
            setTimeout(() => {
                buttonEl.textContent = orig;
            }, 1500);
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
        } catch (_) {
            // ignore
        }
        ta.remove();
    }

    function formatKeyArg(keys) {
        if (keys.length === 1) return `'${keys[0]}'`;
        return `[${keys.map(k => `'${k}'`).join(', ')}]`;
    }

    // Event log renderer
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
        $('logCountText').textContent = `${state.logCount}건 기록됨`;

        const now = new Date();
        const ts = now.toTimeString().slice(0, 8);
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

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderLockedChips() {
        const row = $('lockedKeysRow');
        row.innerHTML = '';

        if (state.lockedKeys.size === 0) {
            const hint = document.createElement('span');
            hint.className = 'status-strip__hint';
            hint.textContent = '없음';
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
            btn.setAttribute('aria-label', `${code} 고정 해제`);
            btn.textContent = '×';
            btn.addEventListener('click', () => {
                state.kb.unpress(code, { triggerEvent: true });
                state.lockedKeys.delete(code);
                renderLockedChips();
                setCodePreview(`kb.unpress('${code}', { triggerEvent: true });`);
                setStatus(`${code} 키 고정을 해제했습니다.`);
            });
            chip.appendChild(btn);
            row.appendChild(chip);
        });
    }

    function clearWaveTimers() {
        state.waveTimers.forEach(id => clearTimeout(id));
        state.waveTimers = [];
    }

    const LAYOUT_LABELS = {
        ko: '한국어 표준 (KS X 5002 한/영 병기)',
        en: '영어 표준 (US ANSI)',
        ja: '일본어 표준 (JIS 가나 + 영문)',
        zh: '중국어 주음 (注音 + 영문)',
        'zh-cn': '중국어 간체 병음 (简体)'
    };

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
        setStatus(`키보드 배열을 ${LAYOUT_LABELS[layoutId] || layoutId}(으)로 전환했습니다.`);

        if (state.typingSim && state.typingSim.isActive()) {
            state.typingSim.onLayoutChange();
        }
    }

    // Initialize main simulator keyboard
    function initMainSimulator() {
        state.kb = new KeyBoard('#keyboard-area', {
            layout: 'ko',
            theme: 'light',
            arrowPosition: 'right',
            syncPhysicalKeyboard: true
        });

        state.kb.onpress((key, el, detail) => appendLog('PRESS', key, el, detail));
        state.kb.onunpress((key, el, detail) => appendLog('UNPRESS', key, el, detail));

        // Language layout switcher
        document.querySelectorAll('[data-layout]').forEach(btn => {
            btn.addEventListener('click', () => applyMainLayout(btn.dataset.layout));
        });

        // Theme switcher
        document.querySelectorAll('[data-theme]').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                document.querySelectorAll('[data-theme]').forEach(b =>
                    b.setAttribute('aria-pressed', String(b === btn))
                );
                state.kb.setTheme(theme);
                $('stageCanvas').dataset.stageBg = theme === 'dark' ? 'dark' : 'light';
                setCodePreview(`kb.setTheme('${theme}');`);
                setStatus(`키보드 테마를 ${theme} 모드로 변경했습니다.`);
            });
        });

        // Physical keyboard sync toggle
        const physicalBtn = $('togglePhysicalBtn');
        physicalBtn.addEventListener('click', () => {
            const enabled = physicalBtn.getAttribute('aria-pressed') === 'true';
            if (enabled) {
                state.kb.disablePhysicalKeyboard();
                physicalBtn.setAttribute('aria-pressed', 'false');
                physicalBtn.textContent = '실제 키보드 연동: 꺼짐';
                setCodePreview('kb.disablePhysicalKeyboard();');
                setStatus('실제 키보드 입력 연동을 껐습니다.');
            } else {
                state.kb.enablePhysicalKeyboard();
                physicalBtn.setAttribute('aria-pressed', 'true');
                physicalBtn.textContent = '실제 키보드 연동: 켜짐';
                setCodePreview('kb.enablePhysicalKeyboard();');
                setStatus('실제 키보드 입력을 가상 키보드에 실시간으로 반영합니다.');
            }
        });

        // Typing practice simulator toggle (human rhythm + typos + backspace)
        const typingBtn = $('toggleTypingSimBtn');
        if (typingBtn && window.KeyBoardTypingSimulator) {
            state.typingSim = new window.KeyBoardTypingSimulator.TypingSimulator({
                kb: state.kb,
                trayEl: $('typingTray'),
                targetEl: $('typingTargetLine'),
                outputEl: $('typingOutputText'),
                statsEl: $('typingStats'),
                speedSelect: $('typingSpeedSelect'),
                pauseBtn: $('typingPauseBtn'),
                nextBtn: $('typingNextBtn'),
                onCode: setCodePreview,
                onStatus: setStatus
            });

            typingBtn.addEventListener('click', () => {
                const isRunning = state.typingSim.toggle();
                typingBtn.setAttribute('aria-pressed', String(isRunning));
                typingBtn.textContent = isRunning ? '타이핑 시뮬레이터: 실행 중' : '타이핑 시뮬레이터';
            });
        }

        // Global reset
        $('stageResetBtn').addEventListener('click', () => {
            clearWaveTimers();
            if (state.typingSim && state.typingSim.isActive()) {
                state.typingSim.stop();
                if (typingBtn) {
                    typingBtn.setAttribute('aria-pressed', 'false');
                    typingBtn.textContent = '타이핑 시뮬레이터';
                }
            }
            state.kb.reset();
            state.lockedKeys.clear();
            renderLockedChips();
            setCodePreview('kb.reset();');
            setStatus('모든 키의 마킹, 숨김, 고정, 툴팁 상태를 초기화했습니다.');
        });

        // Copy buttons
        $('copyCodeBtn').addEventListener('click', () => {
            copyText($('liveCodeSnippet').textContent, $('copyCodeBtn'));
        });
        $('copyQuickStartBtn').addEventListener('click', () => {
            copyText($('quickStartCode').textContent, $('copyQuickStartBtn'));
        });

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

    // Panel 1: Mark & Style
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
            setStatus(`${keys.join(', ')} 키에 색상(${bg})을 적용했습니다.`);
        });

        $('clearTargetMarkBtn').addEventListener('click', () => {
            const keys = parseKeyList($('markKeysInput').value);
            if (keys.length === 0) return;
            state.kb.clearMarks(keys);
            setCodePreview(`kb.clearMarks(${formatKeyArg(keys)});`);
            setStatus(`${keys.join(', ')} 키의 마킹만 제거했습니다.`);
        });

        $('clearAllMarksBtn').addEventListener('click', () => {
            state.kb.clearMarks();
            setCodePreview('kb.clearMarks();');
            setStatus('모든 키의 마킹을 초기화했습니다.');
        });

        document.querySelectorAll('[data-mark-preset]').forEach(btn => {
            btn.addEventListener('click', () => runMarkPreset(btn.dataset.markPreset));
        });

        document.querySelectorAll('[data-clear-group]').forEach(btn => {
            btn.addEventListener('click', () => {
                const group = btn.dataset.clearGroup;
                const map = {
                    wasd: ['w', 'a', 's', 'd'],
                    digits: ['1', '2', '3', '4', '5'],
                    space: ['space']
                };
                const target = map[group];
                state.kb.clearMarks(target);
                setCodePreview(`kb.clearMarks(${formatKeyArg(target)});`);
                setStatus(`${target.join(', ')} 키 그룹의 마킹을 제거했습니다.`);
            });
        });
    }

    function runMarkPreset(preset) {
        clearWaveTimers();
        state.kb.clearMarks();

        if (preset === 'hangul-vowels') {
            if (state.kb.options.layout !== 'ko') {
                applyMainLayout('ko');
            }
            state.kb.mark(['ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ', 'ㅠ', 'ㅜ', 'ㅡ'], '#1a4be0');
            state.kb.mark(['한/영', '한자'], '#c93b1d');
            setCodePreview("kb.mark(['ㅛ','ㅕ','ㅑ','ㅐ','ㅔ','ㅗ','ㅓ','ㅏ','ㅣ','ㅠ','ㅜ','ㅡ'], '#1a4be0'); kb.mark(['한/영','한자'], '#c93b1d');");
            setStatus('한글 자모 키 이름으로 두벌식 모음 영역과 한/영·한자 키를 표시했습니다.');
        } else if (preset === 'gaming') {
            state.kb.mark(['w', 'a', 's', 'd'], { backgroundColor: '#147a4b', borderColor: '#0c5232' });
            state.kb.mark('space', { backgroundColor: '#c93b1d', borderColor: '#8f2610' });
            state.kb.mark(['shiftleft', 'controlleft'], { backgroundColor: '#181817', color: '#ffffff' });
            setCodePreview("kb.mark(['w','a','s','d'], { backgroundColor: '#147a4b' }); kb.mark('space', '#c93b1d');");
            setStatus('게이밍 WASD + Space + Left Shift/Ctrl 키를 강조했습니다.');
        } else if (preset === 'shortcut') {
            state.kb.mark('controlleft', { backgroundColor: '#181817', color: '#ffffff' });
            state.kb.mark(['c', 'v', 'z'], { backgroundColor: '#1a4be0', borderColor: '#103199' });
            setCodePreview("kb.mark('controlleft', '#181817'); kb.mark(['c','v','z'], '#1a4be0');");
            setStatus('물리 코드 controlleft로 왼쪽 Ctrl 키만 지정하고 C/V/Z를 표시했습니다.');
        } else if (preset === 'combined') {
            state.kb.mark('space', { backgroundColor: '#1a4be0', color: '#ffffff', borderColor: '#0e2d8c', shadowColor: '#1a4be0' });
            state.kb.mark('enter', { backgroundColor: '#147a4b', color: '#ffffff', borderColor: '#0b4f2f', shadowColor: '#147a4b' });
            state.kb.mark('shift', { backgroundColor: '#d18b00', color: '#111111', borderColor: '#8a5a00', shadowColor: '#d18b00' });
            setCodePreview("kb.mark('space', { backgroundColor: '#1a4be0', borderColor: '#0e2d8c', shadowColor: '#1a4be0' });");
            setStatus('배경·테두리·그림자 조합 마킹을 Space, Enter, 양쪽 Shift에 적용했습니다.');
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
            setStatus('F1부터 F12까지 순차적으로 마킹하고 클릭 효과를 실행했습니다.');
        } else if (preset === 'spectrum') {
            const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
            const colors = ['#c93b1d', '#d45a15', '#d18b00', '#7e8f16', '#147a4b', '#0d7480', '#1a4be0', '#27439c', '#3c4654', '#181817'];
            keys.forEach((k, idx) => {
                const t = setTimeout(() => state.kb.mark(k, colors[idx]), idx * 50);
                state.waveTimers.push(t);
            });
            setCodePreview("['1','2',...,'0'].forEach((k, i) => kb.mark(k, palette[i]));");
            setStatus('숫자열 1–0에 10단계 색상을 순차 적용했습니다.');
        } else if (preset === 'multi-group') {
            state.kb.mark(['w', 'a', 's', 'd'], '#c93b1d');
            state.kb.mark(['1', '2', '3', '4', '5'], '#1a4be0');
            state.kb.mark('space', '#147a4b');
            setCodePreview("kb.mark(['w','a','s','d'], '#c93b1d'); kb.mark(['1','2','3','4','5'], '#1a4be0'); kb.mark('space', '#147a4b');");
            setStatus('3개 그룹을 마킹했습니다. 아래 선택 해제 버튼으로 그룹별 제거를 테스트하세요.');
        }
    }

    // Panel 2: Actuate (click / press / unpress / flow)
    function setupActuatePanel() {
        const clickDelayRange = $('clickDelayRange');
        clickDelayRange.addEventListener('input', () => {
            $('clickDelayVal').textContent = `${clickDelayRange.value}ms`;
        });

        const flowDelayRange = $('flowDelayRange');
        flowDelayRange.addEventListener('input', () => {
            $('flowDelayVal').textContent = `${flowDelayRange.value}ms`;
        });

        const flowHoldRange = $('flowHoldRange');
        flowHoldRange.addEventListener('input', () => {
            $('flowHoldVal').textContent = `${flowHoldRange.value}ms`;
        });

        $('clickKeyBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            const pressDelay = Number(clickDelayRange.value);
            state.kb.click(keys, { pressDelay, triggerEvent: true });
            setCodePreview(`kb.click(${formatKeyArg(keys)}, { pressDelay: ${pressDelay}, triggerEvent: true });`);
            setStatus(`${keys.join(', ')} 키를 ${pressDelay}ms 동안 클릭했습니다.`);
        });

        $('pressLockBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            state.kb.press(keys, { triggerEvent: true });
            state.kb.getKeyElements(keys).forEach(el => state.lockedKeys.add(el.dataset.code));
            renderLockedChips();
            setCodePreview(`kb.press(${formatKeyArg(keys)}, { triggerEvent: true });`);
            setStatus(`${keys.join(', ')} 키를 고정했습니다. unpress()로만 해제됩니다.`);
        });

        $('unpressLockBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            state.kb.unpress(keys, { triggerEvent: true });
            state.kb.getKeyElements(keys).forEach(el => state.lockedKeys.delete(el.dataset.code));
            renderLockedChips();
            setCodePreview(`kb.unpress(${formatKeyArg(keys)}, { triggerEvent: true });`);
            setStatus(`${keys.join(', ')} 키의 고정을 해제했습니다.`);
        });

        $('toggleLockBtn').addEventListener('click', () => {
            const keys = parseKeyList($('stateKeyInput').value);
            if (!keys.length) return;
            const firstState = state.kb.getKeyState(keys[0]);
            if (firstState && firstState.programmaticPress) {
                $('unpressLockBtn').click();
            } else {
                $('pressLockBtn').click();
            }
        });

        $('runFlowBtn').addEventListener('click', () => {
            const raw = $('flowInput').value.trim();
            if (!raw) return;
            const keys = raw.includes(',') ? parseKeyList(raw) : raw.split('');
            const delay = Number(flowDelayRange.value);
            const pressDelay = Number(flowHoldRange.value);
            setCodePreview(`kb.flow(${JSON.stringify(keys)}, { delay: ${delay}, pressDelay: ${pressDelay}, triggerEvent: true });`);
            setStatus(`${keys.length}개 키 시퀀스를 실행합니다.`);
            state.kb.flow(keys, { delay, pressDelay, triggerEvent: true }).then((completed) => {
                if (completed) setStatus('시퀀스 실행을 완료했습니다.');
            });
        });

        $('stopFlowBtn').addEventListener('click', () => {
            state.kb.stopFlow();
            setCodePreview('kb.stopFlow();');
            setStatus('진행 중인 시퀀스를 중단했습니다.');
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
                if (preset === 'hangul' && state.kb.options.layout !== 'ko') {
                    applyMainLayout('ko');
                }
                $('flowInput').value = map[preset];
                $('runFlowBtn').click();
            });
        });
    }

    // Panel 3: Layout Options & Hide/Show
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
            setStatus('키보드 레이아웃 옵션을 반영했습니다. 이벤트 리스너는 유지됩니다.');
        };

        $('optLayoutSelect').addEventListener('change', () => {
            applyMainLayout($('optLayoutSelect').value);
        });
        $('optHiddenEscape').addEventListener('change', applyLayoutOptions);
        $('optHiddenFunction').addEventListener('change', applyLayoutOptions);
        $('optHiddenArrow').addEventListener('change', applyLayoutOptions);
        $('optArrowPosition').addEventListener('change', applyLayoutOptions);

        $('hideKeysBtn').addEventListener('click', () => {
            const keys = parseKeyList($('hideKeysInput').value);
            if (!keys.length) return;
            state.kb.hide(keys);
            setCodePreview(`kb.hide(${formatKeyArg(keys)});`);
            setStatus(`${keys.join(', ')} 키를 숨겼습니다. 행 정렬 위치는 유지됩니다.`);
        });

        $('showKeysBtn').addEventListener('click', () => {
            const keys = parseKeyList($('hideKeysInput').value);
            if (!keys.length) return;
            state.kb.show(keys);
            setCodePreview(`kb.show(${formatKeyArg(keys)});`);
            setStatus(`${keys.join(', ')} 키를 다시 표시했습니다.`);
        });

        $('selectiveResetBtn').addEventListener('click', () => {
            const keys = parseKeyList($('hideKeysInput').value);
            if (!keys.length) return;
            state.kb.reset(keys);
            setCodePreview(`kb.reset(${formatKeyArg(keys)});`);
            setStatus(`${keys.join(', ')} 키만 초기 상태로 복구했습니다.`);
        });

        $('waveHideDemoBtn').addEventListener('click', () => {
            clearWaveTimers();
            const rowKeys = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
            setCodePreview("['q','w',...,'p'].forEach((k, i) => { kb.hide(k); setTimeout(() => kb.show(k), 450); });");
            setStatus('QWERTY 행을 순차적으로 숨겼다가 복구합니다.');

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
                setStatus('순차 숨김/복구 시퀀스를 완료했습니다.');
            }, rowKeys.length * 90 + 700);
            state.waveTimers.push(tEnd);
        });
    }

    // Panel 4: Tooltips
    function setupTooltipPanel() {
        $('applyTooltipBtn').addEventListener('click', () => {
            const keys = parseKeyList($('tooltipKeysInput').value);
            if (!keys.length) return;
            const on = $('tooltipTriggerSelect').value;
            const position = $('tooltipPositionSelect').value;
            const html = $('tooltipContentInput').value.trim() || '키 설명 툴팁';

            state.kb.tooltip(keys, { on, position }, html);
            setCodePreview(`kb.tooltip(${formatKeyArg(keys)}, { on: '${on}', position: '${position}' }, ${JSON.stringify(html)});`);
            setStatus(`${keys.join(', ')} 키에 ${on} (${position}) 툴팁을 연결했습니다. 우상단 점이 표시된 키를 확인하세요.`);
        });

        $('clearTooltipsBtn').addEventListener('click', () => {
            state.kb.clearTooltips();
            setCodePreview('kb.clearTooltips();');
            setStatus('등록된 툴팁을 모두 제거했습니다.');
        });

        document.querySelectorAll('[data-tooltip-preset]').forEach(btn => {
            btn.addEventListener('click', () => runTooltipPreset(btn.dataset.tooltipPreset));
        });
    }

    function runTooltipPreset(preset) {
        state.kb.clearTooltips();

        if (preset === 'hover-wasd') {
            state.kb.tooltip('w', { on: 'hover', position: 'relative' }, '<strong>W</strong> — 앞으로 이동');
            state.kb.tooltip('a', { on: 'hover', position: 'relative' }, '<strong>A</strong> — 왼쪽 이동');
            state.kb.tooltip('s', { on: 'hover', position: 'relative' }, '<strong>S</strong> — 뒤로 이동');
            state.kb.tooltip('d', { on: 'hover', position: 'relative' }, '<strong>D</strong> — 오른쪽 이동');
            setCodePreview("kb.tooltip('w', { on: 'hover', position: 'relative' }, '<strong>W</strong> — 앞으로 이동');");
            setStatus('W, A, S, D 키에 마우스를 올리면 상대 위치 툴팁이 열립니다.');
        } else if (preset === 'click-mods') {
            state.kb.tooltip(['enter', 'space'], { on: 'click', position: 'relative' }, '클릭으로 열고 닫는 토글 툴팁입니다. 바깥을 눌러도 닫힙니다.');
            setCodePreview("kb.tooltip(['enter', 'space'], { on: 'click', position: 'relative' }, '클릭 토글 툴팁');");
            setStatus('Enter 또는 Space 키를 클릭해 토글 툴팁을 확인하세요.');
        } else if (preset === 'press-qer') {
            state.kb.tooltip(['q', 'e', 'r'], { on: 'press', position: 'relative' }, '키를 누르고 있는 동안만 표시됩니다.');
            setCodePreview("kb.tooltip(['q', 'e', 'r'], { on: 'press' }, '키를 누르고 있는 동안만 표시됩니다.');");
            setStatus('Q, E, R 키를 길게 누르고 있으면 툴팁이 유지됩니다.');
        } else if (preset === 'center-esc') {
            state.kb.tooltip('escape', { on: 'click', position: 'center' }, '<strong>Escape (ESC)</strong><br>화면 중앙에 고정되는 모달형 툴팁입니다. 닫기 버튼이나 외부를 클릭해 닫습니다.');
            setCodePreview("kb.tooltip('escape', { on: 'click', position: 'center' }, '<strong>Escape</strong>...');");
            setStatus('ESC 키를 클릭하면 화면 중앙 툴팁이 열립니다.');
        } else if (preset === 'html-tab') {
            const html = '<div style="line-height:1.5"><strong>Tab</strong><div style="color:#a3a39e;font-size:12px">포커스 이동 · 들여쓰기</div></div>';
            state.kb.tooltip('tab', { on: 'hover', position: 'relative' }, html);
            setCodePreview("kb.tooltip('tab', { on: 'hover' }, '<div><strong>Tab</strong>...</div>');");
            setStatus('Tab 키에 마우스를 올리면 HTML 구조 툴팁이 표시됩니다.');
        } else if (preset === 'multi-digits') {
            ['1', '2', '3', '4', '5'].forEach(k => {
                state.kb.tooltip(k, { on: 'hover', position: 'relative' }, `슬롯 ${k} 단축키 (Digit${k})`);
            });
            setCodePreview("['1','2','3','4','5'].forEach(k => kb.tooltip(k, { on: 'hover' }, `슬롯 ${k}`));");
            setStatus('숫자 1~5 키 각각에 호버 툴팁을 설정했습니다.');
        }
    }

    // Panel 5: Events
    function setupEventsPanel() {
        const toggleBtn = $('toggleLogBtn');
        toggleBtn.addEventListener('click', () => {
            state.loggingEnabled = !state.loggingEnabled;
            toggleBtn.setAttribute('aria-pressed', String(state.loggingEnabled));
            toggleBtn.textContent = state.loggingEnabled ? '전역 로깅: 기록 중' : '전역 로깅: 일시정지';
            setStatus(state.loggingEnabled ? '전역 이벤트 로깅을 재개했습니다.' : '이벤트 로깅을 일시정지했습니다.');
        });

        $('clearLogBtn').addEventListener('click', () => {
            state.logCount = 0;
            $('logCountText').textContent = '0건 기록됨';
            $('eventLogBody').innerHTML = '<div class="log-row log-row--empty">로그를 비웠습니다. 키를 눌러 이벤트를 확인하세요.</div>';
        });

        $('bindSpecificTestBtn').addEventListener('click', () => {
            if (state.specificTestCleanup) {
                state.specificTestCleanup();
                state.specificTestCleanup = null;
            }
            const un1 = state.kb.onpress('a', (key, el, detail) => {
                setStatus(`특정 키 리스너 응답: '${key}' (${detail.code}) 눌림`);
            });
            const un2 = state.kb.onpress('s', () => {
                state.kb.mark('s', '#d18b00');
            });
            const un3 = state.kb.onunpress('s', () => {
                state.kb.clearMarks('s');
            });
            state.specificTestCleanup = () => { un1(); un2(); un3(); };

            state.kb.mark(['a', 's'], '#1a4be0');
            setCodePreview("kb.onpress('a', (k, el, d) => ...); kb.onpress('s', () => kb.mark('s', '#d18b00'));");
            setStatus('A키(상태 알림)와 S키(누르는 동안 색상 전환)에 전용 리스너를 바인딩했습니다.');
        });
    }

    // API Reference "Run in Simulator" triggers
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
                        setStatus('모든 키 마킹을 초기화했습니다.');
                        break;
                    case 'click':
                        selectTab('tab-actuate');
                        state.kb.click('space', { pressDelay: 350, triggerEvent: true });
                        setCodePreview("kb.click('space', { pressDelay: 350, triggerEvent: true });");
                        setStatus('Space 키 클릭 효과를 실행했습니다.');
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

    // Section 2: Responsive Sizing Lab & Multi-Panel Aspect Matrix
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
            layout: 'ko',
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
                $('metricRows').textContent = `${m.rows}행 · ${arrowSelect.value}`;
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
            if (val === 'hidden') {
                state.labKb.updateOptions({ hiddenArrow: true });
            } else {
                state.labKb.updateOptions({ hiddenArrow: false, arrowPosition: val });
            }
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

        // Multi-panel matrix (6 simultaneous instances across aspect ratios & KR/EN/JP/ZH layouts)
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
                if (m && el) {
                    el.textContent = `${m.containerWidth}×${m.containerHeight} · ${m.scale.toFixed(2)}×`;
                }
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
