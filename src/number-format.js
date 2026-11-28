/*!
 * 数据库数字格式 - 格式化核心
 * 与思源原生数字格式键保持一致，便于直接复用原生文案与规则。
 */

export const NUMBER_FORMAT_KEYS = [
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
export const CURRENCY_FORMATS = {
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

export const FORMAT_LABELS_ZH = {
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
export const DISPLAY_MODES = ["number", "bar", "ring", "rating"];
export const VALUE_ALIGNS = ["left", "right"];
export const CONDITIONAL_RULE_TYPES = ["lt", "lte", "gt", "gte", "between"];
export const ABBR_MODES = ["none", "cn", "en"];
export const EMPTY_DISPLAYS = ["none", "dash"];

/** 星级 / 图标映射的内置字形；custom 使用用户输入，siyuan 使用思源原生图标。 */
export const ICON_GLYPHS = {
    star: "★",
    dot: "●",
    heart: "♥",
    flame: "🔥",
    check: "✓",
    flag: "⚑",
    custom: "",
    siyuan: "",
};
export const ICON_KEYS = Object.keys(ICON_GLYPHS);
/** 兼容旧命名。 */
export const RATING_ICONS = ICON_GLYPHS;
export const RATING_ICON_KEYS = ICON_KEYS;

/** 大数缩写的进位单位。中文用万 / 亿，英文用 k / M / B。 */
const ABBR_UNITS = {
    cn: [[1e8, "亿"], [1e4, "万"]],
    en: [[1e9, "B"], [1e6, "M"], [1e3, "k"]],
};

export const COLORS = {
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

export const DEFAULT_EXTREMES = Object.freeze({zero: false, max: false, min: false});
export const DEFAULT_RATING = Object.freeze({
    max: 5,
    icon: "star",
    custom: "",
    siyuanIcon: "",
});

export const DEFAULT_FIELD_CONFIG = Object.freeze({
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

export function normalizeFormat(format) {
    return NUMBER_FORMAT_KEYS.includes(format) ? format : "";
}

export function normalizeDecimals(value) {
    if (value === "default" || value === "" || value === null || typeof value === "undefined") {
        return "default";
    }
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 && number <= 4 ? number : "default";
}

export function normalizeDisplay(value) {
    if (value === "circle") {
        return "ring";
    }
    return DISPLAY_MODES.includes(value) ? value : "number";
}

export function normalizeDivisor(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 100;
}

function normalizeAffix(value) {
    if (typeof value !== "string") {
        return "";
    }
    return Array.from(value.trim()).slice(0, 8).join("");
}

export function normalizePrefix(value) {
    return normalizeAffix(value);
}

export function normalizeSuffix(value) {
    return normalizeAffix(value);
}

export function normalizeAbbr(value) {
    return ABBR_MODES.includes(value) ? value : "none";
}

export function normalizeEmptyDisplay(value) {
    return value === "dash" ? "dash" : "none";
}

export function normalizeExtremes(input) {
    const source = input && typeof input === "object" ? input : {};
    return {
        zero: source.zero === true,
        max: source.max === true,
        min: source.min === true,
    };
}

export function normalizeRating(input) {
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
export function normalizeIcon(input, fallback = "star") {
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
export function isSiyuanIcon(input) {
    return normalizeIcon(input).icon === "siyuan";
}

/** 内置图标字形；原生图标返回空字符串，交给调用方渲染 SVG。 */
export function resolveIconGlyph(input, fallback = "★") {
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
export function resolveRatingGlyph(rating) {
    return resolveIconGlyph(rating, "★");
}

/** 达标标记：开关、阈值与图标。 */
export function normalizeMarker(input) {
    const source = input && typeof input === "object" ? input : {};
    const threshold = Number(source.threshold);
    return {
        enabled: source.enabled === true,
        threshold: Number.isFinite(threshold) ? threshold : 80,
        ...normalizeIcon(source, "check"),
    };
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isHexColor(value) {
    return typeof value === "string" && HEX_COLOR.test(value);
}

export function normalizeColor(value) {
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
export function resolveColor(value) {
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

export function contrastText(hexColor) {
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

export function normalizeValueAlign(value) {
    return value === "right" ? "right" : "left";
}

export function normalizeConditionalRule(input, index = 0) {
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

export function normalizeConditionalColor(input) {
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

export function matchConditionalRule(value, rule) {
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
export function resolveFieldColor(config, value) {
    const source = config && typeof config === "object" ? config : {};
    const conditional = normalizeConditionalColor(source.conditionalColor);
    if (conditional.enabled) {
        const matched = conditional.rules.find((rule) => matchConditionalRule(value, rule));
        return resolveColor(matched ? matched.color : conditional.fallbackColor);
    }
    return resolveColor(source.color);
}

export function isMarkerAchieved(config, value) {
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
export function normalizeFieldConfig(input) {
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
export function isPlainNumberConfig(config) {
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
export function abbreviateNumber(value, mode = "none") {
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
export function formatNumber(value, format = "", decimals = "default", options = {}) {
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
export function formatRawValue(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return "";
    }
    return new Intl.NumberFormat("en-US", {
        useGrouping: true,
        maximumFractionDigits: 4,
    }).format(number);
}

export function getFormatLabel(format, languages = {}) {
    const key = normalizeFormat(format);
    if (key === "") {
        return languages.numberFormatNone || FORMAT_LABELS_ZH[""];
    }
    return languages[`numberFormat${key}`] || FORMAT_LABELS_ZH[key] || key;
}

/**
 * 计算图形进度。负值不绘制，超过分母时封顶为 100%。
 */
export function computeRatio(value, divisor) {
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
export function computeBarGeometry(value, divisor, signed = false) {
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
export function computeRatingFill(value, divisor, max = 5) {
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
export function computeColumnStats(values) {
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
export function computeRank(value, values) {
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
