(function() {
    const OVERLAY_ID = 'all-green-overlay-v8';

    // 核心 CSS：最稳妥的全屏遮罩
    const cssRules = `
        #${OVERLAY_ID} {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background-color: #C7EDCC; /* 豆沙绿 */
            mix-blend-mode: multiply;   /* 正片叠底：必须配合网页浅色模式使用 */
            pointer-events: none;       /* 保证鼠标能点透 */
            z-index: 2147483647;        /* 最高层级 */
            display: none;              /* 默认隐藏 */
        }
    `;

    // 注入 CSS
    const style = document.createElement('style');
    style.textContent = cssRules;
    (document.head || document.documentElement).appendChild(style);

    // 安全创建遮罩层函数
    function getOrCreateOverlay() {
        let overlay = document.getElementById(OVERLAY_ID);
        // 如果不存在，且 body 已经准备好了，就创建一个
        if (!overlay && document.body) {
            overlay = document.createElement('div');
            overlay.id = OVERLAY_ID;
            document.body.appendChild(overlay);
        }
        return overlay;
    }

    // 开关状态执行函数
    function applyState(isEnabled) {
        // 尝试获取遮罩
        let overlay = getOrCreateOverlay();
        
        // 如果此时网页太复杂，body还没准备好，overlay可能为空
        // 我们设置一个定时器，稍微晚点再试一次，确保一定能加上
        if (!overlay) {
            setTimeout(() => applyState(isEnabled), 100);
            return;
        }

        // 根据状态显示或隐藏，无动画，瞬间响应
        overlay.style.display = isEnabled ? 'block' : 'none';
    }

    // 1. 初始化读取状态
    chrome.storage.local.get(['enabled'], function(result) {
        const isEnabled = (result.enabled === undefined) ? true : result.enabled;
        // 如果网页还没加载完，等待加载完再执行
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => applyState(isEnabled));
        } else {
            applyState(isEnabled);
        }
    });

    // 2. 监听开关变化
    chrome.storage.onChanged.addListener(function(changes, namespace) {
        if (namespace === 'local' && changes.enabled) {
            applyState(changes.enabled.newValue);
        }
    });
})();