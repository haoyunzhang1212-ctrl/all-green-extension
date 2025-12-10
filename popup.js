document.addEventListener('DOMContentLoaded', function() {
  const toggle = document.getElementById('toggleGreen');
  const statusText = document.getElementById('statusText');

  // 1. 初始化：从存储中读取状态，设置开关的显示
  chrome.storage.local.get(['enabled'], function(result) {
    // 默认为 false (关闭)，如果 result.enabled 为 true 则打开
    const isEnabled = result.enabled === true;
    toggle.checked = isEnabled;
    updateText(isEnabled);
  });

  // 2. 监听点击：当用户切换开关时
  toggle.addEventListener('change', function() {
    const isEnabled = toggle.checked;
    
    // 保存状态到存储
    chrome.storage.local.set({ enabled: isEnabled }, function() {
      updateText(isEnabled);
      console.log("护眼模式状态已保存: " + isEnabled);
    });
  });

  function updateText(enabled) {
    statusText.innerText = enabled ? "已开启" : "已关闭";
  }
});