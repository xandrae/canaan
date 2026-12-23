/** Native dialog supplies modal focus containment and makes the board inert. */
export class Dialog {
  /** @param {{ onDismiss?: () => void }} [options] called after Escape or a click outside closes an optional dialog. */
  constructor({ onDismiss } = {}) {
    this.onDismiss = onDismiss;
    this.element = document.createElement("dialog");
    this.element.className = "game-dialog";
    document.body.append(this.element);
    this.key = null;
    this.required = false;
    this.closing = null;
    this.pressedOutside = false;
    // Clicks on the ::backdrop target the dialog element itself; compare with its box
    // because its own padding also targets it. Press and release must both be outside,
    // so a text selection dragged out of the panel does not close it.
    this.element.addEventListener("pointerdown", (e) => {
      this.pressedOutside = this.isOutside(e);
    });
    this.element.addEventListener("click", (e) => {
      const outside = this.pressedOutside && this.isOutside(e);
      this.pressedOutside = false;
      if (outside) this.dismiss();
    });
    this.element.addEventListener("cancel", (e) => {
      if (this.required) e.preventDefault();
      else if (this.element.querySelector(".campaign-briefing")) {
        e.preventDefault();
        this.close();
      }
      else {
        this.key = null;
        queueMicrotask(() => this.onDismiss?.());
      }
    });
  }
  isOutside(e) {
    if (e.target !== this.element || !this.element.open) return false;
    const r = this.element.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }
  /** Light dismiss: optional dialogs close like their own close button; required choices stay. */
  dismiss() {
    if (this.required || !this.element.open || this.closing) return false;
    this.close();
    this.onDismiss?.();
    return true;
  }
  open(key, content, { required = false } = {}) {
    this.cancelClosing();
    if (this.key === key && this.element.open) return;
    this.element.replaceChildren(content);
    this.key = key;
    this.required = required;
    if (!this.element.open) this.element.showModal();
    // A screen may name its own starting point (the lifted card rather than the ‹ arrow).
    (this.element.querySelector("[data-first-focus]") ?? this.element.querySelector("button,input"))?.focus();
  }
  close() {
    if (this.closing) return;
    if (this.element.open && this.element.querySelector(".campaign-briefing") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const animation = this.element.animate([
        { clipPath: getComputedStyle(this.element).clipPath, opacity: 1 },
        { clipPath: "inset(-40px 49%)", opacity: .2 },
      ], { duration: 340, easing: "cubic-bezier(.55,0,.8,.4)", fill: "forwards" });
      this.closing = animation;
      animation.finished.then(() => {
        if (this.closing !== animation) return;
        this.element.close();
        this.key = null;
        this.cancelClosing();
      }, () => {});
      return;
    }
    this.element.close();
    this.key = null;
  }
  cancelClosing() {
    this.closing?.cancel();
    this.closing = null;
  }
  destroy() {
    this.cancelClosing();
    this.element.remove();
  }
}
