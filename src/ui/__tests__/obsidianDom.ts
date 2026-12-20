/**
 * Test helper: polyfill the Obsidian DOM helpers (`createEl`, `createDiv`,
 * `createSpan`, `empty`, `setText`, `addClass`) on `HTMLElement.prototype`
 * so plain-DOM Modals can be rendered under jsdom.
 */
interface ElOpts {
  text?: string;
  cls?: string;
}

export function installObsidianDom(): void {
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  proto.createEl = function (this: HTMLElement, tag: string, o: ElOpts = {}) {
    const el = document.createElement(tag);
    if (o.cls) el.className = o.cls;
    if (o.text !== undefined) el.textContent = o.text;
    this.appendChild(el);
    return el;
  };
  proto.createDiv = function (this: HTMLElement, o: ElOpts = {}) {
    return (this as unknown as { createEl: (t: string, o: ElOpts) => HTMLElement }).createEl('div', o);
  };
  proto.createSpan = function (this: HTMLElement, o: ElOpts = {}) {
    return (this as unknown as { createEl: (t: string, o: ElOpts) => HTMLElement }).createEl('span', o);
  };
  proto.empty = function (this: HTMLElement) {
    this.textContent = '';
  };
  proto.setText = function (this: HTMLElement, t: string) {
    this.textContent = t;
  };
  proto.addClass = function (this: HTMLElement, c: string) {
    this.classList.add(c);
  };
}
