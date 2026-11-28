import test from "node:test";
import assert from "node:assert/strict";
import {
    NUMBER_FORMAT_KEYS,
    computeBarGeometry,
    computeColumnStats,
    computeRank,
    computeRatingFill,
    computeRatio,
    contrastText,
    formatNumber,
    getFormatLabel,
    isMarkerAchieved,
    isPlainNumberConfig,
    matchConditionalRule,
    normalizeColor,
    normalizeDecimals,
    normalizeEmptyDisplay,
    normalizeExtremes,
    normalizeFieldConfig,
    normalizeMarker,
    normalizeRating,
    resolveColor,
    resolveFieldColor,
    resolveIconGlyph,
    resolveRatingGlyph,
} from "../src/number-format.js";

test("native format key list stays in sync with SiYuan", () => {
    assert.deepEqual(NUMBER_FORMAT_KEYS, [
        "", "commas", "percent",
        "USD", "CNY", "EUR", "GBP", "JPY", "RUB", "INR", "KRW", "TRY",
        "CAD", "CHF", "THB", "AUD", "HKD", "TWD", "MOP", "SGD", "NZD", "ILS",
    ]);
});

test("plain numbers keep native precision and support fixed decimals", () => {
    assert.equal(formatNumber(70), "70");
    assert.equal(formatNumber(70, "", 2), "70.00");
    assert.equal(formatNumber(-12.5), "-12.5");
});

test("thousands separator", () => {
    assert.equal(formatNumber(1234.5, "commas"), "1,234.5");
    assert.equal(formatNumber(1234.5, "commas", 2), "1,234.50");
    assert.equal(formatNumber(1234.56789, "commas"), "1,234.56789");
});

test("percentage uses native multiply-by-100 semantics", () => {
    assert.equal(formatNumber(70, "percent"), "7000%");
    assert.equal(formatNumber(0.2567, "percent"), "25.67%");
    assert.equal(formatNumber(0.2567, "percent", 1), "25.7%");
});

test("currency formats use native symbols and default decimals", () => {
    assert.equal(formatNumber(1234.5, "USD"), "$1,234.50");
    assert.equal(formatNumber(1234.5, "CNY"), "CN¥1,234.50");
    assert.equal(formatNumber(1234.5, "EUR"), "€1.234,50");
    assert.equal(formatNumber(1234.5, "GBP"), "£1,234.50");
    assert.equal(formatNumber(1234.5, "JPY"), "¥1,235");
    assert.equal(formatNumber(1234.5, "KRW"), "₩1,235");
    assert.equal(formatNumber(1234.5, "JPY", 2), "¥1,234.50");
});

test("format labels prefer SiYuan language strings", () => {
    assert.equal(getFormatLabel("CNY", {numberFormatCNY: "人民币"}), "人民币");
    assert.equal(getFormatLabel("CNY", {}), "人民币");
    assert.equal(getFormatLabel("", {}), "数字");
});

test("ratio clamps values into 0..1 and guards the divisor", () => {
    assert.equal(computeRatio(70, 100), 0.7);
    assert.equal(computeRatio(150, 100), 1);
    assert.equal(computeRatio(-5, 100), 0);
    assert.equal(computeRatio(50, 0), 0.5);
});

test("signed bars split positive and negative around the centre", () => {
    assert.deepEqual(computeBarGeometry(70, 100, false), {
        ratio: 0.7, direction: "positive", widthPercent: 70, signed: false,
    });
    assert.deepEqual(computeBarGeometry(-50, 100, true), {
        ratio: 0.5, direction: "negative", widthPercent: 25, signed: true,
    });
    assert.deepEqual(computeBarGeometry(150, 100, true), {
        ratio: 1, direction: "positive", widthPercent: 50, signed: true,
    });
    assert.equal(computeBarGeometry(-5, 100, false).widthPercent, 0);
});

test("config normalization accepts legacy keys and rejects invalid values", () => {
    const config = normalizeFieldConfig({
        displayMode: "circle",
        divide: 80,
        color: "not-a-color",
        decimals: 9,
        format: "nope",
    });
    assert.deepEqual(config, {
        display: "ring",
        divisor: 80,
        color: "green",
        decimals: "default",
        format: "",
        showValue: true,
        valueAlign: "left",
        signed: false,
        prefix: "",
        suffix: "",
        abbr: "none",
        emptyDisplay: "none",
        extremes: {zero: false, max: false, min: false},
        tooltip: true,
        rating: {max: 5, icon: "star", custom: "", siyuanIcon: ""},
        conditionalColor: {
            enabled: false,
            rules: [],
            fallbackColor: "gray",
            marker: {enabled: false, threshold: 80, icon: "check", custom: "", siyuanIcon: ""},
        },
    });
    assert.equal(normalizeDecimals(4), 4);
    assert.equal(normalizeDecimals("3"), 3);
    assert.equal(normalizeDecimals(5), "default");
});

test("prefix, suffix and big-number abbreviation compose with native formats", () => {
    assert.equal(formatNumber(12800, "", "default", {abbr: "cn"}), "1.28万");
    assert.equal(formatNumber(12800, "", 0, {abbr: "cn"}), "1.28万");
    assert.equal(formatNumber(12000, "", "default", {abbr: "cn"}), "1.2万");
    assert.equal(formatNumber(12900, "", "default", {abbr: "cn"}), "1.29万");
    assert.equal(formatNumber(128000000, "", "default", {abbr: "cn"}), "1.28亿");
    assert.equal(formatNumber(12800, "", "default", {abbr: "en"}), "12.8k");
    assert.equal(formatNumber(128000000, "", "default", {abbr: "en"}), "128M");
    assert.equal(formatNumber(9999, "", "default", {abbr: "cn"}), "9999");
    assert.equal(formatNumber(12800, "commas", 2, {abbr: "cn"}), "1.28万");
    assert.equal(formatNumber(1280, "CNY", 2, {abbr: "cn"}), "CN¥1,280.00");
    assert.equal(formatNumber(12800, "CNY", "default", {abbr: "cn"}), "CN¥1.28万");
    assert.equal(formatNumber(70, "", "default", {prefix: "¥", suffix: "分"}), "¥70分");
    assert.equal(formatNumber(-12.5, "", 1, {prefix: "", suffix: "kg"}), "-12.5kg");
    assert.equal(formatNumber(0.2567, "percent", 1, {prefix: "约", suffix: "!"}), "约25.7%!");
    assert.equal(formatNumber(12800, "percent", "default", {abbr: "cn"}), "1280000%");
    assert.equal(formatNumber(12800, "", "default", {prefix: "  ¥  "}), "¥12800");
});

test("rating mapping converts values into 0..max icons", () => {
    assert.deepEqual(computeRatingFill(4, 5, 5), {filled: 4, total: 5});
    assert.deepEqual(computeRatingFill(3.5, 5, 5), {filled: 3.5, total: 5});
    assert.deepEqual(computeRatingFill(8, 5, 5), {filled: 5, total: 5});
    assert.deepEqual(computeRatingFill(-2, 5, 5), {filled: 0, total: 5});
    assert.equal(resolveRatingGlyph({icon: "star"}), "★");
    assert.equal(resolveRatingGlyph({icon: "flame"}), "🔥");
    assert.equal(resolveRatingGlyph({icon: "custom", custom: "♥"}), "♥");
    assert.equal(resolveIconGlyph({icon: "siyuan", siyuanIcon: "iconStar"}, "★"), "");
    assert.equal(resolveIconGlyph({icon: "custom", custom: ""}, "✓"), "✓");
    assert.deepEqual(normalizeMarker({
        enabled: true, threshold: 70, icon: "siyuan", siyuanIcon: "#iconHeart",
    }), {
        enabled: true, threshold: 70, icon: "siyuan", custom: "", siyuanIcon: "iconHeart",
    });
    assert.deepEqual(normalizeRating({max: 12}), {max: 5, icon: "star", custom: "", siyuanIcon: ""});
    assert.deepEqual(normalizeRating({max: "3", icon: "nope", custom: "🔥🔥🔥"}), {
        max: 3, icon: "star", custom: "🔥🔥", siyuanIcon: "",
    });
    assert.deepEqual(normalizeRating({icon: "siyuan", siyuanIcon: "#iconStar"}), {
        max: 5, icon: "siyuan", custom: "", siyuanIcon: "iconStar",
    });
});

test("column stats and competition ranking power the hover details", () => {
    const stats = computeColumnStats([12, 5, 12, 8]);
    assert.deepEqual(stats, {count: 4, max: 12, min: 5, sum: 37});
    assert.deepEqual(computeColumnStats([]), {count: 0, max: 0, min: 0, sum: 0});
    assert.equal(computeRank(12, [12, 5, 12, 8]), 1);
    assert.equal(computeRank(8, [12, 5, 12, 8]), 3);
    assert.equal(computeRank(5, [12, 5, 12, 8]), 4);
    assert.equal(computeRank("x", [12, 5]), 0);
});

test("fallback options normalize and plain number detection stays accurate", () => {
    assert.equal(normalizeEmptyDisplay("dash"), "dash");
    assert.equal(normalizeEmptyDisplay("nope"), "none");
    assert.deepEqual(normalizeExtremes({zero: true, max: 1, min: "1"}), {
        zero: true, max: false, min: false,
    });
    const plain = normalizeFieldConfig({display: "number"});
    assert.equal(isPlainNumberConfig(plain), true);
    assert.equal(isPlainNumberConfig({...plain, prefix: "¥"}), false);
    assert.equal(isPlainNumberConfig({...plain, abbr: "cn"}), false);
    assert.equal(isPlainNumberConfig({...plain, extremes: {zero: true}}), false);
    assert.equal(isPlainNumberConfig({...plain, display: "bar"}), false);
});

test("colors support presets and custom hex values", () => {
    assert.equal(normalizeColor("blue"), "blue");
    assert.equal(normalizeColor("#ABCDEF"), "#abcdef");
    assert.equal(normalizeColor("not-a-color"), "green");
    assert.equal(resolveColor("blue").value, "#3370FF");
    assert.equal(resolveColor("#123456").soft, "#1234561A");
    assert.equal(contrastText("#4CAF50"), "#1f2329");
    assert.equal(contrastText("#3370FF"), "#ffffff");
});

test("conditional ranges include boundaries and match in order", () => {
    const lessThan60 = {type: "lt", value: 60};
    const between = {type: "between", from: 60, to: 80};
    const greaterThan80 = {type: "gt", value: 80};
    assert.equal(matchConditionalRule(59.99, lessThan60), true);
    assert.equal(matchConditionalRule(60, lessThan60), false);
    assert.equal(matchConditionalRule(60, between), true);
    assert.equal(matchConditionalRule(80, between), true);
    assert.equal(matchConditionalRule(80, greaterThan80), false);
    assert.equal(matchConditionalRule(80.01, greaterThan80), true);
});

test("conditional colors override the single color and use fallback", () => {
    const config = {
        color: "blue",
        conditionalColor: {
            enabled: true,
            rules: [
                {id: "a", type: "lt", value: 60, color: "red"},
                {id: "b", type: "between", from: 60, to: 80, color: "orange"},
            ],
            fallbackColor: "gray",
            marker: {enabled: true, threshold: 70},
        },
    };
    assert.equal(resolveFieldColor(config, 25).value, "#F54A45");
    assert.equal(resolveFieldColor(config, 70).value, "#FF8A00");
    assert.equal(resolveFieldColor(config, 90).value, "#8F959E");
    assert.equal(resolveFieldColor(config, 90).key, "gray");
    assert.equal(resolveFieldColor({...config, conditionalColor: {...config.conditionalColor, enabled: false}}, 25).value, "#3370FF");
    assert.equal(resolveFieldColor({
        ...config,
        conditionalColor: {...config.conditionalColor, rules: []},
    }, 25).key, "gray");
    assert.equal(isMarkerAchieved(config, 70), true);
    assert.equal(isMarkerAchieved(config, 69.9), false);
    assert.equal(isMarkerAchieved({...config, conditionalColor: {...config.conditionalColor, enabled: false}}, 90), false);
});
