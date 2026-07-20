# Markdown 组件

基于 [penna-markdown@0.2.1](https://www.npmjs.com/package/penna-markdown) 的薄封装。

编辑器与预览器**分开加载**：预览页只拉 `penna-render`（约 500KB），不要一上来就初始化完整编辑器。

## 资源

| 文件 | 说明 |
| --- | --- |
| `penna-render.min.js` | 预览 IIFE，全局 `PennaNextRenderer`（含 `Renderer` / `Theme` / `EventBus` / `Log`） |
| `penna.min.js` | 编辑器 IIFE，全局 `PennaNextEditor`（含 `Penna`） |
| `penna-render.min.css` | 预览渲染样式 |
| `penna-editor-base.min.css` | 编辑器 chrome |
| `penna-host.css` | 挂载点布局 + mdui 主题色覆盖 |
| `MarkdownPreviewer.js` | 纯预览类 |
| `MarkdownEditor.js` | 编辑器类 |

## bootloader

```js
// 预览页
window.pageLoadFiles = ['MarkdownPreviewer', /* ... */];

// 编辑页
window.pageLoadFiles = ['MarkdownEditor', /* ... */];

// 预览页里需要编辑时再懒加载
$.loader('MarkdownEditor', () => {
  const ed = new MarkdownEditor('comment-editor', { layout: 'edit', toolbar: false });
});
```

## MarkdownPreviewer

```js
const md = new MarkdownPreviewer('markdown', {
  sidebar: true,   // 启用 TOC 侧栏
  value: '# hi',   // 可选初始内容
  themeId: 'default',
});

md.setMarkdown('# title');
md.append('\n\nmore');
md.getMarkdown();
md.getHtml();
md.setTocVisible(true);
md.getTocEl();
md.destroy();
```

## MarkdownEditor

配置透传 [PennaOptions](https://github.com/AnkioTomas/penna-markdown)；本站附加 `onChange` / `value`。

```js
const ed = new MarkdownEditor('editor', {
  layout: 'edit',           // edit | split | preview
  sidebar: false,
  statusbar: false,
  toolbar: { items: [...] }, // 或 false
  onAiRequest: async (action, text, prompts) => '…',
  onParseFile: async (file) => ({ url: '...', msg: file.name }),
  onChange: (markdown) => {},
  value: '',
});

ed.setMarkdown('# hi');
ed.getMarkdown();
ed.getHtml();
ed.destroy();
```

## 升级 penna-markdown

从 npm 包拷贝到本目录：

```bash
# dist/penna.min.js
# dist/penna-render.min.js
# dist/penna-editor-base.min.css
# dist/penna-render.min.css
```

皮肤 CSS（非 default）按需再拷 `penna-theme-*-{editor,render}.min.css`。
