/*!
 * 无外部依赖的构建脚本。
 * 思源前端以 (function anonymous(require, module, exports){ ... }) 的形式加载插件，
 * 因此这里把 ES Module 源码打包成一段 CommonJS IIFE，避免运行时 import 语法错误。
 */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const formatterPath = path.join(root, "src", "number-format.js");
const pluginPath = path.join(root, "src", "plugin.js");
const outputPath = path.join(root, "index.js");

const formatterSource = fs.readFileSync(formatterPath, "utf8");
const formatterBody = formatterSource.replace(/^export\s+/gm, "");
const formatterExports = [
    "ABBR_MODES",
    "COLORS",
    "CONDITIONAL_RULE_TYPES",
    "DEFAULT_EXTREMES",
    "DEFAULT_FIELD_CONFIG",
    "DEFAULT_RATING",
    "DISPLAY_MODES",
    "EMPTY_DISPLAYS",
    "FORMAT_LABELS_ZH",
    "NUMBER_FORMAT_KEYS",
    "CURRENCY_FORMATS",
    "ICON_GLYPHS",
    "ICON_KEYS",
    "RATING_ICONS",
    "RATING_ICON_KEYS",
    "VALUE_ALIGNS",
    "abbreviateNumber",
    "computeBarGeometry",
    "computeColumnStats",
    "computeRank",
    "computeRatio",
    "computeRatingFill",
    "contrastText",
    "formatNumber",
    "formatRawValue",
    "getFormatLabel",
    "isHexColor",
    "isMarkerAchieved",
    "isPlainNumberConfig",
    "isSiyuanIcon",
    "matchConditionalRule",
    "normalizeAbbr",
    "normalizeColor",
    "normalizeConditionalColor",
    "normalizeConditionalRule",
    "normalizeDecimals",
    "normalizeDisplay",
    "normalizeDivisor",
    "normalizeEmptyDisplay",
    "normalizeExtremes",
    "normalizeFieldConfig",
    "normalizeFormat",
    "normalizeIcon",
    "normalizeMarker",
    "normalizePrefix",
    "normalizeRating",
    "normalizeSuffix",
    "normalizeValueAlign",
    "resolveColor",
    "resolveFieldColor",
    "resolveIconGlyph",
    "resolveRatingGlyph",
];

let pluginSource = fs.readFileSync(pluginPath, "utf8");
const siyuanImport = 'import {Menu, Plugin, fetchSyncPost, showMessage} from "siyuan";';
if (!pluginSource.includes(siyuanImport)) {
    throw new Error('Could not find the "siyuan" import in src/plugin.js');
}
pluginSource = pluginSource.replace(siyuanImport, "");

const numberImportStart = pluginSource.indexOf('import {\n    COLORS,');
const numberImportEndMarker = '} from "./src/number-format.js";';
const numberImportEnd = numberImportStart >= 0
    ? pluginSource.indexOf(numberImportEndMarker, numberImportStart)
    : -1;
if (numberImportStart < 0 || numberImportEnd < 0) {
    throw new Error("Could not find the number-format import in src/plugin.js");
}
pluginSource = pluginSource.slice(0, numberImportStart) +
    pluginSource.slice(numberImportEnd + numberImportEndMarker.length);

pluginSource = pluginSource.replace(
    "export default class DbNumberFormatPlugin extends Plugin",
    "class DbNumberFormatPlugin extends Plugin",
);
if (!pluginSource.includes("class DbNumberFormatPlugin extends Plugin")) {
    throw new Error("Could not find the default plugin class in src/plugin.js");
}

const bundle = `/*!
 * 数据库数字格式 - 构建产物
 * 请修改 src/ 下的源码后运行 node build.mjs，不要直接编辑本文件。
 */
(function () {
"use strict";

const {Menu, Plugin, fetchSyncPost, showMessage} = require("siyuan");

const NF = (function () {
${formatterBody}

return {${formatterExports.join(", ")}};
})();

const {${formatterExports.join(", ")}} = NF;

${pluginSource.trim()}

module.exports = DbNumberFormatPlugin;
})();
`;

fs.writeFileSync(outputPath, bundle, "utf8");
console.log(`Built ${path.relative(root, outputPath)} (${Buffer.byteLength(bundle)} bytes)`);
