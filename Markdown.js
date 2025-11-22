/*
 * Copyright (c) 2025. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
 * Morbi non lorem porttitor neque feugiat blandit. Ut vitae ipsum eget quam lacinia accumsan.
 * Etiam sed turpis ac ipsum condimentum fringilla. Maecenas magna.
 * Proin dapibus sapien vel ante. Aliquam erat volutpat. Pellentesque sagittis ligula eget metus.
 * Vestibulum commodo. Ut rhoncus gravida arcu.
 */

/**
 * Markdown编辑器封装类
 * 基于Cherry Markdown编辑器，提供多种模式配置和统一接口
 */
class Markdown {
    /** 全功能模式：支持所有编辑功能和预览 */
    static MODE_FULL = 0;
    /** 简单预览模式：只预览，无工具栏 */
    static MODE_PREVIEW_SIMPLE = 1;
    /** 文档预览模式：预览 + 固定目录 */
    static MODE_PREVIEW_ARTICLE = 3;
    /** 简单编辑模式：精简工具栏，编辑模式 */
    static MODE_SIMPLE = 2;
    /** 极简模式：最小工具栏，仅基础编辑 */
    static MODE_VERY_SIMPLE = 4;

    /** 基础工具栏按钮 */
    static TOOLBAR_BASE = ['togglePreview', 'switchModel'];
    /** 完整格式工具栏（包含ruby等高级功能） */
    static STRIKETHROUGH_FULL = ['strikethrough', 'underline', 'sub', 'sup', 'ruby', 'bold', 'italic', 'quote'];
    /** 简化格式工具栏（不包含ruby） */
    static STRIKETHROUGH_SIMPLE = ['strikethrough', 'underline', 'bold', 'italic', 'quote'];
    /** 完整插入菜单（包含所有插入选项） */
    static INSERT_FULL = ['ol', 'ul', 'checklist', 'image', 'audio', 'video', 'file', 'link', 'hr', 'br', 'code', 'formula', 'toc', 'table', 'detail', 'lineTable', 'barTable', 'iframe'];
    /** 标准气泡菜单配置 */
    static BUBBLE_STANDARD = ['bold', 'italic', 'header', 'underline', 'strikethrough', 'sub', 'sup', 'quote', '|', 'size', 'color'];

    /**
     * 模式配置映射表
     * 每种模式对应一套完整的工具栏和编辑器配置
     * 新增模式只需在此添加配置即可，无需修改业务逻辑
     */
    static MODE_CONFIG = {
        [Markdown.MODE_FULL]: {
            editor: { defaultModel: 'edit&preview' },
            toolbar: [...Markdown.TOOLBAR_BASE, { strikethrough: Markdown.STRIKETHROUGH_FULL }, 'size', '|', 'color', 'emoji', 'header', '|', 'badge', 'panel', { insert: Markdown.INSERT_FULL }, 'graph', 'echarts', 'card', 'redo', 'undo'],
            toolbarRight: ['fullScreen', '|', 'export'],
            bubble: Markdown.BUBBLE_STANDARD,
        },
        [Markdown.MODE_SIMPLE]: {
            editor: { defaultModel: 'editOnly' },
            toolbar: [...Markdown.TOOLBAR_BASE, { strikethrough: Markdown.STRIKETHROUGH_SIMPLE }, 'emoji', { insert: Markdown.INSERT_FULL }, 'badge', 'panel'],
            toolbarRight: ['fullScreen'],
            bubble: false,
        },
        [Markdown.MODE_VERY_SIMPLE]: {
            editor: { defaultModel: 'editOnly' },
            toolbar: Markdown.TOOLBAR_BASE,
            toolbarRight: [],
            bubble: false,
            toc: false,
            stats: false,
        },
        [Markdown.MODE_PREVIEW_SIMPLE]: {
            editor: { defaultModel: 'previewOnly' },
            showToolbar: false,
            toc: false,
        },
        [Markdown.MODE_PREVIEW_ARTICLE]: {
            editor: { defaultModel: 'previewOnly' },
            showToolbar: false,
            toc: true, // 标记需要动态配置（根据屏幕尺寸决定显示模式）
        },
    };


    /**
     * 判断是否为只读模式
     */
    isReadOnly() {
        return this.mode === Markdown.MODE_PREVIEW_ARTICLE || this.mode === Markdown.MODE_PREVIEW_SIMPLE;
    }

    /**
     * 判断是否为可编辑模式
     */
    isWrite() {
        return this.mode === Markdown.MODE_FULL || this.mode === Markdown.MODE_SIMPLE || this.mode === Markdown.MODE_VERY_SIMPLE;
    }

    /**
     * 构造函数
     */
    constructor(id, mode, uri, onchange, onUpload, customMenu) {
        this.mode = mode;
        this.id = id;
        this.onchange = onchange || null;
        this.onUpload = onUpload || null;
        this.customMenu = customMenu || null;
        this.diffDialogState = null;
        this.options = this.buildOptions(uri);
        this.init();
    }

    /**
     * 构建Cherry Markdown配置选项
     */
    buildOptions(uri) {
        const config = Markdown.MODE_CONFIG[this.mode] || Markdown.MODE_CONFIG[Markdown.MODE_FULL];
        const toolbars = { ...config };
        delete toolbars.editor;

        if (this.mode === Markdown.MODE_PREVIEW_ARTICLE && toolbars.toc === true) {
            toolbars.toc = {
                position: 'fixed',
                cssText: 'right:1rem',
                defaultModel: mdui.breakpoint().down('lg') ? 'pure' : 'full',
            };
        }

        if (this.customMenu) {
            const existingCustomMenu = typeof toolbars.customMenu === 'object' && toolbars.customMenu !== null
                ? toolbars.customMenu
                : {};

            toolbars.customMenu = {
                ...existingCustomMenu,
                ...this.customMenu,
            };

            const menuNames = Object.keys(this.customMenu);
            if (menuNames.length > 0) {
                const rightToolbar = Array.isArray(toolbars.toolbarRight)
                    ? [...toolbars.toolbarRight]
                    : (toolbars.toolbarRight ? [toolbars.toolbarRight] : []);

                menuNames.forEach(menuName => {
                    if (!rightToolbar.includes(menuName)) {
                        if (rightToolbar.length > 0 && rightToolbar[rightToolbar.length - 1] !== '|') {
                            rightToolbar.push('|');
                        }
                        rightToolbar.push(menuName);
                    }
                });

                toolbars.toolbarRight = rightToolbar;
            }
        }

        return {
            id: this.id,
            editor: config.editor || { defaultModel: 'edit&preview' },
            toolbars: toolbars,
            fileUpload: (file, callback) => this.handleFileUpload(file, callback, uri),
            previewer: {
                lazyLoadImg: {
                    loadingImgPath: '/static/components/markdown/default.png',
                },
            },
            ...(config.stats === false && { stats: false }),
        };
    }

    /**
     * 处理文件上传
     */
    handleFileUpload(file, callback, uri) {
        const uploader = new FileUploader(file, {
            chunkSize: 2 * 1024 * 1024,
            endpoint: uri,
            onProgress: (current, total) => console.log(true, current, total),
            onComplete: (result) => {
                const data = this.onUpload ? this.onUpload(result.data) : result.data;
                callback(data);
            },
            onError: (error) => {
                console.error('Upload failed', error, arguments);
                if (/image/i.test(file.type)) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        callback(event.target.result, {
                            name: file.name.replace(/\.[^.]+$/, ''),
                            isShadow: true,
                            isRadius: true,
                            width: '30%',
                            height: 'auto',
                        });
                    };
                    reader.readAsDataURL(file);
                } else {
                    callback(null);
                }
            },
        });
        uploader.upload();
    }

    /**
     * 初始化Cherry Markdown编辑器实例
     */
    init() {
        this.$cherry = new Cherry(this.options);
        this.$cherry.setTheme(localStorage.getItem('theme') || 'auto');
        $.emitter.on('theme', (theme) => {
            this.$cherry.setTheme(theme);
        });

        if (TranslateUtils) {
            setTimeout(() => this.translateElements(), 1000);
        }

        this.$cherry.onChange((data) => {
            if (this.isWrite()) {
                sessionStorage.setItem('cherry-markdown', data);
                if (this.onchange) {
                    this.onchange(data);
                }
            }
        });
    }

    /**
     * 翻译编辑器界面元素
     */
    translateElements() {
        const cherry = $(`#${this.id}`);
        const selectors = ['.cherry-dropdown', '.cherry-toolbar', '.cherry-previewer', '.cherry-flex-toc'];
        selectors.forEach((selector) => {
            cherry.find(selector).each((key, item) => {
                TranslateUtils.autoTranslate(item);
            });
        });
    }

    /**
     * 在光标位置插入Markdown内容
     */
    append(markdown) {
        $.waitProp(this, '$cherry', () => {
          this.$cherry.insert(markdown);
        });
    }

    /**
     * 设置编辑器内容（替换全部）
     */
    setMarkdown(markdown) {
        $.waitProp(this, '$cherry', () => {
            this.$cherry.setMarkdown(markdown);
        });
    }

    /**
     * 获取当前Markdown内容
     */
    getMarkdown() {
        return this.$cherry ? this.$cherry.getMarkdown() : '';
    }

    /**
     * 获取当前HTML内容
     */
    getHtml() {
        return this.$cherry ? this.$cherry.getHtml() : '';
    }

    /**
     * 显示 diff 对话框
     */
    async showInlineDiff(targetMarkdown, options = {}) {
        if (!this.isWrite()) {
            $.toaster.error('当前模式不可编辑');
            return;
        }

        const baseContent = this.getMarkdown() || '';
        const targetContent = targetMarkdown || '';

        const diffResult = Diff.diffLines(baseContent, targetContent);

        // 检查是否有实际变更
        const hasChanges = diffResult.some(part => part.added || part.removed);
        if (!hasChanges) {
            $.toaster.info('没有需要确认的变更');
            if (typeof options.onComplete === 'function') {
                options.onComplete(baseContent);
            }
            return;
        }

        this.closeDiffDialog();

        const state = {
            baseContent,
            targetContent,
            diffResult,
            acceptedChanges: new Set(),
            rejectedChanges: new Set(),
            onComplete: options.onComplete,
            dialog: null,
        };

        this.diffDialogState = state;
        this.renderDiffDialog();

    }

    /**
     * 渲染 diff 对话框
     */
    renderDiffDialog() {
        const state = this.diffDialogState;
        if (!state) {
            return;
        }
        
        const dialogHtml = `
            <mdui-dialog class="markdown-diff-dialog" close-on-overlay-click="false">
                <span slot="headline">AI 变更确认</span>
                <div slot="description" style="padding: 0;">
                    ${this.buildDiffContent(state)}
                </div>
                <mdui-button slot="action" variant="tonal" class="diff-cancel-btn">取消</mdui-button>
                <mdui-button slot="action" variant="elevated" class="diff-accept-all-btn">全部接受</mdui-button>
            </mdui-dialog>
        `;
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = dialogHtml;
        const dialog = tempDiv.firstElementChild;
        document.body.appendChild(dialog);
        
        state.dialog = dialog;
        
        // 绑定事件
        dialog.querySelector('.diff-cancel-btn').addEventListener('click', () => {
            this.closeDiffDialog(false);
        });
        
        dialog.querySelector('.diff-accept-all-btn').addEventListener('click', () => {
            this.applyAllChanges();
        });
        
        // 绑定逐行按钮
        dialog.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                const lineId = e.target.dataset.lineId;
                this.handleLineAction(lineId, action);
            });
        });
        
        dialog.open = true;
    }

    /**
     * 构建 diff 内容
     */
    buildDiffContent(state) {
        if (!state.diffResult || !state.diffResult.length) {
            return '<div class="markdown-diff-empty">没有变更</div>';
        }
        
        let html = '';
        let lineId = 0;
        
        state.diffResult.forEach(part => {
            const lines = part.value.split('\n');
            // 移除最后一个空行（split 会产生）
            if (lines[lines.length - 1] === '') {
                lines.pop();
            }
            
            lines.forEach(line => {
                const currentLineId = `line-${lineId++}`;
                const isAccepted = state.acceptedChanges.has(currentLineId);
                const isRejected = state.rejectedChanges.has(currentLineId);
                
                if (part.added) {
                    if (isRejected) {
                        return; // 已拒绝，不显示
                    }
                    const sign = isAccepted ? '✓' : '+';
                    const actions = isAccepted 
                        ? '' 
                        : `<div class="markdown-diff-line__actions">
                             <mdui-button variant="text" data-action="accept" data-line-id="${currentLineId}">接受</mdui-button>
                             <mdui-button variant="text" data-action="reject" data-line-id="${currentLineId}">拒绝</mdui-button>
                           </div>`;
                    html += `<div class="markdown-diff-line markdown-diff-line--added" data-line-id="${currentLineId}">
                        <span class="markdown-diff-line__sign">${sign}</span>
                        <pre class="markdown-diff-line__text">${this.escapeHtml(line || '(空行)')}</pre>
                        ${actions}
                    </div>`;
                } else if (part.removed) {
                    if (isAccepted) {
                        return; // 已接受删除，不显示
                    }
                    const sign = isRejected ? '✗' : '-';
                    const actions = isRejected 
                        ? '' 
                        : `<div class="markdown-diff-line__actions">
                             <mdui-button variant="text" data-action="accept" data-line-id="${currentLineId}">接受删除</mdui-button>
                             <mdui-button variant="text" data-action="reject" data-line-id="${currentLineId}">保留</mdui-button>
                           </div>`;
                    html += `<div class="markdown-diff-line markdown-diff-line--removed" data-line-id="${currentLineId}">
                        <span class="markdown-diff-line__sign">${sign}</span>
                        <pre class="markdown-diff-line__text">${this.escapeHtml(line || '(空行)')}</pre>
                        ${actions}
                    </div>`;
                } else {
                    html += `<div class="markdown-diff-line markdown-diff-line--unchanged">
                        <span class="markdown-diff-line__sign"> </span>
                        <pre class="markdown-diff-line__text">${this.escapeHtml(line || '(空行)')}</pre>
                    </div>`;
                }
            });
        });
        
        return html;
    }

    /**
     * HTML 转义
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 处理单行操作
     */
    handleLineAction(lineId, action) {
        const state = this.diffDialogState;
        if (!state) {
            return;
        }
        
        if (action === 'accept') {
            state.acceptedChanges.add(lineId);
            state.rejectedChanges.delete(lineId);
        } else if (action === 'reject') {
            state.rejectedChanges.add(lineId);
            state.acceptedChanges.delete(lineId);
        }
        
        // 重新渲染
        const description = state.dialog.querySelector('[slot="description"]');
        description.innerHTML = this.buildDiffContent(state);
        
        // 重新绑定事件
        state.dialog.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                const lineId = e.target.dataset.lineId;
                this.handleLineAction(lineId, action);
            });
        });
    }

    /**
     * 应用所有变更
     */
    applyAllChanges() {
        const state = this.diffDialogState;
        if (!state) {
            return;
        }
        
        // 构建最终内容
        let finalLines = [];
        let lineId = 0;
        
        state.diffResult.forEach(part => {
            const lines = part.value.split('\n');
            if (lines[lines.length - 1] === '') {
                lines.pop();
            }
            
            lines.forEach(line => {
                const currentLineId = `line-${lineId++}`;
                
                if (part.added) {
                    // 新增行：如果没被拒绝，就加入
                    if (!state.rejectedChanges.has(currentLineId)) {
                        finalLines.push(line);
                    }
                } else if (part.removed) {
                    // 删除行：如果被拒绝（即保留），就加入
                    if (state.rejectedChanges.has(currentLineId)) {
                        finalLines.push(line);
                    }
                } else {
                    // 不变的行：直接加入
                    finalLines.push(line);
                }
            });
        });
        
        const finalContent = finalLines.join('\n');
        this.setMarkdown(finalContent);
        this.closeDiffDialog(true);
    }

    /**
     * 关闭 diff 对话框
     */
    closeDiffDialog(completed = false) {
        if (!this.diffDialogState) {
            return;
        }
        
        const state = this.diffDialogState;
        
        if (state.dialog) {
            state.dialog.open = false;
            setTimeout(() => {
                if (state.dialog && state.dialog.parentNode) {
                    state.dialog.parentNode.removeChild(state.dialog);
                }
            }, 300);
        }
        
        if (completed && typeof state.onComplete === 'function') {
            state.onComplete(this.getMarkdown());
        }
        
        this.diffDialogState = null;
    }

    /**
     * 销毁编辑器实例
     */
    destroy() {
        this.closeDiffDialog();
        if (this.$cherry){
            this.$cherry.wrapperDom.remove();
        }
    }
}
