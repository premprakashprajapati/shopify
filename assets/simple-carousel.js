/**
 * <simple-carousel>: a scroll-snap carousel with optional prev/next buttons and dots.
 *
 * Markup contract (all inside the element):
 *   [data-track]  the horizontally scrolling list; each direct child is one card
 *   [data-prev]   optional previous button
 *   [data-next]   optional next button
 *   [data-dots]   optional container that receives one <button class="simple-carousel__dot"> per position
 *
 * Buttons and dots are hidden when every card already fits.
 */
if (!customElements.get('simple-carousel')) {
  class SimpleCarousel extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-track]');
      if (!this.track) return;

      this.prev = this.querySelector('[data-prev]');
      this.next = this.querySelector('[data-next]');
      this.dots = this.querySelector('[data-dots]');

      this.prev?.addEventListener('click', () => this.go(this.index - 1));
      this.next?.addEventListener('click', () => this.go(this.index + 1));
      this.track.addEventListener('scroll', () => this.update(), { passive: true });

      this.resizeObserver = new ResizeObserver(() => this.layout());
      this.resizeObserver.observe(this.track);
      this.layout();
    }

    disconnectedCallback() {
      this.resizeObserver?.disconnect();
    }

    get step() {
      const card = this.track.children[0];
      if (!card) return 1;
      const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
      return card.getBoundingClientRect().width + gap || 1;
    }

    get index() {
      return Math.round(this.track.scrollLeft / this.step);
    }

    layout() {
      const cards = this.track.children.length;
      const visible = Math.max(1, Math.round((this.track.clientWidth + 1) / this.step));
      this.pages = Math.max(1, cards - visible + 1);
      const scrollable = this.pages > 1;

      for (const el of [this.prev, this.next, this.dots]) {
        if (el) el.hidden = !scrollable;
      }

      if (this.dots) {
        this.dots.replaceChildren(
          ...Array.from({ length: scrollable ? this.pages : 0 }, (_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'simple-carousel__dot';
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            dot.addEventListener('click', () => this.go(i));
            return dot;
          })
        );
      }

      this.update();
    }

    go(i) {
      const target = Math.min(Math.max(i, 0), this.pages - 1);
      this.track.scrollTo({ left: target * this.step, behavior: 'smooth' });
    }

    update() {
      const current = Math.min(this.index, this.pages - 1);
      if (this.dots) {
        Array.from(this.dots.children).forEach((dot, i) => {
          dot.setAttribute('aria-current', i === current ? 'true' : 'false');
        });
      }
      if (this.prev) this.prev.disabled = current <= 0;
      if (this.next) this.next.disabled = current >= this.pages - 1;
    }
  }

  customElements.define('simple-carousel', SimpleCarousel);
}
