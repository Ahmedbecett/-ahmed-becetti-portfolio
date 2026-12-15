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
  const button = form.querySelector('button[type="submit"]');
  const status = document.querySelector('#inquiry-status');
  const label = button.textContent;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const currentProject = validProjects.has(project.value) ? project.value : 'general';
    const currentKind = allowedKinds.has(kind.value) ? kind.value : 'other';
    const payload = new FormData(form);
    button.disabled = true; button.textContent = form.dataset.sending; status.textContent = '';
    try {
      const response = await fetch(form.action, {method:'POST', body:payload, headers:{Accept:'application/json'}});
      if (!response.ok) { status.textContent = response.status === 429 ? form.dataset.rate : form.dataset.error; return; }
      if (!(response.headers.get('content-type') || '').includes('application/json')) { status.textContent = form.dataset.error; return; }
      const result = await response.json();
      if (!result || typeof result !== 'object' || result.error || (Array.isArray(result.errors) && result.errors.length) || !(result.ok === true || typeof result.next === 'string')) { status.textContent = form.dataset.error; return; }
      status.textContent = form.dataset.success;
      document.dispatchEvent(new CustomEvent('ab:inquiry-accepted', {detail:{project:currentProject,kind:currentKind}}));
      form.reset();
    } catch {
      status.textContent = form.dataset.error;
    } finally {
      button.disabled = false; button.textContent = label;
    }
  });
})();
