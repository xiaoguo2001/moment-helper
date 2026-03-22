// 剪贴板工具

interface CopyResult {
  success: boolean;
  message: string;
}

export async function copyToClipboard(text: string): Promise<CopyResult> {
  // 检查是否支持 Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return { success: true, message: '复制成功' };
    } catch {
      // 降级处理
      return fallbackCopy(text);
    }
  }

  // 降级处理
  return fallbackCopy(text);
}

function fallbackCopy(text: string): CopyResult {
  const textarea = document.createElement('textarea');
  textarea.value = text;

  // 防止页面滚动
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '0';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);

  try {
    // iOS 兼容
    const isIOS = navigator.userAgent.match(/ipad|ipod|iphone/i);
    if (isIOS) {
      const range = document.createRange();
      range.selectNodeContents(textarea);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      textarea.setSelectionRange(0, text.length);
    } else {
      textarea.select();
    }

    const success = document.execCommand('copy');
    document.body.removeChild(textarea);

    if (success) {
      return { success: true, message: '复制成功' };
    } else {
      return { success: false, message: '复制失败，请手动复制' };
    }
  } catch {
    document.body.removeChild(textarea);
    return { success: false, message: '复制失败，请手动复制' };
  }
}