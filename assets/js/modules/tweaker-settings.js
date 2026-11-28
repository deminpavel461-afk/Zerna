const colors = (title, entries) => ({
    title,
    fields: entries.map(([key, label, initial, ...tokens]) => ({
        key, label, initial, tokens, type: 'color',
    })),
});

function number(key, label, token, initial, min, max, step, unit = 'px', fontRole) {
    return { key, label, tokens: [token], initial, min, max, step, unit, fontRole, type: 'number' };
}

function typography(key, title, size, weight, leading, tracking, fontRole) {
    return {
        title,
        fields: [
            number(`${key}Size`, 'Размер', `type-${key}-size`, size, 10, key === 'h1' ? 96 : 72, 1),
            number(`${key}Weight`, 'Насыщенность', `type-${key}-weight`, weight, 200, 1000, 100, '', fontRole),
            number(`${key}Leading`, 'Межстрочный интервал', `type-${key}-leading`, leading, 0.9, 2.4, 0.01, ''),
            number(`${key}Tracking`, 'Межбуквенный интервал', `type-${key}-tracking`, tracking, -3, 6, 0.1),
        ],
    };
}

export const fonts = {
    nunito: { label: 'Nunito', css: 'Nunito, sans-serif', min: 200, max: 1000, step: 100 },
    manrope: { label: 'Manrope', css: 'Manrope, sans-serif', min: 200, max: 800, step: 100 },
    arial: { label: 'Arial', css: 'Arial, sans-serif', min: 400, max: 700, step: 300 },
    georgia: { label: 'Georgia', css: 'Georgia, serif', min: 400, max: 700, step: 300 },
};

export function fontFor(role, values) {
    return fonts[values[role] || (role === 'headingFont' ? 'nunito' : 'manrope')];
}

export const groups = [
    {
        title: 'Цвета',
        sections: [
            colors('Палитра', [
                ['accent', 'Основной акцент', '#C9622A', 'orange'],
                ['accentSecondary', 'Дополнительный акцент', '#2E5040', 'green-dark', 'green'],
                ['pageBg', 'Фон страницы', '#F6F0E3', 'page-bg'],
                ['cardBg', 'Фон карточек', '#FFF9EE', 'card-surface'],
                ['text', 'Основной текст', '#242620', 'ink'],
                ['textSecondary', 'Второстепенный текст', '#494E44', 'subtle'],
                ['link', 'Ссылки', '#242620', 'theme-link'],
                ['border', 'Границы', '#D8D8C7', 'line', 'theme-border'],
                ['focus', 'Рамка фокуса', '#305860', 'outline', 'theme-focus'],
            ]),
            colors('Основные кнопки', [
                ['primaryBg', 'Фон', '#C9622A', 'button-bg'],
                ['primaryText', 'Текст', '#201000', 'button-text'],
                ['primaryBorder', 'Обводка', '#C9622A', 'button-border-color'],
                ['primaryHover', 'Фон при наведении', '#DB793F', 'button-hover-bg'],
                ['primaryHoverText', 'Текст при наведении', '#201000', 'button-hover-text'],
                ['primaryHoverBorder', 'Обводка при наведении', '#DB793F', 'button-hover-border'],
            ]),
            colors('Вторичные кнопки', [
                ['secondaryBg', 'Фон', '#FFF9EE', 'button-light-bg'],
                ['secondaryText', 'Текст', '#242620', 'button-light-text'],
                ['secondaryBorder', 'Обводка', '#D8D8C7', 'button-light-border-color'],
                ['secondaryHover', 'Фон при наведении', '#F3E6D1', 'button-light-hover-bg'],
                ['secondaryHoverText', 'Текст при наведении', '#242620', 'button-light-hover-text'],
                ['secondaryHoverBorder', 'Обводка при наведении', '#D8D8C7', 'button-light-hover-border'],
            ]),
        ],
    },
    {
        title: 'Типографика',
        sections: [
            { title: 'Семейства шрифтов', fields: [
                { key: 'headingFont', label: 'Заголовки', tokens: ['font-display', 'font-benefit-heading'], type: 'font' },
                { key: 'bodyFont', label: 'Основной текст', tokens: ['font-body'], type: 'font' },
            ] },
            typography('h1', 'H1 · Первый экран', 60, 900, 1.07, -2.1, 'headingFont'),
            typography('h2', 'H2 · Заголовки секций', 52, 900, 1.07, -1.8, 'headingFont'),
            typography('h3', 'H3 · Заголовки карточек', 25, 900, 1.07, 0, 'headingFont'),
            typography('paragraph', 'Абзацы', 19, 600, 1.55, 0, 'bodyFont'),
            typography('small', 'Мелкий текст', 13, 800, 1.55, 0, 'bodyFont'),
            { title: 'Кнопки и длина строки', fields: [
                number('buttonTextSize', 'Размер подписи кнопки', 'button-label-size', 15, 12, 24, 1),
                number('buttonTextWeight', 'Насыщенность подписи', 'button-label-weight', 800, 200, 1000, 100, '', 'bodyFont'),
                number('paragraphWidth', 'Максимальная ширина абзаца', 'paragraph-width', 68, 20, 100, 1, 'ch'),
            ] },
        ],
    },
    {
        title: 'Компоненты',
        sections: [
            { title: 'Кнопки', fields: [
                number('buttonRadius', 'Скругление', 'radius-button', 16, 0, 40, 1),
                number('buttonBorder', 'Толщина обводки', 'button-border-width', 1, 0, 6, 1),
                number('buttonPaddingX', 'Отступ по горизонтали', 'button-padding-inline', 20, 2, 32, 1),
                number('buttonPaddingY', 'Отступ по вертикали', 'button-padding-block', 8, 2, 24, 1),
            ] },
            { title: 'Карточки и изображения', fields: [
                number('cardRadius', 'Скругление карточек', 'radius-card', 22, 0, 48, 1),
                number('cardBorder', 'Толщина границ карточек', 'card-border-width', 1, 0, 6, 1),
                number('cardPadding', 'Внутренний отступ карточек', 'card-padding', 20, 0, 36, 1),
                number('imageRadius', 'Скругление изображений', 'image-radius', 32, 0, 60, 1),
            ] },
            { title: 'Поля формы', fields: [
                number('fieldRadius', 'Скругление', 'field-radius', 11, 0, 32, 1),
                number('fieldBorder', 'Толщина границ', 'field-border-width', 1, 0, 5, 1),
                number('fieldPaddingX', 'Отступ по горизонтали', 'field-padding-inline', 12, 0, 24, 1),
                number('fieldPaddingY', 'Отступ по вертикали', 'field-padding-block', 8, 0, 24, 1),
            ] },
            { title: 'Тени', fields: [
                { key: 'noShadow', label: 'Без тени', type: 'boolean' },
                number('shadowX', 'Смещение по горизонтали', null, 0, -24, 24, 1),
                number('shadowY', 'Смещение по вертикали', null, 12, -24, 36, 1),
                number('shadowBlur', 'Размытие', null, 25, 0, 64, 1),
                number('shadowOpacity', 'Непрозрачность', null, 14, 0, 60, 1, '%'),
            ] },
        ],
    },
    {
        title: 'Компоновка',
        sections: [
            { title: 'Размеры страницы', fields: [
                number('containerWidth', 'Максимальная ширина контейнера', 'container-width', 1264, 480, 1392, 8),
                number('gutter', 'Боковые поля', 'layout-gutter', 32, 0, 40, 1),
                number('sectionSpace', 'Вертикальный отступ секций', 'layout-section-space', 56, 0, 120, 1),
                number('gridGap', 'Расстояние в сетке', 'layout-grid-gap', 20, 4, 56, 1),
            ] },
        ],
    },
    {
        title: 'Первый экран и движение',
        sections: [
            { title: 'Фотография и анимация', fields: [
                number('heroShade', 'Затемнение фотографии', 'hero-shade-opacity', 0, 0, 80, 1, '%'),
                number('heroX', 'Позиция фото по горизонтали', 'hero-image-x', 50, 0, 100, 1, '%'),
                number('heroY', 'Позиция фото по вертикали', 'hero-image-y', 50, 0, 100, 1, '%'),
                number('heroZoom', 'Приближение фото', 'hero-image-zoom', 100, 100, 150, 1, '%'),
                number('motionDuration', 'Длительность переходов', 'theme-motion-duration', 320, 0, 1200, 10, 'ms'),
            ] },
        ],
    },
];

export const fields = new Map(
    groups.flatMap(({ sections }) => sections.flatMap(({ fields: rows }) => rows.map((row) => [row.key, row]))),
);

export const version = 1;
export const hexPattern = /^#[\dA-F]{6}$/i;

export function validNumber(value, limits) {
    const offset = (value - limits.min) / limits.step;
    return Number.isFinite(value) && value >= limits.min && value <= limits.max
        && Math.abs(offset - Math.round(offset)) < 1e-6;
}

export function validateTheme(data) {
    if (!data || data.version !== version) throw new Error('Поддерживается только версия JSON 1.');
    const { overrides } = data;
    if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
        throw new Error('Добавьте объект overrides с настройками.');
    }

    for (const [key, value] of Object.entries(overrides)) {
        const field = fields.get(key);
        if (!field) throw new Error(`Неизвестный параметр «${key}».`);
        if (field.type === 'color' && !(typeof value === 'string' && hexPattern.test(value))) {
            throw new Error(`Для «${key}» введите цвет в формате #RRGGBB.`);
        }
        if (field.type === 'font' && (typeof value !== 'string' || !Object.hasOwn(fonts, value))) {
            throw new Error(`Для «${key}» укажите nunito, manrope, arial или georgia.`);
        }
        if (field.type === 'boolean' && typeof value !== 'boolean') {
            throw new Error(`Для «${key}» укажите true или false.`);
        }
    }
    for (const [key, value] of Object.entries(overrides)) {
        const field = fields.get(key);
        if (field.type !== 'number') continue;
        const limits = field.fontRole ? fontFor(field.fontRole, overrides) : field;
        if (!validNumber(value, limits)) {
            throw new Error(`«${key}» должно быть числом от ${limits.min} до ${limits.max} с шагом ${limits.step}.`);
        }
    }
    return { ...overrides };
}
