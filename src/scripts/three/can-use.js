// 要不要放 3D：減少動態效果、省流量模式、瀏覽器沒有 WebGL 時都不放。
// 頁面本來就完整，3D 只是加分；這個檔很小，判斷完才去載 three.js（約 150 KB gzip）。
export function canUse3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  return 'WebGLRenderingContext' in window;
}

// 等頁面載完、瀏覽器有空的時候再做（不跟首頁的照片和字型搶頻寬）
export function whenIdle(fn) {
  const go = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 600));
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
