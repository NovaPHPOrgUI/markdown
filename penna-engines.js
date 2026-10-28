/**
 * Penna 图表引擎：KaTeX / Mermaid / ECharts 本地化。
 *
 * 不接引擎时 penna 把公式 / 图表交给远程 API 画成 <img>。这里改为本地库，
 * 但三个库加起来 4MB+，不能跟着编辑器一起下：penna 只在首次水合到对应类型的节点时
 * 才调用加载函数，所以文档里没有 mermaid 就永远不会下载 mermaid。
 *
 * 加载走 $.loader：同一份库在页面生命周期内只请求一次，多个 previewer 共用。
 *
 * libs/ 内版本：katex 0.19.1（仅 woff2 字体，css 里字体路径已改为 /static 绝对路径）、
 * mermaid 12.2.0（IIFE 构建）、echarts 6.1.0（UMD 构建）。
 */
const PENNA_LIBS = '/components/markdown/libs/';

/** @returns {{ math: () => Promise<object>, mermaid: () => Promise<object>, echarts: () => Promise<object> }} */
function pennaEngines() {
    const lazy = (files, globalName) => () => new Promise((resolve, reject) => {
        $.loader(files, () => {
            // loader 把 onerror 也当完成，只能看全局对象有没有出现
            const lib = window[globalName];
            lib ? resolve(lib) : reject(new Error(`penna: ${globalName} 加载失败`));
        });
    });
    return {
        math: lazy([PENNA_LIBS + 'katex/katex.min.css', PENNA_LIBS + 'katex/katex.min.js'], 'katex'),
        mermaid: lazy([PENNA_LIBS + 'mermaid/mermaid.min.js'], 'mermaid'),
        echarts: lazy([PENNA_LIBS + 'echarts/echarts.min.js'], 'echarts'),
    };
}
