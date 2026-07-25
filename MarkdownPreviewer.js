/**
 * 纯 Markdown 预览：PennaNextRenderer + 官方 Theme/EventBus/Log。
 * TOC 为本站手搓（非 Penna sidebar），样式见 penna-host.css。
 */
class MarkdownPreviewer {
    /**
     * @param {string} id
     * @param {object} [opts]
     * @param {boolean} [opts.sidebar] 是否启用 TOC
     * @param {string} [opts.value] 初始 markdown
     * @param {string} [opts.themeId]
     */
    constructor(id, opts = {}) {
        this.root = document.getElementById(id);
        if (!this.root) throw new Error(`MarkdownPreviewer #${id} 不存在`);

        const Api = window.PennaNextRenderer;
        if (!Api?.Renderer || !Api.Theme || !Api.EventBus || !Api.Log) {
            throw new Error('PennaNextRenderer 未加载（请用 MarkdownPreviewer 依赖）');
        }

        this.md = '';
        this.tocOn = !!opts.sidebar;
        this.root.classList.add('markdown-host', 'markdown-host--preview');
        this.root.replaceChildren();

        this.tocEl = document.createElement('nav');
        this.tocEl.className = 'markdown-preview-toc';
        this.tocEl.hidden = true;

        this.mount = document.createElement('div');
        this.mount.className = 'penna penna-render';
        // 正文在前、TOC 在后：配合 CSS grid 把 TOC 放右侧
        this.root.append(this.mount, this.tocEl);

        const log = new Api.Log(false);
        const eventBus = new Api.EventBus(false, '[penna]', log);
        this.theme = new Api.Theme(eventBus, log, this.root);
        if (opts.themeId) this.theme.setTheme(opts.themeId);

        this.renderer = new Api.Renderer({
            mount: this.mount,
            theme: this.theme,
            eventBus,
            logger: log,
        });

        this._unbindTheme = bindPennaTheme(this.theme);

        if (opts.value) this.setMarkdown(opts.value);
    }

    setTocVisible(show) {
        this.tocOn = !!show;
        const on = this.tocOn && this.tocEl.querySelector('a');
        this.tocEl.hidden = !on;
        this.root.classList.toggle('markdown-host--with-toc', !!on);
    }

    getTocEl() {
        return this.tocEl;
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
        this._fillToc(this.renderer.getToc());
    }

    setMarkdown(text) {
        this.md = text || '';
        this.renderer.renderFull(this.md);
        this._fillToc(this.renderer.getToc());
    }

    getMarkdown() {
        return this.md;
    }

    getHtml() {
        return this.mount.innerHTML;
    }

    /** @private */
    _fillToc(items) {
        this.tocEl.replaceChildren();
        if (!items?.length) {
            this.setTocVisible(this.tocOn);
            return;
        }
        const walk = (list, parent) => {
            const ul = document.createElement('ul');
            for (const item of list) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = `#${item.id || ''}`;
                a.textContent = item.text || '';
                li.appendChild(a);
                if (item.children?.length) walk(item.children, li);
                ul.appendChild(li);
            }
            parent.appendChild(ul);
        };
        walk(items, this.tocEl);
        this.setTocVisible(this.tocOn);
    }

    destroy() {
        this._unbindTheme?.();
        this.renderer.destroy();
        this.root.classList.remove('markdown-host', 'markdown-host--preview', 'markdown-host--with-toc');
        this.root.replaceChildren();
    }
}

window.MarkdownPreviewer = MarkdownPreviewer;
