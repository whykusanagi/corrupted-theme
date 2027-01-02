// Share a stack across the module APIs and the separately bundled Toast global.
export function getToastContainer(className) {
  let stack = document.querySelector('.toast-container, .corrupted-toast-container');
  if (!stack) {
    stack = document.createElement('div');
    stack.dataset.ctToastStack = '';
  }
  stack.classList.add(className);
  if (!stack.hasAttribute('role') && !stack.hasAttribute('aria-live')) {
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    stack.setAttribute('aria-atomic', 'false');
    stack.setAttribute('aria-relevant', 'additions');
  }
  if (!stack.isConnected) document.body.appendChild(stack);
  return stack;
}
