/* Chandelier Light Card – a lamp with several bulbs, each one tappable, that notices when the wall switch is off.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const CLC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in chandelier-light-card-lang.js (made from translations/*.json) and are loaded when needed.
const CLC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const CLC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const CLC_CARDS = new Set(), CLC_WAIT = {};
const CLC_LOAD = (l) => {
  if (CLC_WAIT[l]) return;
  CLC_WAIT[l] = import(new URL('./chandelier-light-card-lang.js?v=' + CLC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    CLC_FORM[l] = x.CLC_FORM; CLC_I18N[l] = x.CLC_I18N;
    CLC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { CLC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('chandelier-light-card: language file not loaded, texts stay in English', e));
};
const CLC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = CLC_ALIAS[w] || (CLC_CODES.includes(w) ? w : w.split('-')[0]);
  if (CLC_I18N[l]) return l;
  if (CLC_CODES.includes(l)) CLC_LOAD(l);
  return 'en';
};
const CLC_I18N = {
  en: {
    wall: "Off at the wall switch",
    some: "{0} off at the wall switch",
    count: "{0} of {1}",
    all: "All bulbs",
    hint: "Tap a bulb to control it on its own",
    bri: "Brightness",
    temp: "Colour temperature",
    gone: "not available",
  },
  de: {
    wall: "Am Lichtschalter aus",
    some: "{0} am Lichtschalter aus",
    count: "{0} von {1}",
    all: "Alle Lampen",
    hint: "Eine Lampe antippen, um sie einzeln zu steuern",
    bri: "Helligkeit",
    temp: "Farbtemperatur",
    gone: "nicht erreichbar",
  },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const CLC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[CLC_LANG(el && el.hass)]; };
const CLC_FORM = {
  en: {
    entity: "Light group",
    bulbs: "Bulbs, in the order around the lamp",
    name: "Name",
    picture: "Show the lamp as a picture",
    temp: "Slider for the colour temperature",
  },
  de: {
    entity: "Lichtgruppe",
    bulbs: "Lampen, in der Reihenfolge rund um den Leuchter",
    name: "Name",
    picture: "Leuchter als Bild zeigen",
    temp: "Regler für die Farbtemperatur",
  },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let CLC_F = { n: 'en', t: {} }, CLC_L = null;
const CLC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === CLC_L) return; CLC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  CLC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const CLC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; CLC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const CLC_FILL = (s, ...a) => a.reduce((t, v, i) => t.split(`{${i}}`).join(v), s);
const CLC_ESC = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const CLC_REG = (h, id) => (h && h.entities && h.entities[id]) || {};
// All entities of the same device, without hidden ones.
// State and name in the user's language, as Home Assistant itself shows them.
const CLC_NAME = (h, id, short) => { const s = h.states[id], r = CLC_REG(h, id), d = h.devices && h.devices[r.device_id]; let n = String((s && s.attributes.friendly_name) || id || ''); const p = d && (d.name_by_user || d.name); if (short && p && n.startsWith(p + ' ')) n = n.slice(p.length + 1); return n; };
const CLC_NF = (v, d = 0) => (v == null ? '–' : Number(v).toLocaleString(CLC_F.n, { maximumFractionDigits: d }));
// Right-to-left languages: number and unit stay together in their order.
const CLC_FORMOF = (schema) => { const T = CLC_UI(CLC_FORM); return { schema: schema(T), computeLabel: (s) => T[s.name] || s.title || '' }; };
const CLC_CSS = `ha-card{display:block;padding:16px;container-type:inline-size;box-sizing:border-box;--mut:var(--secondary-text-color,#666);--fg:var(--primary-text-color,#212121);--line:var(--divider-color,#ddd);--soft:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.ti{font-size:19px;overflow-wrap:anywhere}.mu{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
button{font:inherit;font-size:13px;border:0;border-radius:99px;padding:7px 14px;min-height:34px;cursor:pointer;background:var(--soft);color:var(--fg)}button:disabled{cursor:default;opacity:.6}
svg text{font-family:inherit}`;
const clcBulbs = (h, id) => { const s = h && h.states && h.states[id], m = s && s.attributes.entity_id; return Array.isArray(m) ? m.filter((e) => String(e).startsWith('light.')) : []; };
class ChandelierLightCard extends HTMLElement {
  static getStubConfig(h) { const l = Object.keys((h && h.states) || {}).filter((i) => i.startsWith('light.')); return { entity: l.find((i) => clcBulbs(h, i).length > 2) || l[0] || '' }; }
  static getConfigForm() {
    return CLC_FORMOF(() => [
      { name: 'entity', required: true, selector: { entity: { filter: { domain: 'light' } } } }, { name: 'name', selector: { text: {} } }, { name: 'bulbs', selector: { entity: { multiple: true, reorder: true, filter: { domain: 'light' } } } },
      { type: 'grid', name: '', schema: [{ name: 'picture', default: true, selector: { boolean: {} } }, { name: 'temp', default: true, selector: { boolean: {} } }] },
    ]);
  }
  setConfig(c) {
    if (!c || !String(c.entity || '').startsWith('light.')) throw new Error('entity (light or light group) is required');
    this._c = c; this._sig = null; this._sel = null; this._uid = 'c' + Math.random().toString(36).slice(2);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    CLC_A11Y(this, { keys: 'g.b' });
  }
  getCardSize() { return this._c.picture === false ? 2 : 5; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  _bulbs() { const l = Array.isArray(this._c.bulbs) && this._c.bulbs.length ? this._c.bulbs.map(String) : clcBulbs(this._hass, this._c.entity); return [...new Set(l.length ? l : [this._c.entity])].slice(0, 24); }

  set hass(h) {
    if (!h) return; CLC_SYNC(h); this._hass = h;
    const sig = CLC_LANG(h) + this._sel + [this._c.entity, ...this._bulbs()].map((e) => { const s = h.states[e]; return s ? [s.state, s.attributes.brightness, s.attributes.color_temp_kelvin, s.attributes.rgb_color].join() : '-'; }).join('|');
    if (sig !== this._sig && !this._drag) { this._sig = sig; this._render(); }
  }
  // Groups often stay "on" when their bulbs lose power at the wall switch, so every bulb is counted by itself.
  _sum(ids) {
    const h = this._hass, all = ids.map((e) => h.states[e]), on = all.filter((s) => s && s.state === 'on'), dead = all.filter((s) => !s || s.state === 'unavailable').length, avg = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
    return { n: ids.length, on: on.length, dead, bri: Math.max(1, Math.round((avg(on.map((s) => Number(s.attributes.brightness) || 255)) || 0) / 2.55)), k: avg(on.map((s) => Number(s.attributes.color_temp_kelvin)).filter((v) => v > 0)), rgb: this._rgb(on[0]) };
  }
  _rgb(s) { const c = s && s.attributes.rgb_color; return Array.isArray(c) && c.length === 3 && c.every((v) => Number.isFinite(Number(v))) ? c.map((v) => Math.round(Math.min(255, Math.max(0, v)))) : [255, 214, 130]; }
  _render() {
    const h = this._hass, c = this._c, T = CLC_I18N[CLC_LANG(h)], esc = CLC_ESC, ids = this._bulbs(), sel = ids.includes(this._sel) ? this._sel : null, A = this._sum(ids), I = sel ? this._sum([sel]) : A, g = h.states[c.entity];
    const word = (e, on) => { const s = h.states[e]; if (!s) return on ? 'on' : 'off'; try { return h.formatEntityState(s, on ? 'on' : 'off'); } catch (x) { return on ? 'on' : 'off'; } };
    const st = I.on ? [word(c.entity, true), `${CLC_NF(I.bri)} %`, !sel && I.on < I.n ? CLC_FILL(T.count, CLC_NF(I.on), CLC_NF(I.n)) : ''].filter(Boolean).join(' · ') : !g && !sel ? T.gone : I.dead === I.n ? T.wall : [word(c.entity, false), I.dead ? CLC_FILL(T.some, CLC_NF(I.dead)) : ''].filter(Boolean).join(' · ');
    const at = (g && g.attributes) || {}, lo = Number(at.min_color_temp_kelvin) || 2000, hi = Math.max(lo + 100, Number(at.max_color_temp_kelvin) || 6500), dead = I.dead === I.n, title = c.name || CLC_NAME(h, c.entity), pic = c.picture !== false && ids.length > 1;
    let svg = '';
    if (pic) {
      const n = ids.length, X = 110, Y = 84, R = n > 12 ? 84 : 66, r = n > 12 ? 6 : 8; let arms = '', glow = '', bulbs = '';
      ids.forEach((e, k) => {
        const s = h.states[e], a = (k / n) * 2 * Math.PI - Math.PI / 2, x = +(X + Math.cos(a) * R).toFixed(1), y = +(Y + Math.sin(a) * R * 0.62).toFixed(1), on = !!s && s.state === 'on', off = !s || s.state === 'unavailable', col = this._rgb(s).join(','), b = on ? Math.min(1, (Number(s.attributes.brightness) || 255) / 255) : 0;
        arms += `<path d="M${X},${Y}Q${((X + x) / 2).toFixed(1)},${(Math.min(Y, y) - 14).toFixed(1)} ${x},${y - 9}" class="arm"/>`;
        if (on) glow += `<radialGradient id="${this._uid}${k}"><stop offset="0" stop-color="rgb(${col})" stop-opacity=".9"/><stop offset="1" stop-color="rgb(${col})" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${(16 + 12 * b).toFixed(1)}" fill="url(#${this._uid}${k})" opacity="${(0.45 + 0.5 * b).toFixed(2)}"/>`;
        bulbs += `<g class="b${sel === e ? ' on' : ''}" data-b="${k}" aria-pressed="${sel === e}" aria-label="${esc(`${CLC_NAME(h, e)}: ${on ? `${word(e, true)} ${CLC_NF(b * 100)} %` : off ? T.wall : word(e, false)}`)}"><circle cx="${x}" cy="${y}" r="15" fill="transparent"/><path d="M${x - 5},${y - r - 2}h10l-2,5h-6z" fill="#a58a4a"/><ellipse cx="${x}" cy="${y + 1}" rx="${r - 0.5}" ry="${r + 1}" fill="${on ? `rgb(${col})` : off ? '#6d747b' : '#e9edf0'}" stroke="${sel === e ? 'var(--primary-color,#03a9f4)' : on ? '#b08d3c' : '#6f6a5a'}" stroke-width="${sel === e ? 3 : 1}"${off ? ' stroke-dasharray="2 1.6"' : ''}/>${on ? `<ellipse cx="${x - 2.5}" cy="${y - 2}" rx="2" ry="3" fill="#fff" fill-opacity=".8"/>` : ''}</g>`;
      });
      svg = `<svg viewBox="0 0 220 152" class="lu"><radialGradient id="${this._uid}h" cx=".35" cy=".3"><stop offset="0" stop-color="#ecd9a4"/><stop offset="1" stop-color="#b3975a"/></radialGradient><path d="M${X},0V${Y - 10}" class="arm"/>${glow}${arms}<g class="b" data-b="" aria-pressed="${!sel}" aria-label="${esc(T.all)}"><ellipse cx="${X}" cy="${Y}" rx="17" ry="11" fill="url(#${this._uid}h)" stroke="${sel ? '#6b5a30' : 'var(--primary-color,#03a9f4)'}" stroke-width="2"/><text x="${X}" y="${Y + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#2b2620">${A.on}/${A.n}</text></g>${bulbs}</svg><div class="mu ce">${sel ? '' : T.hint}</div>`;
    }
    const rgb = I.rgb.join(','), sl = (k, v, a, b, step, label, cls, dis) => `<label class="sl ${cls}" title="${label}"><input type="range" aria-label="${label}" style="--v:${(100 * (v - a) / (b - a)).toFixed(1)}%" data-k="${k}" min="${a}" max="${b}" step="${step}" value="${v}"${dis ? ' disabled' : ''}></label>`;
    this.shadowRoot.innerHTML = `<style>${CLC_CSS}
.top{display:flex;align-items:center;gap:12px}.tx{flex:1;min-width:0}.nm{font-size:16px;font-weight:500;overflow-wrap:anywhere}.pw{width:44px;height:44px;flex:none;padding:0;border-radius:50%;background:${I.on ? `rgba(${rgb},.3)` : 'var(--soft)'}}.pw span{font-size:21px;line-height:1}
.lu{display:block;width:100%;max-width:360px;margin:6px auto 0;height:auto}.arm{fill:none;stroke:#a58a4a;stroke-width:2.2;stroke-linecap:round}.b{cursor:pointer}.ce{text-align:center;min-height:17px}
.sl{display:block;margin-top:10px}.sl input{direction:ltr;-webkit-appearance:none;appearance:none;display:block;width:100%;height:36px;margin:0;border-radius:11px;cursor:pointer;background:linear-gradient(90deg,color-mix(in srgb,rgb(${rgb}) ${I.on ? 60 : 20}%,var(--card-background-color,#fff)) var(--v),var(--soft) var(--v));border:0}.sl.t input{background:linear-gradient(90deg,#ffb35c,#fff3e0,#cfe3ff)}.sl input:disabled{opacity:.45;cursor:default}
.sl input::-webkit-slider-thumb{-webkit-appearance:none;width:8px;height:28px;border-radius:4px;background:#fff;border:1px solid #666}.sl input::-moz-range-thumb{width:6px;height:26px;border-radius:4px;background:#fff;border:1px solid #666}
</style><ha-card><div class="top"><button class="pw" aria-pressed="${I.on > 0}" aria-label="${esc(sel ? CLC_NAME(h, sel) : title)}"${dead ? ' disabled' : ''}><span aria-hidden="true">💡</span></button><div class="tx"><div class="nm">${esc(sel ? CLC_NAME(h, sel) : title)}</div><div class="mu">${esc(st)}</div></div>${sel ? `<button class="al">${T.all}</button>` : ''}</div>${svg}
${sl('b', I.on ? I.bri : 1, 1, 100, 1, T.bri, '', dead)}${c.temp !== false && I.on && I.k ? sl('t', Math.round(I.k), lo, hi, 50, T.temp, 't') : ''}</ha-card>`;
    const root = this.shadowRoot, target = sel || (Array.isArray(c.bulbs) && c.bulbs.length ? ids : c.entity), pick = (e) => { this._sel = e; this._sig = null; this.hass = this._hass; };
    root.querySelector('.pw').addEventListener('click', () => h.callService('light', I.on ? 'turn_off' : 'turn_on', { entity_id: target }));
    if (sel) root.querySelector('.al').addEventListener('click', () => pick(null));
    root.querySelectorAll('g.b').forEach((b) => b.addEventListener('click', () => { const e = b.dataset.b === '' ? null : ids[b.dataset.b]; pick(e === this._sel ? null : e); }));
    root.querySelectorAll('input').forEach((i) => {
      i.addEventListener('pointerdown', () => { this._drag = true; }); ['pointerup', 'pointercancel'].forEach((n) => i.addEventListener(n, () => { this._drag = false; }));
      i.addEventListener('input', () => i.style.setProperty('--v', `${(100 * (i.value - i.min) / (i.max - i.min)).toFixed(1)}%`));
      i.addEventListener('change', () => { this._drag = false; h.callService('light', 'turn_on', { entity_id: target, ...(i.dataset.k === 'b' ? { brightness_pct: Number(i.value) } : { color_temp_kelvin: Number(i.value) }) }); });
    });
  }
}
if (!customElements.get('chandelier-light-card')) customElements.define('chandelier-light-card', ChandelierLightCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'chandelier-light-card')) window.customCards.push({ type: 'chandelier-light-card', name: 'Chandelier Light Card', description: 'A lamp with several bulbs, each one tappable, that notices when the wall switch is off', preview: true, documentationURL: 'https://github.com/matthiasnattke/chandelier-light-card', getEntitySuggestion: (h, id) => (id.startsWith('light.') && clcBulbs(h, id).length > 2 ? { config: { type: 'custom:chandelier-light-card', entity: id } } : null) });
console.info(`%c CHANDELIER-LIGHT-CARD %c ${CLC_VERSION} `, 'color:#fff;background:#8a6d1f;font-weight:700', 'color:#8a6d1f;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) CLC_LANG(el.hass); }
