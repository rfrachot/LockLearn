const H = globalThis, W = H.ShadowRoot && (H.ShadyCSS === void 0 || H.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, G = /* @__PURE__ */ Symbol(), Q = /* @__PURE__ */ new WeakMap();
let me = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== G) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (W && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = Q.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Q.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ye = (n) => new me(typeof n == "string" ? n : n + "", void 0, G), $e = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((s, i, r) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[r + 1], n[0]);
  return new me(t, n, G);
}, Se = (n, e) => {
  if (W) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = H.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, n.appendChild(s);
  }
}, ee = W ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return ye(t);
})(n) : n;
const { is: Ee, defineProperty: ke, getOwnPropertyDescriptor: Te, getOwnPropertyNames: xe, getOwnPropertySymbols: Pe, getPrototypeOf: Ce } = Object, L = globalThis, te = L.trustedTypes, Oe = te ? te.emptyScript : "", Ue = L.reactiveElementPolyfillSupport, T = (n, e) => n, R = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? Oe : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, e) {
  let t = n;
  switch (e) {
    case Boolean:
      t = n !== null;
      break;
    case Number:
      t = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(n);
      } catch {
        t = null;
      }
  }
  return t;
} }, K = (n, e) => !Ee(n, e), se = { attribute: !0, type: String, converter: R, reflect: !1, useDefault: !1, hasChanged: K };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), L.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let A = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = se) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = /* @__PURE__ */ Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && ke(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: r } = Te(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: i, set(o) {
      const c = i?.call(this);
      r?.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? se;
  }
  static _$Ei() {
    if (this.hasOwnProperty(T("elementProperties"))) return;
    const e = Ce(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(T("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(T("properties"))) {
      const t = this.properties, s = [...xe(t), ...Pe(t)];
      for (const i of s) this.createProperty(i, t[i]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, i] of t) this.elementProperties.set(s, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const i = this._$Eu(t, s);
      i !== void 0 && this._$Eh.set(i, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const i of s) t.unshift(ee(i));
    } else e !== void 0 && t.push(ee(e));
    return t;
  }
  static _$Eu(e, t) {
    const s = t.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const s of t.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Se(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, s) {
    this._$AK(e, s);
  }
  _$ET(e, t) {
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const r = (s.converter?.toAttribute !== void 0 ? s.converter : R).toAttribute(t, s.type);
      this._$Em = e, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const r = s.getPropertyOptions(i), o = typeof r.converter == "function" ? { fromAttribute: r.converter } : r.converter?.fromAttribute !== void 0 ? r.converter : R;
      this._$Em = i;
      const c = o.fromAttribute(t, r.type);
      this[i] = c ?? this._$Ej?.get(i) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, r) {
    if (e !== void 0) {
      const o = this.constructor;
      if (i === !1 && (r = this[e]), s ??= o.getPropertyOptions(e), !((s.hasChanged ?? K)(r, t) || s.useDefault && s.reflect && r === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: r }, o) {
    s && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), r !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        for (const [i, r] of this._$Ep) this[i] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [i, r] of s) {
        const { wrapped: o } = r, c = this[i];
        o !== !0 || this._$AL.has(i) || c === void 0 || this.C(i, void 0, r, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((s) => s.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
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
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[T("elementProperties")] = /* @__PURE__ */ new Map(), A[T("finalized")] = /* @__PURE__ */ new Map(), Ue?.({ ReactiveElement: A }), (L.reactiveElementVersions ??= []).push("2.1.2");
const F = globalThis, ie = (n) => n, M = F.trustedTypes, ne = M ? M.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, ve = "$lit$", m = `lit$${Math.random().toFixed(9).slice(2)}$`, _e = "?" + m, Ie = `<${_e}>`, _ = document, P = () => _.createComment(""), C = (n) => n === null || typeof n != "object" && typeof n != "function", J = Array.isArray, He = (n) => J(n) || typeof n?.[Symbol.iterator] == "function", j = `[ 	
\f\r]`, E = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, re = /-->/g, oe = />/g, $ = RegExp(`>|${j}(?:([^\\s"'>=/]+)(${j}*=${j}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ae = /'/g, ce = /"/g, be = /^(?:script|style|textarea|title)$/i, Re = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), k = Re(1), w = /* @__PURE__ */ Symbol.for("lit-noChange"), h = /* @__PURE__ */ Symbol.for("lit-nothing"), le = /* @__PURE__ */ new WeakMap(), v = _.createTreeWalker(_, 129);
function Ae(n, e) {
  if (!J(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ne !== void 0 ? ne.createHTML(e) : e;
}
const Me = (n, e) => {
  const t = n.length - 1, s = [];
  let i, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = E;
  for (let c = 0; c < t; c++) {
    const a = n[c];
    let d, u, l = -1, f = 0;
    for (; f < a.length && (o.lastIndex = f, u = o.exec(a), u !== null); ) f = o.lastIndex, o === E ? u[1] === "!--" ? o = re : u[1] !== void 0 ? o = oe : u[2] !== void 0 ? (be.test(u[2]) && (i = RegExp("</" + u[2], "g")), o = $) : u[3] !== void 0 && (o = $) : o === $ ? u[0] === ">" ? (o = i ?? E, l = -1) : u[1] === void 0 ? l = -2 : (l = o.lastIndex - u[2].length, d = u[1], o = u[3] === void 0 ? $ : u[3] === '"' ? ce : ae) : o === ce || o === ae ? o = $ : o === re || o === oe ? o = E : (o = $, i = void 0);
    const g = o === $ && n[c + 1].startsWith("/>") ? " " : "";
    r += o === E ? a + Ie : l >= 0 ? (s.push(d), a.slice(0, l) + ve + a.slice(l) + m + g) : a + m + (l === -2 ? c : g);
  }
  return [Ae(n, r + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class O {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let r = 0, o = 0;
    const c = e.length - 1, a = this.parts, [d, u] = Me(e, t);
    if (this.el = O.createElement(d, s), v.currentNode = this.el.content, t === 2 || t === 3) {
      const l = this.el.content.firstChild;
      l.replaceWith(...l.childNodes);
    }
    for (; (i = v.nextNode()) !== null && a.length < c; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const l of i.getAttributeNames()) if (l.endsWith(ve)) {
          const f = u[o++], g = i.getAttribute(l).split(m), I = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: r, name: I[2], strings: g, ctor: I[1] === "." ? Ne : I[1] === "?" ? ze : I[1] === "@" ? De : N }), i.removeAttribute(l);
        } else l.startsWith(m) && (a.push({ type: 6, index: r }), i.removeAttribute(l));
        if (be.test(i.tagName)) {
          const l = i.textContent.split(m), f = l.length - 1;
          if (f > 0) {
            i.textContent = M ? M.emptyScript : "";
            for (let g = 0; g < f; g++) i.append(l[g], P()), v.nextNode(), a.push({ type: 2, index: ++r });
            i.append(l[f], P());
          }
        }
      } else if (i.nodeType === 8) if (i.data === _e) a.push({ type: 2, index: r });
      else {
        let l = -1;
        for (; (l = i.data.indexOf(m, l + 1)) !== -1; ) a.push({ type: 7, index: r }), l += m.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const s = _.createElement("template");
    return s.innerHTML = e, s;
  }
}
function S(n, e, t = n, s) {
  if (e === w) return e;
  let i = s !== void 0 ? t._$Co?.[s] : t._$Cl;
  const r = C(e) ? void 0 : e._$litDirective$;
  return i?.constructor !== r && (i?._$AO?.(!1), r === void 0 ? i = void 0 : (i = new r(n), i._$AT(n, t, s)), s !== void 0 ? (t._$Co ??= [])[s] = i : t._$Cl = i), i !== void 0 && (e = S(n, i._$AS(n, e.values), i, s)), e;
}
class Le {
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
    const { el: { content: t }, parts: s } = this._$AD, i = (e?.creationScope ?? _).importNode(t, !0);
    v.currentNode = i;
    let r = v.nextNode(), o = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let d;
        a.type === 2 ? d = new U(r, r.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(r, a.name, a.strings, this, e) : a.type === 6 && (d = new je(r, this, e)), this._$AV.push(d), a = s[++c];
      }
      o !== a?.index && (r = v.nextNode(), o++);
    }
    return v.currentNode = _, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class U {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = i?.isConnected ?? !0;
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
    e = S(this, e, t), C(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== w && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : He(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && C(this._$AH) ? this._$AA.nextSibling.data = e : this.T(_.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = O.createElement(Ae(s.h, s.h[0]), this.options)), s);
    if (this._$AH?._$AD === i) this._$AH.p(t);
    else {
      const r = new Le(i, this), o = r.u(this.options);
      r.p(t), this.T(o), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = le.get(e.strings);
    return t === void 0 && le.set(e.strings, t = new O(e)), t;
  }
  k(e) {
    J(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const r of e) i === t.length ? t.push(s = new U(this.O(P()), this.O(P()), this, this.options)) : s = t[i], s._$AI(r), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const s = ie(e).nextSibling;
      ie(e).remove(), e = s;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class N {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, r) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = h;
  }
  _$AI(e, t = this, s, i) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) e = S(this, e, t, 0), o = !C(e) || e !== this._$AH && e !== w, o && (this._$AH = e);
    else {
      const c = e;
      let a, d;
      for (e = r[0], a = 0; a < r.length - 1; a++) d = S(this, c[s + a], t, a), d === w && (d = this._$AH[a]), o ||= !C(d) || d !== this._$AH[a], d === h ? e = h : e !== h && (e += (d ?? "") + r[a + 1]), this._$AH[a] = d;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ne extends N {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class ze extends N {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class De extends N {
  constructor(e, t, s, i, r) {
    super(e, t, s, i, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = S(this, e, t, 0) ?? h) === w) return;
    const s = this._$AH, i = e === h && s !== h || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, r = e !== h && (s === h || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class je {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    S(this, e);
  }
}
const Be = F.litHtmlPolyfillSupport;
Be?.(O, U), (F.litHtmlVersions ??= []).push("3.3.3");
const qe = (n, e, t) => {
  const s = t?.renderBefore ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = t?.renderBefore ?? null;
    s._$litPart$ = i = new U(e.insertBefore(P(), r), r, void 0, t ?? {});
  }
  return i._$AI(n), i;
};
const Y = globalThis;
class x extends A {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = qe(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return w;
  }
}
x._$litElement$ = !0, x.finalized = !0, Y.litElementHydrateSupport?.({ LitElement: x });
const Ve = Y.litElementPolyfillSupport;
Ve?.({ LitElement: x });
(Y.litElementVersions ??= []).push("4.2.2");
const We = { attribute: !0, type: String, converter: R, reflect: !1, hasChanged: K }, Ge = (n = We, e, t) => {
  const { kind: s, metadata: i } = t;
  let r = globalThis.litPropertyMetadata.get(i);
  if (r === void 0 && globalThis.litPropertyMetadata.set(i, r = /* @__PURE__ */ new Map()), s === "setter" && ((n = Object.create(n)).wrapped = !0), r.set(t.name, n), s === "accessor") {
    const { name: o } = t;
    return { set(c) {
      const a = e.get.call(this);
      e.set.call(this, c), this.requestUpdate(o, a, n, !0, c);
    }, init(c) {
      return c !== void 0 && this.C(o, void 0, n, c), c;
    } };
  }
  if (s === "setter") {
    const { name: o } = t;
    return function(c) {
      const a = this[o];
      e.call(this, c), this.requestUpdate(o, a, n, !0, c);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function Ke(n) {
  return (e, t) => typeof t == "object" ? Ge(n, e, t) : ((s, i, r) => {
    const o = i.hasOwnProperty(r);
    return i.constructor.createProperty(r, s), o ? Object.getOwnPropertyDescriptor(i, r) : void 0;
  })(n, e, t);
}
function z(n) {
  return Ke({ ...n, state: !0, attribute: !1 });
}
const Fe = {
  loading: "Loading LockLearn…",
  signInTitle: "Welcome to LockLearn",
  signInBody: "LockLearn uses your Home Assistant account. You will enter your password on the Home Assistant page, never here.",
  stay: "Stay signed in on this device",
  stayHelp: "Only on a personal device. Otherwise you sign in again each time you open the app.",
  signIn: "Sign in with Home Assistant",
  refused: "The sign-in did not succeed. Please try again.",
  blocked: "This browser blocks site storage, which the sign-in needs.",
  signedOut: "You are signed out.",
  notRevoked: "This device is signed out, but Home Assistant did not confirm. To be sure, remove this session from the Security tab of your Home Assistant profile.",
  unreachableTitle: "Home Assistant does not answer",
  unreachableBody: "Check your network connection, or wait if Home Assistant is restarting.",
  retry: "Try again"
}, Je = {
  en: Fe,
  fr: {
    loading: "Chargement de LockLearn…",
    signInTitle: "Bienvenue dans LockLearn",
    signInBody: "LockLearn utilise votre compte Home Assistant. Vous saisirez votre mot de passe sur la page de Home Assistant, jamais ici.",
    stay: "Rester connecté sur cet appareil",
    stayHelp: "Seulement sur un appareil personnel. Sinon, vous vous reconnecterez à chaque ouverture.",
    signIn: "Se connecter avec Home Assistant",
    refused: "La connexion n’a pas abouti. Veuillez réessayer.",
    blocked: "Ce navigateur bloque le stockage du site, nécessaire à la connexion.",
    signedOut: "Vous êtes déconnecté.",
    notRevoked: "Cet appareil est déconnecté, mais Home Assistant n’a pas confirmé. Par sécurité, supprimez cette session dans l’onglet Sécurité de votre profil Home Assistant.",
    unreachableTitle: "Home Assistant ne répond pas",
    unreachableBody: "Vérifiez votre connexion réseau, ou patientez si Home Assistant redémarre.",
    retry: "Réessayer"
  }
}, Ye = "locklearn-activate-update";
async function Ze(n, e, t) {
  const s = globalThis.navigator?.serviceWorker;
  if (s === void 0) return;
  const i = await s.register(n, { scope: e, updateViaCache: "none" }), r = (c) => t(() => {
    s.addEventListener("controllerchange", () => globalThis.location.reload(), {
      once: !0
    }), c.postMessage(Ye);
  }), o = (c) => {
    c?.state === "installed" && s.controller !== null && r(c);
  };
  o(i.waiting), i.addEventListener("updatefound", () => {
    const c = i.installing;
    c?.addEventListener("statechange", () => o(c));
  }), globalThis.document.addEventListener("visibilitychange", () => {
    globalThis.document.visibilityState === "visible" && i.update().catch(() => {
    });
  });
}
const Xe = ["auto", "light", "dark"], Qe = "locklearn:color-scheme";
function et(n) {
  return Xe.find((e) => e === n) ?? "auto";
}
function he() {
  try {
    return et(globalThis.localStorage?.getItem(Qe));
  } catch {
    return "auto";
  }
}
function de(n, e) {
  e === "auto" ? delete n.dataset.scheme : n.dataset.scheme = e;
}
const Z = "locklearn:", ue = `${Z}refresh-token`, B = `${Z}sign-in`, tt = 10 * 6e4, st = 6e4, it = 1e4;
class p extends Error {
  constructor() {
    super("Signed out of Home Assistant");
  }
}
class y extends Error {
  constructor() {
    super("Home Assistant cannot be reached");
  }
}
function nt() {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
function rt(n) {
  try {
    const e = JSON.parse(n ?? "");
    if (typeof e.state == "string" && typeof e.startedAt == "number")
      return { state: e.state, stay: e.stay === !0, startedAt: e.startedAt };
  } catch {
  }
}
class ot {
  constructor(e) {
    this.env = e, this.persisted = !1;
    try {
      this.refreshToken = e.local?.getItem(ue) ?? void 0;
    } catch {
      this.refreshToken = void 0;
    }
    this.persisted = this.refreshToken !== void 0;
  }
  get signedIn() {
    return this.refreshToken !== void 0;
  }
  /** Prepares a sign-in and returns the Home Assistant address to go to. */
  beginSignIn(e) {
    const t = { state: nt(), stay: e, startedAt: this.env.now() };
    if (this.env.session === void 0) throw new Error("Browser storage is blocked");
    this.env.session.setItem(B, JSON.stringify(t));
    const s = new URLSearchParams({
      response_type: "code",
      client_id: this.env.clientId,
      redirect_uri: this.env.clientId,
      state: t.state
    });
    return `${new URL("/auth/authorize", this.env.clientId).href}?${s}`;
  }
  /** Handles the return from Home Assistant; `query` is the query of the page. */
  async completeSignIn(e) {
    const t = new URLSearchParams(e), s = t.get("code");
    if (s === null) return "none";
    const i = rt(this.env.session?.getItem(B));
    if (this.env.session?.removeItem(B), i === void 0 || t.get("state") !== i.state || this.env.now() - i.startedAt > tt)
      return "refused";
    let r;
    try {
      r = await this.requestToken({ grant_type: "authorization_code", code: s });
    } catch (o) {
      if (o instanceof p) return "refused";
      throw o;
    }
    if (typeof r.refresh_token != "string") return "refused";
    if (this.refreshToken = r.refresh_token, this.keepAccess(r), this.persisted = !1, i.stay)
      try {
        this.env.local?.setItem(ue, r.refresh_token), this.persisted = this.env.local !== void 0;
      } catch {
      }
    return "signed-in";
  }
  /** A valid access token. Calls made at the same time share one renewal. */
  accessToken() {
    return this.access !== void 0 && this.env.now() < this.access.expiresAt ? Promise.resolve(this.access.token) : (this.refreshing ??= this.renew().finally(() => {
      this.refreshing = void 0;
    }), this.refreshing);
  }
  /** One HTTP request to Home Assistant, for files: everything else is a command. */
  async fetchSigned(e, t = {}) {
    const s = new Headers(t.headers);
    return s.set("Authorization", `Bearer ${await this.accessToken()}`), this.env.fetch(e, { ...t, headers: s });
  }
  /** Home Assistant refused this access token before its time. */
  dropAccessToken() {
    this.access = void 0;
  }
  /**
   * Revokes the session at Home Assistant and clears what LockLearn keeps in
   * this browser. `false`: this device is clean but Home Assistant did not
   * confirm, so the session may still be listed in the user's HA profile.
   */
  async signOut() {
    const e = this.refreshToken;
    if (this.forget(), e === void 0) return !0;
    try {
      return (await this.post("/auth/revoke", { token: e })).ok;
    } catch {
      return !1;
    }
  }
  /** The refresh token when it only lives in this page, for a last-moment revocation. */
  get temporaryRefreshToken() {
    return this.persisted ? void 0 : this.refreshToken;
  }
  forget() {
    this.refreshToken = void 0, this.access = void 0, this.persisted = !1;
    for (const e of [this.env.local, this.env.session]) {
      if (e === void 0) continue;
      const t = Array.from({ length: e.length }, (s, i) => e.key(i));
      for (const s of t) s?.startsWith(Z) && e.removeItem(s);
    }
  }
  async renew() {
    const e = this.refreshToken;
    if (e === void 0) throw new p();
    try {
      const t = await this.requestToken({ grant_type: "refresh_token", refresh_token: e });
      if (this.refreshToken !== e) throw new p();
      return this.keepAccess(t), t.access_token;
    } catch (t) {
      throw t instanceof p && this.refreshToken === e && this.forget(), t;
    }
  }
  keepAccess(e) {
    this.access = {
      token: e.access_token,
      expiresAt: this.env.now() + e.expires_in * 1e3 - st
    };
  }
  async requestToken(e) {
    const t = await this.post("/auth/token", { ...e, client_id: this.env.clientId });
    if ([400, 401, 403].includes(t.status)) throw new p();
    if (!t.ok) throw new y();
    try {
      const s = await t.json();
      if (typeof s.access_token == "string" && typeof s.expires_in == "number") return s;
    } catch {
    }
    throw new y();
  }
  async post(e, t) {
    try {
      return await this.env.fetch(new URL(e, this.env.clientId).href, {
        method: "POST",
        // Sent as a form: the token stays out of the address and of access logs.
        body: new URLSearchParams(t),
        credentials: "omit",
        cache: "no-store",
        signal: AbortSignal.timeout(it)
      });
    } catch {
      throw new y();
    }
  }
}
const at = 1e4, ct = 3e4, lt = 5e3;
class we extends Error {
  constructor(e, t) {
    super(t), this.code = e;
  }
}
function ht(n) {
  const e = new URL("/api/websocket", n);
  return e.protocol = e.protocol === "https:" ? "wss:" : "ws:", e.href;
}
class dt {
  constructor(e, t) {
    this.auth = e, this.env = t, this.pending = /* @__PURE__ */ new Map(), this.nextId = 1, this.lastMessageAt = 0, this.closed = !1;
  }
  async callWS(e) {
    try {
      const t = await this.ready();
      return await this.send(t, e);
    } catch (t) {
      throw t instanceof p && this.onSignedOut?.(), t instanceof y && (t.message = this.env.unreachableText()), t;
    }
  }
  fetchWithAuth(e, t) {
    return this.auth.fetchSigned(e, t);
  }
  close() {
    this.closed = !0, this.drop(this.socket);
  }
  ready() {
    return this.closed ? Promise.reject(new p()) : this.socket !== void 0 && this.env.now() - this.lastMessageAt < ct ? Promise.resolve(this.socket) : (this.opening ??= this.checkOrOpen().finally(() => {
      this.opening = void 0;
    }), this.opening);
  }
  async checkOrOpen() {
    const e = this.socket;
    if (e !== void 0) {
      const t = setTimeout(() => this.drop(e), lt);
      try {
        return await this.send(e, { type: "ping" }), e;
      } catch {
        this.drop(e);
      } finally {
        clearTimeout(t);
      }
    }
    try {
      return await this.open(await this.auth.accessToken());
    } catch (t) {
      if (!(t instanceof p) || !this.auth.signedIn) throw t;
      return this.auth.dropAccessToken(), this.open(await this.auth.accessToken());
    }
  }
  open(e) {
    return new Promise((t, s) => {
      const i = this.env.createSocket(this.env.url), r = (c) => {
        clearTimeout(o), s(c), this.drop(i);
      }, o = setTimeout(() => r(new y()), at);
      i.addEventListener("close", () => r(new y())), i.addEventListener("message", (c) => {
        const a = JSON.parse(String(c.data));
        if (this.lastMessageAt = this.env.now(), a.type === "auth_required")
          i.send(JSON.stringify({ type: "auth", access_token: e }));
        else if (a.type === "auth_invalid")
          r(new p());
        else if (a.type === "auth_ok") {
          if (clearTimeout(o), this.closed) return r(new p());
          this.socket = i, t(i);
        } else
          this.settle(a);
      });
    });
  }
  send(e, t) {
    return new Promise((s, i) => {
      if (e.readyState !== 1) {
        this.drop(e), i(new y());
        return;
      }
      const r = this.nextId++;
      this.pending.set(r, { resolve: s, reject: i }), e.send(JSON.stringify({ ...t, id: r }));
    });
  }
  settle(e) {
    if (e.id === void 0) return;
    const t = this.pending.get(e.id);
    if (t !== void 0) {
      if (e.type === "pong" || e.type === "result" && e.success === !0)
        t.resolve(e.result);
      else if (e.type === "result") {
        const { code: s = "unknown_error", message: i = "Unknown error" } = e.error ?? {};
        t.reject(new we(s, i));
      } else
        return;
      this.pending.delete(e.id);
    }
  }
  /** Forgets a socket. Only the current one carries commands. */
  drop(e) {
    if (e !== void 0) {
      if (e === this.socket) {
        this.socket = void 0;
        const t = [...this.pending.values()];
        this.pending.clear();
        for (const s of t) s.reject(new y());
      }
      e.close();
    }
  }
}
const pe = ["en", "fr"];
function ut(n) {
  const e = n.trim().toLowerCase().replaceAll("_", "-");
  if (pe.includes(e))
    return e;
  const t = e.split("-", 1)[0];
  return pe.includes(t) ? t : "en";
}
const q = "/locklearn_app", pt = {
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
}, fe = {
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
function V(n, e) {
  const t = Object.entries(e).map(([s, i]) => `--ll-${s}: ${i};`);
  return ye(`color-scheme: ${n}; ${t.join(" ")}`);
}
const ft = $e`
  :host {
    ${V("light", pt)}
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
      ${V("dark", fe)}
    }
  }

  :host([data-scheme="dark"]) {
    ${V("dark", fe)}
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
var gt = Object.defineProperty, D = (n, e, t, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(e, t, i) || i);
  return i && gt(e, t, i), i;
};
function ge(n) {
  try {
    return globalThis[n];
  } catch {
    return;
  }
}
const X = class X extends x {
  constructor() {
    super(...arguments), this.status = "loading", this.auth = new ot({
      clientId: `${globalThis.location.origin}${q}/`,
      fetch: globalThis.fetch.bind(globalThis),
      now: () => Date.now(),
      local: ge("localStorage"),
      session: ge("sessionStorage")
    }), this.revokeTemporarySession = (e) => {
      const t = this.auth.temporaryRefreshToken;
      e.persisted || t === void 0 || globalThis.navigator.sendBeacon?.("/auth/revoke", new URLSearchParams({ token: t }));
    };
  }
  connectedCallback() {
    super.connectedCallback(), de(this, he()), globalThis.document.documentElement.lang = this.language(), globalThis.addEventListener("pagehide", this.revokeTemporarySession), Ze(`${q}/service-worker`, `${q}/`, (e) => {
      this.activateUpdate = e;
    }).catch(() => {
    }), this.start();
  }
  disconnectedCallback() {
    globalThis.removeEventListener("pagehide", this.revokeTemporarySession), super.disconnectedCallback();
  }
  language() {
    return ut(this.connection?.language ?? globalThis.navigator.language);
  }
  t(e) {
    return Je[this.language()][e];
  }
  async start() {
    this.status = "loading";
    const e = globalThis.location.search;
    e !== "" && globalThis.history.replaceState({}, "", globalThis.location.pathname);
    try {
      if (await this.auth.completeSignIn(e) === "refused" && (this.notice = "refused"), !this.auth.signedIn) {
        this.status = "signed-out";
        return;
      }
      await this.connect();
    } catch (t) {
      t instanceof p ? this.showSignIn() : this.status = "unreachable";
    }
  }
  async connect() {
    const e = new dt(this.auth, {
      url: ht(globalThis.location.origin),
      createSocket: (t) => new WebSocket(t),
      now: () => Date.now(),
      unreachableText: () => this.t("unreachableTitle")
    });
    try {
      e.language = await mt(e);
      const t = globalThis.document.querySelector(
        'meta[name="locklearn-panel"]'
      )?.content;
      if (!t) throw new Error("The entry page does not name the panel");
      await import(
        /* @vite-ignore */
        t
      );
    } catch (t) {
      throw e.close(), t;
    }
    e.onSignedOut = () => this.showSignIn("signedOut"), e.signOut = () => this.signOut(), this.connection = e, this.notice = void 0, globalThis.document.documentElement.lang = this.language(), this.status = "ready";
  }
  showSignIn(e) {
    this.connection !== void 0 && (this.connection.onSignedOut = void 0, this.connection.close(), this.connection = void 0), this.notice = e ?? this.notice, this.status = "signed-out";
  }
  async signOut() {
    this.showSignIn("signedOut"), await this.auth.signOut() || (this.notice = "notRevoked"), de(this, he());
  }
  signIn(e) {
    e.preventDefault();
    const t = this.renderRoot.querySelector("#stay")?.checked === !0;
    try {
      globalThis.location.assign(this.auth.beginSignIn(t));
    } catch {
      this.notice = "blocked";
    }
  }
  render() {
    return this.status === "ready" ? k`<locklearn-panel
        .hass=${this.connection}
        .activateUpdate=${this.activateUpdate}
      ></locklearn-panel>` : this.status === "loading" ? k`<main><p role="status">${this.t("loading")}</p></main>` : this.status === "unreachable" ? k`<main>
        <section role="alert">
          <h1>${this.t("unreachableTitle")}</h1>
          <p>${this.t("unreachableBody")}</p>
          <button @click=${() => {
      this.start();
    }}>${this.t("retry")}</button>
        </section>
      </main>` : k`<main>
      <section>
        <h1>${this.t("signInTitle")}</h1>
        ${this.notice === void 0 ? h : k`<p class="notice" role="status">${this.t(this.notice)}</p>`}
        <p>${this.t("signInBody")}</p>
        <form @submit=${this.signIn}>
          <label>
            <input id="stay" type="checkbox" aria-describedby="stay-help" />${this.t("stay")}
          </label>
          <p id="stay-help">${this.t("stayHelp")}</p>
          <button type="submit">${this.t("signIn")}</button>
        </form>
      </section>
    </main>`;
  }
};
X.styles = $e`
    ${ft}
    :host {
      display: block;
      min-height: 100vh;
      color: var(--ll-text);
      background: var(--ll-ground);
      font: var(--ll-text-body) / 1.5 var(--ll-font-ui);
    }
    main {
      box-sizing: border-box;
      display: grid;
      place-items: center;
      min-height: 100vh;
      padding: var(--ll-space-5) var(--ll-space-4);
    }
    section {
      box-sizing: border-box;
      width: min(460px, 100%);
      padding: var(--ll-space-5);
      border-radius: var(--ll-radius-card);
      background: var(--ll-surface);
    }
    h1 {
      margin: 0 0 var(--ll-space-3);
      font-size: var(--ll-text-title);
      line-height: 1.2;
    }
    p {
      margin: 0 0 var(--ll-space-4);
      color: var(--ll-muted);
    }
    .notice {
      padding: var(--ll-space-3);
      border-radius: var(--ll-radius-control);
      color: var(--ll-text);
      background: var(--ll-raised);
    }
    label {
      display: flex;
      align-items: center;
      gap: var(--ll-space-3);
      min-height: 44px;
      font-weight: 600;
      cursor: pointer;
    }
    input {
      flex: none;
      width: 22px;
      height: 22px;
      margin: 0;
      accent-color: var(--ll-lamp-text);
    }
    #stay-help {
      font-size: var(--ll-text-small);
    }
    button {
      width: 100%;
      min-height: 52px;
      border: 0;
      border-radius: var(--ll-radius-control);
      color: var(--ll-on-lamp);
      background: var(--ll-lamp);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    :focus-visible {
      outline: var(--ll-focus-width) solid var(--ll-lamp-text);
      outline-offset: 2px;
    }
  `;
let b = X;
D([
  z()
], b.prototype, "status");
D([
  z()
], b.prototype, "notice");
D([
  z()
], b.prototype, "connection");
D([
  z()
], b.prototype, "activateUpdate");
async function mt(n) {
  try {
    const { value: e } = await n.callWS({
      type: "frontend/get_user_data",
      key: "language"
    });
    return typeof e?.language == "string" ? e.language : void 0;
  } catch (e) {
    if (e instanceof we) return;
    throw e;
  }
}
customElements.define("locklearn-app", b);
export {
  b as LockLearnApp
};
