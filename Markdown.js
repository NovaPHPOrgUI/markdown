/*
 * Copyright (c) 2025. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
 * Morbi non lorem porttitor neque feugiat blandit. Ut vitae ipsum eget quam lacinia accumsan.
 * Etiam sed turpis ac ipsum condimentum fringilla. Maecenas magna.
 * Proin dapibus sapien vel ante. Aliquam erat volutpat. Pellentesque sagittis ligula eget metus.
 * Vestibulum commodo. Ut rhoncus gravida arcu.
 */

class Markdown {
    static MODE_FULL = 0 //全功能
    static MODE_PREVIEW_SIMPLE = 1 //只预览
    static MODE_PREVIEW_ARTICLE = 3 //文档预览模式
    static MODE_SIMPLE = 2//简单模式
    isReadOnly() {
        return this.mode === Markdown.MODE_PREVIEW_ARTICLE || this.mode === Markdown.MODE_PREVIEW_SIMPLE
    }
    isWrite() {
        return this.mode === Markdown.MODE_FULL || this.mode === Markdown.MODE_SIMPLE
    }

    constructor(id, mode, uri,onchange ,onUpload) {
        this.onchange = onchange || null
        this.onUpload = onUpload || null
        let that = this;
        this.mode = mode;
        this.id = id;
        this.options = {
            editor: {
                // edit&preview: 双栏编辑预览模式
                // editOnly: 纯编辑模式（没有预览，可通过toolbar切换成双栏或预览模式）
                // previewOnly: 预览模式（没有编辑框，toolbar只显示“返回编辑”按钮，可通过toolbar切换成编辑模式）
                defaultModel: 'edit&preview',
            },
            toolbars: {
                toolbar: [
                    'togglePreview',
                    'switchModel',
                    {
                        strikethrough: ['strikethrough', 'underline', 'sub', 'sup', 'ruby', 'bold', 'italic', 'quote'],
                    },

                    'size',
                    '|',
                    'color',
                    'emoji',
                    'header',
                    '|',
                    'badge',
                    'panel',
                    {
                        insert: [
                            'ol',
                            'ul',
                            'checklist',
                            'image',
                            'audio',
                            'video',
                            'file',
                            'link',
                            'hr',
                            'br',
                            'code',
                            'formula',
                            'toc',
                            'table',
                            'detail',
                            'lineTable',
                            'barTable',
                            'iframe',
                        ],
                    },
                    'graph',
                    'echarts',
                    'card',

                    'redo',
                    'undo',
                ],
                toolbarRight: ['fullScreen', '|', 'export'],
                bubble: ['bold', 'italic', 'header', 'underline', 'strikethrough', 'sub', 'sup', 'quote', '|', 'size', 'color'], // array or false
            },
            fileUpload: function (file, callback) {

                //首先尝试向接口发起文件上传请求
                const uploader = new FileUploader(file, {
                    chunkSize: 2 * 1024 * 1024, // 2MB per chunk
                    endpoint: uri,
                    onProgress: (current, total) => {
                        console.log(true, current, total);
                    },
                    onComplete: (result) => {
                        if (that.onUpload){
                            callback(that.onUpload(result.data));
                        }else {
                            callback(result.data);
                        }

                    },
                    onError: (error) => {
                        console.error('Upload failed', error, arguments);
                        if (/image/i.test(file.type)) {
                            // 如果上传的是图片，则默认回显base64内容（因为没有图床）
                            // 创建 FileReader 对象
                            const reader = new FileReader();
                            // 读取文件内容
                            reader.onload = (event) => {
                                // 获取 base64 内容
                                const base64Content = event.target.result;
                                callback(base64Content, {
                                    name: `${file.name.replace(/\.[^.]+$/, '')}`,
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
                    }
                });

                uploader.upload();


            },
            previewer: {
                lazyLoadImg: {
                    // 加载图片时如果需要展示loading图，则配置loading图的地址
                    loadingImgPath: '/static/components/markdown/default.png',
                },
            },
        };
        let toolbars = {
            toolbar: [
                'togglePreview',
                'switchModel',
                {
                    strikethrough: ['strikethrough', 'underline', 'sub', 'sup', 'bold', 'italic', 'quote'],
                },

                'size',
                '|',
                'color',
                'emoji',
                'header',
                '|',
                'badge',
                'panel',
                {
                    insert: [
                        'ol',
                        'ul',
                        'checklist',
                        'image',
                        'audio',
                        'video',
                        'file',
                        'link',
                        'hr',
                        'br',
                        'code',
                        'formula',
                        'toc',
                        'table',
                        'detail',
                        'lineTable',
                        'barTable',
                        'iframe',
                    ],
                },
                'graph',
                'echarts',
                'card',

                'redo',
                'undo',
            ],
            toolbarRight: ['fullScreen'],
            bubble: ['bold', 'italic', 'header', 'underline', 'strikethrough', 'sub', 'sup', 'quote', '|', 'size', 'color'], // array or false
        }
        if (this.isReadOnly()) {
            toolbars = {}
            this.options.editor.defaultModel = "previewOnly"
            toolbars.showToolbar = false
            if (mode === Markdown.MODE_PREVIEW_SIMPLE) {
                toolbars.toc = false
            } else if (mode === Markdown.MODE_PREVIEW_ARTICLE) {
                toolbars.toc = {
                    position: 'fixed',
                    cssText: "right:1rem"
                }
                //检查窗口大小，根据不同窗口大小决定目录的显示模式
                if (mdui.breakpoint().down("lg")) {
                    toolbars.toc.defaultModel = "pure"
                } else {
                    toolbars.toc.defaultModel = "full"
                }
            }
        } else if (mode === Markdown.MODE_SIMPLE) {
            toolbars = {
                toolbar: [
                    'togglePreview',
                    'switchModel',
                    {
                        strikethrough: ['strikethrough', 'underline', 'bold', 'italic', 'quote'],
                    },
                    'emoji',
                    {
                        insert: [
                            'ol',
                            'ul',
                            'checklist',
                            'image',
                            'audio',
                            'video',
                            'file',
                            'link',
                            'hr',
                            'br',
                            'code',
                            'formula',
                            'toc',
                            'table',
                            'detail',
                            'lineTable',
                            'barTable',
                            'iframe',
                        ],
                    },
                    'badge',
                    'panel',
                ],
                toolbarRight: ['fullScreen'],
                bubble: false
            }
            this.options.editor.defaultModel = "editOnly";
        }

        this.options.toolbars = toolbars;
        this.options.id = id;


        loader.load(
            [
                "/components/markdown/cherry-markdown.min.css",
                "/components/markdown/cherry.css",
                "/components/markdown/cherry-markdown.min.js",
            ], () => {
                this.init();
            });
    }

    init() {
        this.$cherry = new Cherry(this.options);

        this.$cherry.setTheme(localStorage.getItem("theme") || "auto");
        $.emitter.on("theme", (theme)=> {
            this.$cherry.setTheme(theme);
        })
        if (TranslateUtils) {
            setTimeout(function () {
                let cherry = $("#" + this.id)

                cherry.find(".cherry-dropdown").each(function (key, item) {
                    TranslateUtils.autoTranslate(item)
                });


                cherry.find(".cherry-toolbar").each(function (key, item) {
                    TranslateUtils.autoTranslate(item)
                });
                cherry.find(".cherry-previewer").each(function (key, item) {
                    TranslateUtils.autoTranslate(item)
                });
                cherry.find(".cherry-flex-toc").each(function (key, item) {
                    TranslateUtils.autoTranslate(item)
                });
            }, 1000);
        }
        let that = this;
        this.$cherry.onChange(function (data) {
            if (that.isWrite()){
                sessionStorage.setItem("cherry-markdown",data)
                if (that.onchange){
                    that.onchange(data)
                }
            }
        })
    }

    append(markdown){
        $.waitProp(this, "$cherry", () => {
            this.$cherry.insert(markdown)
        });
    }

    setMarkdown(markdown) {
        $.waitProp(this, "$cherry", () => {
            this.$cherry.setMarkdown(markdown)

        })
    }

    getMarkdown() {
        if (this.$cherry) return this.$cherry.getMarkdown()
        return ''
    }

    getHtml() {
        if (this.$cherry) return this.$cherry.getHtml()
        return ''
    }

    
    destroy() {
        this.$cherry.wrapperDom.remove()
    }
}
