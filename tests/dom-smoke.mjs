/**
 * DOM 冒烟测试：用 jsdom 模拟思源属性视图结构，验证多视图渲染、格式化、
 * 空值/极值兜底、星级、悬停详情与配置面板交互。
 * 运行方式：npm i jsdom --no-save && node tests/dom-smoke.mjs
 */
import fs from "node:fs";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
import {JSDOM} from "jsdom";

const pluginDir = fileURLToPath(new URL("../", import.meta.url)).replace(/[\\/]$/, "");
const zh = JSON.parse(fs.readFileSync(`${pluginDir}/i18n/zh-CN.json`, "utf8"));

/** ---------- mock SiYuan DOM ---------- */
const rows = (spec) => spec.map(([colId, content, extra = ""]) => `
    <div class="av__cell" data-dtype="number" data-col-id="${colId}" ${extra}>
        <div class="av__celltext" data-content="${content}">${content}</div>
    </div>`).join("");

const html = `<!DOCTYPE html><html><body>
<div class="av" data-av-type="table" data-av-id="av1">
  <div class="av__row av__row--header">
    <div class="av__cell av__cell--header" data-dtype="number" data-col-id="col1">
      <div class="av__celltext">分数</div>
    </div>
  </div>
  <div class="av__row">${rows([
    ["col1", "70", 'id="cell-bar-70"'],
    ["col2", "12800", 'id="cell-abbr"'],
    ["col3", "4", 'id="cell-rating"'],
    ["col4", "10", 'id="cell-max"'],
    ["col8", "-30", 'id="cell-neg"'],
    ["col9", "3", 'id="cell-custom"'],
  ])}</div>
  <div class="av__row">${rows([
    ["col1", "30", 'id="cell-bar-30"'],
    ["col2", "128000000", 'id="cell-abbr-big"'],
    ["col3", "2", 'id="cell-rating-low"'],
    ["col4", "50", 'id="cell-mid"'],
    ["col8", "150", 'id="cell-over"'],
    ["col9", "", 'id="cell-custom-empty"'],
  ])}</div>
  <div class="av__row">${rows([
    ["col1", "", 'id="cell-empty"'],
    ["col2", "", 'id="cell-empty2"'],
    ["col3", "", 'id="cell-empty3"'],
    ["col4", "0", 'id="cell-zero"'],
    ["col8", "", 'id="cell-empty4"'],
    ["col9", "", 'id="cell-empty5"'],
  ])}</div>
</div>
<div class="av" data-av-type="list" data-av-id="av1">
  <div class="av__row">${rows([["col1", "55", 'id="cell-list"']])}</div>
</div>
<div class="av" data-av-type="gallery" data-av-id="av1">
  <div class="av__gallery-item">${rows([["col1", "90", 'id="cell-gallery"']])}</div>
</div>
<div class="av" data-av-type="kanban" data-av-id="av1">
  <div class="av__kanban-column">
    <div class="av__gallery-item">${rows([["col1", "20", 'id="cell-kanban"']])}</div>
  </div>
</div>
<div class="av" data-av-type="calendar" data-av-id="av1">
  <div class="av__cell" data-dtype="number" data-col-id="col1" id="cell-calendar">
    <div class="av__celltext" data-content="70">70</div>
  </div>
</div>
</body></html>`;

const dom = new JSDOM(html, {pretendToBeVisual: true});
const {window} = dom;

globalThis.window = window;
globalThis.document = window.document;
globalThis.Element = window.Element;
globalThis.Node = window.Node;
globalThis.HTMLElement = window.HTMLElement;
globalThis.getComputedStyle = window.getComputedStyle.bind(window);
globalThis.requestAnimationFrame = (callback) => window.setTimeout(() => callback(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => window.clearTimeout(id);
globalThis.ResizeObserver = class {
    observe() {
    }

    disconnect() {
    }
};
globalThis.MutationObserver = window.MutationObserver;
window.siyuan = {languages: {}};

window.Element.prototype.getBoundingClientRect = function () {
    return {width: 200, height: 40, left: 10, top: 10, right: 210, bottom: 50, x: 10, y: 10, toJSON() {
        return this;
    }};
};

/** ---------- mock plugin runtime ---------- */
const store = {
    "field-config": {
        version: 2,
        fields: {
            "av1::col1": {display: "bar", color: "blue", divisor: 100, decimals: 0, format: ""},
            "av1::col2": {display: "bar", color: "green", abbr: "cn", prefix: "¥", decimals: "default"},
            "av1::col3": {display: "rating", color: "amber", divisor: 5, decimals: 0, rating: {max: 5, icon: "star"}},
            "av1::col4": {display: "bar", color: "purple", divisor: 100, decimals: 0, extremes: {zero: true, max: true, min: true}},
            "av1::col7": {display: "bar", color: "red"},
            "av1::col8": {display: "bar", color: "red", divisor: 100, decimals: 0},
            "av1::col9": {display: "rating", divisor: 5, decimals: 0, rating: {max: 5, icon: "custom", custom: "♥"}},
        },
    },
};

class FakePlugin {
    constructor() {
        this.data = {};
        this.i18n = zh;
        this.eventBus = {on() {}, off() {}};
    }

    async loadData(name) {
        return store[name];
    }

    async saveData(name, value) {
        store[name] = value;
        return {code: 0};
    }

    addCommand() {}
}

const fakeRequire = (name) => {
    if (name === "siyuan") {
        return {
            Plugin: FakePlugin,
            Menu: class {
                addItem() {}
                open() {}
            },
            fetchSyncPost: async () => ({code: 0, data: {av: {keyValues: []}}}),
            showMessage: () => {},
        };
    }
    throw new Error(`unexpected require: ${name}`);
};

const source = fs.readFileSync(`${pluginDir}/index.js`, "utf8");
const module = {exports: {}};
new Function("require", "module", "exports", source)(fakeRequire, module, module.exports);
const PluginClass = module.exports;

const plugin = new PluginClass();
await plugin.onload();
plugin._renderAll();

const cell = (id) => document.getElementById(id);
const visual = (id) => cell(id).querySelector(".nfx-visual");

/** 1. 多视图覆盖：表格 / 列表 / 画廊 / 看板渲染，日历与表头不渲染 */
["cell-bar-70", "cell-list", "cell-gallery", "cell-kanban"].forEach((id) => {
    assert.ok(visual(id), `${id} should render an overlay`);
});
assert.equal(visual("cell-calendar"), null);
assert.equal(document.querySelector(".av__cell--header .nfx-visual"), null);

/** 2. 条形图数值、标签与宽度 */
assert.match(visual("cell-bar-70").className, /nfx-visual--bar/);
assert.equal(parseFloat(cell("cell-bar-70").querySelector(".nfx-bar-fill").style.width), 70);
assert.equal(cell("cell-bar-70").querySelector(".nfx-num").textContent, "70");

/** 3. 视图内统计：表格视图 col1 值为 70/30，排名与列最大值互不串台 */
const tipBar = JSON.parse(visual("cell-bar-70").getAttribute("data-nfx-tip"));
assert.deepEqual(tipBar, {raw: "70", percent: "70%", ofMax: "100%", rank: "1 / 2"});
const tipLow = JSON.parse(visual("cell-bar-30").getAttribute("data-nfx-tip"));
assert.equal(tipLow.rank, "2 / 2");
assert.equal(tipLow.ofMax, "43%");

/** 4. 前缀 + 大数缩写 */
assert.equal(cell("cell-abbr").querySelector(".nfx-num").textContent, "¥1.28万");
assert.equal(cell("cell-abbr-big").querySelector(".nfx-num").textContent, "¥1.28亿");

/** 5. 星级映射：4/5 分 → 4 实 1 虚 */
const ratingIcons = cell("cell-rating").querySelectorAll(".nfx-rating__icon");
assert.equal(ratingIcons.length, 5);
assert.equal(cell("cell-rating").querySelectorAll(".nfx-rating__icon--full").length, 4);
assert.equal(cell("cell-rating").querySelectorAll(".nfx-rating__icon--empty").length, 1);
assert.equal(cell("cell-rating").querySelector(".nfx-rating__label").textContent, "4");
assert.equal(cell("cell-custom").querySelectorAll(".nfx-rating__icon--full").length, 3);
assert.equal([...cell("cell-custom").querySelectorAll(".nfx-rating__icon")].map((node) => node.textContent).join(""), "♥♥♥♥♥");

/** 5b. 负值不填充、超上限封顶，悬停百分比不做 0 截断 */
assert.equal(parseFloat(cell("cell-neg").querySelector(".nfx-bar-fill").style.width) || 0, 0);
assert.equal(cell("cell-neg").querySelector(".nfx-num").textContent, "-30");
assert.equal(JSON.parse(visual("cell-neg").getAttribute("data-nfx-tip")).percent, "-30%");
assert.equal(parseFloat(cell("cell-over").querySelector(".nfx-bar-fill").style.width), 100);

/** 6. 极值标注与零值兜底 */
assert.match(cell("cell-mid").querySelector(".nfx-num").className, /nfx-num--max/);
assert.equal(cell("cell-zero").querySelector(".nfx-num").className.includes("nfx-num--zero"), true);
assert.equal(cell("cell-zero").querySelector(".nfx-num").className.includes("nfx-num--min"), true);
assert.equal(cell("cell-max").querySelector(".nfx-num").className, "nfx-num");
assert.ok(cell("cell-zero").querySelector(".nfx-bar-tick"));
assert.equal(parseFloat(cell("cell-zero").querySelector(".nfx-bar-fill").style.width) || 0, 0);

/** 7. 空值默认留空 */
assert.equal(visual("cell-empty"), null);

/** 8. 悬停详情 DOM + 关闭 */
cell("cell-bar-70").dispatchEvent(new window.MouseEvent("pointerover", {bubbles: true}));
const tooltip = document.querySelector(".nfx-tooltip");
assert.ok(tooltip, "tooltip should open on hover");
assert.equal(tooltip.querySelectorAll(".nfx-tooltip__row").length, 4);
assert.match(tooltip.textContent, /原始数值/);
cell("cell-bar-70").dispatchEvent(new window.MouseEvent("pointerout", {bubbles: true}));
assert.equal(document.querySelector(".nfx-tooltip"), null);

/** 9. 配置面板布局与交互 */
plugin._openPanel({
    avId: "av1",
    colId: "col2",
    dtype: "number",
    name: "金额",
    headerEl: document.querySelector(".av__cell--header"),
});
const panel = document.getElementById("nfx-number-format-panel");
assert.ok(panel);
assert.equal(panel.querySelectorAll("[data-mode]").length, 4);
assert.ok(panel.querySelector(".nfx-group__title"));
assert.equal([...panel.querySelectorAll(".nfx-group__title")].map((node) => node.textContent).join("|"),
    "基础格式|图形设置|数值兜底|悬停详情");
assert.equal(panel.querySelector('[data-nfx-value="abbr"]').textContent, "万 / 亿");
assert.equal(panel.querySelector('[data-nfx-action="prefix"]').value, "¥");

// 干净的数字字段打开时，星级相关行应隐藏
plugin._openPanel({
    avId: "av1",
    colId: "col1",
    dtype: "number",
    name: "分数",
    headerEl: document.querySelector(".av__cell--header"),
});
const panel2 = document.getElementById("nfx-number-format-panel");
assert.equal(panel2.querySelector('[data-mode="bar"]').getAttribute("aria-pressed"), "true");
assert.ok(panel2.querySelectorAll("[data-nfx-rating-row].fn__none").length === 3);
// 切换到星级后星级行出现
panel2.querySelector('[data-mode="rating"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const ratingRows = [...panel2.querySelectorAll("[data-nfx-rating-row]")];
assert.equal(ratingRows.filter((row) => row.classList.contains("fn__none")).length, 1);
assert.ok(cell("cell-bar-70").querySelector(".nfx-rating"), "cells should re-render as rating");

// 图标子菜单切换为火焰
panel2.querySelector('[data-nfx-action="rating-icon"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const iconMenu = document.querySelector(".nfx-submenu--icons");
assert.ok(iconMenu, "rating icon submenu should open");
const flameItem = [...iconMenu.querySelectorAll(".nfx-submenu__item")].find((item) => item.textContent.includes("火焰"));
flameItem.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.equal(cell("cell-bar-70").querySelector(".nfx-rating__icon").textContent, "🔥");
assert.equal(document.querySelector(".nfx-submenu"), null);

// 切回条形图，测试空值破折号与 0 值标注开关
panel2.querySelector('[data-mode="bar"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
panel2.querySelector('[data-nfx-action="empty-display"][data-value="dash"]')
    .dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.equal(cell("cell-empty").querySelector(".nfx-empty").textContent, "—");
panel2.querySelector('[data-nfx-action="toggle-extreme-zero"]')
    .dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.ok(cell("cell-zero").querySelector(".nfx-num--zero"));

// 前缀输入即时生效
const prefixInput = panel2.querySelector('[data-nfx-action="prefix"]');
prefixInput.value = "$";
prefixInput.dispatchEvent(new window.Event("input", {bubbles: true}));
assert.equal(cell("cell-bar-70").querySelector(".nfx-num").textContent, "$70");

// 悬停详情开关
panel2.querySelector('[data-nfx-action="toggle-tooltip"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.equal(cell("cell-bar-70").querySelector(".nfx-visual").hasAttribute("data-nfx-tip"), false);

// 折叠分组可展开、可收起
const fallbackHead = panel2.querySelector('[data-nfx-section="fallback"] [data-nfx-action="toggle-section"]');
fallbackHead.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.equal(panel2.querySelector('[data-nfx-section="fallback"]').classList.contains("nfx-collapse--collapsed"), false);
fallbackHead.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.equal(panel2.querySelector('[data-nfx-section="fallback"]').classList.contains("nfx-collapse--collapsed"), true);

// 达标标记：自定义图标 → 显示在单元格里
panel2.querySelector('[data-nfx-action="toggle-conditional"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
panel2.querySelector('[data-nfx-action="toggle-marker"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const threshold = panel2.querySelector('[data-nfx-action="marker-threshold"]');
threshold.value = "50";
threshold.dispatchEvent(new window.Event("change", {bubbles: true}));
panel2.querySelector('[data-nfx-action="marker-icon"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const markerMenu = document.querySelector(".nfx-submenu--icons");
assert.ok(markerMenu, "marker icon submenu should open");
[...markerMenu.querySelectorAll(".nfx-submenu__item")]
    .find((item) => item.textContent.includes("自定义"))
    .dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const markerCustom = panel2.querySelector('[data-nfx-action="marker-custom"]');
assert.ok(markerCustom, "marker custom input should appear");
markerCustom.value = "★";
markerCustom.dispatchEvent(new window.Event("input", {bubbles: true}));
assert.equal(cell("cell-bar-70").querySelector(".nfx-marker").textContent.trim(), "★");

// 达标标记：改用思源原生图标（渲染为 svg/use）
panel2.querySelector('[data-nfx-action="marker-icon"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
[...document.querySelectorAll(".nfx-submenu--icons .nfx-submenu__item")]
    .find((item) => item.textContent.includes("思源原生"))
    .dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const nativeMenu = document.querySelector(".nfx-submenu--native");
assert.ok(nativeMenu, "native icon submenu should open");
assert.ok(nativeMenu.querySelectorAll(".nfx-icon-cell").length > 0, "native icon grid should list icons");
nativeMenu.querySelector(".nfx-icon-cell").dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.ok(cell("cell-bar-70").querySelector(".nfx-marker svg use"), "marker should render a native icon");

// 星级图标也能选思源原生图标
panel2.querySelector('[data-mode="rating"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
panel2.querySelector('[data-nfx-action="rating-icon"]').dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
[...document.querySelectorAll(".nfx-submenu--icons .nfx-submenu__item")]
    .find((item) => item.textContent.includes("思源原生"))
    .dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
const ratingNativeMenu = document.querySelector(".nfx-submenu--native");
assert.ok(ratingNativeMenu, "rating native icon submenu should open");
ratingNativeMenu.querySelector(".nfx-icon-cell").dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
assert.ok(cell("cell-bar-70").querySelector(".nfx-rating__icon--native svg use"), "rating should render native icons");
assert.equal(document.querySelector(".nfx-submenu"), null);

plugin._closePanel(false);

/** 10. 幂等：重复渲染不产生重复覆盖层 */
plugin._renderAll();
plugin._renderAll();
assert.equal(document.querySelectorAll("#cell-bar-70 .nfx-visual").length, 1);
assert.equal(document.querySelectorAll("#cell-empty .nfx-visual").length, 1);

/** 11. 原生格式同步 / 编辑态 */
cell("cell-bar-70").innerHTML = `<div class="av__celltext" data-content="70">70</div><input value="70">`;
plugin._renderAll();
assert.equal(visual("cell-bar-70"), null, "editing cells keep native text");
cell("cell-bar-70").innerHTML = `<div class="av__celltext" data-content="70">70</div>`;
plugin._renderAll();
assert.ok(visual("cell-bar-70"), "overlay restored after editing");

console.log("DOM smoke tests passed");

/** 可选：导出一张静态预览页，便于用浏览器检查面板与图形布局 */
if (process.env.NFX_PREVIEW) {
    plugin._openPanel({
        avId: "av1",
        colId: "col9",
        dtype: "number",
        name: "优先级",
        headerEl: document.querySelector(".av__cell--header"),
    });
    document.querySelector(".nfx-scrim")?.remove();
    const panel = document.getElementById("nfx-number-format-panel");
    panel.classList.add("nfx-panel--visible");
    // 预览条件着色与达标图标的展开态（NFX_PREVIEW_DEFAULT 时保持默认折叠）
    if (!process.env.NFX_PREVIEW_DEFAULT) {
        panel.querySelector('[data-nfx-action="toggle-conditional"]')
            ?.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
        panel.querySelector('[data-nfx-action="toggle-marker"]')
            ?.dispatchEvent(new window.MouseEvent("click", {bubbles: true}));
    }
    const css = fs.readFileSync(`${pluginDir}/index.css`, "utf8");
    const page = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<style>
:root{
 --b3-theme-background:#fff;--b3-theme-surface:#f5f6f7;--b3-theme-on-background:#1f2329;
 --b3-theme-on-surface:#5f6368;--b3-theme-on-surface-light:#8f959e;--b3-theme-primary:#3370ff;
 --b3-theme-primary-lightest:#e8f0ff;--b3-border-color:#e5e6eb;--b3-list-hover:#f2f3f5;
 --b3-font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;
}
body{margin:0;padding:24px;background:#eef1f5;font-family:var(--b3-font-family);display:flex;gap:24px;align-items:flex-start}
.preview-table{width:660px;background:#fff;border-radius:10px;padding:12px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.preview-table .av__row{display:flex;align-items:stretch}
.preview-table .av__cell{position:relative;display:flex;align-items:center;height:44px;width:220px;padding:0 8px;
 border-bottom:1px solid var(--b3-border-color);font-size:13px;color:var(--b3-theme-on-background);overflow:hidden}
.preview-table .av__cell--header{font-weight:600;color:var(--b3-theme-on-surface)}
.preview-table .av__celltext{position:relative;z-index:1;white-space:nowrap}
.preview-table .nfx-cell>.av__celltext{visibility:hidden}
.preview-table .nfx-cell.nfx-editing>.av__celltext{visibility:visible}
.nfx-panel{position:static !important;opacity:1 !important;transform:none !important;max-height:none !important}
.nfx-submenu{display:none}
.nfx-preview-tip{position:relative !important;left:0 !important;top:0 !important;margin-top:18px}
${css}
</style></head><body>
<div class="preview-table">${document.querySelector(".av").outerHTML}
  <div class="nfx-tooltip nfx-preview-tip">
    <div class="nfx-tooltip__row"><span class="nfx-tooltip__label">原始数值</span><span class="nfx-tooltip__value">12,800</span></div>
    <div class="nfx-tooltip__row"><span class="nfx-tooltip__label">换算百分比</span><span class="nfx-tooltip__value">1280%</span></div>
    <div class="nfx-tooltip__row"><span class="nfx-tooltip__label">占列内最大</span><span class="nfx-tooltip__value">64%</span></div>
    <div class="nfx-tooltip__row"><span class="nfx-tooltip__label">列内排名</span><span class="nfx-tooltip__value">2 / 8</span></div>
  </div>
</div>
${panel.outerHTML}
</body></html>`;
    fs.writeFileSync("panel-preview.html", page);
    console.log("preview written: panel-preview.html");

    // 单独导出一张原生图标选择器预览，便于检查网格与搜索框布局
    plugin._openSubmenu("native-icon", panel.querySelector('[data-nfx-action="rating-icon"]'), {target: "rating"});
    const submenu = document.querySelector(".nfx-submenu");
    const iconPage = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<style>
:root{--b3-theme-background:#fff;--b3-theme-on-background:#1f2329;--b3-theme-on-surface:#5f6368;
--b3-theme-on-surface-light:#8f959e;--b3-theme-primary:#3370ff;--b3-list-hover:#f2f3f5;
--b3-border-color:#e5e6eb;--b3-font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif}
body{margin:0;padding:24px;background:#eef1f5;font-family:var(--b3-font-family)}
.nfx-submenu{position:static !important;box-shadow:0 8px 24px rgba(15,23,42,.12)}
${css}
</style></head><body>${submenu ? submenu.outerHTML : ""}</body></html>`;
    fs.writeFileSync("icon-preview.html", iconPage);
    console.log("preview written: icon-preview.html");
}
