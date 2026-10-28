/**
 * Markdown 编辑器：PennaNextEditor.Penna 薄封装。
 * 配置透传 PennaOptions；onChange / value 为本站附加项。
 * onAiRequest / onParseFile 必须进 editor.*（Penna 不认顶层）。
 * 预览区默认接本地图表库（penna-engines.js），传 preview.engines 可覆盖。
 */
class MarkdownEditor {
    /**
     * @param {string} id
     * @param {object} [config] PennaOptions + { onChange?, value?, onAiRequest?, onParseFile? }
     */
    constructor(id, config = {}) {
        this.root = document.getElementById(id);
        if (!this.root) throw new Error(`MarkdownEditor #${id} 不存在`);

        const Api = window.PennaNextEditor;
        if (!Api?.Penna) throw new Error('PennaNextEditor 未加载（请用 MarkdownEditor 依赖）');

        this.root.classList.add('markdown-host');

        const { onChange, value, appearance, editor, preview, onAiRequest, onParseFile, ...opts } = config;
        this.penna = new Api.Penna(this.root, {
            ...opts,
            appearance: appearance || resolvePennaAppearance(),
            editor: {
                ...(editor || {}),
                value: value || editor?.value || '',
                onAiRequest: onAiRequest || editor?.onAiRequest,
                onParseFile: onParseFile || editor?.onParseFile,
            },
            preview: {
                engines: pennaEngines(),
                ...(preview || {}),
            },
        });

        // #editor 在 mdui-layout-main 的 light DOM 里，会被 slot 进 ShadowRoot。
        // CM6 沿 assignedSlot 找 root，把 StyleModule 注进 ShadowRoot，对 light DOM 无效。
        remountCodemirrorStyles(this.penna);

        this._offChange = onChange
            ? this.penna.eventBus.on('editor:change', (p) => onChange(p?.markdown ?? ''))
            : null;

        this._unbindTheme = bindPennaTheme(this.penna.theme);
    }

    /**
     * 整篇替换文档。必须用 setState 重建 EditorState，不能 dispatch changes：
     * Penna 默认 setMarkdown 会把「旧文档 → 新文档」写进 undo 栈，
     * 切文档后再 Ctrl+Z 就会撤回到上一篇，看起来像当前文档失踪。
     *
     * setState 不产生 docChanged 事务，预览听不到 editor:change，
     * 必须补发，否则 .penna-render 一直空着。
     */
    setMarkdown(text) {
        const md = text || '';
        const view = this.penna.editor?.getView?.();
        const base = view?.state?.config?.base;
        if (!view || !base) {
            this.penna.setMarkdown(md);
            return;
        }

        if (view.state.doc.toString() !== md) {
            const EditorState = view.state.constructor;
            view.setState(EditorState.create({
                doc: md,
                extensions: base,
            }));
            // setState 会重建 view plugin，StyleModule 可能再次注进 ShadowRoot
            remountCodemirrorStyles(this.penna);
        }

        this.penna.eventBus.emit('editor:change', { markdown: md });
    }

    getMarkdown() {
        return this.penna.getMarkdown();
    }

    /**
     * 预览区当前 HTML（layout=edit 时预览仍更新，只是隐藏）。
     * 直接读 DOM，不另缓存。
     */
    getHtml() {
        return this.root.querySelector('.penna-render')?.innerHTML || '';
    }

    destroy() {
        this._unbindTheme?.();
        this._offChange?.();
        this.penna.destroy();
        this.root.classList.remove('markdown-host');
        this.root.replaceChildren();
    }
}

/**
 * 若 CM 样式挂在 ShadowRoot 上，改挂到 document，让 light DOM 里的编辑器能吃到样式。
 * @param {{ editor?: { getView?: () => { root?: Node, _root?: Node, mountStyles?: () => void } } }} penna
 */
function remountCodemirrorStyles(penna) {
    const view = penna.editor?.getView?.();
    if (!view?.mountStyles) return;

    const root = view.root ?? view._root;
    if (!root || root === document || root.nodeType === Node.DOCUMENT_NODE) return;

    view._root = document;
    view.mountStyles();
}

window.MarkdownEditor = MarkdownEditor;
