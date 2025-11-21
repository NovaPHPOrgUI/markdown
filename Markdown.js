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
     * @returns {boolean} true表示只读预览模式
     */
    isReadOnly() {
        return this.mode === Markdown.MODE_PREVIEW_ARTICLE || this.mode === Markdown.MODE_PREVIEW_SIMPLE;
    }

    /**
     * 判断是否为可编辑模式
     * @returns {boolean} true表示可编辑模式
     */
    isWrite() {
        return this.mode === Markdown.MODE_FULL || this.mode === Markdown.MODE_SIMPLE || this.mode === Markdown.MODE_VERY_SIMPLE;
    }

    /**
     * 构造函数
     * @param {string} id - 容器元素ID
     * @param {number} mode - 编辑器模式（使用Markdown.MODE_*常量）
     * @param {string|null} uri - 文件上传接口地址
     * @param {Function} [onchange] - 内容变化回调函数
     * @param {Function} [onUpload] - 文件上传完成回调函数（用于处理上传结果）
     * @param {Object} [customMenu] - 自定义菜单配置（通过Cherry.createMenuHook创建）
     *                                 示例：{ help: Cherry.createMenuHook('帮助中心', {...}) }
     */
    constructor(id, mode, uri, onchange, onUpload, customMenu) {
        this.mode = mode;
        this.id = id;
        this.onchange = onchange || null;
        this.onUpload = onUpload || null;
        this.customMenu = customMenu || null;
        this.options = this.buildOptions(uri);
        this.init();
    }

    /**
     * 构建Cherry Markdown配置选项
     * @param {string} uri - 文件上传接口地址
     * @returns {Object} Cherry Markdown配置对象
     */
    buildOptions(uri) {
        const config = Markdown.MODE_CONFIG[this.mode] || Markdown.MODE_CONFIG[Markdown.MODE_FULL];
        const toolbars = { ...config };
        delete toolbars.editor;

        // 预览文章模式需要根据屏幕尺寸动态配置目录
        if (this.mode === Markdown.MODE_PREVIEW_ARTICLE && toolbars.toc === true) {
            toolbars.toc = {
                position: 'fixed',
                cssText: 'right:1rem',
                defaultModel: mdui.breakpoint().down('lg') ? 'pure' : 'full',
            };
        }

        // 合并自定义菜单配置，并确保自动加入工具栏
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
     * 优先使用上传接口，失败时图片转为base64回显
     * @param {File} file - 要上传的文件对象
     * @param {Function} callback - 上传完成回调函数
     * @param {string} uri - 上传接口地址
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
                // 图片上传失败时回退到base64显示（适用于无图床场景）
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
     * 配置主题、翻译、内容变化监听等
     */
    init() {
        this.$cherry = new Cherry(this.options);
        this.$cherry.setTheme(localStorage.getItem('theme') || 'auto');
        $.emitter.on('theme', (theme) => {
            this.$cherry.setTheme(theme);
        });

        // 延迟翻译以确保DOM已渲染
        if (TranslateUtils) {
            setTimeout(() => this.translateElements(), 1000);
        }

        // 可编辑模式下保存内容到sessionStorage并触发回调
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
     * 查找所有需要翻译的DOM元素并应用自动翻译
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
     * @param {string} markdown - 要插入的Markdown文本
     */
    append(markdown) {
        $.waitProp(this, '$cherry', () => {
          this.$cherry.insert(markdown);
        });
    }

    /**
     * 设置编辑器内容（替换全部）
     * @param {string} markdown - Markdown文本内容
     */
    setMarkdown(markdown) {
        $.waitProp(this, '$cherry', () => {
            this.$cherry.setMarkdown(markdown);
        });
    }

    /**
     * 获取当前Markdown内容
     * @returns {string} Markdown文本，编辑器未初始化时返回空字符串
     */
    getMarkdown() {
        return this.$cherry ? this.$cherry.getMarkdown() : '';
    }

    /**
     * 获取当前HTML内容
     * @returns {string} HTML文本，编辑器未初始化时返回空字符串
     */
    getHtml() {
        return this.$cherry ? this.$cherry.getHtml() : '';
    }

    /**
     * 销毁编辑器实例
     * 移除DOM元素并清理资源
     */
    destroy() {
        if (this.$cherry){
            this.$cherry.wrapperDom.remove();
        }

    }
}
