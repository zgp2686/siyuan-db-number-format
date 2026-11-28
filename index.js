/*!
 * 数据库数字格式 - 构建产物
 * 请修改 src/ 下的源码后运行 node build.mjs，不要直接编辑本文件。
 */
(function () {
"use strict";

const {Menu, Plugin, fetchSyncPost, showMessage} = require("siyuan");

const NF = (function () {
/*!
 * 数据库数字格式 - 格式化核心
 * 与思源原生数字格式键保持一致，便于直接复用原生文案与规则。
 */

const NUMBER_FORMAT_KEYS = [
    "",
    "commas",
    "percent",
    "USD",
    "CNY",
    "EUR",
    "GBP",
    "JPY",
    "RUB",
    "INR",
    "KRW",
    "TRY",
    "CAD",
    "CHF",
    "THB",
    "AUD",
    "HKD",
    "TWD",
    "MOP",
    "SGD",
    "NZD",
    "ILS",
];

/**
 * 货币格式的符号、区域与原生默认小数位。
 * 区域仅用于分组/小数分隔符；符号统一前置，以贴近思源原生格式。
 */
const CURRENCY_FORMATS = {
    USD: {symbol: "$", locale: "en-US", digits: 2},
    CNY: {symbol: "CN¥", locale: "zh-CN", digits: 2},
    EUR: {symbol: "€", locale: "de-DE", digits: 2},
    GBP: {symbol: "£", locale: "en-GB", digits: 2},
    JPY: {symbol: "¥", locale: "ja-JP", digits: 0},
    RUB: {symbol: "₽", locale: "ru-RU", digits: 2},
    INR: {symbol: "₹", locale: "hi-IN", digits: 2},
    KRW: {symbol: "₩", locale: "ko-KR", digits: 0},
    TRY: {symbol: "₺", locale: "tr-TR", digits: 2},
    CAD: {symbol: "CA$", locale: "en-US", digits: 2},
    CHF: {symbol: "CHF", locale: "fr-FR", digits: 2},
    THB: {symbol: "฿", locale: "th-TH", digits: 2},
    AUD: {symbol: "A$", locale: "en-AU", digits: 2},
    HKD: {symbol: "HK$", locale: "en-US", digits: 2},
    TWD: {symbol: "NT$", locale: "zh-TW", digits: 2},
    MOP: {symbol: "MOP$", locale: "zh-TW", digits: 2},
    SGD: {symbol: "S$", locale: "en-US", digits: 2},
    NZD: {symbol: "NZ$", locale: "en-US", digits: 2},
    ILS: {symbol: "ILS₪", locale: "he-IL", digits: 2},
};

const FORMAT_LABELS_ZH = {
    "": "数字",
    commas: "千分位",
    percent: "百分比",
    USD: "美元",
    CNY: "人民币",
    EUR: "欧元",
    GBP: "英镑",
    JPY: "日元",
    RUB: "卢布",
    INR: "卢比",
    KRW: "韩元",
    TRY: "土耳其里拉",
    CAD: "加元",
    CHF: "瑞士法郎",
    THB: "泰铢",
    AUD: "澳元",
    HKD: "港币",
    TWD: "新台币",
    MOP: "澳门元",
    SGD: "新加坡元",
    NZD: "新西兰元",
    ILS: "以色列新谢克尔",
};

/**
 * number：纯数值；bar：条形图；ring：圆形图；rating：星级 / 图标映射。
 */
const DISPLAY_MODES = ["number", "bar", "ring", "rating"];
const VALUE_ALIGNS = ["left", "right"];
const CONDITIONAL_RULE_TYPES = ["lt", "lte", "gt", "gte", "between"];
const ABBR_MODES = ["none", "cn", "en"];
const EMPTY_DISPLAYS = ["none", "dash"];

/** 星级 / 图标映射的内置字形；custom 使用用户输入，siyuan 使用思源原生图标。 */
const ICON_GLYPHS = {
    star: "★",
    dot: "●",
    heart: "♥",
    flame: "🔥",
    check: "✓",
    flag: "⚑",
    custom: "",
    siyuan: "",
};
const ICON_KEYS = Object.keys(ICON_GLYPHS);
/** 兼容旧命名。 */
const RATING_ICONS = ICON_GLYPHS;
const RATING_ICON_KEYS = ICON_KEYS;

/** 大数缩写的进位单位。中文用万 / 亿，英文用 k / M / B。 */
const ABBR_UNITS = {
    cn: [[1e8, "亿"], [1e4, "万"]],
    en: [[1e9, "B"], [1e6, "M"], [1e3, "k"]],
};

const COLORS = {
    green: {labelKey: "colorGreen", fallback: "绿色", value: "#4CAF50", soft: "#E8F5E9"},
    blue: {labelKey: "colorBlue", fallback: "蓝色", value: "#3370FF", soft: "#E8F0FF"},
    cyan: {labelKey: "colorCyan", fallback: "青色", value: "#00B8D9", soft: "#E0F7FA"},
    orange: {labelKey: "colorOrange", fallback: "橙色", value: "#FF8A00", soft: "#FFF3E0"},
    red: {labelKey: "colorRed", fallback: "红色", value: "#F54A45", soft: "#FFEBEE"},
    purple: {labelKey: "colorPurple", fallback: "紫色", value: "#7B61FF", soft: "#F0EDFF"},
    pink: {labelKey: "colorPink", fallback: "粉色", value: "#F5319D", soft: "#FDE7F3"},
    gray: {labelKey: "colorGray", fallback: "灰色", value: "#8F959E", soft: "#F2F3F5"},
    teal: {labelKey: "colorTeal", fallback: "蓝绿色", value: "#14B8A6", soft: "#E6FFFB"},
    indigo: {labelKey: "colorIndigo", fallback: "靛蓝色", value: "#4F46E5", soft: "#EEF0FF"},
    lime: {labelKey: "colorLime", fallback: "黄绿色", value: "#84CC16", soft: "#F4FCE8"},
    amber: {labelKey: "colorAmber", fallback: "琥珀色", value: "#F59E0B", soft: "#FFF7E6"},
    brown: {labelKey: "colorBrown", fallback: "棕色", value: "#A16207", soft: "#FBF3E2"},
    slate: {labelKey: "colorSlate", fallback: "石板灰", value: "#64748B", soft: "#F1F5F9"},
};

const DEFAULT_EXTREMES = Object.freeze({zero: false, max: false, min: false});
const DEFAULT_RATING = Object.freeze({
    max: 5,
    icon: "star",
    custom: "",
    siyuanIcon: "",
});

const DEFAULT_FIELD_CONFIG = Object.freeze({
    format: "",
    decimals: "default",
    display: "number",
    color: "green",
    divisor: 100,
    showValue: true,
    valueAlign: "left",
    signed: false,
    prefix: "",
    suffix: "",
    abbr: "none",
    emptyDisplay: "none",
    extremes: DEFAULT_EXTREMES,
    tooltip: true,
    rating: DEFAULT_RATING,
    conditionalColor: {
        enabled: false,
        rules: [],
        fallbackColor: "gray",
        marker: {enabled: false, threshold: 80},
    },
});

function normalizeFormat(format) {
    return NUMBER_FORMAT_KEYS.includes(format) ? format : "";
}

function normalizeDecimals(value) {
    if (value === "default" || value === "" || value === null || typeof value === "undefined") {
        return "default";
    }
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 && number <= 4 ? number : "default";
}

function normalizeDisplay(value) {
    if (value === "circle") {
        return "ring";
    }
    return DISPLAY_MODES.includes(value) ? value : "number";
}

function normalizeDivisor(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 100;
}

function normalizeAffix(value) {
    if (typeof value !== "string") {
        return "";
    }
    return Array.from(value.trim()).slice(0, 8).join("");
}

function normalizePrefix(value) {
    return normalizeAffix(value);
}

function normalizeSuffix(value) {
    return normalizeAffix(value);
}

function normalizeAbbr(value) {
    return ABBR_MODES.includes(value) ? value : "none";
}

function normalizeEmptyDisplay(value) {
    return value === "dash" ? "dash" : "none";
}

function normalizeExtremes(input) {
    const source = input && typeof input === "object" ? input : {};
    return {
        zero: source.zero === true,
        max: source.max === true,
        min: source.min === true,
    };
}

function normalizeRating(input) {
    const source = input && typeof input === "object" ? input : {};
    const max = Math.round(Number(source.max));
    return {
        max: Number.isFinite(max) && max >= 1 && max <= 10 ? max : 5,
        ...normalizeIcon(source, "star"),
    };
}

/**
 * 统一的图标选择结构：内置字形 / 自定义字符 / 思源原生 icon。
 */
function normalizeIcon(input, fallback = "star") {
    const source = input && typeof input === "object" ? input : {};
    const icon = ICON_KEYS.includes(source.icon) ? source.icon : fallback;
    return {
        icon,
        custom: typeof source.custom === "string"
            ? Array.from(source.custom.trim()).slice(0, 2).join("")
            : "",
        siyuanIcon: typeof source.siyuanIcon === "string"
            ? source.siyuanIcon.trim().replace(/^#/, "").slice(0, 64)
            : "",
    };
}

/** 是否使用思源原生图标（由插件渲染成 <svg><use>）。 */
function isSiyuanIcon(input) {
    return normalizeIcon(input).icon === "siyuan";
}

/** 内置图标字形；原生图标返回空字符串，交给调用方渲染 SVG。 */
function resolveIconGlyph(input, fallback = "★") {
    const normalized = normalizeIcon(input);
    if (normalized.icon === "siyuan") {
        return "";
    }
    if (normalized.icon === "custom") {
        return normalized.custom || fallback;
    }
    return ICON_GLYPHS[normalized.icon] || fallback;
}

/** 兼容旧命名。 */
function resolveRatingGlyph(rating) {
    return resolveIconGlyph(rating, "★");
}

/** 达标标记：开关、阈值与图标。 */
function normalizeMarker(input) {
    const source = input && typeof input === "object" ? input : {};
    const threshold = Number(source.threshold);
    return {
        enabled: source.enabled === true,
        threshold: Number.isFinite(threshold) ? threshold : 80,
        ...normalizeIcon(source, "check"),
    };
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function isHexColor(value) {
    return typeof value === "string" && HEX_COLOR.test(value);
}

function normalizeColor(value) {
    if (Object.prototype.hasOwnProperty.call(COLORS, value)) {
        return value;
    }
    if (isHexColor(value)) {
        return value.toLowerCase();
    }
    return "green";
}

/**
 * 把预设色或自定义十六进制色统一成可渲染的结构。
 */
function resolveColor(value) {
    const key = normalizeColor(value);
    if (COLORS[key]) {
        return {key, ...COLORS[key], custom: false};
    }
    return {
        key,
        labelKey: "colorCustom",
        fallback: key,
        value: key,
        soft: `${key}1A`,
        custom: true,
    };
}

function contrastText(hexColor) {
    const color = normalizeColor(hexColor);
    if (!isHexColor(color)) {
        return "#ffffff";
    }
    const red = parseInt(color.slice(1, 3), 16);
    const green = parseInt(color.slice(3, 5), 16);
    const blue = parseInt(color.slice(5, 7), 16);
    const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
    return luminance > 0.5 ? "#1f2329" : "#ffffff";
}

function normalizeValueAlign(value) {
    return value === "right" ? "right" : "left";
}

function normalizeConditionalRule(input, index = 0) {
    const source = input && typeof input === "object" ? input : {};
    const type = CONDITIONAL_RULE_TYPES.includes(source.type) ? source.type : "between";
    const value = Number(source.value);
    const from = Number(source.from);
    const to = Number(source.to);
    return {
        id: source.id || `rule-${index + 1}`,
        type,
        value: Number.isFinite(value) ? value : 0,
        from: Number.isFinite(from) ? from : 0,
        to: Number.isFinite(to) ? to : 100,
        color: normalizeColor(source.color),
    };
}

function normalizeConditionalColor(input) {
    const source = input && typeof input === "object" ? input : {};
    return {
        enabled: source.enabled === true,
        rules: Array.isArray(source.rules)
            ? source.rules.map((rule, index) => normalizeConditionalRule(rule, index))
            : [],
        fallbackColor: normalizeColor(source.fallbackColor || "gray"),
        marker: normalizeMarker(source.marker),
    };
}

function matchConditionalRule(value, rule) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return false;
    }
    const normalized = normalizeConditionalRule(rule);
    switch (normalized.type) {
        case "lt":
            return number < normalized.value;
        case "lte":
            return number <= normalized.value;
        case "gt":
            return number > normalized.value;
        case "gte":
            return number >= normalized.value;
        case "between":
            return number >= Math.min(normalized.from, normalized.to) &&
                number <= Math.max(normalized.from, normalized.to);
        default:
            return false;
    }
}

/**
 * 条件着色优先于固定颜色；未命中任何区间时使用兜底颜色。
 */
function resolveFieldColor(config, value) {
    const source = config && typeof config === "object" ? config : {};
    const conditional = normalizeConditionalColor(source.conditionalColor);
    if (conditional.enabled) {
        const matched = conditional.rules.find((rule) => matchConditionalRule(value, rule));
        return resolveColor(matched ? matched.color : conditional.fallbackColor);
    }
    return resolveColor(source.color);
}

function isMarkerAchieved(config, value) {
    const conditional = normalizeConditionalColor(config?.conditionalColor);
    if (!conditional.enabled || !conditional.marker.enabled) {
        return false;
    }
    const number = Number(value);
    return Number.isFinite(number) && number >= conditional.marker.threshold;
}

/**
 * 将旧的/不完整的字段配置合并成稳定结构。
 * 兼容早期实验版本使用的 displayMode / divide 字段。
 */
function normalizeFieldConfig(input) {
    const source = input && typeof input === "object" ? input : {};
    return {
        format: normalizeFormat(source.format),
        decimals: normalizeDecimals(source.decimals),
        display: normalizeDisplay(source.display || source.displayMode),
        color: normalizeColor(source.color),
        divisor: normalizeDivisor(source.divisor ?? source.divide),
        showValue: source.showValue !== false,
        valueAlign: normalizeValueAlign(source.valueAlign),
        signed: source.signed === true,
        prefix: normalizePrefix(source.prefix),
        suffix: normalizeSuffix(source.suffix),
        abbr: normalizeAbbr(source.abbr),
        emptyDisplay: normalizeEmptyDisplay(source.emptyDisplay),
        extremes: normalizeExtremes(source.extremes),
        tooltip: source.tooltip !== false,
        rating: normalizeRating(source.rating),
        conditionalColor: normalizeConditionalColor(source.conditionalColor),
    };
}

/** 是否是「纯数字 + 默认格式」，可直接沿用思源原生文本。 */
function isPlainNumberConfig(config) {
    const source = config && typeof config === "object" ? config : {};
    return normalizeDisplay(source.display) === "number" &&
        normalizeFormat(source.format) === "" &&
        normalizeDecimals(source.decimals) === "default" &&
        normalizePrefix(source.prefix) === "" &&
        normalizeSuffix(source.suffix) === "" &&
        normalizeAbbr(source.abbr) === "none" &&
        !normalizeExtremes(source.extremes).zero &&
        !normalizeExtremes(source.extremes).max &&
        !normalizeExtremes(source.extremes).min;
}

function formatFraction(value, digits, locale = "en-US", grouping = false) {
    if (digits === "default") {
        return new Intl.NumberFormat(locale, {
            useGrouping: grouping,
            minimumFractionDigits: 0,
            maximumFractionDigits: 6,
        }).format(value);
    }
    return new Intl.NumberFormat(locale, {
        useGrouping: grouping,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(value);
}

/** 缩写后的紧凑数字：最多 2 位小数并去掉末尾 0，例如 1.28 / 12.8 / 128。 */
function formatCompact(value) {
    return new Intl.NumberFormat("en-US", {
        useGrouping: false,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value);
}

/**
 * 大数缩写：12,800 → 1.28万 / 12.8k；1.28亿 / 1.28M。
 * 小数位为默认时最多保留 2 位并去掉末尾 0。
 */
function abbreviateNumber(value, mode = "none") {
    const units = ABBR_UNITS[mode];
    const number = Number(value);
    if (!units || !Number.isFinite(number)) {
        return null;
    }
    const abs = Math.abs(number);
    for (const [base, unit] of units) {
        if (abs >= base) {
            return {
                value: number / base,
                unit,
                base,
            };
        }
    }
    return null;
}

/**
 * 按思源原生规则格式化数字，并叠加插件的前缀 / 后缀 / 大数缩写。
 * - 默认小数位：数字不补零；千分位最多 6 位；百分比最多 2 位；货币使用各自默认位数
 * - 指定小数位：0-4 位固定
 * - 百分比与思源一致，会先乘以 100
 * - 百分比格式不参与大数缩写，避免 12,800% 被缩成 1.28万%
 */
function formatNumber(value, format = "", decimals = "default", options = {}) {
    if (typeof value === "string") {
        value = Number(value);
    }
    if (!Number.isFinite(value)) {
        return "";
    }

    const key = normalizeFormat(format);
    const digits = normalizeDecimals(decimals);
    const abbr = normalizeAbbr(options.abbr);
    const prefix = normalizePrefix(options.prefix);
    const suffix = normalizeSuffix(options.suffix);
    const abbreviated = key === "percent" ? null : abbreviateNumber(value, abbr);
    const shown = abbreviated ? abbreviated.value : value;
    const unit = abbreviated ? abbreviated.unit : "";

    let text;
    if (key === "percent") {
        const percentValue = value * 100;
        text = new Intl.NumberFormat("en-US", {
            useGrouping: false,
            minimumFractionDigits: digits === "default" ? 0 : digits,
            maximumFractionDigits: digits === "default" ? 2 : digits,
        }).format(percentValue) + "%";
    } else if (abbreviated) {
        // 缩写与小数位设置解耦：始终最多 2 位小数，避免「0 位」把 1.28万 压成 1万。
        text = formatCompact(shown);
        if (CURRENCY_FORMATS[key]) {
            text = `${CURRENCY_FORMATS[key].symbol}${text}`;
        }
    } else if (key === "commas") {
        text = formatFraction(shown, digits, "en-US", true);
    } else if (CURRENCY_FORMATS[key]) {
        const currency = CURRENCY_FORMATS[key];
        const fractionDigits = digits === "default" ? currency.digits : digits;
        const formatted = new Intl.NumberFormat(currency.locale, {
            useGrouping: true,
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
        }).format(shown);
        text = `${currency.symbol}${formatted}`;
    } else if (digits === "default") {
        text = String(value);
    } else {
        text = shown.toFixed(digits);
    }

    return `${prefix}${text}${unit}${suffix}`;
}

/** 悬停详情里的原始数值：不做前缀/后缀，最多 4 位小数。 */
function formatRawValue(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return "";
    }
    return new Intl.NumberFormat("en-US", {
        useGrouping: true,
        maximumFractionDigits: 4,
    }).format(number);
}

function getFormatLabel(format, languages = {}) {
    const key = normalizeFormat(format);
    if (key === "") {
        return languages.numberFormatNone || FORMAT_LABELS_ZH[""];
    }
    return languages[`numberFormat${key}`] || FORMAT_LABELS_ZH[key] || key;
}

/**
 * 计算图形进度。负值不绘制，超过分母时封顶为 100%。
 */
function computeRatio(value, divisor) {
    const number = Number(value);
    const denominator = normalizeDivisor(divisor);
    if (!Number.isFinite(number) || number <= 0) {
        return 0;
    }
    return Math.min(number / denominator, 1);
}

/**
 * 条形图几何。普通模式总是从左向右；双向模式将零放在中线，
 * 正值向右、负值向左，单侧最大占轨道一半。
 */
function computeBarGeometry(value, divisor, signed = false) {
    const number = Number(value);
    const denominator = normalizeDivisor(divisor);
    const magnitude = Number.isFinite(number) ? Math.min(Math.abs(number) / denominator, 1) : 0;
    if (signed) {
        return {
            ratio: magnitude,
            direction: number < 0 ? "negative" : "positive",
            widthPercent: magnitude * 50,
            signed: true,
        };
    }
    return {
        ratio: number > 0 ? magnitude : 0,
        direction: number < 0 ? "negative" : "positive",
        widthPercent: number > 0 ? magnitude * 100 : 0,
        signed: false,
    };
}

/**
 * 星级映射：把数值换算成 0..max 的连续星数，例如分母 5、值 4 → 4 颗星。
 */
function computeRatingFill(value, divisor, max = 5) {
    const number = Number(value);
    const denominator = normalizeDivisor(divisor);
    const total = normalizeRating({max}).max;
    if (!Number.isFinite(number)) {
        return {filled: 0, total};
    }
    return {
        filled: Math.max(0, Math.min(total, (number / denominator) * total)),
        total,
    };
}

/**
 * 列内统计，供悬停详情和极值标注使用。
 */
function computeColumnStats(values) {
    const list = Array.from(values || []).map(Number).filter((item) => Number.isFinite(item));
    if (list.length === 0) {
        return {count: 0, max: 0, min: 0, sum: 0};
    }
    let max = list[0];
    let min = list[0];
    let sum = 0;
    list.forEach((item) => {
        if (item > max) {
            max = item;
        }
        if (item < min) {
            min = item;
        }
        sum += item;
    });
    return {count: list.length, max, min, sum};
}

/**
 * 并列同名次（competition ranking）：排名 = 1 + 比它大的个数。
 */
function computeRank(value, values) {
    const number = Number(value);
    const list = Array.from(values || []).map(Number).filter((item) => Number.isFinite(item));
    if (!Number.isFinite(number) || list.length === 0) {
        return 0;
    }
    let rank = 1;
    list.forEach((item) => {
        if (item > number) {
            rank += 1;
        }
    });
    return rank;
}


return {ABBR_MODES, COLORS, CONDITIONAL_RULE_TYPES, DEFAULT_EXTREMES, DEFAULT_FIELD_CONFIG, DEFAULT_RATING, DISPLAY_MODES, EMPTY_DISPLAYS, FORMAT_LABELS_ZH, NUMBER_FORMAT_KEYS, CURRENCY_FORMATS, ICON_GLYPHS, ICON_KEYS, RATING_ICONS, RATING_ICON_KEYS, VALUE_ALIGNS, abbreviateNumber, computeBarGeometry, computeColumnStats, computeRank, computeRatio, computeRatingFill, contrastText, formatNumber, formatRawValue, getFormatLabel, isHexColor, isMarkerAchieved, isPlainNumberConfig, isSiyuanIcon, matchConditionalRule, normalizeAbbr, normalizeColor, normalizeConditionalColor, normalizeConditionalRule, normalizeDecimals, normalizeDisplay, normalizeDivisor, normalizeEmptyDisplay, normalizeExtremes, normalizeFieldConfig, normalizeFormat, normalizeIcon, normalizeMarker, normalizePrefix, normalizeRating, normalizeSuffix, normalizeValueAlign, resolveColor, resolveFieldColor, resolveIconGlyph, resolveRatingGlyph};
})();

const {ABBR_MODES, COLORS, CONDITIONAL_RULE_TYPES, DEFAULT_EXTREMES, DEFAULT_FIELD_CONFIG, DEFAULT_RATING, DISPLAY_MODES, EMPTY_DISPLAYS, FORMAT_LABELS_ZH, NUMBER_FORMAT_KEYS, CURRENCY_FORMATS, ICON_GLYPHS, ICON_KEYS, RATING_ICONS, RATING_ICON_KEYS, VALUE_ALIGNS, abbreviateNumber, computeBarGeometry, computeColumnStats, computeRank, computeRatio, computeRatingFill, contrastText, formatNumber, formatRawValue, getFormatLabel, isHexColor, isMarkerAchieved, isPlainNumberConfig, isSiyuanIcon, matchConditionalRule, normalizeAbbr, normalizeColor, normalizeConditionalColor, normalizeConditionalRule, normalizeDecimals, normalizeDisplay, normalizeDivisor, normalizeEmptyDisplay, normalizeExtremes, normalizeFieldConfig, normalizeFormat, normalizeIcon, normalizeMarker, normalizePrefix, normalizeRating, normalizeSuffix, normalizeValueAlign, resolveColor, resolveFieldColor, resolveIconGlyph, resolveRatingGlyph} = NF;

const STORAGE_NAME = "field-config";
const DATA_VERSION = 2;
const PANEL_ID = "nfx-number-format-panel";
const MENU_ITEM_ID = "nfx-header-menu-item";
const CELL_CLASS = "nfx-cell";
const VISUAL_CLASS = "nfx-visual";

const SVG_ICON = (name, className = "nfx-icon") =>
    `<svg class="${className}" aria-hidden="true"><use xlink:href="#${name}"></use></svg>`;

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
})[char]);

const NATIVE_ICON_FALLBACKS = [
    "iconStar", "iconHeart", "iconFire", "iconFlag", "iconCheck", "iconClose",
    "iconThumbUp", "iconRank", "iconSparkles", "iconSun", "iconMoon", "iconLight",
    "iconTag", "iconUser", "iconUsers", "iconCalendar", "iconClock", "iconFocus",
    "iconCup", "iconMedal", "iconProject", "iconSettings", "iconEye", "iconLock",
    "iconBookmark", "iconFavorite", "iconLike", "iconArrowUp", "iconArrowDown",
    "iconTrendingUp", "iconTrendingDown", "iconChart", "iconDashboard", "iconTarget",
    "iconAward", "iconCertificate", "iconLightbulb", "iconBell", "iconPin", "iconMapPin",
    "iconSpeed", "iconPulse", "iconGauge", "iconThermometer", "iconBattery", "iconSignal",
];

const nativeIconSvg = (iconId, className = "nfx-siyuan-icon") => {
    const id = String(iconId || "").replace(/^#/, "").trim();
    if (!id) {
        return "";
    }
    return `<svg class="${className}" aria-hidden="true"><use xlink:href="#${escapeHtml(id)}"></use></svg>`;
};

class DbNumberFormatPlugin extends Plugin {
    config = {version: DATA_VERSION, fields: {}};
    _observer = null;
    _avResizeObserver = null;
    _cellResizeObserver = null;
    _observedAvs = new WeakSet();
    _observedCells = new WeakSet();
    _scanTimer = 0;
    _saveTimer = 0;
    _dirty = false;
    _destroyed = false;
    _rendering = false;
    _activeHeader = null;
    _panel = null;
    _scrim = null;
    _panelState = null;
    _panelReturnFocus = null;
    _submenu = null;
    _submenuAnchor = null;
    _submenuKind = "";
    _submenuContext = null;
    _ruleSeq = 0;
    _nativeSyncTimer = 0;
    _nativeWriteUntil = 0;
    _tooltip = null;
    _tooltipCell = null;
    _tooltipTimer = 0;
    _collapsedSections = new Set(["fallback", "tooltip"]);
    _siyuanIconCache = null;

    async onload() {
        await this._loadConfig();
        this._installObservers();

        this.eventBus.on("common-menu-open", this._onCommonMenuOpen);
        this.eventBus.on("common-menu-closed", this._onCommonMenuClosed);
        this.eventBus.on("loaded-protyle-static", this._onProtyleLoaded);
        this.eventBus.on("loaded-protyle-dynamic", this._onProtyleLoaded);
        this.eventBus.on("switch-protyle", this._onProtyleLoaded);
        this.eventBus.on("ws-main", this._onWsMain);

        this.addCommand({
            langKey: "openFieldFormat",
            langText: this._t("commandOpen", "数字格式：选择字段"),
            hotkey: "",
            callback: () => this._openFieldPicker(),
        });

        this._scheduleScan();
    }

    async onLayoutReady() {
        this._scheduleScan();
        this._scheduleNativeSync();
    }

    async onDataChanged() {
        await this._loadConfig(true);
        this._renderAll();
        if (this._panelState) {
            this._panelState.config = this._readFieldConfig(this._panelState.avId, this._panelState.colId)
                || normalizeFieldConfig(DEFAULT_FIELD_CONFIG);
            this._renderPanelState();
        }
    }

    async onunload() {
        this._destroyed = true;
        if (this._saveTimer) {
            clearTimeout(this._saveTimer);
            this._saveTimer = 0;
        }
        await this._flushSave().catch(() => {
        });

        this._observer?.disconnect();
        this._observer = null;
        this._avResizeObserver?.disconnect();
        this._avResizeObserver = null;
        this._cellResizeObserver?.disconnect();
        this._cellResizeObserver = null;
        this.eventBus.off("common-menu-open", this._onCommonMenuOpen);
        this.eventBus.off("common-menu-closed", this._onCommonMenuClosed);
        this.eventBus.off("loaded-protyle-static", this._onProtyleLoaded);
        this.eventBus.off("loaded-protyle-dynamic", this._onProtyleLoaded);
        this.eventBus.off("switch-protyle", this._onProtyleLoaded);
        this.eventBus.off("ws-main", this._onWsMain);
        if (this._nativeSyncTimer) {
            clearTimeout(this._nativeSyncTimer);
            this._nativeSyncTimer = 0;
        }

        document.removeEventListener("pointerdown", this._onAnyPointerDown, true);
        document.removeEventListener("contextmenu", this._onAnyPointerDown, true);
        document.removeEventListener("keydown", this._onDocumentKeyDown, true);
        document.removeEventListener("pointerover", this._onCellPointerOver, true);
        document.removeEventListener("pointerout", this._onCellPointerOut, true);
        this._destroyTooltip();
        this._closePanel(false);
        document.querySelector(`#${MENU_ITEM_ID}`)?.remove();
        document.querySelectorAll(".nfx-visual, .nfx-sizer").forEach((element) => element.remove());
        document.querySelectorAll("." + CELL_CLASS).forEach((element) => {
            element.classList.remove(CELL_CLASS, "nfx-editing", "nfx-cell--ring");
        });
    }

    _t(key, fallback) {
        return this.i18n?.[key] || fallback;
    }

    _languages() {
        return window.siyuan?.languages || {};
    }

    _fieldKey(avId, colId) {
        return `${avId}::${colId}`;
    }

    async _loadConfig(silent = false) {
        let saved;
        try {
            saved = await this.loadData(STORAGE_NAME);
        } catch (error) {
            if (!silent) {
                console.warn("[db-number-bar] load config failed", error);
            }
            saved = "";
        }

        const fields = {};
        if (saved && typeof saved === "object" && saved.fields && typeof saved.fields === "object") {
            Object.entries(saved.fields).forEach(([key, value]) => {
                if (!key || !value || typeof value !== "object") {
                    return;
                }
                fields[key] = normalizeFieldConfig(value);
            });
        }
        this.config = {version: DATA_VERSION, fields};
        this.data[STORAGE_NAME] = this.config;
    }

    _readFieldConfig(avId, colId) {
        const raw = this.config.fields[this._fieldKey(avId, colId)];
        return raw ? normalizeFieldConfig(raw) : null;
    }

    _writeFieldConfig(avId, colId, config) {
        this.config.fields[this._fieldKey(avId, colId)] = normalizeFieldConfig(config);
        this._dirty = true;
        this.data[STORAGE_NAME] = this.config;
        this._queueSave();
    }

    _deleteFieldConfig(avId, colId) {
        const key = this._fieldKey(avId, colId);
        if (!Object.prototype.hasOwnProperty.call(this.config.fields, key)) {
            return;
        }
        delete this.config.fields[key];
        this._dirty = true;
        this.data[STORAGE_NAME] = this.config;
        this._queueSave();
    }

    _queueSave() {
        if (this._destroyed) {
            return;
        }
        if (this._saveTimer) {
            clearTimeout(this._saveTimer);
        }
        this._saveTimer = window.setTimeout(() => {
            this._saveTimer = 0;
            void this._flushSave();
        }, 260);
    }

    async _flushSave() {
        if (!this._dirty) {
            return;
        }
        this._dirty = false;
        try {
            const response = await this.saveData(STORAGE_NAME, this.config);
            if (response && response.code && response.code !== 0) {
                throw new Error(response.msg || `saveData code ${response.code}`);
            }
        } catch (error) {
            this._dirty = true;
            console.error("[db-number-bar] save config failed", error);
            showMessage(this._t("saveFailed", "数字格式配置保存失败"), 5000, "error");
        }
    }

    _installObservers() {
        this._observer = new MutationObserver(() => {
            if (!this._destroyed) {
                this._scheduleScan();
            }
        });
        this._observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ["data-content", "data-dtype", "data-col-id", "data-av-id"],
        });

        this._avResizeObserver = new ResizeObserver(() => {
            if (!this._destroyed) {
                this._scheduleScan();
            }
        });
        this._cellResizeObserver = new ResizeObserver(() => {
            if (!this._destroyed) {
                this._scheduleScan();
            }
        });

        document.addEventListener("pointerdown", this._onAnyPointerDown, true);
        document.addEventListener("contextmenu", this._onAnyPointerDown, true);
        document.addEventListener("keydown", this._onDocumentKeyDown, true);
        document.addEventListener("pointerover", this._onCellPointerOver, true);
        document.addEventListener("pointerout", this._onCellPointerOut, true);
    }

    _scheduleScan() {
        if (this._destroyed || this._scanTimer) {
            return;
        }
        this._scanTimer = window.setTimeout(() => {
            this._scanTimer = 0;
            this._renderAll();
        }, 60);
    }

    _renderAll() {
        if (this._destroyed) {
            return;
        }
        this._rendering = true;
        try {
            const avs = document.querySelectorAll(".av[data-av-type]");
            avs.forEach((av) => {
                if (!this._observedAvs.has(av)) {
                    this._observedAvs.add(av);
                    this._avResizeObserver?.observe(av);
                }
            });
            const cells = this._collectNumberCells();

            // 先按「视图 + 字段」收集列内数值，供悬停详情和极值标注使用。
            // 以视图元素为键，避免同一个数据库的不同视图互相计入统计。
            const buckets = new Map();
            cells.forEach((cell) => {
                const av = cell.closest(".av");
                const colId = cell.getAttribute("data-col-id") || cell.getAttribute("data-field-id");
                const value = this._readCellValue(cell);
                if (!av || !colId || value === null) {
                    return;
                }
                if (!buckets.has(av)) {
                    buckets.set(av, new Map());
                }
                const byColumn = buckets.get(av);
                if (!byColumn.has(colId)) {
                    byColumn.set(colId, []);
                }
                byColumn.get(colId).push(value);
            });
            const stats = new Map();
            buckets.forEach((byColumn, av) => {
                const viewStats = new Map();
                byColumn.forEach((list, colId) => {
                    const unique = Array.from(new Set(list));
                    viewStats.set(colId, {
                        ...computeColumnStats(unique),
                        count: list.length,
                        values: unique,
                    });
                });
                stats.set(av, viewStats);
            });

            cells.forEach((cell) => {
                if (!this._observedCells.has(cell)) {
                    this._observedCells.add(cell);
                    this._cellResizeObserver?.observe(cell);
                }
                try {
                    this._renderCell(cell, stats);
                } catch (error) {
                    console.warn("[db-number-bar] render cell failed", error);
                }
            });
        } finally {
            this._rendering = false;
        }
    }

    /**
     * 表格、列表、画廊、看板共用同一套单元格结构；日历视图暂不渲染。
     */
    _collectNumberCells() {
        const nodes = document.querySelectorAll('.av[data-av-type] .av__cell[data-dtype="number"]');
        const cells = [];
        nodes.forEach((cell) => {
            if (cell.closest('.av[data-av-type="calendar"]')) {
                return;
            }
            if (cell.classList.contains("av__cell--header")) {
                return;
            }
            if (cell.closest(".av__row--header, .av__row--footer, .av__row--util")) {
                return;
            }
            cells.push(cell);
        });
        return cells;
    }

    _readCellValue(cell) {
        const textElement = cell.querySelector(":scope > .av__celltext");
        if (!textElement) {
            return null;
        }
        const rawContent = textElement.getAttribute("data-content");
        const rawText = (rawContent ?? textElement.textContent ?? "").trim();
        if (!rawText) {
            return null;
        }
        const value = Number(String(rawText).replace(/,/g, ""));
        return Number.isFinite(value) ? value : null;
    }

    _renderCell(cell, stats) {
        const avId = cell.closest(".av")?.getAttribute("data-av-id");
        const colId = cell.getAttribute("data-col-id") || cell.getAttribute("data-field-id");
        if (!avId || !colId) {
            this._clearCell(cell);
            return;
        }

        const config = this._readFieldConfig(avId, colId);
        if (!config) {
            // 没有配置的字段保持原生渲染。
            this._clearCell(cell);
            return;
        }

        const textElement = cell.querySelector(":scope > .av__celltext");
        if (!textElement) {
            this._clearCell(cell);
            return;
        }

        const editing = Boolean(cell.querySelector("input, textarea, [contenteditable='true']"));
        if (editing) {
            this._clearCell(cell);
            return;
        }

        const value = this._readCellValue(cell);
        if (value === null) {
            this._renderEmpty(cell, config);
            return;
        }
        if (isPlainNumberConfig(config)) {
            // 纯数字 + 默认格式时直接使用思源原生文本，避免无意义的覆盖层。
            this._clearCell(cell);
            return;
        }
        cell.classList.add(CELL_CLASS);
        cell.classList.remove("nfx-editing");

        const column = stats?.get(cell.closest(".av"))?.get(colId);
        const columnValues = column?.values || [];
        const columnMax = column ? column.max : value;
        const columnMin = column ? column.min : value;
        const columnCount = column?.count || 1;
        const rank = computeRank(value, columnValues);
        const extremes = config.extremes || {};
        const isZero = extremes.zero === true && value === 0;
        const isMax = extremes.max === true && columnMax !== columnMin && value === columnMax;
        const isMin = extremes.min === true && columnMax !== columnMin && value === columnMin;

        const color = resolveFieldColor(config, value);
        const label = formatNumber(value, config.format, config.decimals, {
            prefix: config.prefix,
            suffix: config.suffix,
            abbr: config.abbr,
        });
        const ratio = computeRatio(value, config.divisor);
        const barGeometry = computeBarGeometry(value, config.divisor, config.signed === true);
        const barWidth = barGeometry.widthPercent.toFixed(3);
        const percentLabel = `${config.signed && value < 0 ? "-" : ""}${Number((barGeometry.ratio * 100).toFixed(1))}%`;
        const showValue = config.showValue !== false;
        const valueAlign = config.valueAlign === "right" ? "right" : "left";
        const achieved = isMarkerAchieved(config, value);
        const markerConfig = config.conditionalColor?.marker || {};
        const markerHtml = achieved
            ? `<span class="nfx-marker" style="--nfx-marker-bg:${color.value};--nfx-marker-fg:${contrastText(color.value)}" title="${escapeHtml(this._t("achieved", "已达标"))}">${this._iconInnerHtml(markerConfig, "✓")}</span>`
            : "";
        const numberClass = [
            "nfx-num",
            isMax ? "nfx-num--max" : "",
            isMin ? "nfx-num--min" : "",
            isZero ? "nfx-num--zero" : "",
        ].filter(Boolean).join(" ");
        const labelHtml = `<span class="${numberClass}">${escapeHtml(label)}</span>`;
        const cellWidth = Math.max(1, Math.round(cell.getBoundingClientRect().width));
        const compact = cellWidth < 80;
        const renderValue = (showValue || isZero) && !compact;
        const renderMarker = achieved && !compact;
        const renderMarkerHtml = renderMarker ? markerHtml : "";
        const tooltipEnabled = config.tooltip !== false && config.display !== "number";
        const tooltipData = tooltipEnabled ? {
            raw: formatRawValue(value),
            percent: `${Number(((value / config.divisor) * 100).toFixed(1))}%`,
            ofMax: columnMax > 0 ? `${Math.round((value / columnMax) * 100)}%` : "—",
            rank: `${rank || 1} / ${columnCount}`,
        } : null;
        let contentHeight = 0;
        let ringSize = 0;
        let stacked = false;

        const signature = [
            config.display,
            config.format,
            config.decimals,
            config.prefix,
            config.suffix,
            config.abbr,
            color.value,
            config.divisor,
            showValue,
            valueAlign,
            config.signed === true,
            achieved,
            compact,
            label,
            barWidth,
            barGeometry.direction,
            cellWidth,
            isMax,
            isMin,
            isZero,
            columnMax,
            columnMin,
            columnCount,
            rank,
            config.rating?.max,
            config.rating?.icon,
            config.rating?.custom,
            config.rating?.siyuanIcon,
            markerConfig.icon,
            markerConfig.custom,
            markerConfig.siyuanIcon,
            tooltipEnabled,
        ].join("|");

        const existing = cell.querySelector(`:scope > .${VISUAL_CLASS}`);
        if (existing?.getAttribute("data-signature") === signature) {
            return;
        }
        existing?.remove();
        cell.querySelector(":scope > .nfx-sizer")?.remove();
        if (this._tooltipCell === cell) {
            this._hideTooltip();
        }

        let visual;
        if (config.display === "bar") {
            const signed = config.signed === true;
            const zeroTick = isZero ? '<span class="nfx-bar-tick"></span>' : "";
            visual = document.createElement("span");
            visual.className = `${VISUAL_CLASS} nfx-visual--bar nfx-align-${valueAlign}${compact ? " nfx-visual--compact" : ""}`;
            const track = `
                <span class="nfx-bar-track${signed ? " nfx-bar-track--signed" : ""}">
                    ${signed ? '<span class="nfx-bar-zero"></span>' : ""}
                    ${zeroTick}
                    <span class="nfx-bar-fill${signed ? ` nfx-bar-fill--${barGeometry.direction}` : ""}" style="width:${barWidth}%;background:${color.value}"></span>
                </span>`;
            visual.innerHTML = valueAlign === "right"
                ? `${track}${renderValue ? labelHtml : ""}${renderMarkerHtml}`
                : `${renderValue ? labelHtml : ""}${track}${renderMarkerHtml}`;
        } else if (config.display === "ring") {
            const computed = getComputedStyle(cell);
            const lineHeight = parseFloat(computed.lineHeight) || (parseFloat(computed.fontSize) * 1.45) || 22.75;
            const paddingY = (parseFloat(computed.paddingTop) || 0) + (parseFloat(computed.paddingBottom) || 0);
            ringSize = compact
                ? Math.round(Math.max(16, Math.min(22, cellWidth - 8)))
                : Math.round(Math.max(24, Math.min(34, cellWidth * 0.15)));
            const markerWidth = renderMarker ? 18 : 0;
            stacked = renderValue && cellWidth < 155;
            const available = Math.max(36, stacked
                ? cellWidth - 16 - markerWidth
                : cellWidth - 16 - ringSize - 8 - markerWidth);
            const estimatedCharWidth = 6.9;
            const lines = renderValue
                ? Math.max(1, Math.ceil(label.length * estimatedCharWidth / available))
                : 1;
            const labelHeight = lines * 17;
            const minContent = Math.max(0, Math.ceil(lineHeight * 1.5 - paddingY));
            contentHeight = Math.max(
                minContent,
                ringSize,
                stacked
                    ? ringSize + (renderValue ? 4 + labelHeight : 0) + (renderMarker ? 18 : 0)
                    : (renderValue ? labelHeight : 0),
            );

            const circumference = 2 * Math.PI * 15;
            const offset = circumference * (1 - ratio);
            const ring = `
                <span class="nfx-ring">
                    <svg viewBox="0 0 36 36" aria-hidden="true">
                        <circle class="nfx-ring-track" cx="18" cy="18" r="15"></circle>
                        <circle class="nfx-ring-value" cx="18" cy="18" r="15"
                            style="stroke:${color.value};stroke-dasharray:${circumference.toFixed(3)};stroke-dashoffset:${offset.toFixed(3)}"></circle>
                    </svg>
                </span>`;
            const ringLabel = renderValue ? `<span class="${numberClass} nfx-ring-label">${escapeHtml(label)}</span>` : "";
            visual = document.createElement("span");
            visual.className = `${VISUAL_CLASS} nfx-visual--ring nfx-align-${valueAlign}${stacked ? " nfx-visual--stacked" : ""}${compact ? " nfx-visual--compact" : ""}`;
            visual.style.setProperty("--nfx-ring-size", `${ringSize}px`);
            visual.innerHTML = stacked
                ? `${ring}${ringLabel}${renderMarkerHtml}`
                : valueAlign === "right"
                    ? `${ring}${ringLabel}${renderMarkerHtml}`
                    : `${ringLabel}${ring}${renderMarkerHtml}`;
        } else if (config.display === "rating") {
            const rating = config.rating || {};
            const {filled, total} = computeRatingFill(value, config.divisor, rating.max);
            const useNative = isSiyuanIcon(rating) && rating.siyuanIcon;
            const glyph = escapeHtml(resolveIconGlyph(rating, "★"));
            let icons = "";
            for (let index = 1; index <= total; index += 1) {
                const state = filled >= index ? "full" : (filled >= index - 0.5 ? "half" : "empty");
                icons += useNative
                    ? `<span class="nfx-rating__icon nfx-rating__icon--${state} nfx-rating__icon--native">${nativeIconSvg(rating.siyuanIcon, "nfx-rating__svg")}</span>`
                    : `<span class="nfx-rating__icon nfx-rating__icon--${state}">${glyph}</span>`;
            }
            const ratingLabel = renderValue ? `<span class="${numberClass} nfx-rating__label">${escapeHtml(label)}</span>` : "";
            visual = document.createElement("span");
            visual.className = `${VISUAL_CLASS} nfx-visual--rating nfx-align-${valueAlign}${compact ? " nfx-visual--compact" : ""}`;
            visual.style.setProperty("--nfx-rating-color", color.value);
            visual.style.setProperty("--nfx-rating-size", compact ? "11px" : "14px");
            visual.innerHTML = valueAlign === "right"
                ? `<span class="nfx-rating">${icons}</span>${ratingLabel}${renderMarkerHtml}`
                : `${ratingLabel}<span class="nfx-rating">${icons}</span>${renderMarkerHtml}`;
        } else {
            visual = document.createElement("span");
            visual.className = `${VISUAL_CLASS} nfx-visual--number${compact ? " nfx-visual--compact" : ""}`;
            visual.innerHTML = labelHtml;
        }

        visual.setAttribute("data-signature", signature);
        visual.setAttribute("aria-hidden", "true");
        if (tooltipData) {
            visual.setAttribute("data-nfx-tip", JSON.stringify(tooltipData));
        } else {
            visual.setAttribute("title", `${label} · ${percentLabel}`);
        }
        cell.appendChild(visual);
        cell.classList.toggle("nfx-cell--ring", config.display === "ring");
        if (config.display === "ring") {
            const sizer = document.createElement("span");
            sizer.className = "nfx-sizer";
            sizer.setAttribute("aria-hidden", "true");
            sizer.style.height = `${Math.max(1, Math.round(contentHeight))}px`;
            cell.appendChild(sizer);
        }
    }

    /**
     * 空值兜底：按配置显示「—」或保持空白，避免空单元格占用整条轨道。
     */
    _renderEmpty(cell, config) {
        if (config.emptyDisplay !== "dash") {
            this._clearCell(cell);
            return;
        }
        const signature = `empty|dash|${config.format}|${config.decimals}`;
        const existing = cell.querySelector(`:scope > .${VISUAL_CLASS}`);
        if (existing?.getAttribute("data-signature") === signature) {
            cell.classList.add(CELL_CLASS);
            return;
        }
        existing?.remove();
        cell.querySelector(":scope > .nfx-sizer")?.remove();
        cell.classList.add(CELL_CLASS);
        cell.classList.remove("nfx-cell--ring");
        const visual = document.createElement("span");
        visual.className = `${VISUAL_CLASS} nfx-visual--empty`;
        visual.innerHTML = `<span class="nfx-empty">${escapeHtml(this._t("emptyValue", "—"))}</span>`;
        visual.setAttribute("data-signature", signature);
        visual.setAttribute("aria-hidden", "true");
        cell.appendChild(visual);
    }

    _clearCell(cell) {
        cell.querySelector(`:scope > .${VISUAL_CLASS}`)?.remove();
        cell.querySelector(`:scope > .nfx-sizer`)?.remove();
        cell.classList.remove(CELL_CLASS, "nfx-editing", "nfx-cell--ring");
    }

    _onCellPointerOver = (event) => {
        const target = event.target;
        if (!(target instanceof Element)) {
            return;
        }
        if (this._panel?.contains(target) || this._submenu?.contains(target)) {
            this._hideTooltip();
            return;
        }
        const cell = target.closest(`.${CELL_CLASS}`);
        if (!cell?.isConnected) {
            return;
        }
        const visual = cell.querySelector(`:scope > .${VISUAL_CLASS}`);
        const raw = visual?.getAttribute("data-nfx-tip");
        if (!raw) {
            this._hideTooltip();
            return;
        }
        if (this._tooltipCell === cell) {
            return;
        }
        let data;
        try {
            data = JSON.parse(raw);
        } catch (error) {
            return;
        }
        this._tooltipCell = cell;
        this._showTooltip(cell, data);
    };

    _onCellPointerOut = (event) => {
        if (!this._tooltipCell) {
            return;
        }
        const related = event.relatedTarget;
        if (related instanceof Node && this._tooltipCell.contains(related)) {
            return;
        }
        this._hideTooltip();
    };

    _showTooltip(cell, data) {
        if (this._destroyed) {
            return;
        }
        if (!this._tooltip) {
            this._tooltip = document.createElement("div");
            this._tooltip.className = "nfx-tooltip";
            this._tooltip.setAttribute("role", "tooltip");
            document.body.appendChild(this._tooltip);
        }
        const rows = [
            [this._t("tooltipRaw", "原始数值"), data.raw],
            [this._t("tooltipPercent", "换算百分比"), data.percent],
            [this._t("tooltipOfMax", "占列内最大"), data.ofMax],
            [this._t("tooltipRank", "列内排名"), data.rank],
        ].filter((row) => row[1]);
        this._tooltip.innerHTML = rows.map(([label, value]) => `
            <div class="nfx-tooltip__row">
                <span class="nfx-tooltip__label">${escapeHtml(label)}</span>
                <span class="nfx-tooltip__value">${escapeHtml(value)}</span>
            </div>`).join("");
        const rect = cell.getBoundingClientRect();
        const tipRect = this._tooltip.getBoundingClientRect();
        let left = rect.left;
        let top = rect.bottom + 6;
        if (left + tipRect.width > window.innerWidth - 8) {
            left = window.innerWidth - tipRect.width - 8;
        }
        if (top + tipRect.height > window.innerHeight - 8) {
            top = rect.top - tipRect.height - 6;
        }
        this._tooltip.style.left = `${Math.round(Math.max(8, left))}px`;
        this._tooltip.style.top = `${Math.round(Math.max(8, top))}px`;
    }

    _hideTooltip() {
        this._tooltipCell = null;
        this._tooltip?.remove();
        this._tooltip = null;
    }

    _destroyTooltip() {
        if (this._tooltipTimer) {
            clearTimeout(this._tooltipTimer);
            this._tooltipTimer = 0;
        }
        this._hideTooltip();
    }

    _onProtyleLoaded = () => {
        this._scheduleScan();
        this._scheduleNativeSync();
    };

    _onWsMain = (event) => {
        const cmd = event.detail?.cmd;
        if (cmd === "transactions" || cmd === "transaction" || (typeof cmd === "string" && cmd.includes("transaction"))) {
            this._scheduleNativeSync();
        }
    };

    _scheduleNativeSync() {
        if (this._destroyed) {
            return;
        }
        if (this._nativeSyncTimer) {
            clearTimeout(this._nativeSyncTimer);
        }
        this._nativeSyncTimer = window.setTimeout(() => {
            this._nativeSyncTimer = 0;
            void this._syncAllNativeFormats();
        }, 500);
    }

    async _syncAllNativeFormats() {
        if (this._destroyed || Date.now() < this._nativeWriteUntil) {
            return;
        }
        const fields = this.config.fields;
        const byAv = new Map();
        Object.entries(fields).forEach(([key, config]) => {
            const separator = key.indexOf("::");
            if (separator <= 0) {
                return;
            }
            const avId = key.slice(0, separator);
            const colId = key.slice(separator + 2);
            if (!byAv.has(avId)) {
                byAv.set(avId, []);
            }
            byAv.get(avId).push({key, colId, config});
        });
        let changed = false;
        for (const [avId, entries] of byAv) {
            try {
                const response = await fetchSyncPost("/api/av/getAttributeView", {id: avId});
                if (!response || response.code !== 0) {
                    continue;
                }
                const keyValues = response.data?.av?.keyValues || [];
                entries.forEach(({key, colId, config}) => {
                    const keyValue = keyValues.find((item) => item?.key?.id === colId);
                    const nativeFormat = keyValue?.key?.numberFormat;
                    if (!NUMBER_FORMAT_KEYS.includes(nativeFormat)) {
                        return;
                    }
                    if (config.format === nativeFormat) {
                        return;
                    }
                    config.format = nativeFormat;
                    changed = true;
                    if (this._panelState?.avId === avId && this._panelState.colId === colId) {
                        this._panelState.config.format = nativeFormat;
                    }
                });
            } catch (error) {
                console.warn("[db-number-bar] sync native formats failed", error);
            }
        }
        if (!changed) {
            return;
        }
        this._dirty = true;
        this.data[STORAGE_NAME] = this.config;
        this._queueSave();
        this._renderAll();
        if (this._panelState) {
            this._renderPanelState();
        }
    }

    async _writeNativeFormat(info, format, oldFormat) {
        this._nativeWriteUntil = Date.now() + 1600;
        try {
            const response = await fetchSyncPost("/api/transactions", {
                reqId: Date.now(),
                transactions: [{
                    doOperations: [{
                        action: "updateAttrViewColNumberFormat",
                        id: info.colId,
                        avID: info.avId,
                        format,
                        type: "number",
                    }],
                    undoOperations: [{
                        action: "updateAttrViewColNumberFormat",
                        id: info.colId,
                        avID: info.avId,
                        format: oldFormat || "",
                        type: "number",
                    }],
                }],
            });
            if (!response || response.code !== 0) {
                throw new Error(response?.msg || "updateAttrViewColNumberFormat failed");
            }
        } catch (error) {
            console.warn("[db-number-bar] write native number format failed", error);
        }
    }

    _applyFormatChange(format) {
        if (!this._panelState) {
            return;
        }
        const oldFormat = this._panelState.config.format;
        if (oldFormat === format) {
            return;
        }
        this._updatePanelConfig({format});
        void this._writeNativeFormat(this._panelState, format, oldFormat);
    }

    _onAnyPointerDown = (event) => {
        const header = event.target?.closest?.(".av__cell--header");
        if (!header) {
            return;
        }
        const av = header.closest(".av");
        if (!av) {
            return;
        }
        const colId = header.getAttribute("data-col-id");
        const avId = av.getAttribute("data-av-id");
        const dtype = header.getAttribute("data-dtype");
        if (!colId || !avId) {
            return;
        }
        this._activeHeader = {
            avId,
            colId,
            dtype,
            name: (header.querySelector(".av__celltext")?.textContent || "").trim(),
            headerEl: header,
        };
        if (dtype === "number") {
            window.setTimeout(() => this._tryInjectActiveMenu(), 0);
            window.setTimeout(() => this._tryInjectActiveMenu(), 50);
            window.setTimeout(() => this._tryInjectActiveMenu(), 160);
        }
    };

    _onCommonMenuOpen = (event) => {
        if (event.detail?.name !== "av-header-cell") {
            return;
        }
        const info = this._activeHeader;
        if (!info || info.dtype !== "number") {
            return;
        }
        this._injectHeaderMenu(event.detail.menu);
    };

    _onCommonMenuClosed = () => {
        // 菜单关闭后仍保留 _activeHeader，供下一次 common-menu-open 使用。
    };

    _tryInjectActiveMenu() {
        if (!this._activeHeader || this._activeHeader.dtype !== "number") {
            return;
        }
        const menu = document.querySelector('#commonMenu[data-name="av-header-cell"]');
        if (menu) {
            this._injectHeaderMenu(menu);
        }
    }

    _injectHeaderMenu(menu) {
        if (!menu || menu.id !== "commonMenu" || menu.getAttribute("data-name") !== "av-header-cell") {
            return;
        }
        const config = this._readFieldConfig(this._activeHeader.avId, this._activeHeader.colId);
        const accelerator = this._displayLabel(config?.display || "number");
        const existing = menu.querySelector(`#${MENU_ITEM_ID}`);
        if (existing) {
            const value = existing.querySelector(".b3-menu__accelerator");
            if (value) {
                value.textContent = accelerator;
            }
            return;
        }

        const editButton = menu.querySelector('.b3-menu__item[data-id="edit"]');
        const item = document.createElement("button");
        item.type = "button";
        item.id = MENU_ITEM_ID;
        item.className = "b3-menu__item nfx-menu-item";
        item.innerHTML = `
            ${SVG_ICON("iconFormat", "b3-menu__icon")}
            <span class="b3-menu__label">${escapeHtml(this._t("menuLabel", "数字格式"))}</span>
            <span class="b3-menu__accelerator">${escapeHtml(accelerator)}</span>`;
        item.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            const info = this._activeHeader;
            this._closeNativeMenu();
            if (info) {
                this._openPanel(info);
            }
        });

        if (editButton) {
            editButton.insertAdjacentElement("afterend", item);
        } else {
            menu.querySelector(".b3-menu__items")?.appendChild(item);
        }
    }

    _closeNativeMenu() {
        try {
            window.siyuan?.menus?.menu?.remove?.();
        } catch (error) {
            console.warn("[db-number-bar] close native menu failed", error);
        }
    }

    _displayLabel(display) {
        if (display === "bar") {
            return this._t("displayBar", "条形图");
        }
        if (display === "ring") {
            return this._t("displayRing", "圆形图");
        }
        if (display === "rating") {
            return this._t("displayRating", "星级");
        }
        return this._t("displayNumber", "数字");
    }

    _colorLabel(colorKey) {
        const color = resolveColor(colorKey);
        return color.custom ? color.value.toUpperCase() : this._t(color.labelKey, color.fallback);
    }

    _decimalLabel(decimals) {
        return decimals === "default"
            ? this._t("decimalDefault", "默认")
            : `${decimals} ${this._t("digits", "位")}`;
    }

    _getActiveAV() {
        const avs = Array.from(document.querySelectorAll(".av[data-av-type]"));
        return avs.find((av) => av.getClientRects().length > 0) || null;
    }

    _findHeader(avId, colId) {
        return document.querySelector(
            `.av[data-av-id="${avId}"] .av__cell--header[data-col-id="${colId}"]`,
        );
    }

    async _openFieldPicker() {
        const av = this._getActiveAV();
        const avId = av?.getAttribute("data-av-id");
        if (!avId) {
            showMessage(this._t("noDatabase", "当前文档中没有找到数据库"), 3000);
            return;
        }
        try {
            const response = await fetchSyncPost("/api/av/getAttributeView", {id: avId});
            if (!response || response.code !== 0) {
                throw new Error(response?.msg || "getAttributeView failed");
            }
            const fields = (response.data?.av?.keyValues || [])
                .map((item) => item.key)
                .filter((key) => key && key.type === "number");
            if (fields.length === 0) {
                showMessage(this._t("noNumberField", "当前数据库中没有找到数字字段"), 3000);
                return;
            }
            const menu = new Menu("nfx-field-picker");
            fields.forEach((field) => {
                menu.addItem({
                    label: field.name || this._t("untitledField", "数字字段"),
                    icon: "iconNumber",
                    click: () => {
                        this._openPanel({
                            avId,
                            colId: field.id,
                            dtype: "number",
                            name: field.name || this._t("untitledField", "数字字段"),
                            headerEl: this._findHeader(avId, field.id),
                        });
                    },
                });
            });
            const rect = av.getBoundingClientRect();
            menu.open({
                x: Math.max(12, Math.min(rect.left + 40, window.innerWidth - 260)),
                y: Math.max(40, Math.min(rect.top + 56, window.innerHeight - 80)),
                h: 0,
            });
        } catch (error) {
            console.warn("[db-number-bar] open field picker failed", error);
            showMessage(this._t("noNumberField", "当前文档中没有找到数字字段"), 3000);
        }
    }

    _openFirstNumberField() {
        const header = document.querySelector(
            '.av[data-av-type="table"] .av__row--header .av__cell--header[data-dtype="number"]',
        );
        if (!header) {
            showMessage(this._t("noNumberField", "当前文档中没有找到数字字段"), 3000);
            return;
        }
        const av = header.closest(".av");
        this._activeHeader = {
            avId: av.getAttribute("data-av-id"),
            colId: header.getAttribute("data-col-id"),
            dtype: "number",
            name: (header.querySelector(".av__celltext")?.textContent || "").trim(),
            headerEl: header,
        };
        this._openPanel(this._activeHeader);
    }

    async _syncNativeFormat(info) {
        try {
            const response = await fetchSyncPost("/api/av/getAttributeView", {id: info.avId});
            if (!response || response.code !== 0 || Date.now() < this._nativeWriteUntil) {
                return;
            }
            const keyValues = response.data?.av?.keyValues || [];
            const keyValue = keyValues.find((item) => item?.key?.id === info.colId);
            const nativeFormat = normalizeFormat(keyValue?.key?.numberFormat || "");
            if (!this._panelState ||
                this._panelState.avId !== info.avId ||
                this._panelState.colId !== info.colId) {
                return;
            }
            const config = this._readFieldConfig(info.avId, info.colId);
            if (config && config.format !== nativeFormat) {
                config.format = nativeFormat;
                this._writeFieldConfig(info.avId, info.colId, config);
                this._renderAll();
            }
            if (this._panelState.config.format !== nativeFormat) {
                this._panelState.config.format = nativeFormat;
                this._renderPanelState();
            }
        } catch (error) {
            console.warn("[db-number-bar] read native number format failed", error);
        }
    }

    _openPanel(info) {
        this._closePanel(false);
        const config = this._readFieldConfig(info.avId, info.colId)
            || normalizeFieldConfig(DEFAULT_FIELD_CONFIG);

        this._panelState = {
            ...info,
            config,
        };
        this._panelReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

        const scrim = document.createElement("div");
        scrim.className = "nfx-scrim";
        scrim.addEventListener("click", () => this._closePanel());
        document.body.appendChild(scrim);

        const panel = document.createElement("div");
        panel.id = PANEL_ID;
        panel.className = "nfx-panel";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", this._t("panelTitle", "数字格式设置"));
        panel.tabIndex = -1;
        panel.innerHTML = this._panelTemplate();
        panel.querySelector(".nfx-panel__field").textContent = info.name || this._t("untitledField", "数字字段");
        panel.querySelector(".nfx-panel__badge").textContent = this._t("fieldTypeNumber", "数字");

        panel.addEventListener("click", this._onPanelClick);
        panel.addEventListener("input", this._onPanelInput);
        panel.addEventListener("change", this._onPanelChange);
        panel.addEventListener("pointerdown", (event) => event.stopPropagation());

        document.body.appendChild(panel);
        this._scrim = scrim;
        this._panel = panel;
        this._renderPanelState();
        this._renderConditionalSection();
        this._applyCollapseState();
        // 打开面板时以原生 numberFormat 为准，避免插件显示与思源原生格式不一致。
        void this._syncNativeFormat(info);

        window.addEventListener("resize", this._onWindowChange, {passive: true});
        window.addEventListener("scroll", this._onWindowScroll, true);
        requestAnimationFrame(() => {
            this._positionPanel();
            panel.classList.add("nfx-panel--visible");
            panel.focus({preventScroll: true});
        });
    }

    _panelTemplate() {
        const mode = (value, iconHtml, label) => `
            <button type="button" class="nfx-mode" data-nfx-action="mode" data-mode="${value}" aria-pressed="false">
                <span class="nfx-mode__preview">${iconHtml}</span>
                <span class="nfx-mode__name">${escapeHtml(label)}</span>
            </button>`;

        const collapseHead = (key, title, hint = "") => `
            <button type="button" class="nfx-collapse__head" data-nfx-action="toggle-section" data-section="${key}" aria-expanded="true">
                <span class="nfx-collapse__title">
                    <span class="nfx-group__title">${escapeHtml(title)}</span>
                    ${hint ? `<span class="nfx-collapse__hint">${escapeHtml(hint)}</span>` : ""}
                </span>
                ${SVG_ICON("iconRight", "nfx-chevron nfx-collapse__chevron")}
            </button>`;

        return `
            <div class="nfx-panel__header">
                <div class="nfx-panel__heading">
                    ${SVG_ICON("iconNumber", "nfx-panel__type-icon")}
                    <span class="nfx-panel__field"></span>
                    <span class="nfx-panel__badge"></span>
                </div>
                <button type="button" class="nfx-panel__close" data-nfx-action="close" aria-label="${escapeHtml(this._t("close", "关闭"))}">&#215;</button>
            </div>
            <div class="nfx-panel__body">
                <div class="nfx-group nfx-collapse" data-nfx-section="basic">
                    ${collapseHead("basic", this._t("basicFormat", "基础格式"))}
                    <div class="nfx-collapse__body">
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("numberFormat", "数字格式"))}</span>
                            <button type="button" class="nfx-select" data-nfx-action="format" aria-haspopup="listbox" aria-expanded="false">
                                <span data-nfx-value="format"></span>${SVG_ICON("iconRight", "nfx-chevron")}
                            </button>
                        </div>
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("decimalPlaces", "小数位数"))}</span>
                            <button type="button" class="nfx-select" data-nfx-action="decimals" aria-haspopup="listbox" aria-expanded="false">
                                <span data-nfx-value="decimals"></span>${SVG_ICON("iconRight", "nfx-chevron")}
                            </button>
                        </div>
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("prefix", "前缀"))}</span>
                            <input class="nfx-input nfx-input--text" data-nfx-action="prefix" type="text" maxlength="8"
                                placeholder="${escapeHtml(this._t("prefixPlaceholder", "如 ¥"))}"
                                aria-label="${escapeHtml(this._t("prefix", "前缀"))}">
                        </div>
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("suffix", "后缀"))}</span>
                            <input class="nfx-input nfx-input--text" data-nfx-action="suffix" type="text" maxlength="8"
                                placeholder="${escapeHtml(this._t("suffixPlaceholder", "如 kg"))}"
                                aria-label="${escapeHtml(this._t("suffix", "后缀"))}">
                        </div>
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("bigNumberAbbr", "大数缩写"))}</span>
                            <button type="button" class="nfx-select" data-nfx-action="abbr" aria-haspopup="listbox" aria-expanded="false">
                                <span data-nfx-value="abbr"></span>${SVG_ICON("iconRight", "nfx-chevron")}
                            </button>
                        </div>
                    </div>
                </div>
                <div class="nfx-section nfx-section--modes">
                    <div class="nfx-section__label">${escapeHtml(this._t("displayAs", "显示为"))}</div>
                    <div class="nfx-modes nfx-modes--four">
                        ${mode("number", '<span class="nfx-mode__number">42</span>', this._t("displayNumber", "数字"))}
                        ${mode("bar", '<span class="nfx-mode__bar"><i></i></span>', this._t("displayBar", "条形图"))}
                        ${mode("ring", '<span class="nfx-mode__ring"></span>', this._t("displayRing", "圆形图"))}
                        ${mode("rating", '<span class="nfx-mode__rating">★★★</span>', this._t("displayRating", "星级"))}
                    </div>
                </div>
                <div class="nfx-group nfx-collapse" data-nfx-section="graph">
                    ${collapseHead("graph", this._t("graphSettings", "图形设置"))}
                    <div class="nfx-collapse__body">
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("color", "颜色"))}</span>
                            <button type="button" class="nfx-color-value" data-nfx-action="color" aria-haspopup="listbox" aria-expanded="false">
                                <span class="nfx-swatch"></span>
                                <span data-nfx-value="color"></span>
                                ${SVG_ICON("iconRight", "nfx-chevron")}
                            </button>
                        </div>
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("divideBy", "除以"))}</span>
                            <input class="nfx-input" data-nfx-action="divisor" type="number" min="0.01" step="1" inputmode="decimal" aria-label="${escapeHtml(this._t("divideBy", "除以"))}">
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-signed-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("signedBars", "负值双向"))}</span>
                            <span class="nfx-switch" data-nfx-action="toggle-signed">
                                <input type="checkbox" data-nfx-action="signed" aria-label="${escapeHtml(this._t("signedBars", "负值双向"))}">
                                <span aria-hidden="true"></span>
                            </span>
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-show-value-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("showValue", "显示为数值"))}</span>
                            <span class="nfx-switch" data-nfx-action="toggle-show-value">
                                <input type="checkbox" data-nfx-action="show-value" aria-label="${escapeHtml(this._t("showValue", "显示为数值"))}">
                                <span aria-hidden="true"></span>
                            </span>
                        </div>
                        <div class="nfx-row nfx-row--group nfx-row--align" data-nfx-align-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("valueAlign", "排列方式"))}</span>
                            <div class="nfx-align" role="group" aria-label="${escapeHtml(this._t("valueAlign", "排列方式"))}">
                                <button type="button" class="nfx-align__button" data-nfx-action="value-align" data-align="left">${escapeHtml(this._t("alignLeft", "左"))}</button>
                                <button type="button" class="nfx-align__button" data-nfx-action="value-align" data-align="right">${escapeHtml(this._t("alignRight", "右"))}</button>
                            </div>
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-rating-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("ratingMax", "星级总数"))}</span>
                            <input class="nfx-input nfx-input--small" data-nfx-action="rating-max" type="number" min="1" max="10" step="1"
                                inputmode="numeric" aria-label="${escapeHtml(this._t("ratingMax", "星级总数"))}">
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-rating-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("ratingIcon", "星级图标"))}</span>
                            <button type="button" class="nfx-icon-value" data-nfx-action="rating-icon" aria-haspopup="listbox" aria-expanded="false">
                                <span class="nfx-icon-glyph" data-nfx-value="rating-glyph"></span>
                                <span class="nfx-icon-name" data-nfx-value="rating-icon"></span>
                                ${SVG_ICON("iconRight", "nfx-chevron")}
                            </button>
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-rating-row data-nfx-rating-custom-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("ratingCustom", "自定义图标"))}</span>
                            <input class="nfx-input nfx-input--text nfx-input--short" data-nfx-action="rating-custom" type="text" maxlength="2"
                                placeholder="${escapeHtml(this._t("ratingCustomPlaceholder", "如 ♥"))}"
                                aria-label="${escapeHtml(this._t("ratingCustom", "自定义图标"))}">
                        </div>
                    </div>
                </div>
                <div class="nfx-group nfx-collapse" data-nfx-section="fallback">
                    ${collapseHead("fallback", this._t("fallbackSection", "数值兜底"))}
                    <div class="nfx-collapse__body">
                        <div class="nfx-row nfx-row--group">
                            <span class="nfx-row__label">${escapeHtml(this._t("emptyDisplay", "空值显示"))}</span>
                            <div class="nfx-align" role="group" aria-label="${escapeHtml(this._t("emptyDisplay", "空值显示"))}">
                                <button type="button" class="nfx-align__button" data-nfx-action="empty-display" data-value="dash">${escapeHtml(this._t("emptyDash", "—"))}</button>
                                <button type="button" class="nfx-align__button" data-nfx-action="empty-display" data-value="none">${escapeHtml(this._t("emptyNone", "留空"))}</button>
                            </div>
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-extreme-zero-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("zeroMark", "0 值标注"))}</span>
                            <span class="nfx-switch" data-nfx-action="toggle-extreme-zero">
                                <input type="checkbox" data-nfx-action="extreme-zero" aria-label="${escapeHtml(this._t("zeroMark", "0 值标注"))}">
                                <span aria-hidden="true"></span>
                            </span>
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-extreme-max-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("maxMark", "最大值加粗"))}</span>
                            <span class="nfx-switch" data-nfx-action="toggle-extreme-max">
                                <input type="checkbox" data-nfx-action="extreme-max" aria-label="${escapeHtml(this._t("maxMark", "最大值加粗"))}">
                                <span aria-hidden="true"></span>
                            </span>
                        </div>
                        <div class="nfx-row nfx-row--group" data-nfx-extreme-min-row>
                            <span class="nfx-row__label">${escapeHtml(this._t("minMark", "最小值置灰"))}</span>
                            <span class="nfx-switch" data-nfx-action="toggle-extreme-min">
                                <input type="checkbox" data-nfx-action="extreme-min" aria-label="${escapeHtml(this._t("minMark", "最小值置灰"))}">
                                <span aria-hidden="true"></span>
                            </span>
                        </div>
                    </div>
                </div>
                <div class="nfx-group nfx-collapse" data-nfx-section="tooltip">
                    ${collapseHead("tooltip", this._t("tooltipSection", "悬停详情"))}
                    <div class="nfx-collapse__body">
                        <div class="nfx-row nfx-row--group nfx-row--stack">
                            <div class="nfx-row__stack">
                                <div class="nfx-row__label">${escapeHtml(this._t("tooltipSwitch", "显示悬停提示"))}</div>
                                <div class="nfx-help">${escapeHtml(this._t("tooltipHelp", "悬停图形显示原始值、占比和列内排名"))}</div>
                            </div>
                            <span class="nfx-switch" data-nfx-action="toggle-tooltip">
                                <input type="checkbox" data-nfx-action="tooltip" aria-label="${escapeHtml(this._t("tooltipSection", "悬停详情"))}">
                                <span aria-hidden="true"></span>
                            </span>
                        </div>
                    </div>
                </div>
                <div class="nfx-row nfx-row--plain">
                    <span class="nfx-row__label">${escapeHtml(this._t("styleTemplate", "样式模板"))}</span>
                    <button type="button" class="nfx-select" data-nfx-action="template" aria-haspopup="listbox" aria-expanded="false">
                        <span>${escapeHtml(this._t("chooseTemplate", "选择模板"))}</span>${SVG_ICON("iconRight", "nfx-chevron")}
                    </button>
                </div>
                <div class="nfx-section nfx-conditional nfx-collapse" data-nfx-section="conditional">
                    <div class="nfx-conditional__head">
                        <button type="button" class="nfx-conditional__toggle" data-nfx-action="toggle-section" data-section="conditional" aria-expanded="true">
                            <span class="nfx-row__stack">
                                <span class="nfx-row__label">${escapeHtml(this._t("conditionalColor", "条件着色"))}</span>
                                <span class="nfx-help">${escapeHtml(this._t("conditionalColorHelp", "按数值区间自动切换图形颜色"))}</span>
                            </span>
                            ${SVG_ICON("iconRight", "nfx-chevron nfx-collapse__chevron")}
                        </button>
                        <span class="nfx-switch" data-nfx-action="toggle-conditional">
                            <input type="checkbox" data-nfx-action="conditional-enabled" aria-label="${escapeHtml(this._t("conditionalColor", "条件着色"))}">
                            <span aria-hidden="true"></span>
                        </span>
                    </div>
                    <div class="nfx-conditional__body nfx-collapse__body" data-nfx-conditional-body></div>
                </div>
            </div>
            <div class="nfx-panel__footer">
                <span class="nfx-panel__note">${escapeHtml(this._t("footerNote", "更改将应用于显示此属性的所有视图。"))}</span>
                <button type="button" class="nfx-reset" data-nfx-action="reset">${escapeHtml(this._t("reset", "恢复默认"))}</button>
            </div>`;
    }

    _abbrLabel(abbr) {
        if (abbr === "cn") {
            return this._t("abbrCn", "万 / 亿");
        }
        if (abbr === "en") {
            return this._t("abbrEn", "k / M / B");
        }
        return this._t("abbrNone", "不缩写");
    }

    _ratingIconLabel(icon) {
        const labels = {
            star: ["ratingIconStar", "星形"],
            dot: ["ratingIconDot", "圆点"],
            heart: ["ratingIconHeart", "爱心"],
            flame: ["ratingIconFlame", "火焰"],
            check: ["ratingIconCheck", "对勾"],
            flag: ["ratingIconFlag", "旗帜"],
            custom: ["ratingIconCustom", "自定义"],
            siyuan: ["ratingIconNative", "思源原生"],
        };
        const [key, fallback] = labels[icon] || labels.star;
        return this._t(key, fallback);
    }

    /** 单元格里图标的内层 HTML：思源原生 SVG 或普通字形。 */
    _iconInnerHtml(iconConfig, fallbackGlyph = "★") {
        if (isSiyuanIcon(iconConfig) && iconConfig.siyuanIcon) {
            return nativeIconSvg(iconConfig.siyuanIcon);
        }
        return escapeHtml(resolveIconGlyph(iconConfig, fallbackGlyph));
    }

    /** 面板里的图标预览。 */
    _iconPreviewHtml(iconConfig, fallbackGlyph = "★") {
        if (isSiyuanIcon(iconConfig) && iconConfig.siyuanIcon) {
            return nativeIconSvg(iconConfig.siyuanIcon, "nfx-icon-preview nfx-icon-preview--svg");
        }
        return `<span class="nfx-icon-glyph">${escapeHtml(resolveIconGlyph(iconConfig, fallbackGlyph))}</span>`;
    }

    _iconValueLabel(iconConfig) {
        if (isSiyuanIcon(iconConfig) && iconConfig.siyuanIcon) {
            return iconConfig.siyuanIcon.replace(/^icon/, "");
        }
        return this._ratingIconLabel(iconConfig?.icon || "star");
    }

    /** 当前文档里可用的思源原生图标名，找不到时退回常用列表。 */
    _siyuanIconIds() {
        if (Array.isArray(this._siyuanIconCache)) {
            return this._siyuanIconCache;
        }
        const ids = [];
        try {
            document.querySelectorAll("symbol[id]").forEach((symbol) => {
                if (symbol.id && symbol.id.startsWith("icon") && !ids.includes(symbol.id)) {
                    ids.push(symbol.id);
                }
            });
        } catch (error) {
            // 忽略：退回常用列表
        }
        this._siyuanIconCache = ids.length >= 8 ? ids.sort() : NATIVE_ICON_FALLBACKS.slice();
        return this._siyuanIconCache;
    }

    /** 应用折叠状态：分组标题折叠后隐藏内容。 */
    _applyCollapseState() {
        if (!this._panel) {
            return;
        }
        this._panel.querySelectorAll("[data-nfx-section]").forEach((section) => {
            const key = section.getAttribute("data-nfx-section");
            const collapsed = this._collapsedSections.has(key);
            section.classList.toggle("nfx-collapse--collapsed", collapsed);
            const head = section.querySelector("[data-nfx-action='toggle-section']");
            head?.setAttribute("aria-expanded", String(!collapsed));
            const body = section.querySelector(".nfx-collapse__body");
            body?.classList.toggle("fn__none", collapsed);
        });
        this._syncPanelHeight();
    }

    /** 折叠后重新限制面板高度，避免留白。 */
    _syncPanelHeight() {
        const panel = this._panel;
        if (!panel) {
            return;
        }
        const max = Math.max(320, window.innerHeight - 24);
        panel.style.maxHeight = `${max}px`;
    }

    _renderPanelState() {
        if (!this._panel || !this._panelState) {
            return;
        }
        const config = this._panelState.config;
        const formatValue = this._panel.querySelector('[data-nfx-value="format"]');
        if (formatValue) {
            formatValue.textContent = getFormatLabel(config.format, this._languages());
        }
        const decimalsValue = this._panel.querySelector('[data-nfx-value="decimals"]');
        if (decimalsValue) {
            decimalsValue.textContent = this._decimalLabel(config.decimals);
        }
        const abbrValue = this._panel.querySelector('[data-nfx-value="abbr"]');
        if (abbrValue) {
            abbrValue.textContent = this._abbrLabel(normalizeAbbr(config.abbr));
        }
        const prefixInput = this._panel.querySelector('[data-nfx-action="prefix"]');
        if (prefixInput && document.activeElement !== prefixInput) {
            prefixInput.value = config.prefix || "";
        }
        const suffixInput = this._panel.querySelector('[data-nfx-action="suffix"]');
        if (suffixInput && document.activeElement !== suffixInput) {
            suffixInput.value = config.suffix || "";
        }
        const colorValue = this._panel.querySelector('[data-nfx-value="color"]');
        if (colorValue) {
            colorValue.textContent = this._colorLabel(config.color);
        }
        const swatch = this._panel.querySelector(".nfx-swatch");
        const color = resolveColor(config.color);
        if (swatch) {
            swatch.style.setProperty("--nfx-swatch-soft", color.soft);
            swatch.style.setProperty("--nfx-swatch-color", color.value);
        }
        this._panel.querySelectorAll("[data-mode]").forEach((button) => {
            const selected = button.getAttribute("data-mode") === config.display;
            button.classList.toggle("nfx-mode--active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        const input = this._panel.querySelector('[data-nfx-action="divisor"]');
        if (input && document.activeElement !== input) {
            input.value = String(config.divisor);
            input.classList.remove("nfx-input--invalid");
        }

        const isGraph = config.display !== "number";
        const isBar = config.display === "bar";
        const isRating = config.display === "rating";
        const showValue = config.showValue !== false;
        const signedCheckbox = this._panel.querySelector('[data-nfx-action="signed"]');
        const signedRow = this._panel.querySelector("[data-nfx-signed-row]");
        signedRow?.classList.toggle("nfx-row--disabled", !isBar);
        if (signedCheckbox) {
            signedCheckbox.checked = config.signed === true;
            signedCheckbox.disabled = !isBar;
        }
        const showValueCheckbox = this._panel.querySelector('[data-nfx-action="show-value"]');
        const showValueRow = this._panel.querySelector("[data-nfx-show-value-row]");
        if (showValueCheckbox) {
            showValueCheckbox.checked = showValue;
            showValueCheckbox.disabled = !isGraph;
        }
        showValueRow?.classList.toggle("nfx-row--disabled", !isGraph);

        const alignRow = this._panel.querySelector("[data-nfx-align-row]");
        const alignDisabled = !isGraph || !showValue;
        alignRow?.classList.toggle("nfx-row--disabled", alignDisabled);
        this._panel.querySelectorAll('[data-nfx-action="value-align"]').forEach((button) => {
            button.disabled = alignDisabled;
            const selected = button.getAttribute("data-align") === config.valueAlign;
            button.classList.toggle("nfx-align__button--active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });

        this._panel.querySelectorAll("[data-nfx-rating-row]").forEach((row) => {
            row.classList.toggle("fn__none", !isRating);
        });
        const ratingMaxInput = this._panel.querySelector('[data-nfx-action="rating-max"]');
        if (ratingMaxInput && document.activeElement !== ratingMaxInput) {
            ratingMaxInput.value = String(config.rating?.max || 5);
        }
        const ratingGlyph = this._panel.querySelector('[data-nfx-value="rating-glyph"]');
        if (ratingGlyph) {
            ratingGlyph.innerHTML = this._iconPreviewHtml(config.rating, "★");
        }
        const ratingIconValue = this._panel.querySelector('[data-nfx-value="rating-icon"]');
        if (ratingIconValue) {
            ratingIconValue.textContent = this._iconValueLabel(config.rating);
        }
        const ratingCustomInput = this._panel.querySelector('[data-nfx-action="rating-custom"]');
        const ratingCustomRow = ratingCustomInput?.closest(".nfx-row");
        const customActive = (config.rating?.icon || "star") === "custom";
        ratingCustomRow?.classList.toggle("fn__none", !customActive);
        if (ratingCustomInput) {
            ratingCustomInput.disabled = !customActive;
            if (document.activeElement !== ratingCustomInput) {
                ratingCustomInput.value = config.rating?.custom || "";
            }
        }

        this._panel.querySelectorAll('[data-nfx-action="empty-display"]').forEach((button) => {
            const selected = button.getAttribute("data-value") === config.emptyDisplay;
            button.classList.toggle("nfx-align__button--active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });

        const extremes = config.extremes || {};
        const extremeRows = [
            ["zero", "extreme-zero", true],
            ["max", "extreme-max", showValue],
            ["min", "extreme-min", showValue],
        ];
        extremeRows.forEach(([key, action, enabled]) => {
            const checkbox = this._panel.querySelector(`[data-nfx-action="${action}"]`);
            if (checkbox) {
                checkbox.checked = extremes[key] === true;
                checkbox.disabled = !enabled;
            }
            checkbox?.closest(".nfx-row")?.classList.toggle("nfx-row--disabled", !enabled);
        });

        const tooltipCheckbox = this._panel.querySelector('[data-nfx-action="tooltip"]');
        if (tooltipCheckbox) {
            tooltipCheckbox.checked = config.tooltip !== false;
        }

        const colorRow = this._panel.querySelector('[data-nfx-action="color"]')?.closest(".nfx-row");
        const conditionalEnabled = config.conditionalColor?.enabled === true;
        colorRow?.classList.toggle("nfx-row--disabled", conditionalEnabled);
        const colorButton = this._panel.querySelector('[data-nfx-action="color"]');
        if (colorButton) {
            colorButton.disabled = conditionalEnabled;
        }
        const conditionalCheckbox = this._panel.querySelector('[data-nfx-action="conditional-enabled"]');
        if (conditionalCheckbox) {
            conditionalCheckbox.checked = conditionalEnabled;
        }
    }


    _emptyConditionalColor() {
        return {
            enabled: false,
            rules: [],
            fallbackColor: "gray",
            marker: {enabled: false, threshold: 80},
        };
    }

    _templates() {
        return [
            {
                id: "classic",
                label: this._t("templateClassicBar", "经典条形"),
                patch: {
                    display: "bar", color: "blue", divisor: 100, showValue: true,
                    valueAlign: "left", signed: false, conditionalColor: this._emptyConditionalColor(),
                },
            },
            {
                id: "traffic",
                label: this._t("templateTrafficLight", "达标红黄绿"),
                patch: {
                    display: "bar", color: "blue", divisor: 100, showValue: true,
                    valueAlign: "left", signed: false,
                    conditionalColor: {
                        enabled: true,
                        rules: this._defaultConditionalRules(),
                        fallbackColor: "gray",
                        marker: {enabled: true, threshold: 80},
                    },
                },
            },
            {
                id: "ring",
                label: this._t("templateRing", "环形进度"),
                patch: {
                    display: "ring", color: "green", divisor: 100, showValue: true,
                    valueAlign: "right", signed: false, conditionalColor: this._emptyConditionalColor(),
                },
            },
            {
                id: "minimal",
                label: this._t("templateMinimal", "极简图形"),
                patch: {
                    display: "bar", color: "purple", divisor: 100, showValue: false,
                    valueAlign: "left", signed: false, conditionalColor: this._emptyConditionalColor(),
                },
            },
            {
                id: "signed",
                label: this._t("templateSigned", "双向条形"),
                patch: {
                    display: "bar", color: "cyan", divisor: 100, showValue: true,
                    valueAlign: "left", signed: true, conditionalColor: this._emptyConditionalColor(),
                },
            },
            {
                id: "compact",
                label: this._t("templateCompact", "紧凑右对齐"),
                patch: {
                    display: "bar", color: "orange", divisor: 100, showValue: true,
                    valueAlign: "right", signed: false, conditionalColor: this._emptyConditionalColor(),
                },
            },
            {
                id: "rating",
                label: this._t("templateRating", "评分星级"),
                patch: {
                    display: "rating", color: "amber", divisor: 5, showValue: true,
                    valueAlign: "right", signed: false, rating: {max: 5, icon: "star", custom: ""},
                    conditionalColor: this._emptyConditionalColor(),
                },
            },
            {
                id: "priority",
                label: this._t("templatePriority", "优先级火焰"),
                patch: {
                    display: "rating", color: "red", divisor: 5, showValue: false,
                    valueAlign: "left", signed: false, rating: {max: 5, icon: "flame", custom: ""},
                    conditionalColor: this._emptyConditionalColor(),
                },
            },
        ];
    }

    _applyTemplate(patch) {
        this._updatePanelConfig(patch);
        this._renderConditionalSection();
    }

    _newRuleId() {
        this._ruleSeq += 1;
        return `rule-${Date.now().toString(36)}-${this._ruleSeq}`;
    }

    _defaultConditionalRules() {
        return [
            {id: this._newRuleId(), type: "lt", value: 60, from: 0, to: 60, color: "red"},
            {id: this._newRuleId(), type: "between", value: 0, from: 60, to: 80, color: "orange"},
            {id: this._newRuleId(), type: "gt", value: 80, from: 80, to: 100, color: "green"},
        ];
    }

    _ruleTypeLabel(type) {
        const labels = {
            lt: ["ruleLt", "小于"],
            lte: ["ruleLte", "小于等于"],
            gt: ["ruleGt", "大于"],
            gte: ["ruleGte", "大于等于"],
            between: ["ruleBetween", "介于"],
        };
        const [key, fallback] = labels[type] || labels.between;
        return this._t(key, fallback);
    }

    _renderConditionalSection() {
        if (!this._panel || !this._panelState) {
            return;
        }
        const body = this._panel.querySelector("[data-nfx-conditional-body]");
        if (!body) {
            return;
        }
        const conditional = normalizeConditionalColor(this._panelState.config.conditionalColor);
        if (!conditional.enabled) {
            body.innerHTML = "";
            body.classList.add("fn__none");
            this._applyCollapseState();
            return;
        }
        body.classList.remove("fn__none");
        const fallback = resolveColor(conditional.fallbackColor);
        const marker = conditional.marker;
        const markerCustomActive = marker.icon === "custom";
        body.innerHTML = `
            <div class="nfx-rules">
                ${conditional.rules.map((rule, index) => this._conditionalRuleTemplate(rule, index)).join("")}
            </div>
            <button type="button" class="nfx-add-rule" data-nfx-action="add-rule">
                <span class="nfx-add-rule__plus">+</span>${escapeHtml(this._t("addRule", "添加区间"))}
            </button>
            <div class="nfx-conditional__divider"></div>
            <div class="nfx-conditional__row">
                <span class="nfx-row__label">${escapeHtml(this._t("fallbackColor", "兜底颜色"))}</span>
                <button type="button" class="nfx-color-pill" data-nfx-action="fallback-color" aria-haspopup="listbox">
                    <span class="nfx-swatch" style="--nfx-swatch-soft:${fallback.soft};--nfx-swatch-color:${fallback.value}"></span>
                    <span>${escapeHtml(this._colorLabel(conditional.fallbackColor))}</span>
                    ${SVG_ICON("iconRight", "nfx-chevron")}
                </button>
            </div>
            <div class="nfx-conditional__row">
                <span class="nfx-row__label">${escapeHtml(this._t("marker", "达标标记"))}</span>
                <div class="nfx-inline">
                    <span class="nfx-switch nfx-switch--small" data-nfx-action="toggle-marker">
                        <input type="checkbox" data-nfx-action="marker-enabled" ${marker.enabled ? "checked" : ""} aria-label="${escapeHtml(this._t("marker", "达标标记"))}">
                        <span aria-hidden="true"></span>
                    </span>
                    <span class="nfx-threshold-prefix">≥</span>
                    <input class="nfx-input nfx-input--small" data-nfx-action="marker-threshold" type="number" step="any"
                        value="${Number.isFinite(marker.threshold) ? marker.threshold : 80}" ${marker.enabled ? "" : "disabled"}
                        aria-label="${escapeHtml(this._t("markerThreshold", "达标阈值"))}" title="${escapeHtml(this._t("markerThreshold", "达标阈值"))}">
                </div>
            </div>
            <div class="nfx-conditional__row ${marker.enabled ? "" : "fn__none"}">
                <span class="nfx-row__label">${escapeHtml(this._t("markerIcon", "达标图标"))}</span>
                <button type="button" class="nfx-icon-value" data-nfx-action="marker-icon" aria-haspopup="listbox" aria-expanded="false">
                    <span class="nfx-icon-glyph">${this._iconPreviewHtml(marker, "✓")}</span>
                    <span class="nfx-icon-name">${escapeHtml(this._iconValueLabel(marker))}</span>
                    ${SVG_ICON("iconRight", "nfx-chevron")}
                </button>
            </div>
            <div class="nfx-conditional__row ${marker.enabled && markerCustomActive ? "" : "fn__none"}">
                <span class="nfx-row__label">${escapeHtml(this._t("markerIconCustom", "自定义图标"))}</span>
                <input class="nfx-input nfx-input--text nfx-input--short" data-nfx-action="marker-custom" type="text" maxlength="2"
                    value="${escapeHtml(marker.custom || "")}"
                    placeholder="${escapeHtml(this._t("ratingCustomPlaceholder", "如 ♥"))}"
                    aria-label="${escapeHtml(this._t("markerIconCustom", "自定义图标"))}">
            </div>
            <div class="nfx-help nfx-conditional__hint">${escapeHtml(this._t("conditionalHint", "按从上到下顺序匹配，首个命中生效；\"介于\"包含上下边界。"))}</div>`;
        this._applyCollapseState();
    }

    _conditionalRuleTemplate(rule, index) {
        const color = resolveColor(rule.color);
        const isBetween = rule.type === "between";
        const valueInput = (field, value, label) => `
            <input class="nfx-rule-input" data-nfx-rule-field="${field}" type="number" step="any"
                value="${Number.isFinite(Number(value)) ? Number(value) : 0}" inputmode="decimal"
                aria-label="${escapeHtml(label)}">`;
        return `
            <div class="nfx-rule" data-rule-id="${escapeHtml(rule.id)}" data-rule-index="${index}">
                <div class="nfx-rule__main">
                    <select class="nfx-rule__type" data-nfx-rule-field="type" aria-label="${escapeHtml(this._t("ruleType", "区间类型"))}">
                        ${["lt", "lte", "between", "gte", "gt"].map((type) => `<option value="${type}" ${type === rule.type ? "selected" : ""}>${escapeHtml(this._ruleTypeLabel(type))}</option>`).join("")}
                    </select>
                    ${isBetween
                        ? `${valueInput("from", rule.from, this._t("ruleFrom", "下限"))}<span class="nfx-rule__to">${escapeHtml(this._t("ruleTo", "至"))}</span>${valueInput("to", rule.to, this._t("ruleTo", "上限"))}`
                        : valueInput("value", rule.value, this._t("ruleValue", "阈值"))}
                    <button type="button" class="nfx-rule__color" data-nfx-action="rule-color" data-rule-id="${escapeHtml(rule.id)}" aria-haspopup="listbox" title="${escapeHtml(this._colorLabel(rule.color))}">
                        <span class="nfx-swatch" style="--nfx-swatch-soft:${color.soft};--nfx-swatch-color:${color.value}"></span>
                    </button>
                </div>
                <div class="nfx-rule__actions">
                    <button type="button" class="nfx-rule__action" data-nfx-action="move-rule-up" data-rule-id="${escapeHtml(rule.id)}" title="${escapeHtml(this._t("moveUp", "上移"))}" ${index === 0 ? "disabled" : ""}>↑</button>
                    <button type="button" class="nfx-rule__action" data-nfx-action="move-rule-down" data-rule-id="${escapeHtml(rule.id)}" title="${escapeHtml(this._t("moveDown", "下移"))}">↓</button>
                    <button type="button" class="nfx-rule__action nfx-rule__action--remove" data-nfx-action="remove-rule" data-rule-id="${escapeHtml(rule.id)}" title="${escapeHtml(this._t("removeRule", "删除区间"))}">×</button>
                </div>
            </div>`;
    }

    _updateConditional(mutator, options = {}) {
        if (!this._panelState) {
            return;
        }
        const conditional = normalizeConditionalColor(this._panelState.config.conditionalColor);
        mutator(conditional);
        this._updatePanelConfig({conditionalColor: conditional}, {refreshPanel: false});
        this._renderPanelState();
        if (options.rerender !== false) {
            this._renderConditionalSection();
        }
    }

    _readRuleRow(row, allowEmpty = false) {
        const type = row.querySelector('[data-nfx-rule-field="type"]')?.value || "between";
        const read = (field) => {
            const input = row.querySelector(`[data-nfx-rule-field="${field}"]`);
            if (!input) {
                return undefined;
            }
            if (input.value.trim() === "") {
                return allowEmpty ? 0 : null;
            }
            const number = Number(input.value);
            return Number.isFinite(number) ? number : null;
        };
        const value = read("value");
        const from = read("from");
        const to = read("to");
        if (type === "between") {
            if (from === null || to === null) {
                return null;
            }
            return {type, from, to};
        }
        if (value === null) {
            return null;
        }
        return {type, value};
    }

    _updateRuleFromRow(row, allowEmpty = false) {
        if (!this._panelState) {
            return;
        }
        const id = row.getAttribute("data-rule-id");
        const conditional = normalizeConditionalColor(this._panelState.config.conditionalColor);
        const rule = conditional.rules.find((item) => item.id === id);
        if (!rule) {
            return;
        }
        const values = this._readRuleRow(row, allowEmpty);
        if (!values) {
            return;
        }
        Object.assign(rule, values);
        this._updatePanelConfig({conditionalColor: conditional}, {refreshPanel: false});
    }

    _toggleExtreme(key) {
        if (!this._panelState) {
            return;
        }
        const extremes = this._panelState.config.extremes || {};
        this._updatePanelConfig({extremes: {...extremes, [key]: !extremes[key]}});
    }

    _onPanelClick = (event) => {
        const actionElement = event.target?.closest?.("[data-nfx-action]");
        if (!actionElement || !this._panel?.contains(actionElement)) {
            return;
        }
        const action = actionElement.getAttribute("data-nfx-action");
        event.preventDefault();
        event.stopPropagation();

        if (action === "close") {
            this._closePanel();
            return;
        }
        if (action === "format") {
            this._toggleSubmenu("format", actionElement);
            return;
        }
        if (action === "decimals") {
            this._toggleSubmenu("decimals", actionElement);
            return;
        }
        if (action === "color") {
            this._toggleSubmenu("color", actionElement, {mode: "base"});
            return;
        }
        if (action === "rule-color") {
            this._toggleSubmenu("color", actionElement, {
                mode: "rule",
                ruleId: actionElement.getAttribute("data-rule-id"),
            });
            return;
        }
        if (action === "fallback-color") {
            this._toggleSubmenu("color", actionElement, {mode: "fallback"});
            return;
        }
        if (action === "show-value" || action === "toggle-show-value") {
            this._updatePanelConfig({showValue: !this._panelState.config.showValue});
            return;
        }
        if (action === "signed" || action === "toggle-signed") {
            this._updatePanelConfig({signed: !this._panelState.config.signed});
            return;
        }
        if (action === "template") {
            this._toggleSubmenu("template", actionElement);
            return;
        }
        if (action === "abbr") {
            this._toggleSubmenu("abbr", actionElement);
            return;
        }
        if (action === "toggle-section") {
            const section = actionElement.getAttribute("data-section");
            if (this._collapsedSections.has(section)) {
                this._collapsedSections.delete(section);
            } else {
                this._collapsedSections.add(section);
            }
            this._applyCollapseState();
            return;
        }
        if (action === "rating-icon") {
            this._toggleSubmenu("icon", actionElement, {target: "rating"});
            return;
        }
        if (action === "marker-icon") {
            this._toggleSubmenu("icon", actionElement, {target: "marker"});
            return;
        }
        if (action === "empty-display") {
            this._updatePanelConfig({emptyDisplay: actionElement.getAttribute("data-value")});
            return;
        }
        if (action === "extreme-zero" || action === "toggle-extreme-zero") {
            this._toggleExtreme("zero");
            return;
        }
        if (action === "extreme-max" || action === "toggle-extreme-max") {
            this._toggleExtreme("max");
            return;
        }
        if (action === "extreme-min" || action === "toggle-extreme-min") {
            this._toggleExtreme("min");
            return;
        }
        if (action === "tooltip" || action === "toggle-tooltip") {
            this._updatePanelConfig({tooltip: this._panelState.config.tooltip === false});
            return;
        }
        if (action === "value-align") {
            this._updatePanelConfig({valueAlign: actionElement.getAttribute("data-align")});
            return;
        }
        if (action === "conditional-enabled" || action === "toggle-conditional") {
            const enabled = !this._panelState.config.conditionalColor?.enabled;
            this._updateConditional((conditional) => {
                conditional.enabled = enabled;
                if (enabled && conditional.rules.length === 0) {
                    conditional.rules = this._defaultConditionalRules();
                }
            });
            return;
        }
        if (action === "marker-enabled" || action === "toggle-marker") {
            this._updateConditional((conditional) => {
                conditional.marker.enabled = !conditional.marker.enabled;
            });
            return;
        }
        if (action === "add-rule") {
            this._updateConditional((conditional) => {
                conditional.rules.push({
                    id: this._newRuleId(),
                    type: "between",
                    value: 0,
                    from: 0,
                    to: 100,
                    color: "blue",
                });
            });
            return;
        }
        if (action === "remove-rule") {
            const ruleId = actionElement.getAttribute("data-rule-id");
            this._updateConditional((conditional) => {
                conditional.rules = conditional.rules.filter((rule) => rule.id !== ruleId);
            });
            return;
        }
        if (action === "move-rule-up" || action === "move-rule-down") {
            const ruleId = actionElement.getAttribute("data-rule-id");
            const offset = action === "move-rule-up" ? -1 : 1;
            this._updateConditional((conditional) => {
                const index = conditional.rules.findIndex((rule) => rule.id === ruleId);
                const target = index + offset;
                if (index < 0 || target < 0 || target >= conditional.rules.length) {
                    return;
                }
                const [rule] = conditional.rules.splice(index, 1);
                conditional.rules.splice(target, 0, rule);
            });
            return;
        }
        if (action === "mode") {
            this._closeSubmenu();
            this._updatePanelConfig({display: actionElement.getAttribute("data-mode")});
            this._renderConditionalSection();
            return;
        }
        if (action === "reset") {
            this._closeSubmenu();
            const oldFormat = this._panelState.config.format;
            if (oldFormat !== "") {
                void this._writeNativeFormat(this._panelState, "", oldFormat);
            }
            this._deleteFieldConfig(this._panelState.avId, this._panelState.colId);
            this._panelState.config = normalizeFieldConfig(DEFAULT_FIELD_CONFIG);
            this._renderPanelState();
            this._renderConditionalSection();
            this._renderAll();
            showMessage(this._t("resetDone", "已恢复默认"), 1600);
        }
    };

    _onPanelInput = (event) => {
        const target = event.target;
        const action = target?.getAttribute?.("data-nfx-action");
        if (action === "prefix" || action === "suffix") {
            this._updatePanelConfig({[action]: target.value}, {refreshPanel: false});
            return;
        }
        if (action === "rating-max") {
            const value = Number(target.value);
            if (Number.isInteger(value) && value >= 1 && value <= 10) {
                this._updatePanelConfig({
                    rating: {...this._panelState.config.rating, max: value},
                }, {refreshPanel: false});
            }
            return;
        }
        if (action === "rating-custom") {
            this._updatePanelConfig({
                rating: {...this._panelState.config.rating, custom: target.value},
            }, {refreshPanel: false});
            return;
        }
        if (action === "marker-custom") {
            this._updateConditional((conditional) => {
                conditional.marker.custom = target.value;
            }, {rerender: false});
            return;
        }
        if (action === "divisor") {
            const value = Number(target.value);
            const valid = Number.isFinite(value) && value > 0;
            target.classList.toggle("nfx-input--invalid", !valid);
            if (valid) {
                this._updatePanelConfig({divisor: value}, {refreshPanel: false});
            }
            return;
        }
        if (action === "marker-threshold") {
            const value = Number(target.value);
            if (Number.isFinite(value)) {
                this._updateConditional((conditional) => {
                    conditional.marker.threshold = value;
                }, {rerender: false});
            }
            return;
        }
        const ruleRow = target?.closest?.("[data-rule-id]");
        if (ruleRow && target.matches?.("[data-nfx-rule-field]") && target.tagName !== "SELECT") {
            this._updateRuleFromRow(ruleRow);
        }
    };

    _onPanelChange = (event) => {
        const target = event.target;
        const action = target?.getAttribute?.("data-nfx-action");
        if (action === "extreme-zero") {
            this._toggleExtreme("zero");
            return;
        }
        if (action === "extreme-max") {
            this._toggleExtreme("max");
            return;
        }
        if (action === "extreme-min") {
            this._toggleExtreme("min");
            return;
        }
        if (action === "tooltip") {
            this._updatePanelConfig({tooltip: Boolean(target.checked)});
            return;
        }
        if (action === "prefix" || action === "suffix") {
            target.value = this._panelState.config[action] || "";
            return;
        }
        if (action === "rating-max") {
            const value = Number(target.value);
            if (!(Number.isInteger(value) && value >= 1 && value <= 10)) {
                target.value = String(this._panelState.config.rating?.max || 5);
            }
            return;
        }
        if (action === "rating-custom") {
            target.value = this._panelState.config.rating?.custom || "";
            return;
        }
        if (action === "marker-custom") {
            const conditional = normalizeConditionalColor(this._panelState.config.conditionalColor);
            target.value = conditional.marker.custom || "";
            return;
        }
        if (action === "show-value") {
            this._updatePanelConfig({showValue: Boolean(target.checked)});
            return;
        }
        if (action === "signed") {
            this._updatePanelConfig({signed: Boolean(target.checked)});
            return;
        }
        if (action === "conditional-enabled") {
            const enabled = Boolean(target.checked);
            this._updateConditional((conditional) => {
                conditional.enabled = enabled;
                if (enabled && conditional.rules.length === 0) {
                    conditional.rules = this._defaultConditionalRules();
                }
            });
            return;
        }
        if (action === "marker-enabled") {
            this._updateConditional((conditional) => {
                conditional.marker.enabled = Boolean(target.checked);
            });
            return;
        }
        if (action === "marker-threshold") {
            const value = Number(target.value);
            if (Number.isFinite(value)) {
                this._updateConditional((conditional) => {
                    conditional.marker.threshold = value;
                });
            }
            return;
        }
        if (action === "divisor") {
            const value = Number(target.value);
            if (!Number.isFinite(value) || value <= 0) {
                target.value = "100";
                target.classList.remove("nfx-input--invalid");
                this._updatePanelConfig({divisor: 100});
            }
            return;
        }
        const ruleRow = target?.closest?.("[data-rule-id]");
        if (ruleRow && target.matches?.("[data-nfx-rule-field]")) {
            if (target.tagName === "SELECT") {
                const ruleId = ruleRow.getAttribute("data-rule-id");
                const type = target.value;
                this._updateConditional((conditional) => {
                    const rule = conditional.rules.find((item) => item.id === ruleId);
                    if (!rule) {
                        return;
                    }
                    if (type === "between" && rule.type !== "between") {
                        rule.from = Number.isFinite(rule.value) ? rule.value : 0;
                        rule.to = (Number.isFinite(rule.value) ? rule.value : 0) + 20;
                    } else if (type !== "between" && rule.type === "between") {
                        rule.value = Number.isFinite(rule.from) ? rule.from : 0;
                    }
                    rule.type = type;
                });
            } else {
                this._updateRuleFromRow(ruleRow, true);
            }
        }
    };

    _updatePanelConfig(patch, options = {}) {
        if (!this._panelState) {
            return;
        }
        const next = normalizeFieldConfig({...this._panelState.config, ...patch});
        this._panelState.config = next;
        this._writeFieldConfig(this._panelState.avId, this._panelState.colId, next);
        this._renderAll();
        if (options.refreshPanel !== false) {
            this._renderPanelState();
        }
    }

    _toggleSubmenu(kind, anchor, context = {}) {
        const sameContext = JSON.stringify(this._submenuContext || {}) === JSON.stringify(context);
        if (this._submenu && this._submenuKind === kind && this._submenuAnchor === anchor && sameContext) {
            this._closeSubmenu();
            return;
        }
        this._openSubmenu(kind, anchor, context);
    }

    _applyColorSelection(colorKey, context = {}, rerender = true) {
        if (!this._panelState) {
            return;
        }
        if (context.mode === "rule") {
            this._updateConditional((conditional) => {
                const rule = conditional.rules.find((item) => item.id === context.ruleId);
                if (rule) {
                    rule.color = colorKey;
                }
            }, {rerender});
            return;
        }
        if (context.mode === "fallback") {
            this._updateConditional((conditional) => {
                conditional.fallbackColor = colorKey;
            }, {rerender});
            return;
        }
        this._updatePanelConfig({color: colorKey});
    }

    _iconConfigFor(target) {
        if (!this._panelState) {
            return {};
        }
        if (target === "marker") {
            return normalizeConditionalColor(this._panelState.config.conditionalColor).marker;
        }
        return this._panelState.config.rating || {};
    }

    _applyIconSelection(target, changes) {
        if (!this._panelState) {
            return;
        }
        if (target === "marker") {
            this._updateConditional((conditional) => {
                conditional.marker = {...conditional.marker, ...changes};
            });
            return;
        }
        this._updatePanelConfig({
            rating: {...this._panelState.config.rating, ...changes},
        });
    }

    _focusIconCustomInput(target) {
        requestAnimationFrame(() => {
            const input = this._panel?.querySelector(target === "marker"
                ? '[data-nfx-action="marker-custom"]'
                : '[data-nfx-action="rating-custom"]');
            input?.focus();
        });
    }

    _openSubmenu(kind, anchor, context = {}) {
        this._closeSubmenu();
        if (!this._panelState) {
            return;
        }
        const config = this._panelState.config;
        const menu = document.createElement("div");
        menu.className = "nfx-submenu";
        menu.setAttribute("role", "listbox");

        if (kind === "format") {
            NUMBER_FORMAT_KEYS.forEach((key) => {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "nfx-submenu__item";
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(key === config.format));
                if (key === config.format) {
                    item.classList.add("nfx-submenu__item--active");
                }
                item.innerHTML = `<span>${escapeHtml(getFormatLabel(key, this._languages()))}</span><span class="nfx-submenu__check">${key === config.format ? "✓" : ""}</span>`;
                item.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    this._applyFormatChange(key);
                    this._closeSubmenu();
                    anchor.focus();
                });
                menu.appendChild(item);
            });
        } else if (kind === "decimals") {
            const options = [
                ["default", this._t("decimalDefault", "默认")],
                [0, "0 " + this._t("digits", "位")],
                [1, "1 " + this._t("digits", "位")],
                [2, "2 " + this._t("digits", "位")],
                [3, "3 " + this._t("digits", "位")],
                [4, "4 " + this._t("digits", "位")],
            ];
            options.forEach(([value, label]) => {
                const valueKey = String(value);
                const current = String(config.decimals);
                const item = document.createElement("button");
                item.type = "button";
                item.className = "nfx-submenu__item";
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(valueKey === current));
                if (valueKey === current) {
                    item.classList.add("nfx-submenu__item--active");
                }
                item.innerHTML = `<span>${escapeHtml(label)}</span><span class="nfx-submenu__check">${valueKey === current ? "✓" : ""}</span>`;
                item.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    this._updatePanelConfig({decimals: value});
                    this._closeSubmenu();
                    anchor.focus();
                });
                menu.appendChild(item);
            });
        } else if (kind === "template") {
            menu.classList.add("nfx-submenu--templates");
            this._templates().forEach((template) => {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "nfx-submenu__item";
                item.setAttribute("role", "option");
                item.innerHTML = `<span>${escapeHtml(template.label)}</span><span class="nfx-submenu__check">→</span>`;
                item.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    this._applyTemplate(template.patch);
                    this._closeSubmenu();
                    if (anchor.isConnected) {
                        anchor.focus();
                    }
                });
                menu.appendChild(item);
            });
            const hint = document.createElement("div");
            hint.className = "nfx-help nfx-template-hint";
            hint.textContent = this._t("templateHint", "套用后仍可继续微调");
            menu.appendChild(hint);
        } else if (kind === "abbr") {
            const options = [
                {value: "none", label: this._t("abbrNone", "不缩写"), sample: "12,800"},
                {value: "cn", label: this._t("abbrCn", "万 / 亿"), sample: "1.28万"},
                {value: "en", label: this._t("abbrEn", "k / M / B"), sample: "12.8k"},
            ];
            options.forEach(({value, label, sample}) => {
                const current = normalizeAbbr(config.abbr);
                const item = document.createElement("button");
                item.type = "button";
                item.className = "nfx-submenu__item";
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(value === current));
                if (value === current) {
                    item.classList.add("nfx-submenu__item--active");
                }
                item.innerHTML = `<span>${escapeHtml(label)}</span><span class="nfx-submenu__hint">${value === current ? "✓" : escapeHtml(sample)}</span>`;
                item.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    this._updatePanelConfig({abbr: value});
                    this._closeSubmenu();
                    anchor.focus();
                });
                menu.appendChild(item);
            });
        } else if (kind === "icon") {
            menu.classList.add("nfx-submenu--icons");
            const target = context.target === "marker" ? "marker" : "rating";
            const current = this._iconConfigFor(target);
            const fallbackGlyph = target === "marker" ? "✓" : "★";
            ICON_KEYS.filter((key) => key !== "siyuan").forEach((key) => {
                const glyph = key === "custom"
                    ? (current.custom || fallbackGlyph)
                    : ICON_GLYPHS[key];
                const item = document.createElement("button");
                item.type = "button";
                item.className = "nfx-submenu__item";
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(key === current.icon));
                if (key === current.icon) {
                    item.classList.add("nfx-submenu__item--active");
                }
                item.innerHTML = `
                    <span class="nfx-submenu__icon">${escapeHtml(glyph)}</span>
                    <span class="nfx-submenu__icon-label">${escapeHtml(this._ratingIconLabel(key))}</span>
                    <span class="nfx-submenu__check">${key === current.icon ? "✓" : ""}</span>`;
                item.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    this._applyIconSelection(target, {icon: key});
                    this._closeSubmenu();
                    if (anchor.isConnected) {
                        anchor.focus();
                    }
                    if (key === "custom") {
                        this._focusIconCustomInput(target);
                    }
                });
                menu.appendChild(item);
            });
            const nativeItem = document.createElement("button");
            nativeItem.type = "button";
            nativeItem.className = "nfx-submenu__item nfx-submenu__item--native";
            nativeItem.setAttribute("role", "option");
            nativeItem.setAttribute("aria-selected", String(current.icon === "siyuan"));
            if (current.icon === "siyuan") {
                nativeItem.classList.add("nfx-submenu__item--active");
            }
            nativeItem.innerHTML = `
                <span class="nfx-submenu__icon">${nativeIconSvg(current.icon === "siyuan" && current.siyuanIcon ? current.siyuanIcon : "iconStar", "nfx-icon-preview nfx-icon-preview--svg")}</span>
                <span class="nfx-submenu__icon-label">${escapeHtml(this._t("ratingIconNative", "思源原生图标"))}</span>
                <span class="nfx-submenu__check">›</span>`;
            nativeItem.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                this._openSubmenu("native-icon", anchor, {target});
            });
            menu.appendChild(nativeItem);
        } else if (kind === "native-icon") {
            menu.classList.add("nfx-submenu--native");
            const target = context.target === "marker" ? "marker" : "rating";
            const current = this._iconConfigFor(target);
            const search = document.createElement("input");
            search.type = "search";
            search.className = "nfx-icon-search";
            search.placeholder = this._t("searchIcon", "搜索图标名，如 star");
            search.setAttribute("aria-label", this._t("searchIcon", "搜索图标名，如 star"));
            search.addEventListener("input", () => {
                renderGrid(search.value.trim().toLowerCase());
            });
            search.addEventListener("click", (event) => event.stopPropagation());
            const grid = document.createElement("div");
            grid.className = "nfx-icongrid";
            const empty = document.createElement("div");
            empty.className = "nfx-help nfx-icongrid__empty";
            empty.textContent = this._t("iconNotFound", "没有匹配的图标");
            const ids = this._siyuanIconIds();
            const renderGrid = (query = "") => {
                grid.innerHTML = "";
                const list = ids.filter((id) => !query || id.toLowerCase().includes(query));
                if (!list.length) {
                    grid.appendChild(empty);
                    return;
                }
                list.forEach((id) => {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.className = "nfx-icon-cell";
                    item.title = id;
                    item.setAttribute("aria-label", id);
                    if (current.icon === "siyuan" && current.siyuanIcon === id) {
                        item.classList.add("nfx-icon-cell--active");
                    }
                    item.innerHTML = nativeIconSvg(id, "nfx-icon-cell__svg");
                    item.addEventListener("click", (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        this._applyIconSelection(target, {icon: "siyuan", siyuanIcon: id});
                        this._closeSubmenu();
                        if (anchor.isConnected) {
                            anchor.focus();
                        }
                    });
                    grid.appendChild(item);
                });
            };
            renderGrid();
            const hint = document.createElement("div");
            hint.className = "nfx-help nfx-icongrid__hint";
            hint.textContent = this._t("nativeIconHint", "图标来自当前思源图标库");
            const manual = document.createElement("div");
            manual.className = "nfx-icon-manual";
            manual.innerHTML = `
                <input class="nfx-icon-manual__input" type="text" placeholder="${escapeHtml(this._t("manualIconPlaceholder", "或输入图标名 iconStar"))}"
                    aria-label="${escapeHtml(this._t("manualIconPlaceholder", "或输入图标名 iconStar"))}">
                <button type="button" class="nfx-icon-manual__apply">${escapeHtml(this._t("applyIconName", "使用"))}</button>`;
            const manualInput = manual.querySelector(".nfx-icon-manual__input");
            manualInput.addEventListener("click", (event) => event.stopPropagation());
            manual.querySelector(".nfx-icon-manual__apply").addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                const iconId = manualInput.value.trim().replace(/^#/, "");
                if (!iconId) {
                    manualInput.focus();
                    return;
                }
                this._applyIconSelection(target, {icon: "siyuan", siyuanIcon: iconId});
                this._closeSubmenu();
                if (anchor.isConnected) {
                    anchor.focus();
                }
            });
            menu.appendChild(search);
            menu.appendChild(grid);
            menu.appendChild(hint);
            menu.appendChild(manual);
        } else if (kind === "color") {
            menu.classList.add("nfx-submenu--colors");
            const conditional = normalizeConditionalColor(config.conditionalColor);
            let current = config.color;
            let rule = null;
            if (context.mode === "fallback") {
                current = conditional.fallbackColor;
            } else if (context.mode === "rule") {
                rule = conditional.rules.find((item) => item.id === context.ruleId);
                current = rule?.color || "green";
            }
            const currentResolved = resolveColor(current);
            const grid = document.createElement("div");
            grid.className = "nfx-colorgrid";
            Object.entries(COLORS).forEach(([key, color]) => {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "nfx-color-option";
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(key === current));
                if (key === current) {
                    item.classList.add("nfx-color-option--active");
                }
                item.innerHTML = `
                    <span class="nfx-color-option__swatch" style="--nfx-swatch-soft:${color.soft};--nfx-swatch-color:${color.value}"></span>
                    <span>${escapeHtml(this._t(color.labelKey, color.fallback))}</span>`;
                item.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    this._applyColorSelection(key, context);
                    this._closeSubmenu();
                    if (anchor.isConnected) {
                        anchor.focus();
                    }
                });
                grid.appendChild(item);
            });
            menu.appendChild(grid);

            const custom = document.createElement("div");
            custom.className = "nfx-color-custom";
            custom.innerHTML = `
                <span class="nfx-color-option__swatch" style="--nfx-swatch-soft:${currentResolved.soft};--nfx-swatch-color:${currentResolved.value}"></span>
                <span>${escapeHtml(this._t("customColor", "自定义"))}</span>
                <span class="nfx-color-custom__hex">${escapeHtml(currentResolved.value.toUpperCase())}</span>
                <input type="color" class="nfx-color-input" value="${currentResolved.value}" aria-label="${escapeHtml(this._t("customColor", "自定义"))}">`;
            const colorInput = custom.querySelector(".nfx-color-input");
            colorInput.addEventListener("input", () => {
                this._applyColorSelection(colorInput.value, context, false);
                custom.querySelector(".nfx-color-option__swatch").style.setProperty("--nfx-swatch-color", colorInput.value);
                custom.querySelector(".nfx-color-custom__hex").textContent = colorInput.value.toUpperCase();
            });
            colorInput.addEventListener("change", () => {
                this._applyColorSelection(colorInput.value, context, true);
                this._closeSubmenu();
            });
            menu.appendChild(custom);
        }

        document.body.appendChild(menu);
        this._submenu = menu;
        this._submenuAnchor = anchor;
        this._submenuKind = kind;
        this._submenuContext = context;
        anchor.setAttribute("aria-expanded", "true");
        this._positionSubmenu(menu, anchor);
    }

    _positionSubmenu(menu, anchor) {
        const rect = anchor.getBoundingClientRect();
        const menuRect = menu.getBoundingClientRect();
        let left = rect.left;
        let top = rect.bottom + 4;
        if (left + menuRect.width > window.innerWidth - 8) {
            left = Math.max(8, rect.right - menuRect.width);
        }
        if (top + menuRect.height > window.innerHeight - 8) {
            top = Math.max(8, rect.top - menuRect.height - 4);
        }
        menu.style.left = `${Math.round(left)}px`;
        menu.style.top = `${Math.round(top)}px`;
    }

    _closeSubmenu() {
        this._submenu?.remove();
        this._submenu = null;
        this._submenuAnchor?.setAttribute("aria-expanded", "false");
        this._submenuAnchor = null;
        this._submenuKind = "";
        this._submenuContext = null;
    }

    _positionPanel() {
        if (!this._panel || !this._panelState) {
            return;
        }
        let headerEl = this._panelState.headerEl;
        if (!headerEl?.isConnected) {
            headerEl = document.querySelector(
                `.av[data-av-id="${this._panelState.avId}"] .av__row--header .av__cell--header[data-col-id="${this._panelState.colId}"]`,
            );
        }
        const panel = this._panel;
        const panelRect = panel.getBoundingClientRect();
        let left = Math.max(12, (window.innerWidth - panelRect.width) / 2);
        let top = Math.max(12, (window.innerHeight - panelRect.height) / 2);
        if (headerEl?.isConnected) {
            const rect = headerEl.getBoundingClientRect();
            // 优先贴在字段右侧，避免面板遮住正在配置的列；右侧空间不足时贴视口右侧。
            left = rect.right + 8;
            top = rect.bottom + 8;
            if (left + panelRect.width > window.innerWidth - 12) {
                left = window.innerWidth - panelRect.width - 12;
            }
            if (top + panelRect.height > window.innerHeight - 12) {
                top = rect.top - panelRect.height - 8;
            }
        }
        left = Math.max(12, Math.min(left, window.innerWidth - panelRect.width - 12));
        top = Math.max(12, Math.min(top, window.innerHeight - panelRect.height - 12));
        panel.style.left = `${Math.round(left)}px`;
        panel.style.top = `${Math.round(top)}px`;
    }

    _closePanel(restoreFocus = true) {
        this._closeSubmenu();
        this._panel?.remove();
        this._scrim?.remove();
        this._panel = null;
        this._scrim = null;
        this._panelState = null;
        window.removeEventListener("resize", this._onWindowChange);
        window.removeEventListener("scroll", this._onWindowScroll, true);
        if (restoreFocus && this._panelReturnFocus?.isConnected) {
            this._panelReturnFocus.focus({preventScroll: true});
        }
        this._panelReturnFocus = null;
    }

    _onDocumentKeyDown = (event) => {
        if (event.key !== "Escape") {
            return;
        }
        if (this._submenu) {
            this._closeSubmenu();
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (this._panel) {
            this._closePanel();
            event.preventDefault();
            event.stopPropagation();
        }
    };

    _onWindowChange = () => {
        if (this._panel) {
            this._syncPanelHeight();
            this._positionPanel();
            this._positionSubmenuIfOpen();
        }
    };

    _positionSubmenuIfOpen() {
        if (this._submenu && this._submenuAnchor) {
            this._positionSubmenu(this._submenu, this._submenuAnchor);
        }
    }

    _onWindowScroll = (event) => {
        if (this._tooltip) {
            this._hideTooltip();
        }
        if (!this._panel) {
            return;
        }
        if (this._panel.contains(event.target) || this._submenu?.contains(event.target)) {
            return;
        }
        this._closePanel();
    };
}

module.exports = DbNumberFormatPlugin;
})();
