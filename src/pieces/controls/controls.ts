/** What the shared controls do. Each function finds the markup of its .astro file inside a piece and connects it. */
const find = <T extends Element>(root: ParentNode, selector: string): T => {
  const e = root.querySelector<T>(selector);
  if (!e) throw new Error(`no ${selector} in this piece`);
  return e;
};

/** Slider.astro: a slider with a minus and a plus button. */
export function slider(root: ParentNode, id: string, changed: () => void) {
  const input = find<HTMLInputElement>(root, `#${id}`);
  const buttons = [...input.parentElement!.querySelectorAll<HTMLButtonElement>('[data-step]')];
  let enabled = true;
  const sync = () => {
    const v = input.valueAsNumber, lo = Number(input.min), hi = Number(input.max);
    input.disabled = !enabled;
    for (const b of buttons) {
      const step = Number(b.dataset.step);
      b.disabled = !enabled || (step < 0 && v <= lo) || (step > 0 && v >= hi);
    }
  };
  for (const b of buttons) b.addEventListener('click', () => { input.valueAsNumber += Number(b.dataset.step); sync(); changed(); });
  input.addEventListener('input', () => { sync(); changed(); });
  sync();
  return { input, sync, enable: (on: boolean) => { enabled = on; sync(); } };
}

/** NumberField.astro: whole numbers typed by hand. `read` marks the fields that are wrong, and gives nothing if any is. */
export function numberFields<K extends string>(root: ParentNode, names: readonly K[], changed: () => void, on: 'input' | 'change' = 'input') {
  const fields = names.map((name) => [name, find<HTMLInputElement>(root, `[data-field=${name}]`)] as const);
  for (const [, f] of fields) f.addEventListener(on, changed);
  return {
    read(): Record<K, number> | null {
      const bad = fields.filter(([, f]) => {
        const wrong = f.value === '' || !f.checkValidity();
        f.setAttribute('aria-invalid', String(wrong));
        return wrong;
      });
      return bad.length ? null : (Object.fromEntries(fields.map(([k, f]) => [k, f.valueAsNumber])) as Record<K, number>);
    },
    write(values: Record<K, number>) { for (const [k, f] of fields) f.value = String(values[k]); },
  };
}

/** The place in a walk of `count` steps. It never leaves the ends. */
export function walk(count: number) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`a walk of ${count} steps`);
  let at = 0;
  return {
    get at() { return at; },
    get first() { return at === 0; },
    get last() { return at === count - 1; },
    get words() { return `Step ${at + 1} of ${count}`; },
    move(by: number) { at = Math.min(count - 1, Math.max(0, at + by)); },
  };
}

/** StepThrough.astro: Back and Next. `show` draws a step and returns its caption, so every step is also said in words. */
export function stepThrough(root: ParentNode, show: (at: number) => string) {
  const back = find<HTMLButtonElement>(root, '[data-back]'), next = find<HTMLButtonElement>(root, '[data-next]');
  const caption = find(root, '[data-caption]'), count = root.querySelector('[data-place]');
  let place = walk(1);
  const refresh = () => {
    const prefix = place.first && place.last ? '' : `<span class="sr">${place.words}. </span>`;
    caption.innerHTML = prefix + show(place.at);
    if (count) count.textContent = place.words;
    back.disabled = place.first;
    next.disabled = place.last;
  };
  back.addEventListener('click', () => { place.move(-1); refresh(); });
  next.addEventListener('click', () => { place.move(1); refresh(); });
  return {
    /** Draws the same step again, after the numbers have changed. */
    refresh,
    /** Goes to the first of `steps` steps. */
    start(steps: number) { place = walk(steps); refresh(); },
    /** Empties the walk while there is nothing to show. */
    clear() {
      caption.innerHTML = '';
      if (count) count.textContent = '';
      back.disabled = next.disabled = true;
    },
  };
}

/** Reveal.astro: opens and closes the answer, which stays hidden while people guess. */
export function reveal(root: ParentNode) {
  const button = find<HTMLButtonElement>(root, '[data-reveal]');
  const panel = find<HTMLElement>(root, `#${button.getAttribute('aria-controls')}`);
  const name = () => { button.textContent = (button.disabled ? button.dataset.locked : panel.hidden ? button.dataset.show : button.dataset.hide)!; };
  const promote = () => { button.classList.add('main'); };
  // Promote secondary unlocked reveal buttons after the first interaction with the piece.
  if (!button.classList.contains('main')) {
    const onInteract = (e: Event) => {
      const t = e.target;
      if (!(t instanceof Element) || t === button || t.closest('summary, [data-reveal]')) return;
      // A click on the card or its picture is not a move.
      if (!t.closest('input, button, select, [data-drag], [data-reach], [data-spout]')) return;
      promote();
      root.removeEventListener('input', onInteract);
      root.removeEventListener('change', onInteract);
      root.removeEventListener('click', onInteract);
      root.removeEventListener('pointerdown', onInteract);
    };
    root.addEventListener('input', onInteract);
    root.addEventListener('change', onInteract);
    root.addEventListener('click', onInteract);
    root.addEventListener('pointerdown', onInteract);
  }
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    name();
  });
  return {
    /** Locks or opens the button. While it is locked it says what to do first: `first`, or the words it was given. */
    enable(on: boolean, first?: string) {
      if (first) button.dataset.locked = first;
      button.disabled = !on;
      if (on) promote();
      name();
    },
    promote,
  };
}

/** Verdict.astro: says how the guess went, with explicit idle / wrong / right visual states. */
export function verdict(root: ParentNode) {
  const box = find<HTMLElement>(root, '[data-verdict]');
  return ({ right, words, state }: { right: boolean; words: string; state?: 'idle' | 'wrong' | 'right' }) => {
    box.dataset.right = String(right);
    box.dataset.state = state ?? (right ? 'right' : 'wrong');
    box.innerHTML = words;
  };
}

/** DragPoint.astro: a point to drag. `moved` gets its place in the drawing's own units. Keyboard users need a slider for the same value. */
export function dragPoint(root: ParentNode, name: string, moved: (x: number, y: number) => void) {
  const handle = find<SVGGElement>(root, `[data-drag=${name}]`), svg = handle.ownerSVGElement!;
  handle.addEventListener('pointerdown', (e) => {
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
    // A handle has its own arrows, or the piece draws one hint beside it. Another handle keeps its arrows.
    (handle.querySelector('[data-hint]') ?? root.querySelector('[data-hint]'))?.setAttribute('hidden', '');
  });
  handle.addEventListener('pointermove', (e) => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    moved(p.x, p.y);
  });
  return { place: (x: number, y: number) => handle.setAttribute('transform', `translate(${x},${y})`) };
}
