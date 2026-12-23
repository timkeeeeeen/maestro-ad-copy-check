'use strict';
(() => {
  const choice = document.getElementById('accept');
  const button = document.getElementById('download');
  const url = button.dataset.url;
  if (url !== 'https://github.com/timkeeeeeen/maestro-ad-copy-check/releases/download/chrome-preview-v0.1.2/maestro-ad-copy-check-chrome-0.1.2.zip') return;
  const reset = () => { choice.checked = false; button.disabled = true; };
  reset();
  window.addEventListener('pageshow', reset);
  choice.addEventListener('change', () => { button.disabled = !choice.checked; });
  button.addEventListener('click', () => {
    if (!choice.checked || button.disabled) return;
    reset();
    location.assign(url);
  });
  document.getElementById('offer').hidden = false;
})();
