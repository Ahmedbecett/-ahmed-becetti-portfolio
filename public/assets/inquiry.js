(() => {
  'use strict';
  const form = document.querySelector('#direct-inquiry');
  if (!form) return;
  const project = form.elements.namedItem('project');
  const validProjects = new Set((form.dataset.projects || '').split(','));
  const selected = new URL(location.href).searchParams.get('project');
  if (selected && validProjects.has(selected)) project.value = selected;
  const kind = form.elements.namedItem('inquiry_type');
  const allowedKinds = new Set(['acquisition','meeting','partnership','technical','investment','other']);
  const allowedCodes = new Set(['BLOCKED','EMPTY','FORM_NOT_FOUND','INACTIVE','PROJECT_NOT_FOUND','REQUIRED_FIELD_MISSING','REQUIRED_FIELD_EMPTY','TYPE_EMAIL','TYPE_TEXT','TOO_MANY_REQUESTS','RATE_LIMITED','SPAM','FORBIDDEN','INVALID_ORIGIN']);
  const button = form.querySelector('button[type="submit"]');
  const status = document.querySelector('#inquiry-status');
  const label = button.textContent;
  const showError = (text, detail) => { status.textContent = `${text} ${form.dataset.diagnostic}: ${detail}`; };
  const errorCode = result => {
    const list = Array.isArray(result?.errors) ? result.errors : [];
    for (const item of list) if (allowedCodes.has(item?.code)) return item.code;
    return allowedCodes.has(result?.code) ? result.code : '';
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const currentProject = validProjects.has(project.value) ? project.value : 'general';
    const currentKind = allowedKinds.has(kind.value) ? kind.value : 'other';
    const payload = new FormData(form);
    button.disabled = true; button.textContent = form.dataset.sending; status.textContent = '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action, {method:'POST', body:payload, headers:{Accept:'application/json'}, signal:controller.signal});
      const contentType = response.headers.get('content-type') || '';
      let result = null;
      if (contentType.includes('application/json')) {
        try { result = await response.json(); } catch { /* handled below */ }
      }
      const code = errorCode(result);
      const detail = `HTTP ${response.status}${code ? ` / ${code}` : ''}`;
      if (!response.ok) { showError(response.status === 429 ? form.dataset.rate : form.dataset.error, detail); return; }
      if (!result || typeof result !== 'object' || result.error || (Array.isArray(result.errors) && result.errors.length) || !(result.ok === true || typeof result.next === 'string')) { showError(form.dataset.error, `${detail} / RESPONSE_FORMAT`); return; }
      status.textContent = form.dataset.success;
      document.dispatchEvent(new CustomEvent('ab:inquiry-accepted', {detail:{project:currentProject,kind:currentKind}}));
      form.reset();
    } catch (error) {
      showError(form.dataset.error, error?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK');
    } finally {
      clearTimeout(timeout);
      button.disabled = false; button.textContent = label;
    }
  });
})();
