(() => {
  'use strict';
  const button = document.querySelector('[data-copy-promotion]');
  const text = document.querySelector('#promotion-text');
  const result = document.querySelector('#promotion-status');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!button || !text || !result || !canonical || !navigator.clipboard?.writeText || !window.isSecureContext) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`${text.textContent.trim()} ${canonical.href}`);
      result.textContent = button.dataset.copied;
    } catch {
      result.textContent = button.dataset.failed;
    }
  });
})();
