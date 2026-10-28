/**
 * 纯 Markdown 预览：PennaNextRenderer + 官方 Theme/EventBus/Log。
 * 只渲染正文；TOC 由调用方用 getToc() 自行渲染（见 page.js）。
 */
class MarkdownPreviewer {
    /**
     * @param {string} id
     * @param {object} [opts]
     * @param {string} [opts.value] 初始 markdown
     * @param {string} [opts.themeId]
     * @param {boolean} [opts.engines=true] false 时不接本地图表库，公式 / 图表保持远程 <img>。
     *   给「渲染结果要拿去别处用」的场景（RSS、html 缓存）：本地库水合出来的 SVG / canvas
     *   离开这个页面就没法用，远程图片地址反而哪儿都能显示。
     */
    constructor(id, opts = {}) {
        this.root = document.getElementById(id);
        if (!this.root) throw new Error(`MarkdownPreviewer #${id} 不存在`);

        const Api = window.PennaNextRenderer;
        if (!Api?.Renderer || !Api.Theme || !Api.EventBus || !Api.Log) {
            throw new Error('PennaNextRenderer 未加载（请用 MarkdownPreviewer 依赖）');
        }

        this.md = '';
        this.root.classList.add('markdown-host', 'markdown-host--preview');
        this.root.replaceChildren();

        this.mount = document.createElement('div');
        this.mount.className = 'penna penna-render';
        this.root.append(this.mount);

        const log = new Api.Log(false);
        const eventBus = new Api.EventBus(false, '[penna]', log);
        this.theme = new Api.Theme(eventBus, log, this.root);
        if (opts.themeId) this.theme.setTheme(opts.themeId);

        this.renderer = new Api.Renderer({
            mount: this.mount,
            theme: this.theme,
            eventBus,
            logger: log,
            engines: opts.engines === false ? undefined : pennaEngines(),
        });

        this._unbindTheme = bindPennaTheme(this.theme);

        if (opts.value) this.setMarkdown(opts.value);
    }

    /**
     * 追加 markdown（流式）。走 Renderer.append 增量路径。
     * @param {string} [text]
     */
    append(text) {
        const chunk = text || '';
        if (!chunk) return;
        this.md += chunk;
        this.renderer.append(chunk);
    }

    setMarkdown(text) {
        this.md = text || '';
        this.renderer.renderFull(this.md);
    }

    getMarkdown() {
        return this.md;
    }

    getHtml() {
        return this.mount.innerHTML;
    }

    /** 扁平 TOC：[{ level, text, id }]，供外部渲染目录 */
    getToc() {
        return this.renderer.getTocFlat();
    }

    destroy() {
        this._unbindTheme?.();
        this.renderer.destroy();
        this.root.classList.remove('markdown-host', 'markdown-host--preview');
        this.root.replaceChildren();
    }
}

window.MarkdownPreviewer = MarkdownPreviewer;
