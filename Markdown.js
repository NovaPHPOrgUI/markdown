/*
 * Copyright (c) 2025. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
 * Morbi non lorem porttitor neque feugiat blandit. Ut vitae ipsum eget quam lacinia accumsan.
 * Etiam sed turpis ac ipsum condimentum fringilla. Maecenas magna.
 * Proin dapibus sapien vel ante. Aliquam erat volutpat. Pellentesque sagittis ligula eget metus.
 * Vestibulum commodo. Ut rhoncus gravida arcu.
 */

/**
 * Markdown编辑器封装类
 * 基于Cherry Markdown编辑器，提供便捷接口和完整API访问
 * 
 * @example
 * const md = new Markdown('editor-id', {
 *   editor: { defaultModel: 'edit&preview' },
 *   toolbars: { toolbar: ['bold', 'italic'] },
 *   fileUpload: (file, callback) => { ... }
 * });
 * 
 * // 直接访问Cherry实例
 * md.cherry.setMarkdown('content');
 * md.cherry.getMarkdown();
 */
class Markdown {
    /**
     * 构造函数
     * 
     * @param {string} id - 编辑器容器ID
     * @param {object} config - Cherry Markdown配置对象
     * @param {object} [config.editor] - 编辑器配置
     * @param {string} [config.editor.defaultModel='edit&preview'] - 编辑器默认模式：'edit&preview'（双栏编辑预览）、'editOnly'（纯编辑）、'previewOnly'（预览）
     * @param {string} [config.editor.theme='default'] - CodeMirror主题名称
     * @param {string} [config.editor.height='100%'] - 编辑器高度
     * @param {boolean} [config.editor.showStats=true] - 是否显示统计信息
     * @param {boolean} [config.editor.autoSave2Textarea=false] - 是否自动将编辑区内容回写到textarea
     * @param {boolean} [config.editor.convertWhenPaste=true] - 粘贴时是否自动将HTML转成Markdown
     * @param {object} [config.editor.codemirror] - CodeMirror配置
     * @param {boolean} [config.editor.codemirror.autofocus=true] - 是否自动聚焦
     * @param {boolean} [config.editor.codemirror.lineNumbers=false] - 是否显示行号
     * @param {string} [config.editor.writingStyle='normal'] - 书写风格：'normal'（普通）、'typewriter'（打字机）、'focus'（专注）
     * @param {boolean} [config.editor.showFullWidthMark=true] - 是否高亮全角符号
     * @param {boolean} [config.editor.showSuggestList=true] - 是否显示联想框
     * @param {object} [config.toolbars] - 工具栏配置
     * @param {boolean} [config.toolbars.showToolbar=true] - 是否显示工具栏
     * @param {array|false} [config.toolbars.toolbar] - 左侧工具栏按钮数组
     * @param {array} [config.toolbars.toolbarRight] - 右侧工具栏按钮数组
     * @param {array|false} [config.toolbars.bubble] - 气泡菜单配置，false表示禁用
     * @param {boolean|object} [config.toolbars.toc] - 目录配置，false表示禁用，object可配置位置和样式
     * @param {string} [config.toolbars.theme='dark'] - 工具栏主题：'light'或'dark'
     * @param {object} [config.toolbars.customMenu] - 自定义菜单配置
     * @param {object} [config.toolbars.shortcutKey] - 快捷键配置
     * @param {function} [config.fileUpload] - 文件上传回调函数 (file, callback) => {}
     * @param {object} [config.previewer] - 预览器配置
     * @param {object} [config.previewer.lazyLoadImg] - 图片懒加载配置
     * @param {string} [config.previewer.lazyLoadImg.loadingImgPath] - 加载中图片路径
     * @param {number} [config.previewer.lazyLoadImg.maxNumPerTime=2] - 同时最多加载图片数
     * @param {number} [config.previewer.lazyLoadImg.noLoadImgNum=5] - 不进行懒加载的图片数量，-1表示全部不懒加载
     * @param {number} [config.previewer.lazyLoadImg.autoLoadImgNum=5] - 首次自动加载图片数，-1表示全部自动加载
     * @param {boolean} [config.previewer.enablePreviewerBubble=true] - 是否启用预览区域编辑能力
     * @param {object} [config.engine] - 解析引擎配置
     * @param {object} [config.engine.global] - 全局配置
     * @param {boolean} [config.engine.global.classicBr=false] - 是否启用经典换行逻辑
     * @param {function} [config.engine.global.urlProcessor] - 全局URL处理器
     * @param {string} [config.engine.global.htmlWhiteList] - 额外允许渲染的HTML标签，用竖线分隔
     * @param {object} [config.engine.syntax] - 语法配置
     * @param {object} [config.callback] - 回调函数配置
     * @param {function} [config.callback.afterChange] - 内容变更回调 (text, html) => {}
     * @param {function} [config.callback.afterInit] - 初始化完成回调 (text, html) => {}
     * @param {function} [config.callback.beforeImageMounted] - 图片挂载前回调 (srcProp, src) => {}
     * @param {function} [config.callback.onClickPreview] - 预览区域点击回调 (event) => {}
     * @param {function} [config.callback.onCopyCode] - 复制代码回调 (event, code) => {}
     * @param {function} [config.callback.onPaste] - 粘贴回调 (clipboardData) => {}
     * @param {function} [config.onChange] - 内容变更回调（便捷方式，等同于callback.afterChange）
     * @param {boolean} [config.isPreviewOnly=false] - 是否为纯预览模式（预览页面不需要绑定事件）
     * @param {boolean} [config.autoScrollByCursor=true] - 预览区域是否跟随编辑器光标自动滚动
     * @param {boolean} [config.forceAppend=true] - 外层容器不存在时是否强制输出到body上
     * @param {string} [config.locale='zh_CN'] - 语言设置
     * @param {boolean} [config.autoScrollByHashAfterInit=true] - 初始化后是否检查location.hash尝试滚动到对应位置
     * @param {object} [config.fileTypeLimitMap] - 文件类型限制映射
     */
    constructor(id, config = {}) {
        this.id = id;
        this.diffDialogState = null;

        // 合并默认配置
        const options = {
            id: this.id,
            editor: { defaultModel: 'edit&preview', ...config.editor },
            toolbars: config.toolbars || {},
            fileUpload: config.fileUpload,
            previewer: {
                lazyLoadImg: {
                    loadingImgPath: '/static/components/markdown/default.png',
                },
                ...config.previewer,
            },
            callback: {
                afterChange: (text, html) => {
                    if (this.isWrite()) {
                        sessionStorage.setItem('cherry-markdown', text);
                        if (config.onChange) {
                            config.onChange(text, html);
                        }
                    }
                },
                ...config.callback,
            },
            engine: config.engine,
            isPreviewOnly: config.isPreviewOnly || false,
            autoScrollByCursor: config.autoScrollByCursor !== undefined ? config.autoScrollByCursor : true,
            forceAppend: config.forceAppend !== undefined ? config.forceAppend : true,
            locale: config.locale || 'zh_CN',
            autoScrollByHashAfterInit: config.autoScrollByHashAfterInit !== undefined ? config.autoScrollByHashAfterInit : true,
            fileTypeLimitMap: config.fileTypeLimitMap,
            ...config,
        };

        // 初始化Cherry实例
        this.cherry = new Cherry(options);
        this.cherry.setTheme(localStorage.getItem('theme') || 'auto');
        
        // 监听主题变更
        $.emitter.on('theme', (theme) => {
            this.cherry.setTheme(theme);
        });

        this.translateElements();
    }

    /**
     * 判断是否为可编辑模式
     */
    isWrite() {
        return !this.cherry?.options?.isPreviewOnly;
    }

    /**
     * 判断是否为只读模式
     */
    isReadOnly() {
        return !this.isWrite();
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
        $.waitProp(this, 'cherry', () => {
            this.cherry.insert(markdown);
        });
    }

    /**
     * 设置编辑器内容（替换全部）
     */
    setMarkdown(markdown) {
        $.waitProp(this, 'cherry', () => {
            this.cherry.setMarkdown(markdown);
        });
    }

    /**
     * 获取当前Markdown内容
     */
    getMarkdown() {
        return this.cherry ? this.cherry.getMarkdown() : '';
    }

    /**
     * 获取当前HTML内容
     */
    getHtml() {
        return this.cherry ? this.cherry.getHtml() : '';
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
                        <pre class="markdown-diff-line__text">${$.escapeHtml(line || '(空行)')}</pre>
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
                        <pre class="markdown-diff-line__text">${$.escapeHtml(line || '(空行)')}</pre>
                        ${actions}
                    </div>`;
                } else {
                    html += `<div class="markdown-diff-line markdown-diff-line--unchanged">
                        <span class="markdown-diff-line__sign"> </span>
                        <pre class="markdown-diff-line__text">${$.escapeHtml(line || '(空行)')}</pre>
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
        if (this.cherry && this.cherry.wrapperDom) {
            this.cherry.wrapperDom.remove();
        }
    }
}
