/**
 * 纯 Markdown 预览：PennaNextRenderer + 官方 Theme/EventBus/Log。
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
        this.root.append(this.tocEl, this.mount);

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

        this._onTheme = (mode) => this.theme.setLightDark(resolveAppearance(mode));
        $.emitter.on('theme', this._onTheme);
        this.theme.setLightDark(resolveAppearance());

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
     * 追加 markdown（流式场景）。尽量走 Renderer.render 增量更新，失败由库内自动全量兜底。
     * @param {string} [text]
     */
    append(text) {
        const chunk = text || '';
        if (!chunk) return;

        const prev = this.md;
        const next = prev + chunk;
        this.md = next;

        if (!prev) {
            this.renderer.renderFull(next);
        } else {
            this.renderer.render(next, suffixAppendChanges(prev, next));
        }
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
        $.emitter.off('theme', this._onTheme);
        this.renderer.destroy();
        this.root.classList.remove('markdown-host', 'markdown-host--preview', 'markdown-host--with-toc');
        this.root.replaceChildren();
    }
}

/** @param {string} [mode] */
function resolveAppearance(mode) {
    const m = mode || localStorage.getItem('theme') || 'auto';
    if (m === 'dark' || m === 'light') return m;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 行数（与 CodeMirror 一致：空串也算 1 行） */
function lineCount(s) {
    let n = 1;
    for (let i = 0; i < s.length; i++) {
        if (s.charCodeAt(i) === 10) n++;
    }
    return n;
}

/**
 * 纯后缀追加时的脏区描述，供 Renderer.render(md, changes) 增量用。
 * 形状对齐编辑器 convert2PennaChanges（1-based 行号）。
 * @param {string} prev
 * @param {string} next
 */
function suffixAppendChanges(prev, next) {
    const oldCount = lineCount(prev);
    const newCount = lineCount(next);
    return [{
        fromA: oldCount,
        toA: oldCount,
        fromB: oldCount,
        toB: newCount,
        deletedLines: 0,
        insertedLines: Math.max(0, newCount - oldCount),
        isFullDocument: false,
    }];
}

window.MarkdownPreviewer = MarkdownPreviewer;
