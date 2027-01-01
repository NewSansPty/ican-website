import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduced } from './env';

/** Dropdown with keyboard support: arrows, Home, End, letters, Enter, Escape. */
function initSelect(root: HTMLElement) {
  const button = $<HTMLButtonElement>('button', root)!;
  const list = $('[role=listbox]', root)!;
  const value = $('[data-value]', button)!;
  const input = $<HTMLInputElement>('input[type=hidden]', root)!;
  const options = $$('[role=option]', list);
  const placeholder = value.textContent!;
  let active = -1;
  let typed = '';
  let timer = 0;
  const isOpen = () => !list.hidden;
  const mark = (i: number) => {
    options[active]?.classList.remove('is-active');
    active = Math.max(0, Math.min(options.length - 1, i));
    const o = options[active];
    o.classList.add('is-active');
    button.setAttribute('aria-activedescendant', o.id);
    if (o.offsetTop < list.scrollTop + 40) list.scrollTop = o.offsetTop - 48;
    else if (o.offsetTop + o.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = o.offsetTop + o.offsetHeight - list.clientHeight + 8;
  };
  const open = () => {
    if (isOpen()) return;
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    mark(Math.max(0, options.findIndex((o) => o.getAttribute('aria-selected') === 'true')));
    gsap.fromTo(list, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduced ? 0 : 0.3, ease: 'power3.out' });
  };
  const close = () => {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
  };
  const choose = (o?: HTMLElement) => {
    options.forEach((x) => x.setAttribute('aria-selected', String(x === o)));
    input.value = o?.dataset.id ?? '';
    input.dataset.label = o ? o.dataset.name : '';
    value.textContent = o?.dataset.name ?? placeholder;
    button.classList.toggle('is-filled', !!o);
    close();
  };
  button.addEventListener('click', () => (isOpen() ? close() : open()));
  button.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Escape' && isOpen()) { e.preventDefault(); close(); }
    else if (k === 'Tab') close();
    else if ((k === 'Enter' || k === ' ') && isOpen()) { e.preventDefault(); choose(options[active]); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); isOpen() ? mark(active + (k === 'ArrowDown' ? 1 : -1)) : open(); }
    else if (k === 'Home' && isOpen()) { e.preventDefault(); mark(0); }
    else if (k === 'End' && isOpen()) { e.preventDefault(); mark(options.length - 1); }
    else if (k.length === 1 && k !== ' ') {
      open();
      clearTimeout(timer);
      typed += k.toLowerCase();
      timer = window.setTimeout(() => (typed = ''), 600);
      const i = options.findIndex((o) => o.dataset.name!.toLowerCase().startsWith(typed));
      if (i >= 0) mark(i);
    }
  });
  options.forEach((o, i) => {
    o.addEventListener('pointermove', () => { if (active !== i) mark(i); });
    o.addEventListener('click', () => { choose(o); button.focus(); });
  });
  document.addEventListener('pointerdown', (e) => { if (!root.contains(e.target as Node)) close(); });
  return { choose: (id: string) => choose(options.find((o) => o.dataset.id === id)) };
}

export function initContact() {
  const form = $<HTMLFormElement>('[data-contact]');
  if (!form) return;
  const selects = Object.fromEntries($$('[data-select]', form).map((s) => [s.dataset.select!, initSelect(s)]));
  const extras = $$('[data-when]', form);
  const reasons = $$<HTMLInputElement>('input[name=reason]', form);
  const reason = () => reasons.find((r) => r.checked)!.value;

  // One extra field at most: Product, Project or Service. General question has none.
  const update = (animate = true) => {
    for (const el of extras) {
      const show = el.dataset.when === reason();
      if (show === !el.inert) continue;
      el.inert = !show;
      gsap.killTweensOf(el);
      gsap.set(el, { overflow: 'hidden', visibility: 'visible' });
      gsap.to(el, {
        height: show ? 'auto' : 0, opacity: show ? 1 : 0, duration: animate && !reduced ? 0.45 : 0, ease: 'power3.inOut',
        onComplete: () => { gsap.set(el, { overflow: show ? 'visible' : 'hidden', visibility: show ? 'visible' : 'hidden' }); ScrollTrigger.refresh(); },
      });
    }
  };
  reasons.forEach((r) => r.addEventListener('change', () => update()));

  // Links such as /contact?product=alex-dcp arrive with the form filled in.
  const q = new URLSearchParams(location.search);
  const question = $<HTMLTextAreaElement>('#question', form)!;
  const pick = (v: string) => { const r = reasons.find((x) => x.value === v); if (r) r.checked = true; };
  if (q.has('product')) {
    pick('Product');
    selects.product.choose(q.get('product')!);
  } else if (q.has('reason')) pick(q.get('reason')!);
  // A spec sheet request for a product with two versions (Alex DCP, SLiM) names the product and leaves the choice open.
  const families = JSON.parse(form.dataset.families!) as Record<string, string>;
  const product = $<HTMLInputElement>('input[name=product]', form)!.dataset.label || families[q.get('product') ?? ''];
  const ask: Record<string, string> = {
    'spec-sheet': `Please send me the spec sheet for the ${product || 'product'}.`,
    'iso-13485': 'Please send me your ISO 13485:2016 certificate.',
    'b-bbee': 'Please send me your B-BBEE certificate.',
  };
  if (q.has('ask') && ask[q.get('ask')!]) question.value = ask[q.get('ask')!];
  update(false);

  const grow = () => { question.style.height = 'auto'; question.style.height = `${Math.max(100, question.scrollHeight)}px`; };
  question.addEventListener('input', grow);
  grow();

  // Errors appear on sending, then clear as soon as the field is right.
  const fields = $$<HTMLInputElement | HTMLTextAreaElement>('[required]', form);
  const check = (f: HTMLInputElement | HTMLTextAreaElement) => {
    const ok = f.checkValidity() && (f.type === 'checkbox' || !!f.value.trim());
    const row = f.closest<HTMLElement>('[data-field]')!;
    row.classList.toggle('has-error', !ok);
    f.setAttribute('aria-invalid', String(!ok));
    const msg = $('[data-error]', row)!;
    msg.hidden = ok;
    if (!ok && f.type === 'email') $('span', msg)!.textContent = f.value.trim() ? 'Enter a full email address, like name@example.co.za.' : 'This field is required.';
    return ok;
  };
  fields.forEach((f) => {
    const recheck = () => { if (f.closest('.has-error')) check(f); };
    f.addEventListener('input', recheck);
    f.addEventListener('change', recheck);
  });

  const status = $('[data-status]', form)!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { bad[0].focus(); status.hidden = true; return; }
    const get = (n: string) => String(new FormData(form).get(n) ?? '').trim();
    const why = reason();
    const about = why === 'Product' ? ($<HTMLInputElement>('input[name=product]', form)!.dataset.label ?? '') : why === 'Service' ? get('service') : why === 'Project' ? get('project') : '';
    const lines = [
      get('question'), '',
      `Reason: ${why}${about ? `, ${about}` : ''}`,
      `Name: ${get('name')}`,
      get('company') && `Hospital or company: ${get('company')}`,
      `Email: ${get('email')}`,
      get('phone') && `Phone: ${get('phone')}`,
      'I agree that Ican may use these details to reply to my enquiry (POPIA).',
    ];
    const subject = `${why}${about ? `: ${about}` : ''}`;
    // There is no form service yet, so the message opens in the visitor's own email app.
    status.hidden = false;
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.filter((l, i) => l || i === 1).join('\n'))}`;
  });
}
