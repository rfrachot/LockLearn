const xt = globalThis, Ci = xt.ShadowRoot && (xt.ShadyCSS === void 0 || xt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ui = /* @__PURE__ */ Symbol(), ds = /* @__PURE__ */ new WeakMap();
let $a = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== Ui) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Ci && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = ds.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && ds.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Ei = (s) => new $a(typeof s == "string" ? s : s + "", void 0, Ui), $ = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, a, r) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + s[r + 1], s[0]);
  return new $a(t, s, Ui);
}, qr = (s, e) => {
  if (Ci) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), a = xt.litNonce;
    a !== void 0 && i.setAttribute("nonce", a), i.textContent = t.cssText, s.appendChild(i);
  }
}, us = Ci ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return Ei(t);
})(s) : s;
const { is: Cr, defineProperty: Ur, getOwnPropertyDescriptor: Er, getOwnPropertyNames: zr, getOwnPropertySymbols: Rr, getPrototypeOf: Mr } = Object, Ot = globalThis, hs = Ot.trustedTypes, Pr = hs ? hs.emptyScript : "", Dr = Ot.reactiveElementPolyfillSupport, st = (s, e) => s, Ut = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? Pr : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, e) {
  let t = s;
  switch (e) {
    case Boolean:
      t = s !== null;
      break;
    case Number:
      t = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(s);
      } catch {
        t = null;
      }
  }
  return t;
} }, zi = (s, e) => !Cr(s, e), ps = { attribute: !0, type: String, converter: Ut, reflect: !1, useDefault: !1, hasChanged: zi };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), Ot.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let He = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ps) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), a = this.getPropertyDescriptor(e, i, t);
      a !== void 0 && Ur(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: a, set: r } = Er(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: a, set(o) {
      const c = a?.call(this);
      r?.call(this, o), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ps;
  }
  static _$Ei() {
    if (this.hasOwnProperty(st("elementProperties"))) return;
    const e = Mr(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(st("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(st("properties"))) {
      const t = this.properties, i = [...zr(t), ...Rr(t)];
      for (const a of i) this.createProperty(a, t[a]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, a] of t) this.elementProperties.set(i, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const a = this._$Eu(t, i);
      a !== void 0 && this._$Eh.set(a, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const a of i) t.unshift(us(a));
    } else e !== void 0 && t.push(us(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
  }
  addController(e) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
  }
  removeController(e) {
    this._$EO?.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return qr(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    const i = this.constructor.elementProperties.get(e), a = this.constructor._$Eu(e, i);
    if (a !== void 0 && i.reflect === !0) {
      const r = (i.converter?.toAttribute !== void 0 ? i.converter : Ut).toAttribute(t, i.type);
      this._$Em = e, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, a = i._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const r = i.getPropertyOptions(a), o = typeof r.converter == "function" ? { fromAttribute: r.converter } : r.converter?.fromAttribute !== void 0 ? r.converter : Ut;
      this._$Em = a;
      const c = o.fromAttribute(t, r.type);
      this[a] = c ?? this._$Ej?.get(a) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, a = !1, r) {
    if (e !== void 0) {
      const o = this.constructor;
      if (a === !1 && (r = this[e]), i ??= o.getPropertyOptions(e), !((i.hasChanged ?? zi)(r, t) || i.useDefault && i.reflect && r === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: a, wrapped: r }, o) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), r !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), a === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [a, r] of i) {
        const { wrapped: o } = r, c = this[a];
        o !== !0 || this._$AL.has(a) || c === void 0 || this.C(a, void 0, r, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((t) => t.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq &&= this._$Eq.forEach((t) => this._$ET(t, this[t])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
He.elementStyles = [], He.shadowRootOptions = { mode: "open" }, He[st("elementProperties")] = /* @__PURE__ */ new Map(), He[st("finalized")] = /* @__PURE__ */ new Map(), Dr?.({ ReactiveElement: He }), (Ot.reactiveElementVersions ??= []).push("2.1.2");
const Ri = globalThis, ms = (s) => s, Et = Ri.trustedTypes, gs = Et ? Et.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, wa = "$lit$", ye = `lit$${Math.random().toFixed(9).slice(2)}$`, ka = "?" + ye, Nr = `<${ka}>`, Ue = document, rt = () => Ue.createComment(""), nt = (s) => s === null || typeof s != "object" && typeof s != "function", Mi = Array.isArray, Ir = (s) => Mi(s) || typeof s?.[Symbol.iterator] == "function", Jt = `[ 	
\f\r]`, Ye = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, fs = /-->/g, vs = />/g, _e = RegExp(`>|${Jt}(?:([^\\s"'>=/]+)(${Jt}*=${Jt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), bs = /'/g, ys = /"/g, _a = /^(?:script|style|textarea|title)$/i, xa = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), n = xa(1), M = xa(2), Ee = /* @__PURE__ */ Symbol.for("lit-noChange"), l = /* @__PURE__ */ Symbol.for("lit-nothing"), $s = /* @__PURE__ */ new WeakMap(), qe = Ue.createTreeWalker(Ue, 129);
function Sa(s, e) {
  if (!Mi(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return gs !== void 0 ? gs.createHTML(e) : e;
}
const Lr = (s, e) => {
  const t = s.length - 1, i = [];
  let a, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = Ye;
  for (let c = 0; c < t; c++) {
    const d = s[c];
    let h, g, p = -1, f = 0;
    for (; f < d.length && (o.lastIndex = f, g = o.exec(d), g !== null); ) f = o.lastIndex, o === Ye ? g[1] === "!--" ? o = fs : g[1] !== void 0 ? o = vs : g[2] !== void 0 ? (_a.test(g[2]) && (a = RegExp("</" + g[2], "g")), o = _e) : g[3] !== void 0 && (o = _e) : o === _e ? g[0] === ">" ? (o = a ?? Ye, p = -1) : g[1] === void 0 ? p = -2 : (p = o.lastIndex - g[2].length, h = g[1], o = g[3] === void 0 ? _e : g[3] === '"' ? ys : bs) : o === ys || o === bs ? o = _e : o === fs || o === vs ? o = Ye : (o = _e, a = void 0);
    const v = o === _e && s[c + 1].startsWith("/>") ? " " : "";
    r += o === Ye ? d + Nr : p >= 0 ? (i.push(h), d.slice(0, p) + wa + d.slice(p) + ye + v) : d + ye + (p === -2 ? c : v);
  }
  return [Sa(s, r + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class ot {
  constructor({ strings: e, _$litType$: t }, i) {
    let a;
    this.parts = [];
    let r = 0, o = 0;
    const c = e.length - 1, d = this.parts, [h, g] = Lr(e, t);
    if (this.el = ot.createElement(h, i), qe.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (a = qe.nextNode()) !== null && d.length < c; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const p of a.getAttributeNames()) if (p.endsWith(wa)) {
          const f = g[o++], v = a.getAttribute(p).split(ye), _ = /([.?@])?(.*)/.exec(f);
          d.push({ type: 1, index: r, name: _[2], strings: v, ctor: _[1] === "." ? Fr : _[1] === "?" ? jr : _[1] === "@" ? Br : Ft }), a.removeAttribute(p);
        } else p.startsWith(ye) && (d.push({ type: 6, index: r }), a.removeAttribute(p));
        if (_a.test(a.tagName)) {
          const p = a.textContent.split(ye), f = p.length - 1;
          if (f > 0) {
            a.textContent = Et ? Et.emptyScript : "";
            for (let v = 0; v < f; v++) a.append(p[v], rt()), qe.nextNode(), d.push({ type: 2, index: ++r });
            a.append(p[f], rt());
          }
        }
      } else if (a.nodeType === 8) if (a.data === ka) d.push({ type: 2, index: r });
      else {
        let p = -1;
        for (; (p = a.data.indexOf(ye, p + 1)) !== -1; ) d.push({ type: 7, index: r }), p += ye.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const i = Ue.createElement("template");
    return i.innerHTML = e, i;
  }
}
function We(s, e, t = s, i) {
  if (e === Ee) return e;
  let a = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const r = nt(e) ? void 0 : e._$litDirective$;
  return a?.constructor !== r && (a?._$AO?.(!1), r === void 0 ? a = void 0 : (a = new r(s), a._$AT(s, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = a : t._$Cl = a), a !== void 0 && (e = We(s, a._$AS(s, e.values), a, i)), e;
}
class Or {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, a = (e?.creationScope ?? Ue).importNode(t, !0);
    qe.currentNode = a;
    let r = qe.nextNode(), o = 0, c = 0, d = i[0];
    for (; d !== void 0; ) {
      if (o === d.index) {
        let h;
        d.type === 2 ? h = new Ve(r, r.nextSibling, this, e) : d.type === 1 ? h = new d.ctor(r, d.name, d.strings, this, e) : d.type === 6 && (h = new Hr(r, this, e)), this._$AV.push(h), d = i[++c];
      }
      o !== d?.index && (r = qe.nextNode(), o++);
    }
    return qe.currentNode = Ue, a;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class Ve {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, i, a) {
    this.type = 2, this._$AH = l, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = a, this._$Cv = a?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = We(this, e, t), nt(e) ? e === l || e == null || e === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : e !== this._$AH && e !== Ee && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ir(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== l && nt(this._$AH) ? this._$AA.nextSibling.data = e : this.T(Ue.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, a = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = ot.createElement(Sa(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === a) this._$AH.p(t);
    else {
      const r = new Or(a, this), o = r.u(this.options);
      r.p(t), this.T(o), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = $s.get(e.strings);
    return t === void 0 && $s.set(e.strings, t = new ot(e)), t;
  }
  k(e) {
    Mi(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, a = 0;
    for (const r of e) a === t.length ? t.push(i = new Ve(this.O(rt()), this.O(rt()), this, this.options)) : i = t[a], i._$AI(r), a++;
    a < t.length && (this._$AR(i && i._$AB.nextSibling, a), t.length = a);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = ms(e).nextSibling;
      ms(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class Ft {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, a, r) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = e, this.name = t, this._$AM = a, this.options = r, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = l;
  }
  _$AI(e, t = this, i, a) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) e = We(this, e, t, 0), o = !nt(e) || e !== this._$AH && e !== Ee, o && (this._$AH = e);
    else {
      const c = e;
      let d, h;
      for (e = r[0], d = 0; d < r.length - 1; d++) h = We(this, c[i + d], t, d), h === Ee && (h = this._$AH[d]), o ||= !nt(h) || h !== this._$AH[d], h === l ? e = l : e !== l && (e += (h ?? "") + r[d + 1]), this._$AH[d] = h;
    }
    o && !a && this.j(e);
  }
  j(e) {
    e === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Fr extends Ft {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === l ? void 0 : e;
  }
}
class jr extends Ft {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== l);
  }
}
class Br extends Ft {
  constructor(e, t, i, a, r) {
    super(e, t, i, a, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = We(this, e, t, 0) ?? l) === Ee) return;
    const i = this._$AH, a = e === l && i !== l || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, r = e !== l && (i === l || a);
    a && this.element.removeEventListener(this.name, this, i), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Hr {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    We(this, e);
  }
}
const Wr = { I: Ve }, Kr = Ri.litHtmlPolyfillSupport;
Kr?.(ot, Ve), (Ri.litHtmlVersions ??= []).push("3.3.3");
const Vr = (s, e, t) => {
  const i = t?.renderBefore ?? e;
  let a = i._$litPart$;
  if (a === void 0) {
    const r = t?.renderBefore ?? null;
    i._$litPart$ = a = new Ve(e.insertBefore(rt(), r), r, void 0, t ?? {});
  }
  return a._$AI(s), a;
};
const Pi = globalThis;
let k = class extends He {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Vr(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return Ee;
  }
};
k._$litElement$ = !0, k.finalized = !0, Pi.litElementHydrateSupport?.({ LitElement: k });
const Gr = Pi.litElementPolyfillSupport;
Gr?.({ LitElement: k });
(Pi.litElementVersions ??= []).push("4.2.2");
const fe = (s) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(s, e);
  }) : customElements.define(s, e);
};
const Qr = { attribute: !0, type: String, converter: Ut, reflect: !1, hasChanged: zi }, Yr = (s = Qr, e, t) => {
  const { kind: i, metadata: a } = t;
  let r = globalThis.litPropertyMetadata.get(a);
  if (r === void 0 && globalThis.litPropertyMetadata.set(a, r = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), r.set(t.name, s), i === "accessor") {
    const { name: o } = t;
    return { set(c) {
      const d = e.get.call(this);
      e.set.call(this, c), this.requestUpdate(o, d, s, !0, c);
    }, init(c) {
      return c !== void 0 && this.C(o, void 0, s, c), c;
    } };
  }
  if (i === "setter") {
    const { name: o } = t;
    return function(c) {
      const d = this[o];
      e.call(this, c), this.requestUpdate(o, d, s, !0, c);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function m(s) {
  return (e, t) => typeof t == "object" ? Yr(s, e, t) : ((i, a, r) => {
    const o = a.hasOwnProperty(r);
    return a.constructor.createProperty(r, i), o ? Object.getOwnPropertyDescriptor(a, r) : void 0;
  })(s, e, t);
}
function u(s) {
  return m({ ...s, state: !0, attribute: !1 });
}
const Jr = (s, e, t) => (t.configurable = !0, t.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(s, e, t), t);
function Ge(s, e) {
  return (t, i, a) => {
    const r = (o) => o.renderRoot?.querySelector(s) ?? null;
    return Jr(t, i, { get() {
      return r(this);
    } });
  };
}
var Zr = Object.defineProperty, jt = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Zr(e, t, a), a;
};
const ws = "/api/locklearn/asset/", Xr = 300;
let gi;
function en(s) {
  gi = s;
}
async function tn(s) {
  if (gi === void 0) return;
  const e = await gi.callWS({
    type: "auth/sign_path",
    path: `${ws}${encodeURIComponent(s)}`,
    expires: Xr
  });
  return e.path.startsWith(ws) ? e.path : void 0;
}
const Vi = class Vi extends k {
  constructor() {
    super(...arguments), this.assetId = "", this.alt = "", this.failed = !1;
  }
  willUpdate(e) {
    e.has("assetId") && this.sign(this.assetId);
  }
  async sign(e) {
    if (this.address = void 0, this.failed = !1, e === "") return;
    let t;
    try {
      t = await tn(e);
    } catch {
      t = void 0;
    }
    e === this.assetId && (this.address = t, this.failed = t === void 0);
  }
  render() {
    return this.failed ? this.alt === "" ? l : n`<p>${this.alt}</p>` : this.address === void 0 ? l : n`<img
      src=${this.address}
      alt=${this.alt}
      decoding="async"
      @error=${() => {
      this.failed = !0;
    }}
    />`;
  }
};
Vi.styles = $`
    :host {
      display: block;
      margin-block: 0.5em;
    }
    img {
      display: block;
      max-width: 100%;
      max-height: 60vh;
      margin-inline: auto;
      border-radius: var(--ll-radius-control);
      background: #fff;
    }
    p {
      margin: 0;
      color: var(--ll-muted);
    }
  `;
let ze = Vi;
jt([
  m({ attribute: "asset-id" })
], ze.prototype, "assetId");
jt([
  m()
], ze.prototype, "alt");
jt([
  u()
], ze.prototype, "address");
jt([
  u()
], ze.prototype, "failed");
globalThis.customElements !== void 0 && !customElements.get("ll-asset-image") && customElements.define("ll-asset-image", ze);
const Aa = {
  display: [
    {
      file: "figtree-latin.16a82cbc63.woff2",
      unicodeRange: "U+20-7E, U+A0-AC, U+AE-FF, U+152-153, U+178, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2039-203A, U+20AC, U+2212"
    }
  ],
  ja: [
    {
      file: "klee-one-hiragana.3986db5068.woff2",
      unicodeRange: "U+3000-3015, U+3018-3019, U+301C-301F, U+3041-3096, U+309B-309F"
    },
    {
      file: "klee-one-katakana.5abca8b39b.woff2",
      unicodeRange: "U+30A1-30FE"
    },
    {
      file: "klee-one-kanji-1.e3d2049a33.woff2",
      unicodeRange: "U+4E00, U+4E03, U+4E07-4E0B, U+4E16, U+4E21, U+4E26, U+4E2D, U+4E57, U+4E5D, U+4E73, U+4E7E, U+4E80, U+4E8B-4E8C, U+4E94-4E95, U+4EBA, U+4ECA, U+4ED5, U+4ED8, U+4F11, U+4F1A, U+4F38, U+4F4F, U+4F53, U+4F55, U+4F5C, U+4F7F, U+4F9B, U+4FBF, U+4FE1, U+501F, U+5098, U+50B7, U+50CD, U+5143-5144, U+5148, U+514E, U+5165, U+516B-516D, U+5175, U+5186, U+5199, U+51AC, U+51B7, U+51FA, U+5206-5207, U+521D, U+5229, U+524D, U+5272, U+529B, U+52A9, U+52C9, U+52D5, U+52DD, U+5305, U+5317, U+533B, U+5341, U+5343, U+534A, U+5353, U+5357-5358, U+5375, U+53BB, U+53CB, U+53D6, U+53E3-53E4, U+53F0, U+53F2-53F3, U+53F7, U+540C-540D, U+5439, U+5442, U+5473, U+547C, U+54E1, U+5507, U+554F, U+5589, U+55AB, U+565B, U+56DB, U+56DE, U+56F3, U+56FD, U+5712, U+571F, U+5730, U+57CE, U+5834, U+5869, U+58C1, U+58CA, U+58EB, U+58F2, U+5909, U+590F, U+5915-5916, U+591A, U+591C, U+5922, U+5927, U+5929-592B, U+5973, U+597D, U+59B9, U+59BB, U+59C9, U+59CB, U+5A18, U+5A5A, U+5ACC, U+5B09, U+5B50, U+5B57, U+5B66, U+5B88-5B89, U+5BA4, U+5BB6, U+5BBF, U+5BD2, U+5BDD, U+5BDF, U+5C01, U+5C0F, U+5C11, U+5C40, U+5C4B, U+5C71, U+5CF6, U+5DDD, U+5DE3, U+5DE5-5DE6, U+5E03, U+5E2B, U+5E2F-5E30, U+5E3D, U+5E74, U+5E79, U+5E8A, U+5E97, U+5EA7, U+5EAB, U+5EAD, U+5EFA, U+5F01, U+5F15, U+5F1F, U+5F31, U+5F37, U+5F53, U+5F62, U+5F85, U+5F8C, U+5FC3, U+5FD8-5FD9, U+6012, U+601D, U+6025, U+606F, U+60AA, U+60B2, U+60D1, U+6238, U+623B, U+6249, U+624B, U+6255, U+6298, U+62BC, U+62FE, U+6301, U+6307, U+6368, U+6383, U+6398, U+639B, U+63A2, U+63CF"
    },
    {
      file: "klee-one-kanji-2.4ee7fc2939.woff2",
      unicodeRange: "U+63FA, U+643A, U+64AE, U+6551, U+6559, U+6563, U+6570, U+6599, U+65AD, U+65B0, U+65B9, U+65C5, U+65CF, U+65E5, U+660E, U+6613, U+661F-6620, U+6625, U+6628, U+663C, U+6642, U+6669, U+6691, U+6696-6697, U+66C7, U+66DC, U+66F2, U+66F8, U+66FF-6700, U+6708-6709, U+670D, U+671D, U+6728, U+672A-672C, U+673A, U+6751, U+6765, U+6771, U+677F, U+6797, U+679C-679D, U+6821, U+6839, U+685C, U+68DA, U+68EE, U+6905, U+690D, U+697D, U+6A2A, U+6A4B, U+6A5F, U+6B4C, U+6B63, U+6B69, U+6B6F, U+6B74, U+6BB5, U+6BCD-6BCE, U+6BDB, U+6C17, U+6C34, U+6C5A, U+6C60, U+6C88, U+6CC9, U+6CE3, U+6CE8, U+6CF3, U+6D17, U+6D45, U+6D5C, U+6D77, U+6D88, U+6DBC, U+6DF1, U+6DF7, U+6E21, U+6E29, U+6E2F, U+6ED1, U+6F22, U+6FE1, U+6FEF, U+706B, U+718A, U+71B1, U+71C3, U+7236, U+7247, U+725B, U+7269, U+72AC, U+72D0, U+72FC, U+732B, U+733F, U+7384, U+738B, U+7403, U+7406, U+74F6, U+7518, U+751F, U+7537, U+753A-753B, U+754C, U+7551, U+75B2, U+75C5, U+75DB, U+767B, U+767D-767E, U+76BF, U+76D7, U+76EE, U+7709, U+770B, U+771F-7720, U+773C, U+7740, U+77E5, U+77ED, U+77F3, U+7802, U+7834, U+78E8, U+793E, U+7948, U+7956, U+795E, U+796D, U+79C1, U+79CB, U+79D1, U+7A2E, U+7A7A, U+7A93, U+7ACB, U+7ADC, U+7AF9, U+7B11, U+7B1B, U+7B26, U+7B46, U+7B4B, U+7B52, U+7B54, U+7BB1, U+7BB8, U+7C21, U+7C73, U+7CD6, U+7CF8, U+7D05, U+7D19, U+7D30, U+7D42, U+7D50, U+7D75, U+7DBA, U+7DD1-7DD2, U+7DDA, U+7DF4, U+7F6E, U+7F8A, U+7F8E, U+7FBD, U+7FD2, U+8003, U+8005, U+8033, U+805E, U+8089, U+8098, U+80A9, U+80B2, U+80C3, U+80CC, U+811A, U+8131, U+8133, U+8155, U+8170, U+8179, U+819D, U+81D3, U+81EA"
    },
    {
      file: "klee-one-kanji-3.f32a191a34.woff2",
      unicodeRange: "U+820C, U+8239, U+826F, U+8272, U+82B1, U+82E5-82E6, U+8336, U+8349, U+83D3, U+83DC, U+843D, U+8449, U+8535, U+85AC, U+864E, U+866B, U+8679, U+86C7, U+86D9, U+8702, U+8776, U+884C, U+8853, U+888B, U+897F, U+898B, U+899A, U+89AA, U+89D2, U+89E6, U+8A00, U+8A08, U+8A66, U+8A71, U+8A95, U+8A9E, U+8AAD, U+8AB0, U+8B66, U+8B77, U+8C46, U+8C5A, U+8C61, U+8C9D, U+8CA1, U+8CB0, U+8CB7-8CB8, U+8CEA, U+8D64, U+8D70, U+8D77, U+8DB3, U+8E0A, U+8E74, U+8ECA, U+8EE2, U+8EFD, U+8F2A, U+8F9B, U+8F9E, U+8FB2, U+8FBA, U+8FD1, U+8FD4, U+8FF7, U+8FFD, U+9001, U+9003, U+901F, U+9031, U+9045, U+904A-904B, U+904E, U+9053-9055, U+9060, U+9078, U+90AA, U+90E8, U+90F5, U+9152, U+9162, U+9178, U+91CD-91CE, U+91D1, U+91E3, U+9244, U+925B, U+9280, U+934B, U+9375, U+93E1, U+9577, U+9589, U+958B, U+9593, U+95A2, U+9632, U+964D, U+9662, U+9664, U+968E, U+96A3, U+96E3, U+96E8, U+96EA, U+96F2, U+96F7, U+96FB, U+9752, U+9759, U+9762, U+9774, U+9784, U+97F3, U+9808, U+982C-982D, U+984C, U+9854, U+98A8, U+98DB, U+98DF, U+98EF, U+98F2, U+9928, U+9996, U+99AC, U+99C5, U+9A13, U+9AA8, U+9AD8, U+9AEA, U+9B5A, U+9CE5, U+9D8F, U+9E7F, U+9E97, U+9EBA, U+9EC4, U+9ED2, U+9F13, U+9F20, U+9F3B"
    }
  ]
}, sn = "LockLearn Display", Ta = [
  {
    lang: "ja",
    family: "LockLearn Japanese",
    slices: Aa.ja,
    fallback: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "YuGothic", "Noto Sans CJK JP", "Noto Sans JP", Meiryo, sans-serif'
  }
], an = Ei(
  Ta.map(
    ({ lang: s, family: e, fallback: t }) => `.content-block:lang(${s}) { font-family: "${e}", ${t}; }`
  ).join(`
`)
);
function rn(s, e) {
  return new URL(`fonts/${s}`, e).href;
}
const ks = /* @__PURE__ */ new WeakSet();
function nn(s = document, e = import.meta.url) {
  if (typeof FontFace > "u" || ks.has(s.fonts)) return;
  ks.add(s.fonts);
  const t = (i, a, r) => s.fonts.add(
    new FontFace(i, `url("${rn(a.file, e)}") format("woff2")`, {
      display: "swap",
      unicodeRange: a.unicodeRange,
      weight: r
    })
  );
  for (const i of Aa.display) t(sn, i, "300 900");
  for (const { family: i, slices: a } of Ta)
    for (const r of a) t(i, r, "400");
}
const qa = $`
  .content-block {
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
    word-break: normal;
    line-height: 1.55;
  }

  ${an}

  .content-block:lang(ja) {
    font-size: max(1.125rem, 1em);
    line-height: 1.75;
    text-autospace: normal;
  }

  .content-block ruby {
    ruby-position: over;
    ruby-align: center;
  }

  .content-block rt {
    font-size: 0.55em;
    line-height: 1;
    font-weight: 400;
  }

  .content-block .read {
    display: inline-grid;
    justify-items: center;
    vertical-align: top;
  }

  .content-block .romaji {
    color: var(--ll-muted);
    font-family: var(--ll-font-ui);
    font-size: max(0.75rem, 0.4em);
    font-weight: 400;
    line-height: 1.3;
  }

  .content-block p {
    margin: 0.35em 0;
  }

  .content-block code {
    font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
    overflow-wrap: anywhere;
  }
`, gt = $`
  h1,
  h2,
  h3 {
    font-family: var(--ll-font-display);
  }

  :where(button, a, input, select, textarea):focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 2px;
  }

  :where(button, a, input, select, textarea) {
    max-width: 100%;
  }

  :where(a, label, p, li, dd, dt, button) {
    overflow-wrap: anywhere;
  }

  .track-form > .scope-actions {
    order: 1;
  }

  .track-form > .scope-state {
    order: 2;
  }
`;
function Ca(s, e) {
  const t = s.ruby_segments;
  if (!Array.isArray(t) || t.length === 0) return null;
  const i = [];
  for (const a of t) {
    if (typeof a != "object" || a === null) return null;
    const r = a;
    if (typeof r.text != "string" || r.text === "") return null;
    const o = r.reading === void 0 || r.reading === null ? null : typeof r.reading == "string" && r.reading !== "" ? r.reading : void 0;
    if (o === void 0) return null;
    i.push({ text: r.text, reading: o });
  }
  return i.map((a) => a.text).join("") !== e ? null : i;
}
function on(s) {
  return n`${s.map(
    (e) => e.reading === null ? e.text : n`<ruby>${e.text}<rp>(</rp><rt>${e.reading}</rt><rp>)</rp></ruby>`
  )}`;
}
function Ua(s, e = 0) {
  if (e > 16 || typeof s != "object" || s === null) return l;
  const t = s;
  if ((t.type === "text" || t.type === "inline_code") && typeof t.text == "string")
    return t.type === "inline_code" ? n`<code>${t.text}</code>` : t.text;
  if (t.type === "line_break") return n`<br />`;
  if (t.type === "ruby" && typeof t.text == "string" && t.text !== "" && typeof t.reading == "string" && t.reading !== "")
    return n`<ruby>${t.text}<rp>(</rp><rt>${t.reading}</rt><rp>)</rp></ruby>`;
  if ((t.type === "paragraph" || t.type === "emphasis" || t.type === "strong") && Array.isArray(t.children)) {
    const i = t.children.map((a) => Ua(a, e + 1));
    return t.type === "paragraph" ? n`<p>${i}</p>` : t.type === "emphasis" ? n`<em>${i}</em>` : n`<strong>${i}</strong>`;
  }
  return l;
}
function ln(s, e) {
  if (s.kind === "image") {
    const { asset_id: i, alt: a } = s.payload;
    return typeof i != "string" || i === "" ? l : n`<ll-asset-image
      asset-id=${i}
      .alt=${typeof a == "string" ? a : ""}
    ></ll-asset-image>`;
  }
  const t = s.payload.text;
  if (typeof t == "string" && t !== "") {
    const i = Ca(s.payload, t);
    return e !== void 0 ? e(t, i, s.language_tag) : i === null ? t : on(i);
  }
  return s.kind === "rich_text" && s.payload.type === "document" && Array.isArray(s.payload.children) ? n`${s.payload.children.map((i) => Ua(i, 1))}` : l;
}
function be(s, e = !1, t) {
  const i = ln(s, t);
  return i === l ? l : n`
    <div
      class="content-block ${e ? "primary-content" : ""}"
      lang=${s.language_tag ?? l}
    >
      ${i}
    </div>
  `;
}
const _s = ["en", "fr"], zt = {
  en: {
    "app.title": "LockLearn",
    "state.loading": "Loading LockLearn…",
    "state.error": "LockLearn could not be loaded.",
    "state.retry": "Retry",
    "state.home": "Home",
    "state.copyDiagnostic": "Copy diagnostic",
    "state.diagnosticCopied": "Diagnostic copied.",
    "state.offline": "Connection lost. LockLearn will refresh when connectivity returns.",
    "state.protocol.title": "LockLearn was updated",
    "state.protocol.body": "The frontend and backend versions no longer match. Perform a full browser reload to load the current panel.",
    "state.protocol.reload": "Reload now",
    "state.noProfiles": "No LockLearn profile is available for this Home Assistant user.",
    "profile.mine": "My profiles",
    "profile.shared": "Shared with me",
    "profile.select": "Profile",
    "dashboard.loading": "Loading dashboard…",
    "dashboard.error": "Dashboard could not be loaded.",
    "dashboard.noTracks": "No active Track is available for this Profile.",
    "session.leave": "Leave the session",
    "session.stopped": "Session ended. Your answers are kept.",
    "session.stopHelp": "Ending it keeps the answers already given.",
    "session.quizOther": "Quiz on “{track}”",
    "session.learnOther": "Learn with “{track}”",
    "session.home": "Back to Home",
    "session.why": "Why wait?",
    "learn.details": "Details and explanations",
    "learn.resumeTitle": "Your session is waiting for you",
    "learn.cardsLeft": "Cards left to discover in this Track",
    "learn.waitingCards": "Started cards waiting for their next step",
    "learn.nextRecall": "Next recall of a card already started",
    "learn.remindRecall": "Notify me for this recall",
    "learn.calibrationFollowup": "Learn the cards identified by calibration",
    "learn.nextCard": "Next card",
    "learn.continueSession": "Continue the session",
    "learn.answerMentally": "Answer in your head, then reveal the answer.",
    "learn.cardOptions": "Note and card options",
    "quiz.resumeTitle": "Your quiz is waiting for you",
    "quiz.resumeCalibrationTitle": "Your calibration is waiting for you",
    "quiz.nextCard": "Next card available for a quiz",
    "quiz.formatFreeTextHelp": "You type the answer, or the reading of a word. Cards that cannot be checked this way are left out.",
    "quiz.nothingFits": "No ready card fits this choice. Choose another question type.",
    "quiz.focus": "Cards to review",
    "quiz.focusAll": "All",
    "quiz.focus.difficult": "Difficult",
    "quiz.focus.to_work_on": "To work on",
    "quiz.focus.acquired": "Acquired",
    "quiz.askChoice": "Choose the right answer",
    "quiz.askReading": "Choose the right reading",
    "quiz.askCloze": "Complete the sentence",
    "quiz.askType": "Type the answer",
    "quiz.askTypeIn": "Type the answer ({language})",
    "quiz.askTypeReading": "Type the reading ({script})",
    "blocker.step": "Started card waiting for recall",
    "blocker.stepBody": "{n} card(s) are waiting for their next learning step.",
    "blocker.known": "Already-known cards to verify",
    "blocker.knownBody": "{n} already-known card(s) will be verified later.",
    "blocker.quota": "New-card limit reached",
    "blocker.quotaBody": "{n} card(s) are waiting for the next new-card quota.",
    "blocker.similar": "Similar cards are spaced",
    "blocker.similarBody": "{n} similar card(s) are spaced to reduce confusion.",
    "blocker.buried": "Cards temporarily set aside",
    "blocker.buriedBody": "{n} card(s) are temporarily set aside.",
    "blocker.prerequisite": "Prerequisites first",
    "blocker.prerequisiteBody": "{n} card(s) are waiting for a prerequisite.",
    "blocker.suspended": "Suspended cards",
    "blocker.suspendedBody": "{n} card(s) are suspended.",
    "blocker.other": "Unavailable for now",
    "blocker.otherBody": "{n} card(s) are not available yet.",
    "exam.title": "Exam",
    "exam.noProfile": "No profile available.",
    "exam.setupTitle": "Test yourself without help",
    "exam.rules": "Answers are final. Corrections and score appear only at the end. An exam does not change your review schedule.",
    "exam.count": "Number of questions",
    "exam.start": "Start exam",
    "exam.resume": "Resume exam",
    "exam.seeLast": "See the last result",
    "exam.options": "More options",
    "exam.contentTypes": "Content types",
    "exam.contentTypesHelp": "Nothing checked: every type is included.",
    "exam.type.vocabulary": "Vocabulary",
    "exam.type.kanji": "Kanji",
    "exam.type.grammar": "Grammar",
    "exam.type.expression": "Expressions",
    "exam.type.sentence": "Sentences",
    "exam.direction": "Direction",
    "exam.direction.any": "Both",
    "exam.direction.forward": "Source → target",
    "exam.direction.reverse": "Target → source",
    "exam.optionCount": "Options per MCQ",
    "exam.pack": "Pack (optional id)",
    "exam.level": "Level (optional level tag)",
    "exam.tags": "Tags (comma-separated)",
    "exam.shuffle": "Shuffle questions",
    "exam.history": "Previous exams",
    "exam.unfinished": "Not finished",
    "exam.paused": "Exam paused",
    "exam.back": "Back",
    "exam.allAnswered": "All answers have been recorded.",
    "exam.finish": "Finish and see score",
    "exam.progress": "Exam progress",
    "exam.noCorrection": "No correction until the end.",
    "exam.pause": "Pause exam",
    "exam.score": "{correct} right answers out of {total}",
    "exam.scoreLabel": "Right answers",
    "exam.noMistake": "No mistake to review.",
    "exam.mistakes": "Review mistakes",
    "learn.title": "Learn",
    "learn.track": "Track",
    "learn.start": "Start learning",
    "learn.resume": "Resume session",
    "learn.stop": "End this session",
    "learn.resumeHelp": "A session is already in progress. Resume returns to the exact cards and position you left; starting a new session is only offered when there is no unfinished session.",
    "learn.startHelp": "Start builds a new learning session from cards that are eligible now. LockLearn may ask you to wait between recalls so the answer is not still in short-term memory.",
    "learn.conditionsTitle": "What is LockLearn waiting for?",
    "learn.viewCards": "View cards",
    "learn.startedCards": "Cards already started",
    "learn.newQuotaRemaining": "New cards still allowed today",
    "learn.noExactTime": "LockLearn has no exact next time to display yet. Some cards may be temporarily blocked by spacing, daily limits or Track selection rules.",
    "learn.loading": "Loading learning session…",
    "learn.waiting": "First retrieval scheduled",
    "learn.waitingBody": "The answer stays hidden until this learning step is due.",
    "learn.waitingUntil": "Available at",
    "learn.noTracks": "No active Track is available for learning.",
    "learn.readOnly": "This Profile is read-only for your Home Assistant user.",
    "learn.noCardsReady": "Nothing to learn right now",
    "learn.overrideNewHelp": "Your daily new-card target has been reached, but you can deliberately continue with more new cards. Failed and relearning cards still keep their required cooldown.",
    "learn.nextAvailable": "Next scheduled step",
    "learn.quotaReset": "New-card quota resets",
    "learn.inAbout": "in about",
    "learn.continueNow": "Continue now",
    "learn.continueEarlyHelp": "You can continue early with safe learning steps. Failed cards still keep their required cooldown.",
    "learn.waitingExplain": "Waiting improves the value of the next recall. You may continue early here because this is a post-introduction learning step, not a failed-card retest.",
    "learn.progress": "Session progress",
    "learn.introduction": "New card",
    "learn.introductionHelp": "Study the complete context before the first retrieval attempt.",
    "learn.reveal": "Reveal",
    "learn.idk": "I don’t know",
    "learn.known": "I knew it",
    "learn.review": "Review again",
    "learn.hint": "Hint",
    "learn.hintUsed": "Hint used: it is recorded with your answer.",
    "learn.knownAlready": "I already know this card",
    "learn.knownPending": "Marked as already known. LockLearn will verify it later.",
    "learn.knownUndone": "The already-known mark was undone.",
    "learn.bulkGuardTitle": "You may already know a lot of this track",
    "learn.bulkGuardBody": "You have marked several cards as already known in this session. Quick calibration can place you faster without treating self-assessment as verified memory.",
    "learn.bulkGuardCalibrate": "Start quick calibration",
    "learn.bulkGuardContinue": "Continue this session",
    "learn.undo": "Undo",
    "learn.quickCalibration": "Quick calibration",
    "learn.calibrationTitle": "Quick calibration",
    "learn.calibrationHelp": "Answer 20–40 questions to estimate what you already know. LockLearn never reveals the answer before your choice.",
    "learn.calibrationSize": "Number of questions",
    "learn.calibrationStart": "Start calibration",
    "learn.configureNotifications": "Configure notifications",
    "learn.cancelReminder": "Cancel reminder",
    "learn.reminderArmed": "Reminder armed. LockLearn will re-check readiness before notifying you.",
    "learn.reminderCancelled": "Reminder cancelled.",
    "learn.answerUnconfirmed": "Answer not confirmed yet.",
    "learn.verify": "Check status",
    "learn.retryAnswer": "Retry answer",
    "learn.answerApplied": "The answer was applied.",
    "learn.answerNotConfirmed": "The answer is still not confirmed. You can retry safely.",
    "learn.suspend": "Suspend this card",
    "learn.report": "Report this question",
    "learn.reported": "Question reported. No SRS penalty was applied.",
    "learn.mnemonic": "Personal mnemonic",
    "learn.mnemonicPlaceholder": "Add a private mnemonic for this card",
    "learn.saveMnemonic": "Save mnemonic",
    "learn.mnemonicSaved": "Mnemonic saved.",
    "learn.answer": "Answer",
    "learn.feedbackIdk": "Here is the answer. Review it before continuing.",
    "learn.completed": "Session complete",
    "learn.completedBody": "This learning session is finished. Some cards may still have spaced learning steps before a quiz becomes due.",
    "learn.newSession": "Start another session",
    "learn.error": "The learning session could not be updated.",
    "learn.reloaded": "The session was refreshed. The latest recorded state was reloaded.",
    "learn.targetedSession": "Targeted difficulty session started.",
    "quiz.title": "Quiz",
    "quiz.track": "Track",
    "quiz.format": "Format",
    "quiz.formatMixed": "Mixed",
    "quiz.formatMcq": "Multiple choice",
    "quiz.formatFreeText": "Type the answer",
    "quiz.formatCloze": "Cloze multiple choice",
    "quiz.start": "Start quiz",
    "quiz.resume": "Resume quiz",
    "quiz.stop": "End this quiz",
    "quiz.stopCalibration": "End this calibration",
    "quiz.resumeHelp": "An unfinished quiz already exists. Resume continues that exact quiz; a new quiz is only started when there is no unfinished one.",
    "quiz.resumeCalibration": "Resume calibration",
    "quiz.resumeCalibrationHelp": "Continue the unfinished calibration with the same questions and progress.",
    "quiz.startHelp": "A quiz is not an immediate re-test. LockLearn only quizzes cards whose scheduled recall time has arrived, so the result reflects memory rather than a just-seen answer.",
    "quiz.startedCards": "Cards already started",
    "quiz.readyCards": "Ready for quiz now",
    "quiz.noExactTime": "LockLearn has no future quiz time to display yet. The cards may still be moving through their short learning steps or be temporarily ineligible.",
    "quiz.noTracks": "No active Track is available for quiz.",
    "quiz.readOnly": "This Profile is read-only for your Home Assistant user.",
    "quiz.notReadyTitle": "No quiz due right now",
    "quiz.learnFirst": "A quiz tests cards you have already learned. Start with Learn to introduce some cards first.",
    "quiz.inAbout": "in about",
    "quiz.progress": "Quiz progress",
    "quiz.context": "Context",
    "quiz.answers": "Answer choices",
    "quiz.yourAnswer": "Your answer",
    "quiz.yourChoice": "Your choice",
    "balance.addRow": "Add a row",
    "balance.removeRow": "Remove row {n}",
    "balance.cell": "{name}, row {n}",
    "balance.totals": "Totals",
    "balance.even": "Both totals are equal.",
    "balance.gap": "Difference between the totals: {amount}",
    "balance.unread": "Each row needs a key and one amount above zero. Nothing was recorded.",
    "balance.mark.amount": "wrong amount",
    "balance.mark.key": "wrong key or side",
    "balance.mark.extra": "one row too many",
    "balance.others": "Another way to fill this table is accepted too.",
    "balance.turned": "Both sides are swapped: “{left}” and “{right}”.",
    "balance.uneven": "The two totals are not equal.",
    "exercise.check": "Check my answers",
    "exercise.hint": "Hint ({n} left)",
    "exercise.lastHint": "Last hint",
    "exercise.hints": "Hints used",
    "exercise.unreadNumber": "This is not a number that can be read. Nothing was recorded.",
    "exercise.unread": "This answer could not be read. Nothing was recorded.",
    "exercise.unknownField": "This question needs a newer version of LockLearn.",
    "exercise.choose": "Choose…",
    "exercise.moveUp": "Move up: {item}",
    "exercise.moveDown": "Move down: {item}",
    "exercise.group": "Put together",
    "exercise.ungroup": "Separate",
    "exercise.groups": "Put together so far",
    "exercise.slow": "The answer is not confirmed yet. Sending it again is safe.",
    "exercise.error": "The exercise could not be updated.",
    "exercise.solution": "Solution",
    "exercise.expected": "Expected",
    "exercise.exampleHelp": "This is a solved example. The next question will have other values.",
    "exercise.startLabel": "Try with other values",
    "exercise.partial": "Partly right: {n}%",
    "exercise.wrong": "Not right yet: {n}%",
    "exercise.effectHold": "Almost everything is right: this exercise keeps its level.",
    "exercise.effectRelearn": "This exercise comes back today, without going down a level.",
    "exercise.status.correct": "Right",
    "exercise.status.carried": "Right method: only an earlier result is wrong",
    "exercise.status.partial": "Partly right",
    "exercise.status.known_mistake": "A common mistake",
    "exercise.status.wrong": "Wrong",
    "exercise.status.blank": "No answer",
    "exercise.status.unrecognized": "Not readable",
    "quiz.check": "Check answer",
    "quiz.idk": "I don’t know",
    "quiz.hint": "Hint",
    "quiz.hintUsed": "Hint used: it is recorded with your answer.",
    "quiz.correct": "Correct",
    "quiz.wrong": "Not correct",
    "quiz.idkFeedback": "Not recalled",
    "quiz.unrecognized": "Answer not recognized",
    "quiz.correctAnswer": "Correct answer",
    "quiz.contrastive": "Known confusion: compare your choice with the correct answer.",
    "quiz.continue": "Continue",
    "quiz.showCorrection": "Show correction",
    "quiz.shouldAccept": "This answer should be accepted",
    "quiz.report": "Report this question",
    "quiz.reported": "Question reported. No SRS penalty was applied.",
    "quiz.reportAccepted": "Answer reported for review. No automatic SRS failure was applied.",
    "quiz.completed": "Quiz complete",
    "quiz.completedBody": "This quiz session is finished.",
    "quiz.newSession": "Start another quiz",
    "quiz.invalidQuestion": "This quiz question cannot be rendered safely.",
    "quiz.error": "The quiz could not be updated.",
    "quiz.reloaded": "The quiz was refreshed. The latest recorded state was reloaded.",
    "quiz.remindMe": "Notify me when a quiz is ready",
    "quiz.configureNotifications": "Configure notifications",
    "quiz.cancelReminder": "Cancel reminder",
    "quiz.reminderArmed": "Reminder armed. LockLearn will re-check readiness before notifying you.",
    "quiz.reminderCancelled": "Reminder cancelled.",
    "quiz.answerUnconfirmed": "Answer not confirmed yet.",
    "quiz.verify": "Check status",
    "quiz.retryAnswer": "Retry answer",
    "quiz.answerApplied": "The answer was applied.",
    "quiz.answerNotConfirmed": "The answer is still not confirmed. You can retry safely.",
    "quiz.calibrationStarted": "Quick calibration started. Answers stay hidden until you respond.",
    "quiz.calibrationCompleted": "Calibration complete",
    "quiz.calibrationCompletedBody": "Verified answers entered the review system; cards you did not know remain available to learn.",
    "quiz.calibrationKnown": "Known from verified retrieval",
    "quiz.calibrationNeedsLearning": "Still to learn",
    "quiz.learnRemaining": "Learn the remaining cards",
    "manage.profiles": "Profiles",
    "manage.tracks": "Tracks",
    "manage.packs": "Packs",
    "form.failed": "Not saved",
    "manage.roleOwner": "Owner",
    "manage.roleEditor": "Editor",
    "manage.roleViewer": "Reader",
    "manage.presetStandard": "Standard",
    "manage.presetChild": "Child",
    "manage.presetIntensive": "Intensive",
    "manage.presetCustom": "Custom",
    "manage.deleteProfileHelp": "Archiving keeps everything and stops the reminders. Deleting removes the progress for good.",
    "manage.mainTrack": "Main Track",
    "manage.mainTrackHelp": "Offered first on Home, and gets more of the reminders when several Tracks share them.",
    "manage.contentAmount": "How much of each kind of content",
    "manage.weightNever": "None",
    "manage.weightLess": "Less",
    "manage.weightNormal": "Normal",
    "manage.weightMore": "More",
    "manage.weightCustom": "Custom ({n})",
    "manage.type.vocabulary": "Vocabulary",
    "manage.type.kanji": "Kanji",
    "manage.type.grammar": "Grammar",
    "manage.type.expression": "Expressions",
    "manage.type.sentence": "Sentences",
    "manage.type.conjugation": "Conjugation",
    "manage.type.culture": "Culture",
    "manage.type.custom": "Other content",
    "manage.type.notion": "Notions",
    "manage.type.exercise": "Exercises",
    "manage.privatePack": "Private",
    "manage.studyLanguage": "Language of the content",
    "manage.reminders": "Reminders for this Track",
    "manage.remindersHelp": "The Profile sets the hours and the daily limit, in Settings.",
    "manage.packSize": "Version {version} · {items} items · {cards} cards",
    "manage.packDiffCounts": "{added} added, {removed} removed, {changed} changed",
    "manage.deviceOn": "Receives reminders",
    "manage.deviceOff": "Paused",
    "manage.lockscreenPublic": "Show everything",
    "manage.lockscreenPrivate": "Hide the content",
    "manage.lockscreenSecret": "Show nothing",
    "manage.settingsHelp": "Limits and hours for all the Tracks of this Profile. “My learning” can choose them for you.",
    "manage.learningHelp": "A few questions about wishes and habits choose most settings.",
    "manage.openLearning": "Open My learning",
    "datasets.details": "Details",
    "datasets.stateError": "Problem",
    "datasets.stateUpdate": "Update available",
    "datasets.stateInstalled": "Installed",
    "datasets.stateAvailable": "Not installed",
    "datasets.stateUnknown": "Unknown state",
    "manage.settings": "Settings",
    "manage.role": "Role",
    "manage.preset": "Preset",
    "manage.timezone": "Timezone",
    "manage.status": "Status",
    "manage.readOnly": "This Profile is read-only for your role.",
    "manage.name": "Name",
    "manage.active": "Active",
    "manage.archived": "Archived",
    "manage.paused": "Paused",
    "manage.save": "Save",
    "manage.saved": "Saved.",
    "manage.sharing": "Sharing",
    "manage.sharingHelp": "Another Home Assistant user can use this Profile. A reader can look; an editor can also learn and change Tracks; an owner can also manage the Profile, sharing and reminders.",
    "manage.confirmRemoveMember": "Remove this Home Assistant user from the Profile?",
    "manage.none": "None",
    "manage.remove": "Remove",
    "manage.user": "Home Assistant user",
    "manage.share": "Share",
    "manage.createProfile": "Create Profile",
    "manage.importProfile": "Import Profiles",
    "manage.importHelp": "Each LockLearn export file (.zip) becomes a new Profile. Your other Profiles do not change.",
    "manage.importFiles": "Files",
    "manage.importAction": "Import",
    "manage.imported": "Import finished. Choose the new Profile at the top of the screen.",
    "manage.created": "Created.",
    "manage.create": "Create",
    "manage.noTracks": "No Track is configured for this Profile.",
    "manage.packVersion": "Content version",
    "manage.plan": "Learning pace & goal",
    "manage.planHelp": "Optional. Use this section to choose how quickly this Track should introduce new cards and to estimate the future review workload. It does not schedule one specific session.",
    "manage.planPreviewHelp": "Preview calculates an estimate only; it does not save anything. Apply the plan only if the workload looks reasonable.",
    "manage.basicPlan": "Main pace settings",
    "manage.advancedPlan": "More options",
    "manage.newPerDayHelp": "Maximum number of never-seen cards LockLearn may introduce in one day.",
    "manage.reviewsPerDayHelp": "A ceiling for planned reviews. Learning steps already started can come on top.",
    "manage.targetDateHelp": "Optional date by which you would like to reach the selected coverage. Leave empty if you only want a daily pace.",
    "manage.coverageHelp": "Share of the Track started by the target date.",
    "manage.notificationTeasersHelp": "Most new cards are still introduced in the panel.",
    "manage.previewFailed": "The forecast could not be calculated for this Track.",
    "manage.forecastCurrent": "Current Track snapshot",
    "manage.selectedCards": "Cards in this Track",
    "manage.introducedCards": "Cards already started",
    "manage.targetCards": "Cards included in this goal",
    "manage.dueNow": "Reviews due now",
    "manage.plannedNew": "Planned new cards / day",
    "manage.forecastZeroWarning": "This Track currently reports zero selected cards, so a useful workload forecast cannot be produced. This is unexpected if Learn can already serve cards.",
    "manage.forecastMethod": "How this estimate works",
    "manage.forecastMethodHelp": "The forecast is an estimate, not a promise. It uses the Track's current card count, your daily new/review limits and the V1 review intervals. Future mistakes, relearning and difficult cards can increase the real workload.",
    "manage.warningTargetDate": "The target date would require more new cards per day than the configured daily limit.",
    "manage.warningReviews3Weeks": "Estimated review load in three weeks exceeds the daily review ceiling.",
    "manage.warningReviews3Months": "Estimated review load in three months exceeds the daily review ceiling.",
    "manage.warningDueBacklog": "The current due backlog already exceeds the daily review ceiling.",
    "manage.advancedTrackSettings": "Fine tuning",
    "manage.dangerZone": "Archive or delete",
    "manage.deleteSection": "Delete",
    "manage.deleteTrack": "Delete this Track…",
    "manage.deleteTrackHelp": "Deleting a Track removes its Track-specific settings and learning progress. It does not delete the installed Pack or Dataset.",
    "manage.confirmDeleteTrack": "Are you sure you want to permanently delete Track",
    "manage.trackDeleted": "Track deleted.",
    "manage.archiveProfile": "Archive Profile",
    "manage.confirmArchiveProfile": "Archive this Profile and stop its reminders?",
    "manage.archivedNotice": "Profile archived.",
    "manage.deletePermanently": "Delete permanently",
    "manage.confirmDeletePermanently": "Permanent deletion removes private LockLearn data. Type exactly:",
    "manage.deleted": "Deleted permanently.",
    "manage.createTrack": "Create Track",
    "manage.noPacks": "No Pack is installed.",
    "manage.noPackDirections": "This Pack offers no usable pair of languages.",
    "manage.pack": "Pack",
    "manage.sourceLanguage": "Language to learn from",
    "manage.targetLanguage": "Language to learn to",
    "manage.newPerDay": "New cards per day",
    "manage.reviewsPerDay": "Reviews per day, at most",
    "manage.notificationTeasers": "New cards shown in reminders, per day",
    "manage.targetDate": "Target date",
    "manage.coverage": "Share of the Track to reach (1 = all)",
    "manage.preview": "Preview",
    "manage.forecast": "Workload forecast",
    "manage.cardsRemaining": "Cards remaining",
    "manage.requiredNew": "Required new / day",
    "manage.reviews3Weeks": "Reviews / day in 3 weeks",
    "manage.reviews3Months": "Reviews / day in 3 months",
    "manage.notifications3Weeks": "Notifications / day in 3 weeks",
    "manage.sessionLoad3Weeks": "Active-session cards / day in 3 weeks",
    "manage.applyPlan": "Apply this plan",
    "manage.packUpdates": "Pack updates",
    "manage.noPackUpdates": "No other version is available for these Tracks.",
    "manage.packDiff": "What the new version changes",
    "manage.integrate": "Integrate update",
    "manage.packIntegrated": "Pack update integrated.",
    "manage.profileSettings": "Profile settings",
    "manage.sessionLength": "Cards per session",
    "manage.pushBudget": "Reminders per day, at most",
    "manage.readingAid": "Reading of Japanese words",
    "manage.readingAid.auto": "Kana and romaji, then kana only",
    "manage.readingAid.both": "Kana and romaji, always",
    "manage.readingAid.kana": "Kana only",
    "manage.readingAid.romaji": "Romaji only",
    "manage.readingAidHelp": "The first choice removes the romaji of a word once you know its kana by heart and read them quickly. They come back if you forget. The kana cards of the starter Pack are used to tell.",
    "manage.learningNotifications": "Reminders to learn, per day",
    "manage.quizNotifications": "Quiz reminders, per day",
    "manage.notificationTargets": "Devices that receive them",
    "manage.notificationTargetsHelp": "With no choice, every active device of the Profile.",
    "manage.noNotificationTargets": "No device receives reminders for this Profile yet.",
    "manage.notificationTargetSettings": "Devices for reminders",
    "manage.notificationTargetSettingsHelp": "Phones and tablets with the Home Assistant app can receive the reminders.",
    "manage.advancedTargetSettings": "More options",
    "manage.availableNotificationDevice": "Available device",
    "manage.noAvailableNotificationDevices": "No other device with the Home Assistant app was found.",
    "manage.addNotificationTarget": "Add device",
    "manage.notificationTargetCreated": "Device added.",
    "manage.notificationTargetUpdated": "Device updated.",
    "manage.testNotification": "Test notification",
    "manage.notificationTestSent": "Test notification sent.",
    "manage.routeUnavailable": "not reachable at the moment",
    "manage.lockscreenVisibility": "On the lock screen",
    "manage.minimumGapSeconds": "Shortest time between two reminders (seconds)",
    "manage.maximumPerHour": "Reminders per hour, at most",
    "manage.targetPushBudget": "Reminders per day on this device, at most",
    "manage.targetEnabled": "Receives reminders",
    "manage.sharedDevice": "Used by several people",
    "manage.activeStart": "Reminders from",
    "manage.activeEnd": "Reminders until",
    "manage.notifications3Months": "Notifications / day in 3 months",
    "manage.sessionLoad3Months": "Active-session cards / day in 3 months",
    "manage.quietStart": "Silence from",
    "manage.quietEnd": "Silence until",
    "datasets.title": "Sources & Licences",
    "datasets.intro": "Where the content comes from, under which licences, and its updates.",
    "datasets.adminOnly": "Only a Home Assistant administrator can update the content.",
    "datasets.check": "Check for updates",
    "datasets.refreshed": "The list of updates is up to date.",
    "datasets.installed": "The content is installed and in use.",
    "datasets.loading": "Loading…",
    "datasets.empty": "No official content is available.",
    "datasets.availableVersion": "Available version",
    "datasets.sourceAge": "Source age",
    "datasets.days": "days",
    "datasets.disk": "Disk space",
    "datasets.builtAt": "Built at",
    "datasets.stale": "Sources to refresh",
    "datasets.changelog": "What is new",
    "datasets.strokes": "Stroke order of characters",
    "datasets.strokesBody": "{n} characters, release {release}. The curves were simplified for LockLearn.",
    "datasets.pictures": "Pictures of words",
    "datasets.picturesBody": "{n} pictograms, release {release}. The drawings were turned into small images for LockLearn.",
    "datasets.release": "About this version",
    "datasets.install": "Install",
    "datasets.update": "Update",
    "datasets.sources": "Sources & attribution",
    "datasets.noSources": "No source is recorded for this content.",
    "datasets.upstream": "Version",
    "datasets.records": "items",
    "datasets.modified": "modified",
    "datasets.sourcePage": "Source website",
    "datasets.showAttributions": "View individual attributions",
    "datasets.hideAttributions": "Hide individual attributions",
    "datasets.individualAttributions": "Individual attributions",
    "datasets.loadMore": "Load more",
    "datasets.licenses": "Licences",
    "datasets.noLicenses": "No licence is recorded for this content.",
    "datasets.attributionRequired": "attribution required",
    "datasets.attributionOptional": "attribution not required",
    "datasets.commercialAllowed": "commercial use allowed",
    "datasets.commercialBlocked": "commercial use not allowed",
    "datasets.shareAlike": "share-alike",
    "datasets.licensePage": "Licence text",
    "stats.title": "Progress",
    "stats.track": "Track",
    "stats.allTracks": "All active Tracks",
    "stats.loading": "Loading your progress…",
    "stats.dueToday": "to review today",
    "stats.forecast": "Reviews planned over 7 days",
    "stats.forecastNone": "No review is planned yet.",
    "stats.forecastExplain": "Only reviews already scheduled are counted. Each answer can add or move some.",
    "stats.dayValue": "{day}: {value}",
    "stats.cardOne": "{n} card",
    "stats.cardMany": "{n} cards",
    "stats.verifiedAccuracy": "Verified accuracy",
    "stats.recalls": "{correct} right out of the last {total} verified recalls",
    "stats.recallsOne": "{correct} right out of 1 verified recall",
    "stats.partly": "Partly right exercises: {n}. Each counts as its score.",
    "stats.noRecall": "No verified recall yet. This figure appears after a first review in Quiz.",
    "stats.fewRecalls": "Still few recalls: this figure can change a lot.",
    "stats.exposureExplain": "Only answers checked by LockLearn count here. Seeing a card, or saying you know it, does not.",
    "stats.states": "Where the cards stand",
    "stats.statesOne": "Where the {n} card stands",
    "stats.statesMany": "Where the {n} cards stand",
    "stats.noCards": "No card here yet.",
    "stats.statesHelpTitle": "What do these words mean?",
    "stats.statesHelp": "Learning: short steps, over minutes or days. Review: recalls spaced further and further apart. To relearn: a verified recall was missed. Difficult: missed again and again.",
    "stats.stateNew": "New",
    "stats.stateLearning": "Learning",
    "stats.stateReview": "Review",
    "stats.stateRelearning": "To relearn",
    "stats.stateLeech": "Difficult",
    "stats.recentActivity": "Last {n} days",
    "stats.noActivity": "No activity over these days.",
    "stats.verifiedRetrievals": "Verified recalls",
    "stats.exposures": "Answers only seen",
    "stats.total": "{n} in total",
    "stats.dailyTable": "Day-by-day table",
    "stats.date": "Date",
    "stats.correct": "Right",
    "stats.wrong": "Wrong or unknown",
    "stats.new": "New cards",
    "stats.reviewed": "Reviewed",
    "stats.relearning": "To relearn",
    "stats.difficulties": "Difficult cards",
    "stats.noDifficulties": "No difficult card at the moment.",
    "stats.removedText": "No longer in the content",
    "stats.missedOne": "missed {n} time",
    "stats.missedMany": "missed {n} times",
    "stats.foundOne": "found {n} time",
    "stats.foundMany": "found {n} times",
    "stats.cardOptions": "Mnemonic and options",
    "stats.personalMnemonic": "Personal mnemonic",
    "stats.createMnemonic": "Save mnemonic",
    "stats.updateMnemonic": "Update mnemonic",
    "stats.mnemonicSaved": "Personal mnemonic saved.",
    "stats.targetedSession": "Review the difficult cards",
    "stats.targetedSessionTrack": "Review the difficult cards: {track}",
    "stats.reactivate": "Return to normal review",
    "stats.reactivateConfirm": "Stop treating this card as difficult and return it to normal review?",
    "stats.reactivated": "The card is back in normal review.",
    "stats.readOnlyDifficulty": "This shared Profile is read-only: the cards can be seen, not changed.",
    "stats.showMore": "Show {n} more",
    "stats.confusions": "Often confused",
    "stats.confusedWith": "confused with",
    "stats.timesOne": "{n} time",
    "stats.timesMany": "{n} times",
    "stats.moreFigures": "More figures",
    "stats.calibration": "Thought known, then verified",
    "stats.calibrationExplain": "Each card counts once, from the first time it was declared known, and is compared with the first verified recall that followed.",
    "stats.declaredKnown": "Declared known",
    "stats.verifiedLater": "Verified later",
    "stats.verifiedCorrectLater": "Right when verified",
    "stats.verifiedWrongLater": "Wrong or unknown when verified",
    "stats.awaitingVerification": "Not verified yet",
    "stats.calibrationAccuracy": "Accuracy when verified",
    "stats.mastery": "Mastery estimate",
    "stats.masteryExplain": "A secondary estimate that goes down with time. It replaces neither the review dates nor the verified recalls.",
    "stats.latestRetention": "Latest verified recall",
    "stats.retained": "Remembered",
    "stats.notRetained": "Not remembered",
    "form.dirty": "Unsaved changes",
    "form.save": "Save changes",
    "form.cancel": "Discard changes",
    "form.saving": "Saving…",
    "form.saved": "Changes saved ✓",
    "form.navigationTitle": "Unsaved changes",
    "form.navigationBody": "Some track changes have not been saved.",
    "form.saveAndLeave": "Save and leave",
    "form.leaveWithoutSaving": "Leave without saving",
    "form.stay": "Stay",
    "common.close": "Close",
    "common.loading": "Loading…",
    "cards.concernedTitle": "Cards concerned",
    "cards.noneConcerned": "No card currently matches this waiting reason.",
    "cards.learnInstead": "Return to learning",
    "cards.reactivate": "Reactivate",
    "scheme.label": "Appearance",
    "scheme.auto": "Same as device",
    "scheme.light": "Light",
    "scheme.dark": "Dark",
    "nav.home": "Home",
    "nav.review": "Review",
    "nav.play": "Play",
    "nav.progress": "Progress",
    "nav.main": "Main navigation",
    "nav.reviewModes": "Ways to review",
    "nav.manage": "Manage",
    "nav.haMenu": "Open the Home Assistant menu",
    "app.updateReady": "A new version of LockLearn is ready.",
    "app.updateNow": "Reload",
    "app.signOut": "Sign out of this device",
    "play.learn": "Go to Learn",
    "play.review": "Review for real ({n})",
    "play.replay": "Go over these cards",
    "play.replayHelp": "Practice only: these cards will come back in your reviews on their day.",
    "play.reviewHelp": "A real review counts, and only takes the cards planned for today.",
    "play.streak": "{n} in a row!",
    "replay.left": "Cards left: {n}",
    "replay.show": "Show the answer",
    "replay.known": "I knew it",
    "replay.again": "Again later",
    "replay.done": "All found!",
    "replay.back": "Back",
    "quiz.perfect": "Not a single mistake!",
    "play.empty": "No card to play with yet",
    "play.emptyBody": "The games use the cards you have already met. Learn a few, then come back.",
    "play.pace": "Pace",
    "play.timed": "Quick, against the clock",
    "play.sprint": "Sprint, 20 right answers",
    "play.bestTime": "Best time: {time}",
    "play.calm": "Calm, no clock",
    "play.neverCounts": "Games are practice: they never change your reviews. Records stay on this device.",
    "play.needsMore": "Meet a few more cards to unlock this game.",
    "play.best": "Best score: {n}",
    "play.start": "Play",
    "play.stop": "Stop",
    "play.score": "Score: {n}",
    "play.lights": "Lights left: {n}",
    "play.right": "Right",
    "play.player": "Player {n}: {points}",
    "play.over": "Game over",
    "play.record": "New record!",
    "play.winner": "Player {n} wins!",
    "play.draw": "It’s a tie!",
    "play.again": "Play again",
    "play.others": "Other games",
    "play.missed": "To look at again",
    "play.karuta.name": "Karuta",
    "play.karuta.body": "A reading is called: grab the right card on the mat.",
    "play.karuta.ask": "Cards on the mat",
    "play.karuta.duel": "Two players",
    "play.pictures.name": "Pictures",
    "play.pictures.body": "A picture appears: grab the word that says it.",
    "play.pictures.ask": "Words on the mat",
    "play.twins.name": "Twins",
    "play.twins.body": "Two signs that look alike. Only one is right.",
    "play.twins.ask": "Which sign is it?",
    "play.typing.name": "Fast fingers",
    "play.typing.body": "A sign appears: type how it is read. Any keyboard works.",
    "play.typing.ask": "How is it read?",
    "play.typing.show": "Show me",
    "play.calligraphy.name": "Calligrapher",
    "play.calligraphy.body": "Draw characters, with the model or from memory.",
    "play.homeTitle": "A quick game?",
    "play.homeBody": "Karuta, Twins or Fast fingers, with the cards you know.",
    "nav.learn": "Learn",
    "nav.quiz": "Quiz",
    "nav.exam": "Exam",
    "nav.draw": "Writing",
    "draw.title": "Writing",
    "draw.ready": "What would you like to write?",
    "draw.nothing": "No character of this Track can be drawn yet.",
    "draw.mode": "How",
    "draw.guided": "With the model",
    "draw.memory": "From memory",
    "draw.start": "Start writing",
    "draw.neverCounts": "Writing is practice: it never changes your reviews.",
    "draw.seen": "Already met",
    "draw.toDiscover": "To discover",
    "draw.one": "Draw {character}",
    "draw.progress": "Writing progress",
    "draw.skip": "Skip",
    "draw.next": "Next",
    "draw.finish": "Finish",
    "draw.askGuided": "Follow the strokes",
    "draw.askMemory": "Draw the missing character",
    "draw.script.Hira": "Hiragana",
    "draw.script.Kana": "Katakana",
    "draw.script.Hani": "Kanji",
    "draw.guidedHelp": "Start at the dot and follow the arrow.",
    "draw.memoryHelp": "Draw every stroke, then check.",
    "draw.tryAgain": "Draw this stroke again.",
    "draw.showOrder": "Show the order",
    "draw.check": "Check",
    "draw.again": "Start again",
    "draw.stroke": "Stroke {n}",
    "draw.expectedStroke": "Expected stroke {n}",
    "draw.grade.A": "Excellent",
    "draw.grade.B": "Well done",
    "draw.grade.C": "Almost",
    "draw.grade.D": "Try it once more",
    "draw.end": "Well done, that’s it",
    "draw.endNothing": "Nothing drawn this time",
    "draw.redo": "Write these {n} again",
    "draw.back": "Choose other characters",
    "draw.learnToWrite": "Learn to write it",
    "draw.which": "Character",
    "draw.homeTitle": "Write a little",
    "draw.homeBody": "A few characters to draw, at your own pace.",
    "draw.homeAction": "Go to Writing",
    "nav.profiles": "Profiles",
    "nav.tracks": "Tracks",
    "nav.packs": "Packs",
    "nav.sources": "Sources & Licences",
    "nav.learning": "My learning",
    "orientation.inviteTitle": "Fit LockLearn to you",
    "orientation.inviteTitle.child": "Tell us what you like!",
    "orientation.intro": "A few questions about what you want and like, in about a minute. LockLearn then suggests settings that suit you.",
    "orientation.intro.child": "Answer a few questions so that LockLearn feels right for you. There is no wrong answer.",
    "orientation.introDetail": "You can skip any question. You will see every change before it is made.",
    "orientation.start": "Start the questions",
    "orientation.notNow": "Later",
    "orientation.readOnly": "Only an owner of this Profile can change these answers.",
    "orientation.next": "Continue",
    "orientation.skip": "Skip",
    "orientation.back": "Back",
    "orientation.skipHelp": "If you skip, the settings for this question stay as they are.",
    "orientation.skipHelp.child": "You can skip a question if you do not know.",
    "orientation.progress": "Question {step} of {total}",
    "orientation.skipped": "No answer: settings left as they are",
    "orientation.change": "Change",
    "orientation.answer": "Answer",
    "orientation.again": "Answer all the questions again",
    "orientation.progressSafe": "Your progress and review history never change here.",
    "orientation.reviewTitle": "What this changes",
    "orientation.reviewBody": "Each setting is listed under the answer it comes from. Nothing changes until you apply.",
    "orientation.nothing": "No setting changes.",
    "orientation.apply": "Apply",
    "orientation.cancel": "Cancel",
    "orientation.applied": "Your choices are applied.",
    "orientation.unchanged": "(as now)",
    "orientation.before": "(before: {value})",
    "orientation.kept": "You chose this yourself, so it stays: {value}.",
    "orientation.replace": "Replace with: {value}",
    "orientation.byHand": "Changed by you",
    "orientation.soon": "Coming later",
    "orientation.soonBody": "These choices are kept. They will be used as soon as LockLearn offers these functions.",
    "orientation.updateAvailable": "The suggested settings have been improved since you answered. Nothing has changed for you.",
    "orientation.seeUpdate": "See the new suggestion",
    "orientation.levelTest": "Take the level test",
    "orientation.levelTestHelp": "The level test finds the cards you already know, so you do not start from zero.",
    "orientation.levelTestHelp.child": "A small test finds what you already know, so you do not start from zero.",
    "orientation.reminderHelp": "Reminders need a phone or tablet registered in Settings. A Track where you set your own number keeps it.",
    "orientation.exam": "Your exam",
    "orientation.examDays": "{n} days left",
    "orientation.examDay": "1 day left",
    "orientation.examPast": "this date has passed",
    "orientation.examReady": "every card has been started",
    "orientation.examPace": "{needed} new cards a day are enough, and you allow {allowed}",
    "orientation.examTooFast": "{needed} new cards a day would be needed, but you allow {allowed}",
    "orientation.name.reading_first": "Your focus: reading first.",
    "orientation.name.reading_and_writing": "Your focus: reading and writing.",
    "orientation.name.exam_preparation": "Your focus: preparing an exam.",
    "orientation.name.discovery": "Your focus: exploring at your own pace.",
    "orientation.q.goal": "What would you like to be able to do in three months?",
    "orientation.q.goal.child": "What would you like to do?",
    "orientation.a.goal.read": "Read and understand",
    "orientation.a.goal.read.child": "Read words and stories",
    "orientation.a.goal.write": "Read, and also write by hand",
    "orientation.a.goal.write.child": "Read, and draw the letters",
    "orientation.a.goal.exam": "Pass an exam",
    "orientation.a.goal.explore": "Explore, without a precise goal",
    "orientation.a.goal.explore.child": "Discover new things",
    "orientation.q.exam_date": "When is your exam?",
    "orientation.q.time": "How much time do you have on a normal day?",
    "orientation.q.time.child": "How long do you like to learn each day?",
    "orientation.a.time.short": "About 5 minutes",
    "orientation.a.time.short.child": "A little moment",
    "orientation.a.time.medium": "About 15 minutes",
    "orientation.a.time.medium.child": "A good moment",
    "orientation.a.time.long": "30 minutes or more",
    "orientation.a.time.long.child": "A long moment",
    "orientation.q.play": "Do you enjoy learning through games?",
    "orientation.q.play.child": "Do you like learning with games?",
    "orientation.a.play.yes": "Yes, a lot",
    "orientation.a.play.sometimes": "Sometimes",
    "orientation.a.play.no": "No, not really",
    "orientation.q.level": "Where are you now?",
    "orientation.q.level.child": "Do you know some of it already?",
    "orientation.a.level.beginner": "I am starting",
    "orientation.a.level.beginner.child": "No, it is new for me",
    "orientation.a.level.basics": "I know the basics",
    "orientation.a.level.basics.child": "Yes, a little",
    "orientation.a.level.comfortable": "I am comfortable already",
    "orientation.a.level.comfortable.child": "Yes, a lot",
    "orientation.q.answer_mode": "How do you prefer to answer?",
    "orientation.a.answer_mode.choose": "Choose from several answers",
    "orientation.a.answer_mode.type": "Type the answer myself",
    "orientation.a.answer_mode.mix": "A mix of both",
    "orientation.q.reminder_time": "When would you like a reminder?",
    "orientation.a.reminder_time.morning": "In the morning",
    "orientation.a.reminder_time.day": "During the day",
    "orientation.a.reminder_time.evening": "In the evening",
    "orientation.a.reminder_time.never": "Never",
    "orientation.q.reminder_amount": "How often?",
    "orientation.a.reminder_amount.light": "Rarely: once a day",
    "orientation.a.reminder_amount.regular": "Regularly: three times a day",
    "orientation.a.reminder_amount.sustained": "Often: five times a day",
    "orientation.effect.none": "not set",
    "orientation.effect.newCard": "1 new card a day",
    "orientation.effect.newCards": "{n} new cards a day",
    "orientation.effect.sessionCard": "sessions of 1 card",
    "orientation.effect.sessionCards": "sessions of {n} cards",
    "orientation.effect.noReminder": "no reminder",
    "orientation.effect.reminder": "at most 1 reminder a day",
    "orientation.effect.reminders": "at most {n} reminders a day",
    "orientation.effect.window": "reminders between {start} and {end}",
    "orientation.effect.quiet": "silence from {start} to {end}",
    "orientation.effect.notice": "a break is suggested after {n} minutes",
    "orientation.effect.examDate": "target date: {date}",
    "orientation.effect.noExamDate": "no exam date",
    "orientation.effect.writing_cards.true": "writing cards on",
    "orientation.effect.writing_cards.false": "no writing cards",
    "orientation.effect.guided_drawing.featured": "guided drawing suggested often",
    "orientation.effect.guided_drawing.available": "guided drawing available on request",
    "orientation.effect.games_on_home.featured": "games highlighted on the home screen",
    "orientation.effect.games_on_home.listed": "games listed on the home screen",
    "orientation.effect.games_on_home.hidden": "no games on the home screen; they stay under Play",
    "orientation.effect.quiz_format.mcq": "quizzes with choices",
    "orientation.effect.quiz_format.free_text": "quizzes with typed answers",
    "orientation.effect.quiz_format.mixed": "quizzes mixing both",
    "home.resume": "Pick up where you left off",
    "home.resumeAction": "Resume",
    "home.stop": "End this session",
    "home.stop.child": "Stop here",
    "home.reviewOne": "1 card is ready to review",
    "home.review": "{n} cards are ready to review",
    "home.review.child": "{n} cards are waiting for you",
    "home.reviewAction": "Start the review",
    "home.reviewAction.child": "Let’s go",
    "home.learnOne": "1 card is ready to learn",
    "home.learn": "{n} cards are ready to learn",
    "home.learnAction": "Start learning",
    "home.learnAction.child": "Let’s go",
    "home.done": "Nothing to do right now",
    "home.done.child": "Well done, all finished for now!",
    "home.next": "Next cards: {time}",
    "home.noNext": "No next time is known yet.",
    "home.alsoNew": "Learn new cards too",
    "home.alsoNewBody": "{track}: {n} at most today",
    "home.checking": "Looking for what is ready…",
    "home.goal": "Today’s goal",
    "home.goalProgress": "{done} of {target} reviews done",
    "home.goalReached": "Goal reached: {done} reviews done",
    "home.goalNone": "No review was planned for today.",
    "home.streakOne": "Streak: 1 day",
    "home.streak": "Streak: {n} days",
    "home.streakNone": "Reach the goal to start a streak.",
    "home.streakNone.child": "Reach the goal to start a streak.",
    "home.grace": "One missed day was forgiven.",
    "home.tracks": "Your Tracks",
    "home.trackDue": "{n} to review today",
    "home.trackUpToDate": "Nothing to review today",
    "home.trackNew": "{n} not started",
    "home.trackReminder": "Next reminder: {time}",
    "home.createTrack": "Create a Track",
    "nav.settings": "Settings"
  },
  fr: {
    "app.title": "LockLearn",
    "state.loading": "Chargement de LockLearn…",
    "state.error": "Impossible de charger LockLearn.",
    "state.retry": "Réessayer",
    "state.home": "Accueil",
    "state.copyDiagnostic": "Copier le diagnostic",
    "state.diagnosticCopied": "Diagnostic copié.",
    "state.offline": "Connexion perdue. LockLearn se rafraîchira au retour de la connexion.",
    "state.protocol.title": "LockLearn a été mis à jour",
    "state.protocol.body": "Les versions du frontend et du backend ne correspondent plus. Effectuez un rechargement complet du navigateur pour charger le panneau actuel.",
    "state.protocol.reload": "Recharger",
    "state.noProfiles": "Aucun profil LockLearn n’est accessible à cet utilisateur Home Assistant.",
    "profile.mine": "Mes profils",
    "profile.shared": "Partagés avec moi",
    "profile.select": "Profil",
    "dashboard.loading": "Chargement du tableau de bord…",
    "dashboard.error": "Impossible de charger le tableau de bord.",
    "dashboard.noTracks": "Aucun parcours actif n’est disponible pour ce profil.",
    "session.leave": "Quitter la session",
    "session.stopped": "Session arrêtée. Vos réponses sont conservées.",
    "session.stopHelp": "L’arrêter conserve les réponses déjà données.",
    "session.quizOther": "Faire le quiz de « {track} »",
    "session.learnOther": "Apprendre avec « {track} »",
    "session.home": "Retour à l’accueil",
    "session.why": "Pourquoi attendre ?",
    "learn.details": "Détails et explications",
    "learn.resumeTitle": "Votre session vous attend",
    "learn.cardsLeft": "Cartes restant à découvrir dans ce parcours",
    "learn.waitingCards": "Cartes commencées en attente de leur prochaine étape",
    "learn.nextRecall": "Prochain rappel d’une carte déjà commencée",
    "learn.remindRecall": "Me prévenir pour ce rappel",
    "learn.calibrationFollowup": "Apprendre les cartes identifiées par la calibration",
    "learn.nextCard": "Carte suivante",
    "learn.continueSession": "Continuer la session",
    "learn.answerMentally": "Répondez mentalement, puis révélez la réponse.",
    "learn.cardOptions": "Note et options de la carte",
    "quiz.resumeTitle": "Votre quiz vous attend",
    "quiz.resumeCalibrationTitle": "Votre calibration vous attend",
    "quiz.nextCard": "Prochaine carte disponible pour un quiz",
    "quiz.formatFreeTextHelp": "Vous écrivez la réponse, ou la lecture d’un mot. Les cartes qui ne peuvent pas être vérifiées ainsi sont laissées de côté.",
    "quiz.nothingFits": "Aucune carte prête ne convient à ce choix. Choisissez un autre type de question.",
    "quiz.focus": "Cartes à réviser",
    "quiz.focusAll": "Toutes",
    "quiz.focus.difficult": "Difficiles",
    "quiz.focus.to_work_on": "À travailler",
    "quiz.focus.acquired": "Acquises",
    "quiz.askChoice": "Choisissez la bonne réponse",
    "quiz.askReading": "Choisissez la bonne lecture",
    "quiz.askCloze": "Complétez la phrase",
    "quiz.askType": "Écrivez la réponse",
    "quiz.askTypeIn": "Écrivez la réponse ({language})",
    "quiz.askTypeReading": "Écrivez la lecture ({script})",
    "blocker.step": "Carte déjà commencée en attente de rappel",
    "blocker.stepBody": "{n} carte(s) attendent leur prochaine étape d’apprentissage.",
    "blocker.known": "Cartes déjà connues à vérifier",
    "blocker.knownBody": "{n} carte(s) marquées comme déjà connues seront vérifiées plus tard.",
    "blocker.quota": "Limite de nouvelles cartes atteinte",
    "blocker.quotaBody": "{n} carte(s) attendent le prochain quota de nouvelles cartes.",
    "blocker.similar": "Cartes similaires espacées",
    "blocker.similarBody": "{n} carte(s) similaires sont espacées pour limiter les confusions.",
    "blocker.buried": "Cartes mises de côté temporairement",
    "blocker.buriedBody": "{n} carte(s) sont temporairement mises de côté.",
    "blocker.prerequisite": "Prérequis à apprendre d’abord",
    "blocker.prerequisiteBody": "{n} carte(s) attendent un prérequis.",
    "blocker.suspended": "Cartes suspendues",
    "blocker.suspendedBody": "{n} carte(s) sont suspendues.",
    "blocker.other": "Indisponible pour le moment",
    "blocker.otherBody": "{n} carte(s) ne sont pas disponibles pour le moment.",
    "exam.title": "Examen",
    "exam.noProfile": "Aucun profil disponible.",
    "exam.setupTitle": "Testez-vous sans aide",
    "exam.rules": "Les réponses sont définitives. Le corrigé et le score apparaissent uniquement à la fin. Un examen ne change pas votre calendrier de révision.",
    "exam.count": "Nombre de questions",
    "exam.start": "Commencer l’examen",
    "exam.resume": "Reprendre l’examen",
    "exam.seeLast": "Voir le dernier résultat",
    "exam.options": "Plus d’options",
    "exam.contentTypes": "Types de contenu",
    "exam.contentTypesHelp": "Rien de coché : tous les types sont inclus.",
    "exam.type.vocabulary": "Vocabulaire",
    "exam.type.kanji": "Kanji",
    "exam.type.grammar": "Grammaire",
    "exam.type.expression": "Expressions",
    "exam.type.sentence": "Phrases",
    "exam.direction": "Sens",
    "exam.direction.any": "Les deux",
    "exam.direction.forward": "Source → cible",
    "exam.direction.reverse": "Cible → source",
    "exam.optionCount": "Nombre de choix par question",
    "exam.pack": "Pack (identifiant, optionnel)",
    "exam.level": "Niveau (étiquette de niveau, optionnelle)",
    "exam.tags": "Étiquettes (séparées par des virgules)",
    "exam.shuffle": "Mélanger les questions",
    "exam.history": "Examens précédents",
    "exam.unfinished": "Non terminé",
    "exam.paused": "Examen en pause",
    "exam.back": "Retour",
    "exam.allAnswered": "Toutes les réponses sont enregistrées.",
    "exam.finish": "Terminer et voir le score",
    "exam.progress": "Progression de l’examen",
    "exam.noCorrection": "Pas de correction avant la fin.",
    "exam.pause": "Mettre en pause",
    "exam.score": "{correct} bonnes réponses sur {total}",
    "exam.scoreLabel": "Bonnes réponses",
    "exam.noMistake": "Aucune erreur à revoir.",
    "exam.mistakes": "Revoir mes erreurs",
    "learn.title": "Apprendre",
    "learn.track": "Parcours",
    "learn.start": "Commencer",
    "learn.resume": "Reprendre la session",
    "learn.stop": "Arrêter cette session",
    "learn.resumeHelp": "Une session est déjà en cours. « Reprendre » revient exactement aux cartes et à la position où vous vous êtes arrêté ; une nouvelle session n’est proposée que lorsqu’aucune session n’est inachevée.",
    "learn.startHelp": "« Commencer » crée une nouvelle session avec les cartes disponibles maintenant. LockLearn peut imposer un délai entre deux rappels pour éviter de mesurer uniquement la mémoire à court terme.",
    "learn.conditionsTitle": "Qu’attend LockLearn ?",
    "learn.viewCards": "Voir les cartes",
    "learn.startedCards": "Cartes déjà commencées",
    "learn.newQuotaRemaining": "Nouvelles cartes encore autorisées aujourd’hui",
    "learn.noExactTime": "LockLearn n’a pas encore d’heure exacte à afficher. Certaines cartes peuvent être temporairement bloquées par l’espacement, les limites quotidiennes ou les règles du parcours.",
    "learn.loading": "Chargement de la session d’apprentissage…",
    "learn.waiting": "Première récupération planifiée",
    "learn.waitingBody": "La réponse reste masquée jusqu’à l’échéance de cette étape d’apprentissage.",
    "learn.waitingUntil": "Disponible à",
    "learn.noTracks": "Aucun parcours actif n’est disponible pour l’apprentissage.",
    "learn.readOnly": "Ce profil est en lecture seule pour votre utilisateur Home Assistant.",
    "learn.noCardsReady": "Rien à apprendre pour le moment",
    "learn.overrideNewHelp": "Votre objectif quotidien de nouvelles cartes est atteint, mais vous pouvez choisir de continuer avec davantage de nouvelles cartes. Les cartes ratées et en réapprentissage conservent toujours leur délai obligatoire.",
    "learn.nextAvailable": "Prochaine étape prévue",
    "learn.quotaReset": "Réinitialisation du quota de nouvelles cartes",
    "learn.inAbout": "dans environ",
    "learn.continueNow": "Continuer maintenant",
    "learn.continueEarlyHelp": "Vous pouvez continuer en avance sur les étapes d’apprentissage sûres. Une carte ratée conserve toujours son temps de pause obligatoire.",
    "learn.waitingExplain": "Attendre rend le prochain rappel plus utile. Vous pouvez continuer en avance ici car il s’agit d’une étape après introduction, pas d’un nouveau test immédiat après un échec.",
    "learn.progress": "Progression de la session",
    "learn.introduction": "Nouvelle carte",
    "learn.introductionHelp": "Étudiez le contexte complet avant la première tentative de rappel.",
    "learn.reveal": "Révéler",
    "learn.idk": "Je ne sais pas",
    "learn.known": "Je savais",
    "learn.review": "À revoir",
    "learn.hint": "Indice",
    "learn.hintUsed": "Indice utilisé : il est enregistré avec votre réponse.",
    "learn.knownAlready": "Je connais déjà cette carte",
    "learn.knownPending": "Marquée comme déjà connue. LockLearn la vérifiera plus tard.",
    "learn.knownUndone": "Le marquage « déjà connue » a été annulé.",
    "learn.bulkGuardTitle": "Vous connaissez peut-être déjà une bonne partie de ce parcours",
    "learn.bulkGuardBody": "Vous avez marqué plusieurs cartes comme déjà connues dans cette session. La calibration rapide peut vous positionner plus vite sans traiter une auto-évaluation comme une preuve vérifiée.",
    "learn.bulkGuardCalibrate": "Démarrer une calibration rapide",
    "learn.bulkGuardContinue": "Continuer cette session",
    "learn.undo": "Annuler",
    "learn.quickCalibration": "Calibration rapide",
    "learn.calibrationTitle": "Calibration rapide",
    "learn.calibrationHelp": "Répondez à 20–40 questions pour estimer ce que vous connaissez déjà. LockLearn n’affiche jamais la réponse avant votre choix.",
    "learn.calibrationSize": "Nombre de questions",
    "learn.calibrationStart": "Démarrer la calibration",
    "learn.configureNotifications": "Configurer les notifications",
    "learn.cancelReminder": "Annuler le rappel",
    "learn.reminderArmed": "Rappel activé. LockLearn revérifiera la disponibilité avant de vous prévenir.",
    "learn.reminderCancelled": "Rappel annulé.",
    "learn.answerUnconfirmed": "Réponse pas encore confirmée.",
    "learn.verify": "Vérifier",
    "learn.retryAnswer": "Réessayer la réponse",
    "learn.answerApplied": "La réponse a bien été appliquée.",
    "learn.answerNotConfirmed": "La réponse n’est toujours pas confirmée. Vous pouvez réessayer sans risque.",
    "learn.suspend": "Suspendre cette carte",
    "learn.report": "Signaler cette question",
    "learn.reported": "Question signalée. Aucune pénalité SRS n’a été appliquée.",
    "learn.mnemonic": "Mnémotechnique personnel",
    "learn.mnemonicPlaceholder": "Ajouter un mnémotechnique privé pour cette carte",
    "learn.saveMnemonic": "Enregistrer le mnémotechnique",
    "learn.mnemonicSaved": "Mnémotechnique enregistré.",
    "learn.answer": "Réponse",
    "learn.feedbackIdk": "Voici la réponse. Relisez-la avant de continuer.",
    "learn.completed": "Session terminée",
    "learn.completedBody": "Cette session est terminée. Certaines cartes peuvent encore avoir des étapes d’apprentissage espacées avant qu’un quiz ne soit dû.",
    "learn.newSession": "Commencer une autre session",
    "learn.error": "Impossible de mettre à jour la session d’apprentissage.",
    "learn.reloaded": "La session a été actualisée. Le dernier état enregistré a été rechargé.",
    "learn.targetedSession": "Session ciblée sur les difficultés démarrée.",
    "quiz.title": "Quiz",
    "quiz.track": "Parcours",
    "quiz.format": "Format",
    "quiz.formatMixed": "Mixte",
    "quiz.formatMcq": "QCM",
    "quiz.formatFreeText": "Réponse à écrire",
    "quiz.formatCloze": "Texte à trous — QCM",
    "quiz.start": "Commencer le quiz",
    "quiz.resume": "Reprendre le quiz",
    "quiz.stop": "Arrêter ce quiz",
    "quiz.stopCalibration": "Arrêter cette calibration",
    "quiz.resumeHelp": "Un quiz inachevé existe déjà. « Reprendre » continue exactement ce quiz ; un nouveau quiz n’est démarré que lorsqu’aucun quiz n’est en cours.",
    "quiz.resumeCalibration": "Reprendre la calibration",
    "quiz.resumeCalibrationHelp": "Continuer la calibration inachevée avec les mêmes questions et la même progression.",
    "quiz.startHelp": "Un quiz n’est pas un re-test immédiat. LockLearn ne propose que les cartes dont l’heure de rappel est arrivée, afin de mesurer ce que vous retenez plutôt qu’une réponse encore fraîche en mémoire.",
    "quiz.startedCards": "Cartes déjà commencées",
    "quiz.readyCards": "Prêtes pour un quiz maintenant",
    "quiz.noExactTime": "LockLearn n’a pas encore d’heure future de quiz à afficher. Les cartes peuvent encore être dans leurs courtes étapes d’apprentissage ou être temporairement indisponibles.",
    "quiz.noTracks": "Aucun parcours actif n’est disponible pour le quiz.",
    "quiz.readOnly": "Ce profil est en lecture seule pour votre utilisateur Home Assistant.",
    "quiz.notReadyTitle": "Aucun quiz à faire pour le moment",
    "quiz.learnFirst": "Le quiz teste des cartes déjà apprises. Commencez par Apprendre pour introduire quelques cartes.",
    "quiz.inAbout": "dans environ",
    "quiz.progress": "Progression du quiz",
    "quiz.context": "Contexte",
    "quiz.answers": "Choix de réponse",
    "quiz.yourAnswer": "Votre réponse",
    "quiz.yourChoice": "Votre choix",
    "balance.addRow": "Ajouter une ligne",
    "balance.removeRow": "Retirer la ligne {n}",
    "balance.cell": "{name}, ligne {n}",
    "balance.totals": "Totaux",
    "balance.even": "Les deux totaux sont égaux.",
    "balance.gap": "Écart entre les totaux : {amount}",
    "balance.unread": "Chaque ligne demande un code et un seul montant, supérieur à zéro. Rien n’a été enregistré.",
    "balance.mark.amount": "montant faux",
    "balance.mark.key": "code ou côté faux",
    "balance.mark.extra": "ligne en trop",
    "balance.others": "Une autre façon de remplir ce tableau est acceptée aussi.",
    "balance.turned": "Les deux côtés sont inversés : « {left} » et « {right} ».",
    "balance.uneven": "Les deux totaux ne sont pas égaux.",
    "exercise.check": "Vérifier mes réponses",
    "exercise.hint": "Indice (encore {n})",
    "exercise.lastHint": "Dernier indice",
    "exercise.hints": "Indices utilisés",
    "exercise.unreadNumber": "Ce nombre n’est pas lisible. Rien n’a été enregistré.",
    "exercise.unread": "Cette réponse n’est pas lisible. Rien n’a été enregistré.",
    "exercise.unknownField": "Cette question demande une version plus récente de LockLearn.",
    "exercise.choose": "Choisir…",
    "exercise.moveUp": "Monter : {item}",
    "exercise.moveDown": "Descendre : {item}",
    "exercise.group": "Regrouper",
    "exercise.ungroup": "Séparer",
    "exercise.groups": "Déjà regroupés",
    "exercise.slow": "La réponse n’est pas encore confirmée. Vous pouvez la renvoyer sans risque.",
    "exercise.error": "L’exercice n’a pas pu être mis à jour.",
    "exercise.solution": "Corrigé",
    "exercise.expected": "Attendu",
    "exercise.exampleHelp": "Voici un exemple résolu. La prochaine question aura d’autres valeurs.",
    "exercise.startLabel": "Essayer avec d’autres valeurs",
    "exercise.partial": "En partie juste : {n} %",
    "exercise.wrong": "Pas encore juste : {n} %",
    "exercise.effectHold": "Presque tout est juste : cet exercice garde son niveau.",
    "exercise.effectRelearn": "Cet exercice revient aujourd’hui, sans descendre de niveau.",
    "exercise.status.correct": "Juste",
    "exercise.status.carried": "Bonne méthode : seul un résultat précédent est faux",
    "exercise.status.partial": "En partie juste",
    "exercise.status.known_mistake": "Une erreur fréquente",
    "exercise.status.wrong": "Faux",
    "exercise.status.blank": "Sans réponse",
    "exercise.status.unrecognized": "Illisible",
    "quiz.check": "Vérifier",
    "quiz.idk": "Je ne sais pas",
    "quiz.hint": "Indice",
    "quiz.hintUsed": "Indice utilisé : il est enregistré avec votre réponse.",
    "quiz.correct": "Correct",
    "quiz.wrong": "Incorrect",
    "quiz.idkFeedback": "Non rappelé",
    "quiz.unrecognized": "Réponse non reconnue",
    "quiz.correctAnswer": "Bonne réponse",
    "quiz.contrastive": "Confusion connue : comparez votre choix à la bonne réponse.",
    "quiz.continue": "Continuer",
    "quiz.showCorrection": "Afficher la correction",
    "quiz.shouldAccept": "Cette réponse devrait être acceptée",
    "quiz.report": "Signaler cette question",
    "quiz.reported": "Question signalée. Aucune pénalité SRS n’a été appliquée.",
    "quiz.reportAccepted": "Réponse signalée pour vérification. Aucun échec SRS automatique n’a été appliqué.",
    "quiz.completed": "Quiz terminé",
    "quiz.completedBody": "Cette session de quiz est terminée.",
    "quiz.newSession": "Commencer un autre quiz",
    "quiz.invalidQuestion": "Cette question de quiz ne peut pas être affichée de façon sûre.",
    "quiz.error": "Impossible de mettre à jour le quiz.",
    "quiz.reloaded": "Le quiz a été actualisé. Le dernier état enregistré a été rechargé.",
    "quiz.remindMe": "Me prévenir quand un quiz sera prêt",
    "quiz.configureNotifications": "Configurer les notifications",
    "quiz.cancelReminder": "Annuler le rappel",
    "quiz.reminderArmed": "Rappel activé. LockLearn revérifiera la disponibilité avant de vous prévenir.",
    "quiz.reminderCancelled": "Rappel annulé.",
    "quiz.answerUnconfirmed": "Réponse pas encore confirmée.",
    "quiz.verify": "Vérifier",
    "quiz.retryAnswer": "Réessayer la réponse",
    "quiz.answerApplied": "La réponse a bien été appliquée.",
    "quiz.answerNotConfirmed": "La réponse n’est toujours pas confirmée. Vous pouvez réessayer sans risque.",
    "quiz.calibrationStarted": "Calibration rapide démarrée. Les réponses restent cachées jusqu’à votre choix.",
    "quiz.calibrationCompleted": "Calibration terminée",
    "quiz.calibrationCompletedBody": "Les réponses vérifiées sont entrées dans les révisions ; les cartes non connues restent à apprendre.",
    "quiz.calibrationKnown": "Connues après récupération vérifiée",
    "quiz.calibrationNeedsLearning": "Restent à apprendre",
    "quiz.learnRemaining": "Apprendre les cartes restantes",
    "manage.profiles": "Profils",
    "manage.tracks": "Parcours",
    "manage.packs": "Packs",
    "form.failed": "Non enregistré",
    "manage.roleOwner": "Propriétaire",
    "manage.roleEditor": "Éditeur",
    "manage.roleViewer": "Lecteur",
    "manage.presetStandard": "Standard",
    "manage.presetChild": "Enfant",
    "manage.presetIntensive": "Intensif",
    "manage.presetCustom": "Personnalisé",
    "manage.deleteProfileHelp": "Archiver garde tout et arrête les rappels. Supprimer efface la progression pour toujours.",
    "manage.mainTrack": "Parcours principal",
    "manage.mainTrackHelp": "Proposé en premier sur l’accueil, il reçoit plus de rappels quand plusieurs parcours se les partagent.",
    "manage.contentAmount": "Quantité de chaque type de contenu",
    "manage.weightNever": "Aucun",
    "manage.weightLess": "Moins",
    "manage.weightNormal": "Normal",
    "manage.weightMore": "Plus",
    "manage.weightCustom": "Personnalisé ({n})",
    "manage.type.vocabulary": "Vocabulaire",
    "manage.type.kanji": "Kanji",
    "manage.type.grammar": "Grammaire",
    "manage.type.expression": "Expressions",
    "manage.type.sentence": "Phrases",
    "manage.type.conjugation": "Conjugaison",
    "manage.type.culture": "Culture",
    "manage.type.custom": "Autre contenu",
    "manage.type.notion": "Notions",
    "manage.type.exercise": "Exercices",
    "manage.privatePack": "Privé",
    "manage.studyLanguage": "Langue du contenu",
    "manage.reminders": "Rappels de ce parcours",
    "manage.remindersHelp": "Les heures et la limite par jour se choisissent pour tout le profil, dans les réglages.",
    "manage.packSize": "Version {version} · {items} éléments · {cards} cartes",
    "manage.packDiffCounts": "{added} ajoutés, {removed} retirés, {changed} modifiés",
    "manage.deviceOn": "Reçoit les rappels",
    "manage.deviceOff": "En pause",
    "manage.lockscreenPublic": "Tout afficher",
    "manage.lockscreenPrivate": "Masquer le contenu",
    "manage.lockscreenSecret": "Ne rien afficher",
    "manage.settingsHelp": "Limites et horaires pour tous les parcours de ce profil. « Mon apprentissage » peut les choisir pour vous.",
    "manage.learningHelp": "Quelques questions sur les envies et les habitudes choisissent la plupart des réglages.",
    "manage.openLearning": "Ouvrir Mon apprentissage",
    "datasets.details": "Détails",
    "datasets.stateError": "Problème",
    "datasets.stateUpdate": "Mise à jour disponible",
    "datasets.stateInstalled": "Installé",
    "datasets.stateAvailable": "Non installé",
    "datasets.stateUnknown": "État inconnu",
    "manage.settings": "Réglages",
    "manage.role": "Rôle",
    "manage.preset": "Préréglage",
    "manage.timezone": "Fuseau horaire",
    "manage.status": "Statut",
    "manage.readOnly": "Ce profil est en lecture seule pour votre rôle.",
    "manage.name": "Nom",
    "manage.active": "Actif",
    "manage.archived": "Archivé",
    "manage.paused": "En pause",
    "manage.save": "Enregistrer",
    "manage.saved": "Enregistré.",
    "manage.sharing": "Partage",
    "manage.sharingHelp": "Un autre utilisateur de Home Assistant peut utiliser ce profil. Un lecteur peut le consulter ; un éditeur peut aussi apprendre et modifier les parcours ; un propriétaire peut aussi gérer le profil, le partage et les rappels.",
    "manage.confirmRemoveMember": "Retirer cet utilisateur Home Assistant du profil ?",
    "manage.none": "Aucun",
    "manage.remove": "Retirer",
    "manage.user": "Utilisateur Home Assistant",
    "manage.share": "Partager",
    "manage.createProfile": "Créer un profil",
    "manage.importProfile": "Importer des profils",
    "manage.importHelp": "Chaque fichier d’export LockLearn (.zip) devient un nouveau profil. Vos autres profils ne changent pas.",
    "manage.importFiles": "Fichiers",
    "manage.importAction": "Importer",
    "manage.imported": "Import terminé. Choisissez le nouveau profil en haut de l’écran.",
    "manage.created": "Créé.",
    "manage.create": "Créer",
    "manage.noTracks": "Aucun parcours n’est configuré pour ce profil.",
    "manage.packVersion": "Version du contenu",
    "manage.plan": "Objectif & rythme d’apprentissage",
    "manage.planHelp": "Facultatif. Cette section sert à choisir à quelle vitesse ce parcours introduit de nouvelles cartes et à estimer la charge de révisions à venir. Elle ne programme pas une session précise.",
    "manage.planPreviewHelp": "Prévisualiser calcule seulement une estimation : rien n’est enregistré. Appliquez le plan uniquement si la charge vous convient.",
    "manage.basicPlan": "Rythme principal",
    "manage.advancedPlan": "Plus d’options",
    "manage.newPerDayHelp": "Nombre maximum de cartes jamais vues que LockLearn peut introduire dans une journée.",
    "manage.reviewsPerDayHelp": "Un plafond pour les révisions prévues. Les étapes d’apprentissage déjà commencées peuvent s’y ajouter.",
    "manage.targetDateHelp": "Date facultative à laquelle vous aimeriez atteindre la couverture choisie. Laissez vide si vous souhaitez seulement fixer un rythme quotidien.",
    "manage.coverageHelp": "Part du parcours commencée à la date cible.",
    "manage.notificationTeasersHelp": "La plupart des nouvelles cartes sont présentées dans le panneau.",
    "manage.previewFailed": "Impossible de calculer la prévision pour ce parcours.",
    "manage.forecastCurrent": "État actuel du parcours",
    "manage.selectedCards": "Cartes dans ce parcours",
    "manage.introducedCards": "Cartes déjà commencées",
    "manage.targetCards": "Cartes incluses dans l’objectif",
    "manage.dueNow": "Révisions dues maintenant",
    "manage.plannedNew": "Nouvelles cartes prévues / jour",
    "manage.forecastZeroWarning": "Ce parcours indique actuellement zéro carte sélectionnée : une prévision de charge utile est donc impossible. C’est anormal si l’onglet Apprendre peut déjà proposer des cartes.",
    "manage.forecastMethod": "Comment cette estimation est calculée",
    "manage.forecastMethodHelp": "La prévision est une estimation, pas une promesse. Elle utilise le nombre actuel de cartes du parcours, vos plafonds quotidiens et les intervalles de révision V1. Les erreurs futures, le réapprentissage et les cartes difficiles peuvent augmenter la charge réelle.",
    "manage.warningTargetDate": "La date cible demanderait plus de nouvelles cartes par jour que le plafond configuré.",
    "manage.warningReviews3Weeks": "La charge estimée de révisions dans trois semaines dépasse le plafond quotidien.",
    "manage.warningReviews3Months": "La charge estimée de révisions dans trois mois dépasse le plafond quotidien.",
    "manage.warningDueBacklog": "Les révisions déjà dues dépassent le plafond quotidien.",
    "manage.advancedTrackSettings": "Affiner",
    "manage.dangerZone": "Archiver ou supprimer",
    "manage.deleteSection": "Supprimer",
    "manage.deleteTrack": "Supprimer ce parcours…",
    "manage.deleteTrackHelp": "Supprimer un parcours efface ses réglages et sa progression propres. Le pack et le dataset installés ne sont pas supprimés.",
    "manage.confirmDeleteTrack": "Êtes-vous sûr de vouloir supprimer définitivement le parcours",
    "manage.trackDeleted": "Parcours supprimé.",
    "manage.archiveProfile": "Archiver le profil",
    "manage.confirmArchiveProfile": "Archiver ce profil et arrêter ses rappels ?",
    "manage.archivedNotice": "Profil archivé.",
    "manage.deletePermanently": "Supprimer définitivement",
    "manage.confirmDeletePermanently": "La suppression définitive efface les données privées LockLearn. Saisissez exactement :",
    "manage.deleted": "Supprimé définitivement.",
    "manage.createTrack": "Créer un parcours",
    "manage.noPacks": "Aucun pack n’est installé.",
    "manage.noPackDirections": "Ce pack ne propose aucune paire de langues utilisable.",
    "manage.pack": "Pack",
    "manage.sourceLanguage": "Langue de départ",
    "manage.targetLanguage": "Langue d’arrivée",
    "manage.newPerDay": "Nouvelles cartes par jour",
    "manage.reviewsPerDay": "Révisions par jour, au maximum",
    "manage.notificationTeasers": "Nouvelles cartes montrées en rappel, par jour",
    "manage.targetDate": "Date cible",
    "manage.coverage": "Part du parcours à atteindre (1 = tout)",
    "manage.preview": "Prévisualiser",
    "manage.forecast": "Prévision de charge",
    "manage.cardsRemaining": "Cartes restantes",
    "manage.requiredNew": "Nouvelles requises / jour",
    "manage.reviews3Weeks": "Révisions / jour à 3 semaines",
    "manage.reviews3Months": "Révisions / jour à 3 mois",
    "manage.notifications3Weeks": "Notifications / jour à 3 semaines",
    "manage.sessionLoad3Weeks": "Cartes en session / jour à 3 semaines",
    "manage.applyPlan": "Appliquer ce plan",
    "manage.packUpdates": "Mises à jour de pack",
    "manage.noPackUpdates": "Aucune autre version n’est disponible pour ces parcours.",
    "manage.packDiff": "Ce que change la nouvelle version",
    "manage.integrate": "Intégrer la mise à jour",
    "manage.packIntegrated": "Mise à jour du pack intégrée.",
    "manage.profileSettings": "Réglages du profil",
    "manage.sessionLength": "Cartes par session",
    "manage.pushBudget": "Rappels par jour, au maximum",
    "manage.readingAid": "Lecture des mots japonais",
    "manage.readingAid.auto": "Kana et rōmaji, puis kana seuls",
    "manage.readingAid.both": "Kana et rōmaji, toujours",
    "manage.readingAid.kana": "Kana seuls",
    "manage.readingAid.romaji": "Rōmaji seuls",
    "manage.readingAidHelp": "Le premier choix retire les rōmaji d’un mot quand ses kana sont sus par cœur et lus rapidement. Ils reviennent en cas d’oubli. Les cartes de kana du pack de départ servent à le savoir.",
    "manage.learningNotifications": "Rappels pour apprendre, par jour",
    "manage.quizNotifications": "Rappels de quiz, par jour",
    "manage.notificationTargets": "Appareils qui les reçoivent",
    "manage.notificationTargetsHelp": "Sans choix, tous les appareils actifs du profil.",
    "manage.noNotificationTargets": "Aucun appareil ne reçoit encore les rappels de ce profil.",
    "manage.notificationTargetSettings": "Appareils pour les rappels",
    "manage.notificationTargetSettingsHelp": "Les téléphones et tablettes qui ont l’application Home Assistant peuvent recevoir les rappels.",
    "manage.advancedTargetSettings": "Plus d’options",
    "manage.availableNotificationDevice": "Appareil disponible",
    "manage.noAvailableNotificationDevices": "Aucun autre appareil avec l’application Home Assistant n’a été trouvé.",
    "manage.addNotificationTarget": "Ajouter l’appareil",
    "manage.notificationTargetCreated": "Appareil ajouté.",
    "manage.notificationTargetUpdated": "Appareil mis à jour.",
    "manage.testNotification": "Tester la notification",
    "manage.notificationTestSent": "Notification de test envoyée.",
    "manage.routeUnavailable": "injoignable pour le moment",
    "manage.lockscreenVisibility": "Sur l’écran verrouillé",
    "manage.minimumGapSeconds": "Temps minimum entre deux rappels (secondes)",
    "manage.maximumPerHour": "Rappels par heure, au maximum",
    "manage.targetPushBudget": "Rappels par jour sur cet appareil, au maximum",
    "manage.targetEnabled": "Reçoit les rappels",
    "manage.sharedDevice": "Utilisé par plusieurs personnes",
    "manage.activeStart": "Rappels à partir de",
    "manage.activeEnd": "Rappels jusqu’à",
    "manage.notifications3Months": "Notifications / jour à 3 mois",
    "manage.sessionLoad3Months": "Cartes en session / jour à 3 mois",
    "manage.quietStart": "Silence à partir de",
    "manage.quietEnd": "Silence jusqu’à",
    "datasets.title": "Sources & licences",
    "datasets.intro": "D’où vient le contenu, sous quelles licences, et ses mises à jour.",
    "datasets.adminOnly": "Seul un administrateur de Home Assistant peut mettre à jour le contenu.",
    "datasets.check": "Vérifier les mises à jour",
    "datasets.refreshed": "La liste des mises à jour est à jour.",
    "datasets.installed": "Le contenu est installé et utilisé.",
    "datasets.loading": "Chargement…",
    "datasets.empty": "Aucun contenu officiel n’est disponible.",
    "datasets.availableVersion": "Version disponible",
    "datasets.sourceAge": "Âge des sources",
    "datasets.days": "jours",
    "datasets.disk": "Espace disque",
    "datasets.builtAt": "Construit le",
    "datasets.stale": "Sources à rafraîchir",
    "datasets.changelog": "Nouveautés",
    "datasets.strokes": "Ordre des traits des caractères",
    "datasets.strokesBody": "{n} caractères, version {release}. Les courbes ont été simplifiées pour LockLearn.",
    "datasets.pictures": "Images des mots",
    "datasets.picturesBody": "{n} pictogrammes, version {release}. Les dessins ont été convertis en petites images pour LockLearn.",
    "datasets.release": "À propos de cette version",
    "datasets.install": "Installer",
    "datasets.update": "Mettre à jour",
    "datasets.sources": "Sources & attribution",
    "datasets.noSources": "Aucune source n’est enregistrée pour ce contenu.",
    "datasets.upstream": "Version",
    "datasets.records": "éléments",
    "datasets.modified": "modifiés",
    "datasets.sourcePage": "Site de la source",
    "datasets.showAttributions": "Voir les attributions individuelles",
    "datasets.hideAttributions": "Masquer les attributions individuelles",
    "datasets.individualAttributions": "Attributions individuelles",
    "datasets.loadMore": "Afficher la suite",
    "datasets.licenses": "Licences",
    "datasets.noLicenses": "Aucune licence n’est enregistrée pour ce contenu.",
    "datasets.attributionRequired": "attribution requise",
    "datasets.attributionOptional": "attribution non requise",
    "datasets.commercialAllowed": "usage commercial autorisé",
    "datasets.commercialBlocked": "usage commercial interdit",
    "datasets.shareAlike": "partage dans les mêmes conditions",
    "datasets.licensePage": "Texte de la licence",
    "stats.title": "Progression",
    "stats.track": "Parcours",
    "stats.allTracks": "Tous les parcours actifs",
    "stats.loading": "Chargement de la progression…",
    "stats.dueToday": "à revoir aujourd’hui",
    "stats.forecast": "Révisions prévues sur 7 jours",
    "stats.forecastNone": "Aucune révision n’est encore prévue.",
    "stats.forecastExplain": "Seules les révisions déjà programmées sont comptées. Chaque réponse peut en ajouter ou en déplacer.",
    "stats.dayValue": "{day} : {value}",
    "stats.cardOne": "{n} carte",
    "stats.cardMany": "{n} cartes",
    "stats.verifiedAccuracy": "Précision vérifiée",
    "stats.recalls": "{correct} justes sur les {total} derniers rappels vérifiés",
    "stats.recallsOne": "{correct} juste sur 1 rappel vérifié",
    "stats.partly": "Exercices en partie justes : {n}. Chacun compte pour son score.",
    "stats.noRecall": "Aucun rappel vérifié pour le moment. Ce chiffre apparaît après une première révision en quiz.",
    "stats.fewRecalls": "Encore peu de rappels : ce chiffre peut beaucoup changer.",
    "stats.exposureExplain": "Seules les réponses vérifiées par LockLearn comptent ici. Voir une carte, ou dire qu’on la connaît, ne compte pas.",
    "stats.states": "Où en sont les cartes",
    "stats.statesOne": "Où en est la carte ({n})",
    "stats.statesMany": "Où en sont les {n} cartes",
    "stats.noCards": "Aucune carte ici pour le moment.",
    "stats.statesHelpTitle": "Que veulent dire ces mots ?",
    "stats.statesHelp": "Apprentissage : étapes courtes, sur quelques minutes ou quelques jours. Révision : rappels de plus en plus espacés. À réapprendre : un rappel vérifié a été raté. Difficiles : ratées à plusieurs reprises.",
    "stats.stateNew": "Nouvelles",
    "stats.stateLearning": "Apprentissage",
    "stats.stateReview": "Révision",
    "stats.stateRelearning": "À réapprendre",
    "stats.stateLeech": "Difficiles",
    "stats.recentActivity": "Les {n} derniers jours",
    "stats.noActivity": "Aucune activité sur ces jours.",
    "stats.verifiedRetrievals": "Rappels vérifiés",
    "stats.exposures": "Réponses seulement vues",
    "stats.total": "{n} au total",
    "stats.dailyTable": "Tableau jour par jour",
    "stats.date": "Date",
    "stats.correct": "Justes",
    "stats.wrong": "Fausses ou inconnues",
    "stats.new": "Nouvelles cartes",
    "stats.reviewed": "Révisées",
    "stats.relearning": "À réapprendre",
    "stats.difficulties": "Cartes difficiles",
    "stats.noDifficulties": "Aucune carte difficile pour le moment.",
    "stats.removedText": "N’est plus dans le contenu",
    "stats.missedOne": "ratée {n} fois",
    "stats.missedMany": "ratée {n} fois",
    "stats.foundOne": "trouvée {n} fois",
    "stats.foundMany": "trouvée {n} fois",
    "stats.cardOptions": "Aide-mémoire et options",
    "stats.personalMnemonic": "Aide-mémoire personnel",
    "stats.createMnemonic": "Enregistrer l’aide-mémoire",
    "stats.updateMnemonic": "Modifier l’aide-mémoire",
    "stats.mnemonicSaved": "Aide-mémoire enregistré.",
    "stats.targetedSession": "Revoir les cartes difficiles",
    "stats.targetedSessionTrack": "Revoir les cartes difficiles : {track}",
    "stats.reactivate": "Remettre en révision normale",
    "stats.reactivateConfirm": "Ne plus traiter cette carte comme difficile et la remettre en révision normale ?",
    "stats.reactivated": "La carte est de nouveau en révision normale.",
    "stats.readOnlyDifficulty": "Ce profil partagé est en lecture seule : les cartes sont visibles, mais pas modifiables.",
    "stats.showMore": "Afficher {n} de plus",
    "stats.confusions": "Souvent confondues",
    "stats.confusedWith": "confondu avec",
    "stats.timesOne": "{n} fois",
    "stats.timesMany": "{n} fois",
    "stats.moreFigures": "Plus de chiffres",
    "stats.calibration": "Cru connu, puis vérifié",
    "stats.calibrationExplain": "Chaque carte compte une fois, à partir du moment où elle a été déclarée connue, et est comparée au premier rappel vérifié qui a suivi.",
    "stats.declaredKnown": "Déclarées connues",
    "stats.verifiedLater": "Vérifiées ensuite",
    "stats.verifiedCorrectLater": "Justes à la vérification",
    "stats.verifiedWrongLater": "Fausses ou inconnues à la vérification",
    "stats.awaitingVerification": "Pas encore vérifiées",
    "stats.calibrationAccuracy": "Précision à la vérification",
    "stats.mastery": "Estimation de maîtrise",
    "stats.masteryExplain": "Une estimation secondaire, qui baisse avec le temps. Elle ne remplace ni les dates de révision ni les rappels vérifiés.",
    "stats.latestRetention": "Dernier rappel vérifié",
    "stats.retained": "Retenu",
    "stats.notRetained": "Non retenu",
    "form.dirty": "Modifications non enregistrées",
    "form.save": "Enregistrer les modifications",
    "form.cancel": "Annuler les modifications",
    "form.saving": "Enregistrement…",
    "form.saved": "Modifications enregistrées ✓",
    "form.navigationTitle": "Des modifications ne sont pas enregistrées",
    "form.navigationBody": "Certaines modifications du parcours ne sont pas encore enregistrées.",
    "form.saveAndLeave": "Enregistrer et quitter",
    "form.leaveWithoutSaving": "Quitter sans enregistrer",
    "form.stay": "Rester",
    "common.close": "Fermer",
    "common.loading": "Chargement…",
    "cards.concernedTitle": "Cartes concernées",
    "cards.noneConcerned": "Aucune carte ne correspond actuellement à cette attente.",
    "cards.learnInstead": "Remettre à apprendre",
    "cards.reactivate": "Réactiver",
    "scheme.label": "Apparence",
    "scheme.auto": "Comme l’appareil",
    "scheme.light": "Clair",
    "scheme.dark": "Sombre",
    "nav.home": "Accueil",
    "nav.review": "Réviser",
    "nav.play": "Jouer",
    "nav.progress": "Progression",
    "nav.main": "Navigation principale",
    "nav.reviewModes": "Façons de réviser",
    "nav.manage": "Gérer",
    "nav.haMenu": "Ouvrir le menu de Home Assistant",
    "app.updateReady": "Une nouvelle version de LockLearn est prête.",
    "app.updateNow": "Recharger",
    "app.signOut": "Se déconnecter de cet appareil",
    "play.learn": "Aller à Apprendre",
    "play.review": "Réviser pour de vrai ({n})",
    "play.replay": "Revoir ces cartes",
    "play.replayHelp": "Entraînement seulement : ces cartes reviendront dans vos révisions le jour prévu.",
    "play.reviewHelp": "Une vraie révision compte, et ne prend que les cartes prévues aujourd’hui.",
    "play.streak": "Série de {n} !",
    "replay.left": "Cartes restantes : {n}",
    "replay.show": "Voir la réponse",
    "replay.known": "Je savais",
    "replay.again": "Encore une fois",
    "replay.done": "Toutes retrouvées !",
    "replay.back": "Retour",
    "quiz.perfect": "Aucune erreur !",
    "play.empty": "Pas encore de carte pour jouer",
    "play.emptyBody": "Les jeux utilisent les cartes que vous avez déjà vues. Apprenez-en quelques-unes, puis revenez.",
    "play.pace": "Rythme",
    "play.timed": "Vif, contre la montre",
    "play.sprint": "Sprint, 20 bonnes réponses",
    "play.bestTime": "Meilleur temps : {time}",
    "play.calm": "Tranquille, sans chrono",
    "play.neverCounts": "Les jeux sont un entraînement : ils ne changent jamais vos révisions. Les records restent sur cet appareil.",
    "play.needsMore": "Découvrez encore quelques cartes pour débloquer ce jeu.",
    "play.best": "Meilleur score : {n}",
    "play.start": "Jouer",
    "play.stop": "Arrêter",
    "play.score": "Score : {n}",
    "play.lights": "Lumières restantes : {n}",
    "play.right": "Juste",
    "play.player": "Joueur {n} : {points}",
    "play.over": "Partie terminée",
    "play.record": "Nouveau record !",
    "play.winner": "Le joueur {n} gagne !",
    "play.draw": "Égalité !",
    "play.again": "Rejouer",
    "play.others": "Autres jeux",
    "play.missed": "À revoir",
    "play.karuta.name": "Karuta",
    "play.karuta.body": "Une lecture est appelée : attrapez la bonne carte sur le tapis.",
    "play.karuta.ask": "Cartes sur le tapis",
    "play.karuta.duel": "À deux",
    "play.pictures.name": "Images",
    "play.pictures.body": "Une image apparaît : attrapez le mot qui la dit.",
    "play.pictures.ask": "Mots sur le tapis",
    "play.twins.name": "Jumeaux",
    "play.twins.body": "Deux signes qui se ressemblent. Un seul est le bon.",
    "play.twins.ask": "Quel est le bon signe ?",
    "play.typing.name": "Frappe",
    "play.typing.body": "Un signe apparaît : tapez sa lecture. Tous les claviers conviennent.",
    "play.typing.ask": "Comment se lit-il ?",
    "play.typing.show": "Montrez-moi",
    "play.calligraphy.name": "Calligraphe",
    "play.calligraphy.body": "Dessinez des caractères, avec le modèle ou de mémoire.",
    "play.homeTitle": "Une petite partie ?",
    "play.homeBody": "Karuta, Jumeaux ou Frappe, avec les cartes que vous connaissez.",
    "nav.learn": "Apprendre",
    "nav.quiz": "Quiz",
    "nav.exam": "Examen",
    "nav.draw": "Écriture",
    "draw.title": "Écriture",
    "draw.ready": "Que voulez-vous écrire ?",
    "draw.nothing": "Aucun caractère de ce parcours ne peut encore être dessiné.",
    "draw.mode": "Comment",
    "draw.guided": "Avec le modèle",
    "draw.memory": "De mémoire",
    "draw.start": "Commencer à écrire",
    "draw.neverCounts": "L’écriture est un entraînement : elle ne change jamais vos révisions.",
    "draw.seen": "Déjà vus",
    "draw.toDiscover": "À découvrir",
    "draw.one": "Dessiner {character}",
    "draw.progress": "Progression de l’écriture",
    "draw.skip": "Passer",
    "draw.next": "Suivant",
    "draw.finish": "Terminer",
    "draw.askGuided": "Suivez les traits",
    "draw.askMemory": "Dessinez le caractère manquant",
    "draw.script.Hira": "Hiragana",
    "draw.script.Kana": "Katakana",
    "draw.script.Hani": "Kanji",
    "draw.guidedHelp": "Partez du point et suivez la flèche.",
    "draw.memoryHelp": "Tracez tous les traits, puis vérifiez.",
    "draw.tryAgain": "Recommencez ce trait.",
    "draw.showOrder": "Montrer l’ordre",
    "draw.check": "Vérifier",
    "draw.again": "Recommencer",
    "draw.stroke": "Trait {n}",
    "draw.expectedStroke": "Trait attendu {n}",
    "draw.grade.A": "Excellent",
    "draw.grade.B": "Bien joué",
    "draw.grade.C": "Presque",
    "draw.grade.D": "Encore un essai",
    "draw.end": "Bravo, c’est fini",
    "draw.endNothing": "Rien de dessiné cette fois",
    "draw.redo": "Réécrire ces {n}",
    "draw.back": "Choisir d’autres caractères",
    "draw.learnToWrite": "Apprendre à l’écrire",
    "draw.which": "Caractère",
    "draw.homeTitle": "Écrire un peu",
    "draw.homeBody": "Quelques caractères à dessiner, à votre rythme.",
    "draw.homeAction": "Aller à l’écriture",
    "nav.profiles": "Profils",
    "nav.tracks": "Parcours",
    "nav.packs": "Packs",
    "nav.sources": "Sources & licences",
    "nav.learning": "Mon apprentissage",
    "orientation.inviteTitle": "Adapter LockLearn à vous",
    "orientation.inviteTitle.child": "Dis-nous ce que tu aimes !",
    "orientation.intro": "Quelques questions sur vos envies et vos goûts, en une minute environ. LockLearn propose ensuite des réglages qui vous conviennent.",
    "orientation.intro.child": "Réponds à quelques questions pour que LockLearn te ressemble. Il n’y a pas de mauvaise réponse.",
    "orientation.introDetail": "Vous pouvez passer une question. Chaque changement vous est montré avant d’être fait.",
    "orientation.start": "Commencer les questions",
    "orientation.notNow": "Plus tard",
    "orientation.readOnly": "Seul un propriétaire de ce profil peut changer ces réponses.",
    "orientation.next": "Continuer",
    "orientation.skip": "Passer",
    "orientation.back": "Retour",
    "orientation.skipHelp": "Si vous passez, les réglages liés à cette question restent tels quels.",
    "orientation.skipHelp.child": "Tu peux passer une question si tu ne sais pas.",
    "orientation.progress": "Question {step} sur {total}",
    "orientation.skipped": "Pas de réponse : réglages laissés tels quels",
    "orientation.change": "Changer",
    "orientation.answer": "Répondre",
    "orientation.again": "Refaire toutes les questions",
    "orientation.progressSafe": "Votre progression et votre historique ne changent jamais ici.",
    "orientation.reviewTitle": "Ce que cela change",
    "orientation.reviewBody": "Chaque réglage est placé sous la réponse dont il vient. Rien ne change avant que vous appliquiez.",
    "orientation.nothing": "Aucun réglage ne change.",
    "orientation.apply": "Appliquer",
    "orientation.cancel": "Annuler",
    "orientation.applied": "Vos choix sont appliqués.",
    "orientation.unchanged": "(comme maintenant)",
    "orientation.before": "(avant : {value})",
    "orientation.kept": "Vous l’avez choisi vous-même, donc cela reste : {value}.",
    "orientation.replace": "Remplacer par : {value}",
    "orientation.byHand": "Modifié par vous",
    "orientation.soon": "Bientôt",
    "orientation.soonBody": "Ces choix sont gardés. Ils serviront dès que LockLearn proposera ces fonctions.",
    "orientation.updateAvailable": "Les réglages proposés ont été améliorés depuis vos réponses. Rien n’a changé pour vous.",
    "orientation.seeUpdate": "Voir la nouvelle proposition",
    "orientation.levelTest": "Faire le test de niveau",
    "orientation.levelTestHelp": "Le test de niveau repère les cartes que vous connaissez déjà, pour ne pas repartir de zéro.",
    "orientation.levelTestHelp.child": "Un petit test trouve ce que tu sais déjà, pour ne pas repartir de zéro.",
    "orientation.reminderHelp": "Les rappels ont besoin d’un téléphone ou d’une tablette enregistré dans Réglages. Un parcours où vous avez choisi votre propre nombre le garde.",
    "orientation.exam": "Votre examen",
    "orientation.examDays": "encore {n} jours",
    "orientation.examDay": "encore 1 jour",
    "orientation.examPast": "cette date est passée",
    "orientation.examReady": "toutes les cartes sont commencées",
    "orientation.examPace": "{needed} nouvelles cartes par jour suffisent, et vous en autorisez {allowed}",
    "orientation.examTooFast": "il faudrait {needed} nouvelles cartes par jour, mais vous en autorisez {allowed}",
    "orientation.name.reading_first": "Votre priorité : lire d’abord.",
    "orientation.name.reading_and_writing": "Votre priorité : lire et écrire.",
    "orientation.name.exam_preparation": "Votre priorité : préparer un examen.",
    "orientation.name.discovery": "Votre priorité : découvrir à votre rythme.",
    "orientation.q.goal": "Que voulez-vous savoir faire dans trois mois ?",
    "orientation.q.goal.child": "Qu’est-ce que tu as envie de faire ?",
    "orientation.a.goal.read": "Lire et comprendre",
    "orientation.a.goal.read.child": "Lire des mots et des histoires",
    "orientation.a.goal.write": "Lire, et aussi écrire à la main",
    "orientation.a.goal.write.child": "Lire, et dessiner les lettres",
    "orientation.a.goal.exam": "Réussir un examen",
    "orientation.a.goal.explore": "Découvrir, sans but précis",
    "orientation.a.goal.explore.child": "Découvrir de nouvelles choses",
    "orientation.q.exam_date": "Quand a lieu votre examen ?",
    "orientation.q.time": "Combien de temps avez-vous un jour normal ?",
    "orientation.q.time.child": "Combien de temps aimes-tu apprendre chaque jour ?",
    "orientation.a.time.short": "Environ 5 minutes",
    "orientation.a.time.short.child": "Un petit moment",
    "orientation.a.time.medium": "Environ 15 minutes",
    "orientation.a.time.medium.child": "Un bon moment",
    "orientation.a.time.long": "30 minutes ou plus",
    "orientation.a.time.long.child": "Un long moment",
    "orientation.q.play": "Aimez-vous apprendre en jouant ?",
    "orientation.q.play.child": "Aimes-tu apprendre avec des jeux ?",
    "orientation.a.play.yes": "Oui, beaucoup",
    "orientation.a.play.sometimes": "De temps en temps",
    "orientation.a.play.no": "Non, pas vraiment",
    "orientation.q.level": "Où en êtes-vous déjà ?",
    "orientation.q.level.child": "Est-ce que tu en connais déjà un peu ?",
    "orientation.a.level.beginner": "Je débute",
    "orientation.a.level.beginner.child": "Non, c’est nouveau pour moi",
    "orientation.a.level.basics": "J’ai des bases",
    "orientation.a.level.basics.child": "Oui, un peu",
    "orientation.a.level.comfortable": "Je suis déjà à l’aise",
    "orientation.a.level.comfortable.child": "Oui, beaucoup",
    "orientation.q.answer_mode": "Comment préférez-vous répondre ?",
    "orientation.a.answer_mode.choose": "Choisir parmi plusieurs réponses",
    "orientation.a.answer_mode.type": "Écrire la réponse moi-même",
    "orientation.a.answer_mode.mix": "Un mélange des deux",
    "orientation.q.reminder_time": "Quand voulez-vous un rappel ?",
    "orientation.a.reminder_time.morning": "Le matin",
    "orientation.a.reminder_time.day": "En journée",
    "orientation.a.reminder_time.evening": "Le soir",
    "orientation.a.reminder_time.never": "Jamais",
    "orientation.q.reminder_amount": "À quel point ?",
    "orientation.a.reminder_amount.light": "Discret : une fois par jour",
    "orientation.a.reminder_amount.regular": "Régulier : trois fois par jour",
    "orientation.a.reminder_amount.sustained": "Soutenu : cinq fois par jour",
    "orientation.effect.none": "non défini",
    "orientation.effect.newCard": "1 nouvelle carte par jour",
    "orientation.effect.newCards": "{n} nouvelles cartes par jour",
    "orientation.effect.sessionCard": "sessions de 1 carte",
    "orientation.effect.sessionCards": "sessions de {n} cartes",
    "orientation.effect.noReminder": "aucun rappel",
    "orientation.effect.reminder": "1 rappel par jour au maximum",
    "orientation.effect.reminders": "{n} rappels par jour au maximum",
    "orientation.effect.window": "rappels entre {start} et {end}",
    "orientation.effect.quiet": "silence de {start} à {end}",
    "orientation.effect.notice": "une pause est proposée après {n} minutes",
    "orientation.effect.examDate": "date visée : {date}",
    "orientation.effect.noExamDate": "pas de date d’examen",
    "orientation.effect.writing_cards.true": "cartes d’écriture activées",
    "orientation.effect.writing_cards.false": "pas de cartes d’écriture",
    "orientation.effect.guided_drawing.featured": "dessin guidé souvent proposé",
    "orientation.effect.guided_drawing.available": "dessin guidé disponible à la demande",
    "orientation.effect.games_on_home.featured": "jeux mis en avant sur l’accueil",
    "orientation.effect.games_on_home.listed": "jeux présents sur l’accueil",
    "orientation.effect.games_on_home.hidden": "pas de jeux sur l’accueil ; ils restent dans Jouer",
    "orientation.effect.quiz_format.mcq": "quiz à choix",
    "orientation.effect.quiz_format.free_text": "quiz à réponse écrite",
    "orientation.effect.quiz_format.mixed": "quiz mélangeant les deux",
    "home.resume": "Reprendre là où vous en étiez",
    "home.resumeAction": "Reprendre",
    "home.stop": "Arrêter cette session",
    "home.stop.child": "J’arrête celle-ci",
    "home.reviewOne": "1 carte est prête à réviser",
    "home.review": "{n} cartes sont prêtes à réviser",
    "home.review.child": "{n} cartes t’attendent",
    "home.reviewAction": "Commencer la révision",
    "home.reviewAction.child": "C’est parti",
    "home.learnOne": "1 carte est prête à apprendre",
    "home.learn": "{n} cartes sont prêtes à apprendre",
    "home.learnAction": "Commencer à apprendre",
    "home.learnAction.child": "C’est parti",
    "home.done": "Rien à faire pour le moment",
    "home.done.child": "Bravo, tout est fini pour le moment !",
    "home.next": "Prochaines cartes : {time}",
    "home.noNext": "Aucune prochaine heure n’est encore connue.",
    "home.alsoNew": "Apprendre aussi de nouvelles cartes",
    "home.alsoNewBody": "{track} : {n} au maximum aujourd’hui",
    "home.checking": "Recherche de ce qui est prêt…",
    "home.goal": "Objectif du jour",
    "home.goalProgress": "{done} révisions faites sur {target}",
    "home.goalReached": "Objectif atteint : {done} révisions faites",
    "home.goalNone": "Aucune révision n’était prévue aujourd’hui.",
    "home.streakOne": "Série : 1 jour",
    "home.streak": "Série : {n} jours",
    "home.streakNone": "Atteignez l’objectif pour commencer une série.",
    "home.streakNone.child": "Atteins l’objectif pour commencer une série.",
    "home.grace": "Un jour manqué a été pardonné.",
    "home.tracks": "Vos parcours",
    "home.trackDue": "{n} à revoir aujourd’hui",
    "home.trackUpToDate": "Rien à revoir aujourd’hui",
    "home.trackNew": "{n} pas encore commencées",
    "home.trackReminder": "Prochain rappel : {time}",
    "home.createTrack": "Créer un parcours",
    "nav.settings": "Réglages"
  }
};
function Bt(s) {
  const e = s.trim().toLowerCase().replaceAll("_", "-");
  if (_s.includes(e))
    return e;
  const t = e.split("-", 1)[0];
  return _s.includes(t) ? t : "en";
}
function ce(s) {
  return Bt(
    s?.locale?.language ?? s?.language ?? globalThis.navigator?.language ?? "en"
  );
}
function N(s, e) {
  return zt[s][e] ?? zt.en[e];
}
const cn = { CHILD: 2 }, Ea = (s) => (...e) => ({ _$litDirective$: s, values: e });
let za = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, i) {
    this._$Ct = e, this._$AM = t, this._$Ci = i;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
};
const { I: dn } = Wr, xs = (s) => s, Ss = () => document.createComment(""), Je = (s, e, t) => {
  const i = s._$AA.parentNode, a = e === void 0 ? s._$AB : e._$AA;
  if (t === void 0) {
    const r = i.insertBefore(Ss(), a), o = i.insertBefore(Ss(), a);
    t = new dn(r, o, s, s.options);
  } else {
    const r = t._$AB.nextSibling, o = t._$AM, c = o !== s;
    if (c) {
      let d;
      t._$AQ?.(s), t._$AM = s, t._$AP !== void 0 && (d = s._$AU) !== o._$AU && t._$AP(d);
    }
    if (r !== a || c) {
      let d = t._$AA;
      for (; d !== r; ) {
        const h = xs(d).nextSibling;
        xs(i).insertBefore(d, a), d = h;
      }
    }
  }
  return t;
}, xe = (s, e, t = s) => (s._$AI(e, t), s), un = {}, Ra = (s, e = un) => s._$AH = e, hn = (s) => s._$AH, Zt = (s) => {
  s._$AR(), s._$AA.remove();
};
const L = Ea(class extends za {
  constructor() {
    super(...arguments), this.key = l;
  }
  render(s, e) {
    return this.key = s, e;
  }
  update(s, [e, t]) {
    return e !== this.key && (Ra(s), this.key = e), t;
  }
}), $e = 3;
class Ma extends Error {
  constructor(e, t, i) {
    super(
      `LockLearn frontend protocol ${e} does not match backend protocol ${t}`
    ), this.frontendProtocol = e, this.backendProtocol = t, this.backendVersion = i;
  }
}
async function pn(s) {
  const e = await s.callWS({
    type: "locklearn/bootstrap"
  });
  if (e.frontend_protocol !== $e)
    throw new Ma(
      $e,
      e.frontend_protocol,
      e.backend_version
    );
  return e;
}
async function As(s) {
  const e = [];
  let t = null;
  do {
    const i = await s.callWS({
      type: "locklearn/profiles/list",
      limit: 100,
      ...t === null ? {} : { cursor: t }
    });
    e.push(...i.items), t = i.cursor;
  } while (t !== null);
  return e;
}
async function ft(s, e, t = {}) {
  const i = [];
  let a = null;
  do {
    const r = await s.callWS({
      type: e,
      limit: 100,
      ...t,
      ...a === null ? {} : { cursor: a }
    });
    i.push(...r.items), a = r.cursor;
  } while (a !== null);
  return i;
}
async function mn(s, e, t, i) {
  return s.callWS({
    type: "locklearn/profiles/create",
    name: e,
    preset: t,
    timezone: i
  });
}
async function Ts(s, e, t) {
  return s.callWS({
    type: "locklearn/profiles/update",
    profile_id: e,
    ...t
  });
}
async function gn(s, e) {
  return s.callWS({
    type: "locklearn/orientation/get",
    profile_id: e
  });
}
async function fn(s, e, t) {
  return s.callWS({
    type: "locklearn/orientation/preview",
    profile_id: e,
    answers: t
  });
}
async function vn(s, e, t, i) {
  return s.callWS({
    type: "locklearn/orientation/apply",
    profile_id: e,
    answers: t,
    replace: i
  });
}
async function qs(s, e, t, i) {
  await s.callWS({
    type: "locklearn/profiles/delete",
    profile_id: e,
    action: t,
    ...i === void 0 ? {} : { confirmation: i }
  });
}
async function bn(s, e) {
  return s.callWS({
    type: "locklearn/profiles/members",
    profile_id: e
  });
}
async function yn(s, e) {
  return s.callWS({
    type: "locklearn/profiles/share_targets",
    profile_id: e
  });
}
async function Cs(s, e, t, i) {
  await s.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    role: i
  });
}
async function $n(s, e, t) {
  await s.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    remove: !0
  });
}
async function Pa(s, e) {
  return ft(s, "locklearn/tracks/list", {
    profile_id: e
  });
}
async function Di(s, e) {
  return ft(s, "locklearn/targets/list", {
    profile_id: e
  });
}
async function wn(s, e) {
  return ft(s, "locklearn/targets/discover", {
    profile_id: e
  });
}
async function kn(s, e, t) {
  return s.callWS({
    type: "locklearn/targets/create",
    profile_id: e,
    device_registry_id: t
  });
}
async function _n(s, e, t, i) {
  return s.callWS({
    type: "locklearn/targets/update",
    profile_id: e,
    target_id: t,
    ...i
  });
}
async function xn(s, e, t) {
  return s.callWS({
    type: "locklearn/targets/test",
    profile_id: e,
    target_id: t
  });
}
async function Sn(s, e, t) {
  return s.callWS({
    type: "locklearn/stats/get",
    profile_id: e,
    recent_verified_limit: 30,
    calibration_days: 7,
    confusion_limit: 20,
    ...t ? { track_id: t } : {}
  });
}
async function An(s, e, t) {
  return (await s.callWS({
    type: "locklearn/difficulties/list",
    profile_id: e,
    ...t ? { track_id: t } : {}
  })).items;
}
async function Tn(s, e) {
  return s.callWS({
    type: "locklearn/tracks/create",
    ...e
  });
}
async function qn(s, e) {
  if (s.fetchWithAuth === void 0) throw new Error("Upload is unavailable");
  const t = await s.fetchWithAuth("/api/locklearn/profile-import", {
    method: "POST",
    headers: { "Content-Type": "application/zip" },
    body: e
  }), i = await t.json();
  if (!t.ok || i.upload_token === void 0)
    throw new Error(i.message ?? `HTTP ${t.status}`);
  return s.callWS({
    type: "locklearn/profiles/import_apply",
    upload_token: i.upload_token,
    activate: !0,
    wait: !0
  });
}
async function Cn(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/update",
    track_id: e,
    ...t
  });
}
async function Un(s, e) {
  await s.callWS({
    type: "locklearn/tracks/delete",
    track_id: e
  });
}
async function En(s, e, t) {
  const { items: i } = await s.callWS({
    type: "locklearn/practice/deck",
    profile_id: e,
    track_id: t
  });
  return i;
}
async function zn(s, e, t) {
  return s.callWS({
    type: "locklearn/reading/get",
    profile_id: e,
    track_id: t
  });
}
async function Rn(s, e, t) {
  const { items: i } = await s.callWS({
    type: "locklearn/drawing/characters",
    profile_id: e,
    track_id: t
  });
  return i;
}
async function Mn(s, e, t) {
  const { model: i } = await s.callWS({
    type: "locklearn/drawing/model",
    profile_id: e,
    character: t
  });
  return i;
}
async function Pn(s, e, t, i, a) {
  const { verdict: r } = await s.callWS({
    type: "locklearn/drawing/evaluate",
    profile_id: e,
    character: t,
    stroke_index: i,
    strokes: [a]
  });
  return r;
}
async function Dn(s, e, t, i) {
  return s.callWS({
    type: "locklearn/drawing/evaluate",
    profile_id: e,
    character: t,
    strokes: i
  });
}
async function Nn(s) {
  return (await s.callWS({
    type: "locklearn/datasets/list",
    limit: 1
  })).bundled_sources ?? [];
}
async function In(s) {
  return ft(s, "locklearn/packs/list");
}
async function Ln(s) {
  return ft(s, "locklearn/datasets/list");
}
async function Us(s, e, t, i) {
  return s.callWS({
    type: "locklearn/datasets/attributions",
    dataset_id: e,
    source_id: t,
    limit: 50,
    ...i ? { cursor: i } : {}
  });
}
async function On(s) {
  return (await s.callWS({
    type: "locklearn/datasets/refresh"
  })).items;
}
async function Fn(s, e, t) {
  return s.callWS({
    type: "locklearn/datasets/install",
    dataset_id: e,
    ...t ? { version: t } : {}
  });
}
async function jn(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/preview_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
async function Bn(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/integrate_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
function Da(s, e, t) {
  return {
    type: s,
    track_id: e,
    ...t
  };
}
async function Hn(s, e, t) {
  return s.callWS(
    Da("locklearn/tracks/plan_preview", e, t)
  );
}
async function Es(s, e, t) {
  return s.callWS(
    Da("locklearn/tracks/plan_set", e, t)
  );
}
async function Wn(s, e) {
  return s.callWS({
    type: "locklearn/dashboard/get",
    profile_id: e
  });
}
async function Re(s, e, t, i, a = {}) {
  return s.callWS({
    type: "locklearn/session/availability",
    profile_id: e,
    track_id: t,
    session_type: i,
    settings: a
  });
}
async function lt(s, e, t, i, a = "mixed", r, o) {
  return s.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "quiz",
    strategy: "default",
    settings: {
      quiz_format: a,
      ...r === void 0 ? {} : { review_focus: r },
      ...o === void 0 ? {} : { card_keys: o },
      option_count: 4
    }
  });
}
async function Kn(s, e, t, i = 20) {
  return s.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "calibration",
    strategy: "calibration",
    settings: {
      requested_cards: i,
      quiz_format: "mixed",
      option_count: 4
    }
  });
}
async function $t(s, e, t, i) {
  return s.callWS({
    type: "locklearn/quiz/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: i
  });
}
async function Vn(s, e, t, i) {
  return s.callWS({
    type: "locklearn/quiz/evaluate",
    session_id: e,
    question_id: t,
    answer: i
  });
}
async function Gn(s, e, t, i, a) {
  if (typeof a.submitted_text != "string" || a.grading_policy_kind === void 0 || a.grading_policy_version === void 0 || a.normalization_version === void 0)
    throw new Error("free-text report metadata is incomplete");
  return s.callWS({
    type: "locklearn/content/report",
    profile_id: e,
    track_id: t,
    card_key: i.card_key,
    learning_item_id: i.learning_item_id,
    prompt_facet_id: i.prompt_facet_id,
    answer_facet_id: i.answer_facet_id,
    submitted_text: a.submitted_text,
    normalized_submission: a.normalized_submission ?? null,
    grading_policy_kind: a.grading_policy_kind,
    grading_policy_version: a.grading_policy_version,
    normalization_version: a.normalization_version
  });
}
async function Rt(s, e, t, i, a = !1) {
  return s.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "learn",
    strategy: "default",
    settings: {
      ...a ? { allow_early_learning: !0 } : {}
    }
  });
}
async function Qn(s, e, t, i) {
  return s.callWS({
    type: "locklearn/calibration/followup/status",
    profile_id: e,
    track_id: t
  });
}
async function Na(s, e, t, i) {
  return s.callWS({
    type: "locklearn/calibration/followup/start",
    profile_id: e,
    track_id: t,
    calibration_session_id: i
  });
}
async function Q(s, e) {
  return s.callWS({
    type: "locklearn/session/get",
    session_id: e
  });
}
async function Xt(s, e, t, i) {
  return s.callWS({
    type: "locklearn/session/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: i
  });
}
async function Yn(s, e, t) {
  return s.callWS({
    type: "locklearn/exercise/reference",
    draw_id: e,
    field_id: t
  });
}
async function Jn(s, e, t, i) {
  return s.callWS({
    type: "locklearn/exercise/answer",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answers: i.answers,
    language: i.language,
    ...i.early ? { force_early: !0 } : {},
    presentation_to_answer_ms: i.elapsedMs
  });
}
async function Zn(s, e, t) {
  return s.callWS({
    type: "locklearn/exercise/hint",
    session_id: e,
    question_id: t
  });
}
async function Ni(s, e) {
  return s.callWS({
    type: "locklearn/session/complete",
    session_id: e.id,
    expected_version: e.version
  });
}
async function Ii(s, e) {
  return Ni(s, await Q(s, e));
}
async function Ia(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/progress/set_user_state",
    profile_id: e,
    track_id: t,
    card_key: i,
    user_state: a
  });
}
async function Xn(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/cards/concerned/list",
    profile_id: e,
    track_id: t,
    filter: i,
    mode: a
  });
}
async function La(s, e, t, i) {
  return s.callWS({
    type: "locklearn/cards/learn_instead",
    profile_id: e,
    track_id: t,
    card_key: i
  });
}
async function Oa(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/status",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Fa(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/arm",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function ja(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/cancel",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Ba(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/content/report_question",
    profile_id: e,
    track_id: t,
    card_key: i.card_key,
    learning_item_id: i.learning_item_id,
    prompt_facet_id: i.prompt_facet_id,
    answer_facet_id: i.answer_facet_id,
    reason: "user_reported_question",
    ...i.payload.exercise === void 0 ? {} : { draw_id: i.payload.exercise.draw_id },
    ...a === void 0 || a.trim() === "" ? {} : { message: a.trim() }
  });
}
async function Ha(s, e, t, i) {
  return s.callWS({
    type: "locklearn/annotations/create",
    profile_id: e,
    card_key: t,
    note: i.trim()
  });
}
async function eo(s, e, t, i) {
  return s.callWS({
    type: "locklearn/annotations/update",
    profile_id: e,
    annotation_id: t,
    note: i.trim()
  });
}
async function to(s, e, t, i) {
  return s.callWS({
    type: "locklearn/leeches/reactivate",
    profile_id: e,
    track_id: t,
    card_key: i
  });
}
async function io(s, e, t, i = 20) {
  return s.callWS({
    type: "locklearn/session/start",
    profile_id: e,
    track_id: t,
    session_type: "learn",
    strategy: "default",
    settings: {
      requested_cards: i,
      leeches_only: !0
    }
  });
}
async function so(s, e, t, i) {
  return s.callWS({
    type: "locklearn/exam/start",
    profile_id: e,
    track_id: t,
    requested_cards: i.requestedCards,
    ...i.contentTypes === void 0 ? {} : { content_types: i.contentTypes },
    ...i.direction === void 0 ? {} : { direction: i.direction },
    ...i.packId === void 0 ? {} : { pack_id: i.packId },
    ...i.packVersionId === void 0 ? {} : { pack_version_id: i.packVersionId },
    ...i.levels === void 0 ? {} : { levels: i.levels },
    ...i.tags === void 0 ? {} : { tags: i.tags },
    ...i.shuffle === void 0 ? {} : { shuffle: i.shuffle },
    ...i.optionCount === void 0 ? {} : { option_count: i.optionCount }
  });
}
async function ao(s, e, t, i) {
  return s.callWS({
    type: "locklearn/exam/answer",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    selected_answer_id: i
  });
}
async function ro(s, e) {
  return s.callWS({
    type: "locklearn/exam/finish",
    session_id: e.id,
    expected_version: e.version
  });
}
async function zs(s, e) {
  return s.callWS({
    type: "locklearn/exam/result",
    session_id: e
  });
}
async function no(s, e) {
  return s.callWS({
    type: "locklearn/exam/history",
    profile_id: e,
    limit: 20
  });
}
async function oo(s, e, t) {
  return s.callWS({
    type: "locklearn/session/pause",
    session_id: e.id,
    expected_version: e.version,
    paused: t
  });
}
var lo = Object.defineProperty, co = Object.getOwnPropertyDescriptor, de = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? co(e, t) : e, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && lo(e, t, a), a;
};
let Y = class extends k {
  constructor() {
    super(...arguments), this.profileId = "", this.trackId = "", this.filter = "current_waiting_context", this.mode = "learn", this.language = "en", this.timeZone = "UTC", this.cards = [], this.loading = !0, this.errorMessage = "";
  }
  connectedCallback() {
    super.connectedCallback(), this.refresh();
  }
  updated(s) {
    (s.has("profileId") || s.has("trackId") || s.has("filter") || s.has("mode")) && this.refresh();
  }
  tr(s) {
    return N(this.language, s);
  }
  filterCopy() {
    const s = this.language === "fr", i = {
      known_pending: { en: ["Already-known cards to verify", "These cards were marked as already known and will be verified later."], fr: ["Cartes déjà connues à vérifier", "Ces cartes ont été marquées comme déjà connues et seront vérifiées plus tard."] },
      suspended: { en: ["Suspended cards", "These cards are excluded until you reactivate them."], fr: ["Cartes suspendues", "Ces cartes restent exclues tant que vous ne les réactivez pas."] },
      buried: { en: ["Cards temporarily set aside", "These cards are temporarily hidden from normal sessions."], fr: ["Cartes mises de côté temporairement", "Ces cartes sont temporairement retirées des sessions normales."] },
      prerequisite_support: { en: ["Prerequisites to learn first", "These prerequisite cards currently block other material."], fr: ["Prérequis à apprendre d’abord", "Ces cartes prérequises bloquent actuellement d’autres contenus."] },
      current_waiting_context: { en: ["Cards currently waiting", "These cards explain why the current mode is not ready yet."], fr: ["Cartes actuellement en attente", "Ces cartes expliquent pourquoi ce mode n’est pas encore disponible."] }
    }[this.filter][s ? "fr" : "en"];
    return { title: i[0], body: i[1] };
  }
  stateLabel(s) {
    const e = this.language === "fr";
    return ({
      known_already: ["Marked as already known", "Marquée comme déjà connue"],
      suspended: ["Suspended", "Suspendue"],
      buried: ["Temporarily set aside", "Mise de côté temporairement"],
      active: ["Active", "Active"],
      new: ["Not learned yet", "Pas encore apprise"],
      learning: ["Learning", "En apprentissage"],
      review: ["Review", "En révision"],
      relearning: ["Relearning", "En réapprentissage"]
    }[s] ?? ["Waiting", "En attente"])[e ? 1 : 0];
  }
  horizonLabel(s) {
    const e = new Date(s);
    return Number.isNaN(e.getTime()) ? "" : new Intl.DateTimeFormat(this.language, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: this.timeZone
    }).format(e);
  }
  async refresh() {
    if (!(this.hass === void 0 || this.profileId === "" || this.trackId === "")) {
      this.loading = !0, this.errorMessage = "";
      try {
        const s = await Xn(
          this.hass,
          this.profileId,
          this.trackId,
          this.filter,
          this.mode
        );
        this.cards = s.cards;
      } catch (s) {
        this.errorMessage = s instanceof Error ? s.message : String(s);
      } finally {
        this.loading = !1;
      }
    }
  }
  close() {
    this.dispatchEvent(new CustomEvent("locklearn-concerned-cards-close", {
      bubbles: !0,
      composed: !0
    }));
  }
  async apply(s) {
    if (this.hass !== void 0) {
      this.loading = !0, this.errorMessage = "";
      try {
        s.action === "learn_instead" ? await La(this.hass, this.profileId, this.trackId, s.card_key) : s.action === "reactivate" && await Ia(this.hass, this.profileId, this.trackId, s.card_key, "active"), await this.refresh(), this.dispatchEvent(new CustomEvent("locklearn-concerned-cards-changed", {
          bubbles: !0,
          composed: !0
        }));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e), this.loading = !1;
      }
    }
  }
  renderCard(s) {
    return n`
      <li>
        <div>
          ${s.prompt.blocks.map((e, t) => be(e, t === 0))}
        </div>
        <div class="meta">
          ${this.stateLabel(s.user_state)}
          ${s.horizon_utc === null ? l : n` · ${this.horizonLabel(s.horizon_utc)}`}
        </div>
        ${s.action === null ? l : n`
              <div class="actions">
                <button class="primary" @click=${() => {
      this.apply(s);
    }} ?disabled=${this.loading}>
                  ${s.action === "learn_instead" ? this.tr("cards.learnInstead") : this.tr("cards.reactivate")}
                </button>
                ${s.action === "learn_instead" ? n`<span class="meta">${this.language === "fr" ? "Annule le marquage « déjà connue » et remet cette carte dans l’apprentissage normal." : "Cancels the already-known mark and returns this card to normal learning."}</span>` : s.action === "reactivate" ? n`<span class="meta">${this.language === "fr" ? "Remet cette carte dans les sessions normales." : "Returns this card to normal sessions."}</span>` : l}
              </div>
            `}
      </li>
    `;
  }
  render() {
    return n`
      <div class="backdrop" @click=${this.close}></div>
      <section class="sheet" role="dialog" aria-modal="true" aria-labelledby="concerned-title">
        <header>
          <h2 id="concerned-title">${this.filterCopy().title}</h2>
          <button @click=${this.close} aria-label=${this.tr("common.close")}>×</button>
        </header>
        <p class="meta">${this.filterCopy().body}</p>
        ${this.loading && this.cards.length === 0 ? n`<p role="status">${this.tr("common.loading")}</p>` : l}
        ${this.errorMessage === "" ? l : n`<p class="error" role="alert">${this.errorMessage}</p>`}
        ${!this.loading && this.cards.length === 0 ? n`<p>${this.tr("cards.noneConcerned")}</p>` : n`<ul>${this.cards.map((s) => this.renderCard(s))}</ul>`}
      </section>
    `;
  }
};
Y.styles = [
  qa,
  gt,
  $`
      :host {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: block;
      }

      .backdrop {
        position: absolute;
        inset: 0;
        background: var(--ll-scrim);
      }

      .sheet {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        width: min(960px, calc(100% - 24px));
        bottom: 0;
        max-height: min(78vh, 720px);
        overflow: auto;
        background: var(--ll-surface);
        color: var(--ll-text);
        border-radius: 18px 18px 0 0;
        padding: 20px max(18px, env(safe-area-inset-right))
          max(20px, env(safe-area-inset-bottom))
          max(18px, env(safe-area-inset-left));
        box-shadow: var(--ll-shadow);
      }

      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 16px;
      }

      h2 {
        margin: 0;
        font-size: 1.2rem;
      }

      button {
        min-height: 44px;
        min-width: 44px;
        border-radius: 10px;
        border: 1px solid var(--ll-edge);
        background: var(--ll-surface);
        color: var(--ll-text);
        padding: 0.55rem 0.8rem;
        cursor: pointer;
      }

      button.primary {
        background: var(--ll-lamp);
        color: var(--ll-on-lamp);
        border-color: var(--ll-lamp);
      }

      ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 12px;
      }

      li {
        border: 1px solid var(--ll-line);
        border-radius: 14px;
        padding: 14px;
        display: grid;
        gap: 10px;
      }

      .meta {
        color: var(--ll-muted);
        font-size: 0.9rem;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .error {
        color: var(--ll-ko);
      }
    `
];
de([
  m({ attribute: !1 })
], Y.prototype, "hass", 2);
de([
  m()
], Y.prototype, "profileId", 2);
de([
  m()
], Y.prototype, "trackId", 2);
de([
  m()
], Y.prototype, "filter", 2);
de([
  m()
], Y.prototype, "mode", 2);
de([
  m()
], Y.prototype, "language", 2);
de([
  m()
], Y.prototype, "timeZone", 2);
de([
  u()
], Y.prototype, "cards", 2);
de([
  u()
], Y.prototype, "loading", 2);
de([
  u()
], Y.prototype, "errorMessage", 2);
Y = de([
  fe("locklearn-concerned-cards")
], Y);
const uo = 64, ho = 2048, po = 4e-3, mo = 1500, go = -1, fo = 2;
function vo(s) {
  return s === "pen" || s === "touch" ? s : "mouse";
}
function Rs(s) {
  return Math.min(fo, Math.max(go, s));
}
function bo(s, e, t) {
  const i = Math.min(t.width, t.height);
  return i <= 0 ? [0, 0] : [
    Rs((s - t.left) / i),
    Rs((e - t.top) / i)
  ];
}
class yo {
  constructor() {
    this.lastPenTime = Number.NEGATIVE_INFINITY;
  }
  get active() {
    return this.activePointerId;
  }
  accepts(e) {
    return this.activePointerId !== void 0 ? e.kind === "pen" && this.activeKind === "touch" : !(e.kind === "touch" && e.time - this.lastPenTime < mo);
  }
  begin(e) {
    return this.accepts(e) ? (this.activePointerId = e.pointerId, this.activeKind = e.kind, e.kind === "pen" && (this.lastPenTime = e.time), !0) : !1;
  }
  owns(e) {
    return this.activePointerId === e;
  }
  end(e) {
    this.owns(e.pointerId) && (this.reset(), e.kind === "pen" && (this.lastPenTime = e.time));
  }
  /** Forget the drawing pointer, for instance when the surface leaves the page. */
  reset() {
    this.activePointerId = void 0, this.activeKind = void 0;
  }
  /** A stylus hovering or touching elsewhere also counts as "in use". */
  notePen(e) {
    this.lastPenTime = Math.max(this.lastPenTime, e);
  }
}
class $o {
  constructor() {
    this.points = [];
  }
  get length() {
    return this.points.length;
  }
  get ink() {
    return this.points;
  }
  /** Returns true when the point was kept. */
  add(e) {
    if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) return !1;
    const t = this.points[this.points.length - 1];
    return t !== void 0 && Math.hypot(e.x - t.x, e.y - t.y) < po ? !1 : (this.points.length >= ho && this.thin(), this.points.push({
      x: e.x,
      y: e.y,
      pressure: Wa(e.pressure)
    }), !0);
  }
  finish() {
    const e = this.points;
    return this.points = [], e;
  }
  thin() {
    const e = this.points[this.points.length - 1];
    this.points = this.points.filter((t, i) => i % 2 === 0), e !== void 0 && this.points[this.points.length - 1] !== e && this.points.push(e);
  }
}
function Wa(s) {
  return !Number.isFinite(s) || s <= 0 ? 0.5 : Math.min(1, s);
}
function Ms(s, e) {
  return e !== "pen" ? 0.022 : 0.022 * (0.55 + 0.9 * Wa(s));
}
function wo(s) {
  return s.map((e) => [Ps(e.x), Ps(e.y)]);
}
function Ps(s) {
  return Math.round(s * 1e4) / 1e4;
}
function Ka(s) {
  let e = 0;
  for (let t = 1; t < s.length; t += 1)
    e += Math.hypot(
      s[t][0] - s[t - 1][0],
      s[t][1] - s[t - 1][1]
    );
  return e;
}
function Va(s, e) {
  if (s.length === 0) return [];
  const t = Ka(s);
  if (t <= 0 || s.length < 2)
    return Array.from({ length: e }, () => s[0]);
  const i = t / (e - 1), a = [s[0]];
  let r = 0, o = i;
  for (let c = 1; c < s.length; c += 1) {
    const d = s[c - 1], h = s[c], g = Math.hypot(h[0] - d[0], h[1] - d[1]);
    for (; g > 0 && r + g >= o && a.length < e - 1; ) {
      const p = (o - r) / g;
      a.push([
        d[0] + (h[0] - d[0]) * p,
        d[1] + (h[1] - d[1]) * p
      ]), o += i;
    }
    r += g;
  }
  for (; a.length < e; ) a.push(s[s.length - 1]);
  return a;
}
function ko(s) {
  return s === void 0 ? [] : s.strokes.map(
    (e) => e.map((t) => [t[0], t[1]])
  );
}
function _o(s) {
  return s.map((e) => `${Math.round(e[0] * 1e3)},${Math.round(e[1] * 1e3)}`).join(" ");
}
const Mt = 0.055, xo = 0.05, So = 1.25, Ao = 0.3, To = 0.05, Ds = 0.04;
function qo(s, e, t) {
  const i = t[0] - e[0], a = t[1] - e[1], r = i * i + a * a, o = r === 0 ? 0 : Math.min(1, Math.max(0, ((s[0] - e[0]) * i + (s[1] - e[1]) * a) / r));
  return Math.hypot(s[0] - e[0] - i * o, s[1] - e[1] - a * o);
}
function Ns(s, e) {
  let t = Number.POSITIVE_INFINITY;
  for (let i = 1; i < e.length; i += 1)
    t = Math.min(t, qo(s, e[i - 1], e[i]));
  return t;
}
function Co(s) {
  const e = Ka(s), t = Va(s, 49), i = (h) => {
    const g = e <= 0 ? 0 : Math.min(1, h / e) * (t.length - 1), p = Math.min(t.length - 2, Math.floor(g)), f = t[p], v = t[p + 1], _ = Math.hypot(v[0] - f[0], v[1] - f[1]) || 1, V = g - p;
    return {
      point: [f[0] + (v[0] - f[0]) * V, f[1] + (v[1] - f[1]) * V],
      ux: (v[0] - f[0]) / _,
      uy: (v[1] - f[1]) / _
    };
  }, a = (h, g, p, f = Mt) => [
    h[0] + g * f,
    h[1] + p * f
  ], r = i(0), o = Math.SQRT1_2, c = [
    [a(r.point, -r.ux, -r.uy)],
    [
      a(r.point, (-r.ux - r.uy) * o, (-r.uy + r.ux) * o),
      a(r.point, (-r.ux + r.uy) * o, (-r.uy - r.ux) * o)
    ]
  ], d = Math.min(Ao, e * 0.6);
  for (let h = 0; h <= d + 1e-9; h += To) {
    const g = i(h);
    c.push([
      a(g.point, -g.uy, g.ux),
      a(g.point, g.uy, -g.ux)
    ]);
  }
  return c.push([a(r.point, -r.ux, -r.uy, Mt * 2)]), c;
}
function Uo(s, e, t, i) {
  const a = (c) => c >= Ds && c <= 1 - Ds;
  if (!a(s[0]) || !a(s[1])) return 0;
  let r = Number.POSITIVE_INFINITY;
  t.forEach((c, d) => {
    d !== e && (r = Math.min(r, Ns(s, c)));
  });
  let o = Number.POSITIVE_INFINITY;
  for (const c of i)
    o = Math.min(o, Math.hypot(s[0] - c[0], s[1] - c[1]));
  return Math.min(
    r / (Mt * So),
    o / xo,
    Ns(s, t[e]) / (Mt * 0.75)
  );
}
function Eo(s) {
  const e = [];
  return s.forEach((t, i) => {
    let a, r = Number.NEGATIVE_INFINITY, o;
    for (const c of Co(t)) {
      let d, h = Number.NEGATIVE_INFINITY;
      for (const g of c) {
        const p = Uo(g, i, s, e);
        p > h && ([d, h] = [g, p]);
      }
      if (d !== void 0 && h >= 1) {
        o = d;
        break;
      }
      d !== void 0 && h > r && ([a, r] = [d, h]);
    }
    e.push(o ?? a ?? t[0]);
  }), e;
}
const Is = /* @__PURE__ */ new WeakMap();
function zo(s) {
  if (s === void 0) return [];
  const e = Is.get(s);
  if (e !== void 0) return e;
  const t = ko(s), i = Eo(t), a = t.map((r, o) => {
    const c = Va(r, 12), d = c[0], h = c[2] ?? c[c.length - 1], g = Math.hypot(h[0] - d[0], h[1] - d[1]) || 1, p = (h[0] - d[0]) / g, f = (h[1] - d[1]) / g, v = [d[0] + p * 0.085, d[1] + f * 0.085], _ = [d[0] + p * 0.04, d[1] + f * 0.04], V = [
      v,
      [_[0] - f * 0.024, _[1] + p * 0.024],
      [_[0] + f * 0.024, _[1] - p * 0.024]
    ].map((je) => `${Math.round(je[0] * 1e3)},${Math.round(je[1] * 1e3)}`).join(" ");
    return {
      index: o,
      points: _o(r),
      start: [Math.round(d[0] * 1e3), Math.round(d[1] * 1e3)],
      label: [Math.round(i[o][0] * 1e3), Math.round(i[o][1] * 1e3)],
      arrow: V
    };
  });
  return Is.set(s, a), a;
}
function Ls(s) {
  const e = /* @__PURE__ */ new Map(), t = [];
  for (const i of s) {
    if (i.drawn_index === null) {
      i.model_index !== null && t.push(i.model_index);
      continue;
    }
    const a = e.get(i.drawn_index) ?? {
      severity: "minor",
      kinds: [],
      modelIndex: null
    };
    i.severity === "major" && (a.severity = "major"), a.kinds.includes(i.kind) || a.kinds.push(i.kind), i.model_index !== null && i.kind !== "extra_stroke" && (a.modelIndex = i.model_index), e.set(i.drawn_index, a);
  }
  return t.sort((i, a) => i - a), { drawn: e, missing: t };
}
const fi = {
  en: {
    surface: "Drawing area",
    undo: "Undo last stroke",
    clear: "Clear",
    strokeCount: (s) => s === 1 ? "1 stroke drawn" : `${s} strokes drawn`,
    defects: {
      wrong_order: "Drawn in the wrong order",
      wrong_direction: "Drawn in the wrong direction",
      misplaced: "Not in the right place",
      wrong_length: "Wrong length",
      wrong_shape: "Wrong shape",
      missing_stroke: "Missing stroke",
      extra_stroke: "Extra stroke",
      merged_strokes: "Several strokes drawn as one"
    },
    minorDefects: {
      misplaced: "Slightly out of place",
      wrong_length: "Length slightly off",
      wrong_shape: "Shape slightly off"
    }
  },
  fr: {
    surface: "Zone de dessin",
    undo: "Annuler le dernier trait",
    clear: "Effacer",
    strokeCount: (s) => s <= 1 ? `${s} trait tracé` : `${s} traits tracés`,
    defects: {
      wrong_order: "Tracé dans le mauvais ordre",
      wrong_direction: "Tracé dans le mauvais sens",
      misplaced: "Mal placé",
      wrong_length: "Mauvaise longueur",
      wrong_shape: "Mauvaise forme",
      missing_stroke: "Trait manquant",
      extra_stroke: "Trait en trop",
      merged_strokes: "Plusieurs traits tracés d'un seul geste"
    },
    minorDefects: {
      misplaced: "Un peu décalé",
      wrong_length: "Longueur un peu différente",
      wrong_shape: "Forme un peu différente"
    }
  }
};
var Ro = Object.defineProperty, Mo = Object.getOwnPropertyDescriptor, Z = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? Mo(e, t) : e, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && Ro(e, t, a), a;
};
let B = class extends k {
  constructor() {
    super(...arguments), this.guide = "outline", this.nextStroke = -1, this.disabled = !1, this.leftHanded = !1, this.language = "en", this.defects = [], this.strokeCount = 0, this.playing = !1, this.strokes = [], this.recorder = new $o(), this.gate = new yo(), this.activeKind = "mouse";
  }
  /** Strokes drawn so far, as sent to the backend. */
  getStrokes() {
    return this.strokes.map((s) => wo(s.ink));
  }
  undo() {
    this.strokes.length !== 0 && (this.strokes.pop(), this.afterEdit());
  }
  clear() {
    this.strokes.length !== 0 && (this.strokes = [], this.afterEdit());
  }
  /** Replay the stroke order of the model over the guide. */
  async playGuide() {
    this.playing = !1, await this.updateComplete, this.playing = !0;
  }
  connectedCallback() {
    super.connectedCallback(), typeof ResizeObserver < "u" && (this.resizeObserver = new ResizeObserver(() => this.resizeCanvas())), this.observeCanvas();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.resizeObserver?.disconnect(), this.resizeObserver = void 0, this.gate.reset(), this.recorder.finish(), this.activeRect = void 0;
  }
  firstUpdated() {
    this.observeCanvas(), this.resizeCanvas();
  }
  observeCanvas() {
    this.canvas && this.resizeObserver?.observe(this.canvas);
  }
  updated(s) {
    s.has("defects") && this.redraw();
  }
  get labels() {
    return fi[this.language] ?? fi.en;
  }
  afterEdit() {
    this.strokeCount = this.strokes.length, this.redraw(), this.dispatchEvent(
      new CustomEvent("locklearn-drawing-changed", {
        detail: { strokes: this.getStrokes() },
        bubbles: !0,
        composed: !0
      })
    );
  }
  sample(s) {
    const e = this.activeRect ?? this.pad?.getBoundingClientRect(), [t, i] = e === void 0 ? [0, 0] : bo(s.clientX, s.clientY, e);
    return {
      pointerId: s.pointerId,
      kind: vo(s.pointerType),
      x: t,
      y: i,
      pressure: s.pressure,
      time: s.timeStamp
    };
  }
  onPointerDown(s) {
    if (s.pointerType === "pen" && this.gate.notePen(s.timeStamp), this.disabled || this.strokes.length >= uo || s.pointerType === "mouse" && s.button !== 0) return;
    this.activeRect = this.pad?.getBoundingClientRect();
    const e = this.sample(s), t = this.gate.active;
    if (this.gate.begin(e)) {
      if (s.preventDefault(), t !== void 0)
        try {
          this.pad?.releasePointerCapture(t);
        } catch {
        }
      try {
        this.pad?.setPointerCapture(s.pointerId);
      } catch {
      }
      this.activeKind = e.kind, this.recorder.finish(), t !== void 0 && this.redraw(), this.recorder.add(e), this.paintLive();
    }
  }
  onPointerMove(s) {
    if (!this.gate.owns(s.pointerId)) {
      s.pointerType === "pen" && this.gate.notePen(s.timeStamp);
      return;
    }
    s.preventDefault();
    const e = s.getCoalescedEvents?.() ?? [];
    for (const t of e.length > 0 ? e : [s])
      this.recorder.add(this.sample(t)) && this.paintLive();
  }
  /** Also ends a stroke whose pointer capture was lost without a pointerup. */
  onPointerUp(s) {
    if (!this.gate.owns(s.pointerId)) return;
    this.gate.end(this.sample(s)), this.activeRect = void 0;
    const e = this.recorder.finish();
    if (e.length === 0) return;
    this.strokes.push({ ink: e, kind: this.activeKind }), this.strokeCount = this.strokes.length;
    const t = this.getStrokes();
    this.dispatchEvent(
      new CustomEvent("locklearn-stroke", {
        detail: {
          index: t.length - 1,
          stroke: t[t.length - 1],
          strokes: t
        },
        bubbles: !0,
        composed: !0
      })
    );
  }
  onPointerCancel(s) {
    this.gate.owns(s.pointerId) && (this.gate.end(this.sample(s)), this.activeRect = void 0, this.recorder.finish(), this.redraw());
  }
  onKeyDown(s) {
    this.disabled || (s.key === "Backspace" || s.key === "z" && (s.ctrlKey || s.metaKey)) && (s.preventDefault(), this.undo());
  }
  resizeCanvas() {
    const s = this.canvas;
    if (!s) return;
    const e = Math.round(s.clientWidth * (globalThis.devicePixelRatio || 1));
    e > 0 && s.width !== e && (s.width = e, s.height = e), this.redraw();
  }
  tone(s) {
    const e = this.renderRoot.querySelector(`.probe.${s}`);
    return e === null ? "#000" : getComputedStyle(e).color;
  }
  redraw() {
    const s = this.canvas?.getContext("2d");
    if (!s) return;
    s.clearRect(0, 0, s.canvas.width, s.canvas.height);
    const e = Ls(this.defects);
    this.strokes.forEach((t, i) => {
      const a = e.drawn.get(i)?.severity ?? "ink";
      this.paintInk(s, t.ink, t.kind, this.tone(a));
    });
  }
  paintLive() {
    const s = this.canvas?.getContext("2d");
    if (!s) return;
    const e = this.recorder.ink;
    this.paintInk(s, e.slice(-2), this.activeKind, this.tone("ink"));
  }
  paintInk(s, e, t, i) {
    const a = s.canvas.width;
    if (s.strokeStyle = i, s.fillStyle = i, s.lineCap = "round", s.lineJoin = "round", e.length === 1) {
      s.beginPath(), s.arc(
        e[0].x * a,
        e[0].y * a,
        Ms(e[0].pressure, t) * a / 2,
        0,
        Math.PI * 2
      ), s.fill();
      return;
    }
    for (let r = 1; r < e.length; r += 1) {
      const o = e[r - 1], c = e[r];
      s.lineWidth = Ms((o.pressure + c.pressure) / 2, t) * a, s.beginPath(), s.moveTo(o.x * a, o.y * a), s.lineTo(c.x * a, c.y * a), s.stroke();
    }
  }
  /** Maps model coordinates onto a free drawing that was fitted to the model. */
  get modelTransform() {
    const s = this.alignment;
    return s === void 0 || !(s.scale > 0) ? "" : `translate(${-s.dx / s.scale * 1e3} ${-s.dy / s.scale * 1e3}) scale(${1 / s.scale})`;
  }
  renderGuide(s) {
    if (this.guide === "none") return l;
    const e = s[this.nextStroke];
    return M`
      ${s.map((t) => M`<polyline class="ghost" points=${t.points} />`)}
      ${this.playing ? s.map(
      (t) => M`<polyline class="play" pathLength="1" style="--i:${t.index}"
                  points=${t.points} />`
    ) : l}
      ${e === void 0 ? l : M`<polyline class="hint" points=${e.points} />`}
    `;
  }
  /** Guide marks drawn above the ink, so that the strokes drawn do not hide them. */
  renderGuideMarks(s) {
    if (this.guide === "none") return l;
    const e = s[this.nextStroke];
    return M`
      ${e === void 0 ? l : M`<circle class="start" cx=${e.start[0]} cy=${e.start[1]} r="30" />
              <polygon class="arrow" points=${e.arrow} />`}
      ${this.guide === "numbers" ? s.map(
      (t) => M`<text class="number" x=${t.label[0]} y=${t.label[1]}>${t.index + 1}</text>`
    ) : l}
    `;
  }
  renderFeedback(s) {
    if (this.defects.length === 0 || s.length === 0) return l;
    const e = Ls(this.defects), t = [...e.drawn.values()].filter(
      (i) => i.modelIndex !== null && s[i.modelIndex] !== void 0
    );
    return M`
      <g transform=${this.modelTransform}>
        ${t.map(
      (i) => M`<polyline class="model ${i.severity}"
              points=${s[i.modelIndex ?? 0].points} />`
    )}
        ${e.missing.filter((i) => s[i] !== void 0).map(
      (i) => M`<polyline class="model missing" points=${s[i].points} />`
    )}
      </g>
    `;
  }
  render() {
    const s = this.labels, e = zo(this.model), t = this.strokeCount === 0;
    return n`
      <div class="frame">
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          <line class="axis" x1="500" y1="0" x2="500" y2="1000" />
          <line class="axis" x1="0" y1="500" x2="1000" y2="500" />
          <g transform=${this.modelTransform}>${this.renderGuide(e)}</g>
        </svg>
        <canvas aria-hidden="true"></canvas>
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          ${this.renderFeedback(e)}
          <g transform=${this.modelTransform}>${this.renderGuideMarks(e)}</g>
        </svg>
        <div
          class="pad"
          role="img"
          tabindex="0"
          aria-label=${s.surface}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerCancel}
          @lostpointercapture=${this.onPointerUp}
          @keydown=${this.onKeyDown}
          @contextmenu=${(i) => i.preventDefault()}
        ></div>
      </div>
      <div class="tools">
        <button
          type="button"
          class="undo"
          aria-label=${s.undo}
          title=${s.undo}
          ?disabled=${t || this.disabled}
          @click=${this.undo}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
          </svg>
        </button>
        <button
          type="button"
          class="clear"
          aria-label=${s.clear}
          title=${s.clear}
          ?disabled=${t || this.disabled}
          @click=${this.clear}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          </svg>
        </button>
        <p class="status" aria-live="polite">${s.strokeCount(this.strokeCount)}</p>
      </div>
      <span class="probe ink" style="color:var(--_ink)"></span>
      <span class="probe minor" style="color:var(--_minor)"></span>
      <span class="probe major" style="color:var(--_major)"></span>
    `;
  }
};
B.styles = $`
    :host {
      --_ink: var(--ll-draw-ink, var(--ll-glyph, #1c1b19));
      --_surface: var(--ll-draw-surface, var(--ll-raised, #ffffff));
      --_line: var(--ll-draw-line, var(--ll-line, #c9ccd1));
      --_ghost: var(--ll-draw-ghost, var(--ll-muted, #6b7280));
      --_accent: var(--ll-draw-accent, var(--ll-tick, #b36b00));
      --_minor: var(--ll-draw-minor, var(--ll-tick, #b26a00));
      --_major: var(--ll-draw-major, var(--ll-ko, #b3261e));
      display: block;
      max-width: var(--ll-draw-max-size, 420px);
      margin-inline: auto;
    }
    .frame {
      position: relative;
      aspect-ratio: 1;
      border: 1px solid var(--_line);
      border-radius: var(--ll-draw-radius, 18px);
      background: var(--_surface);
      overflow: hidden;
    }
    .frame > * {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .pad {
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      cursor: crosshair;
      outline: none;
    }
    .pad:focus-visible {
      outline: 3px solid var(--_accent);
      outline-offset: -3px;
    }
    :host([disabled]) .pad {
      cursor: default;
    }
    svg {
      pointer-events: none;
    }
    .axis {
      stroke: var(--_line);
      stroke-width: 3;
      stroke-dasharray: 14 14;
    }
    .ghost,
    .hint,
    .model,
    .play {
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .ghost {
      stroke: var(--_ghost);
      stroke-width: 34;
      opacity: 0.22;
    }
    .hint {
      stroke: var(--_accent);
      stroke-width: 34;
      opacity: 0.5;
    }
    .start {
      fill: var(--_accent);
    }
    .arrow {
      fill: var(--_ink);
    }
    .number {
      fill: var(--_ink);
      stroke: var(--_surface);
      stroke-width: 12;
      paint-order: stroke;
      font: 600 46px system-ui, sans-serif;
      text-anchor: middle;
      dominant-baseline: central;
    }
    .play {
      stroke: var(--_accent);
      stroke-width: 34;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: draw 0.5s ease-out forwards;
      animation-delay: calc(var(--i) * 0.6s);
    }
    @keyframes draw {
      to {
        stroke-dashoffset: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .play {
        animation: none;
        stroke-dashoffset: 0;
      }
    }
    .model {
      stroke-width: 12;
      stroke-dasharray: 26 22;
    }
    .model.minor {
      stroke: var(--_minor);
    }
    .model.major,
    .model.missing {
      stroke: var(--_major);
    }
    .tools {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 8px;
    }
    :host([left-handed]) .tools {
      flex-direction: row-reverse;
    }
    .status {
      flex: 1;
      margin: 0;
      color: var(--_ghost);
      font-size: 0.875rem;
    }
    :host([left-handed]) .status {
      text-align: end;
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 44px;
      min-height: 44px;
      padding: 0 10px;
      border: 1px solid var(--_line);
      border-radius: 12px;
      background: var(--_surface);
      color: var(--_ink);
      font: inherit;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    button:focus-visible {
      outline: 3px solid var(--_accent);
      outline-offset: 2px;
    }
    button svg {
      width: 22px;
      height: 22px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .probe {
      display: none;
    }
  `;
Z([
  m({ attribute: !1 })
], B.prototype, "model", 2);
Z([
  m()
], B.prototype, "guide", 2);
Z([
  m({ type: Number, attribute: "next-stroke" })
], B.prototype, "nextStroke", 2);
Z([
  m({ type: Boolean, reflect: !0 })
], B.prototype, "disabled", 2);
Z([
  m({ type: Boolean, reflect: !0, attribute: "left-handed" })
], B.prototype, "leftHanded", 2);
Z([
  m()
], B.prototype, "language", 2);
Z([
  m({ attribute: !1 })
], B.prototype, "defects", 2);
Z([
  m({ attribute: !1 })
], B.prototype, "alignment", 2);
Z([
  u()
], B.prototype, "strokeCount", 2);
Z([
  u()
], B.prototype, "playing", 2);
Z([
  Ge("canvas")
], B.prototype, "canvas", 2);
Z([
  Ge(".pad")
], B.prototype, "pad", 2);
B = Z([
  fe("locklearn-draw-surface")
], B);
var Po = Object.defineProperty, Do = Object.getOwnPropertyDescriptor, C = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? Do(e, t) : e, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && Po(e, t, a), a;
};
const Li = $`
  :focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 3px;
  }
`;
let Me = class extends k {
  constructor() {
    super(...arguments), this.variant = "secondary", this.disabled = !1, this.label = "";
  }
  render() {
    return n`<button
      type="button"
      class=${this.variant}
      aria-label=${this.label || l}
      ?disabled=${this.disabled}
    >
      <slot></slot>
    </button>`;
  }
};
Me.shadowRootOptions = { ...k.shadowRootOptions, delegatesFocus: !0 };
Me.styles = [
  Li,
  $`
      :host {
        display: inline-block;
      }
      :host([disabled]) {
        pointer-events: none;
      }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--ll-space-2);
        width: 100%;
        min-height: 52px;
        padding: var(--ll-space-2) 22px;
        border: 1px solid transparent;
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: transparent;
        font: 700 var(--ll-text-body) / 1.2 var(--ll-font-ui);
        overflow-wrap: anywhere;
        cursor: pointer;
        transition:
          background-color var(--ll-motion-fast),
          transform var(--ll-motion-fast) var(--ll-ease);
      }
      button:active {
        transform: scale(var(--ll-press-scale));
      }
      button:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .primary {
        color: var(--ll-on-lamp);
        background: var(--ll-lamp);
      }
      .primary:hover {
        background: color-mix(in srgb, var(--ll-lamp) 86%, white);
      }
      .secondary {
        border-color: var(--ll-edge);
        background: var(--ll-raised);
      }
      .secondary:hover {
        background: color-mix(in srgb, var(--ll-raised) 90%, var(--ll-text));
      }
      .quiet {
        padding-inline: var(--ll-space-3);
        color: var(--ll-lamp-text);
      }
      .quiet:hover {
        background: var(--ll-surface);
      }
    `
];
C([
  m()
], Me.prototype, "variant", 2);
C([
  m({ type: Boolean, reflect: !0 })
], Me.prototype, "disabled", 2);
C([
  m()
], Me.prototype, "label", 2);
Me = C([
  fe("ll-button")
], Me);
let Pt = class extends k {
  constructor() {
    super(...arguments), this.lit = !1;
  }
  render() {
    return n`<slot></slot>`;
  }
};
Pt.styles = $`
    :host {
      display: block;
      padding: var(--ll-space-5);
      border: 1px solid var(--ll-line);
      border-radius: var(--ll-radius-card);
      color: var(--ll-text);
      background: var(--ll-surface);
      overflow-wrap: anywhere;
    }
    :host([lit]) {
      border-color: var(--ll-lit-edge);
      border-radius: var(--ll-radius-lit);
      background: linear-gradient(var(--ll-lit-top), var(--ll-raised) 70%);
      box-shadow: var(--ll-lit-shadow);
    }
  `;
C([
  m({ type: Boolean, reflect: !0 })
], Pt.prototype, "lit", 2);
Pt = C([
  fe("ll-card")
], Pt);
let Dt = class extends k {
  constructor() {
    super(...arguments), this.tone = "neutral";
  }
  render() {
    return n`<slot></slot>`;
  }
};
Dt.styles = $`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border: 1px solid var(--ll-edge);
      border-radius: var(--ll-radius-pill);
      color: var(--ll-muted);
      font: 400 var(--ll-text-tiny) / 1.5 var(--ll-font-ui);
    }
    :host([tone="active"]) {
      border-color: currentColor;
      color: var(--ll-lamp-text);
    }
    :host([tone="ok"]) {
      border-color: currentColor;
      color: var(--ll-ok);
      background: var(--ll-ok-bg);
    }
    :host([tone="ko"]) {
      border-color: currentColor;
      color: var(--ll-ko);
      background: var(--ll-ko-bg);
    }
  `;
C([
  m({ reflect: !0 })
], Dt.prototype, "tone", 2);
Dt = C([
  fe("ll-chip")
], Dt);
const No = 40;
function Io(s, e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0;
  return { value: Number.isFinite(s) ? Math.min(Math.max(s, 0), t) : 0, max: t };
}
let Pe = class extends k {
  constructor() {
    super(...arguments), this.value = 0, this.max = 0, this.started = 0, this.label = "";
  }
  render() {
    const { value: s, max: e } = Io(this.value, this.max), t = Number.isInteger(e) && e > 0 && e <= No;
    return n`<div
      class="track"
      role="progressbar"
      aria-label=${this.label}
      aria-valuemin="0"
      aria-valuemax=${e}
      aria-valuenow=${s}
    >
      ${t ? Array.from(
      { length: e },
      (i, a) => n`<span
                class="tick ${a < s ? "on" : a < s + this.started ? "started" : ""}"
              ></span>`
    ) : n`<span class="bar"
            ><div class="fill" style="width: ${e === 0 ? 0 : s / e * 100}%"></div
          ></span>`}
    </div>`;
  }
};
Pe.styles = $`
    :host {
      display: block;
    }
    .track {
      display: flex;
      gap: 3px;
      height: 16px;
    }
    .tick,
    .bar {
      flex: 1;
      border-radius: 2px;
      background: var(--ll-tick-off);
      transition:
        background-color var(--ll-motion-enter),
        transform var(--ll-motion-enter) var(--ll-ease);
    }
    /* Seen, not finished: half the light. */
    .tick.started {
      background: color-mix(in srgb, var(--ll-tick) 45%, var(--ll-tick-off));
    }
    .tick.on,
    .fill {
      background: var(--ll-tick);
    }
    .bar {
      overflow: hidden;
    }
    .fill {
      height: 100%;
      transition: width var(--ll-motion-enter) var(--ll-ease);
    }
  `;
C([
  m({ type: Number })
], Pe.prototype, "value", 2);
C([
  m({ type: Number })
], Pe.prototype, "max", 2);
C([
  m({ type: Number })
], Pe.prototype, "started", 2);
C([
  m()
], Pe.prototype, "label", 2);
Pe = C([
  fe("ll-progress")
], Pe);
let De = class extends k {
  constructor() {
    super(...arguments), this.open = !1, this.heading = "", this.closeLabel = "";
  }
  updated(s) {
    s.has("open") && (this.open && !this.dialog.open ? this.dialog.showModal() : !this.open && this.dialog.open && this.dialog.close());
  }
  requestClose(s) {
    s.preventDefault(), this.dispatchEvent(new CustomEvent("ll-close", { bubbles: !0, composed: !0 }));
  }
  handleClick(s) {
    if (s.target !== this.dialog) return;
    const e = this.dialog.getBoundingClientRect();
    s.clientX >= e.left && s.clientX <= e.right && s.clientY >= e.top && s.clientY <= e.bottom || this.requestClose(s);
  }
  render() {
    return n`<dialog
      aria-labelledby="heading"
      @cancel=${this.requestClose}
      @click=${this.handleClick}
    >
      <header>
        <h2 id="heading">${this.heading}</h2>
        <button type="button" aria-label=${this.closeLabel} @click=${this.requestClose}>×</button>
      </header>
      <slot></slot>
    </dialog>`;
  }
};
De.styles = [
  Li,
  $`
      dialog {
        box-sizing: border-box;
        width: min(960px, 100%);
        max-width: none;
        max-height: min(78vh, 720px);
        margin: auto auto 0;
        padding: var(--ll-space-5) max(var(--ll-space-5), env(safe-area-inset-right))
          max(var(--ll-space-5), env(safe-area-inset-bottom))
          max(var(--ll-space-5), env(safe-area-inset-left));
        border: 1px solid var(--ll-line);
        border-bottom: 0;
        border-radius: var(--ll-radius-lit) var(--ll-radius-lit) 0 0;
        color: var(--ll-text);
        background: var(--ll-surface);
        box-shadow: var(--ll-shadow);
        font-family: var(--ll-font-ui);
        overflow: auto;
      }
      dialog::backdrop {
        background: var(--ll-scrim, rgb(0 0 0 / 50%));
      }
      dialog[open] {
        animation: rise var(--ll-motion-enter) var(--ll-ease) backwards;
      }
      dialog[open]::backdrop {
        animation: fade var(--ll-motion-enter) backwards;
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(32px);
        }
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
      }
      /* The bottom of a large screen is far from the hand and from the eye. */
      @media (min-width: 700px) {
        dialog {
          width: min(560px, 100%);
          max-height: min(86vh, 720px);
          margin: auto;
          border-bottom: 1px solid var(--ll-line);
          border-radius: var(--ll-radius-lit);
        }
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-4);
      }
      h2 {
        margin: 0;
        font: 700 var(--ll-text-title) / 1.2 var(--ll-font-display);
      }
      button {
        flex: none;
        width: 44px;
        height: 44px;
        border: 0;
        border-radius: var(--ll-radius-control);
        color: var(--ll-muted);
        background: transparent;
        font: 400 1.5rem/1 var(--ll-font-ui);
        cursor: pointer;
      }
      button:hover {
        color: var(--ll-text);
        background: var(--ll-raised);
      }
    `
];
C([
  m({ type: Boolean, reflect: !0 })
], De.prototype, "open", 2);
C([
  m()
], De.prototype, "heading", 2);
C([
  m()
], De.prototype, "closeLabel", 2);
C([
  Ge("dialog")
], De.prototype, "dialog", 2);
De = C([
  fe("ll-sheet")
], De);
let Ne = class extends k {
  constructor() {
    super(...arguments), this.items = [], this.current = "", this.label = "", this.wide = !1;
  }
  select(s) {
    this.dispatchEvent(
      new CustomEvent("ll-navigate", {
        detail: { id: s },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    return n`<nav aria-label=${this.label}>
      ${this.items.map(
      (s) => n`<button
          type="button"
          aria-current=${s.id === this.current ? "page" : l}
          @click=${() => this.select(s.id)}
        >
          ${s.icon ?? l}<span>${s.label}</span>
        </button>`
    )}
    </nav>`;
  }
};
Ne.styles = [
  Li,
  $`
      nav {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        padding: 0 6px max(var(--ll-space-2), env(safe-area-inset-bottom));
        border-top: 1px solid var(--ll-line);
        background: var(--ll-surface);
      }
      button {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        min-width: 0;
        min-height: 60px;
        padding: 0;
        border: 0;
        border-radius: var(--ll-radius-control);
        color: var(--ll-muted);
        background: transparent;
        font: 400 var(--ll-text-tiny) / 1.3 var(--ll-font-ui);
        overflow-wrap: anywhere;
        cursor: pointer;
      }
      button:focus-visible {
        outline-offset: -3px;
      }
      button:hover {
        color: var(--ll-text);
      }
      button[aria-current] {
        color: var(--ll-lamp-text);
        font-weight: 700;
      }
      button[aria-current]::before {
        content: "";
        position: absolute;
        top: -1px;
        width: 26px;
        height: 3px;
        border-radius: 0 0 3px 3px;
        background: var(--ll-tick);
      }
      :host([wide]) nav {
        display: flex;
        gap: var(--ll-space-1);
        padding: 0;
        border: 0;
        background: transparent;
      }
      :host([wide]) button {
        flex-direction: row;
        gap: var(--ll-space-2);
        padding: 0 var(--ll-space-4);
        font-size: var(--ll-text-body);
        white-space: nowrap;
      }
    `
];
C([
  m({ attribute: !1 })
], Ne.prototype, "items", 2);
C([
  m()
], Ne.prototype, "current", 2);
C([
  m()
], Ne.prototype, "label", 2);
C([
  m({ type: Boolean, reflect: !0 })
], Ne.prototype, "wide", 2);
Ne = C([
  fe("ll-nav")
], Ne);
function pe(s) {
  return n`<svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    ${s}
  </svg>`;
}
const D = {
  home: pe(M`<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>`),
  learn: pe(
    M`<path d="M12 7v13M12 7c-2-2-5-2.5-8-2.5V17c3 0 6 .5 8 3 2-2.5 5-3 8-3V4.5C17 4.5 14 5 12 7z"/>`
  ),
  review: pe(
    M`<rect x="4" y="8" width="12" height="12" rx="2.5"/><path d="M8.5 4.5H17A2.5 2.5 0 0 1 19.5 7v8.5M7.5 14l2 2 3.5-4"/>`
  ),
  play: pe(M`<path d="M8 5.5v13l10.5-6.5z"/>`),
  progress: pe(M`<path d="M5 20v-6M12 20V4M19 20v-9"/>`),
  manage: pe(
    M`<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>`
  ),
  close: pe(M`<path d="M6 6l12 12M18 6 6 18"/>`),
  check: pe(M`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
  menu: pe(M`<path d="M4 7h16M4 12h16M4 17h16"/>`)
}, Lo = "3.6.1", Oo = { ambulance: ["救急車"], ant: ["蟻"], apple: ["林檎"], arm: ["腕"], art_class: ["美術"], "ask_,_to": ["質問"], aubergine: ["茄子"], back: ["背中"], back_garden: ["庭"], bad: ["悪い"], "bathe_,_to": ["お風呂に入る"], beach: ["浜辺"], bed_time: ["寝る"], bee_honey: ["蜂"], behind: ["後ろ"], bell: ["鐘"], beside_next_to: ["隣"], between: ["間"], "bite_,_to": ["噛む"], blackboard: ["黒板"], "blow_,_to": ["吹く"], body_outline: ["体"], bonfire: ["焚き火"], bookcase: ["本棚"], brain: ["脳"], branch: ["枝"], "break_,_to": ["割る"], break_2: ["折る"], breakfast_1: ["朝食"], bright_room: ["明るい"], broad_beans: ["豆"], broken: ["壊れる"], broken_bone: ["骨折"], "brush_teeth_,_to": ["歯磨き", "歯を磨く", "磨く"], "build_,_to": ["建てる"], burn: ["燃える"], "burn_2_,_to": ["火傷"], busy: ["忙しい"], butterfly: ["蝶"], calculator: ["電卓"], "call_out_,_to": ["呼ぶ"], carpenter_1a: ["大工"], carrot: ["人参"], "carry_books_,_to": ["運ぶ"], ceiling: ["天井"], "change_,_to": ["変わる"], "change_clothes_,_to": ["着替える"], "chase_,_to": ["追う", "追いかける"], cheek: ["頬"], chestnuts: ["栗"], chicken: ["鶏肉"], chimney: ["煙突"], chin: ["顎"], church: ["教会"], cigarette: ["煙草"], "clap_hands_,_to": ["拍手"], class_room: ["教室"], clean_room: ["綺麗"], "climb_tree_,_to": ["登る"], "close_door_,_to": ["閉める"], cloudy: ["曇り", "曇る"], coat: ["上着"], "come_,_to": ["来る"], correct: ["正しい"], "count_,_to": ["数える"], crab: ["蟹"], cucumber: ["胡瓜"], cut: ["傷"], "cut_with_scissors_,_to": ["切る"], daughter: ["娘"], deep: ["深い"], deer: ["鹿"], "deliver_,_to": ["配達"], dentist_1a: ["歯医者"], desk: ["机"], "dig_,_to": ["掘る"], dinner_hot: ["夕食"], dirty: ["汚い"], dove: ["鳩"], "draw_,_to": ["描く"], drawer: ["引き出し"], "dream_,_to": ["夢"], "drink_3_,_to": ["飲む"], "drive_,_to": ["運転", "運転する"], drum: ["太鼓"], dry: ["乾く"], duck: ["鴨"], east: ["東"], "eat_,_to": ["食べる"], elbow: ["肘"], envelope: ["封筒"], "escape_,_to": ["逃げる"], eyebrow: ["眉"], "fall_off_,_to": ["落ちる"], "fall_over_,_to": ["転ぶ"], farmer_1a: ["農家"], fast_2: ["速い"], feather: ["羽"], field: ["畑"], finger: ["指"], fire_engine: ["消防車"], first: ["最初"], "fish_,_to": ["釣り", "釣る"], flame: ["炎"], floor: ["床"], flute: ["笛"], "fold_clothes_,_to": ["畳む"], fox: ["狐"], fridge: ["冷蔵庫"], frog: ["蛙"], front_door: ["戸", "扉"], future: ["未来"], geography: ["地理"], "get_off_bus_,_to": ["降りる"], "get_on_bus_,_to": ["乗る"], "give_,_to": ["渡す"], gloves: ["手袋"], "go_,_to": ["行く"], "go_in_,_to": ["入る"], "go_out_2_,_to": ["出る"], gold_bar: ["金"], good: ["良い"], grandfather: ["祖父"], grandmother: ["祖母"], grapes: ["葡萄"], ground: ["地面"], "grow_,_to": ["育つ"], half: ["半分"], "hang_coat_,_to": ["掛ける"], head: ["頭"], headache: ["頭痛"], "hear_,_to": ["聞く"], heart: ["心臓"], hello: ["挨拶"], high: ["高い"], "hike_,_to": ["山登り", "登山"], hip: ["腰"], history_class: ["歴史"], "hold_,_to": ["持つ"], honey: ["蜂蜜"], "hoover_,_to": ["掃除", "掃除する"], "hug_,_to": ["抱く"], husband: ["夫"], in: ["中"], in_front: ["前"], "jump_,_to": ["跳ぶ"], "kick_ball_1_,_to": ["蹴る"], knee: ["膝"], "knit_,_to": ["編む"], "lady_-_face": ["顔"], large: ["大きい"], last: ["最後"], leg: ["脚"], lips_1: ["唇"], little: ["小さい"], long: ["長い"], long_hair: ["髪"], lost: ["迷う"], lunch_1: ["昼食"], "make_,_to": ["作る"], maths_class: ["数学"], "meet_,_to": ["会う"], mirror_1: ["鏡"], mistake_no_wrong: ["間違い", "間違える"], mouse: ["鼠"], muscles: ["筋肉"], nail: ["釘"], neck: ["首"], nest: ["巣"], noodles: ["麺"], north: ["北"], now: ["今"], nurse_1a: ["看護師"], office_block: ["建物"], old_person_1: ["お年寄り", "老人"], one_hour: ["一時間"], onion: ["玉葱"], "open_door_1_,_to": ["開ける"], operation: ["手術"], outside: ["外"], owl: ["梟"], parachute: ["落下傘"], parents: ["両親"], past: ["過去"], petal: ["花びら"], "pick_up_,_to": ["拾う"], plane_landing: ["着陸"], plane_take_off: ["離陸"], planets: ["惑星"], "plant_,_to": ["植える"], "play_,_to": ["遊ぶ"], pond: ["池"], "post_letter_,_to": ["送る"], "pour_,_to": ["注ぐ"], prawn: ["海老"], "pray_,_to": ["祈る"], "pull_2_,_to": ["引く"], pumpkin: ["南瓜"], "push_,_to": ["押す"], "put_,_to": ["置く"], "put_in_,_to": ["入れる"], "put_on_cap_,_to": ["被る"], "put_on_coat_,_to": ["着る"], "queue_,_to": ["並ぶ"], "read_,_to": ["読む"], "relax_,_to": ["休む"], "return_,_to": ["戻る"], ring: ["指輪"], roots: ["根"], rose: ["薔薇"], same: ["同じ"], saucepan: ["鍋"], saw: ["鋸"], science_class: ["科学"], seeds: ["種"], "sew_,_to": ["縫う"], "shake_,_to": ["揺れる"], "shake_hands_,_to": ["握手"], shallow: ["浅い"], short_2: ["短い"], shoulder: ["肩"], "shout_,_to": ["叫ぶ"], "sing_,_to": ["歌う"], singer_1a: ["歌手"], "sink_,_to": ["沈む"], "sit_,_to": ["座る"], "sleep_male_,_to": ["眠る"], sneeze_cold: ["風邪"], soldier_1a: ["兵士"], son: ["息子"], sour: ["酸っぱい"], south: ["南"], spider: ["蜘蛛"], "spin_,_to": ["回る"], stairs: ["階段"], "steal_,_to": ["盗む"], stick: ["棒"], "stir_,_to": ["混ぜる"], stomach: ["胃"], stomach_1: ["お腹", "腹"], stomach_ache: ["腹痛"], strawberry: ["苺"], "stretch_,_to": ["伸ばす"], "stroke_,_to": ["撫でる"], strong: ["強い"], "study_,_to": ["勉強", "勉強する"], sugar_white: ["砂糖"], surprised_man: ["驚く"], swan: ["白鳥"], "take_,_to": ["取る"], "take_out_,_to": ["出す"], "take_picture_,_to": ["撮る", "写真を撮る"], "talk_2_,_to": ["話す"], "talk_4_,_to": ["会話"], "taste_,_to": ["味"], taxi_driver_1a: ["運転手"], tea: ["紅茶"], teapot: ["急須"], "tear_,_to": ["破る"], "telephone_2_,_to": ["電話する"], theme_park: ["遊園地"], throat: ["喉"], "throw_away_,_to": ["捨てる"], "tidy_up_,_to": ["片付ける"], "tie_,_to": ["結ぶ"], today: ["今日"], toilets: ["お手洗い"], tomorrow: ["明日"], tongue: ["舌"], "touch_,_to": ["触る"], traffic_lights: ["信号"], tree_trunk: ["幹"], "turn_,_to": ["曲がる"], "undress_,_to": ["脱ぐ"], vacuum_cleaner_1: ["掃除機"], vase: ["花瓶"], vinegar: ["酢"], "visit_,_to": ["帰る"], "wake_up_,_to": ["起きる"], wall: ["壁"], "wash_clothes_,_to": ["洗濯", "洗濯する"], "wash_face_,_to": ["顔を洗う"], "wash_hands_,_to": ["洗う", "手を洗う"], "wash_up_,_to": ["皿洗い"], washing_machine: ["洗濯機"], watch: ["腕時計"], watermelon: ["西瓜"], west: ["西"], wet: ["濡れる"], what: ["何"], who: ["誰"], wife: ["妻"], window: ["窓"], wing: ["翼"], winner: ["勝つ"], wolf: ["狼"], wool: ["毛糸"], "work_,_to": ["働く"], "wrap_,_to": ["包む"], yesterday: ["昨日"], young: ["若い"], yucky: ["不味い"], yummy: ["美味しい"], zebra_crossing: ["横断歩道"] }, Ga = {
  release: Lo,
  words: Oo
}, Fo = `
山 ⛰️|水 💧|火 🔥|木 🌳|森 🌲🌲🌲|林 🌲🌲|月 🌙|日 ☀️|星 ⭐|空 🌤️|雨 🌧️|雪 ❄️|風 🌬️|雲 ☁️|雷 ⚡|虹 🌈
海 🌊|島 🏝️|石 🪨|花 🌼|桜 🌸|草 🌿|葉 🍃|竹 🎋|米 🌾|天気 🌦️|時間 ⏳|台風 🌀|地球 🌏|世界 🌍
人 🧍|男 👨|女 👩|子 🧒|子供 🧒|男の子 👦|女の子 👧|大人 👫|父 👨‍👧|お父さん 👨‍👧|母 👩‍👧|お母さん 👩‍👧|家族 👪|赤ちゃん 👶|友達 🧑‍🤝‍🧑
学生 👩‍🎓|大学生 👩‍🎓|先生 👩‍🏫|医者 👨‍⚕️|警察 👮|王 👑|目 👁️|耳 👂|口 👄|鼻 👃|手 ✋|足 🦶|歯 🦷|心 ❤️|力 💪|骨 🦴
犬 🐕|猫 🐈|鳥 🐦|魚 🐟|馬 🐎|牛 🐄|豚 🐖|羊 🐑|虫 🐛|貝 🐚|熊 🐻|象 🐘|猿 🐒|兎 🐇|虎 🐅|竜 🐉|亀 🐢|蛇 🐍|動物 🐾
肉 🥩|卵 🥚|茶 🍵|お茶 🍵|酒 🍶|お酒 🍶|牛乳 🥛|塩 🧂|野菜 🥬|果物 🍎|ご飯 🍚|朝ご飯 🍳|昼ご飯 🍱|晩ご飯 🍲|弁当 🍱|お弁当 🍱|お菓子 🍬|料理 👨‍🍳
家 🏠|玄関 🚪|風呂 🛁|お風呂 🛁|学校 🏫|大学 🎓|病院 🏥|銀行 🏦|駅 🚉|店 🏪|図書館 📚|公園 ⛲|郵便局 🏣|会社 🏢|工場 🏭|神社 ⛩️|城 🏯|橋 🌉|道 🛣️|町 🏘️|空港 🛫|喫茶店 ☕|映画館 🎦
入口 ➡️🚪|出口 🚪➡️|入り口 ➡️🚪|日本 🗾|東京 🗼|富士山 🗻
車 🚗|電車 🚃|自転車 🚲|自動車 🚗|飛行機 ✈️|船 🚢|地下鉄 🚇|新幹線 🚄|切符 🎫|地図 🗺️|旅行 🧳
本 📖|辞書 📕|新聞 📰|手紙 ✉️|紙 📄|鉛筆 ✏️|椅子 🪑|時計 🕰️|電話 📞|携帯電話 📱|電気 💡|写真 📷|映画 🎬|音楽 🎵|歌 🎤|絵 🖼️|傘 ☂️|鍵 🔑|眼鏡 👓|帽子 👒|靴 👞|靴下 🧦|服 👕|着物 👘|財布 👛|鞄 👜|箱 📦|刀 🗡️|弓 🏹|薬 💊|お金 💴|円 💴|糸 🧵|皿 🍽️|箸 🥢|花火 🎆|祭り 🏮|人形 🎎|電池 🔋
見る 👀|書く ✍️|歩く 🚶|走る 🏃|泳ぐ 🏊|探す 🔍|守る 🛡️|古い 🏺|重い 🏋️|買う 🛒|踊る 💃|泣く 😭|笑う 😄|怒る 😠|飛ぶ 🕊️|考える 🤔|仕事 💼|買い物 🛍️|散歩 🚶|結婚 💒|試験 📝|誕生日 🎂|野球 ⚾|水泳 🏊
赤 🟥|青 🟦|黄色 🟨|緑 🟩|茶色 🟫|白 ⬜|黒 ⬛|赤い 🟥|青い 🟦|黒い ⬛|白い ⬜|暑い 🥵|寒い 🥶|冷たい 🧊|眠い 🥱|痛い 🤕|嬉しい 😊|悲しい 😢|病気 🤒|静か 🤫|辛い 🌶️|甘い 🍭
一 1️⃣|二 2️⃣|三 3️⃣|四 4️⃣|五 5️⃣|六 6️⃣|七 7️⃣|八 8️⃣|九 9️⃣|十 🔟|百 💯
上 ⬆️|下 ⬇️|左 ⬅️|右 ➡️|朝 🌅|昼 🏙️|夕方 🌇|夜 🌃|春 🌷|夏 🏖️|秋 🍁|冬 ⛄|温泉 ♨️|問題 ❓|音 🔊|色 🎨|車椅子 🧑‍🦽
`;
function jo(s) {
  return `${s.replace(/[^A-Za-z0-9]+/g, "-")}.webp`;
}
const Bo = new Map([
  ...Fo.trim().split(/[\n|]/).map((s) => {
    const [e, t] = s.trim().split(" ");
    return [e, t];
  }),
  ...Object.entries(Ga.words).flatMap(
    ([s, e]) => e.map((t) => [t, jo(s)])
  )
]);
function Qa(s, e = import.meta.url) {
  return s.endsWith(".webp") ? new URL(`pictograms/${s}?v=${Ga.release}`, e).href : void 0;
}
function vt(...s) {
  for (const { text: e, language: t } of s) {
    if (!e || !t?.toLowerCase().startsWith("ja")) continue;
    const i = Bo.get(e.trim());
    if (i !== void 0) return i;
  }
}
function ie(s, e = {}) {
  return Object.entries(e).reduce(
    (t, [i, a]) => t.replace(`{${i}}`, () => String(a)),
    s
  );
}
function j(s, e) {
  return `${s}${e === "fr" ? " :" : ":"}`;
}
function G(s, e) {
  return n`<span class="content-block" lang=${e || l}>${s}</span>`;
}
function Oi(s) {
  const e = Qa(s);
  return e === void 0 ? n`${s}` : n`<img class="pictogram" src=${e} alt="" width="128" height="128" />`;
}
function Ho(s) {
  const e = Qa(s);
  e !== void 0 && (new Image().src = e);
}
function ct(s) {
  return s === void 0 ? l : n`<div class="picture" aria-hidden="true">${Oi(s)}</div>`;
}
function vi(s, e, t) {
  if (!e) return "";
  try {
    return new Intl.DisplayNames([t], { type: s, fallback: "none" }).of(e) ?? "";
  } catch {
    return "";
  }
}
function Ya(s, e, t, i, a = Date.now()) {
  if (!s) return "";
  const r = new Date(s);
  if (Number.isNaN(r.getTime())) return "";
  const o = Math.max(1, Math.ceil((r.getTime() - a) / 6e4)), c = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: i }), d = c.format(r) === c.format(new Date(a)), h = new Intl.DateTimeFormat(e, {
    ...d ? {} : { weekday: "long", day: "numeric", month: "long" },
    hour: "2-digit",
    minute: "2-digit",
    timeZone: i
  }).format(r);
  return r.getTime() > a && o <= 90 ? `${h} · ${t} ${o} min` : h;
}
function Ht(s, e) {
  const t = (a) => vi("language", a, e) || a, i = [s.source_language, s.target_language].filter(
    (a) => a !== null && a !== ""
  );
  return [s.name, i.map(t).join(" → ")].filter(Boolean).join(" · ");
}
function Fi(s) {
  const e = /* @__PURE__ */ new Map();
  for (const r of s.items) {
    const o = e.get(r.card_key) ?? { answered: 0, asked: 0 };
    o.asked += 1, r.status === "answered" && (o.answered += 1), e.set(r.card_key, o);
  }
  const t = [...e.values()], i = t.filter((r) => r.answered === r.asked).length, a = t.filter((r) => r.answered > 0).length - i;
  return { done: i, started: a, total: t.length };
}
function Wt(s) {
  return n`<div class="cockpit">
    ${s.onLeave === void 0 ? l : n`<button
          class="leave"
          aria-label=${s.leaveLabel}
          @click=${s.onLeave}
          ?disabled=${s.disabled ?? !1}
        >
          ${D.close}
        </button>`}
    <ll-progress
      .value=${s.progress.done}
      .started=${s.progress.started}
      .max=${s.progress.total}
      .label=${s.progressLabel}
    ></ll-progress>
    <span class="count">${s.progress.done} / ${s.progress.total}</span>
  </div>`;
}
function bt() {
  return n`<div class="celebration" aria-hidden="true">
    ${Array.from({ length: 12 }, (s, e) => n`<i style="--turn: ${e * 30}deg"></i>`)}
    <span>${D.check}</span>
  </div>`;
}
function ji() {
  return n`<div class="confetti" aria-hidden="true">
    ${Array.from(
    { length: 80 },
    (s, e) => n`<i
        class="tint-${e % 4}"
        style="left: ${e * 61.8 % 100}%; --delay: ${e * 37 % 100}; --drift: ${e * 53 % 90 - 45}px; --spin: ${360 + e * 97 % 540}deg"
      ></i>`
  )}
  </div>`;
}
function Kt() {
  return n`<span class="sparks" aria-hidden="true">
    ${Array.from({ length: 8 }, (s, e) => n`<i style="--turn: ${e * 45}deg"></i>`)}
  </span>`;
}
function Ke(s) {
  return n`<fieldset class="choice-group" ?disabled=${s.disabled ?? !1}>
    <legend>${s.legend}</legend>
    <div class="choice-list">
      ${s.choices.map(
    (e) => n`<label class="choice">
          <input
            type="radio"
            name=${s.name}
            value=${e.value}
            .checked=${e.value === s.value}
            ?disabled=${e.disabled ?? !1}
            @change=${() => s.onChange(e.value)}
          />
          <span>${e.label}</span>
        </label>`
  )}
    </div>
  </fieldset>`;
}
const Wo = {
  scheduled_step: ["blocker.step", "blocker.stepBody"],
  known_already_verification: ["blocker.known", "blocker.knownBody"],
  new_quota: ["blocker.quota", "blocker.quotaBody"],
  sibling_gap: ["blocker.similar", "blocker.similarBody"],
  confusable_gap: ["blocker.similar", "blocker.similarBody"],
  buried: ["blocker.buried", "blocker.buriedBody"],
  prerequisite: ["blocker.prerequisite", "blocker.prerequisiteBody"],
  suspended: ["blocker.suspended", "blocker.suspendedBody"]
};
function Ko(s) {
  return s === "known_already_verification" ? "known_pending" : s === "suspended" ? "suspended" : s === "buried" ? "buried" : s === "prerequisite" ? "prerequisite_support" : "current_waiting_context";
}
function Ja(s) {
  return s.blockers.length === 0 ? l : n`<h3>${s.t("learn.conditionsTitle")}</h3>
    <ul class="blockers">
      ${s.blockers.map((e) => {
    const [t, i] = Wo[e.code] ?? ["blocker.other", "blocker.otherBody"], a = s.due(e.until_utc);
    return n`<li>
          <div>
            <strong>${s.t(t)}</strong>
            <p class="muted">
              ${s.t(i, { n: e.count })}${a === "" ? l : n` ${a}`}
            </p>
          </div>
          <ll-button
            variant="quiet"
            @click=${() => s.onView(Ko(e.code))}
            ?disabled=${s.disabled ?? !1}
            >${s.t("learn.viewCards")}</ll-button
          >
        </li>`;
  })}
    </ul>`;
}
const se = $`
  ${qa}
  ${gt}

  :host {
    display: block;
    box-sizing: border-box;
    min-width: 0;
    max-width: 720px;
    margin-inline: auto;
    color: var(--ll-text);
    font-family: var(--ll-font-ui);
  }

  .stack,
  .setup,
  .question,
  .details-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ll-space-4);
  }

  .stack {
    gap: var(--ll-space-5);
  }

  h1,
  h2,
  h3,
  p,
  dl,
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  h1 {
    color: var(--ll-muted);
    font: 700 var(--ll-text-lead) / 1.3 var(--ll-font-display);
  }

  h2 {
    font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
  }

  h3 {
    font: 700 var(--ll-text-body) / 1.4 var(--ll-font-ui);
  }

  p {
    line-height: 1.5;
  }

  .muted {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
    line-height: 1.5;
  }

  .field {
    display: grid;
    gap: 6px;
    min-width: 0;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }

  select,
  textarea,
  input:not([type="radio"], [type="checkbox"]) {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-raised);
    font: inherit;
    font-size: var(--ll-text-body);
  }

  textarea {
    min-height: 82px;
    resize: vertical;
  }

  input[type="radio"],
  input[type="checkbox"] {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--ll-lamp);
  }

  .choice-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .choice-group legend {
    margin-bottom: 6px;
    padding: 0;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }

  .choice-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ll-space-2);
  }

  .choice {
    display: inline-flex;
    align-items: center;
    gap: var(--ll-space-2);
    box-sizing: border-box;
    min-height: 44px;
    padding: 6px 14px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
    cursor: pointer;
  }

  .choice:has(input:checked) {
    border-color: var(--ll-lamp-text);
  }

  .choice:has(input:disabled) {
    opacity: 0.55;
    cursor: default;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ll-space-3);
  }

  details {
    border-top: 1px solid var(--ll-line);
    padding-top: var(--ll-space-2);
  }

  summary {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
    min-height: 44px;
    border-radius: var(--ll-radius-control);
    color: var(--ll-lamp-text);
    font-weight: 700;
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary::before {
    content: "›";
    transition: transform var(--ll-motion-fast);
  }

  details[open] > summary::before {
    transform: rotate(90deg);
  }

  summary:focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 2px;
  }

  .details-body {
    padding: var(--ll-space-2) 0;
  }

  dl {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--ll-space-2) var(--ll-space-4);
  }

  dt {
    color: var(--ll-muted);
  }

  dd {
    font-weight: 700;
    text-align: end;
  }

  .blockers {
    display: grid;
    gap: var(--ll-space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .blockers li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--ll-space-2);
  }

  .blockers li > div {
    flex: 1 1 220px;
    min-width: 0;
  }

  .notice,
  .error {
    display: grid;
    gap: var(--ll-space-2);
    justify-items: start;
    padding: var(--ll-space-3) var(--ll-space-4);
    border: 1px solid var(--ll-line);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
    line-height: 1.5;
  }

  .error {
    border-color: var(--ll-ko);
    color: var(--ll-ko);
  }

  .cockpit {
    display: flex;
    align-items: center;
    gap: var(--ll-space-3);
  }

  .cockpit ll-progress {
    flex: 1;
    min-width: 0;
  }

  .count {
    flex: none;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }

  .leave {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: var(--ll-radius-control);
    color: var(--ll-muted);
    background: transparent;
    cursor: pointer;
  }

  .leave:hover {
    color: var(--ll-text);
    background: var(--ll-raised);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ll-space-2);
  }

  /* Two classes: the minimum size of learned languages must not win here. */
  .prompt,
  .content-block.primary-content {
    font-size: clamp(1.75rem, 7vw, 3.25rem);
    line-height: 1.3;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .prompt {
    display: grid;
    min-height: 96px;
    place-items: center;
  }

  .options {
    display: grid;
    gap: var(--ll-space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
    box-sizing: border-box;
    width: 100%;
    min-height: 54px;
    padding: 10px 16px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-raised);
    font: inherit;
    text-align: start;
    overflow-wrap: anywhere;
  }

  button.option {
    cursor: pointer;
  }

  /* Touch screens keep the last button touched "hovered", even on the next question. */
  @media (hover: hover) {
    button.option:hover:not(:disabled) {
      border-color: var(--ll-lamp-text);
    }
  }

  button.option:disabled {
    opacity: 0.55;
    cursor: default;
  }

  .option small {
    margin-inline-start: auto;
    font-size: var(--ll-text-small);
    font-weight: 700;
  }

  .option.good {
    border-color: var(--ll-ok);
    color: var(--ll-ok);
    background: var(--ll-ok-bg);
  }

  .option.bad {
    border-color: var(--ll-ko);
    color: var(--ll-ko);
    background: var(--ll-ko-bg);
  }

  .option.rest {
    color: var(--ll-muted);
    background: transparent;
  }

  /* One card replaces another: the new one comes from the side of what follows. */
  .enter {
    animation: enter var(--ll-motion-enter) var(--ll-ease) backwards;
  }

  .answer,
  .verdict {
    animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
  }

  .option.good {
    animation: glow var(--ll-motion-reward) var(--ll-ease);
  }

  .option.bad {
    animation: shake calc(var(--ll-motion-reward) * 0.6) ease-in-out;
  }

  .celebration {
    position: relative;
    display: grid;
    place-items: center;
    justify-self: center;
    width: 112px;
    height: 112px;
  }

  .celebration span {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    color: var(--ll-on-lamp);
    background: var(--ll-lamp);
    animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  .celebration i {
    position: absolute;
    width: 6px;
    height: 16px;
    border-radius: 3px;
    background: var(--ll-tick);
    transform: rotate(var(--turn)) translateY(-44px);
    animation: ray var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  .picture {
    justify-self: center;
    width: fit-content;
    margin-inline: auto;
    font: 400 5rem/1.2 "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
    text-align: center;
    white-space: nowrap;
    animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  /* Black outlines: they need a light ground in the dark theme too. */
  .pictogram {
    display: block;
    box-sizing: border-box;
    width: 1.6em;
    height: 1.6em;
    padding: 0.08em;
    border-radius: 0.16em;
    background: #fff;
    object-fit: contain;
  }

  .picture.small {
    font-size: 1.75rem;
    margin: 0;
  }

  /* A second ring leaves the first one: the light spreads. */
  .celebration::before,
  .celebration::after {
    content: "";
    position: absolute;
    width: 56px;
    height: 56px;
    border: 2px solid var(--ll-lamp);
    border-radius: 50%;
    opacity: 0;
    animation: ripple calc(var(--ll-motion-party) * 0.5) var(--ll-ease);
  }

  .celebration::after {
    animation-delay: calc(var(--ll-motion-party) * 0.12);
  }

  .confetti {
    position: fixed;
    inset: 0;
    z-index: 5;
    overflow: hidden;
    pointer-events: none;
  }

  .confetti i {
    position: absolute;
    top: -20px;
    width: 9px;
    height: 15px;
    border-radius: 2px;
    background: var(--ll-lamp);
    opacity: 0;
    animation: fall var(--ll-motion-party) linear
      calc(var(--delay) * var(--ll-motion-party) / 200);
  }

  .confetti .tint-1 {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--ll-ok);
  }

  .confetti .tint-2 {
    background: var(--ll-tick);
  }

  .confetti .tint-3 {
    width: 7px;
    height: 18px;
    background: var(--ll-srs-leech);
  }

  .sparks {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }

  .sparks i {
    grid-area: 1 / 1;
    width: 5px;
    height: 12px;
    border-radius: 3px;
    background: var(--ll-tick);
    opacity: 0;
    animation: spark var(--ll-motion-reward) var(--ll-ease);
  }

  .success {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--ll-surface);
    background: var(--ll-ok);
    animation: pop calc(var(--ll-motion-reward) * 0.6) var(--ll-ease) backwards;
  }

  .streak {
    justify-self: center;
    padding: var(--ll-space-1) var(--ll-space-4);
    border-radius: var(--ll-radius-pill);
    color: var(--ll-on-lamp);
    background: var(--ll-lamp);
    font: 700 var(--ll-text-body) / 1.5 var(--ll-font-display);
    animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
  }

  @keyframes ripple {
    from {
      opacity: 0.9;
    }
    to {
      opacity: 0;
      transform: scale(3.2);
    }
  }

  @keyframes fall {
    0% {
      opacity: 1;
    }
    75% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--drift), 100vh) rotate(var(--spin)) rotateX(var(--spin));
    }
  }

  @keyframes spark {
    from {
      opacity: 1;
      transform: rotate(var(--turn)) translateY(-10px) scaleY(0.4);
    }
    to {
      opacity: 0;
      transform: rotate(var(--turn)) translateY(-46px);
    }
  }

  @keyframes enter {
    from {
      opacity: 0;
      transform: translateX(28px);
    }
  }

  @keyframes reveal {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }

  @keyframes glow {
    0% {
      box-shadow: 0 0 0 0 var(--ll-ok);
    }
    40% {
      transform: scale(1.025);
      box-shadow: 0 0 0 5px color-mix(in srgb, var(--ll-ok) 45%, transparent);
    }
    100% {
      box-shadow: 0 0 0 14px transparent;
    }
  }

  @keyframes shake {
    20%,
    60% {
      transform: translateX(-7px);
    }
    40%,
    80% {
      transform: translateX(7px);
    }
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.3);
    }
    60% {
      transform: scale(1.15);
    }
  }

  @keyframes ray {
    from {
      opacity: 0;
      transform: rotate(var(--turn)) translateY(-16px) scaleY(0.2);
    }
  }

  @media (max-width: 600px) {
    .actions {
      align-items: stretch;
      flex-direction: column;
    }
  }
`;
var Vo = Object.defineProperty, ae = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Vo(e, t, a), a;
};
const Gi = class Gi extends k {
  constructor() {
    super(...arguments), this.profileId = "", this.character = "", this.mode = "guided", this.accepted = 0, this.drawn = 0, this.refused = [], this.busy = !1, this.errorMessage = "", this.queue = Promise.resolve(), this.generation = 0, this.t = (e, t) => ie(N(this.locale(), e), t);
  }
  willUpdate(e) {
    ["character", "mode", "profileId"].some((t) => e.has(t)) && this.restart();
  }
  /** Clears the surface and starts the same character again. */
  restart() {
    this.generation += 1, this.surface?.clear(), this.accepted = 0, this.drawn = 0, this.refused = [], this.result = void 0, this.errorMessage = "", this.model = void 0, this.mode === "guided" && this.loadModel();
  }
  async loadModel() {
    if (this.hass === void 0 || this.character === "") return;
    const e = this.generation;
    try {
      const t = await Mn(this.hass, this.profileId, this.character);
      e === this.generation && (this.model = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = this.describeError(t));
    }
  }
  describeError(e) {
    return typeof e == "object" && e !== null && "message" in e ? String(e.message) : String(e);
  }
  locale() {
    return ce(this.hass);
  }
  onStroke(e) {
    if (this.drawn = e.detail.strokes.length, this.mode === "guided") {
      const { stroke: t, index: i } = e.detail, a = this.generation;
      this.queue = this.queue.then(() => this.checkStroke(t, i, a));
    }
  }
  async checkStroke(e, t, i) {
    const a = this.model?.strokes.length ?? 0;
    if (!(this.hass === void 0 || i !== this.generation) && !(t !== this.accepted || t >= a)) {
      this.busy = !0, this.errorMessage = "";
      try {
        const r = await Pn(
          this.hass,
          this.profileId,
          this.character,
          this.accepted,
          e
        );
        if (i !== this.generation) return;
        r.accepted ? (this.refused = [], this.accepted += 1, this.accepted === a && await this.finish()) : (this.refused = r.defects, this.dropUnchecked());
      } catch (r) {
        if (i !== this.generation) return;
        this.errorMessage = this.describeError(r), this.dropUnchecked();
      } finally {
        this.busy = !1;
      }
    }
  }
  dropUnchecked() {
    for (; (this.surface?.getStrokes().length ?? 0) > this.accepted; ) this.surface?.undo();
  }
  async finish() {
    if (this.hass === void 0 || this.surface === null) return;
    const e = this.generation;
    this.busy = !0, this.errorMessage = "";
    try {
      const { result: t, model: i } = await Dn(
        this.hass,
        this.profileId,
        this.character,
        this.mode === "guided" ? this.surface.getStrokes().slice(0, this.accepted) : this.surface.getStrokes()
      );
      if (e !== this.generation) return;
      this.model = i, this.result = t, this.dispatchEvent(
        new CustomEvent("locklearn-drawn", {
          detail: { character: this.character, grade: t.grade },
          bubbles: !0,
          composed: !0
        })
      );
    } catch (t) {
      e === this.generation && (this.errorMessage = this.describeError(t));
    } finally {
      this.busy = !1;
    }
  }
  describeDefect(e, t = !0) {
    const i = fi[this.locale()], a = (e.severity === "minor" ? i.minorDefects[e.kind] : void 0) ?? i.defects[e.kind];
    if (!t) return a;
    const r = e.drawn_index === null, o = (r ? e.model_index : e.drawn_index) ?? 0, c = this.t(r ? "draw.expectedStroke" : "draw.stroke", { n: o + 1 });
    return `${j(c, this.locale())} ${a.toLocaleLowerCase(this.locale())}`;
  }
  render() {
    const e = this.mode === "guided", t = this.result !== void 0;
    return n`
      <locklearn-draw-surface
        class=${this.refused.length > 0 ? "shake" : ""}
        .language=${this.locale()}
        .model=${this.model}
        .guide=${e || t ? "numbers" : "none"}
        .nextStroke=${e && !t ? this.accepted : -1}
        .defects=${this.result?.defects ?? []}
        .alignment=${this.result?.alignment}
        ?disabled=${t || e && this.model === void 0}
        @locklearn-stroke=${this.onStroke}
        @locklearn-drawing-changed=${(i) => {
      this.drawn = i.detail.strokes.length, t || (this.accepted = Math.min(this.accepted, this.drawn));
    }}
      ></locklearn-draw-surface>
      ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
      <div aria-live="polite">${t ? this.renderResult() : this.renderHint(e)}</div>
      <div class="actions">
        ${t ? n`<ll-button @click=${() => this.restart()}>${this.t("draw.again")}</ll-button>` : e ? n`<ll-button
                ?disabled=${this.model === void 0}
                @click=${() => {
      this.surface?.playGuide();
    }}
                >${this.t("draw.showOrder")}</ll-button
              >` : n`<ll-button
                variant="primary"
                ?disabled=${this.busy || this.drawn === 0}
                @click=${() => {
      this.finish();
    }}
                >${this.t("draw.check")}</ll-button
              >`}
        <slot></slot>
      </div>
    `;
  }
  renderHint(e) {
    return e ? this.refused.length > 0 ? n`<p class="refused">
        ${this.describeDefect(this.refused[0], !1)}. ${this.t("draw.tryAgain")}
      </p>` : n`<p class="muted">${this.t("draw.guidedHelp")}</p>` : n`<p class="muted">${this.t("draw.memoryHelp")}</p>`;
  }
  renderResult() {
    const e = this.result;
    return n`<div class="grade ${e.grade}">
        <b>${e.grade}${e.grade === "A" ? Kt() : l}</b>
        <h3>${this.t(`draw.grade.${e.grade}`)}</h3>
      </div>
      ${e.defects.length === 0 ? l : n`<ul class="defects muted">
            ${e.defects.slice(0, 4).map((t) => n`<li>${this.describeDefect(t)}</li>`)}
          </ul>`}`;
  }
};
Gi.styles = [
  se,
  $`
      :host {
        display: grid;
        gap: var(--ll-space-4);
        width: 100%;
        max-width: none;
        --ll-draw-max-size: min(460px, 58dvh);
      }
      locklearn-draw-surface {
        width: 100%;
      }
      .grade {
        display: flex;
        align-items: center;
        gap: var(--ll-space-4);
        animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
      }
      .grade b {
        position: relative;
        flex: none;
        display: grid;
        place-items: center;
        width: 64px;
        height: 64px;
        border-radius: 50%;
        color: var(--ll-on-lamp);
        background: var(--ll-lamp);
        font: 700 2rem/1 var(--ll-font-display);
        animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
      }
      .grade.D b {
        color: var(--ll-text);
        background: var(--ll-raised);
        border: 1px solid var(--ll-edge);
      }
      .defects {
        display: grid;
        gap: var(--ll-space-1);
        margin: 0;
        padding-inline-start: 1.2em;
      }
      .refused {
        color: var(--ll-ko);
        min-height: 1.5em;
      }
      .shake {
        animation: shake calc(var(--ll-motion-reward) * 0.6) ease-in-out;
      }
    `
];
let H = Gi;
ae([
  m({ attribute: !1 })
], H.prototype, "hass");
ae([
  m()
], H.prototype, "profileId");
ae([
  m()
], H.prototype, "character");
ae([
  m()
], H.prototype, "mode");
ae([
  u()
], H.prototype, "model");
ae([
  u()
], H.prototype, "accepted");
ae([
  u()
], H.prototype, "drawn");
ae([
  u()
], H.prototype, "refused");
ae([
  u()
], H.prototype, "result");
ae([
  u()
], H.prototype, "busy");
ae([
  u()
], H.prototype, "errorMessage");
ae([
  Ge("locklearn-draw-surface")
], H.prototype, "surface");
globalThis.customElements !== void 0 && customElements.get("locklearn-draw-practice") === void 0 && customElements.define("locklearn-draw-practice", H);
function Za(s) {
  return s?.payload.exercise;
}
function Go(s) {
  return typeof s == "object" && s !== null && s.type === "number" && typeof s.value == "string";
}
function Vt(s, e, t, i) {
  const r = new Intl.NumberFormat(t, {
    minimumFractionDigits: e,
    maximumFractionDigits: e
  }).format(s).replace(/^-/, "−");
  return i ? `${r} ${i}` : r;
}
function Xa(s, e) {
  const t = /* @__PURE__ */ new Date(`${s}T00:00:00Z`);
  return Number.isNaN(t.getTime()) ? s : new Intl.DateTimeFormat(e, { dateStyle: "long", timeZone: "UTC" }).format(t);
}
function Gt(s, e) {
  return s.map((t) => {
    if (Array.isArray(t.children)) return Gt(t.children, e);
    if (t.type === "text") return String(t.text ?? "");
    if (t.type === "line_break") return " ";
    if (t.type !== "value") return "";
    const i = String(t.value ?? "");
    if (t.format === "date") return Xa(i, e);
    const a = typeof t.places == "number" ? t.places : 0;
    return Vt(i, a, e, t.unit);
  }).join("");
}
function Qo(s) {
  return typeof s == "string" ? s.trim() === "" : typeof s != "object" || s === null || Object.keys(s).length === 0;
}
function Yo(s) {
  return Object.values(s).some((e) => !Qo(e));
}
function Os(s) {
  return s === "correct" || s === "carried" ? "good" : s === "blank" || s === "partial" ? "rest" : "bad";
}
const Bi = 24;
function Ie(s) {
  return Array.isArray(s) ? s.filter(
    (e) => typeof e == "object" && e !== null && typeof e.type == "string"
  ) : [];
}
const y = (s) => typeof s == "string" ? s : "";
function er(s, e) {
  const t = y(s.value);
  if (s.format === "date") return Xa(t, e.locale);
  const i = typeof s.places == "number" ? s.places : 0;
  return n`<span class="value"
    >${Vt(t, i, e.locale, y(s.unit) || null)}</span
  >`;
}
function ee(s, e, t = 0) {
  return t > Bi ? [] : Ie(s).map((i) => {
    switch (i.type) {
      case "text":
        return y(i.text);
      case "strong":
        return n`<strong>${ee(i.children, e, t + 1)}</strong>`;
      case "emphasis":
        return n`<em>${ee(i.children, e, t + 1)}</em>`;
      case "line_break":
        return n`<br />`;
      case "value":
        return er(i, e);
      case "field":
        return e.field?.(y(i.id)) ?? l;
      default:
        return l;
    }
  });
}
function tr(s, e, t = 0) {
  if (t > Bi) return [];
  const i = (a) => tr(a, e, t + 1);
  return Ie(s).map((a) => {
    switch (a.type) {
      case "text":
        return y(a.text);
      case "value":
        return er(a, e);
      case "fraction":
        return n`<span class="fraction"
          ><span>${i(a.top)}</span><span class="over"> / </span
          ><span>${i(a.bottom)}</span></span
        >`;
      case "power":
        return n`<span>${i(a.base)}<sup>${i(a.exponent)}</sup></span>`;
      case "index":
        return n`<span>${i(a.base)}<sub>${i(a.index)}</sub></span>`;
      default:
        return l;
    }
  });
}
function Jo(s, e, t) {
  const i = Array.isArray(s.rows) ? s.rows : [], a = Array.isArray(s.header) ? s.header : [], r = y(s.caption), o = i.some(
    (d) => Array.isArray(d) && d.some((h) => Ie(h).some((g) => g.type === "field"))
  ), c = a.map((d) => Gt(Ie(d), e.locale));
  return n`<div class="table ${o ? "fill" : ""}" tabindex="0" role="region" aria-label=${r || l}>
    <table>
      ${r === "" ? l : n`<caption>${r}</caption>`}
      ${a.length === 0 ? l : n`<thead>
            <tr>
              ${a.map(
    (d) => n`<th scope="col">${ee(d, e, t + 1)}</th>`
  )}
            </tr>
          </thead>`}
      <tbody>
        ${i.map(
    (d) => n`<tr>
            ${(Array.isArray(d) ? d : []).map(
      (h, g) => n`<td
                class=${el(h) ? "number" : ""}
                data-name=${c[g] || l}
                >${ee(h, e, t + 1)}</td
              >`
    )}
          </tr>`
  )}
      </tbody>
    </table>
  </div>`;
}
function ir(s, e) {
  const t = (i) => n`<tr>
    <td>
      ${i.sign ?? l}${y(i.key) === "" ? l : n`<strong class="value">${y(i.key)}</strong> `}${y(
    i.label
  )}
      ${i.mark ?? l}
    </td>
    <td class="number">${ee(i.left, e)}</td>
    <td class="number">${ee(i.right, e)}</td>
  </tr>`;
  return n`<div class="table two-sided" tabindex="0" role="region" aria-label=${s.title || l}>
    <table>
      ${y(s.title) === "" ? l : n`<caption>${y(s.title)}</caption>`}
      <thead>
        <tr>
          <th scope="col">${y(s.key_label)}</th>
          <th scope="col">${y(s.left_label)}</th>
          <th scope="col">${y(s.right_label)}</th>
        </tr>
      </thead>
      <tbody>
        ${s.rows.map(t)}
      </tbody>
      ${s.total === void 0 ? l : n`<tfoot>${t(s.total)}</tfoot>`}
    </table>
  </div>`;
}
function Zo(s, e) {
  const t = (i) => n`<div>
    <strong>${y(s[`${i}_label`])}</strong>
    <ul>
      ${s.rows.filter((a) => Array.isArray(a[i])).map(
    (a) => n`<li>
            <span>${y(a.key)} ${y(a.label)}</span>
            <span>${ee(a[i], e)}</span>
          </li>`
  )}
    </ul>
    ${s.total === void 0 ? l : n`<div class="sum">
          <span>${y(s.total.label)}</span>
          <span>${ee(s.total[i], e)}</span>
        </div>`}
  </div>`;
  return n`<figure class="t-shape">
    ${y(s.title) === "" ? l : n`<figcaption>${y(s.title)}</figcaption>`}
    <div class="arms">${t("left")}${t("right")}</div>
  </figure>`;
}
function Xo(s, e) {
  if (!Array.isArray(s.rows)) return l;
  const t = s;
  return s.layout === "t" ? Zo(t, e) : ir(t, e);
}
function el(s) {
  const e = Ie(s);
  return e.length === 1 && e[0].type === "value" && e[0].format === "number";
}
function sr(s, e) {
  const t = Ie(s);
  return t.length === 0 || e > 6 ? l : n`<ol>
    ${t.map(
    (i) => n`<li>
        <div>
          <strong>${y(i.label)}</strong>
          ${y(i.detail) === "" ? l : n`<span>${y(i.detail)}</span>`}
        </div>
        ${sr(i.children, e + 1)}
      </li>`
  )}
  </ol>`;
}
function tl(s, e, t) {
  if (t > Bi) return l;
  switch (s.type) {
    case "paragraph":
      return n`<p>${ee(s.children, e, t + 1)}</p>`;
    case "heading": {
      const i = ee(s.children, e, t + 1);
      return s.level === 2 ? n`<h2>${i}</h2>` : s.level === 3 ? n`<h3>${i}</h3>` : n`<h4>${i}</h4>`;
    }
    case "list": {
      const i = (Array.isArray(s.items) ? s.items : []).map(
        (a) => n`<li>${ee(a, e, t + 1)}</li>`
      );
      return s.ordered === !0 ? n`<ol>${i}</ol>` : n`<ul>${i}</ul>`;
    }
    case "table":
      return Jo(s, e, t);
    case "two_sided":
      return Xo(s, e);
    case "callout":
      return n`<aside class="callout ${y(s.tone)}">
        ${y(s.title) === "" ? l : n`<strong>${y(s.title)}</strong>`}
        ${St(s.children, e, t + 1)}
      </aside>`;
    case "image":
      return n`<figure>
        <ll-asset-image asset-id=${y(s.asset_id)} .alt=${y(s.alt)}></ll-asset-image>
        ${y(s.caption) === "" ? l : n`<figcaption>${y(s.caption)}</figcaption>`}
      </figure>`;
    case "formula":
      return n`<p class="formula">${tr(s.children, e)}</p>`;
    case "diagram":
      return n`<figure class="diagram ${s.layout === "tree" ? "tree" : "steps"}">
        ${sr(s.nodes, 1)}
        ${y(s.caption) === "" ? l : n`<figcaption>${y(s.caption)}</figcaption>`}
      </figure>`;
    default:
      return l;
  }
}
function St(s, e, t = 0) {
  return Ie(s).map((i) => tl(i, e, t));
}
const il = $`
  .course {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ll-space-3);
    line-height: 1.55;
    overflow-wrap: anywhere;
  }

  .course p,
  .course h2,
  .course h3,
  .course h4,
  .course figure,
  .course ol,
  .course ul {
    margin: 0;
  }

  .course ol,
  .course ul {
    display: grid;
    gap: var(--ll-space-1, 4px);
    padding-inline-start: 1.5em;
  }

  .course .value {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .course .table {
    max-width: 100%;
    overflow-x: auto;
  }

  .course table {
    width: 100%;
    border-collapse: collapse;
    overflow-wrap: normal;
  }

  .course caption,
  .course figcaption {
    padding-block: 6px;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
    text-align: start;
  }

  .course th,
  .course td {
    padding: 8px 10px;
    border: 1px solid var(--ll-line);
    text-align: start;
    vertical-align: top;
  }

  .course th {
    background: var(--ll-raised);
  }

  .course td.number {
    text-align: end;
  }

  @media (max-width: 480px) {
    .course .fill table,
    .course .fill tbody,
    .course .fill tr {
      display: block;
    }

    .course .fill thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }

    .course .fill tr {
      padding-block: var(--ll-space-2);
      border-top: 1px solid var(--ll-line);
    }

    .course .fill td {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ll-space-3);
      padding: 3px 0;
      border: 0;
    }

    .course .fill td:empty {
      display: none;
    }

    .course .fill td[data-name]:not(:first-child)::before {
      content: attr(data-name);
      color: var(--ll-muted);
      font-size: var(--ll-text-small);
    }

    .course .fill td:first-child {
      font-weight: 700;
    }
  }

  .course .callout {
    display: grid;
    gap: var(--ll-space-2);
    padding: var(--ll-space-3) var(--ll-space-4);
    border: 1px solid var(--ll-line);
    border-inline-start: 4px solid var(--ll-lamp);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
  }

  .course .callout.warning {
    border-inline-start-color: var(--ll-ko);
  }

  .course .two-sided td:first-child {
    width: 60%;
  }

  .course tfoot td {
    border-top-width: 2px;
    font-weight: 700;
  }

  .course .t-shape figcaption {
    padding-block-end: 6px;
    border-bottom: 2px solid var(--ll-text);
    color: var(--ll-text);
    font-weight: 700;
    text-align: center;
  }

  .course .arms {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .course .arms > div {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 6px;
    padding: 8px 10px;
  }

  .course .arms > div + div {
    border-inline-start: 2px solid var(--ll-text);
  }

  .course .arms ul {
    align-content: start;
    padding: 0;
    list-style: none;
  }

  .course .arms li,
  .course .arms .sum {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    column-gap: var(--ll-space-2);
  }

  .course .arms .sum {
    border-top: 1px solid var(--ll-line);
    font-weight: 700;
  }

  .course .formula {
    overflow-x: auto;
    font-size: var(--ll-text-lead);
  }

  .course .fraction {
    display: inline-grid;
    justify-items: center;
    vertical-align: middle;
  }

  .course .fraction > :first-child {
    border-bottom: 1px solid currentcolor;
  }

  .course .fraction .over {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .course .diagram ol {
    padding: 0;
    list-style: none;
  }

  .course .diagram ol ol {
    margin-block-start: var(--ll-space-2);
    margin-inline-start: var(--ll-space-3);
    padding-inline-start: var(--ll-space-3);
    border-inline-start: 2px solid var(--ll-line);
  }

  .course .diagram li > div {
    display: grid;
    padding: 8px 12px;
    border: 1px solid var(--ll-line);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
  }

  .course .diagram.steps li + li::before {
    content: "↓" / "";
    display: block;
    text-align: center;
    color: var(--ll-muted);
  }
`;
const Fs = (s, e, t) => {
  const i = /* @__PURE__ */ new Map();
  for (let a = e; a <= t; a++) i.set(s[a], a);
  return i;
}, sl = Ea(class extends za {
  constructor(s) {
    if (super(s), s.type !== cn.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(s, e, t) {
    let i;
    t === void 0 ? t = e : e !== void 0 && (i = e);
    const a = [], r = [];
    let o = 0;
    for (const c of s) a[o] = i ? i(c, o) : o, r[o] = t(c, o), o++;
    return { values: r, keys: a };
  }
  render(s, e, t) {
    return this.dt(s, e, t).values;
  }
  update(s, [e, t, i]) {
    const a = hn(s), { values: r, keys: o } = this.dt(e, t, i);
    if (!Array.isArray(a)) return this.ut = o, r;
    const c = this.ut ??= [], d = [];
    let h, g, p = 0, f = a.length - 1, v = 0, _ = r.length - 1;
    for (; p <= f && v <= _; ) if (a[p] === null) p++;
    else if (a[f] === null) f--;
    else if (c[p] === o[v]) d[v] = xe(a[p], r[v]), p++, v++;
    else if (c[f] === o[_]) d[_] = xe(a[f], r[_]), f--, _--;
    else if (c[p] === o[_]) d[_] = xe(a[p], r[_]), Je(s, d[_ + 1], a[p]), p++, _--;
    else if (c[f] === o[v]) d[v] = xe(a[f], r[v]), Je(s, a[p], a[f]), f--, v++;
    else if (h === void 0 && (h = Fs(o, v, _), g = Fs(c, p, f)), h.has(c[p])) if (h.has(c[f])) {
      const V = g.get(o[v]), je = V !== void 0 ? a[V] : null;
      if (je === null) {
        const cs = Je(s, a[p]);
        xe(cs, r[v]), d[v] = cs;
      } else d[v] = xe(je, r[v]), Je(s, a[p], je), a[V] = null;
      v++;
    } else Zt(a[f]), f--;
    else Zt(a[p]), p++;
    for (; v <= _; ) {
      const V = Je(s, d[_ + 1]);
      xe(V, r[v]), d[v++] = V;
    }
    for (; p <= f; ) {
      const V = a[p++];
      V !== null && Zt(V);
    }
    return this.ut = o, Ra(s, d), Ee;
  }
}), At = ["left", "right"], js = 40, Tt = 6, wt = () => ({ key: "", left: "", right: "" }), ar = (s) => s.key.trim() === "" && s.left.trim() === "" && s.right.trim() === "", al = { en: ".", fr: "," };
function ei(s, e) {
  const [t, ...i] = s.split(e);
  return /^\d{1,3}$/.test(t) && i.every((r) => /^\d{3}$/.test(r)) ? t + i.join("") : "";
}
function rr(s, e, t) {
  let i = s.replace(/\s+/g, " ").trim();
  if (t) {
    const [d, h] = [i.toLowerCase(), t.toLowerCase()];
    d.endsWith(h) ? i = i.slice(0, -t.length).trim() : d.startsWith(h) && (i = i.slice(t.length).trim());
  }
  i = i.replace(/^\+\s*/, "");
  const a = i.includes(" ");
  if (a) {
    const d = i.split(/[.,]/, 1)[0];
    i = ei(d, " ") + i.slice(d.length);
  }
  const r = i.lastIndexOf(",") > i.lastIndexOf(".") ? "," : ".", o = i.lastIndexOf(r);
  if (o >= 0) {
    const [d, h] = [i.slice(0, o), i.slice(o + 1)], g = r === "," ? "." : ",";
    if (d.includes(r)) {
      if (a || d.includes(g)) return;
      i = ei(i, r);
    } else if (d.includes(g)) {
      if (a) return;
      i = `${ei(d, g)}.${h}`;
    } else
      i = !a && /^[1-9]\d{0,2}$/.test(d) && h.length === 3 && r !== al[e] ? d + h : `${d}.${h}`;
  }
  const c = /^(\d{1,16})(?:\.(\d{1,6}))?$/.exec(i);
  if (c !== null)
    return BigInt(c[1] + (c[2] ?? "").padEnd(Tt, "0"));
}
function rl(s) {
  const e = (s < 0n ? -s : s).toString().padStart(Tt + 1, "0"), t = e.slice(-Tt).replace(/0+$/, ""), i = e.slice(0, -Tt);
  return `${s < 0n ? "-" : ""}${i}${t === "" ? "" : `.${t}`}`;
}
function nl(s, e, t) {
  const i = At.filter((a) => s[a].trim() !== "");
  return s.key.trim() === "" || i.length !== 1 ? !1 : (rr(s[i[0]], e, t) ?? 0n) > 0n;
}
function ol(s, e, t, i) {
  return s.reduce((a, r) => a + (rr(r[e], t, i) ?? 0n), 0n);
}
const Te = (s) => s.normalize("NFD").replace(new RegExp("\\p{Diacritic}", "gu"), "").toLowerCase();
function Bs(s, e, t = 8) {
  const i = Te(e).split(/\s+/).filter(Boolean);
  if (i.length === 0) return [];
  const a = i.join(" "), r = s.filter((c) => Te(c.key).startsWith(a)).sort((c, d) => +(Te(d.key) === a) - +(Te(c.key) === a)), o = s.filter(
    (c) => !r.includes(c) && i.every((d) => Te(`${c.key} ${c.label}`).includes(d))
  );
  return [...r, ...o].slice(0, t);
}
function ll(s, e) {
  const t = Te(e).trim(), i = s[0] === void 0 ? "" : Te(s[0].key);
  return i.startsWith(t) && i !== t ? -1 : 0;
}
function cl(s) {
  return s.filter((e) => !ar(e)).map((e) => Object.fromEntries(Object.entries(e).filter(([, t]) => t.trim() !== "")));
}
function nr(s, e) {
  const t = e.trim().toLowerCase();
  let i;
  for (const a of s) {
    const r = a.key.toLowerCase();
    t.startsWith(r) && r.length > (i?.key.length ?? 0) && (i = a);
  }
  return i?.label ?? "";
}
var dl = Object.defineProperty, we = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && dl(e, t, a), a;
};
const Qi = class Qi extends k {
  constructor() {
    super(...arguments), this.rows = [], this.entries = [], this.language = "en", this.disabled = !1, this.unread = !1, this.open = -1, this.active = 0;
  }
  t(e, t) {
    return ie(N(this.language, e), t);
  }
  updated() {
    this.focusOn !== void 0 && (this.renderRoot.querySelector(this.focusOn)?.focus(), this.focusOn = void 0);
  }
  /** The first thing to correct, or the first cell. */
  async focus() {
    await this.updateComplete, (this.renderRoot.querySelector('[aria-invalid="true"]') ?? this.renderRoot.querySelector("input"))?.focus();
  }
  shownRows() {
    return this.rows.length === 0 ? [wt(), wt()] : this.rows;
  }
  change(e) {
    this.dispatchEvent(new CustomEvent("ll-rows", { detail: e }));
  }
  setCell(e, t, i) {
    this.change(
      this.shownRows().map((a, r) => r === e ? { ...a, [t]: i } : a)
    );
  }
  choose(e, t) {
    this.open = -1, this.setCell(e, "key", t.key), this.focusOn = `#cell-${e}-left`;
  }
  addRow() {
    const e = this.shownRows();
    e.length >= js || (this.focusOn = `#cell-${e.length}-key`, this.change([...e, wt()]));
  }
  removeRow(e) {
    const t = this.shownRows().filter((i, a) => a !== e);
    this.focusOn = `#cell-${Math.min(e, Math.max(0, t.length - 1))}-key`, this.change(t.length === 0 ? [wt()] : t);
  }
  /** Enter goes on to the next cell, and adds a row after the last one. */
  advance(e, t, i) {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    const a = this.shownRows()[t];
    i === "right" || i === "left" && a.left.trim() !== "" ? t + 1 < this.shownRows().length ? this.renderRoot.querySelector(`#cell-${t + 1}-key`)?.focus() : this.addRow() : this.renderRoot.querySelector(`#cell-${t}-${i === "key" ? "left" : "right"}`)?.focus();
  }
  searchKeys(e, t, i) {
    if (this.open === t && i.length > 0) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const a = e.key === "ArrowDown" ? 1 : -1;
        this.active = this.active < 0 && a < 0 ? i.length - 1 : (this.active + a + i.length) % i.length;
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault(), e.stopPropagation(), this.open = -1;
        return;
      }
      if (e.key === "Enter" && this.active >= 0) {
        e.preventDefault(), this.choose(t, i[Math.min(this.active, i.length - 1)]);
        return;
      }
    }
    this.advance(e, t, "key");
  }
  render() {
    const { field: e } = this;
    if (e === void 0) return l;
    const t = this.shownRows();
    return n`<div class="head" aria-hidden="true">
        <span>${e.key_label}</span><span>${e.left_label}</span
        ><span>${e.right_label}</span>
      </div>
      <ol class="grid">
        ${t.map((i, a) => this.renderRow(e, i, a))}
      </ol>
      ${this.renderTotals(e, t)}
      <div class="actions" lang=${this.language}>
        <ll-button @click=${() => this.addRow()} ?disabled=${this.disabled || t.length >= js}
          >${this.t("balance.addRow")}</ll-button
        >
      </div>`;
  }
  renderRow(e, t, i) {
    const a = this.open === i ? Bs(this.entries, t.key) : [], r = this.unread && !ar(t) && !nl(t, this.language, e.unit), o = nr(this.entries, t.key), c = (d) => this.t("balance.cell", { name: d ?? "", n: i + 1 });
    return n`<li class="line">
      <div class="cell key">
        <span class="name" aria-hidden="true">${e.key_label}</span>
        <input
          id=${`cell-${i}-key`}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          maxlength="40"
          aria-label=${c(e.key_label)}
          aria-expanded=${a.length > 0 ? "true" : "false"}
          aria-controls=${`keys-${i}`}
          aria-activedescendant=${a.length > 0 && this.active >= 0 ? `key-${i}-${this.active}` : l}
          aria-describedby=${`label-${i}`}
          aria-invalid=${r ? "true" : "false"}
          .value=${t.key}
          ?disabled=${this.disabled}
          @input=${(d) => {
      const h = d.currentTarget.value;
      this.open = i, this.active = ll(Bs(this.entries, h), h), this.setCell(i, "key", h);
    }}
          @blur=${() => {
      this.open = -1;
    }}
          @keydown=${(d) => this.searchKeys(d, i, a)}
        />
        <span class="label" id=${`label-${i}`}>${o}</span>
        ${a.length === 0 ? l : n`<ul id=${`keys-${i}`} role="listbox" aria-label=${e.key_label ?? ""}>
              ${a.map(
      (d, h) => n`<li
                  id=${`key-${i}-${h}`}
                  role="option"
                  aria-selected=${h === this.active ? "true" : "false"}
                  @mousedown=${(g) => g.preventDefault()}
                  @click=${() => this.choose(i, d)}
                >
                  <strong>${d.key}</strong><span>${d.label}</span>
                </li>`
    )}
            </ul>`}
      </div>
      ${At.map(
      (d) => n`<div class="cell amount ${d}">
          <span class="name" aria-hidden="true">${e[`${d}_label`]}</span>
          <input
            id=${`cell-${i}-${d}`}
            type="text"
            inputmode="decimal"
            autocomplete="off"
            aria-label=${c(e[`${d}_label`])}
            aria-invalid=${r ? "true" : "false"}
            .value=${t[d]}
            ?disabled=${this.disabled}
            @input=${(h) => this.setCell(i, d, h.currentTarget.value)}
            @keydown=${(h) => this.advance(h, i, d)}
          />
        </div>`
    )}
      <button
        type="button"
        class="remove"
        aria-label=${this.t("balance.removeRow", { n: i + 1 })}
        ?disabled=${this.disabled}
        @click=${() => this.removeRow(i)}
      >
        ${D.close}
      </button>
    </li>`;
  }
  renderTotals(e, t) {
    const i = At.map((c) => ol(t, c, this.language, e.unit)), a = i[0] > i[1] ? i[0] - i[1] : i[1] - i[0], r = (c) => Vt(rl(c), e.places ?? 0, this.language, e.unit), o = (c) => e[`${c}_label`];
    return n`<div class="foot">
        <span class="title" lang=${this.language}>${this.t("balance.totals")}</span>
        ${At.map(
      (c, d) => n`<strong><small>${o(c)}</small>${r(i[d])}</strong>`
    )}
      </div>
      <p class="gap ${a === 0n && i[0] > 0n ? "even" : "muted"}" role="status" lang=${this.language}>
        ${i[0] === 0n && i[1] === 0n ? l : a === 0n ? this.t("balance.even") : this.t("balance.gap", { amount: r(a) })}
      </p>`;
  }
};
Qi.styles = [
  se,
  $`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .grid {
        display: grid;
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .head,
      .line,
      .foot {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) 44px;
        align-items: start;
        gap: var(--ll-space-2);
      }

      .head,
      .name {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }

      .cell {
        position: relative;
        display: grid;
        gap: 2px;
        min-width: 0;
      }

      .cell .name {
        display: none;
      }

      .amount input,
      .foot strong {
        text-align: end;
        font-variant-numeric: tabular-nums;
      }

      input[aria-invalid="true"] {
        border-color: var(--ll-ko);
      }

      .label {
        min-height: 1.3em;
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }

      [role="listbox"] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline: 0;
        z-index: 3;
        max-height: 264px;
        margin: 0;
        padding: 4px;
        overflow-y: auto;
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        background: var(--ll-surface);
        box-shadow: 0 8px 24px rgb(0 0 0 / 25%);
        list-style: none;
      }

      [role="option"] {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
        min-height: 44px;
        padding: 4px 10px;
        border-radius: 8px;
        cursor: pointer;
      }

      [role="option"][aria-selected="true"] {
        outline: 2px solid var(--ll-lamp-text);
        outline-offset: -2px;
      }

      [role="option"] strong {
        font-variant-numeric: tabular-nums;
      }

      .remove {
        display: grid;
        place-items: center;
        width: 44px;
        height: 48px;
        padding: 0;
        border: 0;
        color: var(--ll-muted);
        background: transparent;
        cursor: pointer;
      }

      .foot {
        align-items: center;
        padding-block: var(--ll-space-2);
        border-top: 2px solid var(--ll-line);
      }

      .gap {
        min-height: 1.5em;
        margin-block-end: var(--ll-space-2);
      }

      .even {
        color: var(--ll-ok);
      }

      @media (max-width: 600px) {
        .head {
          display: none;
        }

        .line {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px;
          padding-block-end: var(--ll-space-3);
          border-bottom: 1px solid var(--ll-line);
        }

        .line .key {
          grid-column: 1 / 3;
        }

        .line .remove {
          grid-column: 3;
          grid-row: 1;
          margin-block-start: 1.4em;
        }

        .line .left {
          grid-column: 1;
        }

        .cell .name {
          display: block;
        }

        .foot {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px;
        }

        .foot .title {
          grid-column: 1 / -1;
        }

        .foot small {
          display: block;
        }
      }

      @media (min-width: 601px) {
        .foot small {
          display: none;
        }
      }
    `
];
let oe = Qi;
we([
  m({ attribute: !1 })
], oe.prototype, "field");
we([
  m({ attribute: !1 })
], oe.prototype, "rows");
we([
  m({ attribute: !1 })
], oe.prototype, "entries");
we([
  m()
], oe.prototype, "language");
we([
  m({ type: Boolean })
], oe.prototype, "disabled");
we([
  m({ type: Boolean })
], oe.prototype, "unread");
we([
  u()
], oe.prototype, "open");
we([
  u()
], oe.prototype, "active");
globalThis.customElements !== void 0 && customElements.get("ll-balance-table") === void 0 && customElements.define("ll-balance-table", oe);
const or = "exercise-form", Qt = (s) => Array.isArray(s) ? s.filter((e) => typeof e == "string") : [], me = (s, e) => ee(s.content, { locale: e.locale });
function lr(s, e) {
  const t = e.unread.includes(s.id), i = s.type === "number", a = e.answers[s.id];
  return n`<span class="with-unit">
    <input
      id=${`field-${s.id}`}
      form=${or}
      type="text"
      inputmode=${i ? "decimal" : "text"}
      autocomplete="off"
      autocapitalize="off"
      maxlength=${i ? l : 500}
      .value=${typeof a == "string" ? a : ""}
      ?disabled=${e.disabled}
      aria-label=${s.placed === !0 ? s.label : l}
      aria-invalid=${t ? "true" : "false"}
      aria-describedby=${t ? `help-${s.id}` : l}
      @input=${(r) => e.setAnswer(s.id, r.currentTarget.value)}
    />
    ${s.unit ? n`<span>${s.unit}</span>` : l}
  </span>`;
}
function cr(s) {
  const { ctx: e } = s;
  return n`<select
    id=${s.id}
    form=${or}
    aria-label=${s.label ?? l}
    aria-labelledby=${s.labelledBy ?? l}
    ?disabled=${e.disabled}
    @change=${(t) => s.onChange(t.currentTarget.value)}
  >
    <option value="" ?selected=${s.value === ""} lang=${e.locale}>
      ${e.t("exercise.choose")}
    </option>
    ${s.items.map(
    (t) => n`<option value=${t.id} ?selected=${s.value === t.id}>
        ${Gt(t.content, e.locale)}
      </option>`
  )}
  </select>`;
}
function Hs(s, e, t, i) {
  const a = Qt(t.answers[s.id]);
  return n`<div class="marks">
    ${e.map(
    (r, o) => n`<label class="choice">
        <input
          id=${o === 0 ? `field-${s.id}` : l}
          type=${i ? "radio" : "checkbox"}
          name=${`field-${s.id}`}
          .checked=${a.includes(r.id)}
          @change=${(c) => {
      const d = c.currentTarget.checked, h = i ? [] : a.filter((g) => g !== r.id);
      t.setAnswer(s.id, d ? [...h, r.id] : h);
    }}
        />
        <span>${me(r, t)}</span>
      </label>`
  )}
  </div>`;
}
function ul(s, e) {
  const t = e.answers[s.id] ?? {};
  return n`<ul class="pairs">
    ${(s.left ?? []).map(
    (i, a) => n`<li>
        <span id=${`side-${s.id}-${i.id}`}>${me(i, e)}</span>
        ${cr({
      id: a === 0 ? `field-${s.id}` : `field-${s.id}-${i.id}`,
      labelledBy: `side-${s.id}-${i.id}`,
      items: s.right ?? [],
      value: t[i.id] ?? "",
      ctx: e,
      onChange: (r) => {
        const { [i.id]: o, ...c } = t;
        e.setAnswer(s.id, r === "" ? c : { ...c, [i.id]: r });
      }
    })}
      </li>`
  )}
  </ul>`;
}
function hl(s, e) {
  const t = s.items ?? [], i = Qt(e.answers[s.id]), a = i.length === t.length ? i : t.map((o) => o.id), r = (o, c) => {
    const d = [...a], [h] = d.splice(o, 1);
    d.splice(o + c, 0, h), e.setAnswer(s.id, d);
    const g = c === -1 ? 0 : a.length - 1, p = o + c === g ? -c : c;
    e.focus(`#move-${s.id}-${h}-${p === -1 ? "up" : "down"}`);
  };
  return n`<ol class="sortable">
    ${sl(
    a,
    (o) => o,
    (o, c) => {
      const d = t.find((p) => p.id === o);
      if (d === void 0) return l;
      const h = Gt(d.content, e.locale), g = (p) => n`<button
          type="button"
          id=${`move-${s.id}-${o}-${p === -1 ? "up" : "down"}`}
          aria-label=${e.t(p === -1 ? "exercise.moveUp" : "exercise.moveDown", { item: h })}
          ?disabled=${c + p < 0 || c + p >= a.length}
          @click=${() => r(c, p)}
        >
          <span aria-hidden="true">${p === -1 ? "↑" : "↓"}</span>
        </button>`;
      return n`<li>
          <span class="place">${c + 1}</span>
          <span class="content">${me(d, e)}</span>
          ${g(-1)}${g(1)}
        </li>`;
    }
  )}
  </ol>`;
}
const Ws = { left: [], right: [] }, pl = ["left", "right"], ml = (s) => typeof s == "object" && s !== null && "key" in s;
function gl(s, e) {
  const t = { ...s };
  for (const [i, a] of Object.entries(t))
    Array.isArray(a) && a.length > 0 && ml(a[0]) && (t[i] = cl(a));
  for (const [i, a] of Object.entries(e))
    a.left.length > 0 && a.right.length > 0 && (t[i] = [...t[i] ?? [], a]);
  return t;
}
function fl(s, e) {
  const t = e.answers[s.id] ?? [], i = e.marked[s.id] ?? Ws, a = i.left.length > 0 && i.right.length > 0;
  return n`<div class="sides">
      ${pl.map((r) => {
    const o = (s[r] ?? []).filter(
      (c) => !t.some((d) => d[r].includes(c.id))
    );
    return n`<div role="group" aria-labelledby=${`${r}-${s.id}`}>
          <strong id=${`${r}-${s.id}`}
            >${r === "left" ? s.left_label : s.right_label}</strong
          >
          <div class="marks">
            ${o.map(
      (c) => n`<label class="choice">
                <input
                  type="checkbox"
                  .checked=${i[r].includes(c.id)}
                  @change=${(d) => {
        const h = i[r].filter((g) => g !== c.id);
        e.setMarked(s.id, {
          ...i,
          [r]: d.currentTarget.checked ? [...h, c.id] : h
        });
      }}
                />
                <span>${me(c, e)}</span>
              </label>`
    )}
          </div>
        </div>`;
  })}
    </div>
    <ll-button
      id=${`field-${s.id}`}
      lang=${e.locale}
      ?disabled=${!a || e.disabled}
      @click=${() => {
    e.setAnswer(s.id, [...t, i]), e.setMarked(s.id, Ws);
  }}
      >${e.t("exercise.group")}</ll-button
    >
    ${t.length === 0 ? l : n`<ul class="groups" aria-label=${e.t("exercise.groups")}>
          ${t.map(
    (r) => n`<li>
              <span>${dr(s, r, e)}</span>
              <ll-button
                variant="quiet"
                lang=${e.locale}
                ?disabled=${e.disabled}
                @click=${() => e.setAnswer(
      s.id,
      t.filter((o) => o !== r)
    )}
                >${e.t("exercise.ungroup")}</ll-button
              >
            </li>`
  )}
        </ul>`}`;
}
function vl(s, e) {
  return n`<ll-balance-table
    id=${`field-${s.id}`}
    .field=${s}
    .rows=${e.answers[s.id] ?? []}
    .entries=${e.references[s.reference ?? ""]?.entries ?? []}
    .language=${e.locale}
    .disabled=${e.disabled}
    .unread=${e.unread.includes(s.id)}
    @ll-rows=${(t) => e.setAnswer(s.id, t.detail)}
  ></ll-balance-table>`;
}
function bl(s, e) {
  return s.type !== "choice" ? lr(s, e) : cr({
    id: `field-${s.id}`,
    label: s.label,
    items: s.options ?? [],
    value: Qt(e.answers[s.id])[0] ?? "",
    ctx: e,
    onChange: (t) => e.setAnswer(s.id, t === "" ? [] : [t])
  });
}
const yl = {
  number: "exercise.unreadNumber",
  balanced_table: "balance.unread"
};
function bi(s, e) {
  return e.unread.includes(s.id) ? n`<p class="unread" id=${`help-${s.id}`} role="alert" lang=${e.locale}>
    ${s.placed === !0 ? n`<strong>${s.label}</strong> ` : l}
    ${e.t(yl[s.type] ?? "exercise.unread")}
  </p>` : l;
}
function $l(s, e) {
  if (s.type === "number" || s.type === "text")
    return n`<div class="entry">
      <label for=${`field-${s.id}`}>${s.label}</label>
      ${lr(s, e)} ${bi(s, e)}
    </div>`;
  const i = (() => {
    switch (s.type) {
      case "choice":
        return Hs(s, s.options ?? [], e, s.multiple !== !0);
      case "spot_error":
        return Hs(s, s.lines ?? [], e, !1);
      case "match":
        return ul(s, e);
      case "order":
        return hl(s, e);
      case "reconcile":
        return fl(s, e);
      case "balanced_table":
        return vl(s, e);
      default:
        return;
    }
  })();
  return i === void 0 ? n`<p class="unread" lang=${e.locale}>${e.t("exercise.unknownField")}</p>` : n`<fieldset class="entry choice-group" ?disabled=${e.disabled}>
    <legend>${s.label}</legend>
    ${i} ${bi(s, e)}
  </fieldset>`;
}
function dr(s, e, t) {
  const i = (a) => e[a].map((r, o) => {
    const c = s[a]?.find((d) => d.id === r);
    return n`${o === 0 ? "" : " + "}${c === void 0 ? "?" : me(c, t)}`;
  });
  return n`${i("left")} ↔ ${i("right")}`;
}
function yi(s, e) {
  return n`<span
    class="sign ${s ? "ok" : "ko"}"
    role="img"
    aria-label=${e.t(s ? "exercise.status.correct" : "exercise.status.wrong")}
    >${s ? D.check : D.close}</span
  >`;
}
const wl = {
  amount: "balance.mark.amount",
  key: "balance.mark.key",
  extra: "balance.mark.extra"
};
function Ks(s, e, t, i) {
  const a = t.references[s.reference ?? ""]?.entries ?? [], r = e.map((o, c) => {
    const d = i?.rows[c], h = Math.max(s.places ?? 0, o.amount.split(".")[1]?.length ?? 0);
    return {
      key: o.key,
      label: nr(a, o.key),
      [o.side]: [
        { type: "value", format: "number", places: h, value: o.amount, unit: s.unit }
      ],
      sign: d === void 0 ? l : n`${yi(d === "right", t)} `,
      mark: d === void 0 || d === "right" ? l : n`<small class="ko" lang=${t.locale}>${t.t(wl[d])}</small>`
    };
  });
  return n`<div class="course">
    ${ir(
    {
      key_label: s.key_label ?? "",
      left_label: s.left_label ?? "",
      right_label: s.right_label ?? "",
      rows: r
    },
    { locale: t.locale }
  )}
  </div>`;
}
function Ze(s, e, t, i, a) {
  if (Go(e))
    return n`<span class="value"
      >${Vt(e.value, e.places, t.locale, e.unit)}</span
    >`;
  if (typeof e != "object" || e === null) return l;
  const r = e, o = i;
  if (r.type === "text") return r.text ?? "";
  if (r.type === "rows") {
    if (r.rows !== void 0) return Ks(s, r.rows, t, a);
    const c = r.solutions ?? [], d = c[a?.solution ?? 0] ?? [];
    return n`${Ks(s, d, t)}
    ${c.length > 1 ? n`<p class="muted" lang=${t.locale}>${t.t("balance.others")}</p>` : l}`;
  }
  if (r.type === "pairs")
    return n`<ul class="plain">
      ${(s.left ?? []).filter((c) => r.pairs?.[c.id] !== void 0).map((c) => {
      const d = r.pairs?.[c.id], h = s.right?.find((g) => g.id === d);
      return n`<li>
            ${me(c, t)} → ${h === void 0 ? "?" : me(h, t)}
            ${o === void 0 ? l : yi(o.pairs?.[c.id] === d, t)}
          </li>`;
    })}
    </ul>`;
  if (r.type === "groups")
    return n`<ul class="plain">
      ${(r.groups ?? []).map((c) => n`<li>${dr(s, c, t)}</li>`)}
    </ul>`;
  if (r.type === "items") {
    const c = s.options ?? s.lines ?? s.items ?? [], d = Qt(r.ids).map((g) => c.find((p) => p.id === g));
    if (s.placed === !0 && d[0] !== void 0) return n`${me(d[0], t)}`;
    const h = d.map(
      (g) => g === void 0 ? l : n`<li>
            ${me(g, t)}
            ${o === void 0 || s.type === "order" ? l : yi(o.ids?.includes(g.id) === !0, t)}
          </li>`
    );
    return s.type === "order" ? n`<ol class="plain">${h}</ol>` : n`<ul class="plain">${h}</ul>`;
  }
  return l;
}
const kl = $`
  .entry {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }

  .entry > label {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }

  .entry > .with-unit {
    max-width: 22rem;
  }

  .with-unit {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
  }

  .with-unit > span {
    flex: none;
    white-space: nowrap;
  }

  .with-unit input {
    font-variant-numeric: tabular-nums;
  }

  .with-unit input[aria-invalid="true"] {
    border-color: var(--ll-ko);
  }

  /* Inside a sentence or a table. */
  .course .with-unit {
    display: inline-flex;
  }

  .course .with-unit input {
    width: 7.5rem;
  }

  .course p .with-unit,
  .course p select {
    margin: 2px 4px;
    vertical-align: middle;
  }

  .course p select {
    width: auto;
    max-width: 100%;
  }

  .unread {
    color: var(--ll-ko);
    font-size: var(--ll-text-small);
  }

  .marks {
    display: grid;
    gap: var(--ll-space-2);
  }

  .marks .choice {
    display: flex;
    overflow-wrap: anywhere;
  }

  .pairs,
  .sortable,
  .groups,
  .plain {
    display: grid;
    gap: var(--ll-space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .plain {
    gap: 2px;
  }

  ol.plain {
    padding-inline-start: 1.5em;
    list-style: decimal;
  }

  .pairs li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    gap: var(--ll-space-3);
  }

  .sortable li,
  .groups li {
    display: flex;
    align-items: center;
    gap: var(--ll-space-2);
    min-height: 44px;
    padding: 4px 6px 4px 14px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
  }

  .sortable .content,
  .groups li > span {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .place {
    color: var(--ll-muted);
    font-variant-numeric: tabular-nums;
  }

  .sortable button {
    width: 44px;
    height: 44px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-surface);
    font: inherit;
    cursor: pointer;
  }

  .sortable button:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .sides {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ll-space-3);
  }

  .sides > div {
    display: grid;
    align-content: start;
    gap: var(--ll-space-2);
  }

  .sign svg {
    width: 16px;
    height: 16px;
    vertical-align: middle;
  }

  .ok {
    color: var(--ll-ok);
  }

  .ko {
    color: var(--ll-ko);
  }
`;
var _l = Object.defineProperty, F = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && _l(e, t, a), a;
};
const xl = 8e3, Yi = class Yi extends k {
  constructor() {
    super(...arguments), this.language = "en", this.early = !1, this.streak = 0, this.answers = {}, this.marked = {}, this.unread = [], this.references = {}, this.loading = !1, this.slow = !1, this.errorMessage = "", this.startedAt = performance.now(), this.shownDraw = "", this.t = (e, t) => ie(N(this.language, e), t);
  }
  shown() {
    return this.exercise ?? this.question?.payload.exercise;
  }
  willUpdate() {
    const e = this.shown()?.draw_id ?? "";
    e !== this.shownDraw && (this.shownDraw = e, this.answers = {}, this.marked = {}, this.unread = [], this.correction = void 0, this.next = void 0, this.errorMessage = "", this.slow = !1, this.startedAt = performance.now(), this.loadReferences());
  }
  /** Labels help to fill the table. Without them it can still be filled. */
  async loadReferences() {
    const e = this.shown();
    if (!(this.hass === void 0 || e === void 0))
      for (const t of e.fields) {
        const i = t.reference;
        if (!(i === void 0 || this.references[i] !== void 0))
          try {
            const a = await Yn(this.hass, e.draw_id, t.id);
            this.references = { ...this.references, [i]: a };
          } catch {
          }
      }
  }
  updated() {
    if (this.focusOn === void 0) return;
    const e = this.renderRoot.querySelector(this.focusOn);
    this.focusOn = void 0, e?.focus();
  }
  blocks() {
    return { locale: this.language };
  }
  fields() {
    return {
      locale: this.language,
      t: this.t,
      answers: this.answers,
      marked: this.marked,
      unread: this.unread,
      references: this.references,
      disabled: this.loading,
      setAnswer: (e, t) => this.setAnswer(e, t),
      setMarked: (e, t) => {
        this.marked = { ...this.marked, [e]: t };
      },
      focus: (e) => {
        this.focusOn = e;
      }
    };
  }
  /** Fields inside the statement: a control, then what was answered there. */
  statementBlocks(e) {
    const t = this.fields(), i = e.answers, a = e.grading?.fields;
    return {
      locale: this.language,
      field: (r) => {
        const o = e.fields.find((h) => h.id === r);
        if (o === void 0) return l;
        if (i === void 0) return bl(o, t);
        const c = a?.find((h) => h.id === r);
        if (c === void 0)
          return n`<strong class="given">${Ze(o, i[r], t)}</strong>`;
        const d = Os(c.status);
        return n`<span class="given ${d === "good" ? "ok" : d === "bad" ? "ko" : ""}"
          >${c.given === null ? "…" : Ze(o, c.given, t)}<span class="sign"
            >${d === "good" ? D.check : D.close}</span
          ></span
        >`;
      }
    };
  }
  allAnswers() {
    return gl(this.answers, this.marked);
  }
  tell(e, t) {
    this.dispatchEvent(
      new CustomEvent(e, {
        detail: { session: t, correction: this.correction },
        bubbles: !0,
        composed: !0
      })
    );
  }
  async submit(e) {
    const { hass: t, session: i, question: a } = this;
    if (this.loading || t === void 0 || i === void 0 || a === void 0) return;
    this.loading = !0, this.slow = !1, this.errorMessage = "";
    const r = globalThis.setTimeout(() => {
      this.slow = !0, this.loading = !1;
    }, xl);
    try {
      const o = await Jn(t, i, a.question_id, {
        answers: e,
        language: this.language,
        early: this.early,
        elapsedMs: Math.max(0, Math.round(performance.now() - this.startedAt))
      });
      if (this.correction !== void 0 || a !== this.question) return;
      if (!o.recorded) {
        this.unread = o.unrecognized_fields, this.focusOn = `#field-${this.unread[0]}`;
        return;
      }
      this.unread = [], this.correction = o.correction, this.next = o.session, this.focusOn = ".verdict h3", this.tell("ll-exercise-graded", o.session);
    } catch (o) {
      this.errorMessage = o instanceof Error ? o.message : String(o?.message ?? o), await this.reload();
    } finally {
      globalThis.clearTimeout(r), this.loading = !1, this.slow = !1;
    }
  }
  /** Another device may have answered: show where the session really is. */
  async reload() {
    if (!(this.hass === void 0 || this.session === void 0))
      try {
        this.tell("ll-exercise-session", await Q(this.hass, this.session.id));
      } catch {
      }
  }
  async hint() {
    const { hass: e, session: t, question: i } = this;
    if (!(this.loading || e === void 0 || t === void 0 || i === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.tell(
          "ll-exercise-session",
          await Zn(e, t.id, i.question_id)
        );
      } catch (a) {
        this.errorMessage = a instanceof Error ? a.message : String(a?.message ?? a);
      } finally {
        this.loading = !1;
      }
    }
  }
  setAnswer(e, t) {
    this.answers = { ...this.answers, [e]: t }, this.unread = this.unread.filter((i) => i !== e);
  }
  render() {
    const e = this.correction ?? this.shown();
    return e === void 0 ? l : n`<article class="question" lang=${e.language}>
      <h2>${e.title}</h2>
      <div class="course statement">${St(e.statement, this.statementBlocks(e))}</div>
      ${this.renderHints(e)}
      ${this.correction !== void 0 ? this.renderCorrection(this.correction) : e.kind === "example" ? this.renderExample(e) : this.renderForm(e)}
      ${this.errorMessage === "" ? l : n`<div class="error" role="alert" lang=${this.language}>
            <strong>${this.t("exercise.error")}</strong>
            <div>${this.errorMessage}</div>
          </div>`}
      <slot></slot>
    </article>`;
  }
  renderHints(e) {
    return e.kind === "example" || e.hints.length === 0 ? l : n`<div class="notice" role="status">
      <strong lang=${this.language}>${this.t("exercise.hints")}</strong>
      <div class="course">${St(e.hints, this.blocks())}</div>
    </div>`;
  }
  renderForm(e) {
    const t = e.hint_count - e.hints.length, i = this.fields(), a = !Yo(this.allAnswers());
    return n`<form
      id="exercise-form"
      class="setup"
      novalidate
      @submit=${(r) => {
      r.preventDefault(), a || this.submit(this.allAnswers());
    }}
    >
      <fieldset class="fields" ?disabled=${this.loading}>
        ${e.fields.map(
      (r) => r.placed === !0 ? bi(r, i) : $l(r, i)
    )}
      </fieldset>
      ${this.slow ? n`<div class="notice" role="status" lang=${this.language}>
            ${this.t("exercise.slow")}
          </div>` : l}
      <!-- With several fields, Enter needs a native button to send the form. -->
      <button type="submit" hidden></button>
      <div class="actions" lang=${this.language}>
        <ll-button
          variant="primary"
          @click=${() => {
      this.submit(this.allAnswers());
    }}
          ?disabled=${this.loading || a}
          >${this.t("exercise.check")}</ll-button
        >
        <ll-button @click=${() => {
      this.submit({});
    }} ?disabled=${this.loading}
          >${this.t("quiz.idk")}</ll-button
        >
        ${t > 0 ? n`<ll-button variant="quiet" @click=${() => {
      this.hint();
    }} ?disabled=${this.loading}
              >${this.t(t === 1 ? "exercise.lastHint" : "exercise.hint", { n: t })}</ll-button
            >` : l}
      </div>
    </form>`;
  }
  renderExample(e) {
    const t = this.fields();
    return n`<ul class="results">
        ${e.fields.filter((i) => i.placed !== !0).map(
      (i) => n`<li class="result">
            <div>
              <span class="muted">${i.label}</span>
              <div class="given">${Ze(i, e.answers[i.id], t)}</div>
            </div>
          </li>`
    )}
      </ul>
      ${this.renderSolution(e)}`;
  }
  renderSolution(e) {
    return e.solution.length === 0 ? l : n`<section class="setup">
      <h3 lang=${this.language}>${this.t("exercise.solution")}</h3>
      <div class="course">${St(e.solution, this.blocks())}</div>
    </section>`;
  }
  renderCorrection(e) {
    const { verdict: t, result: i, score: a } = e.grading, r = t === "hold" ? "exercise.effectHold" : t === "relearn" ? "exercise.effectRelearn" : void 0;
    return n`<section class="verdict" lang=${this.language}>
        <h3 tabindex="-1" class=${i === "correct" ? "ok" : i === "wrong" ? "ko" : ""}>
          ${i === "correct" ? n`<span class="success" aria-hidden="true">${D.check}${Kt()}</span>` : l}
          ${i === "correct" ? this.t("quiz.correct") : i === "idk" ? this.t("quiz.idkFeedback") : this.t(i === "partial" ? "exercise.partial" : "exercise.wrong", {
      n: Math.floor(a * 100 + 1e-9)
    })}
          ${this.streak >= 3 && i === "correct" ? n`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>` : l}
        </h3>
        ${r === void 0 ? l : n`<p class="muted">${this.t(r)}</p>`}
      </section>
      <ul class="results">
        ${e.grading.fields.map((o) => this.renderResult(e, o))}
      </ul>
      ${this.renderSolution(e)}
      ${this.next === void 0 ? l : n`<div class="actions" lang=${this.language}>
            <ll-button
              variant="primary"
              @click=${() => this.next !== void 0 && this.tell("ll-exercise-done", this.next)}
              >${this.t("quiz.continue")}</ll-button
            >
          </div>`}`;
  }
  renderResult(e, t) {
    const i = e.fields.find((d) => d.id === t.id), a = t.status === "correct";
    if (i === void 0 || a && i.placed === !0) return l;
    const r = Os(t.status), o = this.fields(), c = e.answers[t.id];
    return n`<li class="result ${r}">
      ${r === "good" ? D.check : D.close}
      <div>
        <span class="muted">${i.label}</span>
        <strong lang=${this.language}>${this.t(`exercise.status.${t.status}`)}</strong>
        ${t.given === null ? l : n`<div>
              <span lang=${this.language}
                >${j(this.t("quiz.yourAnswer"), this.language)}</span
              >
              ${Ze(i, t.given, o, a ? void 0 : c, t.details)}
            </div>`}
        ${a ? l : n`<div>
              <span lang=${this.language}
                >${j(this.t("exercise.expected"), this.language)}</span
              >
              <div class="given">${Ze(i, c, o, void 0, t.details)}</div>
            </div>`}
        ${t.details?.turned === !0 ? n`<p lang=${this.language}>
              ${this.t("balance.turned", {
      left: i.left_label ?? "",
      right: i.right_label ?? ""
    })}
            </p>` : l}
        ${t.details?.balanced === !1 ? n`<p lang=${this.language}>${this.t("balance.uneven")}</p>` : l}
        ${t.message === null ? l : n`<p>${t.message}</p>`}
      </div>
    </li>`;
  }
};
Yi.styles = [
  se,
  il,
  kl,
  $`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .fields {
        display: grid;
        gap: var(--ll-space-4);
        margin: 0;
        padding: 0;
        border: 0;
      }

      .results {
        display: grid;
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .result {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 4px var(--ll-space-3);
        padding: var(--ll-space-3);
        border: 1px solid var(--ll-line);
        border-radius: var(--ll-radius-control);
        background: var(--ll-raised);
      }

      .result > svg {
        width: 20px;
        height: 20px;
        margin-block-start: 2px;
      }

      .result.good > svg {
        color: var(--ll-ok);
      }

      .result.bad > svg {
        color: var(--ll-ko);
      }

      .given {
        display: inline;
        font-weight: 700;
      }

      .result > div {
        display: grid;
        gap: 4px;
        grid-column: 2;
      }

      .verdict {
        display: grid;
        gap: var(--ll-space-2);
      }

      /* Focused by the screen itself, to be read first: there is nothing to press. */
      .verdict h3:focus {
        outline: none;
      }

      .verdict h3 {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ll-space-3);
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }
    `
];
let P = Yi;
F([
  m({ attribute: !1 })
], P.prototype, "hass");
F([
  m({ attribute: !1 })
], P.prototype, "session");
F([
  m({ attribute: !1 })
], P.prototype, "question");
F([
  m({ attribute: !1 })
], P.prototype, "exercise");
F([
  m()
], P.prototype, "language");
F([
  m({ type: Boolean })
], P.prototype, "early");
F([
  m({ type: Number })
], P.prototype, "streak");
F([
  u()
], P.prototype, "answers");
F([
  u()
], P.prototype, "marked");
F([
  u()
], P.prototype, "unread");
F([
  u()
], P.prototype, "references");
F([
  u()
], P.prototype, "correction");
F([
  u()
], P.prototype, "next");
F([
  u()
], P.prototype, "loading");
F([
  u()
], P.prototype, "slow");
F([
  u()
], P.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-exercise") === void 0 && customElements.define("locklearn-exercise", P);
const Vs = 10;
function dt(s, e = Math.random) {
  const t = [...s];
  for (let i = t.length - 1; i > 0; i -= 1) {
    const a = Math.floor(e() * (i + 1));
    [t[i], t[a]] = [t[a], t[i]];
  }
  return t;
}
function Sl(s, e = Math.random) {
  const t = s.filter((i) => i.seen);
  return t.length === 0 ? s.slice(0, Vs) : dt(t, e).slice(0, Vs);
}
const Al = [
  ["Hira", new RegExp("\\p{Script=Hiragana}", "u")],
  ["Kana", new RegExp("\\p{Script=Katakana}", "u")],
  ["Hani", new RegExp("\\p{Script=Han}", "u")]
];
function Le(s) {
  return Al.find(([, e]) => e.test(s))?.[0] ?? null;
}
function Tl(s, e) {
  return s === e ? null : s.replaceAll(e, "＿");
}
function Hi(s) {
  return s.sort(
    (e, t) => (
      // A higher priority goes first (SPEC_V1 section 27, ADR-0038).
      t.track.priority - e.track.priority || t.availableNow - e.availableNow || e.track.track_id.localeCompare(t.track.track_id)
    )
  );
}
async function Gs(s, e, t, i) {
  const a = await Promise.all(
    t.map(async (r) => {
      const o = await Re(
        s,
        e,
        r.track_id,
        i
      );
      return { track: r, availableNow: o.available_now };
    })
  );
  return Hi(a.filter((r) => r.availableNow > 0));
}
async function ur(s, e, t, i) {
  if (e === void 0 || t === "") return;
  const a = e.tracks.find((f) => f.track_id === t);
  if (a === void 0) return;
  const r = i === "learn" ? "quiz" : "learn", o = e.profile.profile_id, c = await Re(
    s,
    o,
    t,
    r
  );
  if (c.available_now > 0)
    return {
      trackId: a.track_id,
      trackName: a.name,
      mode: r,
      availableNow: c.available_now
    };
  const d = e.tracks.filter((f) => f.track_id !== t), h = await Gs(s, o, d, i);
  if (h.length > 0) {
    const f = h[0];
    return {
      trackId: f.track.track_id,
      trackName: f.track.name,
      mode: i,
      availableNow: f.availableNow
    };
  }
  const g = await Gs(s, o, d, r);
  if (g.length === 0) return;
  const p = g[0];
  return {
    trackId: p.track.track_id,
    trackName: p.track.name,
    mode: r,
    availableNow: p.availableNow
  };
}
const ql = [
  "home",
  "learn",
  "quiz",
  "exam",
  "draw",
  "play",
  "stats",
  "learning",
  "profiles",
  "tracks",
  "packs",
  "sources",
  "settings"
], Cl = "home", ti = "/locklearn", $i = "/locklearn_app";
function hr(s) {
  return s === $i || s.startsWith(`${$i}/`);
}
function ii(s) {
  const t = s.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean), i = t[0] === "locklearn" || hr(`/${t[0]}`) ? t[1] : t[0];
  return ql.includes(i) ? i : Cl;
}
function pr(s, e = globalThis.location?.pathname ?? ti) {
  return hr(e) ? `${$i}/${s === "home" ? "" : s}` : s === "home" ? ti : `${ti}/${s}`;
}
function te(s) {
  const e = pr(s);
  globalThis.location?.pathname !== e && (globalThis.history?.pushState({}, "", e), globalThis.dispatchEvent?.(new PopStateEvent("popstate")));
}
function qt(s) {
  return s != null && ["learn", "learning", "bounded"].includes(s.session_type) && ["active", "paused"].includes(s.status) && // Prepared without any card: there is nothing to go back to.
  s.question_count > 0;
}
function Qs(s) {
  return s?.payload.selection?.progress_state === "new";
}
function Ul(s) {
  const e = s?.payload.available_at_utc;
  if (typeof e != "string") return null;
  const t = Date.parse(e);
  return Number.isNaN(t) ? null : t;
}
function Ys(s) {
  return s !== void 0 && s.role !== "viewer";
}
function si(s) {
  if (s === void 0) return null;
  let e;
  for (const t of s.blockers) {
    if (t.code !== "scheduled_step" || t.until_utc === null) continue;
    const i = Date.parse(t.until_utc);
    Number.isNaN(i) || (e === void 0 || i < e.timestamp) && (e = { raw: t.until_utc, timestamp: i });
  }
  return e?.raw ?? null;
}
function El(s) {
  return s === void 0 ? 0 : s.blockers.filter((e) => e.code === "scheduled_step").reduce((e, t) => e + t.count, 0);
}
const zl = 3, Rl = 5;
function Ml(s) {
  if (typeof s != "object" || s === null) return !1;
  const e = s;
  return e.kind === "learning" && e.action === "known_already";
}
function Pl(s) {
  let e = 0, t = 0;
  for (const [i, a] of s.entries()) {
    if (Ml(a.answer)) {
      if (e += 1, t += 1, t >= zl || e >= Rl)
        return i;
      continue;
    }
    t = 0;
  }
  return null;
}
function Dl(s) {
  return s.length === 0 ? !1 : Pl(s) === s.length - 1;
}
const Nl = {
  "": "あいうえお",
  k: "かきくけこ",
  s: "さしすせそ",
  t: "たちつてと",
  n: "なにぬねの",
  h: "はひふへほ",
  m: "まみむめも",
  r: "らりるれろ",
  g: "がぎぐげご",
  z: "ざじずぜぞ",
  d: "だぢづでど",
  b: "ばびぶべぼ",
  p: "ぱぴぷぺぽ"
}, Il = {
  ky: "き",
  sy: "し",
  ty: "ち",
  ny: "に",
  hy: "ひ",
  my: "み",
  ry: "り",
  gy: "ぎ",
  zy: "じ",
  by: "び",
  py: "ぴ",
  sh: "し",
  ch: "ち",
  j: "じ"
}, ut = /* @__PURE__ */ new Map([
  ["ya", "や"],
  ["yu", "ゆ"],
  ["yo", "よ"],
  ["wa", "わ"],
  ["wo", "を"],
  ["shi", "し"],
  ["chi", "ち"],
  ["tsu", "つ"],
  ["fu", "ふ"],
  ["ji", "じ"]
]);
for (const [s, e] of Object.entries(Nl))
  [..."aiueo"].forEach((t, i) => ut.set(s + t, [...e][i]));
for (const [s, e] of Object.entries(Il))
  for (const [t, i] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]])
    ut.set(s + t, e + i);
function Js(s) {
  const e = s.toLowerCase();
  let t = "", i = 0;
  for (; i < e.length; ) {
    const a = e[i], r = [3, 2, 1].find((o) => ut.has(e.slice(i, i + o)));
    r !== void 0 ? (t += ut.get(e.slice(i, i + r)), i += r) : a === "n" && e[i + 1] !== "y" ? (t += "ん", i += e[i + 1] === "n" && !/[aiueoy]/.test(e[i + 2] ?? "") ? 2 : 1) : a === e[i + 1] && /[a-z]/.test(a) ? (t += "っ", i += 1) : (t += a, i += 1);
  }
  return t;
}
function wi(s) {
  return s.replace(/[ァ-ヶ]/g, (e) => String.fromCharCode(e.charCodeAt(0) - 96));
}
const Ll = {
  ふぁ: "fa",
  ふぃ: "fi",
  ふぇ: "fe",
  ふぉ: "fo",
  てぃ: "ti",
  でぃ: "di",
  とぅ: "tu",
  どぅ: "du",
  うぃ: "wi",
  うぇ: "we",
  うぉ: "wo",
  ゔぁ: "va",
  ゔぃ: "vi",
  ゔぇ: "ve",
  ゔぉ: "vo",
  ゔ: "vu",
  しぇ: "she",
  ちぇ: "che",
  じぇ: "je",
  つぁ: "tsa"
}, Ce = new Map(Object.entries(Ll));
for (const [s, e] of ut) Ce.has(e) || Ce.set(e, s);
for (const [s, e] of [["ji", "ぢ"], ["zu", "づ"], ["o", "を"]]) Ce.set(e, s);
for (const [s, e] of [["sh", "し"], ["ch", "ち"], ["j", "じ"]])
  for (const [t, i] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]])
    Ce.set(e + i, s + t);
const Zs = {
  こんにちは: "konnichiwa",
  こんばんは: "konbanwa"
};
function Ol(s) {
  const e = wi(s);
  if (Zs[e] !== void 0) return Zs[e];
  let t = "", i = !1;
  for (let a = 0; a < e.length; ) {
    const r = e[a];
    if (r === "っ") {
      i = !0, a += 1;
      continue;
    }
    if (r === "ー") {
      t += /[aiueo]$/.exec(t)?.[0] ?? "", a += 1;
      continue;
    }
    if (r === "ん") {
      const d = Ce.get(e[a + 1] ?? "") ?? "";
      t += /^[aiueoy]/.test(d) ? "n'" : "n", a += 1;
      continue;
    }
    const o = [2, 1].find((d) => Ce.has(e.slice(a, a + d)));
    if (o === void 0) return;
    const c = Ce.get(e.slice(a, a + o));
    t += (i ? c.startsWith("ch") ? "t" : c[0] : "") + c, i = !1, a += o;
  }
  return t === "" ? void 0 : t;
}
const mr = ["auto", "both", "kana", "romaji"], Fl = {
  ぁ: "あ",
  ぃ: "い",
  ぅ: "う",
  ぇ: "え",
  ぉ: "お",
  っ: "つ",
  ゃ: "や",
  ゅ: "ゆ",
  ょ: "よ",
  ァ: "ア",
  ィ: "イ",
  ゥ: "ウ",
  ェ: "エ",
  ォ: "オ",
  ッ: "ツ",
  ャ: "ヤ",
  ュ: "ユ",
  ョ: "ヨ"
};
function jl(s) {
  const e = [...s.normalize("NFD")].filter((t) => /[ぁ-ゖァ-ヺ]/.test(t));
  return [...new Set(e.map((t) => Fl[t] ?? t))];
}
function Bl(s, e) {
  return s.split("-")[0].toLowerCase() === e.split("-")[0].toLowerCase();
}
function Xs(s, e, t, i, a) {
  if (t === void 0 || e?.toLowerCase() !== "ja")
    return { segments: a ?? null, romaji: null };
  const r = a ?? Ca({ ruby_segments: t.readings[s] }, s), o = i != null && Bl(e, i), c = o ? null : r, d = c === null ? s : c.map((p) => p.reading ?? p.text).join(""), h = t.aid === "kana" || o && i.toLowerCase() === "ja-latn" ? void 0 : Ol(d), g = t.aid === "auto" && jl(d).every((p) => t.fluent_kana.includes(p));
  return {
    segments: t.aid === "romaji" && h !== void 0 ? null : c,
    romaji: h === void 0 || g ? null : h
  };
}
function ea(s, e) {
  const t = e.segments === null ? s : n`${e.segments.map(
    (i) => i.reading === null ? i.text : n`<ruby>${i.text}<rp>(</rp><rt>${i.reading}</rt><rp>)</rp></ruby>`
  )}`;
  return e.romaji === null ? t : n`<span class="read"
        ><span>${t}</span
        ><span class="romaji" lang="ja-Latn" aria-hidden="true">${e.romaji}</span></span
      >`;
}
class Wi {
  constructor(e, t) {
    this.host = e, this.scope = t, this.key = "", e.addController(this);
  }
  /** After the render, once the screen has settled on a Track. */
  hostUpdated() {
    const { hass: e, profileId: t, trackId: i, version: a = "" } = this.scope();
    if (e === void 0 || !t || !i) return;
    const r = `${t}|${i}`, o = `${r}|${a}`;
    o !== this.key && (this.key.startsWith(`${r}|`) || (this.state = void 0), this.key = o, zn(e, t, i).then(
      (c) => {
        o === this.key && (this.state = c, this.host.requestUpdate());
      },
      () => {
      }
    ));
  }
  /** A text of a card, with its reading. See `readingOf` for `other`. */
  text(e, t, i) {
    return n`<span class="content-block" lang=${t || l}
      >${ea(e, Xs(e, t, this.state, i))}</span
    >`;
  }
  /** The same for the blocks of a card, which carry their own reading. */
  block(e) {
    return (t, i, a) => ea(t, Xs(t, a, this.state, e, i));
  }
}
function Yt(s) {
  const e = s?.learning_preferences, t = typeof e == "object" && e !== null ? e.reading_aid : void 0;
  return mr.find((i) => i === t) ?? "auto";
}
var Hl = Object.defineProperty, w = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Hl(e, t, a), a;
};
function Xe() {
  return globalThis.performance?.now() ?? Date.now();
}
const Ji = class Ji extends k {
  constructor() {
    super(...arguments), this.trackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.mnemonic = "", this.reportMessage = "", this.forceEarlyCurrent = !1, this.submissionSlow = !1, this.knownNoticeVisible = !1, this.levelTest = !1, this.calibrationSetup = !1, this.calibrationSize = 20, this.hasNotificationTarget = !1, this.knownBulkGuardVisible = !1, this.reading = new Wi(this, () => ({
      hass: this.hass,
      profileId: this.profile?.profile_id,
      trackId: this.session?.track_id ?? this.trackId,
      version: `${Yt(this.profile?.settings)}|${this.session?.id ?? ""}`
    })), this.announced = !1, this.questionStartedAt = Xe(), this.questionId = null, this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.writing = "", this.t = (e, t) => ie(N(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), globalThis.addEventListener("focus", this.refreshOnReturn), globalThis.addEventListener("online", this.refreshOnReturn), globalThis.addEventListener("pageshow", this.refreshOnReturn), document.addEventListener("visibilitychange", this.refreshOnReturn);
  }
  disconnectedCallback() {
    this.clearAvailabilityTimer(), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer), this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), this.knownUndoTimer !== void 0 && globalThis.clearTimeout(this.knownUndoTimer), globalThis.removeEventListener("focus", this.refreshOnReturn), globalThis.removeEventListener("online", this.refreshOnReturn), globalThis.removeEventListener("pageshow", this.refreshOnReturn), document.removeEventListener("visibilitychange", this.refreshOnReturn), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("levelTest") && this.levelTest && (this.calibrationSetup = !0);
  }
  /** The panel hides its menu while a session is on screen. */
  announce() {
    const e = this.isRunning();
    e !== this.announced && (this.announced = e, this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: e },
        bubbles: !0,
        composed: !0
      })
    ), !e && this.session !== void 0 && this.dispatchEvent(
      new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 })
    ));
  }
  updated(e) {
    if (this.announce(), e.has("profile") || e.has("dashboard")) {
      const t = this.tracks();
      t.some((i) => i.track_id === this.trackId) || (this.trackId = t[0]?.track_id ?? ""), e.has("profile") && (this.session = void 0, this.resetQuestionUi()), this.refreshAvailability();
    }
    e.has("externalSession") && this.externalSession !== void 0 && this.profile !== void 0 && this.externalSession.profile_id === this.profile.profile_id && (this.trackId = this.externalSession.track_id ?? this.trackId, this.applySession(this.externalSession), this.externalSession.settings.leeches_only === !0 && (this.notice = this.t("learn.targetedSession")), this.dispatchEvent(
      new CustomEvent("locklearn-session-handoff-consumed", {
        bubbles: !0,
        composed: !0
      })
    ));
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return Bt(e);
  }
  tracks() {
    return this.dashboard?.tracks ?? [];
  }
  selectedTrack() {
    return this.tracks().find((e) => e.track_id === this.trackId);
  }
  setTrack(e) {
    const t = e.currentTarget;
    t instanceof HTMLSelectElement && (this.trackId = t.value, this.session = void 0, this.errorMessage = "", this.notice = "", this.resetQuestionUi(), this.refreshAvailability());
  }
  resetQuestionUi() {
    this.clearAvailabilityTimer(), this.waitingUntil = void 0, this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.pendingIdkLatency = void 0, this.mnemonic = "", this.reportMessage = "", this.notice = "", this.forceEarlyCurrent = !1, this.questionStartedAt = Xe(), this.questionId = this.session?.current_question?.question_id ?? null;
  }
  clearAvailabilityTimer() {
    this.availabilityTimer !== void 0 && (globalThis.clearTimeout(this.availabilityTimer), this.availabilityTimer = void 0);
  }
  scheduleCurrentQuestionAvailability() {
    const e = Ul(this.session?.current_question);
    e === null || e <= Date.now() || (this.waitingUntil = new Date(e).toISOString(), this.availabilityTimer = globalThis.setTimeout(() => {
      this.availabilityTimer = void 0, this.waitingUntil = void 0, this.questionStartedAt = Xe();
    }, e - Date.now()));
  }
  applySession(e) {
    const i = (e.current_question?.question_id ?? null) !== this.questionId;
    this.session = e, i && (this.resetQuestionUi(), this.scheduleCurrentQuestionAvailability());
  }
  async refreshAvailability() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") {
      this.availability = void 0;
      return;
    }
    try {
      this.availability = await Re(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.readyAlternative = this.availability.available_now === 0 ? await ur(this.hass, this.dashboard, this.trackId, "learn") : void 0, this.reminder = await Oa(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.hasNotificationTarget = (await Di(this.hass, this.profile.profile_id)).some((i) => i.enabled), this.calibrationFollowup = await Qn(
        this.hass,
        this.profile.profile_id,
        this.trackId
      ), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
      const t = [
        si(this.availability),
        this.availability.next_available_at_utc
      ].filter((i) => i !== null).map((i) => Date.parse(i)).filter((i) => !Number.isNaN(i) && i > Date.now()).sort((i, a) => i - a)[0];
      if (t !== void 0) {
        const i = t - Date.now();
        i > 0 && i < 2147e6 && (this.nextDueTimer = globalThis.setTimeout(() => {
          this.nextDueTimer = void 0, this.refreshAvailability();
        }, i + 250));
      }
    } catch {
      this.availability = void 0, this.readyAlternative = void 0, this.calibrationFollowup = void 0;
    }
  }
  async openReadyAlternative() {
    if (this.hass === void 0 || this.profile === void 0 || this.readyAlternative === void 0) return;
    const e = this.readyAlternative;
    this.loading = !0, this.errorMessage = "";
    try {
      if (e.mode === "learn") {
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await Rt(
          this.hass,
          this.profile.profile_id,
          e.trackId
        )), await this.refreshAvailability();
        return;
      }
      const t = await lt(
        this.hass,
        this.profile.profile_id,
        e.trackId
      );
      this.dispatchEvent(new CustomEvent("locklearn-open-session", {
        detail: { session: t },
        bubbles: !0,
        composed: !0
      }));
    } catch (t) {
      this.errorMessage = t instanceof Error ? t.message : String(t);
    } finally {
      this.loading = !1;
    }
  }
  dueLabel(e) {
    return Ya(e, this.locale(), this.t("learn.inAbout"), this.profile?.timezone);
  }
  continueCurrentEarly() {
    this.clearAvailabilityTimer(), this.waitingUntil = void 0, this.forceEarlyCurrent = !0, this.questionStartedAt = Xe();
  }
  elapsedMs() {
    return Math.max(0, Math.round(Xe() - this.questionStartedAt));
  }
  beginSubmissionWatch() {
    this.submissionSlow = !1, this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), this.submissionTimer = globalThis.setTimeout(() => {
      this.submissionTimer = void 0, this.submissionSlow = !0;
    }, 8e3);
  }
  endSubmissionWatch() {
    this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), this.submissionTimer = void 0, this.submissionSlow = !1;
  }
  async verifySubmission() {
    if (!(this.hass === void 0 || this.session === void 0))
      try {
        const e = this.retryRequest?.session ?? this.session, t = await Q(this.hass, e.id), i = t.version !== e.version || t.current_question?.question_id !== e.current_question?.question_id;
        this.applySession(t), i ? (this.loading = !1, this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("learn.answerApplied")) : (this.loading = !1, this.submissionSlow = !0, this.notice = this.t("learn.answerNotConfirmed"));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      }
  }
  async retrySubmission() {
    if (this.hass === void 0 || this.retryRequest === void 0) return;
    const e = this.retryRequest;
    this.loading = !0, this.errorMessage = "";
    try {
      const t = await Q(this.hass, e.session.id);
      if (!(t.version === e.session.version && t.current_question?.question_id === e.questionId)) {
        this.applySession(t), this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("learn.answerApplied");
        return;
      }
      this.applySession(await Xt(
        this.hass,
        e.session,
        e.questionId,
        e.answer
      )), this.retryRequest = void 0, this.endSubmissionWatch(), await this.refreshAvailability();
    } catch (t) {
      await this.recover(t);
    } finally {
      this.loading = !1;
    }
  }
  async armReminder() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "")) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.reminder = await Fa(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderArmed");
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async cancelReminder() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "")) {
      this.loading = !0;
      try {
        this.reminder = await ja(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderCancelled");
      } finally {
        this.loading = !1;
      }
    }
  }
  openCalibrationSetup() {
    this.calibrationSetup = !0;
  }
  closeCalibrationSetup() {
    this.calibrationSetup = !1;
  }
  async startCalibration() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "")) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await Kn(
          this.hass,
          this.profile.profile_id,
          this.trackId,
          this.calibrationSize
        );
        this.calibrationSetup = !1, this.dispatchEvent(new CustomEvent("locklearn-open-session", {
          detail: { session: e },
          bubbles: !0,
          composed: !0
        }));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  bulkGuardStorageKey(e) {
    return `locklearn:known-bulk-guard:${e}`;
  }
  maybeShowKnownBulkGuard() {
    if (this.session === void 0 || !Dl(this.session.answers)) return;
    const e = this.bulkGuardStorageKey(this.session.id);
    globalThis.localStorage?.getItem(e) !== "shown" && (globalThis.localStorage?.setItem(e, "shown"), this.knownBulkGuardVisible = !0);
  }
  dismissKnownBulkGuard() {
    this.knownBulkGuardVisible = !1;
  }
  startCalibrationFromBulkGuard() {
    this.knownBulkGuardVisible = !1, this.calibrationSetup = !0;
  }
  async markKnownAlready(e) {
    if (this.lastKnownCardKey = e.card_key, !await this.learningAction("known_already")) {
      this.lastKnownCardKey = void 0;
      return;
    }
    this.maybeShowKnownBulkGuard(), this.lastKnownCardKey === e.card_key && (this.notice = "", this.knownNoticeVisible = !0, this.knownUndoTimer !== void 0 && globalThis.clearTimeout(this.knownUndoTimer), this.knownUndoTimer = globalThis.setTimeout(() => {
      this.knownUndoTimer = void 0, this.knownNoticeVisible = !1, this.lastKnownCardKey = void 0;
    }, 8e3));
  }
  async undoKnownAlready() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || this.session.track_id === null || this.lastKnownCardKey === void 0)) {
      this.loading = !0;
      try {
        await La(this.hass, this.profile.profile_id, this.session.track_id, this.lastKnownCardKey), this.lastKnownCardKey = void 0, this.knownNoticeVisible = !1, this.knownUndoTimer !== void 0 && globalThis.clearTimeout(this.knownUndoTimer), this.knownUndoTimer = void 0, this.notice = this.t("learn.knownUndone"), await this.refreshAvailability();
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async start(e = !1) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !Ys(this.profile))) {
      this.loading = !0, this.errorMessage = "", this.notice = "";
      try {
        const t = await Rt(
          this.hass,
          this.profile.profile_id,
          this.trackId,
          void 0,
          e
        );
        this.applySession(t), await this.refreshAvailability();
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async resume() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !qt(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(await Q(this.hass, e.session_id)), await this.refreshAvailability();
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  /** Ends the unfinished session for good; the answers already given are kept. */
  async stop() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !qt(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Ii(this.hass, e.session_id), this.endedSessionId = e.session_id, this.notice = this.t("session.stopped"), this.dispatchEvent(
          new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 })
        ), await this.refreshAvailability();
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async recover(e) {
    if (this.hass !== void 0 && this.session !== void 0)
      try {
        this.applySession(await Q(this.hass, this.session.id)), this.notice = this.t("learn.reloaded");
        return;
      } catch {
      }
    this.errorMessage = e instanceof Error ? e.message : String(e);
  }
  async finalizeIfDone(e) {
    return this.hass !== void 0 && e.status === "active" && e.current_question === null && e.question_count > 0 ? Ni(this.hass, e) : e;
  }
  async learningAction(e, t) {
    const i = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || i === null || i === void 0) return !1;
    const a = this.session, r = {
      kind: "learning",
      action: e,
      hint_used: this.hintUsed,
      presentation_to_answer_ms: t ?? this.elapsedMs(),
      ...this.forceEarlyCurrent ? { force_early: !0 } : {}
    };
    this.retryRequest = {
      session: a,
      questionId: i.question_id,
      answer: r
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const o = await Xt(
        this.hass,
        a,
        i.question_id,
        r
      );
      return this.retryRequest = void 0, this.applySession(await this.finalizeIfDone(o)), await this.refreshAvailability(), !0;
    } catch (o) {
      return await this.recover(o), !1;
    } finally {
      this.loading = !1, this.endSubmissionWatch();
    }
  }
  reveal() {
    this.revealed = !0;
  }
  idk() {
    this.pendingIdkLatency = this.elapsedMs(), this.pendingIdk = !0, this.revealed = !0;
  }
  showHint() {
    this.hintUsed = !0;
  }
  async setUserState(e) {
    const t = this.session?.current_question;
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || t === null || t === void 0 || this.session.track_id === null)) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Ia(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          t.card_key,
          e
        );
        const i = await Xt(
          this.hass,
          this.session,
          t.question_id,
          { kind: "user_state", action: e }
        );
        this.applySession(await this.finalizeIfDone(i)), await this.refreshAvailability();
      } catch (i) {
        await this.recover(i);
      } finally {
        this.loading = !1;
      }
    }
  }
  async report() {
    const e = this.session?.current_question;
    if (!(this.hass === void 0 || this.profile === void 0 || this.session?.track_id === null || this.session === void 0 || e === null || e === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Ba(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          e,
          this.reportMessage
        ), this.notice = this.t("learn.reported"), this.reportMessage = "";
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async saveMnemonic() {
    const e = this.session?.current_question;
    if (!(this.hass === void 0 || this.profile === void 0 || e === null || e === void 0 || this.mnemonic.trim() === "")) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Ha(
          this.hass,
          this.profile.profile_id,
          e.card_key,
          this.mnemonic
        ), this.notice = this.t("learn.mnemonicSaved"), this.mnemonic = "";
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  renderReminderAction() {
    return si(this.availability) === null ? l : this.hasNotificationTarget ? this.reminder?.active ? n`<ll-button
          variant="quiet"
          @click=${() => {
      this.cancelReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("learn.cancelReminder")}</ll-button
        >` : n`<ll-button
          variant="quiet"
          @click=${() => {
      this.armReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("learn.remindRecall")}</ll-button
        >` : n`<ll-button variant="quiet" @click=${() => te("settings")}
        >${this.t("learn.configureNotifications")}</ll-button
      >`;
  }
  /** Returns the one useful date: the next recall, else the next available card. */
  renderNextStep() {
    const e = si(this.availability), t = this.availability?.next_available_at_utc ?? null, i = e ?? t;
    if (i === null) return l;
    const a = e !== null ? "learn.nextRecall" : this.availability?.next_available_reason === "new_quota" ? "learn.quotaReset" : "learn.nextAvailable";
    return n`<p class="muted">${j(this.t(a), this.locale())} <strong>${this.dueLabel(i)}</strong></p>`;
  }
  renderContinueEarly(e) {
    const t = this.availability;
    return t === void 0 || t.forceable_early <= 0 ? l : n`
      <div class="actions">
        <ll-button
          variant=${e ? "primary" : "secondary"}
          @click=${() => {
      this.start(!0);
    }}
          ?disabled=${this.loading}
          >${this.t("learn.continueNow")}</ll-button
        >
      </div>
      <p class="muted">
        ${this.t(t.forceable_new > 0 ? "learn.overrideNewHelp" : "learn.continueEarlyHelp")}
      </p>
    `;
  }
  /** True while cards are on screen: the setup and the menu step aside. */
  isRunning() {
    return this.session !== void 0 && this.session.current_question !== null && this.session.status !== "completed";
  }
  leave() {
    this.session = void 0, this.errorMessage = "", this.resetQuestionUi(), this.dispatchEvent(new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 }));
  }
  render() {
    return this.profile === void 0 ? l : Ys(this.profile) ? this.tracks().length === 0 ? n`<ll-card><p>${this.t("learn.noTracks")}</p></ll-card>` : n`
      <section class="stack">
        ${this.calibrationSetup ? this.renderCalibrationSetup() : this.session === void 0 || this.session.question_count === 0 ? this.renderSetup() : l}
        ${this.loading && this.session === void 0 ? n`<div class="notice" role="status">${this.t("learn.loading")}</div>` : l}
        ${this.errorMessage ? n`<div class="error" role="alert">
              <strong>${this.t("learn.error")}</strong>
              <div>${this.errorMessage}</div>
            </div>` : l}
        ${this.submissionSlow ? n`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("learn.answerUnconfirmed")}</strong>
              <div class="actions">
                <ll-button @click=${() => {
      this.verifySubmission();
    }}
                  >${this.t("learn.verify")}</ll-button
                >
                ${this.retryRequest === void 0 ? l : n`<ll-button @click=${() => {
      this.retrySubmission();
    }}
                      >${this.t("learn.retryAnswer")}</ll-button
                    >`}
              </div>
            </div>` : l}
        ${this.notice ? n`<div class="notice" role="status" aria-live="polite">${this.notice}</div>` : l}
        ${this.renderSession()}
        <ll-sheet
          .open=${this.knownBulkGuardVisible}
          .heading=${this.t("learn.bulkGuardTitle")}
          .closeLabel=${this.t("common.close")}
          @ll-close=${this.dismissKnownBulkGuard}
        >
          <div class="setup sheet-body">
            <p>${this.t("learn.bulkGuardBody")}</p>
            <div class="actions">
              <ll-button variant="primary" @click=${this.startCalibrationFromBulkGuard}
                >${this.t("learn.bulkGuardCalibrate")}</ll-button
              >
              <ll-button @click=${this.dismissKnownBulkGuard}
                >${this.t("learn.bulkGuardContinue")}</ll-button
              >
            </div>
          </div>
        </ll-sheet>
        ${this.knownNoticeVisible && this.lastKnownCardKey !== void 0 ? n`<div class="known-snackbar" role="status" aria-live="polite">
              <span>${this.t("learn.knownPending")}</span>
              <ll-button @click=${() => {
      this.undoKnownAlready();
    }} ?disabled=${this.loading}
                >${this.t("learn.undo")}</ll-button
              >
            </div>` : l}
        ${this.concernedFilter === void 0 ? l : n`<locklearn-concerned-cards
              .hass=${this.hass}
              .profileId=${this.profile.profile_id}
              .trackId=${this.trackId}
              .filter=${this.concernedFilter}
              .mode=${"learn"}
              .language=${this.locale()}
              .timeZone=${this.profile.timezone}
              @locklearn-concerned-cards-close=${this.closeConcerned}
              @locklearn-concerned-cards-changed=${() => {
      this.refreshAvailability();
    }}
            ></locklearn-concerned-cards>`}
      </section>
    ` : n`<ll-card><p>${this.t("learn.readOnly")}</p></ll-card>`;
  }
  renderTrackChoice() {
    return n`
      <label class="field">
        <span>${this.t("learn.track")}</span>
        <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
          ${this.tracks().map(
      (e) => n`
              <option value=${e.track_id} ?selected=${e.track_id === this.trackId}>
                ${Ht(e, this.locale())}
              </option>
            `
    )}
        </select>
      </label>
    `;
  }
  renderCalibrationSetup() {
    return n`<ll-card>
      <section class="setup" aria-labelledby="calibration-title">
        <h2 id="calibration-title">${this.t("learn.calibrationTitle")}</h2>
        <p>${this.t("learn.calibrationHelp")}</p>
        ${this.renderTrackChoice()}
        ${Ke({
      name: "calibration-size",
      legend: this.t("learn.calibrationSize"),
      choices: ["20", "30", "40"].map((e) => ({ value: e, label: e })),
      value: String(this.calibrationSize),
      onChange: (e) => this.calibrationSize = Number(e),
      disabled: this.loading
    })}
        <div class="actions">
          <ll-button
            variant="primary"
            @click=${() => {
      this.startCalibration();
    }}
            ?disabled=${this.loading}
            >${this.t("learn.calibrationStart")}</ll-button
          >
          <ll-button @click=${this.closeCalibrationSetup} ?disabled=${this.loading}
            >${this.t("common.close")}</ll-button
          >
        </div>
      </section>
    </ll-card>`;
  }
  renderSetup() {
    const e = this.availability, t = this.selectedTrack()?.last_session, i = this.session === void 0 && qt(t) && t.session_id !== this.endedSessionId, a = e?.available_now ?? 0, r = !i && a === 0 && (e?.forceable_early ?? 0) > 0, o = i ? this.t("learn.resumeTitle") : a > 0 ? this.t(a === 1 ? "home.learnOne" : "home.learn", { n: a }) : e === void 0 ? this.t("learn.title") : this.t("learn.noCardsReady");
    return n`
      <h1>${this.t("learn.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.renderTrackChoice()}
          <h2>${o}</h2>
          ${i || a > 0 ? l : this.renderNextStep()}
          ${r ? this.renderContinueEarly(!0) : l}
          <div class="actions">
            ${i ? n`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t("learn.resume")}</ll-button
                >
                <ll-button @click=${() => {
      this.stop();
    }} ?disabled=${this.loading}
                  >${this.t("learn.stop")}</ll-button
                >` : e !== void 0 && a === 0 ? l : n`<ll-button
                  variant="primary"
                  @click=${() => {
      this.start();
    }}
                  ?disabled=${this.loading}
                  >${this.t("learn.start")}</ll-button
                >`}
            ${i ? l : this.renderSetupAlternatives(a === 0 && !r)}
          </div>
          ${i ? n`<p class="muted">${this.t("session.stopHelp")}</p>` : l}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">${this.t(i ? "learn.resumeHelp" : "learn.startHelp")}</p>
              ${e === void 0 ? l : n`<dl>
                      <dt>${this.t("learn.cardsLeft")}</dt>
                      <dd>${e.new_cards}</dd>
                      <dt>${this.t("learn.startedCards")}</dt>
                      <dd>${e.introduced_cards}</dd>
                      <dt>${this.t("learn.waitingCards")}</dt>
                      <dd>${El(e)}</dd>
                      <dt>${this.t("learn.newQuotaRemaining")}</dt>
                      <dd>${e.remaining_new_quota}</dd>
                    </dl>
                    ${a === 0 && e.next_available_at_utc === null ? n`<p class="muted">${this.t("learn.noExactTime")}</p>` : l}
                    ${Ja({
      t: this.t,
      blockers: e.blockers,
      due: (c) => this.dueLabel(c),
      onView: (c) => this.openConcerned(c),
      disabled: this.loading
    })}`}
            </div>
          </details>
        </div>
      </ll-card>
    `;
  }
  renderSetupAlternatives(e) {
    const t = this.availability;
    if (t === void 0) return l;
    const i = this.readyAlternative === void 0 ? l : n`<ll-button
          variant=${e ? "primary" : "secondary"}
          @click=${() => {
      this.openReadyAlternative();
    }}
          ?disabled=${this.loading}
          >${this.t(
      this.readyAlternative.mode === "learn" ? "session.learnOther" : "session.quizOther",
      { track: this.readyAlternative.trackName }
    )}</ll-button
        >`;
    return n`
      ${e ? i : l}
      ${(this.calibrationFollowup?.pending_count ?? 0) > 0 ? n`<ll-button
            @click=${() => {
      this.startCalibrationFollowup();
    }}
            ?disabled=${this.loading}
            >${this.t("learn.calibrationFollowup")}</ll-button
          >` : t.new_cards > 0 ? n`<ll-button
              variant="quiet"
              @click=${this.openCalibrationSetup}
              ?disabled=${this.loading}
              >${this.t("learn.quickCalibration")}</ll-button
            >` : l}
      ${e ? l : i}
      ${this.renderReminderAction()}
    `;
  }
  async startCalibrationFollowup() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.calibrationFollowup?.source_session_id === null || this.calibrationFollowup?.source_session_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await Na(
          this.hass,
          this.profile.profile_id,
          this.trackId,
          this.calibrationFollowup.source_session_id
        );
        this.applySession(e), await this.refreshAvailability();
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  openConcerned(e) {
    this.concernedFilter = e;
  }
  closeConcerned() {
    this.concernedFilter = void 0;
  }
  renderSession() {
    if (this.session === void 0 || this.session.question_count === 0) return l;
    const e = this.session.current_question;
    return e === null || this.session.status === "completed" ? this.renderCompleted() : n`
      ${Wt({
      progress: Fi(this.session),
      progressLabel: this.t("learn.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${L(
      e.question_id,
      this.waitingUntil !== void 0 ? this.renderWaiting(this.waitingUntil) : Za(e) !== void 0 ? this.renderExercise(e) : Qs(e) ? this.renderIntroduction(e) : this.renderRetrieval(e)
    )}
    `;
  }
  renderCompleted() {
    const e = (this.availability?.available_now ?? 0) > 0;
    return n`<ll-card class="enter">
      <section class="setup">
        ${bt()}
        <h2>${this.t("learn.completed")}</h2>
        <p>${this.t("learn.completedBody")}</p>
        ${this.renderNextStep()} ${e ? l : this.renderContinueEarly(!0)}
        <div class="actions">
          ${e ? n`<ll-button
                variant="primary"
                @click=${() => {
      this.start();
    }}
                ?disabled=${this.loading}
                >${this.t("learn.newSession")}</ll-button
              >` : n`<ll-button @click=${() => te("home")}
                >${this.t("session.home")}</ll-button
              >`}
          ${this.renderReminderAction()}
        </div>
      </section>
    </ll-card>`;
  }
  renderWaiting(e) {
    return n`
      <ll-card aria-live="polite">
        <div class="question">
          <h2>${this.t("learn.waiting")}</h2>
          <p>
            ${this.t("learn.waitingUntil")}
            <time datetime=${e}><strong>${this.dueLabel(e)}</strong></time>
          </p>
          <div class="actions">
            <ll-button
              variant="primary"
              @click=${this.continueCurrentEarly}
              ?disabled=${this.loading}
              >${this.t("learn.continueNow")}</ll-button
            >
          </div>
          <details>
            <summary>${this.t("session.why")}</summary>
            <div class="details-body muted">
              <p>${this.t("learn.waitingBody")}</p>
              <p>${this.t("learn.waitingExplain")}</p>
            </div>
          </details>
        </div>
      </ll-card>
    `;
  }
  /** Only shown with the answer, or while the card is introduced: it would tell it. */
  cardPicture(e) {
    return vt(
      ...[...e.prompt.blocks, ...e.answer.blocks].map((t) => ({
        text: typeof t.payload.text == "string" ? t.payload.text : null,
        language: t.language_tag
      }))
    );
  }
  async exerciseDone(e) {
    this.loading = !0;
    try {
      this.applySession(await this.finalizeIfDone(e.detail.session)), await this.refreshAvailability();
    } catch (t) {
      await this.recover(t);
    } finally {
      this.loading = !1;
    }
  }
  renderExercise(e) {
    const t = Qs(e);
    return n`<ll-card lit class="enter">
      ${t ? n`<div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>` : l}
      <locklearn-exercise
        .hass=${this.hass}
        .session=${this.session}
        .question=${e}
        .language=${this.locale()}
        .early=${this.forceEarlyCurrent}
        @ll-exercise-session=${(i) => this.applySession(i.detail.session)}
        @ll-exercise-done=${(i) => {
      this.exerciseDone(i);
    }}
      >
        ${t ? n`<p class="muted">${this.t("exercise.exampleHelp")}</p>
              <div class="actions">
                <ll-button
                  variant="primary"
                  @click=${() => {
      this.learningAction("introduce");
    }}
                  ?disabled=${this.loading}
                  >${this.t("exercise.startLabel")}</ll-button
                >
                <ll-button
                  @click=${() => {
      this.markKnownAlready(e);
    }}
                  ?disabled=${this.loading}
                  >${this.t("learn.knownAlready")}</ll-button
                >
              </div>` : l}
        ${this.renderCardOptions()}
      </locklearn-exercise>
    </ll-card>`;
  }
  renderIntroduction(e) {
    const t = e.payload.presentation;
    if (t === void 0) return l;
    const i = e.position + 1 >= (this.session?.question_count ?? 0), a = t.introduction_blocks.find(
      (r) => r.language_tag === "ja-Latn"
    )?.language_tag;
    return n`
      <ll-card lit class="enter">
        <article class="question">
          <div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>
          ${ct(this.cardPicture(t))}
          <div class="content">
            ${t.introduction_blocks.map(
      (r, o) => be(r, o === 0, this.reading.block(a))
    )}
          </div>
          <p class="muted">${this.t("learn.introductionHelp")}</p>
          ${this.renderWriting(t)}
          <div class="actions">
            <ll-button
              variant="primary"
              @click=${() => {
      this.learningAction("introduce");
    }}
              ?disabled=${this.loading}
              >${this.t(i ? "learn.continueSession" : "learn.nextCard")}</ll-button
            >
            <ll-button
              @click=${() => {
      this.markKnownAlready(e);
    }}
              ?disabled=${this.loading}
              >${this.t("learn.knownAlready")}</ll-button
            >
          </div>
          ${this.renderCardOptions()}
        </article>
      </ll-card>
    `;
  }
  /** Writing a new sign helps to remember its shape. It never changes the card. */
  renderWriting(e) {
    const t = [e.prompt, e.answer].flatMap(
      (r) => r.blocks.map((o) => o.payload.text)
    ), i = [
      ...new Set(
        t.flatMap((r) => typeof r == "string" ? [...r] : [])
      )
    ].filter((r) => Le(r) !== null);
    if (i.length === 0) return l;
    const a = i.includes(this.writing) ? this.writing : i[0];
    return n`<details
      @toggle=${(r) => this.writing = r.target.open ? a : ""}
    >
      <summary>${this.t("draw.learnToWrite")}</summary>
      ${this.writing === "" ? l : n`<div class="details-body">
            ${i.length === 1 ? l : Ke({
      name: "writing",
      legend: this.t("draw.which"),
      choices: i.map((r) => ({ value: r, label: r })),
      value: a,
      onChange: (r) => this.writing = r
    })}
            <locklearn-draw-practice
              .hass=${this.hass}
              .profileId=${this.profile?.profile_id ?? ""}
              .character=${a}
            ></locklearn-draw-practice>
          </div>`}
    </details>`;
  }
  renderRetrieval(e) {
    const t = e.payload.presentation;
    if (t === void 0) return l;
    const i = [...t.hint_blocks, ...t.mnemonic_blocks];
    return n`
      <ll-card lit class="enter">
        <article class="question">
          ${this.revealed ? l : n`<p class="muted">${this.t("learn.answerMentally")}</p>`}
          <div class="content">
            ${t.context.flatMap(
      (a) => a.blocks.map((r) => be(r))
    )}
            ${t.prompt.blocks.map(
      (a) => be(a, !0, this.reading.block(t.answer.language_tag))
    )}
          </div>
          ${this.hintUsed ? n`
                <div class="notice" role="status">
                  ${i.map((a) => be(a))}
                  <p class="muted">${this.t("learn.hintUsed")}</p>
                </div>
              ` : l}
          ${this.revealed ? n`
                ${ct(this.cardPicture(t))}
                <div class="content answer" role="status">
                  <h3>${this.t("learn.answer")}</h3>
                  ${t.answer.blocks.map(
      (a) => be(a, !0, this.reading.block(t.prompt.language_tag))
    )}
                  ${t.example_blocks.map((a) => be(a))}
                  ${this.pendingIdk ? n`<p>${this.t("learn.feedbackIdk")}</p>` : l}
                </div>
              ` : l}
          <div class="actions">
            ${this.revealed ? this.pendingIdk ? n`<ll-button
                    variant="primary"
                    @click=${() => {
      this.learningAction("idk", this.pendingIdkLatency);
    }}
                    ?disabled=${this.loading}
                    >${this.t("learn.continueSession")}</ll-button
                  >` : n`
                    <ll-button
                      variant="primary"
                      @click=${() => {
      this.learningAction("known");
    }}
                      ?disabled=${this.loading}
                      >${this.t("learn.known")}</ll-button
                    >
                    <ll-button
                      @click=${() => {
      this.learningAction("review");
    }}
                      ?disabled=${this.loading}
                      >${this.t("learn.review")}</ll-button
                    >
                  ` : n`
                  <ll-button variant="primary" @click=${this.reveal} ?disabled=${this.loading}
                    >${this.t("learn.reveal")}</ll-button
                  >
                  <ll-button @click=${this.idk} ?disabled=${this.loading}
                    >${this.t("learn.idk")}</ll-button
                  >
                  ${i.length > 0 && !this.hintUsed ? n`<ll-button
                        variant="quiet"
                        @click=${this.showHint}
                        ?disabled=${this.loading}
                        >${this.t("learn.hint")}</ll-button
                      >` : l}
                `}
          </div>
          ${this.renderCardOptions()}
        </article>
      </ll-card>
    `;
  }
  /** Rare actions on the card: kept, but out of the way of the answer. */
  renderCardOptions() {
    return n`
      <details>
        <summary>${this.t("learn.cardOptions")}</summary>
        <div class="details-body">
          <label class="field">
            <span>${this.t("learn.mnemonic")}</span>
            <textarea
              .value=${this.mnemonic}
              placeholder=${this.t("learn.mnemonicPlaceholder")}
              @input=${(e) => {
      const t = e.currentTarget;
      t instanceof HTMLTextAreaElement && (this.mnemonic = t.value);
    }}
            ></textarea>
          </label>
          <div class="actions">
            <ll-button
              @click=${() => {
      this.saveMnemonic();
    }}
              ?disabled=${this.loading || this.mnemonic.trim() === ""}
              >${this.t("learn.saveMnemonic")}</ll-button
            >
            <ll-button
              variant="quiet"
              @click=${() => {
      this.setUserState("suspended");
    }}
              ?disabled=${this.loading}
              >${this.t("learn.suspend")}</ll-button
            >
            <ll-button variant="quiet" @click=${() => {
      this.report();
    }} ?disabled=${this.loading}
              >${this.t("learn.report")}</ll-button
            >
          </div>
        </div>
      </details>
    `;
  }
};
Ji.styles = [
  se,
  $`
      .content {
        display: grid;
        gap: var(--ll-space-3);
      }

      .answer {
        padding-top: var(--ll-space-4);
        border-top: 1px solid var(--ll-line);
      }

      .sheet-body {
        padding-top: var(--ll-space-4);
      }

      .known-snackbar {
        position: sticky;
        z-index: 1;
        bottom: calc(var(--ll-bottom-inset, 0px) + max(16px, env(safe-area-inset-bottom)));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-3);
        padding: var(--ll-space-3) var(--ll-space-4);
        border: 1px solid var(--ll-line);
        border-radius: var(--ll-radius-control);
        background: var(--ll-surface);
        box-shadow: var(--ll-shadow);
      }
    `
];
let b = Ji;
w([
  m({ attribute: !1 })
], b.prototype, "hass");
w([
  m({ attribute: !1 })
], b.prototype, "profile");
w([
  m({ attribute: !1 })
], b.prototype, "dashboard");
w([
  m({ attribute: !1 })
], b.prototype, "externalSession");
w([
  u()
], b.prototype, "trackId");
w([
  u()
], b.prototype, "session");
w([
  u()
], b.prototype, "loading");
w([
  u()
], b.prototype, "errorMessage");
w([
  u()
], b.prototype, "notice");
w([
  u()
], b.prototype, "revealed");
w([
  u()
], b.prototype, "hintUsed");
w([
  u()
], b.prototype, "pendingIdk");
w([
  u()
], b.prototype, "pendingIdkLatency");
w([
  u()
], b.prototype, "mnemonic");
w([
  u()
], b.prototype, "reportMessage");
w([
  u()
], b.prototype, "waitingUntil");
w([
  u()
], b.prototype, "availability");
w([
  u()
], b.prototype, "forceEarlyCurrent");
w([
  u()
], b.prototype, "reminder");
w([
  u()
], b.prototype, "submissionSlow");
w([
  u()
], b.prototype, "retryRequest");
w([
  u()
], b.prototype, "lastKnownCardKey");
w([
  u()
], b.prototype, "knownNoticeVisible");
w([
  u()
], b.prototype, "concernedFilter");
w([
  u()
], b.prototype, "readyAlternative");
w([
  m({ type: Boolean })
], b.prototype, "levelTest");
w([
  u()
], b.prototype, "calibrationSetup");
w([
  u()
], b.prototype, "calibrationSize");
w([
  u()
], b.prototype, "hasNotificationTarget");
w([
  u()
], b.prototype, "knownBulkGuardVisible");
w([
  u()
], b.prototype, "calibrationFollowup");
w([
  u()
], b.prototype, "writing");
globalThis.customElements !== void 0 && customElements.get("locklearn-learn-view") === void 0 && customElements.define("locklearn-learn-view", b);
const Wl = "_locklearn_orientation", Kl = /* @__PURE__ */ new Set([
  "scheduler.default_learning_count",
  "scheduler.default_quiz_count"
]);
function Ct(s, e) {
  return s.filter((t) => {
    if (t.only_if === null) return !0;
    const i = e[t.only_if.question];
    return i !== void 0 && t.only_if.answers.includes(i);
  });
}
function Vl(s, e, t) {
  const i = Ct(s, e);
  return t === null ? i : i.filter(
    (a) => a.id === t || a.only_if?.question === t
  );
}
function Nt(s, e) {
  const t = `${s}.child`;
  return e && t in zt.en ? t : s;
}
function ai(s, e) {
  return s.filter(
    (t) => t.because === e && !Kl.has(t.key)
  );
}
function ki(s, e) {
  const t = /* @__PURE__ */ new Date(`${s}T12:00:00Z`);
  return Number.isNaN(t.getTime()) ? s : new Intl.DateTimeFormat(e, { dateStyle: "long", timeZone: "UTC" }).format(t);
}
function ta(s) {
  if (typeof s != "object" || s === null) return null;
  const { start: e, end: t } = s;
  return typeof e == "string" && typeof t == "string" ? { start: e, end: t } : null;
}
function Gl(s, e, t, i) {
  const a = (o, c) => t(e === 1 ? o : c).replace("{n}", String(e)), r = (o, c) => c === null ? t("orientation.effect.none") : t(o).replace("{start}", c.start).replace("{end}", c.end);
  if (e == null)
    return t(
      s === "learning_preferences.exam_date" ? "orientation.effect.noExamDate" : "orientation.effect.none"
    );
  switch (s) {
    case "max_new_per_day_cards":
      return a("orientation.effect.newCard", "orientation.effect.newCards");
    case "session_length_cards":
      return a("orientation.effect.sessionCard", "orientation.effect.sessionCards");
    case "daily_push_budget":
      return e === 0 ? t("orientation.effect.noReminder") : a("orientation.effect.reminder", "orientation.effect.reminders");
    case "scheduler.active_windows":
      return r(
        "orientation.effect.window",
        Array.isArray(e) ? ta(e[0]) : null
      );
    case "quiet_hours":
      return r("orientation.effect.quiet", ta(e));
    case "learning_preferences.session_notice_minutes":
      return a("orientation.effect.notice", "orientation.effect.notice");
    case "learning_preferences.exam_date":
      return t("orientation.effect.examDate").replace(
        "{date}",
        ki(String(e), i)
      );
    default: {
      const o = `orientation.effect.${s.split(".").at(-1)}.${String(e)}`;
      return o in zt.en ? t(o) : String(e);
    }
  }
}
function gr(s) {
  const e = s?.settings?.learning_preferences, t = typeof e == "object" && e !== null ? e.quiz_format : void 0;
  return t === "mcq" || t === "free_text" ? t : "mixed";
}
function Ql(s) {
  return s?.role === "owner" && s.settings !== void 0 && !(Wl in s.settings);
}
function at(s) {
  return s != null && ["quiz", "calibration"].includes(s.session_type) && ["active", "paused"].includes(s.status) && // Prepared without any card: there is nothing to go back to.
  s.question_count > 0;
}
function It(s) {
  return s !== void 0 && s.role !== "viewer";
}
function Yl(s) {
  return s?.payload.quiz;
}
function ri(s) {
  return s?.format === "mcq" || s?.format === "cloze_mcq";
}
function ia(s) {
  return s?.format === "free_text" && s.result === "wrong" && s.reportable && typeof s.submitted_text == "string" && s.grading_policy_kind !== void 0 && s.grading_policy_version !== void 0 && s.normalization_version !== void 0;
}
function fr(s) {
  if (s.format === "cloze_mcq") return { key: "quiz.askCloze" };
  const e = s.answer_role === "reading";
  return s.format === "mcq" ? { key: e ? "quiz.askReading" : "quiz.askChoice" } : e && s.answer_script ? { key: "quiz.askTypeReading", script: s.answer_script } : s.answer_language ? { key: "quiz.askTypeIn", language: s.answer_language } : { key: "quiz.askType" };
}
function Jl(s, e) {
  const t = e.selected_answer_id === s.answer_id;
  return t && e.result === "correct" || e.reveal_correct_answer && e.correct_answer === s.text ? "good" : t ? "bad" : "rest";
}
var Zl = Object.defineProperty, U = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Zl(e, t, a), a;
};
function ni() {
  return globalThis.performance?.now() ?? Date.now();
}
const Zi = class Zi extends k {
  constructor() {
    super(...arguments), this.trackId = "", this.format = "mixed", this.focusChoice = "all", this.loading = !1, this.errorMessage = "", this.notice = "", this.streak = 0, this.freeText = "", this.hintUsed = !1, this.submissionSlow = !1, this.hasNotificationTarget = !1, this.reading = new Wi(this, () => ({
      hass: this.hass,
      profileId: this.profile?.profile_id,
      trackId: this.session?.track_id ?? this.trackId,
      version: `${Yt(this.profile?.settings)}|${this.session?.id ?? ""}`
    })), this.announced = !1, this.questionStartedAt = ni(), this.questionId = null, this.formatSource = "", this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.t = (e, t) => ie(N(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), globalThis.addEventListener("focus", this.refreshOnReturn), globalThis.addEventListener("online", this.refreshOnReturn), globalThis.addEventListener("pageshow", this.refreshOnReturn), document.addEventListener("visibilitychange", this.refreshOnReturn);
  }
  disconnectedCallback() {
    this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer), this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), globalThis.removeEventListener("focus", this.refreshOnReturn), globalThis.removeEventListener("online", this.refreshOnReturn), globalThis.removeEventListener("pageshow", this.refreshOnReturn), document.removeEventListener("visibilitychange", this.refreshOnReturn), super.disconnectedCallback();
  }
  willUpdate(e) {
    if (e.has("feedback") && this.countAnswer(), !e.has("profile")) return;
    const t = gr(this.profile), i = `${this.profile?.profile_id ?? ""}:${t}`;
    i !== this.formatSource && (this.formatSource = i, this.format = t);
  }
  /** The panel hides its menu while a session is on screen. */
  announce() {
    const e = this.isRunning();
    e !== this.announced && (this.announced = e, this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: e },
        bubbles: !0,
        composed: !0
      })
    ), !e && this.session !== void 0 && this.dispatchEvent(
      new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 })
    ));
  }
  updated(e) {
    if (this.announce(), e.has("profile") || e.has("dashboard")) {
      const t = this.tracks();
      t.some((i) => i.track_id === this.trackId) || (this.trackId = t[0]?.track_id ?? ""), e.has("profile") && (this.session = void 0, this.resetQuestionUi()), this.refreshAvailability();
    }
    e.has("externalSession") && this.externalSession !== void 0 && this.profile !== void 0 && this.externalSession.profile_id === this.profile.profile_id && ["quiz", "calibration"].includes(this.externalSession.type) && (this.trackId = this.externalSession.track_id ?? this.trackId, this.applySession(this.externalSession), this.externalSession.type === "calibration" && (this.notice = this.t("quiz.calibrationStarted")), this.dispatchEvent(new CustomEvent("locklearn-session-handoff-consumed", {
      bubbles: !0,
      composed: !0
    })));
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return Bt(e);
  }
  tracks() {
    return this.dashboard?.tracks ?? [];
  }
  selectedTrack() {
    return this.tracks().find((e) => e.track_id === this.trackId);
  }
  setTrack(e) {
    const t = e.currentTarget;
    t instanceof HTMLSelectElement && (this.trackId = t.value, this.focusChoice = "all", this.session = void 0, this.errorMessage = "", this.resetQuestionUi(), this.refreshAvailability());
  }
  resetQuestionUi() {
    this.feedback = void 0, this.pendingAnswer = void 0, this.pendingSession = void 0, this.freeText = "", this.hintUsed = !1, this.notice = "", this.questionStartedAt = ni(), this.questionId = this.session?.current_question?.question_id ?? null;
  }
  /** One answer counts once, even when it is checked again or confirmed later. */
  countAnswer() {
    const e = this.session?.current_question?.question_id;
    this.feedback === void 0 || e === void 0 || e === this.countedQuestion || this.feedback.result !== "unrecognized" && (this.countedQuestion = e, this.streak = this.feedback.result === "correct" ? this.streak + 1 : 0);
  }
  applySession(e) {
    e.id !== this.session?.id && (this.streak = 0);
    const i = (e.current_question?.question_id ?? null) !== this.questionId;
    this.session = e, i && this.resetQuestionUi();
  }
  async refreshAvailability() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") {
      this.availability = void 0;
      return;
    }
    try {
      this.availability = await Re(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.focusChoice !== "all" && (this.availability.focus_counts?.[this.focusChoice] ?? 0) === 0 && (this.focusChoice = "all"), this.readyAlternative = this.availability.available_now === 0 ? await ur(this.hass, this.dashboard, this.trackId, "quiz") : void 0, this.reminder = await Oa(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.hasNotificationTarget = (await Di(this.hass, this.profile.profile_id)).some((t) => t.enabled), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
      const e = this.availability.next_available_at_utc;
      if (e !== null) {
        const t = Date.parse(e) - Date.now();
        t > 0 && t < 2147e6 && (this.nextDueTimer = globalThis.setTimeout(() => {
          this.nextDueTimer = void 0, this.refreshAvailability();
        }, t + 250));
      }
    } catch {
      this.availability = void 0, this.readyAlternative = void 0;
    }
  }
  async openReadyAlternative() {
    if (this.hass === void 0 || this.profile === void 0 || this.readyAlternative === void 0) return;
    const e = this.readyAlternative;
    this.loading = !0, this.errorMessage = "";
    try {
      if (e.mode === "quiz") {
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await lt(
          this.hass,
          this.profile.profile_id,
          e.trackId,
          void 0,
          this.format
        )), await this.refreshAvailability();
        return;
      }
      const t = await Rt(
        this.hass,
        this.profile.profile_id,
        e.trackId
      );
      this.dispatchEvent(new CustomEvent("locklearn-open-session", {
        detail: { session: t },
        bubbles: !0,
        composed: !0
      }));
    } catch (t) {
      this.errorMessage = t instanceof Error ? t.message : String(t);
    } finally {
      this.loading = !1;
    }
  }
  dueLabel(e) {
    return Ya(e, this.locale(), this.t("quiz.inAbout"), this.profile?.timezone);
  }
  elapsedMs() {
    return Math.max(0, Math.round(ni() - this.questionStartedAt));
  }
  beginSubmissionWatch() {
    this.submissionSlow = !1, this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), this.submissionTimer = globalThis.setTimeout(() => {
      this.submissionTimer = void 0, this.submissionSlow = !0;
    }, 8e3);
  }
  endSubmissionWatch() {
    this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), this.submissionTimer = void 0, this.submissionSlow = !1;
  }
  async verifySubmission() {
    if (!(this.hass === void 0 || this.session === void 0))
      try {
        const e = this.retryRequest?.session ?? this.session, t = await Q(this.hass, e.id), i = t.version !== e.version || t.current_question?.question_id !== e.current_question?.question_id;
        this.applySession(t), i ? (this.loading = !1, this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("quiz.answerApplied")) : (this.loading = !1, this.submissionSlow = !0, this.notice = this.t("quiz.answerNotConfirmed"));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      }
  }
  async retrySubmission() {
    if (this.hass === void 0 || this.retryRequest === void 0) return;
    const e = this.retryRequest;
    this.loading = !0, this.errorMessage = "";
    try {
      const t = await Q(this.hass, e.session.id);
      if (!(t.version === e.session.version && t.current_question?.question_id === e.questionId)) {
        this.applySession(t), this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("quiz.answerApplied");
        return;
      }
      const a = await $t(
        this.hass,
        e.session,
        e.questionId,
        e.answer
      );
      this.feedback = a.feedback, this.pendingSession = a.session, this.retryRequest = void 0, this.retryRequest = void 0, this.endSubmissionWatch();
    } catch (t) {
      await this.recover(t);
    } finally {
      this.loading = !1;
    }
  }
  async armReminder() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "")) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.reminder = await Fa(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderArmed");
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async cancelReminder() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "")) {
      this.loading = !0;
      try {
        this.reminder = await ja(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderCancelled");
      } finally {
        this.loading = !1;
      }
    }
  }
  async start() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !It(this.profile))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(
          await lt(
            this.hass,
            this.profile.profile_id,
            this.trackId,
            void 0,
            this.format,
            this.focusChoice === "all" ? void 0 : this.focusChoice
          )
        ), await this.refreshAvailability(), this.session?.question_count === 0 && (this.availability?.available_now ?? 0) > 0 && (this.notice = this.t("quiz.nothingFits"));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async resume() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !at(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(await Q(this.hass, e.session_id)), await this.refreshAvailability();
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  /** Ends the unfinished session for good; the answers already given are kept. */
  async stop() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !at(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Ii(this.hass, e.session_id), this.endedSessionId = e.session_id, this.notice = this.t("session.stopped"), this.dispatchEvent(
          new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 })
        ), await this.refreshAvailability();
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async recover(e) {
    if (this.hass !== void 0 && this.session !== void 0)
      try {
        this.applySession(await Q(this.hass, this.session.id)), this.notice = this.t("quiz.reloaded");
        return;
      } catch {
      }
    this.errorMessage = e instanceof Error ? e.message : String(e);
  }
  enrichAnswer(e) {
    return {
      ...e,
      kind: "quiz",
      hint_used: this.hintUsed,
      presentation_to_answer_ms: this.elapsedMs()
    };
  }
  async evaluateFreeText(e) {
    const t = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || t === null || t === void 0) return;
    const i = this.enrichAnswer(e);
    this.loading = !0, this.errorMessage = "";
    try {
      this.feedback = await Vn(
        this.hass,
        this.session.id,
        t.question_id,
        i
      ), this.pendingAnswer = i;
    } catch (a) {
      await this.recover(a);
    } finally {
      this.loading = !1;
    }
  }
  async submitDirect(e) {
    const t = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || t === null || t === void 0) return;
    const i = this.enrichAnswer(e), a = this.session;
    this.retryRequest = {
      session: a,
      questionId: t.question_id,
      answer: i
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const r = await $t(
        this.hass,
        a,
        t.question_id,
        i
      );
      this.feedback = r.feedback, this.pendingAnswer = void 0, this.pendingSession = r.session, this.retryRequest = void 0;
    } catch (r) {
      await this.recover(r);
    } finally {
      this.loading = !1, this.endSubmissionWatch();
    }
  }
  async submitProvisional() {
    const e = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || e === null || e === void 0 || this.pendingAnswer === void 0) return;
    const t = this.session, i = this.pendingAnswer;
    this.retryRequest = {
      session: t,
      questionId: e.question_id,
      answer: i
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const a = await $t(
        this.hass,
        t,
        e.question_id,
        i
      );
      if (this.feedback?.result === "correct") {
        await this.advanceSession(a.session);
        return;
      }
      this.feedback = a.feedback, this.pendingSession = a.session;
    } catch (a) {
      await this.recover(a);
    } finally {
      this.loading = !1, this.endSubmissionWatch();
    }
  }
  async advanceSession(e) {
    let t = e;
    this.hass !== void 0 && t.status === "active" && t.current_question === null && t.question_count > 0 && (t = await Ni(this.hass, t)), this.applySession(t), await this.refreshAvailability();
  }
  async startLearningAfterCalibration() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.session?.track_id === null || this.session?.track_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await Na(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          this.session.id
        );
        this.dispatchEvent(new CustomEvent("locklearn-open-session", {
          detail: { session: e },
          bubbles: !0,
          composed: !0
        }));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async advanceCommitted() {
    if (this.pendingSession !== void 0) {
      this.loading = !0, this.errorMessage = "";
      try {
        await this.advanceSession(this.pendingSession);
      } catch (e) {
        await this.recover(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async acceptReportedFreeText() {
    const e = this.session?.current_question;
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || this.session.track_id === null || e === null || e === void 0 || this.feedback === void 0 || this.pendingAnswer === void 0 || !ia(this.feedback))) {
      this.loading = !0, this.errorMessage = "";
      try {
        if ((await Gn(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          e,
          this.feedback
        )).srs_penalized)
          throw new Error("unrecognized free-text report unexpectedly penalized SRS");
        const i = {
          ...this.pendingAnswer,
          should_be_accepted: !0
        }, a = await $t(
          this.hass,
          this.session,
          e.question_id,
          i
        );
        await this.advanceSession(a.session), this.notice = this.t("quiz.reportAccepted");
      } catch (t) {
        await this.recover(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async reportCurrentQuestion() {
    const e = this.session?.current_question;
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || this.session.track_id === null || e === null || e === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Ba(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          e
        ), this.notice = this.t("quiz.reported");
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  showHint() {
    this.hintUsed = !0;
  }
  renderReminderButton() {
    return this.availability?.available_now !== 0 || this.availability.next_available_at_utc === null ? l : this.hasNotificationTarget ? this.reminder?.active ? n`<ll-button
          variant="quiet"
          @click=${() => {
      this.cancelReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("quiz.cancelReminder")}</ll-button
        >` : n`<ll-button
          variant="quiet"
          @click=${() => {
      this.armReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("quiz.remindMe")}</ll-button
        >` : n`<ll-button variant="quiet" @click=${() => te("settings")}
        >${this.t("quiz.configureNotifications")}</ll-button
      >`;
  }
  /** True while a question is on screen: the setup and the menu step aside. */
  isRunning() {
    return this.session !== void 0 && this.session.current_question !== null && this.session.status !== "completed";
  }
  leave() {
    this.session = void 0, this.errorMessage = "", this.resetQuestionUi(), this.dispatchEvent(new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 }));
  }
  render() {
    return this.profile === void 0 ? l : It(this.profile) ? this.tracks().length === 0 ? n`<ll-card><p>${this.t("quiz.noTracks")}</p></ll-card>` : n`
      <section class="stack">
        ${this.session === void 0 || this.session.question_count === 0 ? this.renderSetup() : l}
        ${this.submissionSlow ? n`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("quiz.answerUnconfirmed")}</strong>
              <div class="actions">
                <ll-button @click=${() => {
      this.verifySubmission();
    }}
                  >${this.t("quiz.verify")}</ll-button
                >
                ${this.retryRequest === void 0 ? l : n`<ll-button @click=${() => {
      this.retrySubmission();
    }}
                      >${this.t("quiz.retryAnswer")}</ll-button
                    >`}
              </div>
            </div>` : l}
        ${this.errorMessage ? n`<div class="error" role="alert">
              <strong>${this.t("quiz.error")}</strong>
              <div>${this.errorMessage}</div>
            </div>` : l}
        ${this.notice ? n`<div class="notice" role="status" aria-live="polite">${this.notice}</div>` : l}
        ${this.renderSession()}
        ${this.concernedFilter === void 0 ? l : n`<locklearn-concerned-cards
              .hass=${this.hass}
              .profileId=${this.profile.profile_id}
              .trackId=${this.trackId}
              .filter=${this.concernedFilter}
              .mode=${"quiz"}
              .language=${this.locale()}
              .timeZone=${this.profile.timezone}
              @locklearn-concerned-cards-close=${this.closeConcerned}
              @locklearn-concerned-cards-changed=${() => {
      this.refreshAvailability();
    }}
            ></locklearn-concerned-cards>`}
      </section>
    ` : n`<ll-card><p>${this.t("quiz.readOnly")}</p></ll-card>`;
  }
  renderSetup() {
    const e = this.availability, t = this.selectedTrack()?.last_session, i = this.session === void 0 && at(t) && t.session_id !== this.endedSessionId, a = i && t?.session_type === "calibration", r = e?.available_now ?? 0, o = !i && (e === void 0 || r > 0), c = e?.introduced_cards ?? 0, d = i ? this.t(a ? "quiz.resumeCalibrationTitle" : "quiz.resumeTitle") : r > 0 ? this.t(r === 1 ? "home.reviewOne" : "home.review", { n: r }) : e === void 0 ? this.t("quiz.title") : this.t("quiz.notReadyTitle");
    return n`
      <h1>${this.t("quiz.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <label class="field">
            <span>${this.t("quiz.track")}</span>
            <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
              ${this.tracks().map(
      (h) => n`
                  <option value=${h.track_id} ?selected=${h.track_id === this.trackId}>
                    ${Ht(h, this.locale())}
                  </option>
                `
    )}
            </select>
          </label>
          <h2>${d}</h2>
          ${i || r > 0 || e === void 0 ? l : c === 0 ? n`<p>${this.t("quiz.learnFirst")}</p>` : e.next_available_at_utc === null ? l : n`<p class="muted">
                    ${j(this.t("quiz.nextCard"), this.locale())}
                    <strong>${this.dueLabel(e.next_available_at_utc)}</strong>
                  </p>`}
          ${o ? this.renderFocusChoice() : l}
          ${o ? Ke({
      name: "quiz-format",
      legend: this.t("quiz.format"),
      choices: [
        { value: "mixed", label: this.t("quiz.formatMixed") },
        { value: "mcq", label: this.t("quiz.formatMcq") },
        { value: "free_text", label: this.t("quiz.formatFreeText") },
        { value: "cloze_mcq", label: this.t("quiz.formatCloze") }
      ],
      value: this.format,
      onChange: (h) => this.format = h,
      disabled: this.loading
    }) : l}
          ${o && this.format === "free_text" ? n`<p class="muted">${this.t("quiz.formatFreeTextHelp")}</p>` : l}
          <div class="actions">
            ${i ? n`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t(a ? "quiz.resumeCalibration" : "quiz.resume")}</ll-button
                >
                <ll-button @click=${() => {
      this.stop();
    }} ?disabled=${this.loading}
                  >${this.t(a ? "quiz.stopCalibration" : "quiz.stop")}</ll-button
                >` : o ? n`<ll-button
                    variant="primary"
                    @click=${() => {
      this.start();
    }}
                    ?disabled=${this.loading}
                    >${this.t("quiz.start")}</ll-button
                  >` : l}
            ${i || this.readyAlternative === void 0 ? l : n`<ll-button
                  variant=${o ? "secondary" : "primary"}
                  @click=${() => {
      this.openReadyAlternative();
    }}
                  ?disabled=${this.loading}
                  >${this.t(
      this.readyAlternative.mode === "learn" ? "session.learnOther" : "session.quizOther",
      { track: this.readyAlternative.trackName }
    )}</ll-button
                >`}
            ${i ? l : this.renderReminderButton()}
          </div>
          ${i ? n`<p class="muted">${this.t("session.stopHelp")}</p>` : l}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">
                ${this.t(
      i ? a ? "quiz.resumeCalibrationHelp" : "quiz.resumeHelp" : "quiz.startHelp"
    )}
              </p>
              ${e === void 0 ? l : n`<dl>
                      <dt>${this.t("quiz.startedCards")}</dt>
                      <dd>${c}</dd>
                      <dt>${this.t("quiz.readyCards")}</dt>
                      <dd>${r}</dd>
                    </dl>
                    ${r === 0 && c > 0 && e.next_available_at_utc === null ? n`<p class="muted">${this.t("quiz.noExactTime")}</p>` : l}
                    ${Ja({
      t: this.t,
      blockers: e.blockers,
      due: (h) => this.dueLabel(h),
      onView: (h) => this.openConcerned(h),
      disabled: this.loading
    })}`}
            </div>
          </details>
        </div>
      </ll-card>
    `;
  }
  /** Targeted review: only filters that have something to show can be chosen. */
  renderFocusChoice() {
    const e = this.availability?.focus_counts;
    return e === void 0 || (this.availability?.available_now ?? 0) === 0 ? l : Ke({
      name: "quiz-focus",
      legend: this.t("quiz.focus"),
      choices: [
        { value: "all", label: this.t("quiz.focusAll") },
        ...["difficult", "to_work_on", "acquired"].map((t) => ({
          value: t,
          label: `${this.t(`quiz.focus.${t}`)} (${e[t]})`,
          disabled: e[t] === 0
        }))
      ],
      value: this.focusChoice,
      onChange: (t) => this.focusChoice = t,
      disabled: this.loading
    });
  }
  openConcerned(e) {
    this.concernedFilter = e;
  }
  closeConcerned() {
    this.concernedFilter = void 0;
  }
  renderSession() {
    if (this.session === void 0 || this.session.question_count === 0) return l;
    if (this.session.current_question === null || this.session.status === "completed")
      return this.renderCompleted(this.session);
    const e = this.session.current_question, t = Yl(e);
    return n`
      ${Wt({
      // An answered question counts at once, before "Continue".
      progress: Fi(this.pendingSession ?? this.session),
      progressLabel: this.t("quiz.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${Za(e) !== void 0 ? L(e.question_id, this.renderExercise(e)) : t === void 0 ? n`<ll-card><p>${this.t("quiz.invalidQuestion")}</p></ll-card>` : L(e.question_id, this.renderQuestion(t))}
    `;
  }
  renderCompleted(e) {
    const t = e.type === "calibration", i = e.calibration_summary, a = !t && e.question_count >= 3 && this.streak >= e.question_count;
    return n`
      ${a ? ji() : l}
      <ll-card class="enter">
        <section class="setup">
          ${bt()}
          <h2>${this.t(
      t ? "quiz.calibrationCompleted" : a ? "quiz.perfect" : "quiz.completed"
    )}</h2>
          <p>${this.t(t ? "quiz.calibrationCompletedBody" : "quiz.completedBody")}</p>
          ${t && i !== void 0 ? n`<dl>
                <dt>${this.t("quiz.calibrationKnown")}</dt>
                <dd>${i.known}</dd>
                <dt>${this.t("quiz.calibrationNeedsLearning")}</dt>
                <dd>${i.needs_learning}</dd>
              </dl>` : l}
          <div class="actions">
            ${t && (i?.needs_learning ?? 0) > 0 ? n`<ll-button
                  variant="primary"
                  @click=${() => {
      this.startLearningAfterCalibration();
    }}
                  ?disabled=${this.loading}
                  >${this.t("quiz.learnRemaining")}</ll-button
                >` : l}
            ${t ? (this.availability?.available_now ?? 0) > 0 ? n`<ll-button @click=${() => {
      this.start();
    }} ?disabled=${this.loading}
                    >${this.t("quiz.start")}</ll-button
                  >` : l : (this.availability?.available_now ?? 0) > 0 ? n`<ll-button
                    variant="primary"
                    @click=${() => {
      this.start();
    }}
                    ?disabled=${this.loading}
                    >${this.t("quiz.newSession")}</ll-button
                  >` : n`<ll-button variant="primary" @click=${() => te("home")}
                    >${this.t("session.home")}</ll-button
                  >`}
          </div>
        </section>
      </ll-card>
    `;
  }
  renderExercise(e) {
    return n`<ll-card lit class="enter">
      <locklearn-exercise
        .hass=${this.hass}
        .session=${this.session}
        .question=${e}
        .language=${this.locale()}
        .streak=${this.streak}
        @ll-exercise-session=${(t) => this.applySession(t.detail.session)}
        @ll-exercise-graded=${(t) => {
      const i = t.detail.correction.grading.result === "correct";
      this.streak = i ? this.streak + 1 : 0, this.pendingSession = t.detail.session;
    }}
        @ll-exercise-done=${() => {
      this.advanceCommitted();
    }}
      >
        <div class="actions">
          <ll-button
            variant="quiet"
            @click=${() => {
      this.reportCurrentQuestion();
    }}
            ?disabled=${this.loading}
            >${this.t("quiz.report")}</ll-button
          >
        </div>
      </locklearn-exercise>
    </ll-card>`;
  }
  renderQuestion(e) {
    const t = this.feedback, { key: i, script: a, language: r } = fr(e), o = this.locale();
    return n`
      <ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">
            ${this.t(i, {
      script: vi("script", a, o),
      language: vi("language", r, o)
    })}
          </h2>
          ${e.context_hint ? n`<p class="muted">
                ${j(this.t("quiz.context"), this.locale())}
                ${G(e.context_hint, e.context_language)}
              </p>` : l}
          <div class="prompt">${this.reading.text(e.prompt_text, e.prompt_language, e.answer_language)}</div>
          ${this.hintUsed ? n`<div class="notice" role="status">
                ${e.hint_blocks.map((c) => be(c))}
                <p class="muted">${this.t("quiz.hintUsed")}</p>
              </div>` : l}
          ${ri(e) ? t === void 0 ? this.renderAnswerChoices(e) : this.renderAnsweredOptions(e, t) : t === void 0 ? this.renderTextInput(e) : l}
          ${t === void 0 ? l : this.renderFeedback(e, t)}
          <div class="actions">
            ${t === void 0 && e.hint_blocks.length > 0 && !this.hintUsed ? n`<ll-button variant="quiet" @click=${this.showHint} ?disabled=${this.loading}
                  >${this.t("quiz.hint")}</ll-button
                >` : l}
            <ll-button
              variant="quiet"
              @click=${() => {
      this.reportCurrentQuestion();
    }}
              ?disabled=${this.loading}
              >${this.t("quiz.report")}</ll-button
            >
          </div>
        </article>
      </ll-card>
    `;
  }
  renderAnswerChoices(e) {
    return n`
      <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
        ${e.options.map(
      (t, i) => n`
            <button
              class="option"
              @click=${() => {
        this.submitDirect({ selected_answer_id: t.answer_id });
      }}
              ?disabled=${this.loading}
            >
              <span>${i + 1}. ${this.reading.text(t.text, t.language, e.prompt_language)}</span>
            </button>
          `
    )}
        <ll-button
          @click=${() => {
      this.submitDirect({ selected_answer_id: null });
    }}
          ?disabled=${this.loading}
          >${this.t("quiz.idk")}</ll-button
        >
      </div>
    `;
  }
  /** Colour, icon and words say the same thing, so colour is never alone. */
  renderAnsweredOptions(e, t) {
    return n`<ul class="options" aria-label=${this.t("quiz.answers")}>
      ${e.options.map((i) => {
      const a = Jl(i, t);
      return n`<li class="option ${a}">
          ${a === "good" ? D.check : a === "bad" ? D.close : l}
          <span>${this.reading.text(i.text, i.language, e.prompt_language)}</span>
          ${a === "rest" ? l : n`<small
                >${this.t(a === "good" ? "quiz.correctAnswer" : "quiz.yourChoice")}</small
              >`}
        </li>`;
    })}
    </ul>`;
  }
  renderTextInput(e) {
    return n`
      <form
        class="setup"
        @submit=${(t) => {
      t.preventDefault(), this.checkText();
    }}
      >
        <label class="field">
          <span>${this.t("quiz.yourAnswer")}</span>
          <input
            class="content-block"
            lang=${e.answer_language || l}
            autocomplete="off"
            autocapitalize="none"
            autocorrect="off"
            spellcheck="false"
            .value=${this.freeText}
            @input=${(t) => {
      const i = t.currentTarget;
      i instanceof HTMLInputElement && (this.freeText = i.value);
    }}
            ?disabled=${this.loading}
          />
        </label>
        <div class="actions">
          <ll-button
            variant="primary"
            @click=${this.checkText}
            ?disabled=${this.loading || this.freeText.trim() === ""}
            >${this.t("quiz.check")}</ll-button
          >
          <ll-button
            @click=${() => {
      this.submitDirect({ action: "idk" });
    }}
            ?disabled=${this.loading}
            >${this.t("quiz.idk")}</ll-button
          >
        </div>
      </form>
    `;
  }
  /** Enter in the field submits the form; the button calls the same check. */
  checkText() {
    this.loading || this.freeText.trim() === "" || this.evaluateFreeText({ submitted_text: this.freeText });
  }
  renderFeedback(e, t) {
    const i = ri(e) ? void 0 : t.selected_answer ?? t.submitted_text, a = t.result === "correct" ? "ok" : t.result === "wrong" ? "ko" : "";
    return n`
      <div class="verdict" role="status" aria-live="polite">
        <h3 class=${a}>
          ${t.result === "correct" ? n`<span class="success" aria-hidden="true">${D.check}${Kt()}</span>` : l}
          ${this.feedbackLabel(t.result)}
          ${this.streak >= 3 ? n`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>` : l}
        </h3>
        ${ct(
      vt(
        { text: e.prompt_text, language: e.prompt_language },
        { text: t.correct_answer, language: e.answer_language },
        {
          text: t.result === "correct" ? t.selected_answer : null,
          language: e.answer_language
        }
      )
    )}
        ${i ? n`<p>
              ${j(this.t("quiz.yourAnswer"), this.locale())} ${this.reading.text(i, e.answer_language, e.prompt_language)}
            </p>` : l}
        ${!ri(e) && t.reveal_correct_answer && t.correct_answer ? n`<p>
              ${j(this.t("quiz.correctAnswer"), this.locale())}
              <strong>${this.reading.text(t.correct_answer, e.answer_language, e.prompt_language)}</strong>
            </p>` : l}
        ${t.contrastive_feedback ? n`<p>${this.t("quiz.contrastive")}</p>` : l}
        <div class="actions">
          ${this.pendingSession !== void 0 ? n`<ll-button
                variant="primary"
                @click=${() => {
      this.advanceCommitted();
    }}
                ?disabled=${this.loading}
                >${this.t("quiz.continue")}</ll-button
              >` : n`<ll-button
                variant="primary"
                @click=${() => {
      this.submitProvisional();
    }}
                ?disabled=${this.loading}
                >${this.t(
      t.result === "wrong" ? "quiz.showCorrection" : "quiz.continue"
    )}</ll-button
              >`}
          ${ia(t) ? n`<ll-button
                @click=${() => {
      this.acceptReportedFreeText();
    }}
                ?disabled=${this.loading}
                >${this.t("quiz.shouldAccept")}</ll-button
              >` : l}
        </div>
      </div>
    `;
  }
  feedbackLabel(e) {
    return e === "correct" ? this.t("quiz.correct") : e === "wrong" ? this.t("quiz.wrong") : e === "idk" ? this.t("quiz.idkFeedback") : this.t("quiz.unrecognized");
  }
};
Zi.styles = [
  se,
  $`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .verdict {
        display: grid;
        gap: var(--ll-space-3);
        padding-top: var(--ll-space-4);
        border-top: 1px solid var(--ll-line);
      }

      .verdict h3 {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ll-space-3);
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }

      .verdict .ok {
        color: var(--ll-ok);
      }

      .verdict .ko {
        color: var(--ll-ko);
      }
    `
];
let S = Zi;
U([
  m({ attribute: !1 })
], S.prototype, "hass");
U([
  m({ attribute: !1 })
], S.prototype, "profile");
U([
  m({ attribute: !1 })
], S.prototype, "dashboard");
U([
  m({ attribute: !1 })
], S.prototype, "externalSession");
U([
  u()
], S.prototype, "trackId");
U([
  u()
], S.prototype, "format");
U([
  u()
], S.prototype, "focusChoice");
U([
  u()
], S.prototype, "session");
U([
  u()
], S.prototype, "loading");
U([
  u()
], S.prototype, "errorMessage");
U([
  u()
], S.prototype, "notice");
U([
  u()
], S.prototype, "feedback");
U([
  u()
], S.prototype, "pendingAnswer");
U([
  u()
], S.prototype, "pendingSession");
U([
  u()
], S.prototype, "freeText");
U([
  u()
], S.prototype, "hintUsed");
U([
  u()
], S.prototype, "availability");
U([
  u()
], S.prototype, "reminder");
U([
  u()
], S.prototype, "submissionSlow");
U([
  u()
], S.prototype, "retryRequest");
U([
  u()
], S.prototype, "concernedFilter");
U([
  u()
], S.prototype, "readyAlternative");
U([
  u()
], S.prototype, "hasNotificationTarget");
globalThis.customElements !== void 0 && customElements.get("locklearn-quiz-view") === void 0 && customElements.define("locklearn-quiz-view", S);
var Xl = Object.defineProperty, he = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Xl(e, t, a), a;
};
const Xi = class Xi extends k {
  constructor() {
    super(...arguments), this.trackId = "", this.mode = "guided", this.run = [], this.position = 0, this.grades = /* @__PURE__ */ new Map(), this.errorMessage = "", this.generation = 0, this.announced = !1, this.t = (e, t) => ie(N(this.locale(), e), t);
  }
  willUpdate(e) {
    const t = e.get("profile"), i = e.has("profile") && t?.profile_id !== this.profile?.profile_id, a = this.dashboard?.tracks ?? [];
    if (i || !a.some((r) => r.track_id === this.trackId)) {
      const r = a[0]?.track_id ?? "";
      (i || r !== this.trackId) && this.selectTrack(r);
    }
  }
  updated() {
    const e = this.run.length > 0 && this.position < this.run.length;
    e !== this.announced && (this.announced = e, this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: e },
        bubbles: !0,
        composed: !0
      })
    ));
  }
  selectTrack(e) {
    this.trackId = e, this.characters = void 0, this.run = [], this.errorMessage = "", this.load();
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") return;
    const e = ++this.generation;
    try {
      const t = await Rn(
        this.hass,
        this.profile.profile_id,
        this.trackId
      );
      e === this.generation && (this.characters = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = t instanceof Error ? t.message : String(t));
    }
  }
  start(e) {
    this.run = e, this.position = 0, this.grades = /* @__PURE__ */ new Map();
  }
  locale() {
    return ce(this.hass);
  }
  render() {
    return this.position < this.run.length ? this.renderDrawing(this.run[this.position]) : this.run.length > 0 ? this.renderEnd() : this.renderSetup();
  }
  renderSetup() {
    const e = this.dashboard?.tracks ?? [], t = this.characters ?? [], i = t.filter((r) => r.seen), a = t.filter((r) => !r.seen);
    return n`<section class="stack">
      <h1>${this.t("draw.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${e.length < 2 ? l : n`<label class="field">
                <span>${this.t("learn.track")}</span>
                <select
                  @change=${(r) => this.selectTrack(r.target.value)}
                >
                  ${e.map(
      (r) => n`<option
                      value=${r.track_id}
                      ?selected=${r.track_id === this.trackId}
                    >
                      ${Ht(r, this.locale())}
                    </option>`
    )}
                </select>
              </label>`}
          <h2 role="status">
            ${this.trackId === "" ? this.t("dashboard.noTracks") : this.characters === void 0 ? this.t("common.loading") : t.length === 0 ? this.t("draw.nothing") : this.t("draw.ready")}
          </h2>
          ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
          ${t.length === 0 ? l : n`${Ke({
      name: "draw-mode",
      legend: this.t("draw.mode"),
      choices: [
        { value: "guided", label: this.t("draw.guided") },
        { value: "memory", label: this.t("draw.memory") }
      ],
      value: this.mode,
      onChange: (r) => this.mode = r
    })}
                <div class="actions">
                  <ll-button
                    variant="primary"
                    @click=${() => this.start(Sl(t))}
                    >${this.t("draw.start")}</ll-button
                  >
                </div>
                <p class="muted">${this.t("draw.neverCounts")}</p>`}
        </div>
      </ll-card>
      ${this.renderGlyphs(this.t("draw.seen"), i)}
      ${this.renderGlyphs(this.t("draw.toDiscover"), a)}
    </section>`;
  }
  renderGlyphs(e, t) {
    return t.length === 0 ? l : n`<section class="setup">
      <h2>${e}</h2>
      <ul class="glyphs">
        ${t.map(
      (i) => n`<li>
            <button
              class="glyph"
              aria-label=${this.t("draw.one", { character: i.character })}
              @click=${() => this.start([i])}
            >
              ${G(i.character, i.language)}
            </button>
          </li>`
    )}
      </ul>
    </section>`;
  }
  renderDrawing(e) {
    const t = this.grades.has(e.character), i = this.position + 1 === this.run.length;
    return n`<section class="stack">
      ${Wt({
      progress: {
        done: this.position + (t ? 1 : 0),
        started: 0,
        total: this.run.length
      },
      progressLabel: this.t("draw.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.run = []
    })}
      ${L(
      e.character,
      n`<ll-card lit class="enter">
          <div class="question">
            ${this.renderQuestion(e, t)}
            <locklearn-draw-practice
              .hass=${this.hass}
              .profileId=${this.profile?.profile_id ?? ""}
              .character=${e.character}
              .mode=${this.mode}
              @locklearn-drawn=${(a) => {
        this.grades.has(a.detail.character) || (this.grades = new Map(this.grades).set(a.detail.character, a.detail.grade));
      }}
            >
              <ll-button
                variant=${t ? "primary" : "quiet"}
                @click=${() => this.position += 1}
                >${this.t(t ? i ? "draw.finish" : "draw.next" : "draw.skip")}</ll-button
              >
            </locklearn-draw-practice>
          </div>
        </ll-card>`
    )}
    </section>`;
  }
  /** From memory the sign stays hidden until it is drawn: only its clue shows. */
  renderQuestion(e, t) {
    const i = e.words[0], a = Le(e.character), r = this.mode === "memory" && !t, o = i === void 0 ? e.character : r ? Tl(i.text, e.character) : i.text;
    return n`
      <h2 class="ask">
        ${this.t(this.mode === "memory" ? "draw.askMemory" : "draw.askGuided")}
        ${a === null ? l : n`<ll-chip>${this.t(`draw.script.${a}`)}</ll-chip>`}
      </h2>
      ${ct(
      // The picture says the word on screen, not another word with this character.
      vt({ text: i?.text ?? e.character, language: e.language })
    )}
      <p class="clue">
        ${o === null ? l : n`<strong>${G(o, e.language)}</strong>`}
        ${i === void 0 ? l : G(i.clue.text, i.clue.language)}
      </p>
    `;
  }
  renderEnd() {
    const e = this.run.filter((a) => this.grades.has(a.character)), t = this.run.filter(
      (a) => ["C", "D"].includes(this.grades.get(a.character) ?? "D")
    ), i = e.length > 1 && e.every((a) => this.grades.get(a.character) === "A");
    return n`<section class="stack">
      ${i ? ji() : l}
      <ll-card class="enter">
        <div class="setup">
          ${e.length === 0 ? l : bt()}
          <h2>${this.t(e.length === 0 ? "draw.endNothing" : "draw.end")}</h2>
          <ul class="options">
            ${e.map(
      (a) => n`<li class="option">
                <span>${G(a.character, a.language)}</span>
                <strong>${this.grades.get(a.character)}</strong>
              </li>`
    )}
          </ul>
          <div class="actions">
            ${t.length === 0 ? l : n`<ll-button variant="primary" @click=${() => this.start(t)}
                  >${this.t("draw.redo", { n: t.length })}</ll-button
                >`}
            <ll-button
              variant=${t.length === 0 ? "primary" : "secondary"}
              @click=${() => {
      this.run = [];
    }}
              >${this.t("draw.back")}</ll-button
            >
          </div>
        </div>
      </ll-card>
    </section>`;
  }
};
Xi.styles = [
  se,
  $`
      .glyphs {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .glyph {
        width: 100%;
        aspect-ratio: 1;
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: var(--ll-raised);
        font: 400 1.75rem/1 var(--ll-font-ui);
        cursor: pointer;
        transition: transform var(--ll-motion-fast) var(--ll-ease);
      }
      @media (hover: hover) {
        .glyph:hover {
          border-color: var(--ll-lamp-text);
          transform: translateY(-2px);
        }
      }
      .picture {
        font-size: 3rem;
      }
      .glyph:focus-visible {
        outline: 3px solid var(--ll-lamp-text);
        outline-offset: 2px;
      }
      .clue {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--ll-space-2) var(--ll-space-4);
        font-size: var(--ll-text-title);
      }
    `
];
let J = Xi;
he([
  m({ attribute: !1 })
], J.prototype, "hass");
he([
  m({ attribute: !1 })
], J.prototype, "profile");
he([
  m({ attribute: !1 })
], J.prototype, "dashboard");
he([
  u()
], J.prototype, "trackId");
he([
  u()
], J.prototype, "characters");
he([
  u()
], J.prototype, "mode");
he([
  u()
], J.prototype, "run");
he([
  u()
], J.prototype, "position");
he([
  u()
], J.prototype, "grades");
he([
  u()
], J.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-draw-view") === void 0 && customElements.define("locklearn-draw-view", J);
var ec = Object.defineProperty, I = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && ec(e, t, a), a;
};
const tc = ["vocabulary", "kanji", "grammar", "expression", "sentence"];
function Se(s) {
  return s.currentTarget.value;
}
const es = class es extends k {
  constructor() {
    super(...arguments), this.trackId = "", this.count = 20, this.contentTypes = [], this.direction = "any", this.packId = "", this.level = "", this.tags = "", this.shuffle = !0, this.optionCount = 4, this.history = [], this.busy = !1, this.error = "", this.announced = !1, this.t = (e, t) => ie(N(this.locale(), e), t);
  }
  /** True while a question is on screen: the menu steps aside. */
  isRunning() {
    return this.session?.status === "active" && !!this.session.current_question;
  }
  /** The panel hides its menu while a session is on screen. */
  announce() {
    const e = this.isRunning();
    e !== this.announced && (this.announced = e, this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: e },
        bubbles: !0,
        composed: !0
      })
    ));
  }
  updated(e) {
    this.announce(), e.has("profile") && (this.session = void 0, this.result = void 0, this.trackId = this.dashboard?.tracks[0]?.track_id ?? "", this.history = [], this.hass && this.profile && this.loadHistory(this.profile.profile_id)), e.has("dashboard") && !this.trackId && (this.trackId = this.dashboard?.tracks[0]?.track_id ?? "");
  }
  async loadHistory(e) {
    try {
      const t = await no(this.hass, e);
      this.profile?.profile_id === e && (this.history = t.items);
    } catch {
    }
  }
  async perform(e) {
    if (!this.busy) {
      this.busy = !0, this.error = "";
      try {
        await e();
      } catch (t) {
        this.error = t instanceof Error ? t.message : String(t);
      } finally {
        this.busy = !1;
      }
    }
  }
  begin() {
    this.perform(async () => {
      !this.hass || !this.profile || !this.trackId || (this.session = await so(this.hass, this.profile.profile_id, this.trackId, {
        requestedCards: this.count,
        contentTypes: this.contentTypes.length ? this.contentTypes : void 0,
        direction: this.direction,
        packId: this.packId.trim() || void 0,
        levels: this.level.trim() ? [this.level.trim()] : void 0,
        tags: this.tags.split(",").map((e) => e.trim()).filter(Boolean),
        shuffle: this.shuffle,
        optionCount: this.optionCount
      }), this.result = void 0, await this.loadHistory(this.profile.profile_id));
    });
  }
  pause() {
    this.perform(async () => {
      !this.hass || !this.session || this.session.status !== "active" || (this.session = await oo(this.hass, this.session, !0));
    });
  }
  resume() {
    this.perform(async () => {
      const e = this.dashboard?.tracks.find((t) => t.track_id === this.trackId)?.last_session;
      !this.hass || e?.session_type !== "exam" || (this.session = await Q(this.hass, e.session_id), this.session.status === "completed" && (this.result = await zs(this.hass, this.session.id)));
    });
  }
  resumePaused() {
    this.perform(async () => {
      !this.hass || !this.session || this.session.status !== "paused" || (this.session = await this.hass.callWS({
        type: "locklearn/session/pause",
        session_id: this.session.id,
        expected_version: this.session.version,
        paused: !1
      }));
    });
  }
  openHistory(e) {
    this.perform(async () => {
      if (!this.hass) return;
      const t = await Q(this.hass, e.attempt_id);
      this.session = t, this.result = e.status === "completed" ? await zs(this.hass, e.attempt_id) : void 0, t.track_id && (this.trackId = t.track_id);
    });
  }
  answer(e) {
    this.perform(async () => {
      !this.hass || !this.session?.current_question || (this.session = await ao(
        this.hass,
        this.session,
        this.session.current_question.question_id,
        e
      ));
    });
  }
  finish() {
    this.perform(async () => {
      if (!this.hass || !this.session) return;
      const e = await ro(this.hass, this.session);
      this.session = e.session, this.result = e.result, await this.loadHistory(this.profile?.profile_id ?? "");
    });
  }
  locale() {
    return ce(this.hass);
  }
  readOnly() {
    return this.profile?.role === "viewer";
  }
  back() {
    this.session = void 0, this.result = void 0, this.error = "", this.dispatchEvent(new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 }));
  }
  render() {
    return this.profile ? n`<section class="stack">
      ${this.session === void 0 ? this.renderSetup() : this.result !== void 0 ? this.renderResult(this.result) : this.session.status === "paused" ? this.renderPaused() : this.renderRunning(this.session)}
      ${this.error ? n`<p class="error" role="alert">${this.error}</p>` : l}
    </section>` : n`<ll-card><p>${this.t("exam.noProfile")}</p></ll-card>`;
  }
  renderSetup() {
    const e = this.dashboard?.tracks ?? [], t = e.find((r) => r.track_id === this.trackId)?.last_session, i = t?.session_type === "exam" && ["active", "paused", "completed"].includes(t.status), a = i && t.status !== "completed";
    return n`
      <h1>${this.t("exam.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <h2>${this.t("exam.setupTitle")}</h2>
          <p>${this.t("exam.rules")}</p>
          <label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              .value=${this.trackId}
              @change=${(r) => this.trackId = Se(r)}
            >
              ${e.map(
      (r) => n`<option
                  value=${r.track_id}
                  ?selected=${r.track_id === this.trackId}
                >
                  ${r.name}
                </option>`
    )}
            </select>
          </label>
          <label class="field">
            <span>${this.t("exam.count")}</span>
            <select
              .value=${String(this.count)}
              @change=${(r) => this.count = Number(Se(r))}
            >
              ${[10, 20, 30, 40].map(
      (r) => n`<option value=${r} ?selected=${r === this.count}>${r}</option>`
    )}
            </select>
          </label>
          <div class="actions">
            ${this.readOnly() ? l : n`<ll-button
                  variant=${a ? "secondary" : "primary"}
                  @click=${this.begin}
                  ?disabled=${this.busy || !this.trackId}
                  >${this.t("exam.start")}</ll-button
                >`}
            ${i ? n`<ll-button
                  variant=${a ? "primary" : "secondary"}
                  @click=${this.resume}
                  ?disabled=${this.busy}
                  >${this.t(a ? "exam.resume" : "exam.seeLast")}</ll-button
                >` : l}
          </div>
          <details>
            <summary>${this.t("exam.options")}</summary>
            <div class="details-body">${this.renderExamOptions()}</div>
          </details>
        </div>
      </ll-card>
      ${this.history.length === 0 ? l : n`<ll-card>
            <div class="setup">
              <h2>${this.t("exam.history")}</h2>
              <ul class="options">
                ${this.history.map(
      (r) => n`<li>
                    <button
                      class="option"
                      @click=${() => this.openHistory(r)}
                      ?disabled=${this.busy}
                    >
                      <span>${this.date(r.started_at_utc)}</span>
                      <small
                        >${r.status === "completed" ? `${r.correct_count} / ${r.question_count}` : this.t("exam.unfinished")}</small
                      >
                    </button>
                  </li>`
    )}
              </ul>
            </div>
          </ll-card>`}
    `;
  }
  /** A Pack without direction has one kind of text: nothing to choose between. */
  hasDirection() {
    const e = this.dashboard?.tracks.find((t) => t.track_id === this.trackId);
    return e === void 0 || e.target_language !== null;
  }
  renderExamOptions() {
    const e = this.hasDirection();
    return n`
      ${e ? n`<fieldset class="choice-group">
        <legend>${this.t("exam.contentTypes")}</legend>
        <div class="choice-list">
          ${tc.map(
      (t) => n`<label class="choice">
              <input
                type="checkbox"
                .checked=${this.contentTypes.includes(t)}
                @change=${(i) => {
        const a = i.currentTarget.checked;
        this.contentTypes = a ? [...this.contentTypes, t] : this.contentTypes.filter((r) => r !== t);
      }}
              />
              <span>${this.t(`exam.type.${t}`)}</span>
            </label>`
    )}
        </div>
      </fieldset>
      <p class="muted">${this.t("exam.contentTypesHelp")}</p>
      <label class="field">
        <span>${this.t("exam.direction")}</span>
        <select
          .value=${this.direction}
          @change=${(t) => this.direction = Se(t)}
        >
          ${["any", "forward", "reverse"].map(
      (t) => n`<option value=${t} ?selected=${t === this.direction}>
              ${this.t(`exam.direction.${t}`)}
            </option>`
    )}
        </select>
      </label>` : l}
      <label class="field">
        <span>${this.t("exam.optionCount")}</span>
        <select
          .value=${String(this.optionCount)}
          @change=${(t) => this.optionCount = Number(Se(t))}
        >
          ${[2, 3, 4, 5, 6].map(
      (t) => n`<option value=${t} ?selected=${t === this.optionCount}>${t}</option>`
    )}
        </select>
      </label>
      <label class="field">
        <span>${this.t("exam.pack")}</span>
        <input
          .value=${this.packId}
          @input=${(t) => this.packId = Se(t)}
        />
      </label>
      <label class="field">
        <span>${this.t("exam.level")}</span>
        <input .value=${this.level} @input=${(t) => this.level = Se(t)} />
      </label>
      <label class="field">
        <span>${this.t("exam.tags")}</span>
        <input .value=${this.tags} @input=${(t) => this.tags = Se(t)} />
      </label>
      <label class="choice">
        <input
          type="checkbox"
          .checked=${this.shuffle}
          @change=${(t) => this.shuffle = t.currentTarget.checked}
        />
        <span>${this.t("exam.shuffle")}</span>
      </label>
    `;
  }
  renderPaused() {
    return n`<ll-card lit>
      <div class="setup">
        <h2>${this.t("exam.paused")}</h2>
        <div class="actions">
          <ll-button variant="primary" @click=${this.resumePaused} ?disabled=${this.busy}
            >${this.t("exam.resume")}</ll-button
          >
          <ll-button @click=${this.back} ?disabled=${this.busy}>${this.t("exam.back")}</ll-button>
        </div>
      </div>
    </ll-card>`;
  }
  renderRunning(e) {
    const t = e.current_question, i = t?.payload.quiz;
    if (!t || !i)
      return n`<ll-card lit>
        <div class="setup">
          <h2>${this.t("exam.allAnswered")}</h2>
          <div class="actions">
            <ll-button
              variant="primary"
              @click=${this.finish}
              ?disabled=${this.busy || e.status !== "active" || this.readOnly()}
              >${this.t("exam.finish")}</ll-button
            >
          </div>
        </div>
      </ll-card>`;
    const a = this.busy || this.readOnly();
    return n`
      ${Wt({
      progress: Fi(e),
      progressLabel: this.t("exam.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.back(),
      disabled: this.busy
    })}
      ${L(
      t.question_id,
      n`<ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">${this.t(fr(i).key)}</h2>
          ${i.context_hint ? n`<p class="muted">
                ${j(this.t("quiz.context"), this.locale())} ${G(i.context_hint, i.context_language)}
              </p>` : l}
          <div class="prompt">${G(i.prompt_text, i.prompt_language)}</div>
          <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
            ${i.options.map(
        (r) => n`<button
                class="option"
                ?disabled=${a}
                @click=${() => this.answer(r.answer_id)}
              >
                <span>${G(r.text, r.language)}</span>
              </button>`
      )}
            <ll-button ?disabled=${a} @click=${() => this.answer(null)}
              >${this.t("quiz.idk")}</ll-button
            >
          </div>
          <p class="muted">${this.t("exam.noCorrection")}</p>
          <div class="actions">
            <ll-button variant="quiet" @click=${this.pause} ?disabled=${a}
              >${this.t("exam.pause")}</ll-button
            >
          </div>
        </article>
      </ll-card>`
    )}
    `;
  }
  renderResult(e) {
    const t = e.questions.filter((i) => i.result !== "correct");
    return n`<ll-card>
        <div class="setup">
          <h2>${this.t("exam.score", { correct: e.correct, total: e.total })}</h2>
          <ll-progress
            .value=${e.correct}
            .max=${e.total}
            .label=${this.t("exam.scoreLabel")}
          ></ll-progress>
          <p class="muted">${this.percentage(e.percentage)}</p>
          <div class="actions">
            <ll-button @click=${this.back}>${this.t("exam.back")}</ll-button>
          </div>
        </div>
      </ll-card>
      ${t.length === 0 ? n`<p>${this.t("exam.noMistake")}</p>` : n`<h2>${this.t("exam.mistakes")}</h2>
            ${t.map(
      (i) => n`<ll-card class="mistake">
                <div class="setup">
                  <h3>${G(i.prompt, i.prompt_language)}</h3>
                  ${i.context ? n`<p class="muted">
                        ${G(i.context, i.context_language)}
                      </p>` : l}
                  <p>
                    ${j(this.t("quiz.yourAnswer"), this.locale())}
                    ${i.given === null ? this.t("quiz.idk") : G(i.given, i.given_language)}
                  </p>
                  <p>
                    ${j(this.t("quiz.correctAnswer"), this.locale())}
                    <strong>${G(i.correct, i.correct_language)}</strong>
                  </p>
                </div>
              </ll-card>`
    )}`}`;
  }
  date(e) {
    return new Intl.DateTimeFormat(this.locale(), {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: this.profile?.timezone
    }).format(new Date(e));
  }
  percentage(e) {
    return new Intl.NumberFormat(this.locale(), {
      style: "percent",
      maximumFractionDigits: 0
    }).format(e / 100);
  }
};
es.styles = [
  se,
  $`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .mistake {
        border-inline-start: 3px solid var(--ll-lamp-text);
      }
    `
];
let z = es;
I([
  m({ attribute: !1 })
], z.prototype, "hass");
I([
  m({ attribute: !1 })
], z.prototype, "profile");
I([
  m({ attribute: !1 })
], z.prototype, "dashboard");
I([
  u()
], z.prototype, "trackId");
I([
  u()
], z.prototype, "count");
I([
  u()
], z.prototype, "contentTypes");
I([
  u()
], z.prototype, "direction");
I([
  u()
], z.prototype, "packId");
I([
  u()
], z.prototype, "level");
I([
  u()
], z.prototype, "tags");
I([
  u()
], z.prototype, "shuffle");
I([
  u()
], z.prototype, "optionCount");
I([
  u()
], z.prototype, "session");
I([
  u()
], z.prototype, "result");
I([
  u()
], z.prototype, "history");
I([
  u()
], z.prototype, "busy");
I([
  u()
], z.prototype, "error");
customElements.define("locklearn-exam-view", z);
const sa = ["karuta", "pictures", "twins", "typing"], aa = 3, oi = 20, ic = 3, ra = {
  karuta: 4,
  pictures: 4,
  twins: 2,
  typing: 1
};
function na(s) {
  const e = [...s.text].map(Le);
  return e.includes("Hani") ? 3 : e.some((t) => t !== null) ? 2 : 1;
}
function sc(s) {
  const e = /* @__PURE__ */ new Map();
  for (const t of s) {
    if (t.prompt.text === t.answer.text) continue;
    const i = e.get(t.learning_item_id);
    if (i !== void 0) {
      e.set(i.id, { ...i, cards: [...i.cards, t.card_key] });
      continue;
    }
    const a = na(t.answer) > na(t.prompt);
    e.set(t.learning_item_id, {
      id: t.learning_item_id,
      sign: a ? t.answer : t.prompt,
      clue: a ? t.prompt : t.answer,
      groups: t.confusable_group_ids,
      cards: [t.card_key]
    });
  }
  return [...e.values()];
}
function ac(s) {
  return s.flatMap((e) => {
    const t = vt(e.sign, e.clue);
    return t === void 0 ? [] : [{ ...e, clue: { text: t, language: "", script: null } }];
  });
}
function vr(s, e, t = Math.random) {
  const i = [];
  for (const a of dt(s, t)) {
    if (i.length === e) break;
    i.every((r) => br(r, a)) && i.push(a);
  }
  return i;
}
function br(s, e) {
  return s.sign.text !== e.sign.text && s.clue.text !== e.clue.text;
}
const rc = [
  "シツ",
  "ソン",
  "シン",
  "ツソ",
  "ねれわ",
  "ぬめ",
  "はほ",
  "まほ",
  "さき",
  "ちさ",
  "るろ",
  "いり",
  "こに",
  "うら",
  "すむ",
  "つし",
  "あお",
  "けは",
  "たに",
  "クタケ",
  "コユ",
  "ラフ",
  "ワク",
  "ウワ",
  "スヌ",
  "チテ",
  "アマ",
  "ルレ",
  "ナメ",
  "ニミ",
  "ホオ",
  "日月",
  "日目",
  "人入",
  "大木",
  "木本",
  "大犬",
  "土士",
  "千干",
  "未末",
  "力刀",
  "待持",
  "学字",
  "水木",
  "山出",
  "明昨",
  "先生"
].map((s) => [...s]);
function nc(s, e) {
  if ([...s].length !== [...e].length) return !1;
  const i = [...s].map((a, r) => [a, [...e][r]]).filter(([a, r]) => a !== r);
  return i.length === 1 && rc.some((a) => i[0].every((r) => a.includes(r)));
}
function _i(s) {
  const e = s.flatMap(
    (a, r) => s.slice(r + 1).filter((o) => br(a, o)).map((o) => [a, o])
  ), t = e.filter(
    ([a, r]) => a.groups.some((o) => r.groups.includes(o)) || nc(a.sign.text, r.sign.text)
  );
  if (t.length > 0) return t;
  const i = e.filter(
    ([a, r]) => [...a.sign.text].length === [...r.sign.text].length && Le(a.sign.text) === Le(r.sign.text)
  );
  return i.length > 0 ? i : e;
}
const oa = (s) => s.normalize("NFKC").trim().toLowerCase().replace(/[\s'’-]/g, "");
function la(s, e) {
  const t = oa(s);
  if (t === "") return !1;
  const i = oa(e.clue.text);
  return t === i ? !0 : (Le(e.clue.text) !== null || e.clue.language === "ja-Latn") && wi(Js(t)) === wi(Js(i));
}
function ca(s, e, t) {
  const [i, a] = { karuta: [7, 2], pictures: [7, 2], twins: [4.5, 1.5], typing: [8, 3] }[s], r = Math.max(a, i * 0.9 ** Math.floor(e / 5));
  return t ? r * 1.5 : r;
}
function xi(s, e) {
  const t = Math.round(s * 10), i = Math.floor(t / 600), a = (t - i * 600) / 10, r = new Intl.NumberFormat(e, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    minimumIntegerDigits: i > 0 ? 2 : 1
  }).format(a);
  return i > 0 ? `${i}:${r}` : `${r} s`;
}
function li(s, e, t, i = Math.random) {
  const a = s.length > 1 ? s.filter((c) => c.id !== t) : s, r = a.map((c) => 1 + 3 * Math.min(2, e.get(c.id) ?? 0));
  let o = i() * r.reduce((c, d) => c + d, 0);
  return a.find((c, d) => (o -= r[d]) < 0) ?? a[a.length - 1];
}
var oc = Object.defineProperty, R = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && oc(e, t, a), a;
};
const lc = 12, cc = 6, dc = 450, uc = 2200, hc = 1500, ts = class ts extends k {
  constructor() {
    super(...arguments), this.items = [], this.game = "karuta", this.pace = "calm", this.child = !1, this.duel = !1, this.score = 0, this.lights = aa, this.choices = [], this.taken = /* @__PURE__ */ new Set(), this.streak = 0, this.deal = 0, this.typed = "", this.question = 0, this.points = [0, 0], this.misses = /* @__PURE__ */ new Map(), this.spent = 0, this.askedAt = 0, this.frame = 0, this.t = (e, t) => ie(N(this.locale(), e), t), this.runClock = () => {
      if (this.outcome === void 0) {
        if (this.clock !== null) {
          const e = this.spent + performance.now() - this.askedAt;
          this.clock.textContent = xi(e / 1e3, this.locale());
        }
        this.frame = requestAnimationFrame(this.runClock);
      }
    };
  }
  willUpdate() {
    this.asked === void 0 && this.items.length > 0 && this.ask();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.timer), cancelAnimationFrame(this.frame);
  }
  /** Ends the run and gives its result; also what the "Stop" button does. */
  end() {
    clearTimeout(this.timer), cancelAnimationFrame(this.frame);
    const e = this.items.filter((t) => this.misses.has(t.id)).sort((t, i) => (this.misses.get(i.id) ?? 0) - (this.misses.get(t.id) ?? 0));
    this.dispatchEvent(
      new CustomEvent("locklearn-game-over", {
        detail: {
          score: this.score,
          missed: e,
          ...this.duel ? { duel: this.points } : {},
          ...this.sprint && this.score >= oi ? { time: this.spent / 1e3 } : {}
        },
        bubbles: !0,
        composed: !0
      })
    );
  }
  locale() {
    return ce(this.hass);
  }
  /** Karuta, called by a reading or by a picture. */
  get onMat() {
    return this.game === "karuta" || this.game === "pictures";
  }
  get timed() {
    return this.pace === "timed" && !this.duel;
  }
  get sprint() {
    return this.pace === "sprint" && !this.duel;
  }
  ask() {
    this.outcome = void 0, this.typed = "", this.question += 1;
    const e = this.asked?.id;
    if (this.game === "twins") {
      const t = _i(this.items), i = t.filter((c) => !c.some((d) => d.id === e)), a = i.length > 0 ? i : t, r = li([...new Set(a.flat())], this.misses, void 0), o = dt(a.filter((c) => c.includes(r)))[0];
      this.asked = r, this.choices = dt(o);
    } else this.onMat ? (this.left().length === 0 && (this.deal += 1, this.taken = /* @__PURE__ */ new Set(), this.choices = vr(this.items, this.child || this.duel ? cc : lc)), this.asked = li(this.left(), this.misses, void 0)) : (this.asked = li(this.items, this.misses, e), this.updateComplete.then(() => this.field?.focus()));
    this.askedAt = performance.now(), this.sprint && (cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(this.runClock)), this.startTimer();
  }
  left() {
    return this.choices.filter((e) => !this.taken.has(e.id));
  }
  startTimer() {
    if (clearTimeout(this.timer), !this.timed) return;
    const e = ca(this.game, this.score, this.child);
    this.timer = setTimeout(() => {
      document.hidden ? (this.question += 1, this.startTimer()) : this.settle(!1);
    }, e * 1e3);
  }
  choose(e, t) {
    this.outcome !== void 0 || this.asked === void 0 || this.settle(e.id === this.asked.id, e.id, t);
  }
  settle(e, t, i) {
    const a = this.asked;
    if (!(a === void 0 || this.outcome !== void 0)) {
      if (clearTimeout(this.timer), this.spent += performance.now() - this.askedAt + (e ? 0 : ic * 1e3), this.outcome = { right: e, chosen: t, player: i }, this.streak = e ? this.streak + 1 : 0, e && this.onMat && (this.taken = /* @__PURE__ */ new Set([...this.taken, a.id])), e)
        this.score += 1;
      else {
        for (const r of /* @__PURE__ */ new Set([a.id, t ?? a.id]))
          this.misses.set(r, (this.misses.get(r) ?? 0) + 1);
        this.timed && (this.lights -= 1);
      }
      if (i !== void 0) {
        const r = e ? i : i === 0 ? 1 : 0;
        this.points = r === 0 ? [this.points[0] + 1, this.points[1]] : [this.points[0], this.points[1] + 1];
      }
      this.timer = setTimeout(
        () => {
          this.onMat && (e || this.duel || this.pace !== "calm") && (this.taken = /* @__PURE__ */ new Set([...this.taken, a.id]));
          const r = this.timed && this.lights === 0 || this.sprint && this.score >= oi, o = this.duel && this.left().length === 0;
          r || o ? this.end() : this.ask();
        },
        e ? dc : this.pace === "calm" || this.duel ? uc : hc
      );
    }
  }
  render() {
    const e = this.asked;
    if (e === void 0) return l;
    const t = this.outcome;
    return n`<div class="stack ${this.duel ? "duel" : ""}">
      ${this.duel ? n`<div class="flipped">${this.renderSide(e, 1)}</div>
            <div class="flipped" aria-hidden="true">${this.renderCall(e)}</div>
            ${this.renderCall(e)} ${this.renderSide(e, 0)}
            <div class="actions">
              <ll-button variant="quiet" @click=${() => this.end()}>${this.t("play.stop")}</ll-button>
            </div>` : n`<div class="top">
              <span role="status" aria-label=${this.t("play.score", { n: this.score })}
                >${L(
      this.score,
      n`<span class="score ${this.score > 0 ? "bump" : ""}"
                    >${this.sprint ? `${this.score} / ${oi}` : this.score}</span
                  >`
    )}</span
              >
              ${this.timed ? this.renderLights() : l}
              ${this.sprint ? n`<span class="clock" aria-hidden="true"></span>` : l}
              <ll-button variant="quiet" @click=${() => this.end()}>${this.t("play.stop")}</ll-button>
            </div>
            ${this.timed ? L(
      this.question,
      n`<div class="time ${t === void 0 ? "" : "stopped"}" aria-hidden="true">
                    <i style="--seconds: ${ca(this.game, this.score, this.child)}s"></i>
                  </div>`
    ) : l}
            ${this.game === "typing" ? this.renderTyping(e) : this.renderChoice(e)}
            <p class="lesson" aria-live="polite">${this.renderLesson(e)}</p>`}
    </div>`;
  }
  renderLights() {
    return n`<span
      class="lights"
      role="img"
      aria-label=${this.t("play.lights", { n: this.lights })}
    >
      ${Array.from(
      { length: aa },
      (e, t) => n`<i class=${t < this.lights ? "" : "out"}></i>`
    )}
    </span>`;
  }
  /** A side of a card, with its reading unless it gives the other side away. */
  reading(e, t) {
    return this.aid.text(e.text, e.language, t.language);
  }
  /** The reading that is called, with the script when it tells two signs apart. */
  renderCall(e) {
    const t = Le(e.sign.text);
    return n`<div class="call" aria-live="polite">
      ${L(this.question, n`<strong class=${this.game === "pictures" ? "image" : ""}>${this.game === "pictures" ? Oi(e.clue.text) : this.reading(e.clue, e.sign)}</strong>`)}
      ${this.game === "pictures" || t === null || t === "Hani" ? l : n`<ll-chip>${this.t(`draw.script.${t}`)}</ll-chip>`}
    </div>`;
  }
  renderChoice(e) {
    return n`${this.renderCall(e)}
      <div
        class="mat ${this.game === "twins" ? "twins" : ""}"
        role="group"
        aria-label=${this.t(`play.${this.game}.ask`)}
      >
        ${this.renderSigns(e)}
      </div>`;
  }
  renderSide(e, t) {
    return n`<div class="setup">
      <div
        class="mat"
        role="group"
        aria-label=${this.t("play.player", { n: t + 1, points: this.points[t] })}
      >
        ${this.renderSigns(e, t)}
      </div>
      <div class="top"><span>${this.t("play.player", { n: t + 1, points: this.points[t] })}</span></div>
    </div>`;
  }
  renderSigns(e, t) {
    const i = this.outcome;
    return this.choices.map((a, r) => {
      const o = this.taken.has(a.id), c = t === void 0 || i?.player === t, d = o ? "away" : i === void 0 ? "" : a.id === e.id ? i.right ? "good" : "show" : a.id === i.chosen && c ? "bad" : "";
      return L(
        `${a.id}-${this.game === "twins" ? this.question : this.deal}`,
        n`<button
          class="sign ${d} ${[...a.sign.text].length > 2 ? "long" : ""}"
          style="--i: ${r}"
          ?disabled=${o || i !== void 0}
          aria-hidden=${o ? "true" : l}
          @click=${() => this.choose(a, t)}
        >
          ${this.reading(a.sign, a.clue)}
        </button>`
      );
    });
  }
  renderTyping(e) {
    const t = this.outcome;
    return n`${L(
      this.question,
      n`<div
          class="falling enter ${t?.right ? "good" : ""} ${[...e.sign.text].length > 2 ? "long" : ""}"
        >
          ${this.reading(e.sign, e.clue)}
        </div>`
    )}
      <form
        class="setup"
        @submit=${(i) => {
      i.preventDefault(), this.typed.trim() !== "" && this.settle(la(this.typed, e));
    }}
      >
        <label class="field">
          <span>${this.t("play.typing.ask")}</span>
          <input
            class="typed"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="done"
            .value=${this.typed}
            ?readonly=${t !== void 0}
            @input=${(i) => {
      this.outcome === void 0 && (this.typed = i.target.value, !i.isComposing && la(this.typed, e) && this.settle(!0));
    }}
          />
        </label>
        ${this.timed ? l : n`<div class="actions">
              <ll-button ?disabled=${t !== void 0} @click=${() => this.settle(!1)}
                >${this.t("play.typing.show")}</ll-button
              >
            </div>`}
      </form>`;
  }
  /** A mistake is explained by the contrast, not only counted. */
  renderLesson(e) {
    const t = this.outcome;
    if (t === void 0 || t.right)
      return t?.right ? this.streak >= 5 && this.streak % 5 === 0 ? n`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>` : n`<span class="success" role="img" aria-label=${this.t("play.right")}
            >${D.check}${Kt()}</span
          >` : l;
    const i = this.choices.find(
      (r) => r.id === t.chosen && r.id !== e.id
    ), a = (r) => n`${this.reading(r.sign, r.clue)} = ${this.reading(r.clue, r.sign)}`;
    return n`<b>${a(e)}</b>${i ? n`<br />${a(i)}` : l}`;
  }
};
ts.styles = [
  se,
  $`
      :host {
        max-width: none;
        user-select: none;
        -webkit-user-select: none;
      }
      .top,
      .lights {
        display: flex;
        align-items: center;
        gap: var(--ll-space-3);
      }
      .top {
        min-height: 48px;
        justify-content: space-between;
      }
      .score {
        font: 700 var(--ll-text-title) / 1 var(--ll-font-display);
      }
      .clock {
        font-variant-numeric: tabular-nums;
      }
      .lights i {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--ll-tick);
        box-shadow: 0 0 10px var(--ll-tick);
        transition: all var(--ll-motion-enter);
      }
      .lights i.out {
        background: var(--ll-tick-off);
        box-shadow: none;
        transform: scale(0.7);
      }
      .time {
        height: 6px;
        overflow: hidden;
        border-radius: 3px;
        background: var(--ll-tick-off);
      }
      .time i {
        display: block;
        height: 100%;
        background: var(--ll-tick);
        transform-origin: left;
        /* The time left is information: it stays under reduced motion. */
        animation: spend var(--seconds) linear forwards;
      }
      .time.stopped i {
        animation-play-state: paused;
      }
      @keyframes spend {
        to {
          transform: scaleX(0);
        }
      }
      .call {
        display: grid;
        place-items: center;
        gap: var(--ll-space-2);
        min-height: 76px;
        text-align: center;
      }
      .call strong {
        font: 700 var(--ll-text-hero) / 1.2 var(--ll-font-display);
        animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
      }
      .call .image {
        font-size: 5rem;
      }
      .mat {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(92px, 28%), 1fr));
        gap: var(--ll-space-2);
      }
      .twins {
        grid-template-columns: 1fr 1fr;
        gap: var(--ll-space-4);
      }
      .sign {
        display: grid;
        place-items: center;
        min-height: 92px;
        padding: var(--ll-space-2);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        color: var(--ll-glyph, var(--ll-text));
        background: var(--ll-raised);
        font: 400 2.25rem/1.15 var(--ll-font-ui);
        cursor: pointer;
        touch-action: manipulation;
        animation: deal var(--ll-motion-enter) var(--ll-ease) backwards;
        animation-delay: calc(var(--i, 0) * var(--ll-motion-fast) / 6);
      }
      .sign.long {
        font-size: 1.5rem;
      }
      .twins .sign {
        min-height: min(44vw, 240px);
        font-size: min(22vw, 7rem);
      }
      .twins .sign.long {
        font-size: min(11vw, 3.5rem);
      }
      /* A touch screen keeps the last card touched "hovered": it would stay marked. */
      @media (hover: hover) {
        .sign:hover:enabled {
          border-color: var(--ll-lamp-text);
        }
      }
      .sign:focus-visible {
        outline: 3px solid var(--ll-lamp-text);
        outline-offset: 2px;
      }
      .sign:disabled {
        cursor: default;
      }
      .sign.good {
        border-color: var(--ll-ok);
        animation: taken var(--ll-motion-reward) var(--ll-ease) forwards;
      }
      .twins .sign.good,
      .sign.show {
        border-color: var(--ll-ok);
        animation: glow var(--ll-motion-reward) var(--ll-ease);
      }
      .sign.bad {
        border-color: var(--ll-ko);
        animation: shake calc(var(--ll-motion-reward) * 0.6) ease-in-out;
      }
      .sign.away {
        border-color: var(--ll-ok);
        pointer-events: none;
        position: relative;
        z-index: 3;
        animation: fly var(--ll-motion-flight) linear forwards;
      }
      .score {
        display: inline-block;
        transform-origin: left center;
      }
      .score.bump {
        animation: bump calc(var(--ll-motion-reward) * 0.6) var(--ll-ease);
      }
      .falling {
        display: grid;
        place-items: center;
        min-height: 180px;
        font-size: min(24vw, 6.5rem);
      }
      .falling.long {
        font-size: min(14vw, 4rem);
      }
      .falling.good {
        color: var(--ll-ok);
        animation: taken var(--ll-motion-reward) var(--ll-ease) forwards;
      }
      input.typed {
        text-align: center;
        font-size: var(--ll-text-title);
      }
      .lesson {
        min-height: 3.2em;
        text-align: center;
      }
      .lesson b {
        color: var(--ll-ok);
      }
      .flipped {
        transform: rotate(180deg);
      }
      .duel .sign {
        min-height: 64px;
        font-size: 1.6rem;
      }
      @keyframes deal {
        from {
          opacity: 0;
          transform: translateY(18px) scale(0.9);
        }
      }
      /* A short lift, then a long flight over the other cards, which do not move. It
         only fades near the end: a card that fades at once does not seem to fly. */
      @keyframes fly {
        0% {
          animation-timing-function: ease-out;
        }
        18% {
          transform: translateY(-6px) scale(1.1);
          animation-timing-function: cubic-bezier(0.45, 0.05, 0.55, 0.95);
        }
        70% {
          opacity: 1;
        }
        100% {
          opacity: 0;
          transform: translateY(-260px) scale(0.55) rotate(14deg);
          visibility: hidden;
        }
      }
      @keyframes bump {
        40% {
          color: var(--ll-ok);
          transform: scale(1.5);
        }
      }
      @keyframes taken {
        40% {
          opacity: 1;
          transform: scale(1.12);
        }
        to {
          opacity: 0;
          transform: translateY(-40px) scale(0.6);
        }
      }
    `
];
let q = ts;
R([
  m({ attribute: !1 })
], q.prototype, "hass");
R([
  m({ attribute: !1 })
], q.prototype, "items");
R([
  m({ attribute: !1 })
], q.prototype, "aid");
R([
  m({ attribute: !1 })
], q.prototype, "readings");
R([
  m()
], q.prototype, "game");
R([
  m()
], q.prototype, "pace");
R([
  m({ type: Boolean })
], q.prototype, "child");
R([
  m({ type: Boolean })
], q.prototype, "duel");
R([
  u()
], q.prototype, "score");
R([
  u()
], q.prototype, "lights");
R([
  u()
], q.prototype, "asked");
R([
  u()
], q.prototype, "choices");
R([
  u()
], q.prototype, "taken");
R([
  u()
], q.prototype, "streak");
R([
  u()
], q.prototype, "outcome");
R([
  u()
], q.prototype, "typed");
R([
  u()
], q.prototype, "question");
R([
  u()
], q.prototype, "points");
R([
  Ge("input")
], q.prototype, "field");
R([
  Ge(".clock")
], q.prototype, "clock");
globalThis.customElements !== void 0 && customElements.get("locklearn-game-board") === void 0 && customElements.define("locklearn-game-board", q);
var pc = Object.defineProperty, Fe = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && pc(e, t, a), a;
};
const is = class is extends k {
  constructor() {
    super(...arguments), this.items = [], this.left = [], this.shown = !1, this.step = 0, this.t = (e, t) => ie(N(ce(this.hass), e), t);
  }
  willUpdate(e) {
    e.has("items") && (this.left = dt(this.items), this.shown = !1, this.step += 1);
  }
  answer(e) {
    const [t, ...i] = this.left;
    this.left = e ? i : [...i, t], this.shown = !1, this.step += 1;
  }
  close() {
    this.dispatchEvent(
      new CustomEvent("locklearn-replay-done", { bubbles: !0, composed: !0 })
    );
  }
  render() {
    const e = this.left[0];
    return e === void 0 ? n`<ll-card class="enter" lit>
        <div class="setup">
          ${bt()}
          <h2>${this.t("replay.done")}</h2>
          <div class="actions">
            <ll-button variant="primary" @click=${this.close}>${this.t("replay.back")}</ll-button>
          </div>
        </div>
      </ll-card>` : n`${L(
      this.step,
      n`<ll-card class="enter" lit>
        <div class="setup">
          <p class="muted">${this.t("replay.left", { n: this.left.length })}</p>
          <div class="face" aria-live="polite">
            <strong class=${[...e.sign.text].length > 2 ? "long" : ""}
              >${this.aid.text(e.sign.text, e.sign.language, e.clue.language)}</strong
            >
            ${this.shown ? ct(vt(e.sign, e.clue)) : l}
            <p>
              ${this.shown ? n`<span>${this.aid.text(e.clue.text, e.clue.language, e.sign.language)}</span>` : l}
            </p>
          </div>
          <div class="actions">
            ${this.shown ? n`<ll-button variant="primary" @click=${() => this.answer(!0)}
                    >${this.t("replay.known")}</ll-button
                  >
                  <ll-button @click=${() => this.answer(!1)}>${this.t("replay.again")}</ll-button>` : n`<ll-button variant="primary" @click=${() => this.shown = !0}
                  >${this.t("replay.show")}</ll-button
                >`}
          </div>
        </div>
      </ll-card>`
    )}
    <div class="actions">
      <ll-button variant="quiet" @click=${this.close}>${this.t("play.stop")}</ll-button>
    </div>`;
  }
};
is.styles = [
  se,
  $`
      :host {
        width: 100%;
        max-width: none;
      }
      .face {
        display: grid;
        place-items: center;
        gap: var(--ll-space-3);
        min-height: 220px;
        text-align: center;
      }
      .face strong {
        font: 400 min(24vw, 6rem) / 1.2 var(--ll-font-ui);
      }
      .face .long {
        font-size: min(14vw, 4rem);
      }
      .face p {
        min-height: 2em;
        margin: 0;
        color: var(--ll-ok);
        font-size: var(--ll-text-title);
      }
      .face p span {
        display: inline-block;
        animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
      }
    `
];
let ue = is;
Fe([
  m({ attribute: !1 })
], ue.prototype, "hass");
Fe([
  m({ attribute: !1 })
], ue.prototype, "items");
Fe([
  m({ attribute: !1 })
], ue.prototype, "aid");
Fe([
  m({ attribute: !1 })
], ue.prototype, "readings");
Fe([
  u()
], ue.prototype, "left");
Fe([
  u()
], ue.prototype, "shown");
Fe([
  u()
], ue.prototype, "step");
globalThis.customElements !== void 0 && customElements.get("locklearn-replay-cards") === void 0 && customElements.define("locklearn-replay-cards", ue);
function yr(s) {
  let e = s;
  for (; e !== null; )
    e instanceof Element && e.scrollTop > 0 && (e.scrollTop = 0), e = e instanceof ShadowRoot ? e.host : e instanceof Element && e.assignedSlot !== null ? e.assignedSlot : e.parentNode;
  const t = globalThis.document?.scrollingElement;
  t && (t.scrollTop = 0);
}
var mc = Object.defineProperty, re = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && mc(e, t, a), a;
};
const gc = 5, ss = class ss extends k {
  constructor() {
    super(...arguments), this.trackId = "", this.pace = "timed", this.due = 0, this.busy = !1, this.errorMessage = "", this.reading = new Wi(this, () => ({
      hass: this.hass,
      profileId: this.profile?.profile_id,
      trackId: this.trackId,
      version: Yt(this.profile?.settings)
    })), this.generation = 0, this.announced = !1, this.t = (e, t) => ie(N(this.locale(), e), t);
  }
  willUpdate(e) {
    const t = e.get("profile"), i = e.has("profile") && t?.profile_id !== this.profile?.profile_id;
    i && (this.pace = this.isChild() ? "calm" : "timed");
    const a = this.dashboard?.tracks ?? [];
    if (i || !a.some((r) => r.track_id === this.trackId)) {
      const r = a[0]?.track_id ?? "";
      (i || r !== this.trackId) && this.selectTrack(r);
    }
  }
  updated(e) {
    this.hasUpdated && ["run", "result", "replay"].some((i) => e.has(i)) && yr(this);
    const t = this.replay !== void 0 || this.run !== void 0 && this.result === void 0;
    t !== this.announced && (this.announced = t, this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: t },
        bubbles: !0,
        composed: !0
      })
    ));
  }
  isChild() {
    return this.profile?.preset === "child";
  }
  selectTrack(e) {
    this.trackId = e, this.items = void 0, this.run = void 0, this.result = void 0, this.replay = void 0, this.errorMessage = "", this.load();
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") return;
    const e = ++this.generation;
    try {
      const t = await En(this.hass, this.profile.profile_id, this.trackId);
      e === this.generation && (this.items = sc(t));
    } catch (t) {
      e === this.generation && (this.errorMessage = t instanceof Error ? t.message : String(t));
    }
  }
  itemsFor(e) {
    const t = this.items ?? [];
    return e === "pictures" ? ac(t) : t;
  }
  playable(e) {
    const t = this.itemsFor(e);
    return e === "twins" ? _i(t).length > 0 : vr(t, ra[e]).length === ra[e];
  }
  start(e, t = !1) {
    if (this.result = void 0, this.run = { game: e, duel: t, number: (this.run?.number ?? 0) + 1 }, e === "pictures") for (const { clue: i } of this.itemsFor(e)) Ho(i.text);
  }
  /** A record is a small pleasure of this device: it is not learning data. */
  recordKey(e, t) {
    const i = `locklearn:game-record:${this.profile?.profile_id ?? ""}:${this.trackId}:${e}`;
    return t === "sprint" ? `${i}:time` : i;
  }
  /** The best score, or the best time of a sprint in seconds; 0 without one. */
  best(e, t) {
    try {
      return Number(globalThis.localStorage?.getItem(this.recordKey(e, t)) ?? 0) || 0;
    } catch {
      return 0;
    }
  }
  finish(e) {
    const t = this.run;
    if (t === void 0) return;
    const { score: i, time: a } = e.detail, r = e.detail.missed.map(
      ({ id: g }) => this.items?.find((p) => p.id === g)
    ).filter((g) => g !== void 0), o = t.duel || this.pace === "calm" ? void 0 : this.pace === "sprint" ? a : i, c = this.best(t.game, this.pace), d = o !== void 0 && o > 0 && (c === 0 || (this.pace === "sprint" ? o < c : o > c));
    if (d)
      try {
        globalThis.localStorage?.setItem(this.recordKey(t.game, this.pace), String(o));
      } catch {
      }
    const h = d ? o : c;
    this.result = {
      ...e.detail,
      missed: r,
      record: d,
      best: t.duel || this.pace === "calm" || h === 0 ? void 0 : this.bestText(this.pace, h)
    }, this.countDue(r);
  }
  missedCards(e) {
    return e.flatMap((t) => t.cards).slice(0, 100);
  }
  /** Reviewing early would spoil the schedule: only cards due now are offered. */
  async countDue(e) {
    if (this.due = 0, this.hass === void 0 || this.profile === void 0 || e.length === 0) return;
    const t = this.result;
    try {
      const { available_now: i } = await Re(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz",
        { card_keys: this.missedCards(e) }
      );
      t === this.result && (this.due = i);
    } catch {
    }
  }
  async review(e) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.busy)) {
      this.busy = !0, this.errorMessage = "";
      try {
        const t = await lt(
          this.hass,
          this.profile.profile_id,
          this.trackId,
          void 0,
          "mixed",
          void 0,
          this.missedCards(e)
        );
        this.dispatchEvent(
          new CustomEvent("locklearn-open-session", {
            detail: { session: t },
            bubbles: !0,
            composed: !0
          })
        );
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.busy = !1;
      }
    }
  }
  bestText(e, t) {
    return e === "sprint" ? this.t("play.bestTime", { time: xi(t, this.locale()) }) : this.t("play.best", { n: t });
  }
  locale() {
    return ce(this.hass);
  }
  render() {
    return this.replay !== void 0 ? n`<section class="stack">
        <h1>${this.t("play.missed")}</h1>
        <locklearn-replay-cards
          .hass=${this.hass}
          .items=${this.replay}
          .aid=${this.reading}
          .readings=${this.reading.state}
          @locklearn-replay-done=${() => this.replay = void 0}
        ></locklearn-replay-cards>
      </section>` : this.run === void 0 ? this.renderHub() : this.result !== void 0 ? this.renderResult(this.run, this.result) : n`<section>
      <h1>${this.t(`play.${this.run.game}.name`)}</h1>
      ${L(
      this.run.number,
      n`<locklearn-game-board
          .hass=${this.hass}
          .items=${this.itemsFor(this.run.game)}
          .aid=${this.reading}
          .readings=${this.reading.state}
          .game=${this.run.game}
          .pace=${this.pace}
          .child=${this.isChild()}
          .duel=${this.run.duel}
          @locklearn-game-over=${this.finish}
        ></locklearn-game-board>`
    )}
    </section>`;
  }
  renderHub() {
    const e = this.dashboard?.tracks ?? [], t = this.items === void 0 && this.trackId !== "" && this.errorMessage === "", i = !t && !sa.some((a) => this.playable(a));
    return n`<section class="stack">
      <h1>${this.t("nav.play")}</h1>
      ${e.length < 2 ? l : n`<label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              @change=${(a) => this.selectTrack(a.target.value)}
            >
              ${e.map(
      (a) => n`<option
                  value=${a.track_id}
                  ?selected=${a.track_id === this.trackId}
                >
                  ${Ht(a, this.locale())}
                </option>`
    )}
            </select>
          </label>`}
      ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
      ${t ? n`<p role="status">${this.t("common.loading")}</p>` : i ? n`<ll-card lit>
              <div class="setup">
                <h2>${this.t("play.empty")}</h2>
                <p>${this.t("play.emptyBody")}</p>
                <div class="actions">
                  <ll-button variant="primary" @click=${() => te("learn")}
                    >${this.t("play.learn")}</ll-button
                  >
                </div>
              </div>
            </ll-card>` : Ke({
      name: "pace",
      legend: this.t("play.pace"),
      choices: [
        { value: "timed", label: this.t("play.timed") },
        { value: "sprint", label: this.t("play.sprint") },
        { value: "calm", label: this.t("play.calm") }
      ],
      value: this.pace,
      onChange: (a) => this.pace = a
    })}
      ${t ? l : n`<div class="games">
              ${i ? l : sa.map((a) => this.renderGame(a))}
              ${this.renderCalligraphy()}
            </div>
            <p class="muted">${this.t("play.neverCounts")}</p>`}
    </section>`;
  }
  renderGame(e) {
    const t = ["timed", "sprint"].flatMap((a) => {
      const r = this.best(e, a);
      return r === 0 ? [] : [this.bestText(a, r)];
    }), i = this.playable(e);
    return n`<ll-card>
      <div class="game">
        <div class="setup">
          ${this.renderFace(e)}
          <h2>${this.t(`play.${e}.name`)}</h2>
          <p class="muted">
            ${this.t(i ? `play.${e}.body` : "play.needsMore")}
          </p>
          ${t.length === 0 ? l : n`<p class="muted">${t.join(" · ")}</p>`}
        </div>
        <div class="actions">
          <ll-button
            variant="primary"
            ?disabled=${!i}
            .label=${`${this.t("play.start")} ${this.t(`play.${e}.name`)}`}
            @click=${() => this.start(e)}
            >${this.t("play.start")}</ll-button
          >
          ${e === "karuta" && i ? n`<ll-button @click=${() => this.start(e, !0)}
                >${this.t("play.karuta.duel")}</ll-button
              >` : l}
        </div>
      </div>
    </ll-card>`;
  }
  /** A taste of the game, made of the player's own cards. */
  renderFace(e) {
    const t = this.itemsFor(e), i = e === "twins" ? _i(t)[0] ?? [] : t.slice(0, e === "karuta" ? 3 : 1);
    return n`<div class="face" aria-hidden="true">
      ${i.map((a) => G(a.sign.text, a.sign.language))}
      ${i.length > 0 && e === "typing" ? n`<span>${i[0].clue.text}</span>` : l}
      ${i.length > 0 && e === "pictures" ? n`<span>${Oi(i[0].clue.text)}</span>` : l}
    </div>`;
  }
  renderCalligraphy() {
    return n`<ll-card>
      <div class="game">
        <div class="setup">
          <h2>${this.t("play.calligraphy.name")}</h2>
          <p class="muted">${this.t("play.calligraphy.body")}</p>
        </div>
        <div class="actions">
          <ll-button @click=${() => te("draw")}>${this.t("draw.homeAction")}</ll-button>
        </div>
      </div>
    </ll-card>`;
  }
  renderResult(e, t) {
    const i = t.duel === void 0 || t.duel[0] === t.duel[1] ? 0 : t.duel[0] > t.duel[1] ? 1 : 2, a = t.duel === void 0 && t.missed.length === 0 && t.score >= gc, r = t.record || a || this.pace === "sprint" && t.time !== void 0 || t.duel !== void 0 && i !== 0;
    return n`<section class="stack">
      ${r ? ji() : l}
      <ll-card class="enter" lit>
        <div class="setup">
          ${t.score === 0 ? l : bt()}
          <h2 class="center ${r ? "record" : ""}">
            ${t.duel !== void 0 ? this.t(i === 0 ? "play.draw" : "play.winner", { n: i }) : this.t(t.record ? "play.record" : "play.over")}
          </h2>
          <p class="big">
            ${t.duel !== void 0 ? `${t.duel[0]} – ${t.duel[1]}` : t.time !== void 0 ? xi(t.time, this.locale()) : t.score}
          </p>
          ${t.best === void 0 ? l : n`<p class="muted center">${t.best}</p>`}
          <div class="actions">
            <ll-button variant="primary" @click=${() => this.start(e.game, e.duel)}
              >${this.t("play.again")}</ll-button
            >
            <ll-button @click=${() => this.run = void 0}>${this.t("play.others")}</ll-button>
          </div>
        </div>
      </ll-card>
      ${t.missed.length === 0 ? l : n`<ll-card>
            <div class="setup">
              <h2>${this.t("play.missed")}</h2>
              <ul class="options">
                ${t.missed.slice(0, 8).map(
      (o) => n`<li class="option">
                    <strong
                      >${this.reading.text(o.sign.text, o.sign.language, o.clue.language)}</strong
                    >
                    <span
                      >${this.reading.text(o.clue.text, o.clue.language, o.sign.language)}</span
                    >
                  </li>`
    )}
              </ul>
              <div class="actions">
                <ll-button @click=${() => this.replay = t.missed}
                  >${this.t("play.replay")}</ll-button
                >
                ${this.due === 0 ? l : n`<ll-button
                      ?disabled=${this.busy}
                      @click=${() => {
      this.review(t.missed);
    }}
                      >${this.t("play.review", { n: this.due })}</ll-button
                    >`}
              </div>
              <p class="muted">${this.t(this.due === 0 ? "play.replayHelp" : "play.reviewHelp")}</p>
              ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
            </div>
          </ll-card>`}
    </section>`;
  }
};
ss.styles = [
  se,
  $`
      .games {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
        gap: var(--ll-space-4);
      }
      .game {
        display: grid;
        gap: var(--ll-space-3);
        align-content: space-between;
        height: 100%;
      }
      .face {
        display: flex;
        align-items: center;
        gap: var(--ll-space-3);
        font-size: 2rem;
        line-height: 1.2;
      }
      .face span:nth-child(2) {
        color: var(--ll-lamp-text);
      }
      .big {
        font: 700 3.5rem/1 var(--ll-font-display);
        text-align: center;
      }
      .center {
        text-align: center;
      }
      .record {
        color: var(--ll-lamp-text);
        animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
        animation-delay: calc(var(--ll-motion-reward) * 0.3);
      }
    `
];
let W = ss;
re([
  m({ attribute: !1 })
], W.prototype, "hass");
re([
  m({ attribute: !1 })
], W.prototype, "profile");
re([
  m({ attribute: !1 })
], W.prototype, "dashboard");
re([
  u()
], W.prototype, "trackId");
re([
  u()
], W.prototype, "items");
re([
  u()
], W.prototype, "pace");
re([
  u()
], W.prototype, "run");
re([
  u()
], W.prototype, "result");
re([
  u()
], W.prototype, "replay");
re([
  u()
], W.prototype, "due");
re([
  u()
], W.prototype, "busy");
re([
  u()
], W.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-play-view") === void 0 && customElements.define("locklearn-play-view", W);
const $r = $`
  ${se}

  :host {
    max-width: 960px;
  }
  .grid,
  .target-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
    align-items: start;
    gap: var(--ll-space-4);
  }
  .card {
    box-sizing: border-box;
    min-width: 0;
    padding: var(--ll-space-5);
    border: 1px solid var(--ll-line);
    border-radius: var(--ll-radius-card);
    background: var(--ll-surface);
    overflow-wrap: anywhere;
  }
  .card > * + *,
  .section-body > * + * {
    margin-top: var(--ll-space-3);
  }
  .card > details:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .intro {
    display: grid;
    gap: var(--ll-space-3);
    justify-items: start;
  }
  h2 {
    font-size: var(--ll-text-lead);
  }
  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    align-items: start;
    gap: var(--ll-space-4);
  }
  .form-grid > .hours,
  .form-grid > .actions,
  .form-grid > .scope-state,
  .form-grid > .scope-actions {
    grid-column: 1 / -1;
  }
  form label:not(.check-row) {
    display: grid;
    gap: 6px;
    min-width: 0;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }
  select[multiple] {
    min-height: 96px;
  }
  button {
    min-height: 48px;
    padding: var(--ll-space-2) 20px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-raised);
    font: 700 var(--ll-text-body) / 1.2 var(--ll-font-ui);
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  button.primary {
    border-color: transparent;
    color: var(--ll-on-lamp);
    background: var(--ll-lamp);
  }
  button.danger {
    border-color: var(--ll-ko);
    color: var(--ll-ko);
  }
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .check-row {
    display: flex;
    align-items: center;
    gap: var(--ll-space-3);
    min-height: 48px;
    cursor: pointer;
  }
  .meta {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
    line-height: 1.5;
  }
  .scope-state {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }
  .scope-state.is-error,
  .warning {
    color: var(--ll-ko);
  }
  /* Nothing to save: no button, and no empty line. */
  .scope-actions:not(.is-dirty),
  .scope-state:empty {
    display: none;
  }
  .scope-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ll-space-3);
  }
  .track-form,
  .target-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ll-space-3);
  }
  .target-card {
    padding-top: var(--ll-space-4);
    border-top: 1px solid var(--ll-line);
  }
  .section-body {
    padding: var(--ll-space-2) 0 var(--ll-space-3);
  }
  .warning {
    padding: var(--ll-space-3) var(--ll-space-4);
    border: 1px solid var(--ll-ko);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
    line-height: 1.5;
  }
  .warning dl,
  .warning h3 {
    color: var(--ll-text);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows > li {
    padding-block: var(--ll-space-3);
    line-height: 1.5;
  }
  .rows > li + li {
    border-top: 1px solid var(--ll-line);
  }
  .member {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--ll-space-3);
  }
  a {
    color: var(--ll-lamp-text);
  }
  @media (max-width: 600px) {
    .card {
      padding: var(--ll-space-4);
    }
    .actions button,
    .scope-actions button {
      width: 100%;
    }
    .member {
      grid-template-columns: minmax(0, 1fr);
    }
    .scope-actions.is-dirty {
      position: sticky;
      bottom: var(--ll-bottom-inset, 0px);
      z-index: 10;
      margin-inline: calc(-1 * var(--ll-space-4));
      padding: var(--ll-space-3) var(--ll-space-4);
      border-top: 1px solid var(--ll-line);
      background: var(--ll-surface);
    }
  }
`, ht = [
  "vocabulary",
  "kanji",
  "grammar",
  "expression",
  "sentence",
  "conjugation",
  "culture",
  "custom",
  "notion",
  "exercise"
], fc = ht.slice(0, 5), vc = ["notion", "exercise"], pt = { never: 0, less: 0.5, normal: 1, more: 2 };
function mt(s, e) {
  return Object.keys(s).length === 0 ? pt.normal : Number(s[e] ?? 0);
}
function bc(s) {
  const e = Object.entries(pt).find(([, t]) => t === s);
  return e === void 0 ? null : e[0];
}
function yc(s, e = !1) {
  const t = e ? vc : fc;
  return ht.filter(
    (i) => t.includes(i) || mt(s, i) !== pt.normal
  );
}
function $c(s, e) {
  if (ht.some(
    (i) => e[i] !== void 0 && e[i] !== mt(s, i)
  ))
    return {
      ...s,
      ...Object.fromEntries(ht.map((i) => [i, mt(s, i)])),
      ...e
    };
}
const wr = 1, wc = 3;
function Si(s) {
  return s > wr;
}
function da(s, e) {
  return s === Si(e) ? e : s ? wc : wr;
}
var kc = Object.defineProperty, E = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && kc(e, t, a), a;
};
function Ae(s, e, t) {
  const i = Number.parseInt(String(s ?? ""), 10);
  return Number.isFinite(i) && i >= t ? i : e;
}
function ci(s, e) {
  const t = String(s ?? "").trim();
  if (t === "") return null;
  const i = Number.parseInt(t, 10);
  return Number.isFinite(i) && i >= e ? i : null;
}
function di(s, e, t, i) {
  const a = Number.parseFloat(String(s ?? ""));
  return Number.isFinite(a) && a >= t && a <= i ? a : e;
}
function et(s) {
  if (s instanceof Error && s.message) return s.message;
  if (typeof s == "string") return s;
  if (typeof s == "object" && s !== null) {
    const e = s;
    if (typeof e.message == "string" && e.message) return e.message;
    if (typeof e.code == "string" && e.code) return e.code;
    try {
      return JSON.stringify(e);
    } catch {
      return "Unknown error";
    }
  }
  return String(s);
}
function ua(s) {
  const e = String(s ?? "").trim();
  return e === "" ? {} : { target_language: e };
}
function tt(s, e) {
  if (s === "ja-Latn")
    return e === "fr" ? "Japonais (rōmaji)" : "Japanese (romaji)";
  try {
    const t = s.split("-", 1)[0] ?? s;
    return new Intl.DisplayNames([e], { type: "language" }).of(t) ?? s;
  } catch {
    return s;
  }
}
function ve(s, e) {
  const t = s?.[e];
  return typeof t == "object" && t !== null ? t : {};
}
function _c(s) {
  return s === "owner";
}
function xc(s) {
  return s === "owner" || s === "editor";
}
const as = class as extends k {
  constructor() {
    super(...arguments), this.route = "profiles", this.tracks = [], this.packs = [], this.notificationTargets = [], this.notificationCandidates = [], this.members = [], this.shareTargets = [], this.createTrackPackId = "", this.createTrackSource = "", this.forecasts = {}, this.forecastPlans = {}, this.packDiffTrack = "", this.packDiffTarget = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.dirtyScopes = /* @__PURE__ */ new Set(), this.formResetVersions = {}, this.saveFeedback = {}, this.loadGeneration = 0;
  }
  willUpdate(e) {
    if (!e.has("profile") && !e.has("route")) return;
    const t = e.get("profile"), i = e.has("profile") && t?.profile_id !== this.profile?.profile_id;
    !i && !e.has("route") || (this.notice = "", this.errorMessage = "", this.packDiff = void 0, i && (this.tracks = [], this.notificationTargets = [], this.notificationCandidates = [], this.members = [], this.shareTargets = [], this.forecasts = {}, this.forecastPlans = {}));
  }
  updated(e) {
    (e.has("profile") || e.has("route")) && this.load();
  }
  locale() {
    return ce(this.hass);
  }
  t(e, t = {}) {
    return ie(N(this.locale(), e), t);
  }
  roleName(e) {
    return e === "owner" ? this.t("manage.roleOwner") : this.t(e === "editor" ? "manage.roleEditor" : "manage.roleViewer");
  }
  presetName(e) {
    return e === "child" ? this.t("manage.presetChild") : e === "intensive" ? this.t("manage.presetIntensive") : this.t(e === "custom" ? "manage.presetCustom" : "manage.presetStandard");
  }
  statusName(e) {
    return e === "active" ? this.t("manage.active") : this.t(e === "paused" ? "manage.paused" : "manage.archived");
  }
  isOwner() {
    return _c(this.profile?.role);
  }
  canEditTrack() {
    return xc(this.profile?.role);
  }
  async load() {
    const e = ++this.loadGeneration;
    if (this.hass === void 0 || this.profile === void 0) return;
    const t = this.hass, i = this.profile.profile_id, a = this.isOwner() && this.route === "settings", r = this.isOwner() && this.route === "profiles";
    this.loading = !0, this.errorMessage = "";
    try {
      const [o, c, d, h, g, p] = await Promise.all([
        Pa(t, i),
        In(t),
        this.canEditTrack() ? Di(t, i) : [],
        a ? wn(t, i) : [],
        r ? bn(t, i) : [],
        r ? yn(t, i) : []
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = o, this.packs = c, this.notificationTargets = d, this.notificationCandidates = h, this.members = g, this.shareTargets = p, c.some((f) => f.pack_version_id === this.createTrackPackId) || (this.createTrackPackId = c[0]?.pack_version_id ?? "", this.createTrackSource = "");
    } catch (o) {
      e === this.loadGeneration && (this.errorMessage = et(o));
    } finally {
      e === this.loadGeneration && (this.loading = !1);
    }
  }
  scopeKey(e, t) {
    return `${e}:${t}`;
  }
  profileSettingsScope() {
    return `settings:${this.profile?.profile_id ?? "none"}`;
  }
  targetScope(e) {
    return `target:${e}`;
  }
  isScopeDirty(e) {
    return this.dirtyScopes.has(e);
  }
  clearSaveFeedback(e) {
    if (this.saveFeedback[e] === void 0) return;
    const t = { ...this.saveFeedback };
    delete t[e], this.saveFeedback = t;
  }
  markScopeDirty(e) {
    if (this.clearSaveFeedback(e), this.dirtyScopes.has(e)) return;
    const t = new Set(this.dirtyScopes);
    t.add(e), this.dirtyScopes = t, this.emitDirtyState();
  }
  clearScopeDirty(e) {
    if (!this.dirtyScopes.has(e)) return;
    const t = new Set(this.dirtyScopes);
    t.delete(e), this.dirtyScopes = t, this.emitDirtyState();
  }
  scopeFeedbackText(e) {
    return this.submittingScope === e ? this.t("form.saving") : this.saveFeedback[e] === "error" ? this.t("form.failed") : this.isScopeDirty(e) ? this.t("form.dirty") : this.saveFeedback[e] === "saved" ? this.t("form.saved") : "";
  }
  emitDirtyState() {
    this.dispatchEvent(
      new CustomEvent("locklearn-dirty-state-changed", {
        detail: { dirty: this.dirtyScopes.size > 0 },
        bubbles: !0,
        composed: !0
      })
    );
  }
  resetScope(e) {
    this.formResetVersions = {
      ...this.formResetVersions,
      [e]: (this.formResetVersions[e] ?? 0) + 1
    };
  }
  cancelScope(e) {
    this.resetScope(e), this.clearScopeDirty(e), this.clearSaveFeedback(e), this.requestUpdate();
  }
  validateScope(e) {
    if (e.checkValidity()) return !0;
    const t = e.querySelector(":invalid"), i = t?.closest("details");
    return i instanceof HTMLDetailsElement && (i.open = !0), t?.focus(), e.reportValidity(), !1;
  }
  async mutateScope(e, t, i) {
    this.clearSaveFeedback(e), this.submittingScope = e, this.loading = !0, this.errorMessage = "";
    try {
      await t(), this.clearScopeDirty(e), this.saveFeedback = { ...this.saveFeedback, [e]: "saved" }, await this.load(), this.notice = i, this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 }));
    } catch (a) {
      this.saveFeedback = { ...this.saveFeedback, [e]: "error" }, this.errorMessage = et(a);
    } finally {
      this.loading = !1, this.submittingScope = void 0;
    }
  }
  async saveTrackDetails(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const i = new FormData(t), a = ve(e.settings, "scheduler"), r = e.content_weights ?? {}, o = i.getAll("notificationTarget").map(String), c = this.defaultReminderCounts(), d = (f, v) => {
      const _ = Ae(i.get(v), Number(a[f] ?? c[f]), 0);
      return a[f] === void 0 && _ === c[f] ? {} : { [f]: _ };
    }, h = {};
    for (const f of ht) {
      const v = i.get(`weight-${f}`);
      v !== null && (h[f] = di(v, mt(r, f), 0, 100));
    }
    const g = $c(r, h), p = this.scopeKey(e.track_id, "details");
    return await this.mutateScope(
      p,
      () => Cn(this.hass, e.track_id, {
        name: String(i.get("name") ?? e.name),
        source_language: String(i.get("source") ?? e.source_language ?? "").trim(),
        ...ua(i.get("target") ?? e.target_language),
        status: String(i.get("status") ?? e.status),
        priority: da(i.get("main") === "on", e.priority),
        ...g === void 0 ? {} : { content_weights: g },
        scheduler_settings: {
          ...d("learning_count", "learningCount"),
          ...d("quiz_count", "quizCount"),
          ...o.length === 0 ? {} : { target_ids: o }
        }
      }),
      this.t("manage.saved")
    ), !this.isScopeDirty(p);
  }
  async savePlanScope(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const i = this.scopeKey(e.track_id, "plan"), a = this.planFrom(t);
    return await this.mutateScope(
      i,
      () => Es(this.hass, e.track_id, a),
      this.t("manage.saved")
    ), !this.isScopeDirty(i);
  }
  async saveProfileSettings(e) {
    if (this.hass === void 0 || this.profile === void 0 || !this.validateScope(e)) return !1;
    const t = this.profileSettingsScope(), i = new FormData(e), a = this.profile.settings ?? {}, r = ve(a, "scheduler");
    return await this.mutateScope(
      t,
      () => Ts(this.hass, this.profile.profile_id, {
        settings_patch: {
          session_length_cards: Ae(i.get("session"), 20, 1),
          max_new_per_day_cards: Ae(i.get("new"), 8, 0),
          daily_push_budget: Ae(i.get("push"), 6, 0),
          quiet_hours: {
            start: String(i.get("quietStart") ?? "22:00"),
            end: String(i.get("quietEnd") ?? "08:00")
          },
          learning_preferences: {
            ...ve(a, "learning_preferences"),
            reading_aid: String(i.get("readingAid") ?? "auto")
          },
          scheduler: {
            ...r,
            active_windows: [{
              start: String(i.get("activeStart") ?? "08:00"),
              end: String(i.get("activeEnd") ?? "20:00")
            }]
          }
        }
      }),
      this.t("manage.saved")
    ), !this.isScopeDirty(t);
  }
  async saveNotificationTarget(e, t) {
    if (this.hass === void 0 || this.profile === void 0 || !this.validateScope(t)) return !1;
    const i = this.targetScope(e.target_id), a = new FormData(t);
    return await this.mutateScope(
      i,
      () => _n(
        this.hass,
        this.profile.profile_id,
        e.target_id,
        {
          friendly_name: String(a.get("friendlyName") ?? "").trim(),
          shared_device: a.get("sharedDevice") === "on",
          lockscreen_visibility: String(
            a.get("lockscreenVisibility") ?? "private"
          ),
          enabled: a.get("enabled") === "on",
          minimum_gap_seconds: ci(a.get("minimumGap"), 0),
          maximum_notifications_per_hour: ci(a.get("maxPerHour"), 1),
          daily_push_budget: ci(a.get("targetBudget"), 0)
        }
      ),
      this.t("manage.notificationTargetUpdated")
    ), !this.isScopeDirty(i);
  }
  async saveDirtyScopes() {
    const e = [...this.dirtyScopes];
    for (const t of e) {
      const i = this.renderRoot.querySelector(
        `form[data-save-scope="${t}"]`
      );
      if (i === null) return !1;
      if (t.startsWith("settings:")) {
        if (!await this.saveProfileSettings(i)) return !1;
        continue;
      }
      if (t.startsWith("target:")) {
        const h = t.slice(7), g = this.notificationTargets.find((p) => p.target_id === h);
        if (g === void 0 || !await this.saveNotificationTarget(g, i)) return !1;
        continue;
      }
      const a = t.lastIndexOf(":");
      if (a < 1) continue;
      const r = t.slice(0, a), o = t.slice(a + 1), c = this.tracks.find((h) => h.track_id === r);
      if (c === void 0 || !(o === "details" ? await this.saveTrackDetails(c, i) : o === "plan" ? await this.savePlanScope(c, i) : !1)) return !1;
    }
    return this.dirtyScopes.size === 0;
  }
  discardDirtyScopes() {
    for (const e of [...this.dirtyScopes])
      this.resetScope(e);
    this.dirtyScopes = /* @__PURE__ */ new Set(), this.forecasts = {}, this.forecastPlans = {}, this.saveFeedback = {}, this.emitDirtyState(), this.requestUpdate();
  }
  async mutate(e, t) {
    this.loading = !0, this.errorMessage = "";
    try {
      await e(), await this.load(), this.notice = t, this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 }));
    } catch (i) {
      this.errorMessage = et(i);
    } finally {
      this.loading = !1;
    }
  }
  render() {
    return this.profile === void 0 ? n`<section class="stack">
        <h1>${this.t("manage.profiles")}</h1>
        ${this.errorMessage ? n`<div class="error" role="alert">${this.errorMessage}</div>` : l}
        ${this.notice ? n`<div class="notice" role="status">${this.notice}</div>` : l}
        ${this.renderCreateProfile()}
      </section>` : n`
      <section class="stack">
        <h1>${this.routeTitle()}</h1>
        ${this.errorMessage ? n`<div class="error" role="alert">${this.errorMessage}</div>` : l}
        ${this.notice ? n`<div class="notice" role="status">${this.notice}</div>` : l}
        ${this.route === "profiles" ? this.renderProfiles() : this.route === "tracks" ? this.renderTracks() : this.route === "packs" ? this.renderPacks() : this.renderSettings()}
      </section>
    `;
  }
  routeTitle() {
    return this.route === "profiles" ? this.t("manage.profiles") : this.route === "tracks" ? this.t("manage.tracks") : this.route === "packs" ? this.t("manage.packs") : this.t("manage.settings");
  }
  renderProfiles() {
    return n`
      <div class="grid">
        <article class="card">
          <h2>${this.profile?.name}</h2>
          <p class="muted">
            ${this.roleName(this.profile?.role)} · ${this.presetName(this.profile?.preset)} ·
            ${this.statusName(this.profile?.status)}
          </p>
          ${this.isOwner() ? this.renderProfileForm() : n`<p class="muted">${this.t("manage.readOnly")}</p>`}
        </article>
        ${this.isOwner() ? this.renderSharing() : l}
      </div>
      ${this.renderCreateProfile()} ${this.renderImportProfile()}
    `;
  }
  renderProfileForm() {
    return n`
      <form class="form-grid" @submit=${(e) => {
      e.preventDefault();
      const t = new FormData(e.currentTarget);
      this.hass === void 0 || this.profile === void 0 || this.mutate(
        () => Ts(this.hass, this.profile.profile_id, {
          name: String(t.get("name") ?? "").trim(),
          timezone: String(t.get("timezone") ?? "").trim(),
          status: String(t.get("status") ?? "active")
        }),
        this.t("manage.saved")
      );
    }}>
        <label>${this.t("manage.name")}<input name="name" .value=${this.profile?.name ?? ""} required /></label>
        <label>${this.t("manage.timezone")}<input name="timezone" .value=${this.profile?.timezone ?? "UTC"} required /></label>
        <label>${this.t("manage.status")}
          <select name="status">
            <option value="active" ?selected=${this.profile?.status !== "archived"}>${this.t("manage.active")}</option>
            <option value="archived" ?selected=${this.profile?.status === "archived"}>${this.t("manage.archived")}</option>
          </select>
        </label>
        <div class="actions">
          <button class="primary" type="submit">${this.t("manage.save")}</button>
        </div>
      </form>
      <details>
        <summary>${this.t("manage.dangerZone")}</summary>
        <div class="section-body">
          <p class="muted">${this.t("manage.deleteProfileHelp")}</p>
          <div class="actions">
            <button type="button" @click=${() => this.archiveProfile()}>${this.t("manage.archiveProfile")}</button>
            <button class="danger" type="button" @click=${() => this.deleteProfilePermanently()}>${this.t("manage.deletePermanently")}</button>
          </div>
        </div>
      </details>
    `;
  }
  renderSharing() {
    const e = new Set(this.members.map((a) => a.ha_user_id)), t = this.shareTargets.filter((a) => !e.has(a.ha_user_id)), i = this.members.filter((a) => a.role === "owner").length;
    return n`
      <article class="card">
        <h2>${this.t("manage.sharing")}</h2>
        <p class="muted">${this.t("manage.sharingHelp")}</p>
        ${this.members.length === 0 ? n`<p>${this.t("manage.none")}</p>` : n`
          <ul class="rows">${this.members.map((a) => n`<li class="member">
            <span>${a.name}</span>
            <select
              aria-label=${`${this.t("manage.role")} · ${a.name}`}
              ?disabled=${a.role === "owner" && i === 1}
              @change=${(r) => {
      const o = r.currentTarget;
      o instanceof HTMLSelectElement && this.changeMemberRole(a.ha_user_id, o.value);
    }}
            >
              ${this.roleOptions(a.role)}
            </select>
            ${a.role === "owner" && i === 1 ? l : n`
              <button @click=${() => this.removeMember(a.ha_user_id)}>${this.t("manage.remove")}</button>`}
          </li>`)}</ul>`}
        ${t.length === 0 ? l : n`
          <form class="form-grid" @submit=${(a) => {
      a.preventDefault();
      const r = new FormData(a.currentTarget);
      this.addMember(
        String(r.get("user") ?? ""),
        String(r.get("role") ?? "viewer")
      );
    }}>
            <label>${this.t("manage.user")}<select name="user">
              ${t.map((a) => n`<option value=${a.ha_user_id}>${a.name}</option>`)}
            </select></label>
            <label>${this.t("manage.role")}<select name="role">
              ${this.roleOptions("viewer")}
            </select></label>
            <div class="actions"><button type="submit">${this.t("manage.share")}</button></div>
          </form>`}
      </article>
    `;
  }
  roleOptions(e) {
    return ["viewer", "editor", "owner"].map(
      (t) => n`<option value=${t} ?selected=${t === e}>${this.roleName(t)}</option>`
    );
  }
  async addMember(e, t) {
    !e || this.hass === void 0 || this.profile === void 0 || await this.mutate(() => Cs(this.hass, this.profile.profile_id, e, t), this.t("manage.saved"));
  }
  async removeMember(e) {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmRemoveMember")) && await this.mutate(() => $n(this.hass, this.profile.profile_id, e), this.t("manage.saved"));
  }
  async changeMemberRole(e, t) {
    this.hass === void 0 || this.profile === void 0 || await this.mutate(
      () => Cs(this.hass, this.profile.profile_id, e, t),
      this.t("manage.saved")
    );
  }
  async archiveProfile() {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmArchiveProfile")) && await this.mutate(
      () => qs(this.hass, this.profile.profile_id, "archive"),
      this.t("manage.archivedNotice")
    );
  }
  async deleteProfilePermanently() {
    if (this.hass === void 0 || this.profile === void 0) return;
    const e = `DELETE ${this.profile.profile_id}`, t = globalThis.prompt?.(
      `${this.t("manage.confirmDeletePermanently")} ${e}`
    );
    t === e && await this.mutate(
      () => qs(
        this.hass,
        this.profile.profile_id,
        "delete_permanently",
        t
      ),
      this.t("manage.deleted")
    );
  }
  /** Several files at once: each one becomes a new Profile. */
  renderImportProfile() {
    return this.hass?.fetchWithAuth === void 0 ? l : n`<article class="card">
      <details>
        <summary>${this.t("manage.importProfile")}</summary>
        <form class="section-body form-grid" @submit=${(e) => {
      e.preventDefault();
      const t = e.currentTarget, i = new FormData(t).getAll("archive").filter((a) => a instanceof File);
      this.mutate(async () => {
        for (const a of i) await qn(this.hass, a);
        t.reset();
      }, this.t("manage.imported"));
    }}>
          <p class="muted">${this.t("manage.importHelp")}</p>
          <label>${this.t("manage.importFiles")}
            <input name="archive" type="file" accept=".zip,application/zip" multiple required />
          </label>
          <div class="actions">
            <button class="primary" type="submit" ?disabled=${this.loading}>
              ${this.t("manage.importAction")}
            </button>
          </div>
        </form>
      </details>
    </article>`;
  }
  renderCreateProfile() {
    const e = n`<form class="form-grid" @submit=${(t) => {
      t.preventDefault();
      const i = new FormData(t.currentTarget);
      this.hass !== void 0 && this.mutate(
        () => mn(
          this.hass,
          String(i.get("name") ?? "").trim(),
          String(i.get("preset") ?? "standard"),
          String(i.get("timezone") ?? "UTC").trim()
        ),
        this.t("manage.created")
      );
    }}>
          <label>${this.t("manage.name")}<input name="name" required /></label>
          <label>${this.t("manage.preset")}<select name="preset">
            ${["standard", "child", "intensive", "custom"].map(
      (t) => n`<option value=${t}>${this.presetName(t)}</option>`
    )}
          </select></label>
          <label>${this.t("manage.timezone")}<input name="timezone" .value=${this.profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"} required /></label>
          <div class="actions"><button class="primary" type="submit">${this.t("manage.create")}</button></div>
        </form>`;
    return n`<article class="card">
      ${this.profile === void 0 ? n`<h2>${this.t("manage.createProfile")}</h2>${e}` : n`<details>
            <summary>${this.t("manage.createProfile")}</summary>
            <div class="section-body">${e}</div>
          </details>`}
    </article>`;
  }
  renderTracks() {
    return n`
      ${this.tracks.length === 0 ? n`<div class="card"><p>${this.t("manage.noTracks")}</p></div>` : n`
        <div class="grid">${this.tracks.map((e) => this.renderTrack(e))}</div>`}
      ${this.canEditTrack() ? this.renderCreateTrack() : n`<p class="notice">${this.t("manage.readOnly")}</p>`}
    `;
  }
  packDirections(e) {
    return this.packs.find((t) => t.pack_version_id === e)?.directions ?? [];
  }
  /** A Pack without direction is studied in one of its languages. */
  studyLanguages(e) {
    return this.packs.find((t) => t.pack_version_id === e)?.languages ?? [];
  }
  sourceLanguages(e) {
    const t = this.studyLanguages(e);
    return t.length > 0 ? t : [...new Set(
      this.packDirections(e).map((i) => i.source_language)
    )].sort((i, a) => i.localeCompare(a));
  }
  targetLanguages(e, t) {
    return [...new Set(
      this.packDirections(e).filter((i) => i.source_language === t).map((i) => i.target_language)
    )].sort((i, a) => i.localeCompare(a));
  }
  renderTrack(e) {
    const t = ve(e.settings, "scheduler"), i = Array.isArray(t.target_ids) ? t.target_ids.map(String) : [], a = e.content_weights ?? {}, r = this.scopeKey(e.track_id, "details"), o = e.target_language === null, c = [e.source_language, e.target_language].filter((h) => h !== null).map((h) => tt(h, this.locale())).join(" → "), d = this.packs.find((h) => h.pack_version_id === e.pack_version_id);
    return n`
      <article class="card">
        <div class="track-summary">
          <h2>${e.name}</h2>
          <p class="muted">
            ${c} · ${this.statusName(e.status)}
            ${Si(e.priority) ? n` · ${this.t("manage.mainTrack")}` : l}
          </p>
          ${d?.private ? this.renderPrivate() : l}
        </div>
        ${this.canEditTrack() ? n`
          ${L(`${r}:${this.formResetVersions[r] ?? 0}`, n`<form
            class="track-form"
            data-save-scope=${r}
            @input=${() => this.markScopeDirty(r)}
            @change=${() => this.markScopeDirty(r)}
            @submit=${(h) => {
      h.preventDefault(), this.saveTrackDetails(e, h.currentTarget);
    }}>
            <div class="form-grid">
              <label>${this.t("manage.name")}<input name="name" .value=${e.name} /></label>
              <label>${this.t("manage.status")}
                <select name="status">
                  ${["active", "paused", "archived"].map(
      (h) => n`<option value=${h} ?selected=${h === e.status}>${this.statusName(h)}</option>`
    )}
                </select>
              </label>
              <label>${this.t(o ? "manage.studyLanguage" : "manage.sourceLanguage")}
                <select name="source" .value=${e.source_language ?? ""} required>
                  ${this.sourceLanguages(e.pack_version_id ?? "").map((h) => n`
                    <option value=${h} ?selected=${h === e.source_language}>${tt(h, this.locale())}</option>
                  `)}
                </select>
              </label>
              ${o ? l : n`<label>${this.t("manage.targetLanguage")}
                <select name="target" .value=${e.target_language ?? ""} required>
                  ${this.targetLanguages(
      e.pack_version_id ?? "",
      e.source_language ?? ""
    ).map((h) => n`
                    <option value=${h} ?selected=${h === e.target_language}>${tt(h, this.locale())}</option>
                  `)}
                </select>
              </label>`}
            </div>

            <details class="section-panel">
              <summary>${this.t("manage.advancedTrackSettings")}</summary>
              <div class="section-body">
                <label class="check-row">
                  <input name="main" type="checkbox" .checked=${Si(e.priority)} />
                  <span>${this.t("manage.mainTrack")}</span>
                </label>
                <p class="muted">${this.t("manage.mainTrackHelp")}</p>
                <h3>${this.t("manage.contentAmount")}</h3>
                <div class="form-grid">
                  ${yc(a, o).map((h) => this.renderWeight(a, h))}
                </div>
                <h3>${this.t("manage.reminders")}</h3>
                <p class="muted">${this.t("manage.remindersHelp")}</p>
                <div class="form-grid">
                  <label>${this.t("manage.learningNotifications")}<input name="learningCount" type="number" min="0" .value=${String(t.learning_count ?? this.defaultReminderCounts().learning_count)} /></label>
                  <label>${this.t("manage.quizNotifications")}<input name="quizCount" type="number" min="0" .value=${String(t.quiz_count ?? this.defaultReminderCounts().quiz_count)} /></label>
                  <label>${this.t("manage.notificationTargets")}
                    <select name="notificationTarget" multiple size=${Math.min(4, Math.max(2, this.notificationTargets.length))}>
                      ${this.notificationTargets.map((h) => n`
                        <option value=${h.target_id} ?selected=${i.includes(h.target_id)}>
                          ${h.friendly_name} · ${h.platform}
                        </option>`)}
                    </select>
                    <span class="meta">${this.notificationTargets.length === 0 ? this.t("manage.noNotificationTargets") : this.t("manage.notificationTargetsHelp")}</span>
                  </label>
                </div>
              </div>
            </details>

            <p class="scope-state ${this.saveFeedback[r] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(r)}</p>
            <div class="scope-actions ${this.isScopeDirty(r) ? "is-dirty" : ""}">
              <button
                class="primary"
                type="submit"
                ?disabled=${!this.isScopeDirty(r) || this.submittingScope === r}
              >
                ${this.submittingScope === r ? this.t("form.saving") : this.t("form.save")}
              </button>
              <button
                type="button"
                ?disabled=${!this.isScopeDirty(r) || this.submittingScope === r}
                @click=${() => this.cancelScope(r)}
              >
                ${this.t("form.cancel")}
              </button>
            </div>
          </form>`)}

          <details class="section-panel">
            <summary>${this.t("manage.plan")}</summary>
            <div class="section-body">${this.renderPlan(e)}</div>
          </details>

          <details class="section-panel">
            <summary>${this.t("manage.deleteSection")}</summary>
            <div class="section-body">
              <p class="muted">${this.t("manage.deleteTrackHelp")}</p>
              <button class="danger" type="button" @click=${() => this.removeTrack(e.track_id, e.name)}>
                ${this.t("manage.deleteTrack")}
              </button>
              <p class="meta">${j(this.t("manage.packVersion"), this.locale())} ${e.pack_version_id ?? "—"}</p>
            </div>
          </details>
        ` : l}
      </article>
    `;
  }
  renderWeight(e, t) {
    const i = mt(e, t), a = bc(i), r = {
      never: "manage.weightNever",
      less: "manage.weightLess",
      normal: "manage.weightNormal",
      more: "manage.weightMore"
    };
    return n`<label
      >${this.t(`manage.type.${t}`)}
      <select name=${`weight-${t}`}>
        ${Object.keys(pt).map(
      (o) => n`<option value=${pt[o]} ?selected=${o === a}>
            ${this.t(r[o])}
          </option>`
    )}
        ${a === null ? n`<option value=${i} selected>
              ${this.t("manage.weightCustom", {
      n: new Intl.NumberFormat(this.locale()).format(i)
    })}
            </option>` : l}
      </select>
    </label>`;
  }
  renderCreateTrack() {
    const e = this.createTrackPackId || this.packs[0]?.pack_version_id || "", t = this.sourceLanguages(e), i = t.includes(this.createTrackSource) ? this.createTrackSource : t[0] ?? "", a = this.studyLanguages(e).length > 0, r = this.targetLanguages(e, i);
    return n`
      <article class="card">
        <h2>${this.t("manage.createTrack")}</h2>
        ${this.packs.length === 0 ? n`<p>${this.t("manage.noPacks")}</p>` : n`
          <form class="form-grid" @submit=${(o) => {
      o.preventDefault();
      const c = new FormData(o.currentTarget);
      this.hass === void 0 || this.profile === void 0 || this.mutate(() => Tn(this.hass, {
        profile_id: this.profile.profile_id,
        name: String(c.get("name") ?? "").trim(),
        pack_version_id: String(c.get("pack") ?? ""),
        source_language: String(c.get("source") ?? "").trim(),
        ...ua(c.get("target")),
        priority: da(!1, 1)
      }), this.t("manage.created"));
    }}>
            <label>${this.t("manage.name")}<input name="name" required /></label>
            <label>${this.t("manage.pack")}
              <select
                name="pack"
                .value=${e}
                @change=${(o) => {
      const c = o.currentTarget;
      c instanceof HTMLSelectElement && (this.createTrackPackId = c.value, this.createTrackSource = "");
    }}
              >
                ${this.packs.map((o) => n`
                  <option value=${o.pack_version_id} ?selected=${o.pack_version_id === e}>${o.name} · ${o.version}</option>
                `)}
              </select>
            </label>
            ${t.length === 0 ? n`
              <p class="warning">${this.t("manage.noPackDirections")}</p>
            ` : n`
              <label>${this.t(a ? "manage.studyLanguage" : "manage.sourceLanguage")}
                <select
                  name="source"
                  .value=${i}
                  required
                  @change=${(o) => {
      const c = o.currentTarget;
      c instanceof HTMLSelectElement && (this.createTrackSource = c.value);
    }}
                >
                  ${t.map((o) => n`
                    <option value=${o} ?selected=${o === i}>${tt(o, this.locale())}</option>
                  `)}
                </select>
              </label>
              ${a ? l : n`<label>${this.t("manage.targetLanguage")}
                <select name="target" required>
                  ${r.map((o) => n`
                    <option value=${o}>${tt(o, this.locale())}</option>
                  `)}
                </select>
              </label>`}
            `}
            <div class="actions">
              <button class="primary" type="submit" ?disabled=${t.length === 0 || !a && r.length === 0}>
                ${this.t("manage.create")}
              </button>
            </div>
          </form>`}
      </article>
    `;
  }
  async removeTrack(e, t) {
    this.hass !== void 0 && globalThis.confirm?.(`${this.t("manage.confirmDeleteTrack")} "${t}"?`) && await this.mutate(() => Un(this.hass, e), this.t("manage.trackDeleted"));
  }
  /** Reminder counts of a Track that has none of its own (ADR-0062). */
  defaultReminderCounts() {
    const e = ve(this.profile?.settings, "scheduler");
    return {
      learning_count: Number(e.default_learning_count ?? 0),
      quiz_count: Number(e.default_quiz_count ?? 0)
    };
  }
  planFrom(e) {
    const t = new FormData(e);
    return {
      max_new_per_day_cards: Ae(t.get("new"), 0, 0),
      max_reviews_per_day_cards: Ae(t.get("reviews"), 50, 1),
      max_notification_new_teasers: Ae(t.get("teasers"), 2, 0),
      target_date: String(t.get("date") ?? "").trim() || null,
      target_coverage: di(t.get("coverage"), 1, 0.01, 1),
      target_retention: di(t.get("retention"), 0.9, 0.01, 1)
    };
  }
  renderPlan(e) {
    const t = ve(e.settings, "learning_plan"), i = this.scopeKey(e.track_id, "plan"), a = Number(this.profile?.settings?.max_new_per_day_cards ?? 8), r = this.forecasts[e.track_id];
    return n`
      <div class="stack">
        <p class="muted">${this.t("manage.planHelp")}</p>
        ${L(`${i}:${this.formResetVersions[i] ?? 0}`, n`<form
          class="stack"
          data-save-scope=${i}
          @input=${() => this.markScopeDirty(i)}
          @change=${() => this.markScopeDirty(i)}
          @submit=${(o) => {
      if (o.preventDefault(), this.hass === void 0) return;
      const c = o.currentTarget;
      if (!this.validateScope(c)) return;
      const d = this.planFrom(c);
      this.loading = !0, this.errorMessage = "", Hn(this.hass, e.track_id, d).then((h) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: h }, this.forecastPlans = { ...this.forecastPlans, [e.track_id]: d };
      }).catch((h) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: void 0 }, this.errorMessage = `${this.t("manage.previewFailed")} ${et(h)}`;
      }).finally(() => {
        this.loading = !1;
      });
    }}>
          <strong>${this.t("manage.basicPlan")}</strong>
          <div class="form-grid">
            <label>
              ${this.t("manage.newPerDay")}
              <input name="new" type="number" min="0" .value=${String(t.max_new_per_day_cards ?? a)} />
              <span class="meta">${this.t("manage.newPerDayHelp")}</span>
            </label>
            <label>
              ${this.t("manage.reviewsPerDay")}
              <input name="reviews" type="number" min="1" .value=${String(t.max_reviews_per_day_cards ?? 50)} />
              <span class="meta">${this.t("manage.reviewsPerDayHelp")}</span>
            </label>
            <label>
              ${this.t("manage.targetDate")}
              <input name="date" type="date" .value=${String(t.target_date ?? "")} />
              <span class="meta">${this.t("manage.targetDateHelp")}</span>
            </label>
          </div>
          <details class="section-panel">
            <summary>${this.t("manage.advancedPlan")}</summary>
            <div class="section-body form-grid">
              <label>
                ${this.t("manage.notificationTeasers")}
                <input name="teasers" type="number" min="0" .value=${String(t.max_notification_new_teasers ?? Math.min(2, a))} />
                <span class="meta">${this.t("manage.notificationTeasersHelp")}</span>
              </label>
              <label>
                ${this.t("manage.coverage")}
                <input name="coverage" type="number" min=".01" max="1" step=".01" .value=${String(t.target_coverage ?? 1)} />
                <span class="meta">${this.t("manage.coverageHelp")}</span>
              </label>
            </div>
            <!-- Kept as stored, not shown: nothing uses it yet (ADR-0062). -->
            <input name="retention" type="hidden" .value=${String(t.target_retention ?? 0.9)} />
          </details>
          <p class="muted">${this.t("manage.planPreviewHelp")}</p>
          <div class="actions"><button type="submit">${this.t("manage.preview")}</button></div>
          <p class="scope-state ${this.saveFeedback[i] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(i)}</p>
          <div class="scope-actions ${this.isScopeDirty(i) ? "is-dirty" : ""}">
            <button
              class="primary"
              type="button"
              @click=${(o) => {
      const c = o.currentTarget.closest("form");
      c instanceof HTMLFormElement && this.savePlanScope(e, c);
    }}
              ?disabled=${!this.isScopeDirty(i) || this.submittingScope === i}
            >
              ${this.submittingScope === i ? this.t("form.saving") : this.t("form.save")}
            </button>
            <button
              type="button"
              ?disabled=${!this.isScopeDirty(i) || this.submittingScope === i}
              @click=${() => {
      this.forecasts = { ...this.forecasts, [e.track_id]: void 0 }, this.forecastPlans = { ...this.forecastPlans, [e.track_id]: void 0 }, this.cancelScope(i);
    }}
            >
              ${this.t("form.cancel")}
            </button>
          </div>
        </form>`)}
        ${r === void 0 ? l : this.renderForecast(e, r)}
      </div>
    `;
  }
  forecastWarning(e) {
    return e === "target_date_requires_more_new_cards_than_daily_quota" ? this.t("manage.warningTargetDate") : e === "review_load_exceeds_quota_in_3_weeks" ? this.t("manage.warningReviews3Weeks") : e === "review_load_exceeds_quota_in_3_months" ? this.t("manage.warningReviews3Months") : e === "current_due_backlog_exceeds_review_quota" ? this.t("manage.warningDueBacklog") : e;
  }
  renderForecast(e, t) {
    const i = t.selected_cards === 0;
    return n`
      <div class=${t.warnings.length > 0 || i ? "warning" : "notice"}>
        <strong>${this.t("manage.forecast")}</strong>
        ${i ? n`<p>${this.t("manage.forecastZeroWarning")}</p>` : l}
        <h3>${this.t("manage.forecastCurrent")}</h3>
        <dl>
          <dt>${this.t("manage.selectedCards")}</dt><dd>${t.selected_cards}</dd>
          <dt>${this.t("manage.introducedCards")}</dt><dd>${t.introduced_cards}</dd>
          <dt>${this.t("manage.targetCards")}</dt><dd>${t.target_cards}</dd>
          <dt>${this.t("manage.cardsRemaining")}</dt><dd>${t.remaining_target_cards}</dd>
          <dt>${this.t("manage.dueNow")}</dt><dd>${t.due_now}</dd>
          <dt>${this.t("manage.requiredNew")}</dt><dd>${t.required_new_per_day}</dd>
          <dt>${this.t("manage.plannedNew")}</dt><dd>${t.planned_new_per_day}</dd>
        </dl>
        <h3>${this.t("manage.forecast")}</h3>
        <dl>
          <dt>${this.t("manage.reviews3Weeks")}</dt><dd>${t.reviews_per_day_in_3_weeks}</dd>
          <dt>${this.t("manage.reviews3Months")}</dt><dd>${t.reviews_per_day_in_3_months}</dd>
          <dt>${this.t("manage.notifications3Weeks")}</dt><dd>${t.notification_deliverable_in_3_weeks}</dd>
          <dt>${this.t("manage.notifications3Months")}</dt><dd>${t.notification_deliverable_in_3_months}</dd>
          <dt>${this.t("manage.sessionLoad3Weeks")}</dt><dd>${t.active_session_cards_in_3_weeks}</dd>
          <dt>${this.t("manage.sessionLoad3Months")}</dt><dd>${t.active_session_cards_in_3_months}</dd>
        </dl>
        <details class="section-panel">
          <summary>${this.t("manage.forecastMethod")}</summary>
          <div class="section-body"><p class="muted">${this.t("manage.forecastMethodHelp")}</p></div>
        </details>
        ${t.warnings.length === 0 ? l : n`<ul>${t.warnings.map((a) => n`<li>${this.forecastWarning(a)}</li>`)}</ul>`}
        <div class="actions">
          <button class="primary" @click=${() => this.applyPlan(e)} ?disabled=${i}>
            ${this.t("manage.applyPlan")}
          </button>
        </div>
      </div>
    `;
  }
  async applyPlan(e) {
    const t = this.forecastPlans[e.track_id];
    if (this.hass === void 0 || t === void 0) return;
    const i = this.scopeKey(e.track_id, "plan");
    await this.mutateScope(
      i,
      () => Es(this.hass, e.track_id, t),
      this.t("manage.saved")
    );
  }
  number(e) {
    return new Intl.NumberFormat(this.locale()).format(e);
  }
  renderPrivate() {
    return n`<p><ll-chip>${this.t("manage.privatePack")}</ll-chip></p>`;
  }
  renderPacks() {
    return n`
      <div class="grid">${this.packs.map((e) => n`
        <article class="card">
          <h2>${e.name}</h2>
          ${e.private ? this.renderPrivate() : l}
          <p class="muted">${this.t("manage.packSize", {
      version: e.version,
      items: this.number(e.total_items),
      cards: this.number(e.total_cards)
    })}</p>
        </article>`)}</div>
      ${this.canEditTrack() ? this.renderPackUpdates() : l}
    `;
  }
  renderPackUpdates() {
    const e = this.tracks.flatMap((t) => {
      const i = this.packs.find((a) => a.pack_version_id === t.pack_version_id);
      return i === void 0 ? [] : this.packs.filter((a) => a.pack_id === i.pack_id && a.pack_version_id !== i.pack_version_id).map((a) => ({ track: t, current: i, pack: a }));
    });
    return n`
      <article class="card">
        <h2>${this.t("manage.packUpdates")}</h2>
        ${e.length === 0 ? n`<p>${this.t("manage.noPackUpdates")}</p>` : n`
          <ul class="rows">${e.map(({ track: t, current: i, pack: a }) => n`<li>
            <p>${j(t.name, this.locale())} ${a.name}, ${i.version} → ${a.version}</p>
            <button @click=${() => this.previewUpdate(t, a)}>${this.t("manage.preview")}</button>
          </li>`)}</ul>`}
        ${this.packDiff === void 0 ? l : n`
          <div class="notice">
            <strong>${this.t("manage.packDiff")}</strong>
            <p>${this.t("manage.packDiffCounts", {
      added: this.packDiff.added_learning_item_ids.length,
      removed: this.packDiff.removed_learning_item_ids.length,
      changed: this.packDiff.changed_learning_item_ids.length
    })}</p>
            <button class="primary" @click=${() => this.applyPackUpdate()}>${this.t("manage.integrate")}</button>
          </div>`}
      </article>
    `;
  }
  async previewUpdate(e, t) {
    if (this.hass !== void 0) {
      this.loading = !0;
      try {
        this.packDiff = await jn(this.hass, e.track_id, t.pack_version_id), this.packDiffTrack = e.track_id, this.packDiffTarget = t.pack_version_id;
      } catch (i) {
        this.errorMessage = et(i);
      } finally {
        this.loading = !1;
      }
    }
  }
  async applyPackUpdate() {
    if (this.hass === void 0 || !this.packDiffTrack || !this.packDiffTarget) return;
    const e = this.packDiffTrack, t = this.packDiffTarget;
    await this.mutate(
      () => Bn(this.hass, e, t),
      this.t("manage.packIntegrated")
    ), this.errorMessage === "" && (this.packDiff = void 0, this.packDiffTrack = "", this.packDiffTarget = "");
  }
  renderNotificationTargets() {
    const e = this.notificationCandidates.filter(
      (t) => t.configured_target_id === null
    );
    return n`
      <article class="card">
        <h2>${this.t("manage.notificationTargetSettings")}</h2>
        <p class="muted">${this.t("manage.notificationTargetSettingsHelp")}</p>

        <div>
          <div>
            ${e.length === 0 ? n`
              <p class="muted">${this.t("manage.noAvailableNotificationDevices")}</p>
            ` : n`
              <form class="form-grid" @submit=${(t) => {
      t.preventDefault();
      const i = new FormData(t.currentTarget), a = String(i.get("device") ?? "");
      !a || this.hass === void 0 || this.profile === void 0 || this.mutate(
        () => kn(this.hass, this.profile.profile_id, a),
        this.t("manage.notificationTargetCreated")
      );
    }}>
                <label>${this.t("manage.availableNotificationDevice")}
                  <select name="device" required>
                    ${e.map((t) => n`
                      <option value=${t.device_registry_id}>
                        ${t.friendly_name} · ${t.platform}
                        ${t.route_available ? "" : ` · ${this.t("manage.routeUnavailable")}`}
                      </option>
                    `)}
                  </select>
                </label>
                <div class="actions">
                  <button class="primary" type="submit">${this.t("manage.addNotificationTarget")}</button>
                </div>
              </form>
            `}
          </div>
        </div>

        ${this.notificationTargets.length === 0 ? n`
          <p>${this.t("manage.noNotificationTargets")}</p>
        ` : n`
          <div class="target-grid">
            ${this.notificationTargets.map((t) => {
      const i = this.targetScope(t.target_id);
      return L(`${i}:${this.formResetVersions[i] ?? 0}`, n`
              <form
                class="target-card"
                data-save-scope=${i}
                @input=${() => this.markScopeDirty(i)}
                @change=${() => this.markScopeDirty(i)}
                @submit=${(a) => {
        a.preventDefault(), this.saveNotificationTarget(t, a.currentTarget);
      }}>
                <div class="target-header">
                  <h3>${t.friendly_name}</h3>
                  <span class="meta">${t.platform} · ${t.enabled ? this.t("manage.deviceOn") : this.t("manage.deviceOff")}</span>
                </div>

                <div class="form-grid">
                  <label>${this.t("manage.name")}
                    <input name="friendlyName" .value=${t.friendly_name} required />
                  </label>
                  <label class="check-row">
                    <input name="enabled" type="checkbox" .checked=${t.enabled} />
                    ${this.t("manage.targetEnabled")}
                  </label>
                  <label class="check-row">
                    <input name="sharedDevice" type="checkbox" .checked=${t.shared_device} />
                    ${this.t("manage.sharedDevice")}
                  </label>
                </div>

                <details class="section-panel">
                  <summary>${this.t("manage.advancedTargetSettings")}</summary>
                  <div class="section-body">
                    <div class="form-grid">
                      <label>${this.t("manage.lockscreenVisibility")}
                        <select name="lockscreenVisibility">
                          ${[
        ["public", "manage.lockscreenPublic"],
        ["private", "manage.lockscreenPrivate"],
        ["secret", "manage.lockscreenSecret"]
      ].map(
        ([a, r]) => n`<option value=${a} ?selected=${a === t.lockscreen_visibility}>${this.t(r)}</option>`
      )}
                        </select>
                      </label>
                      <label>${this.t("manage.minimumGapSeconds")}
                        <input name="minimumGap" type="number" min="0" .value=${t.minimum_gap_seconds === null ? "" : String(t.minimum_gap_seconds)} />
                      </label>
                      <label>${this.t("manage.maximumPerHour")}
                        <input name="maxPerHour" type="number" min="1" .value=${t.maximum_notifications_per_hour === null ? "" : String(t.maximum_notifications_per_hour)} />
                      </label>
                      <label>${this.t("manage.targetPushBudget")}
                        <input name="targetBudget" type="number" min="0" .value=${t.daily_push_budget === null ? "" : String(t.daily_push_budget)} />
                      </label>
                    </div>
                  </div>
                </details>

                <p class="scope-state ${this.saveFeedback[i] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(i)}</p>
                <div class="scope-actions ${this.isScopeDirty(i) ? "is-dirty" : ""}">
                  <button
                    class="primary"
                    type="submit"
                    ?disabled=${!this.isScopeDirty(i) || this.submittingScope === i}
                  >
                    ${this.submittingScope === i ? this.t("form.saving") : this.t("form.save")}
                  </button>
                  <button
                    type="button"
                    ?disabled=${!this.isScopeDirty(i) || this.submittingScope === i}
                    @click=${() => this.cancelScope(i)}
                  >
                    ${this.t("form.cancel")}
                  </button>
                </div>
                <div class="actions">
                  <button
                    type="button"
                    @click=${() => {
        this.hass === void 0 || this.profile === void 0 || this.mutate(
          () => xn(
            this.hass,
            this.profile.profile_id,
            t.target_id
          ),
          this.t("manage.notificationTestSent")
        );
      }}
                  >
                    ${this.t("manage.testNotification")}
                  </button>
                </div>
              </form>`);
    })}
          </div>
        `}
      </article>
    `;
  }
  /** The shell opens it, so that unsaved changes stay protected. */
  openLearning() {
    this.dispatchEvent(
      new CustomEvent("locklearn-open-learning", { bubbles: !0, composed: !0 })
    );
  }
  renderSettings() {
    if (!this.isOwner()) return n`<p class="notice">${this.t("manage.readOnly")}</p>`;
    const e = this.profile?.settings ?? {}, t = ve(e, "quiet_hours"), i = ve(e, "scheduler"), a = Array.isArray(i.active_windows) ? i.active_windows : [], r = typeof a[0] == "object" && a[0] !== null ? a[0] : {}, o = this.profileSettingsScope();
    return n`
      <article class="card">
        <h2>${this.t("nav.learning")}</h2>
        <p class="muted">${this.t("manage.learningHelp")}</p>
        <div class="actions">
          <button type="button" @click=${() => this.openLearning()}>${this.t("manage.openLearning")}</button>
        </div>
      </article>
      <article class="card">
        <h2>${this.t("manage.profileSettings")}</h2>
        <p class="muted">${this.t("manage.settingsHelp")}</p>
        ${L(`${o}:${this.formResetVersions[o] ?? 0}`, n`<form
          class="form-grid"
          data-save-scope=${o}
          @input=${() => this.markScopeDirty(o)}
          @change=${() => this.markScopeDirty(o)}
          @submit=${(c) => {
      c.preventDefault(), this.saveProfileSettings(c.currentTarget);
    }}>
          <label>${this.t("manage.sessionLength")}<input name="session" type="number" min="1" .value=${String(e.session_length_cards ?? 20)} /></label>
          <label>${this.t("manage.newPerDay")}<input name="new" type="number" min="0" .value=${String(e.max_new_per_day_cards ?? 8)} /></label>
          <label>${this.t("manage.pushBudget")}<input name="push" type="number" min="0" .value=${String(e.daily_push_budget ?? 6)} /></label>
          <label>${this.t("manage.readingAid")}<select name="readingAid">
            ${mr.map((c) => n`<option value=${c} ?selected=${c === Yt(e)}>${this.t(`manage.readingAid.${c}`)}</option>`)}
          </select></label>
          <p class="muted">${this.t("manage.readingAidHelp")}</p>
          <div class="form-grid hours">
          <label>${this.t("manage.quietStart")}<input name="quietStart" type="time" .value=${String(t.start ?? "22:00")} /></label>
          <label>${this.t("manage.quietEnd")}<input name="quietEnd" type="time" .value=${String(t.end ?? "08:00")} /></label>
          <label>${this.t("manage.activeStart")}<input name="activeStart" type="time" .value=${String(r.start ?? "08:00")} /></label>
          <label>${this.t("manage.activeEnd")}<input name="activeEnd" type="time" .value=${String(r.end ?? "20:00")} /></label>
          </div>
          <p class="scope-state ${this.saveFeedback[o] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(o)}</p>
          <div class="scope-actions ${this.isScopeDirty(o) ? "is-dirty" : ""}">
            <button
              class="primary"
              type="submit"
              ?disabled=${!this.isScopeDirty(o) || this.submittingScope === o}
            >
              ${this.submittingScope === o ? this.t("form.saving") : this.t("form.save")}
            </button>
            <button
              type="button"
              ?disabled=${!this.isScopeDirty(o) || this.submittingScope === o}
              @click=${() => this.cancelScope(o)}
            >
              ${this.t("form.cancel")}
            </button>
          </div>
        </form>`)}
      </article>
      ${this.renderNotificationTargets()}
    `;
  }
};
as.styles = $r;
let A = as;
E([
  m({ attribute: !1 })
], A.prototype, "hass");
E([
  m({ attribute: !1 })
], A.prototype, "profile");
E([
  m({ attribute: !1 })
], A.prototype, "route");
E([
  u()
], A.prototype, "tracks");
E([
  u()
], A.prototype, "packs");
E([
  u()
], A.prototype, "notificationTargets");
E([
  u()
], A.prototype, "notificationCandidates");
E([
  u()
], A.prototype, "members");
E([
  u()
], A.prototype, "shareTargets");
E([
  u()
], A.prototype, "createTrackPackId");
E([
  u()
], A.prototype, "createTrackSource");
E([
  u()
], A.prototype, "forecasts");
E([
  u()
], A.prototype, "forecastPlans");
E([
  u()
], A.prototype, "packDiff");
E([
  u()
], A.prototype, "packDiffTrack");
E([
  u()
], A.prototype, "packDiffTarget");
E([
  u()
], A.prototype, "loading");
E([
  u()
], A.prototype, "errorMessage");
E([
  u()
], A.prototype, "notice");
E([
  u()
], A.prototype, "dirtyScopes");
E([
  u()
], A.prototype, "formResetVersions");
E([
  u()
], A.prototype, "submittingScope");
E([
  u()
], A.prototype, "saveFeedback");
globalThis.customElements !== void 0 && customElements.get("locklearn-management-view") === void 0 && customElements.define("locklearn-management-view", A);
var Sc = Object.defineProperty, ke = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Sc(e, t, a), a;
};
function Be(s) {
  if (s === null) return null;
  try {
    const e = new URL(s);
    return e.protocol === "https:" || e.protocol === "http:" ? e.href : null;
  } catch {
    return null;
  }
}
function Ac(s) {
  if (s < 1024) return `${s} B`;
  const e = ["KiB", "MiB", "GiB"];
  let t = s / 1024, i = 0;
  for (; t >= 1024 && i < e.length - 1; )
    t /= 1024, i += 1;
  return `${t.toFixed(t >= 10 ? 1 : 2)} ${e[i]}`;
}
const Tc = {
  error: "datasets.stateError",
  update_available: "datasets.stateUpdate",
  installed: "datasets.stateInstalled",
  available: "datasets.stateAvailable",
  unknown: "datasets.stateUnknown"
}, rs = class rs extends k {
  constructor() {
    super(...arguments), this.admin = !1, this.datasets = [], this.loading = !1, this.errorMessage = "", this.notice = "", this.bundled = [], this.attributionPages = {};
  }
  updated(e) {
    e.has("hass") && e.get("hass") === void 0 && this.load();
  }
  locale() {
    return ce(this.hass);
  }
  t(e) {
    return N(this.locale(), e);
  }
  day(e) {
    const t = new Date(e ?? "");
    return Number.isNaN(t.getTime()) ? "—" : new Intl.DateTimeFormat(this.locale(), { dateStyle: "medium" }).format(t);
  }
  async load() {
    if (this.hass !== void 0) {
      this.loading = !0, this.errorMessage = "";
      try {
        [this.datasets, this.bundled] = await Promise.all([
          Ln(this.hass),
          Nn(this.hass)
        ]);
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async refresh() {
    if (!(this.hass === void 0 || !this.admin)) {
      this.loading = !0, this.errorMessage = "", this.notice = "";
      try {
        this.datasets = await On(this.hass), this.notice = this.t("datasets.refreshed");
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async install(e) {
    if (!(this.hass === void 0 || !this.admin)) {
      this.loading = !0, this.errorMessage = "", this.notice = "";
      try {
        const t = await Fn(this.hass, e.dataset_id, e.available_version);
        this.datasets = t.statuses, this.notice = this.t("datasets.installed"), this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 }));
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  attributionKey(e, t) {
    return `${e}\0${t}`;
  }
  async toggleAttributions(e, t) {
    if (this.hass === void 0) return;
    const i = this.attributionKey(e, t), a = this.attributionPages[i];
    if (a !== void 0) {
      this.attributionPages = {
        ...this.attributionPages,
        [i]: { ...a, expanded: !a.expanded }
      };
      return;
    }
    this.attributionPages = {
      ...this.attributionPages,
      [i]: { items: [], cursor: null, expanded: !0, loading: !0 }
    };
    try {
      const r = await Us(this.hass, e, t);
      this.attributionPages = {
        ...this.attributionPages,
        [i]: { ...r, expanded: !0, loading: !1 }
      };
    } catch (r) {
      this.errorMessage = r instanceof Error ? r.message : String(r), this.attributionPages = {
        ...this.attributionPages,
        [i]: { items: [], cursor: null, expanded: !0, loading: !1 }
      };
    }
  }
  async loadMoreAttributions(e, t) {
    if (this.hass === void 0) return;
    const i = this.attributionKey(e, t), a = this.attributionPages[i];
    if (!(a === void 0 || a.cursor === null || a.loading)) {
      this.attributionPages = {
        ...this.attributionPages,
        [i]: { ...a, loading: !0 }
      };
      try {
        const r = await Us(
          this.hass,
          e,
          t,
          a.cursor
        );
        this.attributionPages = {
          ...this.attributionPages,
          [i]: {
            items: [...a.items, ...r.items],
            cursor: r.cursor,
            expanded: !0,
            loading: !1
          }
        };
      } catch (r) {
        this.errorMessage = r instanceof Error ? r.message : String(r), this.attributionPages = {
          ...this.attributionPages,
          [i]: { ...a, loading: !1 }
        };
      }
    }
  }
  render() {
    return n`
      <section class="stack">
        <div class="intro">
          <h1>${this.t("datasets.title")}</h1>
          <p class="muted">${this.t("datasets.intro")}</p>
          ${this.admin ? n`<div class="actions">
                <button ?disabled=${this.loading} @click=${() => {
      this.refresh();
    }}>
                  ${this.t("datasets.check")}
                </button>
              </div>` : n`<p class="muted">${this.t("datasets.adminOnly")}</p>`}
        </div>
        ${this.errorMessage ? n`<div class="error" role="alert">${this.errorMessage}</div>` : l}
        ${this.notice ? n`<div class="notice" role="status">${this.notice}</div>` : l}
        ${this.loading && this.datasets.length === 0 ? n`<p>${this.t("datasets.loading")}</p>` : this.datasets.length === 0 ? n`<p>${this.t("datasets.empty")}</p>` : n`<div class="grid">${this.datasets.map((e) => this.renderDataset(e))}</div>`}
        ${this.bundled.map((e) => this.renderBundled(e))}
      </section>
    `;
  }
  /** Data that ships with LockLearn itself: its licence must be visible too. */
  renderBundled(e) {
    const t = Be(e.url), i = Be(e.license_url), a = e.picture_count !== void 0;
    return n`<article class="card">
      <h2>${this.t(a ? "datasets.pictures" : "datasets.strokes")}</h2>
      <p>${e.attribution}</p>
      <p class="muted">
        ${this.t(a ? "datasets.picturesBody" : "datasets.strokesBody").replace(
      "{n}",
      new Intl.NumberFormat(this.locale()).format(
        e.picture_count ?? e.character_count ?? 0
      )
    ).replace("{release}", e.release)}
      </p>
      <p>
        ${t ? n`<a href=${t} target="_blank" rel="noopener noreferrer">${e.name}</a>` : e.name}
        ·
        ${i ? n`<a href=${i} target="_blank" rel="noopener noreferrer">${e.license_id}</a>` : e.license_id}
      </p>
    </article>`;
  }
  renderDataset(e) {
    const t = e.error !== null || e.stale_sources.length > 0, i = Be(e.release_url);
    return n`
      <article class="card">
        <h2>${e.name}</h2>
        ${e.private ? n`<p><ll-chip>${this.t("manage.privatePack")}</ll-chip></p>` : l}
        <p class="muted">
          ${this.t(Tc[e.state])}${e.installed_version === null ? l : n` · ${e.installed_version}`}
        </p>
        ${t ? n`<div class="warning" role="status">
              ${e.error ? n`<div>${e.error}</div>` : l}
              ${e.stale_sources.length > 0 ? n`<div>${j(this.t("datasets.stale"), this.locale())} ${e.stale_sources.join(", ")}</div>` : l}
            </div>` : l}
        ${e.changelog ? n`<h3>${this.t("datasets.changelog")}</h3><p>${e.changelog}</p>` : l}
        ${i ? n`<p><a href=${i} target="_blank" rel="noopener noreferrer">${this.t("datasets.release")}</a></p>` : l}
        ${this.admin && (e.update_available || e.installed_version === null) && e.available_version ? n`<div class="actions">
              <button class="primary" ?disabled=${this.loading} @click=${() => {
      this.install(e);
    }}>
                ${e.installed_version === null ? this.t("datasets.install") : this.t("datasets.update")}
              </button>
            </div>` : l}
        <details>
          <summary>${this.t("datasets.details")}</summary>
          <dl class="section-body">
            <dt>${this.t("datasets.availableVersion")}</dt><dd>${e.available_version ?? "—"}</dd>
            <dt>${this.t("datasets.sourceAge")}</dt>
            <dd>${e.source_age_days === null ? "—" : `${e.source_age_days} ${this.t("datasets.days")}`}</dd>
            <dt>${this.t("datasets.disk")}</dt><dd>${Ac(e.cache_bytes)}</dd>
            <dt>${this.t("datasets.builtAt")}</dt><dd>${this.day(e.built_at_utc)}</dd>
          </dl>
        </details>
        <h3>${this.t("datasets.sources")}</h3>
        ${e.sources.length === 0 ? n`<p class="muted">${this.t("datasets.noSources")}</p>` : n`<ul class="rows">${e.sources.map((a) => {
      const r = Be(a.homepage), o = this.attributionKey(e.dataset_id, a.source_id), c = this.attributionPages[o];
      return n`
                <li>
                  <strong>${a.name}</strong> — ${a.provider}
                  <div class="meta">${a.attribution_template}</div>
                  <div class="meta">
                    ${j(this.t("datasets.upstream"), this.locale())} ${a.upstream_version}
                    ${a.upstream_date ? n` · ${a.upstream_date}` : l}
                    · ${a.provenance_records} ${this.t("datasets.records")}
                    ${a.modified_records > 0 ? n` · ${a.modified_records} ${this.t("datasets.modified")}` : l}
                  </div>
                  ${r ? n`<a href=${r} target="_blank" rel="noopener noreferrer">${this.t("datasets.sourcePage")}</a>` : l}
                  ${a.attribution_records > 0 ? n`
                        <div class="actions">
                          <button
                            type="button"
                            @click=${() => {
        this.toggleAttributions(e.dataset_id, a.source_id);
      }}
                          >
                            ${c?.expanded ? this.t("datasets.hideAttributions") : this.t("datasets.showAttributions")}
                          </button>
                        </div>
                        ${c?.expanded ? n`
                              <div class="notice">
                                <strong>${this.t("datasets.individualAttributions")}</strong>
                                ${c.loading && c.items.length === 0 ? n`<p>${this.t("datasets.loading")}</p>` : n`<ul class="rows">
                                      ${c.items.map((d) => n`
                                        <li>
                                          ${d.attribution_text}
                                          <div class="meta">
                                            ${d.source_record_id ?? "—"}
                                            ${d.author ? n` · ${d.author}` : l}
                                            ${d.language_tag ? n` · ${d.language_tag}` : l}
                                            ${d.modified_from_source ? n` · ${this.t("datasets.modified")}` : l}
                                          </div>
                                        </li>
                                      `)}
                                    </ul>`}
                                ${c.cursor !== null ? n`<button
                                      type="button"
                                      ?disabled=${c.loading}
                                      @click=${() => {
        this.loadMoreAttributions(e.dataset_id, a.source_id);
      }}
                                    >
                                      ${this.t("datasets.loadMore")}
                                    </button>` : l}
                              </div>` : l}
                      ` : l}
                </li>
              `;
    })}</ul>`}
        <h3>${this.t("datasets.licenses")}</h3>
        ${e.licenses.length === 0 ? n`<p class="muted">${this.t("datasets.noLicenses")}</p>` : n`<ul class="rows">${e.licenses.map((a) => n`
              <li>
                <strong>${a.name}</strong>
                <span class="meta">(${a.license_id} · ${a.license_scope})</span>
                <div class="meta">
                  ${a.attribution_required ? this.t("datasets.attributionRequired") : this.t("datasets.attributionOptional")}
                  · ${a.commercial_use_allowed ? this.t("datasets.commercialAllowed") : this.t("datasets.commercialBlocked")}
                  ${a.share_alike ? n` · ${this.t("datasets.shareAlike")}` : l}
                </div>
                ${Be(a.source_url) ? n`<a href=${Be(a.source_url)} target="_blank" rel="noopener noreferrer">${this.t("datasets.licensePage")}</a>` : l}
              </li>
            `)}</ul>`}
      </article>
    `;
  }
};
rs.styles = $r;
let le = rs;
ke([
  m({ attribute: !1 })
], le.prototype, "hass");
ke([
  m({ type: Boolean })
], le.prototype, "admin");
ke([
  u()
], le.prototype, "datasets");
ke([
  u()
], le.prototype, "loading");
ke([
  u()
], le.prototype, "errorMessage");
ke([
  u()
], le.prototype, "notice");
ke([
  u()
], le.prototype, "bundled");
ke([
  u()
], le.prototype, "attributionPages");
globalThis.customElements !== void 0 && customElements.get("locklearn-dataset-view") === void 0 && customElements.define("locklearn-dataset-view", le);
var qc = Object.defineProperty, Cc = Object.getOwnPropertyDescriptor, yt = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? Cc(e, t) : e, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && qc(e, t, a), a;
};
function Uc(s, e) {
  const t = Math.max(0, ...s), i = /* @__PURE__ */ new Set();
  return t > 0 && i.add(s.indexOf(t)), s.length <= 7 && (s[e] ?? 0) > 0 && i.add(e), i;
}
let Oe = class extends k {
  constructor() {
    super(...arguments), this.bars = [], this.label = "", this.main = 0, this.chosen = null;
  }
  willUpdate(s) {
    const e = s.get("bars");
    e !== void 0 && e.length !== this.bars.length && (this.chosen = null);
  }
  move(s, e) {
    const t = this.bars.length - 1, i = {
      ArrowLeft: Math.max(0, e - 1),
      ArrowRight: Math.min(t, e + 1),
      Home: 0,
      End: t
    }[s.key];
    i !== void 0 && (s.preventDefault(), this.chosen = i, this.renderRoot.querySelectorAll("button")[i]?.focus());
  }
  render() {
    const s = this.bars.map((a) => a.value), e = Math.max(1, ...s), t = Uc(s, this.main), i = this.chosen ?? this.main;
    return n`<div class="plot" role="group" aria-label=${this.label}>
        ${this.bars.map(
      (a, r) => n`<button
            type="button"
            aria-label=${a.description}
            aria-pressed=${r === i ? "true" : "false"}
            tabindex=${r === i ? 0 : -1}
            @click=${() => this.chosen = r}
            @pointerenter=${() => this.chosen = r}
            @keydown=${(o) => this.move(o, r)}
          >
            <span class="column"
              ><span
                class="bar ${r === this.main ? "main" : ""} ${a.value === 0 ? "none" : ""}"
                style="height: ${a.value / e * 100}%"
                >${t.has(r) ? n`<span class="value">${a.text ?? a.value}</span>` : l}</span
              ></span
            >
            <span class="tick">${a.tick}</span>
          </button>`
    )}
      </div>
      <p aria-hidden="true">${this.bars[i]?.description}</p>`;
  }
};
Oe.styles = $`
    :host {
      display: block;
      min-width: 0;
      color: var(--ll-muted);
      font: var(--ll-text-small) / 1.4 var(--ll-font-ui);
    }
    .plot {
      display: flex;
      height: 120px;
      padding-top: 18px;
    }
    button {
      display: flex;
      flex: 1 1 0;
      flex-direction: column;
      align-items: center;
      min-width: 0;
      padding: 0;
      border: 0;
      color: inherit;
      background: transparent;
      font: inherit;
      font-size: var(--ll-text-tiny);
      cursor: pointer;
    }
    button:focus-visible {
      outline: var(--ll-focus-width) solid var(--ll-lamp-text);
      outline-offset: 1px;
      border-radius: 4px;
    }
    .column {
      display: flex;
      flex: 1;
      align-items: flex-end;
      justify-content: center;
      width: 100%;
      border-bottom: 1px solid var(--ll-line);
    }
    .bar {
      position: relative;
      width: calc(100% - 4px);
      max-width: 24px;
      border-radius: 4px 4px 0 0;
      background: var(--ll-bar, var(--ll-srs-new));
    }
    .bar.main {
      background: var(--ll-tick);
    }
    button:hover .bar:not(.none),
    button[aria-pressed="true"] .bar:not(.none) {
      box-shadow: 0 0 0 2px var(--ll-edge);
    }
    .value {
      position: absolute;
      bottom: 100%;
      left: 50%;
      color: var(--ll-text);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      overflow-wrap: normal;
      white-space: nowrap;
      transform: translateX(-50%);
    }
    .tick {
      padding-top: 4px;
      white-space: nowrap;
    }
    button[aria-pressed="true"] .tick {
      color: var(--ll-text);
      font-weight: 700;
    }
    p {
      margin: var(--ll-space-2) 0 0;
      color: var(--ll-text);
    }
  `;
yt([
  m({ attribute: !1 })
], Oe.prototype, "bars", 2);
yt([
  m()
], Oe.prototype, "label", 2);
yt([
  m({ type: Number })
], Oe.prototype, "main", 2);
yt([
  u()
], Oe.prototype, "chosen", 2);
Oe = yt([
  fe("ll-bars")
], Oe);
const Ki = 14, Ec = 10;
function ui(s, e = "en") {
  return s === null ? "—" : new Intl.NumberFormat(e, { style: "percent", maximumFractionDigits: 0 }).format(s);
}
function kr(s, e = Ki) {
  if (e <= 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const i of s) {
    const a = t.get(i.local_date);
    if (a === void 0) {
      t.set(i.local_date, { ...i });
      continue;
    }
    a.learning_exposures += i.learning_exposures, a.verified_retrievals += i.verified_retrievals, a.self_known += i.self_known, a.verified_correct += i.verified_correct, a.verified_wrong += i.verified_wrong, a.quiz_total += i.quiz_total, a.free_text_total += i.free_text_total, a.hints_used += i.hints_used, a.new_cards += i.new_cards, a.reviewed_cards += i.reviewed_cards, a.relearning_cards += i.relearning_cards, a.leech_cards += i.leech_cards, a.active_seconds += i.active_seconds;
  }
  return [...t.values()].sort((i, a) => i.local_date.localeCompare(a.local_date)).slice(-e).reverse();
}
function zc(s, e, t = Ki) {
  const i = new Map(kr(s, s.length).map((r) => [r.local_date, r])), a = Date.parse(`${e}T00:00:00Z`);
  return Array.from({ length: t }, (r, o) => {
    const c = new Date(a - (t - 1 - o) * 864e5).toISOString().slice(0, 10), d = i.get(c);
    return {
      localDate: c,
      exposures: d?.learning_exposures ?? 0,
      verified: d?.verified_retrievals ?? 0
    };
  });
}
function kt(s, e, t) {
  return new Intl.DateTimeFormat(e, { ...t, timeZone: "UTC" }).format(
    /* @__PURE__ */ new Date(`${s}T00:00:00Z`)
  );
}
const Ai = [
  "new",
  "learning",
  "review",
  "relearning",
  "leech"
];
function Rc(s) {
  return Ai.reduce((e, t) => e + s[t], 0);
}
function ha(s) {
  return s?.role === "owner" || s?.role === "editor";
}
function Mc(s) {
  return [...new Map(s.map((e) => [e.track_id, e])).values()];
}
var Pc = Object.defineProperty, X = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Pc(e, t, a), a;
};
const Dc = {
  new: "stats.stateNew",
  learning: "stats.stateLearning",
  review: "stats.stateReview",
  relearning: "stats.stateRelearning",
  leech: "stats.stateLeech"
}, pa = 5, ns = class ns extends k {
  constructor() {
    super(...arguments), this.difficulties = [], this.tracks = [], this.selectedTrackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.mnemonicEdits = {}, this.busy = !1, this.allDifficulties = !1, this.allConfusions = !1, this.loadGeneration = 0, this.t = (e, t = {}) => ie(N(this.locale(), e), t);
  }
  willUpdate(e) {
    !e.has("profile") || e.get("profile")?.profile_id === this.profile?.profile_id || (this.stats = void 0, this.difficulties = [], this.tracks = [], this.selectedTrackId = "", this.mnemonicEdits = {}, this.errorMessage = "", this.notice = "", this.allDifficulties = !1, this.allConfusions = !1);
  }
  updated(e) {
    (e.has("hass") && e.get("hass") === void 0 || e.has("profile")) && this.load();
  }
  locale() {
    return ce(this.hass);
  }
  /** French uses the singular for zero too. */
  count(e, t, i) {
    const a = new Intl.PluralRules(this.locale()).select(i) === "one";
    return this.t(a ? e : t, { n: this.number(i) });
  }
  number(e) {
    return new Intl.NumberFormat(this.locale()).format(e);
  }
  async load() {
    const e = ++this.loadGeneration;
    if (this.hass === void 0 || this.profile === void 0) {
      this.loading = !1;
      return;
    }
    const t = this.hass, i = this.profile.profile_id;
    this.loading = !0, this.errorMessage = "";
    try {
      const a = (await Pa(t, i)).filter(
        (h) => h.status === "active"
      );
      if (e !== this.loadGeneration) return;
      const r = a.some((h) => h.track_id === this.selectedTrackId) ? this.selectedTrackId : "", [o, c] = await Promise.all([
        Sn(t, i, r || null),
        An(t, i, r || null)
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = a, this.selectedTrackId = r, this.stats = o, this.difficulties = c;
      const d = { ...this.mnemonicEdits };
      for (const h of c)
        d[h.card_key] ??= h.annotations[0]?.note ?? "";
      this.mnemonicEdits = d;
    } catch (a) {
      if (e !== this.loadGeneration) return;
      this.stats = void 0, this.errorMessage = a instanceof Error ? a.message : String(a);
    } finally {
      e === this.loadGeneration && (this.loading = !1);
    }
  }
  async selectTrack(e) {
    this.selectedTrackId = e.currentTarget.value, this.allDifficulties = !1, this.allConfusions = !1, await this.load();
  }
  /** One change at a time, for people allowed to change this Profile. */
  async act(e) {
    if (!(this.busy || this.hass === void 0 || !ha(this.profile))) {
      this.busy = !0, this.errorMessage = "", this.notice = "";
      try {
        await e(this.hass, this.profile.profile_id);
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.busy = !1;
      }
    }
  }
  saveMnemonic(e) {
    const t = (this.mnemonicEdits[e.card_key] ?? "").trim();
    return t ? this.act(async (i, a) => {
      const r = e.annotations[0];
      r === void 0 ? await Ha(i, a, e.card_key, t) : await eo(i, a, r.annotation_id, t), this.notice = this.t("stats.mnemonicSaved"), await this.load();
    }) : Promise.resolve();
  }
  startTargetedSession(e) {
    return this.act(async (t, i) => {
      const a = await io(
        t,
        i,
        e.track_id,
        e.targeted_session_settings.requested_cards
      );
      this.dispatchEvent(
        new CustomEvent("locklearn-open-session", {
          detail: { session: a },
          bubbles: !0,
          composed: !0
        })
      );
    });
  }
  reactivate(e) {
    return globalThis.confirm?.(this.t("stats.reactivateConfirm")) ?? !0 ? this.act(async (t, i) => {
      await to(t, i, e.track_id, e.card_key), this.notice = this.t("stats.reactivated"), await this.load();
    }) : Promise.resolve();
  }
  render() {
    return this.profile === void 0 ? l : n`
      <section class="stack" aria-busy=${this.loading ? "true" : "false"}>
        <header>
          <h1>${this.t("stats.title")}</h1>
          ${this.tracks.length < 2 ? l : n`<label class="field">
                <span>${this.t("stats.track")}</span>
                <select @change=${this.selectTrack}>
                  <option value="" ?selected=${this.selectedTrackId === ""}>
                    ${this.t("stats.allTracks")}
                  </option>
                  ${this.tracks.map(
      (e) => n`<option
                      value=${e.track_id}
                      ?selected=${e.track_id === this.selectedTrackId}
                    >
                      ${e.name}
                    </option>`
    )}
                </select>
              </label>`}
        </header>

        ${this.errorMessage ? n`<div class="error" role="alert">
              ${this.errorMessage}
              <ll-button variant="quiet" @click=${() => {
      this.load();
    }}
                >${this.t("state.retry")}</ll-button
              >
            </div>` : l}
        ${this.notice ? n`<div class="notice" role="status" aria-live="polite">${this.notice}</div>` : l}
        ${this.stats !== void 0 ? this.renderStats(this.stats) : this.loading ? n`<p role="status">${this.t("stats.loading")}</p>` : l}
      </section>
    `;
  }
  renderStats(e) {
    return n`
      ${this.renderDue(e)} ${this.renderAccuracy(e)} ${this.renderStates(e)}
      ${this.renderActivity(e)} ${this.renderDifficulties()} ${this.renderConfusions(e)}
      ${this.renderDetails(e)}
    `;
  }
  renderDue(e) {
    const t = e.streak.days;
    return n`<ll-card>
      <div class="due">
        <div>
          <p class="figure">${this.number(e.due_today)}</p>
          <h2>${this.t("stats.dueToday")}</h2>
          ${t > 0 ? n`<p class="muted">${this.count("home.streakOne", "home.streak", t)}</p>` : l}
        </div>
        <div>
          <p class="muted chart-title">${this.t("stats.forecast")}</p>
          ${e.due_forecast.every((i) => i.cards === 0) ? n`<p>${this.t("stats.forecastNone")}</p>` : n`<ll-bars
                .label=${this.t("stats.forecast")}
                .bars=${e.due_forecast.map((i) => ({
      tick: kt(i.local_date, this.locale(), { weekday: "short" }),
      description: this.dayText(
        i.local_date,
        this.count("stats.cardOne", "stats.cardMany", i.cards)
      ),
      value: i.cards,
      text: this.number(i.cards)
    }))}
              ></ll-bars>`}
        </div>
      </div>
      <p class="muted">${this.t("stats.forecastExplain")}</p>
    </ll-card>`;
  }
  dayText(e, t) {
    const i = kt(e, this.locale(), {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
    return this.t("stats.dayValue", { day: i, value: t });
  }
  renderAccuracy(e) {
    const { correct: t, partial: i = 0, total: a, accuracy: r } = e.recent_verified_accuracy;
    if (a === 0)
      return n`<ll-card>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p>${this.t("stats.noRecall")}</p>
        <p class="muted">${this.t("stats.exposureExplain")}</p>
      </ll-card>`;
    const o = this.t(a === 1 ? "stats.recallsOne" : "stats.recalls", {
      correct: t,
      total: a
    });
    return n`<ll-card>
      <div class="proof">
        <p class="figure">${ui(r, this.locale())}</p>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p class="muted">${o}</p>
        ${i === 0 ? l : n`<p class="muted">${this.t("stats.partly", { n: i })}</p>`}
      </div>
      <ll-progress .value=${t} .max=${a} .label=${o}></ll-progress>
      ${a < Ec ? n`<p class="muted">${this.t("stats.fewRecalls")}</p>` : l}
      <p class="muted">${this.t("stats.exposureExplain")}</p>
    </ll-card>`;
  }
  renderStates(e) {
    const t = Rc(e.states);
    return t === 0 ? n`<ll-card>
        <h2>${this.t("stats.states")}</h2>
        <p class="muted">${this.t("stats.noCards")}</p>
      </ll-card>` : n`<ll-card>
      <h2>${this.count("stats.statesOne", "stats.statesMany", t)}</h2>
      <div class="states" aria-hidden="true">
        ${Ai.filter((i) => e.states[i] > 0).map(
      (i) => n`<i style="--share: ${e.states[i]}; --state: var(--ll-srs-${i})"></i>`
    )}
      </div>
      <ul class="legend">
        ${Ai.map(
      (i) => n`<li>
            <i style="--state: var(--ll-srs-${i})" aria-hidden="true"></i>
            <span>${this.t(Dc[i])}</span>
            <b>${this.number(e.states[i])}</b>
          </li>`
    )}
      </ul>
      <details>
        <summary>${this.t("stats.statesHelpTitle")}</summary>
        <p class="muted">${this.t("stats.statesHelp")}</p>
      </details>
    </ll-card>`;
  }
  renderActivity(e) {
    const t = zc(e.daily, e.local_date), i = t.some((d) => d.exposures > 0 || d.verified > 0), a = kr(e.daily), r = (d, h, g) => n`<div>
      <h3>${this.t(d)}</h3>
      <p class="muted chart-title">${this.t("stats.total", { n: this.number(h) })}</p>
      <ll-bars
        .label=${this.t(d)}
        .main=${t.length - 1}
        .bars=${t.map((p) => ({
      tick: kt(p.localDate, "en", { day: "numeric" }),
      description: this.dayText(p.localDate, this.number(g(p))),
      value: g(p),
      text: this.number(g(p))
    }))}
      ></ll-bars>
    </div>`, o = t.reduce((d, h) => d + h.verified, 0), c = t.reduce((d, h) => d + h.exposures, 0);
    return n`<ll-card>
      <h2>${this.t("stats.recentActivity", { n: Ki })}</h2>
      ${i ? n`<div class="activity">
            ${r("stats.verifiedRetrievals", o, (d) => d.verified)}
            ${r("stats.exposures", c, (d) => d.exposures)}
          </div>` : n`<p class="muted">${this.t("stats.noActivity")}</p>`}
      ${a.length === 0 ? l : n`<details>
            <summary>${this.t("stats.dailyTable")}</summary>
            <div class="table-wrap" tabindex="0" role="region" aria-label=${this.t("stats.dailyTable")}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">${this.t("stats.date")}</th>
                    <th scope="col">${this.t("stats.verifiedRetrievals")}</th>
                    <th scope="col">${this.t("stats.correct")}</th>
                    <th scope="col">${this.t("stats.wrong")}</th>
                    <th scope="col">${this.t("stats.exposures")}</th>
                    <th scope="col">${this.t("stats.new")}</th>
                    <th scope="col">${this.t("stats.reviewed")}</th>
                    <th scope="col">${this.t("stats.relearning")}</th>
                  </tr>
                </thead>
                <tbody>
                  ${a.map(
      (d) => n`<tr>
                      <td>
                        ${kt(d.local_date, this.locale(), {
        day: "numeric",
        month: "short"
      })}
                      </td>
                      <td>${d.verified_retrievals}</td>
                      <td>${d.verified_correct}</td>
                      <td>${d.verified_wrong}</td>
                      <td>${d.learning_exposures}</td>
                      <td>${d.new_cards}</td>
                      <td>${d.reviewed_cards}</td>
                      <td>${d.relearning_cards}</td>
                    </tr>`
    )}
                </tbody>
              </table>
            </div>
          </details>`}
    </ll-card>`;
  }
  word(e) {
    return e === null ? n`<span class="muted">${this.t("stats.removedText")}</span>` : G(e.text, e.language);
  }
  renderDifficulties() {
    const e = this.difficulties, t = this.allDifficulties ? e : e.slice(0, pa), i = ha(this.profile), a = Mc(e), r = (o) => this.tracks.find((c) => c.track_id === o)?.name ?? "";
    return n`<ll-card>
      <h2>${this.t("stats.difficulties")}</h2>
      ${e.length === 0 ? n`<p class="muted">${this.t("stats.noDifficulties")}</p>` : n`
            ${i ? n`<div class="actions">
                  ${a.map(
      (o) => n`<ll-button
                      ?disabled=${this.busy}
                      @click=${() => {
        this.startTargetedSession(o);
      }}
                      >${a.length === 1 ? this.t("stats.targetedSession") : this.t("stats.targetedSessionTrack", {
        track: r(o.track_id)
      })}</ll-button
                    >`
    )}
                </div>` : n`<p class="muted">${this.t("stats.readOnlyDifficulty")}</p>`}
            <ul class="rows">
              ${t.map((o) => this.renderDifficulty(o, i))}
            </ul>
            ${this.renderMore(e.length - t.length, () => this.allDifficulties = !0)}
          `}
    </ll-card>`;
  }
  renderMore(e, t) {
    return e <= 0 ? l : n`<ll-button class="more" variant="quiet" @click=${t}
      >${this.t("stats.showMore", { n: e })}</ll-button
    >`;
  }
  renderDifficulty(e, t) {
    const i = e.annotations[0]?.note;
    return n`<li>
      <p class="pair">
        <span class="word">${this.word(e.prompt)}</span>
        ${e.answer === null ? l : this.word(e.answer)}
      </p>
      <p class="muted">
        ${this.count("stats.missedOne", "stats.missedMany", e.verified_wrong_count)} ·
        ${this.count("stats.foundOne", "stats.foundMany", e.verified_correct_count)}
      </p>
      ${i ? n`<p>${i}</p>` : l}
      ${t ? n`<details>
            <summary>${this.t("stats.cardOptions")}</summary>
            <div class="details-body">
              <label class="field">
                <span>${this.t("stats.personalMnemonic")}</span>
                <textarea
                  .value=${this.mnemonicEdits[e.card_key] ?? ""}
                  @input=${(a) => {
      this.mnemonicEdits = {
        ...this.mnemonicEdits,
        [e.card_key]: a.currentTarget.value
      };
    }}
                ></textarea>
              </label>
              <div class="actions">
                <ll-button
                  ?disabled=${this.busy}
                  @click=${() => {
      this.saveMnemonic(e);
    }}
                  >${this.t(i ? "stats.updateMnemonic" : "stats.createMnemonic")}</ll-button
                >
                <ll-button
                  variant="quiet"
                  ?disabled=${this.busy}
                  @click=${() => {
      this.reactivate(e);
    }}
                  >${this.t("stats.reactivate")}</ll-button
                >
              </div>
            </div>
          </details>` : l}
    </li>`;
  }
  renderConfusions(e) {
    if (e.confusions.length === 0) return l;
    const t = this.allConfusions ? e.confusions : e.confusions.slice(0, pa), i = (a, r) => this.word(a === null ? null : { text: a, language: r });
    return n`<ll-card>
      <h2>${this.t("stats.confusions")}</h2>
      <ul class="rows">
        ${t.map(
      (a) => n`<li>
            <p class="pair">
              <span class="word">${i(a.expected_text, a.expected_language)}</span>
              <span class="muted">${this.t("stats.confusedWith")}</span>
              <span class="word">${i(a.chosen_text, a.chosen_language)}</span>
            </p>
            <p class="muted">${this.count("stats.timesOne", "stats.timesMany", a.count)}</p>
          </li>`
    )}
      </ul>
      ${this.renderMore(
      e.confusions.length - t.length,
      () => this.allConfusions = !0
    )}
    </ll-card>`;
  }
  /** Secondary figures: folded, and never above the verified evidence. */
  renderDetails(e) {
    const t = e.calibration, i = e.latest_verified_retention, a = (r, o) => n`<dt>${this.t(r)}</dt>
        <dd>${o}</dd>`;
    return n`<details>
      <summary>${this.t("stats.moreFigures")}</summary>
      <div class="details-body">
        <h3>${this.t("stats.calibration")}</h3>
        <p class="muted">${this.t("stats.calibrationExplain")}</p>
        <dl>
          ${a("stats.declaredKnown", t.declared_known_cards)}
          ${a("stats.verifiedLater", t.later_verified_cards)}
          ${a("stats.verifiedCorrectLater", t.later_verified_correct)}
          ${a("stats.verifiedWrongLater", t.later_verified_wrong)}
          ${a("stats.awaitingVerification", t.awaiting_verified_followup)}
          ${a(
      "stats.calibrationAccuracy",
      ui(t.later_verified_accuracy, this.locale())
    )}
        </dl>
        <h3>${this.t("stats.mastery")}</h3>
        <p class="muted">${this.t("stats.masteryExplain")}</p>
        <dl>
          ${a("stats.mastery", ui(e.mastery.value, this.locale()))}
          ${i === null ? l : a(
      "stats.latestRetention",
      this.t(i.retained ? "stats.retained" : "stats.notRetained")
    )}
        </dl>
      </div>
    </details>`;
  }
};
ns.styles = [
  se,
  $`
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: end;
        justify-content: space-between;
        gap: var(--ll-space-3);
      }
      header .field {
        flex: 0 1 280px;
      }
      ll-card > * + * {
        margin-top: var(--ll-space-3);
      }
      h2 {
        font-size: var(--ll-text-lead);
      }
      .due {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        gap: var(--ll-space-5);
      }
      .figure {
        font: 700 3.5rem / 1 var(--ll-font-ui);
      }
      .figure + h2 {
        margin-top: var(--ll-space-2);
      }
      .due .muted,
      .proof .muted {
        margin-top: var(--ll-space-2);
      }
      .activity {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--ll-space-5);
      }
      .chart-title {
        margin-bottom: var(--ll-space-2);
      }
      .states {
        display: flex;
        gap: 2px;
        height: 20px;
      }
      .states i {
        flex: var(--share) 1 0;
        min-width: 4px;
        border-radius: 2px;
        background: var(--state);
      }
      .states i:first-child {
        border-start-start-radius: 4px;
        border-end-start-radius: 4px;
      }
      .states i:last-child {
        border-start-end-radius: 4px;
        border-end-end-radius: 4px;
      }
      .legend,
      .rows {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      ll-card > .legend {
        margin-top: var(--ll-space-3);
      }
      .more {
        margin-inline-start: calc(-1 * var(--ll-space-3));
      }
      .legend {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: var(--ll-space-2) var(--ll-space-5);
      }
      .legend li {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
      }
      .legend i {
        flex: none;
        width: 12px;
        height: 12px;
        border-radius: 3px;
        background: var(--state);
      }
      .legend b {
        margin-inline-start: auto;
        font-variant-numeric: tabular-nums;
      }
      .rows > li {
        padding-block: var(--ll-space-3);
      }
      .rows > li + li {
        border-top: 1px solid var(--ll-line);
      }
      .pair {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px var(--ll-space-3);
        overflow-wrap: anywhere;
      }
      .pair .word,
      .pair .word .content-block {
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.3;
      }
      .rows details {
        margin-top: var(--ll-space-2);
        padding-top: 0;
        border-top: 0;
      }
      .table-wrap {
        overflow-x: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--ll-text-small);
        font-variant-numeric: tabular-nums;
      }
      th,
      td {
        padding: 8px;
        border-bottom: 1px solid var(--ll-line);
        text-align: end;
      }
      th:first-child,
      td:first-child {
        text-align: start;
        white-space: nowrap;
      }
      @media (max-width: 600px) {
        header .field {
          flex-basis: 100%;
        }
        .due,
        .activity {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `
];
let O = ns;
X([
  m({ attribute: !1 })
], O.prototype, "hass");
X([
  m({ attribute: !1 })
], O.prototype, "profile");
X([
  u()
], O.prototype, "stats");
X([
  u()
], O.prototype, "difficulties");
X([
  u()
], O.prototype, "tracks");
X([
  u()
], O.prototype, "selectedTrackId");
X([
  u()
], O.prototype, "loading");
X([
  u()
], O.prototype, "errorMessage");
X([
  u()
], O.prototype, "notice");
X([
  u()
], O.prototype, "mnemonicEdits");
X([
  u()
], O.prototype, "busy");
X([
  u()
], O.prototype, "allDifficulties");
X([
  u()
], O.prototype, "allConfusions");
globalThis.customElements !== void 0 && customElements.get("locklearn-stats-view") === void 0 && customElements.define("locklearn-stats-view", O);
function Nc(s, e) {
  const t = s.tracks.filter(
    (a) => at(a.last_session) || qt(a.last_session)
  ).sort(
    (a, r) => r.last_session.last_activity_at_utc.localeCompare(
      a.last_session.last_activity_at_utc
    )
  )[0];
  if (t?.last_session)
    return {
      kind: "resume",
      track: t,
      sessionId: t.last_session.session_id,
      mode: at(t.last_session) ? "quiz" : "learn"
    };
  for (const [a, r] of [["review", "quiz"], ["learn", "learn"]]) {
    const [o] = Hi(
      e.filter((c) => c[r].available_now > 0).map((c) => ({ track: c.track, availableNow: c[r].available_now }))
    );
    if (o !== void 0) return { kind: a, track: o.track, count: o.availableNow };
  }
  return { kind: "none", nextAtUtc: e.flatMap((a) => [a.quiz.next_available_at_utc, a.learn.next_available_at_utc]).filter((a) => a !== null).sort((a, r) => Date.parse(a) - Date.parse(r))[0] ?? null };
}
function Ic(s) {
  const [e] = Hi(
    s.filter((t) => t.learn.available_now > 0).map((t) => ({
      track: t.track,
      availableNow: Math.min(t.learn.new_cards, t.learn.remaining_new_quota)
    })).filter((t) => t.availableNow > 0)
  );
  return e === void 0 ? null : { track: e.track, atMost: e.availableNow };
}
var Lc = Object.defineProperty, Qe = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Lc(e, t, a), a;
};
const os = class os extends k {
  constructor() {
    super(...arguments), this.busy = !1, this.errorMessage = "", this.generation = 0, this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.loadReadiness();
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("visibilitychange", this.refreshOnReturn);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), document.removeEventListener("visibilitychange", this.refreshOnReturn), this.generation += 1;
  }
  willUpdate(e) {
    if (!e.has("dashboard")) return;
    e.get("dashboard")?.profile.profile_id !== this.dashboard?.profile.profile_id && (this.readiness = void 0, this.errorMessage = ""), this.loadReadiness();
  }
  locale() {
    return ce(this.hass);
  }
  isChild() {
    return this.profile?.preset === "child";
  }
  t(e, t = {}) {
    let i = N(this.locale(), Nt(e, this.isChild()));
    for (const [a, r] of Object.entries(t))
      i = i.replace(`{${a}}`, () => String(r));
    return i;
  }
  time(e) {
    const t = new Date(e);
    return Number.isNaN(t.getTime()) ? "—" : new Intl.DateTimeFormat(this.locale(), {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: this.dashboard?.profile.timezone
    }).format(t);
  }
  async loadReadiness() {
    const e = ++this.generation, { hass: t, dashboard: i } = this;
    if (!(t === void 0 || i === void 0))
      try {
        const a = i.profile.profile_id, r = await Promise.all(
          i.tracks.map(async (o) => {
            const [c, d] = await Promise.all([
              Re(t, a, o.track_id, "quiz"),
              Re(t, a, o.track_id, "learn")
            ]);
            return { track: o, quiz: c, learn: d };
          })
        );
        e === this.generation && (this.readiness = r);
      } catch (a) {
        if (e !== this.generation) return;
        this.readiness = [], this.errorMessage = a instanceof Error ? a.message : String(a);
      }
  }
  async open(e) {
    if (!this.busy) {
      this.busy = !0, this.errorMessage = "";
      try {
        const t = await e();
        this.dispatchEvent(
          new CustomEvent("locklearn-open-session", {
            detail: { session: t },
            bubbles: !0,
            composed: !0
          })
        );
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t), this.loadReadiness();
      } finally {
        this.busy = !1;
      }
    }
  }
  startLearning(e) {
    this.open(
      () => Rt(this.hass, this.dashboard.profile.profile_id, e.track_id)
    );
  }
  run(e) {
    if (e.kind === "learn") {
      this.startLearning(e.track);
      return;
    }
    this.open(
      () => e.kind === "resume" ? Q(this.hass, e.sessionId) : lt(
        this.hass,
        this.dashboard.profile.profile_id,
        e.track.track_id,
        void 0,
        gr(this.profile)
      )
    );
  }
  /** Ends an unfinished session, so that Home can offer something else. */
  async stop(e) {
    if (!(this.busy || this.hass === void 0)) {
      this.busy = !0, this.errorMessage = "";
      try {
        await Ii(this.hass, e), this.dispatchEvent(
          new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 })
        );
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.busy = !1;
      }
    }
  }
  render() {
    const e = this.dashboard;
    return e === void 0 ? l : n`<section class="stack ${this.isChild() ? "child" : ""}">
      <h1 class="for-screen-readers">${e.profile.name}</h1>
      ${e.tracks.length === 0 ? this.renderNoTrack() : this.renderNow(e)}
      ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
      <slot></slot>
      ${e.tracks.length === 0 ? l : n`${this.renderWriting()}${this.renderGames()}${this.renderGoal(e)}
          ${this.isChild() ? l : this.renderTracks(e)}`}
    </section>`;
  }
  renderNoTrack() {
    return n`<ll-card>
      <div class="now">
        <p>${this.t("dashboard.noTracks")}</p>
        ${It(this.profile) ? n`<ll-button variant="primary" @click=${() => te("tracks")}>
              ${this.t("home.createTrack")}
            </ll-button>` : l}
      </div>
    </ll-card>`;
  }
  renderNow(e) {
    if (!It(this.profile))
      return n`<p class="muted">${this.t("learn.readOnly")}</p>`;
    if (this.readiness === void 0)
      return n`<ll-card><p role="status">${this.t("home.checking")}</p></ll-card>`;
    const t = Nc(e, this.readiness);
    if (t.kind === "none")
      return n`<ll-card>
        <div class="now">
          <h2>${this.t("home.done")}</h2>
          <p class="muted">
            ${t.nextAtUtc === null ? this.t("home.noNext") : this.t("home.next", { time: this.time(t.nextAtUtc) })}
          </p>
        </div>
      </ll-card>`;
    const i = t.kind === "review" ? Ic(this.readiness) : null, a = t.kind === "resume" ? "home.resume" : t.count === 1 ? `home.${t.kind}One` : `home.${t.kind}`;
    return n`<ll-card lit>
        <div class="now">
          <h2>${this.t(a, t.kind === "resume" ? {} : { n: t.count })}</h2>
          <p class="muted">
            ${t.kind === "resume" ? `${this.t(t.mode === "quiz" ? "quiz.title" : "learn.title")} · ${t.track.name}` : t.track.name}
          </p>
          <ll-button variant="primary" ?disabled=${this.busy} @click=${() => this.run(t)}>
            ${this.t(`home.${t.kind}Action`)}
          </ll-button>
          ${t.kind === "resume" ? n`<ll-button
                variant="quiet"
                ?disabled=${this.busy}
                @click=${() => {
      this.stop(t.sessionId);
    }}
              >
                ${this.t("home.stop")}
              </ll-button>` : l}
        </div>
      </ll-card>
      ${i === null ? l : n`<div class="row">
            <p class="muted">
              ${this.t("home.alsoNewBody", { track: i.track.name, n: i.atMost })}
            </p>
            <ll-button ?disabled=${this.busy} @click=${() => this.startLearning(i.track)}>
              ${this.t("home.alsoNew")}
            </ll-button>
          </div>`}`;
  }
  /** Shown when the learning choices put writing forward (ADR-0062). */
  renderWriting() {
    return this.preference("guided_drawing") !== "featured" ? l : n`<ll-card>
      <div class="row">
        <div>
          <h2>${this.t("draw.homeTitle")}</h2>
          <p class="muted">${this.t("draw.homeBody")}</p>
        </div>
        <ll-button @click=${() => te("draw")}>${this.t("draw.homeAction")}</ll-button>
      </div>
    </ll-card>`;
  }
  preference(e) {
    const t = this.profile?.settings?.learning_preferences;
    return typeof t == "object" && t !== null ? t[e] : void 0;
  }
  /** "hidden" and an unanswered questionnaire leave the games under Play. */
  renderGames() {
    const e = this.preference("games_on_home");
    return e !== "featured" && e !== "listed" ? l : n`<ll-card>
      <div class="row">
        <div>
          <h2>${this.t("play.homeTitle")}</h2>
          ${e === "featured" ? n`<p class="muted">${this.t("play.homeBody")}</p>` : l}
        </div>
        <ll-button @click=${() => te("play")}>${this.t("nav.play")}</ll-button>
      </div>
    </ll-card>`;
  }
  renderGoal({ streak: e }) {
    const { treated_due: t, target: i } = e.today, a = i === 0 ? this.t("home.goalNone") : this.t(t >= i ? "home.goalReached" : "home.goalProgress", { done: t, target: i });
    return n`<ll-card>
      <section class="goal" aria-labelledby="goal">
        <div class="row">
          <h2 id="goal">${this.t("home.goal")}</h2>
          ${e.days === 0 ? l : n`<ll-chip tone="active">
                ${this.t(e.days === 1 ? "home.streakOne" : "home.streak", { n: e.days })}
              </ll-chip>`}
        </div>
        ${i === 0 ? l : n`<ll-progress .value=${t} .max=${i} .label=${a}></ll-progress>`}
        <p>${a}</p>
        ${e.days === 0 && i > 0 ? n`<p class="muted">${this.t("home.streakNone")}</p>` : e.days > 0 && e.grace_days_used > 0 ? n`<p class="muted">${this.t("home.grace")}</p>` : l}
      </section>
    </ll-card>`;
  }
  renderTracks(e) {
    return n`<section aria-labelledby="tracks">
      <h2 id="tracks">${this.t("home.tracks")}</h2>
      <ul class="tracks">
        ${e.tracks.map(
      (t) => n`<li>
            <ll-card>
              <h3>${t.name}</h3>
              <p class="due">
                ${t.due_today === 0 ? this.t("home.trackUpToDate") : this.t("home.trackDue", { n: t.due_today })}
              </p>
              ${(t.states.new ?? 0) === 0 ? l : n`<p class="muted">${this.t("home.trackNew", { n: t.states.new })}</p>`}
              ${t.next_notification === null ? l : n`<p class="muted">
                    ${this.t("home.trackReminder", {
        time: this.time(t.next_notification.effective_for_utc)
      })}
                  </p>`}
            </ll-card>
          </li>`
    )}
      </ul>
    </section>`;
  }
};
os.styles = [
  gt,
  $`
      :host {
        display: block;
        max-width: 960px;
        margin-inline: auto;
        color: var(--ll-text);
        font-family: var(--ll-font-ui);
      }
      .stack {
        display: grid;
        gap: var(--ll-space-5);
      }
      h1,
      h2,
      h3,
      p {
        margin: 0;
        overflow-wrap: anywhere;
      }
      h1 {
        color: var(--ll-muted);
        font: 700 var(--ll-text-lead) / 1.3 var(--ll-font-display);
      }
      h2 {
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }
      h3 {
        font: 700 var(--ll-text-body) / 1.4 var(--ll-font-ui);
      }
      /* The profile menu already shows the name; a page still needs its title. */
      .for-screen-readers {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .now {
        display: grid;
        gap: var(--ll-space-4);
        justify-items: start;
      }
      .now h2 {
        font-size: var(--ll-text-hero);
        line-height: 1.15;
      }
      .now ll-button {
        width: min(100%, 360px);
      }
      .child .now ll-button {
        font-size: 1.2em;
      }
      .muted {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
        line-height: 1.5;
      }
      .error {
        color: var(--ll-ko);
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-3);
      }
      .goal {
        display: grid;
        gap: var(--ll-space-3);
      }
      .tracks {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
        gap: var(--ll-space-4);
        margin: var(--ll-space-3) 0 0;
        padding: 0;
        list-style: none;
      }
      .due {
        margin-top: var(--ll-space-2);
      }
    `
];
let ge = os;
Qe([
  m({ attribute: !1 })
], ge.prototype, "hass");
Qe([
  m({ attribute: !1 })
], ge.prototype, "profile");
Qe([
  m({ attribute: !1 })
], ge.prototype, "dashboard");
Qe([
  u()
], ge.prototype, "readiness");
Qe([
  u()
], ge.prototype, "busy");
Qe([
  u()
], ge.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-home-view") === void 0 && customElements.define("locklearn-home-view", ge);
var Oc = Object.defineProperty, ne = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && Oc(e, t, a), a;
};
function hi(s) {
  return typeof s == "object" && s !== null && "message" in s ? String(s.message) : String(s);
}
const ls = class ls extends k {
  constructor() {
    super(...arguments), this.mode = "overview", this.answers = {}, this.step = 0, this.only = null, this.replace = /* @__PURE__ */ new Set(), this.busy = !1, this.errorMessage = "", this.notice = "", this.generation = 0, this.focusHeading = !1, this.t = (e) => N(this.locale(), e);
  }
  locale() {
    return ce(this.hass);
  }
  wording(e) {
    return this.t(Nt(e, this.data?.child ?? !1));
  }
  canEdit() {
    return this.profile?.role === "owner";
  }
  willUpdate(e) {
    if (!e.has("profile") && !e.has("hass")) return;
    const t = e.get("profile");
    (!e.has("profile") || t?.profile_id === this.profile?.profile_id) && this.generation > 0 || (this.data = void 0, this.notice = "", this.showOverview(), this.load());
  }
  updated() {
    if (!this.focusHeading) return;
    const e = this.renderRoot.querySelector("h1");
    e !== null && (this.focusHeading = !1, e.focus());
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0) return;
    const e = ++this.generation;
    this.errorMessage = "";
    try {
      const t = await gn(this.hass, this.profile.profile_id);
      e === this.generation && (this.data = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = hi(t));
    }
  }
  showOverview() {
    this.mode = "overview", this.preview = void 0, this.only = null, this.step = 0, this.errorMessage = "";
  }
  ask(e) {
    this.answers = { ...this.data?.stored?.answers }, this.only = e, this.step = 0, this.mode = "ask", this.notice = "", this.errorMessage = "", this.focusHeading = !0;
  }
  asked() {
    return Vl(this.data?.questions ?? [], this.answers, this.only);
  }
  setAnswer(e, t) {
    const i = { ...this.answers };
    t === void 0 || t === "" ? delete i[e] : i[e] = t, this.answers = i;
  }
  back() {
    this.step === 0 ? this.showOverview() : this.step -= 1, this.focusHeading = !0;
  }
  async next() {
    if (this.step + 1 < this.asked().length) {
      this.step += 1, this.focusHeading = !0;
      return;
    }
    await this.review();
  }
  async review() {
    if (this.hass === void 0 || this.profile === void 0 || this.busy) return;
    const e = this.generation;
    this.busy = !0, this.errorMessage = "";
    try {
      const t = await fn(
        this.hass,
        this.profile.profile_id,
        this.answers
      );
      if (e !== this.generation) return;
      this.preview = t, this.replace = /* @__PURE__ */ new Set(), this.mode = "review", this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = hi(t));
    } finally {
      this.busy = !1;
    }
  }
  async apply() {
    if (this.hass === void 0 || this.profile === void 0 || this.preview === void 0 || this.busy)
      return;
    const e = this.generation;
    this.busy = !0, this.errorMessage = "";
    try {
      const t = await vn(
        this.hass,
        this.profile.profile_id,
        this.preview.answers,
        [...this.replace]
      );
      if (this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 })), e !== this.generation) return;
      this.data = t, this.showOverview(), this.notice = this.t("orientation.applied"), this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = hi(t));
    } finally {
      this.busy = !1;
    }
  }
  toggleReplace(e, t) {
    const i = new Set(this.replace);
    t ? i.add(e) : i.delete(e), this.replace = i;
  }
  openLevelTest() {
    this.dispatchEvent(
      new CustomEvent("locklearn-open-level-test", { bubbles: !0, composed: !0 })
    );
  }
  answerText(e, t) {
    const i = t[e.id];
    return i === void 0 ? this.t("orientation.skipped") : e.kind === "date" ? ki(i, this.locale()) : this.wording(`orientation.a.${e.id}.${i}`);
  }
  render() {
    return this.data === void 0 ? n`<section class="stack">
        <h1 tabindex="-1">${this.t("nav.learning")}</h1>
        ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>
              <div class="actions">
                <ll-button @click=${() => {
      this.load();
    }}>${this.t("state.retry")}</ll-button>
              </div>` : n`<p>${this.t("common.loading")}</p>`}
      </section>` : n`<section class="stack">
      ${this.mode === "ask" ? this.renderQuestion() : this.mode === "review" ? this.renderReview() : this.renderOverview(this.data)}
      ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
    </section>`;
  }
  renderOverview(e) {
    const t = e.stored;
    return t === null ? n`
        <h1 tabindex="-1">${this.t("nav.learning")}</h1>
        <p>${this.wording("orientation.intro")}</p>
        ${this.canEdit() ? n`<p class="muted">${this.t("orientation.introDetail")}</p>
              <div class="actions">
                <ll-button variant="primary" @click=${() => this.ask(null)}>
                  ${this.t("orientation.start")}
                </ll-button>
              </div>` : n`<p class="muted">${this.t("orientation.readOnly")}</p>`}
      ` : n`
      <h1 tabindex="-1">${this.t("nav.learning")}</h1>
      <p role="status">${this.notice}</p>
      ${t.orientation === null ? l : n`<p>${this.wording(`orientation.name.${t.orientation}`)}</p>`}
      ${t.update_available && this.canEdit() ? n`<ll-card>
            <p>${this.t("orientation.updateAvailable")}</p>
            <div class="actions">
              <ll-button
                @click=${() => {
      this.answers = { ...t.answers }, this.review();
    }}
              >
                ${this.t("orientation.seeUpdate")}
              </ll-button>
            </div>
          </ll-card>` : l}
      ${this.renderExam(e)}
      <ll-card>${Ct(e.questions, t.answers).map((i) => {
      const a = this.wording(`orientation.q.${i.id}`), r = ai(e.settings, i.id).filter(
        (c) => c.used_now
      ), o = i.id in t.answers;
      return n`<div class="entry">
          <div class="row">
            <div>
              <h2>${a}</h2>
              <p class="answer">${this.answerText(i, t.answers)}</p>
            </div>
            ${this.canEdit() ? n`<ll-button variant="quiet" @click=${() => this.ask(i.id)}>
                  ${this.t(o ? "orientation.change" : "orientation.answer")}
                </ll-button>` : l}
          </div>
          ${r.length === 0 ? l : n`<ul>
                ${r.map(
        (c) => n`<li>
                    ${this.describe(c, c.current)}
                    ${c.status === "kept" ? n`<ll-chip tone="active">${this.t("orientation.byHand")}</ll-chip>` : l}
                  </li>`
      )}
              </ul>`}
          ${i.id === "level" && this.canEdit() && ["basics", "comfortable"].includes(t.answers.level ?? "") ? n`<p class="muted">${this.wording("orientation.levelTestHelp")}</p>
                <div class="actions">
                  <ll-button @click=${() => this.openLevelTest()}>
                    ${this.t("orientation.levelTest")}
                  </ll-button>
                </div>` : l}
          ${i.id === "reminder_time" && (t.answers.reminder_time ?? "never") !== "never" ? n`<p class="muted">${this.t("orientation.reminderHelp")}</p>` : l}
        </div>`;
    })}</ll-card>
      ${this.renderSoon(
      this.settingsForLater(e.settings, e.questions, t.answers),
      (i) => n`<li>${this.describe(i, i.current)}</li>`
    )}
      ${this.canEdit() ? n`<div class="actions">
              <ll-button @click=${() => this.ask(null)}>${this.t("orientation.again")}</ll-button>
            </div>
            <p class="muted">${this.t("orientation.progressSafe")}</p>` : n`<p class="muted">${this.t("orientation.readOnly")}</p>`}
    `;
  }
  renderExam(e) {
    const t = e.exam;
    return t === null ? l : n`<ll-card>
      <h2>${this.t("orientation.exam")}</h2>
      <p>
        ${ki(t.date, this.locale())} ·
        ${t.days_remaining === 0 ? this.t("orientation.examPast") : this.t(t.days_remaining === 1 ? "orientation.examDay" : "orientation.examDays").replace("{n}", String(t.days_remaining))}
      </p>
      ${t.tracks.length === 0 ? l : n`<ul>
            ${t.tracks.map(
      (i) => n`<li>
                <strong>${i.name}</strong> :
                ${i.remaining_cards === 0 ? this.t("orientation.examReady") : this.t(i.feasible ? "orientation.examPace" : "orientation.examTooFast").replace("{needed}", String(i.required_new_per_day)).replace("{allowed}", String(i.allowed_new_per_day))}
              </li>`
    )}
          </ul>`}
    </ll-card>`;
  }
  renderQuestion() {
    const e = this.asked(), t = e[this.step];
    if (t === void 0) return l;
    const i = this.answers[t.id], a = this.wording(`orientation.q.${t.id}`);
    return n`
      ${e.length > 1 ? n`<ll-progress
            .value=${this.step + 1}
            .max=${e.length}
            .label=${this.t("orientation.progress").replace("{step}", String(this.step + 1)).replace("{total}", String(e.length))}
          ></ll-progress>` : l}
      <h1 id="question" tabindex="-1">${a}</h1>
      ${t.kind === "date" ? n`<input
            type="date"
            aria-labelledby="question"
            .value=${i ?? ""}
            @input=${(r) => this.setAnswer(t.id, r.target.value)}
          />` : n`<fieldset aria-labelledby="question">
            ${t.options.map(
      (r) => n`<label class="choice">
                <input
                  type="radio"
                  name=${t.id}
                  value=${r}
                  .checked=${r === i}
                  @change=${() => this.setAnswer(t.id, r)}
                />
                <span>${this.wording(`orientation.a.${t.id}.${r}`)}</span>
              </label>`
    )}
          </fieldset>`}
      <div class="actions">
        <ll-button
          variant="primary"
          ?disabled=${i === void 0 || this.busy}
          @click=${() => {
      this.next();
    }}
        >
          ${this.t("orientation.next")}
        </ll-button>
        <ll-button
          ?disabled=${this.busy}
          @click=${() => {
      this.setAnswer(t.id, void 0), this.next();
    }}
        >
          ${this.t("orientation.skip")}
        </ll-button>
        <ll-button variant="quiet" ?disabled=${this.busy} @click=${() => this.back()}>
          ${this.t("orientation.back")}
        </ll-button>
      </div>
      <p class="muted">${this.wording("orientation.skipHelp")}</p>
    `;
  }
  renderReview() {
    const e = this.preview;
    if (e === void 0) return l;
    const t = this.data?.questions ?? [], i = (o) => ai(e.settings, o.id).filter((c) => c.used_now), a = Ct(t, e.answers).filter(
      (o) => i(o).length > 0
    ), r = this.settingsForLater(e.settings, t, e.answers);
    return n`
      <h1 tabindex="-1">${this.t("orientation.reviewTitle")}</h1>
      <p>${this.t("orientation.reviewBody")}</p>
      ${a.length + r.length === 0 ? n`<p>${this.t("orientation.nothing")}</p>` : l}
      ${a.map(
      (o) => n`<ll-card>
          <h2>${this.wording(`orientation.q.${o.id}`)}</h2>
          <p class="answer">${this.answerText(o, e.answers)}</p>
          <ul>
            ${i(o).map((c) => this.renderPlanned(c))}
          </ul>
        </ll-card>`
    )}
      ${this.renderSoon(r, (o) => this.renderPlanned(o))}
      <div class="actions">
        <ll-button variant="primary" ?disabled=${this.busy} @click=${() => {
      this.apply();
    }}>
          ${this.t("orientation.apply")}
        </ll-button>
        <ll-button ?disabled=${this.busy} @click=${() => this.showOverview()}>
          ${this.t("orientation.cancel")}
        </ll-button>
      </div>
      <p class="muted">${this.t("orientation.progressSafe")}</p>
    `;
  }
  renderPlanned(e) {
    const t = this.describe(e, e.value);
    return e.status === "kept" ? n`<li>
        ${this.t("orientation.kept").replace(
      "{value}",
      this.describe(e, e.current)
    )}
        <label>
          <input
            type="checkbox"
            .checked=${this.replace.has(e.key)}
            @change=${(i) => this.toggleReplace(e.key, i.target.checked)}
          />
          <span>${this.t("orientation.replace").replace("{value}", t)}</span>
        </label>
      </li>` : n`<li>
      ${t}
      <span class="muted">
        ${e.status === "unchanged" ? this.t("orientation.unchanged") : e.current === null ? l : this.t("orientation.before").replace(
      "{value}",
      this.describe(e, e.current)
    )}
      </span>
    </li>`;
  }
  /** Choices kept for functions that do not exist yet, told once instead of on every line. */
  settingsForLater(e, t, i) {
    return Ct(t, i).flatMap((a) => ai(e, a.id)).filter((a) => !a.used_now);
  }
  renderSoon(e, t) {
    return e.length === 0 ? l : n`<ll-card>
          <h2>${this.t("orientation.soon")}</h2>
          <p class="muted">${this.t("orientation.soonBody")}</p>
          <ul>
            ${e.map(t)}
          </ul>
        </ll-card>`;
  }
  describe(e, t) {
    return Gl(e.key, t, this.t, this.locale());
  }
};
ls.styles = [
  gt,
  $`
      :host {
        display: block;
        max-width: 720px;
        margin-inline: auto;
        color: var(--ll-text);
        font-family: var(--ll-font-ui);
      }
      h1,
      h2 {
        margin: 0;
        font-family: var(--ll-font-display);
      }
      h1 {
        font-size: var(--ll-text-hero);
        line-height: 1.15;
      }
      h2 {
        font-size: var(--ll-text-title);
      }
      h1:focus {
        outline: none;
      }
      p {
        margin: 0;
        line-height: 1.5;
      }
      .stack {
        display: grid;
        gap: var(--ll-space-4);
      }
      .muted {
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }
      .error {
        color: var(--ll-ko);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ll-space-3);
      }
      fieldset {
        display: grid;
        gap: var(--ll-space-3);
        margin: 0;
        padding: 0;
        border: 0;
      }
      .choice {
        display: flex;
        align-items: center;
        gap: var(--ll-space-3);
        min-height: 56px;
        padding: var(--ll-space-2) var(--ll-space-4);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        background: var(--ll-surface);
        cursor: pointer;
      }
      .choice:has(input:checked) {
        border-color: var(--ll-lamp-text);
        background: var(--ll-raised);
      }
      input[type="radio"],
      input[type="checkbox"] {
        flex: none;
        width: 20px;
        height: 20px;
        accent-color: var(--ll-lamp);
      }
      input[type="date"] {
        box-sizing: border-box;
        width: 100%;
        min-height: 52px;
        padding: var(--ll-space-2) var(--ll-space-4);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: var(--ll-surface);
        font: inherit;
      }
      .row {
        display: flex;
        align-items: start;
        justify-content: space-between;
        gap: var(--ll-space-3);
      }
      .row > div {
        min-width: 0;
      }
      .row > ll-button {
        flex: none;
      }
      ll-card .muted,
      ll-card .actions {
        margin-top: var(--ll-space-3);
      }
      .answer {
        margin-top: var(--ll-space-1);
        font-weight: 700;
      }
      .entry + .entry {
        margin-top: var(--ll-space-4);
        padding-top: var(--ll-space-4);
        border-top: 1px solid var(--ll-line);
      }
      .entry h2 {
        color: var(--ll-muted);
        font-family: var(--ll-font-ui);
        font-size: var(--ll-text-small);
        font-weight: 400;
      }
      .entry ul {
        margin-top: var(--ll-space-2);
        color: var(--ll-muted);
        font-size: var(--ll-text-small);
      }
      li::first-letter {
        text-transform: uppercase;
      }
      .entry .muted,
      .entry .actions {
        margin-top: var(--ll-space-2);
      }
      ul {
        display: grid;
        gap: var(--ll-space-2);
        margin: var(--ll-space-3) 0 0;
        padding: 0;
        list-style: none;
      }
      li {
        line-height: 1.5;
      }
      li label {
        display: flex;
        align-items: center;
        gap: var(--ll-space-2);
        min-height: 44px;
      }
    `
];
let K = ls;
ne([
  m({ attribute: !1 })
], K.prototype, "hass");
ne([
  m({ attribute: !1 })
], K.prototype, "profile");
ne([
  u()
], K.prototype, "data");
ne([
  u()
], K.prototype, "mode");
ne([
  u()
], K.prototype, "answers");
ne([
  u()
], K.prototype, "step");
ne([
  u()
], K.prototype, "only");
ne([
  u()
], K.prototype, "preview");
ne([
  u()
], K.prototype, "replace");
ne([
  u()
], K.prototype, "busy");
ne([
  u()
], K.prototype, "errorMessage");
ne([
  u()
], K.prototype, "notice");
globalThis.customElements !== void 0 && customElements.get("locklearn-orientation-view") === void 0 && customElements.define("locklearn-orientation-view", K);
const _r = [
  { route: "home", labelKey: "nav.home", icon: "home" },
  { route: "learn", labelKey: "nav.learn", icon: "learn" },
  { route: "quiz", labelKey: "nav.review", icon: "review" },
  { route: "play", labelKey: "nav.play", icon: "play" },
  { route: "stats", labelKey: "nav.progress", icon: "progress" }
], xr = [
  { route: "quiz", labelKey: "nav.quiz" },
  { route: "exam", labelKey: "nav.exam" },
  { route: "draw", labelKey: "nav.draw" }
], ma = [
  { route: "learning", labelKey: "nav.learning" },
  { route: "profiles", labelKey: "nav.profiles" },
  { route: "tracks", labelKey: "nav.tracks" },
  { route: "packs", labelKey: "nav.packs" },
  { route: "sources", labelKey: "nav.sources" }
], Fc = [
  { route: "settings", labelKey: "nav.settings" }
];
function jc(s) {
  return s.length === 0 ? [] : _r;
}
function Sr(s) {
  return s.length === 0 ? [] : s.some((e) => e.role === "owner") ? [...ma, ...Fc] : ma;
}
function Ti(s) {
  return xr.some((e) => e.route === s) ? "quiz" : _r.some((e) => e.route === s) ? s : null;
}
function _t(s, e) {
  return e.length === 0 ? !1 : Ti(s) !== null || Sr(e).some((t) => t.route === s);
}
const Ar = ["auto", "light", "dark"], qi = "locklearn:color-scheme";
function Tr(s) {
  return Ar.find((e) => e === s) ?? "auto";
}
function Bc() {
  try {
    return Tr(globalThis.localStorage?.getItem(qi));
  } catch {
    return "auto";
  }
}
function Hc(s) {
  try {
    s === "auto" ? globalThis.localStorage?.removeItem(qi) : globalThis.localStorage?.setItem(qi, s);
  } catch {
  }
}
function ga(s, e) {
  e === "auto" ? delete s.dataset.scheme : s.dataset.scheme = e;
}
function Wc(s, e) {
  return e === void 0 || e.kioskMode === !0 ? !1 : s === !0 || e.dockedSidebar === "always_hidden";
}
function Kc(s) {
  s.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 }));
}
const it = {
  ground: "#dfe9eb",
  surface: "#eff5f5",
  raised: "#ffffff",
  line: "#bfcfd3",
  edge: "#66808b",
  text: "#0b1f28",
  muted: "#46606b",
  lamp: "#ffb84d",
  "on-lamp": "#1f1503",
  "lamp-text": "#7f4c00",
  glyph: "#0b1f28",
  tick: "#bd6e00",
  "tick-off": "#b4c6cb",
  ok: "#0b6540",
  "ok-bg": "#d3eedf",
  ko: "#a8301c",
  "ko-bg": "#fadfd9",
  scrim: "rgb(11 31 40 / 45%)",
  shadow: "0 12px 36px rgb(11 31 40 / 20%)",
  "lit-edge": "#ffffff",
  "lit-top": "#ffffff",
  "lit-shadow": "0 14px 54px rgb(11 31 40 / 20%)",
  // Card states in charts, checked for colour blindness in this order.
  "srs-new": "#8fa4ac",
  "srs-learning": "#2f68cf",
  "srs-review": "#14876a",
  "srs-relearning": "#cf4a35",
  "srs-leech": "#8e44ad"
}, fa = {
  ground: "#08141b",
  surface: "#0f1f29",
  raised: "#182c38",
  line: "#26404f",
  edge: "#62808e",
  text: "#e8f0f3",
  muted: "#9db2bc",
  lamp: "#ffc267",
  "on-lamp": "#1f1503",
  "lamp-text": "#ffc267",
  glyph: "#ffeac9",
  tick: "#ffc267",
  "tick-off": "#2b4555",
  ok: "#7adda8",
  "ok-bg": "#12352f",
  ko: "#ff9c8a",
  "ko-bg": "#3a2427",
  scrim: "rgb(0 0 0 / 60%)",
  shadow: "0 12px 36px rgb(0 0 0 / 45%)",
  "lit-edge": "#7c6844",
  "lit-top": "#2c3a3e",
  "lit-shadow": "0 14px 54px rgb(255 194 103 / 15%)",
  "srs-new": "#55707e",
  "srs-learning": "#5c92ee",
  "srs-review": "#2fa98c",
  "srs-relearning": "#e8705c",
  "srs-leech": "#b57be0"
};
function pi(s, e) {
  const t = Object.entries(e).map(([i, a]) => `--ll-${i}: ${a};`);
  return Ei(`color-scheme: ${s}; ${t.join(" ")}`);
}
const Vc = $`
  :host {
    ${pi("light", it)}
    --ll-font-ui: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif;
    --ll-font-display: "LockLearn Display", var(--ll-font-ui);
    --ll-text-hero: 2.125rem;
    --ll-text-title: 1.5rem;
    --ll-text-lead: 1.125rem;
    --ll-text-body: 1rem;
    --ll-text-small: 0.875rem;
    --ll-text-tiny: 0.78125rem;
    --ll-space-1: 4px;
    --ll-space-2: 8px;
    --ll-space-3: 12px;
    --ll-space-4: 16px;
    --ll-space-5: 24px;
    --ll-space-6: 32px;
    --ll-radius-control: 12px;
    --ll-radius-card: 18px;
    --ll-radius-lit: 28px;
    --ll-radius-pill: 99px;
    --ll-motion-fast: 180ms;
    --ll-motion-enter: 280ms;
    --ll-motion-reward: 700ms;
    --ll-motion-flight: 900ms;
    --ll-motion-party: 2600ms;
    --ll-press-scale: 0.98;
    --ll-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    --ll-focus-width: 3px;
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([data-scheme="light"])) {
      ${pi("dark", fa)}
    }
  }

  :host([data-scheme="dark"]) {
    ${pi("dark", fa)}
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --ll-motion-fast: 0ms;
      --ll-motion-enter: 0ms;
      --ll-motion-reward: 0ms;
      --ll-motion-flight: 0ms;
      --ll-motion-party: 0ms;
      --ll-press-scale: 1;
    }
  }
`;
function Gc(s) {
  return {
    mine: s.filter((e) => e.role === "owner"),
    shared: s.filter((e) => e.role !== "owner")
  };
}
function va(s, e) {
  const t = e.personal_profile?.profile_id;
  if (t !== void 0 && s.some((a) => a.profile_id === t))
    return t;
  const i = s.find((a) => a.role === "owner");
  return i !== void 0 ? i.profile_id : s[0]?.profile_id ?? null;
}
function Qc(s) {
  if (s === void 0) return { kind: "define" };
  const e = typeof s.locklearnFrontendProtocol == "number" ? s.locklearnFrontendProtocol : null;
  return e === $e ? { kind: "reuse" } : {
    kind: "reload",
    existingProtocol: e,
    frontendProtocol: $e
  };
}
function Yc(s, e, t) {
  return !s && e && t;
}
const Jc = 600;
class Zc {
  constructor() {
    this.pending = 0, this.generation = 0, this.tracked = /* @__PURE__ */ new WeakMap();
  }
  /** The same connection, with its commands counted. One result per `hass` object. */
  track(e) {
    if (e === void 0) return;
    let t = this.tracked.get(e);
    return t === void 0 && (t = Object.create(e, {
      callWS: {
        value: async (i) => {
          this.pending += 1;
          try {
            return await e.callWS(i);
          } finally {
            this.pending -= 1;
          }
        }
      }
    }), this.tracked.set(e, t)), t;
  }
  /** Calls `done` once nothing is awaited any more; a later call replaces this one. */
  wait(e, t = Xc, i = () => performance.now()) {
    const a = ++this.generation, r = i() + Jc;
    let o = 0;
    const c = () => {
      a === this.generation && (o = this.pending === 0 ? o + 1 : 0, o >= 2 || i() >= r ? e() : t(c));
    };
    t(c);
  }
}
function Xc(s) {
  typeof requestAnimationFrame > "u" || document.hidden ? setTimeout(s, 16) : requestAnimationFrame(s);
}
var ed = Object.defineProperty, T = (s, e, t, i) => {
  for (var a = void 0, r = s.length - 1, o; r >= 0; r--)
    (o = s[r]) && (a = o(e, t, a) || a);
  return a && ed(e, t, a), a;
};
const ba = 960, ya = "locklearn-hard-reload-required";
async function td(s, e) {
  let t;
  try {
    return await Promise.race([
      s,
      new Promise((i, a) => {
        t = globalThis.setTimeout(
          () => a(new Error("LockLearn initial load timed out")),
          e
        );
      })
    ]);
  } finally {
    t !== void 0 && globalThis.clearTimeout(t);
  }
}
const Lt = class Lt extends k {
  constructor() {
    super(...arguments), this.status = "loading", this.activeRoute = ii(
      globalThis.location?.pathname ?? "/locklearn"
    ), this.profiles = [], this.selectedProfileId = null, this.dashboardLoading = !1, this.dashboardError = "", this.errorMessage = "", this.managementDirty = !1, this.navigationSaving = !1, this.loadFailures = 0, this.diagnosticNotice = "", this.narrow = !1, this.wide = !1, this.manageOpen = !1, this.levelTest = !1, this.sessionActive = !1, this.schemePreference = Bc(), this.online = globalThis.navigator?.onLine ?? !0, this.settling = !1, this.settler = new Zc(), this.loadGeneration = 0, this.dashboardGeneration = 0, this.initialLoadStarted = !1, this.sizeObserver = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(([e]) => {
      this.wide = e.contentRect.width >= ba;
    }), this.handlePopState = () => {
      const e = ii(globalThis.location?.pathname ?? "/locklearn"), t = _t(e, this.profiles) ? e : "home";
      if (this.managementDirty && t !== this.activeRoute) {
        this.pendingNavigation = { kind: "route", route: t }, globalThis.history?.replaceState({}, "", pr(this.activeRoute)), this.requestUpdate();
        return;
      }
      this.levelTest = !1, t === "home" && this.activeRoute !== "home" && this.loadDashboard(), this.activeRoute = t;
    }, this.handleBeforeUnload = (e) => {
      this.managementDirty && (e.preventDefault(), e.returnValue = "");
    }, this.selectScheme = (e) => {
      this.schemePreference = Tr(e.target.value), Hc(this.schemePreference), ga(this, this.schemePreference);
    }, this.handleConnectivity = () => {
      this.online = globalThis.navigator?.onLine ?? !0;
    }, this.openLevelTest = () => {
      this.selectRoute("learn"), this.levelTest = !0;
    };
  }
  connectedCallback() {
    super.connectedCallback(), nn(), this.scrollRestoration = globalThis.history?.scrollRestoration, this.scrollRestoration !== void 0 && (globalThis.history.scrollRestoration = "manual"), this.wide = this.getBoundingClientRect().width >= ba, this.sizeObserver?.observe(this), ga(this, this.schemePreference), globalThis.addEventListener?.("popstate", this.handlePopState), globalThis.addEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.addEventListener?.("online", this.handleConnectivity), globalThis.addEventListener?.("offline", this.handleConnectivity);
  }
  disconnectedCallback() {
    this.scrollRestoration !== void 0 && (globalThis.history.scrollRestoration = this.scrollRestoration), globalThis.removeEventListener?.("popstate", this.handlePopState), globalThis.removeEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.removeEventListener?.("online", this.handleConnectivity), globalThis.removeEventListener?.("offline", this.handleConnectivity), this.sizeObserver?.disconnect(), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("hass") && en(this.hass), e.has("activeRoute") && (this.sessionActive = !1), this.status === "ready" && ["status", "activeRoute", "selectedProfileId"].some((t) => e.has(t)) && (this.settling = !0, this.settler.wait(() => this.settling = !1));
  }
  updated(e) {
    (e.has("activeRoute") && e.get("activeRoute") !== void 0 || e.has("sessionActive") && e.get("sessionActive") !== void 0) && yr(this), Yc(
      this.initialLoadStarted,
      e.has("hass"),
      this.hass !== void 0
    ) && (this.initialLoadStarted = !0, this.load());
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return Bt(e);
  }
  t(e) {
    return N(this.locale(), e);
  }
  async load() {
    if (this.hass === void 0) return;
    const e = ++this.loadGeneration;
    this.status = "loading", this.errorMessage = "";
    try {
      const { bootstrapState: t, profiles: i } = await td((async () => {
        const r = await pn(this.hass), o = await As(this.hass);
        return { bootstrapState: r, profiles: o };
      })(), 1e4);
      if (e !== this.loadGeneration) return;
      this.bootstrapState = t, this.profiles = i, this.selectedProfileId = va(i, t);
      const a = ii(globalThis.location?.pathname ?? t.panel_path);
      this.activeRoute = _t(a, i) ? a : "home", this.status = "ready", this.loadFailures = 0, this.diagnosticNotice = "", this.loadDashboard();
    } catch (t) {
      if (e !== this.loadGeneration) return;
      if (t instanceof Ma) {
        this.bootstrapState = {
          frontend_protocol: t.backendProtocol,
          backend_version: t.backendVersion,
          panel_path: "/locklearn",
          authenticated_user_id: "",
          is_admin: !1,
          personal_profile: null
        }, this.status = "protocol-mismatch";
        return;
      }
      this.errorMessage = t instanceof Error ? t.message : String(t), this.loadFailures += 1, this.status = "error";
    }
  }
  selectRoute(e) {
    if (!(!_t(e, this.profiles) || e === this.activeRoute)) {
      if (this.managementDirty) {
        this.pendingNavigation = { kind: "route", route: e };
        return;
      }
      this.applyNavigation({ kind: "route", route: e });
    }
  }
  selectProfile(e) {
    const t = e.currentTarget;
    if (!(t instanceof HTMLSelectElement)) return;
    const i = t.value;
    if (!(!this.profiles.some((a) => a.profile_id === i) || i === this.selectedProfileId)) {
      if (this.managementDirty) {
        this.pendingNavigation = { kind: "profile", profileId: i }, this.requestUpdate();
        return;
      }
      this.applyNavigation({ kind: "profile", profileId: i });
    }
  }
  applyNavigation(e) {
    if (this.levelTest = !1, e.kind === "route") {
      this.activeRoute = e.route, te(e.route);
      return;
    }
    this.selectedProfileId = e.profileId, this.handoffSession = void 0, this.loadDashboard();
  }
  inviteKey(e) {
    return `locklearn:orientation-invite:${e}`;
  }
  dismissInvite(e) {
    try {
      globalThis.localStorage?.setItem(this.inviteKey(e), "later");
    } catch {
    }
    this.requestUpdate();
  }
  isInviteDismissed(e) {
    try {
      return globalThis.localStorage?.getItem(this.inviteKey(e)) === "later";
    } catch {
      return !1;
    }
  }
  /** An invitation, never a forced questionnaire (ADR-0062). */
  renderOrientationInvite() {
    const e = this.profiles.find((i) => i.profile_id === this.selectedProfileId);
    if (e === void 0 || !Ql(e) || this.isInviteDismissed(e.profile_id))
      return l;
    const t = e.preset === "child";
    return n`<ll-card class="invite">
      <h2>${this.t(Nt("orientation.inviteTitle", t))}</h2>
      <p>${this.t(Nt("orientation.intro", t))}</p>
      <div class="play-actions">
        <ll-button @click=${() => this.selectRoute("learning")}>
          ${this.t("orientation.start")}
        </ll-button>
        <ll-button variant="quiet" @click=${() => this.dismissInvite(e.profile_id)}>
          ${this.t("orientation.notNow")}
        </ll-button>
      </div>
    </ll-card>`;
  }
  handleManagementDirty(e) {
    this.managementDirty = !!e.detail?.dirty;
  }
  managementView() {
    return this.renderRoot.querySelector(
      "locklearn-management-view"
    );
  }
  async saveAndNavigate() {
    const e = this.pendingNavigation, t = this.managementView();
    if (!(e === void 0 || t === null)) {
      this.navigationSaving = !0;
      try {
        if (!await t.saveDirtyScopes()) return;
        this.managementDirty = !1, this.pendingNavigation = void 0, this.applyNavigation(e);
      } finally {
        this.navigationSaving = !1;
      }
    }
  }
  discardAndNavigate() {
    const e = this.pendingNavigation;
    e !== void 0 && (this.managementView()?.discardDirtyScopes(), this.managementDirty = !1, this.pendingNavigation = void 0, this.applyNavigation(e));
  }
  stayOnDirtyForm() {
    this.pendingNavigation = void 0, this.requestUpdate();
  }
  openTargetedSession(e) {
    const t = e.detail?.session;
    if (t === void 0 || this.selectedProfileId === null || t.profile_id !== this.selectedProfileId)
      return;
    this.handoffSession = t;
    const i = ["quiz", "calibration"].includes(t.type) ? "quiz" : "learn";
    this.activeRoute = i, te(i);
  }
  setSessionActive(e) {
    this.sessionActive = !!e.detail?.active;
  }
  clearSessionHandoff() {
    this.handoffSession = void 0;
  }
  async refreshManagement() {
    if (this.hass !== void 0)
      try {
        const e = await As(this.hass), t = this.selectedProfileId;
        this.profiles = e, this.selectedProfileId = t !== null && e.some((i) => i.profile_id === t) ? t : this.bootstrapState === void 0 ? e[0]?.profile_id ?? null : va(e, this.bootstrapState), _t(this.activeRoute, e) || (this.activeRoute = "home", te("home")), await this.loadDashboard();
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      }
  }
  async loadDashboard() {
    if (this.hass === void 0 || this.selectedProfileId === null) {
      this.dashboard = void 0, this.dashboardError = "";
      return;
    }
    const e = ++this.dashboardGeneration;
    this.dashboardLoading = !0, this.dashboardError = "";
    try {
      const t = await Wn(this.settler.track(this.hass), this.selectedProfileId);
      if (e !== this.dashboardGeneration) return;
      this.dashboard = t;
    } catch (t) {
      if (e !== this.dashboardGeneration) return;
      this.dashboard = void 0, this.dashboardError = t instanceof Error ? t.message : String(t);
    } finally {
      e === this.dashboardGeneration && (this.dashboardLoading = !1);
    }
  }
  async copyDiagnostic() {
    const e = [
      `LockLearn frontend protocol: ${$e}`,
      `route: ${this.activeRoute}`,
      `online: ${this.online}`,
      `failures: ${this.loadFailures}`,
      `error: ${this.errorMessage}`
    ].join(`
`);
    try {
      await globalThis.navigator?.clipboard?.writeText(e), this.diagnosticNotice = this.t("state.diagnosticCopied");
    } catch {
      this.diagnosticNotice = e;
    }
  }
  goHome() {
    globalThis.location?.assign("/");
  }
  hardReload() {
    globalThis.location?.reload();
  }
  render() {
    const e = this.settler.track(this.hass);
    if (this.status === "loading")
      return this.renderState(this.t("state.loading"));
    if (this.status === "protocol-mismatch")
      return n`
        <main>
          <section class="state-card" role="alert">
            <h1>${this.t("state.protocol.title")}</h1>
            <p>${this.t("state.protocol.body")}</p>
            <button class="primary-button" @click=${this.hardReload}>
              ${this.t("state.protocol.reload")}
            </button>
            <div class="meta">
              frontend protocol ${$e} · backend protocol
              ${this.bootstrapState?.frontend_protocol ?? "?"} · backend
              ${this.bootstrapState?.backend_version ?? "?"}
            </div>
          </section>
        </main>
      `;
    if (this.status === "error")
      return n`
        <main>
          <section class="state-card" role="alert">
            <h1>${this.t("state.error")}</h1>
            <p>${this.errorMessage}</p>
            <div class="guard-actions">
              <button class="primary-button" @click=${() => {
        this.load();
      }}>
                ${this.t("state.retry")}
              </button>
              <button @click=${this.goHome}>${this.t("state.home")}</button>
              ${this.loadFailures >= 3 ? n`<button @click=${() => {
        this.copyDiagnostic();
      }}>
                    ${this.t("state.copyDiagnostic")}
                  </button>` : l}
            </div>
            ${this.diagnosticNotice ? n`<p class="meta" role="status">${this.diagnosticNotice}</p>` : l}
          </section>
        </main>
      `;
    const t = jc(this.profiles), i = t.length === 0 ? l : n`<ll-nav
          ?wide=${this.wide}
          .label=${this.t("nav.main")}
          .current=${Ti(this.activeRoute) ?? ""}
          .items=${t.map((a) => ({
      id: a.route,
      label: this.t(a.labelKey),
      icon: D[a.icon]
    }))}
          @ll-navigate=${(a) => this.selectRoute(a.detail.id)}
        ></ll-nav>`;
    return n`
      <div class="shell ${this.wide ? "wide" : "narrow"} ${this.sessionActive ? "in-session" : ""}">
        <header>
          ${Wc(this.narrow, this.hass) ? n`<button
                class="bar-button"
                aria-label=${this.t("nav.haMenu")}
                @click=${() => Kc(this)}
              >
                ${D.menu}
              </button>` : l}
          ${this.wide ? n`<div class="brand">${this.t("app.title")}</div>${i}` : l}
          ${this.renderProfileSelect()}
          <button
            class="bar-button"
            aria-haspopup="dialog"
            aria-label=${this.t("nav.manage")}
            @click=${() => this.manageOpen = !0}
          >
            ${D.manage}${this.wide ? n`<span>${this.t("nav.manage")}</span>` : l}
          </button>
        </header>
        ${this.online ? l : n`<div class="connection-banner" role="status">${this.t("state.offline")}</div>`}
        ${this.activateUpdate === void 0 || this.sessionActive || this.managementDirty ? l : n`<div class="update-banner" role="status">
              <span>${this.t("app.updateReady")}</span>
              <ll-button @click=${this.activateUpdate}>${this.t("app.updateNow")}</ll-button>
            </div>`}
        <main
          class=${this.settling ? "settling" : ""}
          @locklearn-session-active=${this.setSessionActive}
          @locklearn-session-left=${() => {
      this.loadDashboard();
    }}
        >
          ${this.renderReviewModes()}
          ${this.profiles.length === 0 ? n`<locklearn-management-view
                .hass=${e}
                .profile=${void 0}
                .route=${"profiles"}
                @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
              ></locklearn-management-view>` : this.activeRoute === "home" ? this.renderHome() : this.activeRoute === "learn" ? n`<locklearn-learn-view
                    .hass=${e}
                    .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                    .dashboard=${this.dashboard}
                    .externalSession=${this.handoffSession}
                    .levelTest=${this.levelTest}
                    @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                    @locklearn-open-session=${this.openTargetedSession}
                  ></locklearn-learn-view>` : this.activeRoute === "quiz" ? n`<locklearn-quiz-view
                      .hass=${e}
                      .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                      .dashboard=${this.dashboard}
                      .externalSession=${this.handoffSession}
                      @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                      @locklearn-open-session=${this.openTargetedSession}
                    ></locklearn-quiz-view>` : this.activeRoute === "exam" ? n`<locklearn-exam-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.dashboard}
                      ></locklearn-exam-view>` : this.activeRoute === "draw" ? n`<locklearn-draw-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.dashboard}
                      ></locklearn-draw-view>` : this.activeRoute === "stats" ? n`<locklearn-stats-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                        @locklearn-open-session=${this.openTargetedSession}
                      ></locklearn-stats-view>` : this.activeRoute === "learning" ? n`<locklearn-orientation-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                        @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
                        @locklearn-open-level-test=${this.openLevelTest}
                      ></locklearn-orientation-view>` : this.activeRoute === "sources" ? n`<locklearn-dataset-view
                        .hass=${e}
                        .admin=${this.bootstrapState?.is_admin ?? !1}
                        @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
                      ></locklearn-dataset-view>` : ["profiles", "tracks", "packs", "settings"].includes(this.activeRoute) ? n`<locklearn-management-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                        .route=${this.activeRoute}
                        @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
                        @locklearn-dirty-state-changed=${this.handleManagementDirty}
                        @locklearn-open-learning=${() => this.selectRoute("learning")}
                      ></locklearn-management-view>` : n`<locklearn-play-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (a) => a.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.dashboard}
                        @locklearn-open-session=${this.openTargetedSession}
                      ></locklearn-play-view>`}
        </main>
        ${this.wide || this.sessionActive ? l : i}
        ${this.renderManageSheet()}
        ${this.pendingNavigation === void 0 ? l : n`<div class="guard-backdrop">
              <section
                class="guard-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="unsaved-title"
              >
                <h2 id="unsaved-title">${this.t("form.navigationTitle")}</h2>
                <p>${this.t("form.navigationBody")}</p>
                <div class="guard-actions">
                  <button
                    class="primary-button"
                    @click=${() => {
      this.saveAndNavigate();
    }}
                    ?disabled=${this.navigationSaving}
                  >
                    ${this.navigationSaving ? this.t("form.saving") : this.t("form.saveAndLeave")}
                  </button>
                  <button
                    @click=${this.discardAndNavigate}
                    ?disabled=${this.navigationSaving}
                  >
                    ${this.t("form.leaveWithoutSaving")}
                  </button>
                  <button
                    @click=${this.stayOnDirtyForm}
                    ?disabled=${this.navigationSaving}
                  >
                    ${this.t("form.stay")}
                  </button>
                </div>
              </section>
            </div>`}
      </div>
    `;
  }
  renderHome() {
    const e = this.settler.track(this.hass);
    return this.dashboardLoading && this.dashboard?.profile.profile_id !== this.selectedProfileId ? n`<section class="page"><p>${this.t("dashboard.loading")}</p></section>` : this.dashboardError ? n`<section class="page" role="alert">
        <h1>${this.t("dashboard.error")}</h1>
        <p>${this.dashboardError}</p>
      </section>` : this.dashboard === void 0 ? n`<section class="page"><p>${this.t("dashboard.noTracks")}</p></section>` : n`<locklearn-home-view
      .hass=${e}
      .profile=${this.profiles.find((t) => t.profile_id === this.selectedProfileId)}
      .dashboard=${this.dashboard}
      @locklearn-open-session=${this.openTargetedSession}
      >${this.renderOrientationInvite()}</locklearn-home-view
    >`;
  }
  renderState(e) {
    return n`<main><section class="state-card"><p>${e}</p></section></main>`;
  }
  renderProfileSelect() {
    if (this.profiles.length === 0) return l;
    const e = Gc(this.profiles), t = (i, a) => i.length === 0 ? l : n`<optgroup label=${a}>
            ${i.map(
      (r) => n`<option
                value=${r.profile_id}
                ?selected=${r.profile_id === this.selectedProfileId}
              >${r.name}</option>`
    )}
          </optgroup>`;
    return n`<select
      class="profile-select"
      aria-label=${this.t("profile.select")}
      .value=${this.selectedProfileId ?? ""}
      @change=${this.selectProfile}
    >
      ${t(e.mine, this.t("profile.mine"))}
      ${t(e.shared, this.t("profile.shared"))}
    </select>`;
  }
  renderReviewModes() {
    return this.profiles.length === 0 || Ti(this.activeRoute) !== "quiz" || this.sessionActive ? l : n`<nav class="review-modes" aria-label=${this.t("nav.reviewModes")}>
      ${xr.map((e) => this.renderRouteButton(e))}
    </nav>`;
  }
  renderRouteButton(e) {
    return n`<button
      aria-current=${this.activeRoute === e.route ? "page" : l}
      @click=${() => {
      this.manageOpen = !1, this.selectRoute(e.route);
    }}
    >
      ${this.t(e.labelKey)}
    </button>`;
  }
  renderManageSheet() {
    return n`<ll-sheet
      .heading=${this.t("nav.manage")}
      .closeLabel=${this.t("common.close")}
      ?open=${this.manageOpen}
      @ll-close=${() => this.manageOpen = !1}
    >
      <ul class="manage-list">
        ${Sr(this.profiles).map(
      (e) => n`<li>${this.renderRouteButton(e)}</li>`
    )}
      </ul>
      <label class="scheme-choice">
        <span>${this.t("scheme.label")}</span>
        <select @change=${this.selectScheme}>
          ${Ar.map(
      (e) => n`<option value=${e} ?selected=${e === this.schemePreference}>
                ${this.t(`scheme.${e}`)}
              </option>`
    )}
        </select>
      </label>
      ${this.hass?.signOut === void 0 ? l : n`<div class="sign-out">
            <ll-button variant="quiet" @click=${() => {
      this.hass?.signOut?.();
    }}>
              ${this.t("app.signOut")}
            </ll-button>
          </div>`}
    </ll-sheet>`;
  }
};
Lt.locklearnFrontendProtocol = $e, Lt.styles = $`
    ${Vc}
    ${gt}
    :host {
      display: block;
      min-height: 100%;
      box-sizing: border-box;
      color: var(--ll-text);
      background: var(--ll-ground);
      font-family: var(--ll-font-ui);
    }

    .shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto 1fr;
    }

    .shell.narrow {
      --ll-bottom-inset: calc(61px + max(8px, env(safe-area-inset-bottom)));
      grid-template-rows: auto 1fr auto;
    }

    .shell.narrow.in-session {
      --ll-bottom-inset: 0px;
    }

    header {
      position: sticky;
      top: 0;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: var(--ll-space-3);
      min-height: 64px;
      padding: 0 var(--ll-space-5);
      border-bottom: 1px solid var(--ll-line);
      background: var(--ll-surface);
    }

    .narrow header {
      min-height: 56px;
      padding: 0 var(--ll-space-3);
    }

    .brand {
      font: 700 1.15rem/1.2 var(--ll-font-display);
      white-space: nowrap;
    }

    header ll-nav {
      align-self: flex-start;
      margin-inline: auto;
    }

    .narrow > ll-nav {
      position: sticky;
      bottom: 0;
      z-index: 1;
    }

    .profile-select {
      flex: 0 1 220px;
      min-width: 0;
      margin-inline-end: auto;
    }

    header ll-nav ~ .profile-select {
      margin-inline-end: 0;
    }

    select {
      min-height: 44px;
      padding: 7px 28px 7px 12px;
      border: 1px solid var(--ll-edge);
      border-radius: var(--ll-radius-control);
      color: var(--ll-text);
      background: var(--ll-raised);
      font: inherit;
    }

    .bar-button {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: var(--ll-space-2);
      min-width: 44px;
      min-height: 44px;
      padding: 0 10px;
      border: 0;
      border-radius: var(--ll-radius-control);
      color: var(--ll-muted);
      background: transparent;
      cursor: pointer;
    }

    .bar-button:hover {
      color: var(--ll-text);
      background: var(--ll-raised);
    }

    .manage-list {
      display: grid;
      gap: var(--ll-space-1);
      margin: var(--ll-space-4) 0;
      padding: 0;
      list-style: none;
    }

    .manage-list button {
      width: 100%;
      min-height: 52px;
      padding: 0 var(--ll-space-4);
      border: 1px solid transparent;
      border-radius: var(--ll-radius-control);
      color: var(--ll-text);
      background: transparent;
      text-align: start;
      cursor: pointer;
    }

    .manage-list button:hover {
      background: var(--ll-raised);
    }

    .manage-list button[aria-current] {
      border-color: var(--ll-edge);
      background: var(--ll-raised);
      color: var(--ll-lamp-text);
      font-weight: 700;
    }

    .scheme-choice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ll-space-4);
      padding: var(--ll-space-4) var(--ll-space-4) 0;
      border-top: 1px solid var(--ll-line);
    }

    .review-modes {
      box-sizing: border-box;
      width: 100%;
      max-width: 720px;
      margin-inline: auto;
      display: flex;
      gap: var(--ll-space-2);
      margin-bottom: var(--ll-space-4);
    }

    .review-modes button {
      min-height: 44px;
      padding: 0 var(--ll-space-4);
      border: 1px solid var(--ll-edge);
      border-radius: var(--ll-radius-pill);
      color: var(--ll-muted);
      background: transparent;
      cursor: pointer;
    }

    .review-modes button[aria-current] {
      color: var(--ll-lamp-text);
      background: var(--ll-raised);
      font-weight: 700;
    }

    .play-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ll-space-3);
    }

    button {
      font: inherit;
    }

    .primary-button {
      border: 0;
      border-radius: 8px;
      cursor: pointer;
    }

    main {
      width: min(1100px, calc(100% - 32px));
      margin: 0 auto;
      padding: 28px 0 48px;
      box-sizing: border-box;
    }

    /* A new screen appears once, when its first answers are there: nothing moves. */
    main > * {
      transition: opacity var(--ll-motion-fast) ease-out;
    }

    main.settling > :not(.review-modes) {
      opacity: 0;
      transition: none;
    }

    .state-card,
    .page {
      padding: 24px;
      border-radius: 12px;
      background: var(--ll-surface);
      box-shadow: none;
    }

    .state-card {
      max-width: 680px;
      margin: 48px auto 0;
    }

    .guard-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: grid;
      place-items: center;
      padding: 20px;
      background: var(--ll-scrim);
    }

    .guard-dialog {
      width: min(520px, 100%);
      padding: 20px;
      border-radius: 14px;
      background: var(--ll-surface);
      color: var(--ll-text);
      box-shadow: var(--ll-shadow);
    }

    .guard-dialog h2 { margin-top: 0; }

    .connection-banner {
      position: sticky;
      top: 56px;
      z-index: 2;
      padding: 8px 16px;
      text-align: center;
      background: var(--ll-ko-bg);
      color: var(--ll-text);
    }
    .update-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--ll-space-3);
      padding: var(--ll-space-2) var(--ll-space-4);
      border-bottom: 1px solid var(--ll-line);
      background: var(--ll-raised);
    }
    .sign-out {
      margin-top: var(--ll-space-4);
      padding: var(--ll-space-4) var(--ll-space-4) 0;
      border-top: 1px solid var(--ll-line);
    }
    .guard-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
    .guard-actions button { min-height: 44px; padding: 9px 12px; }

    .invite h2 {
      margin: 0;
    }

    .state-card h1,
    .page h1 {
      margin-top: 0;
    }

    .state-card p,
    .page p {
      color: var(--ll-muted);
      line-height: 1.5;
    }

    .primary-button {
      margin-top: 8px;
      padding: 10px 14px;
      color: var(--ll-on-lamp);
      background: var(--ll-lamp);
    }

    .meta {
      margin-top: 18px;
      font-size: 0.85rem;
      color: var(--ll-muted);
    }

    .narrow main {
      width: min(100% - 24px, 1100px);
      padding-top: 18px;
    }
  `;
let x = Lt;
T([
  m({ attribute: !1 })
], x.prototype, "hass");
T([
  m({ attribute: !1 })
], x.prototype, "activateUpdate");
T([
  u()
], x.prototype, "status");
T([
  u()
], x.prototype, "activeRoute");
T([
  u()
], x.prototype, "bootstrapState");
T([
  u()
], x.prototype, "profiles");
T([
  u()
], x.prototype, "selectedProfileId");
T([
  u()
], x.prototype, "dashboard");
T([
  u()
], x.prototype, "dashboardLoading");
T([
  u()
], x.prototype, "dashboardError");
T([
  u()
], x.prototype, "errorMessage");
T([
  u()
], x.prototype, "handoffSession");
T([
  u()
], x.prototype, "managementDirty");
T([
  u()
], x.prototype, "pendingNavigation");
T([
  u()
], x.prototype, "navigationSaving");
T([
  u()
], x.prototype, "loadFailures");
T([
  u()
], x.prototype, "diagnosticNotice");
T([
  m({ type: Boolean })
], x.prototype, "narrow");
T([
  u()
], x.prototype, "wide");
T([
  u()
], x.prototype, "manageOpen");
T([
  u()
], x.prototype, "levelTest");
T([
  u()
], x.prototype, "sessionActive");
T([
  u()
], x.prototype, "schemePreference");
T([
  u()
], x.prototype, "online");
T([
  u()
], x.prototype, "settling");
function id(s) {
  if (typeof document > "u" || document.getElementById(ya) !== null) return;
  const e = document.createElement("div");
  e.id = ya, e.setAttribute("role", "alert"), e.style.cssText = `position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:${it.ground};color:${it.text};color-scheme:light;font-family:system-ui,sans-serif`;
  const t = document.createElement("div");
  t.style.cssText = `max-width:680px;padding:24px;border:1px solid ${it.line};border-radius:18px;background:${it.surface}`;
  const i = document.createElement("h1");
  i.textContent = "LockLearn was updated";
  const a = document.createElement("p");
  a.textContent = "An older LockLearn panel is still loaded in this browser. Perform a full browser reload before continuing.";
  const r = document.createElement("p");
  r.textContent = `loaded protocol ${s ?? "unknown"} · current protocol ${$e}`;
  const o = document.createElement("button");
  o.textContent = "Reload now", o.addEventListener("click", () => globalThis.location?.reload()), t.append(i, a, r, o), e.append(t), document.body.append(e);
}
const sd = customElements.get(
  "locklearn-panel"
), mi = Qc(sd);
mi.kind === "define" ? customElements.define("locklearn-panel", x) : mi.kind === "reload" && id(mi.existingProtocol);
export {
  x as LockLearnPanel
};
