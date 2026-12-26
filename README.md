# Markdown 组件

基于 [penna-markdown](https://www.npmjs.com/package/penna-markdown) 的薄封装。

编辑器与预览器**分开加载**：预览页只拉 `penna-render`，不要一上来就初始化完整编辑器。

## 资源

| 文件 | 说明 |
| --- | --- |
| `penna-render.min.js` | 预览 IIFE，全局 `PennaNextRenderer` |
| `penna.min.js` | 编辑器 IIFE，全局 `PennaNextEditor` |
| `penna-render.min.css` | 预览渲染样式 |
| `penna-editor-base.min.css` | 编辑器 chrome |
| `penna-host.css` | 挂载点布局 + mdui 主题色覆盖 |
| `penna-theme.js` | `resolvePennaAppearance` / `bindPennaTheme` |
| `MarkdownPreviewer.js` | 纯预览 |
| `MarkdownEditor.js` | 编辑器 |

## bootloader

```js
window.pageLoadFiles = ['MarkdownPreviewer']; // 或 MarkdownEditor
```

## MarkdownPreviewer

纯正文渲染，不含 TOC。目录由调用方用 `getToc()` 自行渲染（见 `page.tpl` / `page.js`）。

```js
const md = new MarkdownPreviewer('markdown', {
  value: '# hi',
});

md.setMarkdown('# title');
md.append('\n\nmore');   // 流式增量
md.getToc();             // [{ level, text, id }]，供外部渲染目录
md.getHtml();
md.destroy();
```

## MarkdownEditor

配置透传 PennaOptions。本站附加：`onChange` / `value`；`onAiRequest` / `onParseFile` 会自动塞进 `editor.*`。

```js
const ed = new MarkdownEditor('editor', {
  layout: 'edit',
  sidebar: false,
  toolbar: { items: [...] },
  onAiRequest: async (action, text, prompts, onStream, signal) => '…',
  onParseFile: async (file) => ({ url: '...', msg: file.name }),
  onChange: (markdown) => {},
  value: '',
});

ed.setMarkdown('# hi');
ed.getMarkdown();
ed.getHtml();   // 读预览区 DOM（edit 模式预览仍更新，只是隐藏）
ed.destroy();
```

## 主题

- 色板：`penna-host.css` 把 `--penna-c-*` 接到 `--mdui-color-*`
- 形状：同文件把 penna 的描边 + 小圆角换成 MD3 色阶 + `--mdui-shape-corner-*`；必须在 `penna-render.min.css` 之后加载
- 明暗：`bindPennaTheme` 订阅 `$.emitter('theme')`，调用 `theme.setLightDark`（挂 `penna-dark`，hljs 等依赖它）

## 升级 penna-markdown

从 npm 包拷贝：

```bash
# dist/penna.min.js
# dist/penna-render.min.js
# dist/penna-editor-base.min.css
# dist/penna-render.min.css
```
