import { fields, fonts, fontFor, groups, hexPattern, validNumber, validateTheme, version } from './tweaker-settings.js';

const storageKey = 'zerna.tweaker.v1';
const devices = { desktop: 'Десктоп', tablet: 'Планшет', phone: 'Телефон' };
const historyLimit = 80;
const presetLimit = 30;

function createEditor() {
    const editor = document.createElement('div');
    editor.className = 'tweaker';
    editor.dataset.device = 'desktop';
    editor.innerHTML = `
        <div class="tweaker__preview"><iframe title="Предпросмотр лендинга «Зерна»"></iframe></div>
        <button class="tweaker__launcher" type="button" aria-expanded="false" aria-controls="tweaker-panel">Настроить дизайн</button>
        <aside class="tweaker__panel" id="tweaker-panel" aria-labelledby="tweaker-title" hidden>
            <header class="tweaker__header">
                <div><span class="tweaker__brand">Зерна / Предпросмотр</span><h2 id="tweaker-title">Настройки дизайна</h2></div>
                <button type="button" data-action="close">Свернуть</button>
            </header>
            <div class="tweaker__scroll">
                <fieldset class="tweaker__devices">
                    <legend>Ширина предпросмотра <output data-width></output></legend>
                    ${Object.entries(devices).map(([key, title]) => `
                        <label><input type="radio" name="tweaker-device" value="${key}" ${key === 'desktop' ? 'checked' : ''}> ${title}</label>
                    `).join('')}
                </fieldset>
                <label class="tweaker__stack">Сравнение
                    <select data-compare>
                        <option value="custom">Мои настройки</option>
                        <option value="original">Исходное оформление</option>
                    </select>
                </label>
                <div class="tweaker__actions">
                    <button type="button" data-action="undo">Отменить</button>
                    <button type="button" data-action="redo">Повторить</button>
                    <button type="button" data-action="reset">Сбросить всё</button>
                </div>
                <p class="tweaker__contrast" role="status" data-contrast hidden></p>
                <fieldset class="tweaker__settings">
                    <legend class="tweaker__sr">Параметры темы</legend>
                    ${groups.map((group, index) => `
                        <details class="tweaker__group" ${index === 0 ? 'open' : ''}>
                            <summary>${group.title}</summary>
                            ${group.sections.map((section) => `
                                <fieldset class="tweaker__section">
                                    <legend>${section.title}</legend>
                                    ${section.fields.map(renderField).join('')}
                                </fieldset>
                            `).join('')}
                        </details>
                    `).join('')}
                </fieldset>
                <details class="tweaker__group">
                    <summary>Пресеты и JSON</summary>
                    <div class="tweaker__section">
                        <label class="tweaker__stack">Сохранённые пресеты
                            <select data-presets><option value="">Выберите пресет</option></select>
                        </label>
                        <form class="tweaker__preset-form">
                            <label class="tweaker__stack">Имя пресета
                                <input type="text" data-preset-name maxlength="48" required placeholder="Например, Тёплый вечер">
                            </label>
                            <button type="submit">Сохранить пресет</button>
                        </form>
                        <div class="tweaker__actions">
                            <button type="button" data-action="export">Экспорт JSON</button>
                            <button type="button" data-action="import">Импорт JSON</button>
                            <input type="file" accept=".json,application/json" data-import hidden>
                        </div>
                    </div>
                </details>
            </div>
            <p class="tweaker__status" data-status role="status"></p>
        </aside>
    `;
    return editor;
}

function renderField(field) {
    const { key, label, type, unit } = field;
    const id = `tweak-${key}`;
    let controls;
    if (type === 'color') {
        controls = `<div class="tweaker__pair">
            <input id="${id}" type="color" data-input="${key}">
            <input type="text" data-input="${key}" aria-label="${label}, HEX" maxlength="7" spellcheck="false" autocomplete="off">
        </div>`;
    } else if (type === 'number') {
        controls = `<div class="tweaker__pair">
            <input id="${id}" type="range" data-input="${key}">
            <input type="number" data-input="${key}" aria-label="${label}, точное значение${unit ? `, ${unit}` : ''}" inputmode="decimal">
            ${unit ? `<span aria-hidden="true">${unit}</span>` : ''}
        </div>`;
    } else if (type === 'font') {
        controls = `<select id="${id}" data-input="${key}" aria-describedby="${id}-weights">
            <option value="">Исходный шрифт</option>
            ${Object.entries(fonts).map(([value, font]) => `<option value="${value}">${font.label}</option>`).join('')}
        </select><small id="${id}-weights" data-weights="${key}"></small>`;
    } else {
        controls = `<input id="${id}" type="checkbox" data-input="${key}">`;
    }
    return `<div class="tweaker__field" data-field="${key}">
        <div class="tweaker__field-head">
            <label for="${id}">${label}${unit ? `, ${unit}` : ''}</label>
            <span data-default>Исходное</span>
            <button type="button" data-reset="${key}" aria-label="Сбросить параметр: ${label}">Сбросить</button>
        </div>
        ${controls}
    </div>`;
}

function readSaved() {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { overrides: {}, presets: [] };
    const data = JSON.parse(raw);
    const overrides = validateTheme(data);
    if (!Array.isArray(data.presets) || data.presets.length > presetLimit) {
        throw new Error('Недопустимый список пресетов.');
    }
    const presets = data.presets.map(({ name, overrides: values }) => {
        if (typeof name !== 'string' || !name.trim() || name.length > 48) throw new Error('Недопустимое имя пресета.');
        return { name, overrides: validateTheme({ version, overrides: values }) };
    });
    return { overrides, presets };
}

function contrastRatio(first, second) {
    const luminance = (hex) => {
        const channels = hex.slice(1).match(/../g).map((channel) => {
            const value = parseInt(channel, 16) / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const a = luminance(first);
    const b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function themeTokens(values) {
    const tokens = new Map();
    for (const [key, value] of Object.entries(values)) {
        const field = fields.get(key);
        if (!field.tokens?.[0]) continue;
        let css = value;
        if (field.type === 'font') css = fonts[value].css;
        if (field.type === 'number') css = `${value}${field.unit}`;
        if (key === 'heroShade') css = value / 100;
        for (const token of field.tokens) tokens.set(`--${token}`, css);
    }
    if (values.noShadow) {
        tokens.set('--theme-shadow', 'none');
    } else if (['shadowX', 'shadowY', 'shadowBlur', 'shadowOpacity'].some((key) => key in values)) {
        const { shadowX = 0, shadowY = 12, shadowBlur = 25, shadowOpacity = 14 } = values;
        tokens.set('--theme-shadow', `${shadowX}px ${shadowY}px ${shadowBlur}px rgb(52 79 63 / ${shadowOpacity}%)`);
    }
    return tokens;
}

export function initTweaker() {
    if (document.querySelector('.tweaker')) return;
    const editor = createEditor();
    const panel = editor.querySelector('.tweaker__panel');
    const launcher = editor.querySelector('.tweaker__launcher');
    const frame = editor.querySelector('iframe');
    const compare = editor.querySelector('[data-compare]');
    const contrast = editor.querySelector('[data-contrast]');
    const status = editor.querySelector('[data-status]');
    const presetsSelect = editor.querySelector('[data-presets]');
    const nameInput = editor.querySelector('[data-preset-name]');
    const fileInput = editor.querySelector('[data-import]');
    const settings = editor.querySelector('.tweaker__settings');
    const controls = new Map([...editor.querySelectorAll('[data-field]')].map((row) => [row.dataset.field, {
        inputs: [...row.querySelectorAll('[data-input]')],
        reset: row.querySelector('[data-reset]'),
        marker: row.querySelector('[data-default]'),
        weights: row.querySelector('[data-weights]'),
    }]));
    const actions = Object.fromEntries(
        [...editor.querySelectorAll('[data-action]')].map((button) => [button.dataset.action, button]),
    );

    let overrides = {};
    let presets = [];
    let sequence = [];
    let cursor = 0;
    let pending = false;
    let saveTimer;
    let applied = new Map();
    let root;

    function announce(message) {
        if (status.textContent !== message) status.textContent = message;
    }

    try {
        ({ overrides, presets } = readSaved());
    } catch {
        announce('Не удалось прочитать сохранённые настройки. Сейчас показана исходная тема.');
    }
    sequence = [overrides];

    function persist() {
        clearTimeout(saveTimer);
        try {
            localStorage.setItem(storageKey, JSON.stringify({ version, overrides, presets }));
        } catch {
            announce('Браузер не сохранил настройки. Скачайте JSON, чтобы сохранить вариант.');
        }
    }

    function scheduleSave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(persist, 280);
    }

    function updateContrast(values) {
        const checks = [
            ['Текст на фоне страницы', values.text ?? '#242620', values.pageBg ?? '#F6F0E3'],
            ['Текст основной кнопки', values.primaryText ?? '#201000', values.primaryBg ?? values.accent ?? '#C9622A'],
        ];
        const warnings = checks.flatMap(([label, fg, bg]) => {
            const ratio = contrastRatio(fg, bg);
            return ratio < 4.5 ? [`${label} — ${ratio.toFixed(2).replace('.', ',')}:1`] : [];
        });
        contrast.hidden = warnings.length === 0;
        const message = warnings.length ? `Низкий контраст · ${warnings.join('. ')}. Рекомендуется от 4,5:1.` : '';
        if (contrast.textContent !== message) contrast.textContent = message;
    }

    function renderPreview() {
        const values = compare.value === 'custom' ? overrides : {};
        const tokens = themeTokens(values);
        if (root) {
            for (const token of applied.keys()) {
                if (!tokens.has(token)) root.style.removeProperty(token);
            }
            for (const [token, value] of tokens) {
                if (applied.get(token) !== value) root.style.setProperty(token, value);
            }
            applied = tokens;
        }
        updateContrast(values);
    }

    function syncControl(key, skip) {
        const field = fields.get(key);
        const { inputs, reset, marker, weights } = controls.get(key);
        const isSet = Object.hasOwn(overrides, key);
        let value = overrides[key] ?? field.initial;
        if (field.type === 'number') {
            const limits = field.fontRole ? fontFor(field.fontRole, overrides) : field;
            const rounded = limits.min + Math.round((value - limits.min) / limits.step) * limits.step;
            value = Math.max(limits.min, Math.min(limits.max, Number(rounded.toFixed(2))));
            for (const input of inputs) {
                input.min = limits.min;
                input.max = limits.max;
                input.step = limits.step;
            }
        }
        if (key === 'primaryBg' && !isSet) value = overrides.accent ?? value;
        if (key === 'secondaryText' && !isSet) value = overrides.text ?? value;
        if (key === 'secondaryBorder' && !isSet) value = overrides.border ?? value;

        for (const input of inputs) {
            if (input === skip) continue;
            input.removeAttribute('aria-invalid');
            if (field.type === 'boolean') input.checked = Boolean(value);
            else input.value = value ?? '';
        }
        if (weights) {
            const font = fontFor(key, overrides);
            weights.textContent = font.step === 300 ? `${font.label} · 400, 700`
                : `${font.label} · ${font.min}–${font.max}, вариативный шрифт`;
        }
        reset.disabled = !isSet;
        marker.hidden = isSet;
    }

    function updateActions() {
        actions.undo.disabled = cursor === 0 && !pending;
        actions.redo.disabled = pending || cursor === sequence.length - 1;
        actions.reset.disabled = Object.keys(overrides).length === 0;
        settings.disabled = compare.value === 'original';
    }

    function sync() {
        for (const key of fields.keys()) syncControl(key);
        updateActions();
        renderPreview();
    }

    function commit() {
        if (!pending) return;
        pending = false;
        const previous = sequence[cursor];
        const keys = Object.keys(overrides);
        if (keys.length !== Object.keys(previous).length || keys.some((key) => overrides[key] !== previous[key])) {
            sequence = [...sequence.slice(0, cursor + 1), overrides].slice(-historyLimit);
            cursor = sequence.length - 1;
        }
        updateActions();
    }

    function replaceTheme(values) {
        commit();
        overrides = { ...values };
        compare.value = 'custom';
        pending = true;
        commit();
        sync();
        scheduleSave();
    }

    function editControl(input) {
        const key = input.dataset.input;
        const field = fields.get(key);
        let value = input.value;
        if (field.type === 'boolean') value = input.checked;
        if (field.type === 'number') {
            value = input.valueAsNumber;
            if (!validNumber(value, field.fontRole ? fontFor(field.fontRole, overrides) : field)) {
                input.setAttribute('aria-invalid', 'true');
                return;
            }
        }
        if (field.type === 'color') {
            if (!hexPattern.test(value)) {
                input.setAttribute('aria-invalid', 'true');
                return;
            }
            value = value.toUpperCase();
        }
        input.removeAttribute('aria-invalid');
        overrides = { ...overrides, [key]: value };
        if (field.type === 'font') {
            if (!value) delete overrides[key];
            const font = fontFor(key, overrides);
            for (const dependent of fields.values()) {
                if (dependent.fontRole !== key) continue;
                if (Object.hasOwn(overrides, dependent.key) && !validNumber(overrides[dependent.key], font)) {
                    const nearest = font.min + Math.round((overrides[dependent.key] - font.min) / font.step) * font.step;
                    overrides[dependent.key] = Math.min(font.max, Math.max(font.min, nearest));
                }
                syncControl(dependent.key);
            }
        }
        pending = true;
        syncControl(key, input);
        if (key === 'accent') syncControl('primaryBg');
        if (key === 'text') syncControl('secondaryText');
        if (key === 'border') syncControl('secondaryBorder');
        renderPreview();
        updateActions();
        scheduleSave();
    }

    function setOpen(open) {
        if (!open) commit();
        panel.hidden = !open;
        launcher.hidden = open;
        launcher.setAttribute('aria-expanded', String(open));
        (open ? actions.close : launcher).focus({ preventScroll: true });
    }

    function syncPresets() {
        presetsSelect.replaceChildren(new Option('Выберите пресет', ''), ...presets.map(
            ({ name }, index) => new Option(name, String(index)),
        ));
    }

    function exportTheme() {
        const content = JSON.stringify({ version, overrides }, null, 2);
        const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'zerna-theme.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        announce('Файл настроек подготовлен.');
    }

    settings.addEventListener('input', (event) => {
        if (event.target.dataset.input) editControl(event.target);
    });
    settings.addEventListener('change', (event) => {
        if (event.target.dataset.input) commit();
    });
    settings.addEventListener('focusout', (event) => {
        const key = event.target.dataset.input;
        if (!key) return;
        if (event.target.hasAttribute('aria-invalid')) {
            const field = fields.get(key);
            const limits = field.fontRole ? fontFor(field.fontRole, overrides) : field;
            announce(field.type === 'color'
                ? 'Введите цвет в формате #RRGGBB. Сохранено последнее рабочее значение.'
                : `Введите число от ${limits.min} до ${limits.max} с шагом ${limits.step}. Сохранено последнее рабочее значение.`);
        }
        syncControl(key);
        commit();
    });
    launcher.addEventListener('click', () => setOpen(true));
    actions.close.addEventListener('click', () => setOpen(false));
    panel.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setOpen(false);
    });
    const switchHistory = (delta) => {
        commit();
        cursor = Math.min(sequence.length - 1, Math.max(0, cursor + delta));
        overrides = sequence[cursor];
        compare.value = 'custom';
        sync();
        scheduleSave();
    };
    actions.undo.addEventListener('click', () => switchHistory(-1));
    actions.redo.addEventListener('click', () => switchHistory(1));
    actions.reset.addEventListener('click', () => {
        replaceTheme({});
        announce('Восстановлено исходное оформление.');
    });
    settings.addEventListener('click', (event) => {
        const key = event.target.dataset.reset;
        if (!key) return;
        const values = { ...overrides };
        delete values[key];
        if (fields.get(key).type === 'font') {
            for (const field of fields.values()) {
                if (field.fontRole === key && !validNumber(values[field.key], fontFor(key, values))) {
                    delete values[field.key];
                }
            }
        }
        replaceTheme(values);
        controls.get(key).inputs[0].focus({ preventScroll: true });
    });
    compare.addEventListener('change', () => {
        commit();
        sync();
    });
    editor.querySelector('.tweaker__devices').addEventListener('change', (event) => {
        if (Object.hasOwn(devices, event.target.value)) editor.dataset.device = event.target.value;
    });
    presetsSelect.addEventListener('change', () => {
        if (presetsSelect.value === '') return;
        const preset = presets[Number(presetsSelect.value)];
        replaceTheme(preset.overrides);
        nameInput.value = preset.name;
        presetsSelect.value = '';
        announce(`Загружен пресет «${preset.name}».`);
    });
    editor.querySelector('.tweaker__preset-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const name = nameInput.value.trim();
        if (!name) return announce('Введите имя пресета.');
        if (presets.some((preset) => preset.name === name)) return announce('Это имя уже занято. Введите другое имя.');
        if (presets.length === presetLimit) return announce('Достигнут предел: 30 пресетов. Вариант можно сохранить в JSON.');
        presets.push({ name, overrides: { ...overrides } });
        syncPresets();
        persist();
        nameInput.value = '';
        announce(`Пресет «${name}» сохранён.`);
    });
    actions.export.addEventListener('click', exportTheme);
    actions.import.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        try {
            if (file.size > 64 * 1024) throw new Error('Выберите JSON размером до 64 КБ.');
            let data;
            try {
                data = JSON.parse(await file.text());
            } catch {
                throw new Error('Проверьте синтаксис JSON и выберите исправленный файл.');
            }
            replaceTheme(validateTheme(data));
            announce('Настройки импортированы.');
        } catch (error) {
            announce(`Импорт не выполнен. ${error.message}`);
        }
    });

    frame.addEventListener('load', () => {
        try {
            root = frame.contentDocument?.documentElement;
            if (!root) throw new Error('Страница открыта вне текущего сайта.');
            for (const link of frame.contentDocument.querySelectorAll('a[href^="https://"]')) {
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
            }
            frame.contentDocument.addEventListener('keydown', (event) => {
                if (event.key === 'Escape' && !panel.hidden) setOpen(false);
            });
            applied = new Map();
            renderPreview();
        } catch {
            announce('Чтобы продолжить настройку, вернитесь к лендингу в окне предпросмотра.');
        }
    });
    const previewUrl = new URL(location.href);
    previewUrl.searchParams.delete('tweaker');
    frame.src = previewUrl.href;
    document.body.replaceChildren(editor);
    const updateWidth = () => {
        editor.querySelector('[data-width]').textContent = `· ${frame.clientWidth} px`;
    };
    new ResizeObserver(updateWidth).observe(frame);
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('../../css/blocks/tweaker.css', import.meta.url);
    document.head.append(style);
    window.addEventListener('pagehide', persist);
    syncPresets();
    sync();
}
