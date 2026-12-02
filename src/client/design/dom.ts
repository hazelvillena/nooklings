/**
 * Small DOM helpers so components are built the same way everywhere.
 *
 *   h('button', { className: 'button', text: 'Offer', attrs: { type: 'button' } })
 */
type Options = {
  className?: string;
  text?: string;
  attrs?: Record<string, string>;
  style?: Record<string, string>;
  on?: Partial<Record<keyof HTMLElementEventMap, (event: Event) => void>>;
};

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: Options = {},
  children: (Node | string)[] = []
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (options.className) element.className = options.className;
  if (options.text !== undefined) element.textContent = options.text;
  for (const [name, value] of Object.entries(options.attrs ?? {})) element.setAttribute(name, value);
  for (const [name, value] of Object.entries(options.style ?? {})) element.style.setProperty(name, value);
  for (const [name, handler] of Object.entries(options.on ?? {})) if (handler) element.addEventListener(name, handler);
  element.append(...children);
  return element;
}

export function query<T extends HTMLElement>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element ${selector}`);
  return element;
}

/** Restart a CSS animation class on an element (e.g. to re-play a nudge). */
export function replay(element: HTMLElement, className: string): void {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}
