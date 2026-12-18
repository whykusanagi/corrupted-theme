// Give static and generated samples the same keyboard and copy behavior.
// Read on click so edits to a live configuration are included.
export function enableUsage(root = document) {
  for (const sample of root.querySelectorAll('details.usage pre')) {
    sample.tabIndex = 0;
    const panel = sample.closest('details');
    if (panel.querySelector('#copy') || sample.previousElementSibling?.classList.contains('usage-tools')) continue;
    const tools = document.createElement('div');
    tools.className = 'usage-tools';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn secondary sm';
    button.textContent = 'Copy code';
    button.addEventListener('click', async () => {
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(sample.textContent.trim());
        status.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(sample);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Code selected. Use your device’s copy command.';
      }
    });
    panel.addEventListener('toggle', () => { status.textContent = ''; });
    tools.append(status, button);
    sample.before(tools);
  }
}
