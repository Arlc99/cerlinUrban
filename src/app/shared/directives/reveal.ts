import { Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/** Aparición suave al entrar en pantalla. `appReveal` recibe un retraso en ms. */
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal', '[style.--reveal-delay.ms]': 'delay()' },
})
export class Reveal {
  readonly delay = input(0, { alias: 'appReveal', transform: (v: number | string) => Number(v) || 0 });
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (typeof IntersectionObserver === 'undefined') {
        node.classList.add('is-visible');
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            node.classList.add('is-visible');
            io.disconnect();
          }
        },
        { threshold: 0.12 },
      );
      io.observe(node);
    });
  }
}
