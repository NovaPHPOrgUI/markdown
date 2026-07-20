/**
 * Markdown 编辑器：PennaNextEditor.Penna 薄封装。
 * 配置透传 PennaOptions；onChange / value 为本站附加项。
 */
class MarkdownEditor {
    /**
     * @param {string} id
     * @param {object} [config] PennaOptions + { onChange?, value? }
     */
    constructor(id, config = {}) {
        this.root = document.getElementById(id);
        if (!this.root) throw new Error(`MarkdownEditor #${id} 不存在`);

        const Api = window.PennaNextEditor;
        if (!Api?.Penna) throw new Error('PennaNextEditor 未加载（请用 MarkdownEditor 依赖）');

        this.html = '';
        this.root.classList.add('markdown-host');

        const { onChange, value, appearance, editor, ...opts } = config;
        this.penna = new Api.Penna(this.root, {
            ...opts,
            appearance: appearance || resolveAppearance(),
            editor: { ...(editor || {}), value: value || editor?.value || '' },
        });

        this._offRendered = this.penna.eventBus.on('preview:rendered', (p) => {
            if (typeof p?.html === 'string') this.html = p.html;
        });
        this._offChange = onChange
            ? this.penna.eventBus.on('editor:change', (p) => onChange(p?.markdown ?? ''))
            : null;

        this._onTheme = (mode) => this.penna.theme.setLightDark(resolveAppearance(mode));
        $.emitter.on('theme', this._onTheme);
    }

    setTocVisible(show) {
        this.penna.setSidebarVisible(!!show);
    }

    getTocEl() {
        return this.root.querySelector('.penna-sidebar');
    }

    append(text) {
        this.setMarkdown(this.getMarkdown() + (text || ''));
    }

    setMarkdown(text) {
        this.penna.setMarkdown(text || '');
    }

    getMarkdown() {
        return this.penna.getMarkdown();
    }

    getHtml() {
        if (this.html) return this.html;
        return this.root.querySelector('.penna-render')?.innerHTML || '';
    }

    destroy() {
        $.emitter.off('theme', this._onTheme);
        this._offRendered?.();
        this._offChange?.();
        this.penna.destroy();
        this.root.classList.remove('markdown-host');
        this.root.replaceChildren();
    }
}

/** @param {string} [mode] */
function resolveAppearance(mode) {
    const m = mode || localStorage.getItem('theme') || 'auto';
    if (m === 'dark' || m === 'light') return m;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

window.MarkdownEditor = MarkdownEditor;
