const Kt = globalThis, Qs = Kt.ShadowRoot && (Kt.ShadyCSS === void 0 || Kt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ys = /* @__PURE__ */ Symbol(), Li = /* @__PURE__ */ new WeakMap();
let tr = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== Ys) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Qs && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = Li.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Li.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Js = (i) => new tr(typeof i == "string" ? i : i + "", void 0, Ys), b = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((s, a, r) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + i[r + 1], i[0]);
  return new tr(t, i, Ys);
}, mn = (i, e) => {
  if (Qs) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), a = Kt.litNonce;
    a !== void 0 && s.setAttribute("nonce", a), s.textContent = t.cssText, i.appendChild(s);
  }
}, Oi = Qs ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Js(t);
})(i) : i;
const { is: gn, defineProperty: fn, getOwnPropertyDescriptor: vn, getOwnPropertyNames: bn, getOwnPropertySymbols: yn, getPrototypeOf: $n } = Object, cs = globalThis, Fi = cs.trustedTypes, wn = Fi ? Fi.emptyScript : "", kn = cs.reactiveElementPolyfillSupport, xt = (i, e) => i, Xt = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? wn : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let t = i;
  switch (e) {
    case Boolean:
      t = i !== null;
      break;
    case Number:
      t = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(i);
      } catch {
        t = null;
      }
  }
  return t;
} }, Zs = (i, e) => !gn(i, e), ji = { attribute: !0, type: String, converter: Xt, reflect: !1, useDefault: !1, hasChanged: Zs };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), cs.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let dt = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ji) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = /* @__PURE__ */ Symbol(), a = this.getPropertyDescriptor(e, s, t);
      a !== void 0 && fn(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: a, set: r } = vn(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: a, set(o) {
      const c = a?.call(this);
      r?.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ji;
  }
  static _$Ei() {
    if (this.hasOwnProperty(xt("elementProperties"))) return;
    const e = $n(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(xt("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(xt("properties"))) {
      const t = this.properties, s = [...bn(t), ...yn(t)];
      for (const a of s) this.createProperty(a, t[a]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, a] of t) this.elementProperties.set(s, a);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const a = this._$Eu(t, s);
      a !== void 0 && this._$Eh.set(a, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const a of s) t.unshift(Oi(a));
    } else e !== void 0 && t.push(Oi(e));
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
    return mn(e, this.constructor.elementStyles), e;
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
    const s = this.constructor.elementProperties.get(e), a = this.constructor._$Eu(e, s);
    if (a !== void 0 && s.reflect === !0) {
      const r = (s.converter?.toAttribute !== void 0 ? s.converter : Xt).toAttribute(t, s.type);
      this._$Em = e, r == null ? this.removeAttribute(a) : this.setAttribute(a, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const s = this.constructor, a = s._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const r = s.getPropertyOptions(a), o = typeof r.converter == "function" ? { fromAttribute: r.converter } : r.converter?.fromAttribute !== void 0 ? r.converter : Xt;
      this._$Em = a;
      const c = o.fromAttribute(t, r.type);
      this[a] = c ?? this._$Ej?.get(a) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, a = !1, r) {
    if (e !== void 0) {
      const o = this.constructor;
      if (a === !1 && (r = this[e]), s ??= o.getPropertyOptions(e), !((s.hasChanged ?? Zs)(r, t) || s.useDefault && s.reflect && r === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: a, wrapped: r }, o) {
    s && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), r !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), a === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: o } = r, c = this[a];
        o !== !0 || this._$AL.has(a) || c === void 0 || this.C(a, void 0, r, c);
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
dt.elementStyles = [], dt.shadowRootOptions = { mode: "open" }, dt[xt("elementProperties")] = /* @__PURE__ */ new Map(), dt[xt("finalized")] = /* @__PURE__ */ new Map(), kn?.({ ReactiveElement: dt }), (cs.reactiveElementVersions ??= []).push("2.1.2");
const Xs = globalThis, Bi = (i) => i, es = Xs.trustedTypes, Hi = es ? es.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, sr = "$lit$", Pe = `lit$${Math.random().toFixed(9).slice(2)}$`, ir = "?" + Pe, _n = `<${ir}>`, Qe = document, Tt = () => Qe.createComment(""), At = (i) => i === null || typeof i != "object" && typeof i != "function", ei = Array.isArray, xn = (i) => ei(i) || typeof i?.[Symbol.iterator] == "function", vs = `[ 	
\f\r]`, vt = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Wi = /-->/g, Ki = />/g, Fe = RegExp(`>|${vs}(?:([^\\s"'>=/]+)(${vs}*=${vs}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Vi = /'/g, Gi = /"/g, ar = /^(?:script|style|textarea|title)$/i, rr = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), n = rr(1), N = rr(2), Ye = /* @__PURE__ */ Symbol.for("lit-noChange"), l = /* @__PURE__ */ Symbol.for("lit-nothing"), Qi = /* @__PURE__ */ new WeakMap(), Ke = Qe.createTreeWalker(Qe, 129);
function nr(i, e) {
  if (!ei(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Hi !== void 0 ? Hi.createHTML(e) : e;
}
const Sn = (i, e) => {
  const t = i.length - 1, s = [];
  let a, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = vt;
  for (let c = 0; c < t; c++) {
    const d = i[c];
    let u, g, m = -1, f = 0;
    for (; f < d.length && (o.lastIndex = f, g = o.exec(d), g !== null); ) f = o.lastIndex, o === vt ? g[1] === "!--" ? o = Wi : g[1] !== void 0 ? o = Ki : g[2] !== void 0 ? (ar.test(g[2]) && (a = RegExp("</" + g[2], "g")), o = Fe) : g[3] !== void 0 && (o = Fe) : o === Fe ? g[0] === ">" ? (o = a ?? vt, m = -1) : g[1] === void 0 ? m = -2 : (m = o.lastIndex - g[2].length, u = g[1], o = g[3] === void 0 ? Fe : g[3] === '"' ? Gi : Vi) : o === Gi || o === Vi ? o = Fe : o === Wi || o === Ki ? o = vt : (o = Fe, a = void 0);
    const v = o === Fe && i[c + 1].startsWith("/>") ? " " : "";
    r += o === vt ? d + _n : m >= 0 ? (s.push(u), d.slice(0, m) + sr + d.slice(m) + Pe + v) : d + Pe + (m === -2 ? c : v);
  }
  return [nr(i, r + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class qt {
  constructor({ strings: e, _$litType$: t }, s) {
    let a;
    this.parts = [];
    let r = 0, o = 0;
    const c = e.length - 1, d = this.parts, [u, g] = Sn(e, t);
    if (this.el = qt.createElement(u, s), Ke.currentNode = this.el.content, t === 2 || t === 3) {
      const m = this.el.content.firstChild;
      m.replaceWith(...m.childNodes);
    }
    for (; (a = Ke.nextNode()) !== null && d.length < c; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const m of a.getAttributeNames()) if (m.endsWith(sr)) {
          const f = g[o++], v = a.getAttribute(m).split(Pe), x = /([.?@])?(.*)/.exec(f);
          d.push({ type: 1, index: r, name: x[2], strings: v, ctor: x[1] === "." ? An : x[1] === "?" ? qn : x[1] === "@" ? Cn : ds }), a.removeAttribute(m);
        } else m.startsWith(Pe) && (d.push({ type: 6, index: r }), a.removeAttribute(m));
        if (ar.test(a.tagName)) {
          const m = a.textContent.split(Pe), f = m.length - 1;
          if (f > 0) {
            a.textContent = es ? es.emptyScript : "";
            for (let v = 0; v < f; v++) a.append(m[v], Tt()), Ke.nextNode(), d.push({ type: 2, index: ++r });
            a.append(m[f], Tt());
          }
        }
      } else if (a.nodeType === 8) if (a.data === ir) d.push({ type: 2, index: r });
      else {
        let m = -1;
        for (; (m = a.data.indexOf(Pe, m + 1)) !== -1; ) d.push({ type: 7, index: r }), m += Pe.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const s = Qe.createElement("template");
    return s.innerHTML = e, s;
  }
}
function ut(i, e, t = i, s) {
  if (e === Ye) return e;
  let a = s !== void 0 ? t._$Co?.[s] : t._$Cl;
  const r = At(e) ? void 0 : e._$litDirective$;
  return a?.constructor !== r && (a?._$AO?.(!1), r === void 0 ? a = void 0 : (a = new r(i), a._$AT(i, t, s)), s !== void 0 ? (t._$Co ??= [])[s] = a : t._$Cl = a), a !== void 0 && (e = ut(i, a._$AS(i, e.values), a, s)), e;
}
class Tn {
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
    const { el: { content: t }, parts: s } = this._$AD, a = (e?.creationScope ?? Qe).importNode(t, !0);
    Ke.currentNode = a;
    let r = Ke.nextNode(), o = 0, c = 0, d = s[0];
    for (; d !== void 0; ) {
      if (o === d.index) {
        let u;
        d.type === 2 ? u = new gt(r, r.nextSibling, this, e) : d.type === 1 ? u = new d.ctor(r, d.name, d.strings, this, e) : d.type === 6 && (u = new En(r, this, e)), this._$AV.push(u), d = s[++c];
      }
      o !== d?.index && (r = Ke.nextNode(), o++);
    }
    return Ke.currentNode = Qe, a;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class gt {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, s, a) {
    this.type = 2, this._$AH = l, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = a, this._$Cv = a?.isConnected ?? !0;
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
    e = ut(this, e, t), At(e) ? e === l || e == null || e === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : e !== this._$AH && e !== Ye && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : xn(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== l && At(this._$AH) ? this._$AA.nextSibling.data = e : this.T(Qe.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: s } = e, a = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = qt.createElement(nr(s.h, s.h[0]), this.options)), s);
    if (this._$AH?._$AD === a) this._$AH.p(t);
    else {
      const r = new Tn(a, this), o = r.u(this.options);
      r.p(t), this.T(o), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = Qi.get(e.strings);
    return t === void 0 && Qi.set(e.strings, t = new qt(e)), t;
  }
  k(e) {
    ei(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, a = 0;
    for (const r of e) a === t.length ? t.push(s = new gt(this.O(Tt()), this.O(Tt()), this, this.options)) : s = t[a], s._$AI(r), a++;
    a < t.length && (this._$AR(s && s._$AB.nextSibling, a), t.length = a);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const s = Bi(e).nextSibling;
      Bi(e).remove(), e = s;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class ds {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, a, r) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = e, this.name = t, this._$AM = a, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = l;
  }
  _$AI(e, t = this, s, a) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) e = ut(this, e, t, 0), o = !At(e) || e !== this._$AH && e !== Ye, o && (this._$AH = e);
    else {
      const c = e;
      let d, u;
      for (e = r[0], d = 0; d < r.length - 1; d++) u = ut(this, c[s + d], t, d), u === Ye && (u = this._$AH[d]), o ||= !At(u) || u !== this._$AH[d], u === l ? e = l : e !== l && (e += (u ?? "") + r[d + 1]), this._$AH[d] = u;
    }
    o && !a && this.j(e);
  }
  j(e) {
    e === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class An extends ds {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === l ? void 0 : e;
  }
}
class qn extends ds {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== l);
  }
}
class Cn extends ds {
  constructor(e, t, s, a, r) {
    super(e, t, s, a, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = ut(this, e, t, 0) ?? l) === Ye) return;
    const s = this._$AH, a = e === l && s !== l || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, r = e !== l && (s === l || a);
    a && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class En {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    ut(this, e);
  }
}
const Un = { I: gt }, zn = Xs.litHtmlPolyfillSupport;
zn?.(qt, gt), (Xs.litHtmlVersions ??= []).push("3.3.3");
const Rn = (i, e, t) => {
  const s = t?.renderBefore ?? e;
  let a = s._$litPart$;
  if (a === void 0) {
    const r = t?.renderBefore ?? null;
    s._$litPart$ = a = new gt(e.insertBefore(Tt(), r), r, void 0, t ?? {});
  }
  return a._$AI(i), a;
};
const ti = globalThis;
let y = class extends dt {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Rn(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return Ye;
  }
};
y._$litElement$ = !0, y.finalized = !0, ti.litElementHydrateSupport?.({ LitElement: y });
const Mn = ti.litElementPolyfillSupport;
Mn?.({ LitElement: y });
(ti.litElementVersions ??= []).push("4.2.2");
const Ue = (i) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(i, e);
  }) : customElements.define(i, e);
};
const Pn = { attribute: !0, type: String, converter: Xt, reflect: !1, hasChanged: Zs }, In = (i = Pn, e, t) => {
  const { kind: s, metadata: a } = t;
  let r = globalThis.litPropertyMetadata.get(a);
  if (r === void 0 && globalThis.litPropertyMetadata.set(a, r = /* @__PURE__ */ new Map()), s === "setter" && ((i = Object.create(i)).wrapped = !0), r.set(t.name, i), s === "accessor") {
    const { name: o } = t;
    return { set(c) {
      const d = e.get.call(this);
      e.set.call(this, c), this.requestUpdate(o, d, i, !0, c);
    }, init(c) {
      return c !== void 0 && this.C(o, void 0, i, c), c;
    } };
  }
  if (s === "setter") {
    const { name: o } = t;
    return function(c) {
      const d = this[o];
      e.call(this, c), this.requestUpdate(o, d, i, !0, c);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function p(i) {
  return (e, t) => typeof t == "object" ? In(i, e, t) : ((s, a, r) => {
    const o = a.hasOwnProperty(r);
    return a.constructor.createProperty(r, s), o ? Object.getOwnPropertyDescriptor(a, r) : void 0;
  })(i, e, t);
}
function h(i) {
  return p({ ...i, state: !0, attribute: !1 });
}
const Dn = (i, e, t) => (t.configurable = !0, t.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(i, e, t), t);
function Ne(i, e) {
  return (t, s, a) => {
    const r = (o) => o.renderRoot?.querySelector(i) ?? null;
    return Dn(t, s, { get() {
      return r(this);
    } });
  };
}
const Yi = ["en", "fr"], ts = {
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
    "course.select": "Track on every screen",
    "course.all": "All",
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
    "quiz.practiceNote": "Free practice: your reviews do not change.",
    "quiz.practiceCompletedBody": "Practice finished. Your reviews have not changed.",
    "quiz.practiseAgain": "Practise again",
    "quiz.backToLessons": "Back to the lessons",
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
    "nav.cases": "Cases",
    "case.title": "Case studies",
    "case.loading": "Loading the cases…",
    "case.unavailable": "The cases could not be loaded.",
    "case.none": "No Pack of this Profile has case studies.",
    "case.failed": "That did not work. What you wrote is still here: try again.",
    "case.changed": "This case changed on another device. Here is where it stands now.",
    "case.correction": "Correction of a new case",
    "case.correction.each": "After each question",
    "case.correction.end": "All at the end",
    "case.size": "{n} questions, {points} points",
    "case.open": "Under way: {n} of {total} questions written",
    "case.last": "Last time: {points}",
    "case.pointsOf": "{n} of {max} points",
    "case.points": "{n} points",
    "case.start": "Start",
    "case.resume": "Resume",
    "case.again": "Again with other values",
    "case.restart": "Start over with other values",
    "case.restartBody": "The answers already written in this case will not be corrected.",
    "case.readLast": "Read the last correction",
    "case.papers": "Statement and documents",
    "case.openPapers": "Documents",
    "case.annex": "annex",
    "case.questions": "Questions",
    "case.step": "Question {n}",
    "case.stepDone": "Question {n}, {points}",
    "case.position": "Question {n} of {total}",
    "case.turn": "Move through the case",
    "case.previous": "Previous question",
    "case.next": "Next question",
    "case.inOrder": "You can already write here. This question is corrected after the ones before it.",
    "case.soFar": "So far: {points}",
    "case.counts": "This answer counts as the review of its exercise, due now.",
    "case.practice": "Practice: this answer moves no card.",
    "case.save.saving": "Saving…",
    "case.save.saved": "Saved",
    "case.save.failed": "Not saved yet",
    "case.finish": "Finish the case",
    "case.finishNow": "Finish and correct",
    "case.finishBody": "Every question is filled in. The answers can no longer change after this.",
    "case.finishOneEmpty": "One question has no answer. The answers can no longer change after this.",
    "case.finishEmpty": "{n} questions have no answer. The answers can no longer change after this.",
    "case.cancel": "Cancel",
    "paper.title": "Timed exams",
    "paper.back": "Exams",
    "paper.loading": "Loading the exams…",
    "paper.unavailable": "The exams could not be loaded.",
    "paper.size": "{minutes} minutes, {parts} parts, {n} questions, {points} points",
    "paper.start": "Sit this exam",
    "paper.startNow": "Start the clock",
    "paper.startBody": "You have {minutes} minutes. The clock does not stop, even if you leave the page, and nothing is corrected before the end.",
    "paper.labels": "Show the names behind the numbers in tables",
    "paper.open": "Under way until {date}",
    "paper.resume": "Go back to the exam",
    "paper.results": "Last results",
    "paper.markOf": "{n} out of {max}",
    "paper.parts": "Parts of the exam",
    "paper.part": "Part {n}",
    "paper.nextPart": "Next part",
    "paper.left": "Time left: {time}",
    "paper.leave": "Leave",
    "paper.fiveMinutes": "Less than five minutes left.",
    "paper.oneMinute": "Less than one minute left.",
    "paper.timeUp": "The time is up. What you wrote is being corrected.",
    "paper.finish": "Hand in",
    "paper.finishNow": "Hand in now",
    "paper.finishAnyway": "Hand in as it is",
    "paper.correctFirst": "Correct it first",
    "paper.unread": "One or more answers cannot be read, starting with this one. Handed in as they are, they earn nothing.",
    "paper.endedByTime": "Ended when the time was up.",
    "paper.review": "To look at again",
    "paper.noMistake": "Every question earned all its points.",
    "nav.reviewModes": "Ways to review",
    "nav.cards": "Cards",
    "nav.lessons": "Lessons",
    "nav.learnModes": "Ways to learn",
    "lesson.title": "Lessons",
    "lesson.track": "Course",
    "lesson.loading": "Loading the lesson…",
    "lesson.unavailable": "This lesson cannot be read now.",
    "lesson.none": "None of the installed Packs has lessons.",
    "lesson.resume": "Where you stopped",
    "lesson.continue": "Continue reading",
    "lesson.search": "Search the lessons",
    "lesson.noResult": "Nothing found. Try with fewer words.",
    "lesson.oneResult": "1 section found",
    "lesson.results": "{n} sections found",
    "lesson.read": "Read",
    "lesson.contents": "Contents",
    "lesson.previous": "Previous",
    "lesson.next": "Next: {title}",
    "lesson.finish": "Finish",
    "lesson.turn": "Other sections",
    "lesson.cards": "Practise this section",
    "lesson.practise": "Practise now",
    "lesson.practiseLater": "These cards follow their own dates, or today’s limit is reached. Free practice stays open.",
    "lesson.practiseFailed": "This practice could not start. Try again.",
    "lesson.practiseHelp": "Free practice: as often as you want, and your reviews do not change.",
    "lesson.practiseHelpBoth": "Free practice does not change your reviews. The other button makes these cards part of them.",
    "lesson.studyCards": "Add to my learning",
    "lesson.reviewCards": "Do their review",
    "lesson.lessonCards": "Practise this lesson",
    "lesson.lessonCardsBody": "This section has no exercise of its own. The whole lesson has {n}.",
    "lesson.readAgain": "Read the lesson again",
    "lesson.ended": "No longer valid",
    "lesson.endedBody": "This content is no longer asked. What you learned is kept.",
    "lesson.replacedBy": "Replaced by: {title}",
    "validity.edition": "Edition {name}",
    "validity.from": "valid from {date}",
    "validity.until": "valid until {date}",
    "validity.upcoming": "starts on {date}",
    "validity.ended": "ended on {date}",
    "image.zoom": "Enlarge the picture: {name}",
    "image.close": "Close the picture",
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
    "play.answers.name": "Quick answers",
    "play.answers.body": "A question appears: grab its answer on the mat.",
    "play.answers.ask": "Answers on the mat",
    "play.calligraphy.name": "Calligrapher",
    "play.calligraphy.body": "Draw characters, with the model or from memory.",
    "play.homeTitle": "A quick game?",
    "play.homeBody": "A short game with the cards you know.",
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
    "course.select": "Parcours sur tous les écrans",
    "course.all": "Tout",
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
    "quiz.practiceNote": "Entraînement libre : vos révisions ne changent pas.",
    "quiz.practiceCompletedBody": "Entraînement terminé. Vos révisions n’ont pas changé.",
    "quiz.practiseAgain": "S’exercer encore",
    "quiz.backToLessons": "Retour aux leçons",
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
    "nav.cases": "Cas",
    "case.title": "Cas pratiques",
    "case.loading": "Chargement des cas…",
    "case.unavailable": "Les cas n’ont pas pu être chargés.",
    "case.none": "Aucun Pack de ce Profil n’a de cas pratique.",
    "case.failed": "Cela n’a pas marché. Ce que vous avez écrit est toujours là : réessayez.",
    "case.changed": "Ce cas a changé sur un autre appareil. Voici où il en est.",
    "case.correction": "Correction d’un nouveau cas",
    "case.correction.each": "Après chaque question",
    "case.correction.end": "Tout à la fin",
    "case.size": "{n} questions, {points} points",
    "case.open": "En cours : {n} questions écrites sur {total}",
    "case.last": "La dernière fois : {points}",
    "case.pointsOf": "{n} sur {max} points",
    "case.points": "{n} points",
    "case.start": "Commencer",
    "case.resume": "Reprendre",
    "case.again": "Refaire avec d’autres valeurs",
    "case.restart": "Recommencer avec d’autres valeurs",
    "case.restartBody": "Les réponses déjà écrites dans ce cas ne seront pas corrigées.",
    "case.readLast": "Relire le dernier corrigé",
    "case.papers": "Énoncé et documents",
    "case.openPapers": "Documents",
    "case.annex": "annexe",
    "case.questions": "Questions",
    "case.step": "Question {n}",
    "case.stepDone": "Question {n}, {points}",
    "case.position": "Question {n} sur {total}",
    "case.turn": "Avancer dans le cas",
    "case.previous": "Question précédente",
    "case.next": "Question suivante",
    "case.inOrder": "Vous pouvez déjà écrire ici. Cette question est corrigée après celles qui la précèdent.",
    "case.soFar": "Pour l’instant : {points}",
    "case.counts": "Cette réponse compte comme la révision de son exercice, à faire maintenant.",
    "case.practice": "Entraînement : cette réponse ne déplace aucune carte.",
    "case.save.saving": "Enregistrement…",
    "case.save.saved": "Enregistré",
    "case.save.failed": "Pas encore enregistré",
    "case.finish": "Terminer le cas",
    "case.finishNow": "Terminer et corriger",
    "case.finishBody": "Toutes les questions sont remplies. Les réponses ne pourront plus changer ensuite.",
    "case.finishOneEmpty": "Une question n’a pas de réponse. Les réponses ne pourront plus changer ensuite.",
    "case.finishEmpty": "{n} questions n’ont pas de réponse. Les réponses ne pourront plus changer ensuite.",
    "case.cancel": "Annuler",
    "paper.title": "Examens chronométrés",
    "paper.back": "Examens",
    "paper.loading": "Chargement des examens…",
    "paper.unavailable": "Les examens n’ont pas pu être chargés.",
    "paper.size": "{minutes} minutes, {parts} dossiers, {n} questions, {points} points",
    "paper.start": "Passer cet examen",
    "paper.startNow": "Lancer le chronomètre",
    "paper.startBody": "Vous avez {minutes} minutes. Le chronomètre ne s’arrête pas, même si vous quittez la page, et rien n’est corrigé avant la fin.",
    "paper.labels": "Afficher les noms derrière les numéros dans les tableaux",
    "paper.open": "En cours jusqu’au {date}",
    "paper.resume": "Revenir à l’examen",
    "paper.results": "Derniers résultats",
    "paper.markOf": "{n} sur {max}",
    "paper.parts": "Dossiers de l’examen",
    "paper.part": "Dossier {n}",
    "paper.nextPart": "Dossier suivant",
    "paper.left": "Temps restant : {time}",
    "paper.leave": "Quitter",
    "paper.fiveMinutes": "Il reste moins de cinq minutes.",
    "paper.oneMinute": "Il reste moins d’une minute.",
    "paper.timeUp": "Le temps est écoulé. Ce que vous avez écrit est en cours de correction.",
    "paper.finish": "Rendre la copie",
    "paper.finishNow": "Rendre maintenant",
    "paper.finishAnyway": "Rendre tel quel",
    "paper.correctFirst": "Corriger d’abord",
    "paper.unread": "Une ou plusieurs réponses ne sont pas lisibles, à commencer par celle-ci. Rendues telles quelles, elles ne rapportent rien.",
    "paper.endedByTime": "Terminé à la fin du temps.",
    "paper.review": "À revoir",
    "paper.noMistake": "Toutes les questions ont eu tous leurs points.",
    "nav.reviewModes": "Façons de réviser",
    "nav.cards": "Cartes",
    "nav.lessons": "Leçons",
    "nav.learnModes": "Façons d’apprendre",
    "lesson.title": "Leçons",
    "lesson.track": "Parcours",
    "lesson.loading": "Chargement de la leçon…",
    "lesson.unavailable": "Cette leçon ne peut pas être lue pour le moment.",
    "lesson.none": "Aucun des packs installés n’a de leçon.",
    "lesson.resume": "Là où vous en étiez",
    "lesson.continue": "Continuer la lecture",
    "lesson.search": "Chercher dans les leçons",
    "lesson.noResult": "Rien trouvé. Essayez avec moins de mots.",
    "lesson.oneResult": "1 section trouvée",
    "lesson.results": "{n} sections trouvées",
    "lesson.read": "Lu",
    "lesson.contents": "Sommaire",
    "lesson.previous": "Précédent",
    "lesson.next": "Suite : {title}",
    "lesson.finish": "Terminer",
    "lesson.turn": "Autres sections",
    "lesson.cards": "S’exercer sur cette section",
    "lesson.practise": "S’exercer maintenant",
    "lesson.practiseLater": "Ces cartes suivent leurs dates, ou la limite du jour est atteinte. L’entraînement libre reste ouvert.",
    "lesson.practiseFailed": "L’entraînement n’a pas pu démarrer. Réessayez.",
    "lesson.practiseHelp": "Entraînement libre : autant de fois que vous voulez, sans changer vos révisions.",
    "lesson.practiseHelpBoth": "L’entraînement libre ne change pas vos révisions. L’autre bouton y fait entrer ces cartes.",
    "lesson.studyCards": "Ajouter à mon apprentissage",
    "lesson.reviewCards": "Faire leur révision",
    "lesson.lessonCards": "S’exercer sur cette leçon",
    "lesson.lessonCardsBody": "Cette section n’a pas d’exercice à elle. La leçon entière en a {n}.",
    "lesson.readAgain": "Relire la leçon",
    "lesson.ended": "N’est plus valable",
    "lesson.endedBody": "Ce contenu n’est plus demandé. Ce que vous avez appris est conservé.",
    "lesson.replacedBy": "Remplacé par : {title}",
    "validity.edition": "Édition {name}",
    "validity.from": "valable à partir du {date}",
    "validity.until": "valable jusqu’au {date}",
    "validity.upcoming": "commence le {date}",
    "validity.ended": "terminé le {date}",
    "image.zoom": "Agrandir l’image : {name}",
    "image.close": "Fermer l’image",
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
    "play.answers.name": "Réponse éclair",
    "play.answers.body": "Une question apparaît : attrapez sa réponse sur le tapis.",
    "play.answers.ask": "Réponses sur le tapis",
    "play.calligraphy.name": "Calligraphe",
    "play.calligraphy.body": "Dessinez des caractères, avec le modèle ou de mémoire.",
    "play.homeTitle": "Une petite partie ?",
    "play.homeBody": "Une courte partie avec les cartes que vous connaissez.",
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
function ze(i) {
  const e = i.trim().toLowerCase().replaceAll("_", "-");
  if (Yi.includes(e))
    return e;
  const t = e.split("-", 1)[0];
  return Yi.includes(t) ? t : "en";
}
function ke(i) {
  return ze(
    i?.locale?.language ?? i?.language ?? globalThis.navigator?.language ?? "en"
  );
}
function q(i, e) {
  return ts[i][e] ?? ts.en[e];
}
function qe(i) {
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
    ${i}
  </svg>`;
}
const R = {
  home: qe(N`<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>`),
  learn: qe(
    N`<path d="M12 7v13M12 7c-2-2-5-2.5-8-2.5V17c3 0 6 .5 8 3 2-2.5 5-3 8-3V4.5C17 4.5 14 5 12 7z"/>`
  ),
  review: qe(
    N`<rect x="4" y="8" width="12" height="12" rx="2.5"/><path d="M8.5 4.5H17A2.5 2.5 0 0 1 19.5 7v8.5M7.5 14l2 2 3.5-4"/>`
  ),
  play: qe(N`<path d="M8 5.5v13l10.5-6.5z"/>`),
  progress: qe(N`<path d="M5 20v-6M12 20V4M19 20v-9"/>`),
  manage: qe(
    N`<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>`
  ),
  close: qe(N`<path d="M6 6l12 12M18 6 6 18"/>`),
  check: qe(N`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
  menu: qe(N`<path d="M4 7h16M4 12h16M4 17h16"/>`)
};
var Nn = Object.defineProperty, rt = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Nn(e, t, a), a;
};
const Ji = "/api/locklearn/asset/", Ln = 300;
let Ct;
function On(i) {
  Ct = i;
}
async function Fn(i) {
  if (Ct === void 0) return;
  const e = await Ct.callWS({
    type: "auth/sign_path",
    path: `${Ji}${encodeURIComponent(i)}`,
    expires: Ln
  });
  return e.path.startsWith(Ji) ? e.path : void 0;
}
function Zi(i, e = "") {
  const t = Ct?.locale?.language ?? Ct?.language ?? "en";
  return q(ze(t), i).replace("{name}", () => e);
}
const fi = class fi extends y {
  constructor() {
    super(...arguments), this.assetId = "", this.alt = "", this.failed = !1, this.zoomed = !1, this.large = !1;
  }
  willUpdate(e) {
    e.has("assetId") && this.sign(this.assetId);
  }
  async sign(e) {
    if (this.address = void 0, this.failed = !1, e === "") return;
    let t;
    try {
      t = await Fn(e);
    } catch {
      t = void 0;
    }
    e === this.assetId && (this.address = t, this.failed = t === void 0);
  }
  render() {
    if (this.failed) return this.alt === "" ? l : n`<p>${this.alt}</p>`;
    if (this.address === void 0) return l;
    const e = n`<img
      src=${this.address}
      alt=${this.alt}
      decoding="async"
      @error=${() => {
      this.failed = !0;
    }}
    />`;
    return n`<button
        type="button"
        aria-haspopup="dialog"
        aria-label=${Zi("image.zoom", this.alt)}
        @click=${this.zoom}
      >
        ${e}
      </button>
      <dialog aria-label=${this.alt} @close=${() => this.zoomed = !1}>
        ${this.zoomed ? n`<div class="frame ${this.large ? "large" : ""}">
                <button type="button" aria-label=${this.alt} aria-pressed=${this.large ? "true" : "false"} @click=${() => this.large = !this.large}>
                  ${e}
                </button>
              </div>
              <button type="button" class="close" aria-label=${Zi("image.close")} @click=${() => this.dialog?.close()}>
                ${R.close}
              </button>` : l}
      </dialog>`;
  }
  async zoom() {
    this.large = !1, this.zoomed = !0, await this.updateComplete, this.dialog?.showModal();
  }
};
fi.styles = b`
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
    button {
      display: block;
      margin-inline: auto;
      padding: 0;
      border: 0;
      border-radius: var(--ll-radius-control);
      color: inherit;
      background: none;
      cursor: zoom-in;
    }
    button:focus-visible {
      outline: var(--ll-focus-width, 3px) solid var(--ll-lamp-text);
      outline-offset: 3px;
    }
    dialog {
      box-sizing: border-box;
      width: 100vw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      padding: 0;
      border: 0;
      background: #fff;
    }
    .frame {
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      overflow: auto;
    }
    .frame button {
      width: 100%;
      min-height: 100%;
    }
    .frame img {
      width: 100%;
      height: 100dvh;
      max-height: none;
      object-fit: contain;
    }
    .frame.large button {
      width: 250%;
      cursor: zoom-out;
    }
    .frame.large img {
      max-width: none;
      height: auto;
    }
    .close {
      position: fixed;
      inset-block-start: max(12px, env(safe-area-inset-top));
      inset-inline-end: max(12px, env(safe-area-inset-right));
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border: 1px solid #555;
      color: #111;
      background: #fff;
      cursor: pointer;
    }
    p {
      margin: 0;
      color: var(--ll-muted);
    }
  `;
let Se = fi;
rt([
  p({ attribute: "asset-id" })
], Se.prototype, "assetId");
rt([
  p()
], Se.prototype, "alt");
rt([
  h()
], Se.prototype, "address");
rt([
  h()
], Se.prototype, "failed");
rt([
  h()
], Se.prototype, "zoomed");
rt([
  h()
], Se.prototype, "large");
rt([
  Ne("dialog")
], Se.prototype, "dialog");
globalThis.customElements !== void 0 && !customElements.get("ll-asset-image") && customElements.define("ll-asset-image", Se);
const or = {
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
}, jn = "LockLearn Display", lr = [
  {
    lang: "ja",
    family: "LockLearn Japanese",
    slices: or.ja,
    fallback: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "YuGothic", "Noto Sans CJK JP", "Noto Sans JP", Meiryo, sans-serif'
  }
], Bn = Js(
  lr.map(
    ({ lang: i, family: e, fallback: t }) => `.content-block:lang(${i}) { font-family: "${e}", ${t}; }`
  ).join(`
`)
);
function Hn(i, e) {
  return new URL(`fonts/${i}`, e).href;
}
const Xi = /* @__PURE__ */ new WeakSet();
function Wn(i = document, e = import.meta.url) {
  if (typeof FontFace > "u" || Xi.has(i.fonts)) return;
  Xi.add(i.fonts);
  const t = (s, a, r) => i.fonts.add(
    new FontFace(s, `url("${Hn(a.file, e)}") format("woff2")`, {
      display: "swap",
      unicodeRange: a.unicodeRange,
      weight: r
    })
  );
  for (const s of or.display) t(jn, s, "300 900");
  for (const { family: s, slices: a } of lr)
    for (const r of a) t(s, r, "400");
}
const cr = b`
  .content-block {
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
    word-break: normal;
    line-height: 1.55;
  }

  ${Bn}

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
`, Dt = b`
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
function dr(i, e) {
  const t = i.ruby_segments;
  if (!Array.isArray(t) || t.length === 0) return null;
  const s = [];
  for (const a of t) {
    if (typeof a != "object" || a === null) return null;
    const r = a;
    if (typeof r.text != "string" || r.text === "") return null;
    const o = r.reading === void 0 || r.reading === null ? null : typeof r.reading == "string" && r.reading !== "" ? r.reading : void 0;
    if (o === void 0) return null;
    s.push({ text: r.text, reading: o });
  }
  return s.map((a) => a.text).join("") !== e ? null : s;
}
function Kn(i) {
  return n`${i.map(
    (e) => e.reading === null ? e.text : n`<ruby>${e.text}<rp>(</rp><rt>${e.reading}</rt><rp>)</rp></ruby>`
  )}`;
}
function hr(i, e = 0) {
  if (e > 16 || typeof i != "object" || i === null) return l;
  const t = i;
  if ((t.type === "text" || t.type === "inline_code") && typeof t.text == "string")
    return t.type === "inline_code" ? n`<code>${t.text}</code>` : t.text;
  if (t.type === "line_break") return n`<br />`;
  if (t.type === "ruby" && typeof t.text == "string" && t.text !== "" && typeof t.reading == "string" && t.reading !== "")
    return n`<ruby>${t.text}<rp>(</rp><rt>${t.reading}</rt><rp>)</rp></ruby>`;
  if ((t.type === "paragraph" || t.type === "emphasis" || t.type === "strong") && Array.isArray(t.children)) {
    const s = t.children.map((a) => hr(a, e + 1));
    return t.type === "paragraph" ? n`<p>${s}</p>` : t.type === "emphasis" ? n`<em>${s}</em>` : n`<strong>${s}</strong>`;
  }
  return l;
}
function Vn(i, e) {
  if (i.kind === "image") {
    const { asset_id: s, alt: a } = i.payload;
    return typeof s != "string" || s === "" ? l : n`<ll-asset-image
      asset-id=${s}
      .alt=${typeof a == "string" ? a : ""}
    ></ll-asset-image>`;
  }
  const t = i.payload.text;
  if (typeof t == "string" && t !== "") {
    const s = dr(i.payload, t);
    return e !== void 0 ? e(t, s, i.language_tag) : s === null ? t : Kn(s);
  }
  return i.kind === "rich_text" && i.payload.type === "document" && Array.isArray(i.payload.children) ? n`${i.payload.children.map((s) => hr(s, 1))}` : l;
}
function Me(i, e = !1, t) {
  const s = Vn(i, t);
  return s === l ? l : n`
    <div
      class="content-block ${e ? "primary-content" : ""}"
      lang=${i.language_tag ?? l}
    >
      ${s}
    </div>
  `;
}
const Gn = { CHILD: 2 }, ur = (i) => (...e) => ({ _$litDirective$: i, values: e });
let pr = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, s) {
    this._$Ct = e, this._$AM = t, this._$Ci = s;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
};
const { I: Qn } = Un, ea = (i) => i, ta = () => document.createComment(""), bt = (i, e, t) => {
  const s = i._$AA.parentNode, a = e === void 0 ? i._$AB : e._$AA;
  if (t === void 0) {
    const r = s.insertBefore(ta(), a), o = s.insertBefore(ta(), a);
    t = new Qn(r, o, i, i.options);
  } else {
    const r = t._$AB.nextSibling, o = t._$AM, c = o !== i;
    if (c) {
      let d;
      t._$AQ?.(i), t._$AM = i, t._$AP !== void 0 && (d = i._$AU) !== o._$AU && t._$AP(d);
    }
    if (r !== a || c) {
      let d = t._$AA;
      for (; d !== r; ) {
        const u = ea(d).nextSibling;
        ea(s).insertBefore(d, a), d = u;
      }
    }
  }
  return t;
}, je = (i, e, t = i) => (i._$AI(e, t), i), Yn = {}, mr = (i, e = Yn) => i._$AH = e, Jn = (i) => i._$AH, bs = (i) => {
  i._$AR(), i._$AA.remove();
};
const F = ur(class extends pr {
  constructor() {
    super(...arguments), this.key = l;
  }
  render(i, e) {
    return this.key = i, e;
  }
  update(i, [e, t]) {
    return e !== this.key && (mr(i), this.key = e), t;
  }
}), Ie = 3;
class gr extends Error {
  constructor(e, t, s) {
    super(
      `LockLearn frontend protocol ${e} does not match backend protocol ${t}`
    ), this.frontendProtocol = e, this.backendProtocol = t, this.backendVersion = s;
  }
}
async function Zn(i) {
  const e = await i.callWS({
    type: "locklearn/bootstrap"
  });
  if (e.frontend_protocol !== Ie)
    throw new gr(
      Ie,
      e.frontend_protocol,
      e.backend_version
    );
  return e;
}
async function sa(i) {
  const e = [];
  let t = null;
  do {
    const s = await i.callWS({
      type: "locklearn/profiles/list",
      limit: 100,
      ...t === null ? {} : { cursor: t }
    });
    e.push(...s.items), t = s.cursor;
  } while (t !== null);
  return e;
}
async function Nt(i, e, t = {}) {
  const s = [];
  let a = null;
  do {
    const r = await i.callWS({
      type: e,
      limit: 100,
      ...t,
      ...a === null ? {} : { cursor: a }
    });
    s.push(...r.items), a = r.cursor;
  } while (a !== null);
  return s;
}
async function Xn(i, e, t, s) {
  return i.callWS({
    type: "locklearn/profiles/create",
    name: e,
    preset: t,
    timezone: s
  });
}
async function ia(i, e, t) {
  return i.callWS({
    type: "locklearn/profiles/update",
    profile_id: e,
    ...t
  });
}
async function eo(i, e) {
  return i.callWS({
    type: "locklearn/orientation/get",
    profile_id: e
  });
}
async function to(i, e, t) {
  return i.callWS({
    type: "locklearn/orientation/preview",
    profile_id: e,
    answers: t
  });
}
async function so(i, e, t, s) {
  return i.callWS({
    type: "locklearn/orientation/apply",
    profile_id: e,
    answers: t,
    replace: s
  });
}
async function aa(i, e, t, s) {
  await i.callWS({
    type: "locklearn/profiles/delete",
    profile_id: e,
    action: t,
    ...s === void 0 ? {} : { confirmation: s }
  });
}
async function io(i, e) {
  return i.callWS({
    type: "locklearn/profiles/members",
    profile_id: e
  });
}
async function ao(i, e) {
  return i.callWS({
    type: "locklearn/profiles/share_targets",
    profile_id: e
  });
}
async function ra(i, e, t, s) {
  await i.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    role: s
  });
}
async function ro(i, e, t) {
  await i.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    remove: !0
  });
}
async function fr(i, e) {
  return Nt(i, "locklearn/tracks/list", {
    profile_id: e
  });
}
async function si(i, e) {
  return Nt(i, "locklearn/targets/list", {
    profile_id: e
  });
}
async function no(i, e) {
  return Nt(i, "locklearn/targets/discover", {
    profile_id: e
  });
}
async function oo(i, e, t) {
  return i.callWS({
    type: "locklearn/targets/create",
    profile_id: e,
    device_registry_id: t
  });
}
async function lo(i, e, t, s) {
  return i.callWS({
    type: "locklearn/targets/update",
    profile_id: e,
    target_id: t,
    ...s
  });
}
async function co(i, e, t) {
  return i.callWS({
    type: "locklearn/targets/test",
    profile_id: e,
    target_id: t
  });
}
async function ho(i, e, t) {
  return i.callWS({
    type: "locklearn/stats/get",
    profile_id: e,
    recent_verified_limit: 30,
    calibration_days: 7,
    confusion_limit: 20,
    ...t ? { track_id: t } : {}
  });
}
async function uo(i, e, t) {
  return (await i.callWS({
    type: "locklearn/difficulties/list",
    profile_id: e,
    ...t ? { track_id: t } : {}
  })).items;
}
async function po(i, e) {
  return i.callWS({
    type: "locklearn/tracks/create",
    ...e
  });
}
async function mo(i, e) {
  if (i.fetchWithAuth === void 0) throw new Error("Upload is unavailable");
  const t = await i.fetchWithAuth("/api/locklearn/profile-import", {
    method: "POST",
    headers: { "Content-Type": "application/zip" },
    body: e
  }), s = await t.json();
  if (!t.ok || s.upload_token === void 0)
    throw new Error(s.message ?? `HTTP ${t.status}`);
  return i.callWS({
    type: "locklearn/profiles/import_apply",
    upload_token: s.upload_token,
    activate: !0,
    wait: !0
  });
}
async function go(i, e, t) {
  return i.callWS({
    type: "locklearn/tracks/update",
    track_id: e,
    ...t
  });
}
async function fo(i, e) {
  await i.callWS({
    type: "locklearn/tracks/delete",
    track_id: e
  });
}
async function vo(i, e, t) {
  const { items: s } = await i.callWS({
    type: "locklearn/practice/deck",
    profile_id: e,
    track_id: t
  });
  return s;
}
async function bo(i, e, t) {
  return i.callWS({
    type: "locklearn/reading/get",
    profile_id: e,
    track_id: t
  });
}
async function yo(i, e, t) {
  const { items: s } = await i.callWS({
    type: "locklearn/drawing/characters",
    profile_id: e,
    track_id: t
  });
  return s;
}
async function $o(i, e, t) {
  const { model: s } = await i.callWS({
    type: "locklearn/drawing/model",
    profile_id: e,
    character: t
  });
  return s;
}
async function wo(i, e, t, s, a) {
  const { verdict: r } = await i.callWS({
    type: "locklearn/drawing/evaluate",
    profile_id: e,
    character: t,
    stroke_index: s,
    strokes: [a]
  });
  return r;
}
async function ko(i, e, t, s) {
  return i.callWS({
    type: "locklearn/drawing/evaluate",
    profile_id: e,
    character: t,
    strokes: s
  });
}
async function _o(i) {
  return (await i.callWS({
    type: "locklearn/datasets/list",
    limit: 1
  })).bundled_sources ?? [];
}
async function xo(i) {
  return Nt(i, "locklearn/packs/list");
}
async function So(i) {
  return Nt(i, "locklearn/datasets/list");
}
async function na(i, e, t, s) {
  return i.callWS({
    type: "locklearn/datasets/attributions",
    dataset_id: e,
    source_id: t,
    limit: 50,
    ...s ? { cursor: s } : {}
  });
}
async function To(i) {
  return (await i.callWS({
    type: "locklearn/datasets/refresh"
  })).items;
}
async function Ao(i, e, t) {
  return i.callWS({
    type: "locklearn/datasets/install",
    dataset_id: e,
    ...t ? { version: t } : {}
  });
}
async function qo(i, e, t) {
  return i.callWS({
    type: "locklearn/tracks/preview_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
async function Co(i, e, t) {
  return i.callWS({
    type: "locklearn/tracks/integrate_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
function vr(i, e, t) {
  return {
    type: i,
    track_id: e,
    ...t
  };
}
async function Eo(i, e, t) {
  return i.callWS(
    vr("locklearn/tracks/plan_preview", e, t)
  );
}
async function oa(i, e, t) {
  return i.callWS(
    vr("locklearn/tracks/plan_set", e, t)
  );
}
async function Uo(i, e) {
  return i.callWS({
    type: "locklearn/dashboard/get",
    profile_id: e
  });
}
async function Je(i, e, t, s, a = {}) {
  return i.callWS({
    type: "locklearn/session/availability",
    profile_id: e,
    track_id: t,
    session_type: s,
    settings: a
  });
}
async function pt(i, e, t, s, a = "mixed", r, o) {
  return i.callWS({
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
const zo = 100;
async function br(i, e, t, s) {
  return i.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "quiz",
    strategy: "practice",
    settings: {
      practice: !0,
      quiz_format: "mixed",
      card_keys: s.slice(0, zo),
      option_count: 4
    }
  });
}
async function Ro(i, e, t, s = 20) {
  return i.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "calibration",
    strategy: "calibration",
    settings: {
      requested_cards: s,
      quiz_format: "mixed",
      option_count: 4
    }
  });
}
async function jt(i, e, t, s) {
  return i.callWS({
    type: "locklearn/quiz/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: s
  });
}
async function Mo(i, e, t, s) {
  return i.callWS({
    type: "locklearn/quiz/evaluate",
    session_id: e,
    question_id: t,
    answer: s
  });
}
async function Po(i, e, t, s, a) {
  if (typeof a.submitted_text != "string" || a.grading_policy_kind === void 0 || a.grading_policy_version === void 0 || a.normalization_version === void 0)
    throw new Error("free-text report metadata is incomplete");
  return i.callWS({
    type: "locklearn/content/report",
    profile_id: e,
    track_id: t,
    card_key: s.card_key,
    learning_item_id: s.learning_item_id,
    prompt_facet_id: s.prompt_facet_id,
    answer_facet_id: s.answer_facet_id,
    submitted_text: a.submitted_text,
    normalized_submission: a.normalized_submission ?? null,
    grading_policy_kind: a.grading_policy_kind,
    grading_policy_version: a.grading_policy_version,
    normalization_version: a.normalization_version
  });
}
async function Et(i, e, t, s, a = !1, r) {
  return i.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "learn",
    strategy: "default",
    settings: {
      ...a ? { allow_early_learning: !0 } : {},
      ...r === void 0 ? {} : { card_keys: r }
    }
  });
}
async function Io(i, e, t, s) {
  return i.callWS({
    type: "locklearn/calibration/followup/status",
    profile_id: e,
    track_id: t
  });
}
async function yr(i, e, t, s) {
  return i.callWS({
    type: "locklearn/calibration/followup/start",
    profile_id: e,
    track_id: t,
    calibration_session_id: s
  });
}
async function re(i, e) {
  return i.callWS({
    type: "locklearn/session/get",
    session_id: e
  });
}
async function ys(i, e, t, s) {
  return i.callWS({
    type: "locklearn/session/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: s
  });
}
async function Do(i, e, t) {
  return i.callWS({
    type: "locklearn/lesson/list",
    profile_id: e,
    track_id: t
  });
}
async function No(i, e, t, s) {
  return i.callWS({
    type: "locklearn/lesson/section",
    profile_id: e,
    track_id: t,
    section_id: s
  });
}
async function Lo(i, e, t, s, a) {
  await i.callWS({
    type: "locklearn/lesson/progress",
    profile_id: e,
    track_id: t,
    section_id: s,
    ...a
  });
}
async function Oo(i, e, t, s) {
  const { results: a } = await i.callWS({
    type: "locklearn/lesson/search",
    profile_id: e,
    track_id: t,
    query: s
  });
  return a;
}
async function Fo(i, e, t, s) {
  const { sections: a } = await i.callWS({
    type: "locklearn/lesson/for_item",
    profile_id: e,
    track_id: t,
    learning_item_id: s
  });
  return a;
}
async function jo(i, e, t) {
  return i.callWS({
    type: "locklearn/case/list",
    profile_id: e,
    track_id: t
  });
}
async function Bo(i, e, t, s, a) {
  return i.callWS({
    type: "locklearn/case/start",
    profile_id: e,
    track_id: t,
    case_id: s,
    ...a
  });
}
async function la(i, e) {
  return i.callWS({ type: "locklearn/case/get", attempt_id: e });
}
async function Ho(i, e, t, s) {
  await i.callWS({
    type: "locklearn/case/save",
    attempt_id: e,
    question_key: t,
    answers: s
  });
}
async function Wo(i, e, t, s, a) {
  return i.callWS({
    type: "locklearn/case/answer",
    attempt_id: e,
    question_key: t,
    answers: s,
    language: a
  });
}
async function Ko(i, e, t) {
  return i.callWS({
    type: "locklearn/case/hint",
    attempt_id: e,
    question_key: t
  });
}
async function Vo(i, e, t) {
  return i.callWS({
    type: "locklearn/case/finish",
    attempt_id: e,
    language: t
  });
}
async function Go(i, e, t) {
  return i.callWS({
    type: "locklearn/case/reference",
    attempt_id: e,
    field_id: t
  });
}
async function Qo(i, e, t) {
  return i.callWS({
    type: "locklearn/exam_paper/list",
    profile_id: e,
    track_id: t
  });
}
async function Yo(i, e, t, s, a) {
  return i.callWS({
    type: "locklearn/exam_paper/start",
    profile_id: e,
    track_id: t,
    exam_paper_id: s,
    ...a
  });
}
async function ca(i, e) {
  return i.callWS({ type: "locklearn/exam_paper/get", attempt_id: e });
}
async function Jo(i, e, t, s, a) {
  await i.callWS({
    type: "locklearn/exam_paper/save",
    attempt_id: e,
    part: t,
    question_key: s,
    answers: a
  });
}
async function Zo(i, e, t) {
  return i.callWS({
    type: "locklearn/exam_paper/finish",
    attempt_id: e,
    force: t
  });
}
async function Xo(i, e, t, s) {
  return i.callWS({
    type: "locklearn/exam_paper/reference",
    attempt_id: e,
    part: t,
    field_id: s
  });
}
async function el(i, e, t) {
  return i.callWS({
    type: "locklearn/exercise/reference",
    draw_id: e,
    field_id: t
  });
}
async function tl(i, e, t, s) {
  return i.callWS({
    type: "locklearn/exercise/answer",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answers: s.answers,
    language: s.language,
    ...s.early ? { force_early: !0 } : {},
    presentation_to_answer_ms: s.elapsedMs
  });
}
async function sl(i, e, t) {
  return i.callWS({
    type: "locklearn/exercise/hint",
    session_id: e,
    question_id: t
  });
}
async function ii(i, e) {
  return i.callWS({
    type: "locklearn/session/complete",
    session_id: e.id,
    expected_version: e.version
  });
}
async function ai(i, e) {
  return ii(i, await re(i, e));
}
async function $r(i, e, t, s, a) {
  return i.callWS({
    type: "locklearn/progress/set_user_state",
    profile_id: e,
    track_id: t,
    card_key: s,
    user_state: a
  });
}
async function il(i, e, t, s, a) {
  return i.callWS({
    type: "locklearn/cards/concerned/list",
    profile_id: e,
    track_id: t,
    filter: s,
    mode: a
  });
}
async function wr(i, e, t, s) {
  return i.callWS({
    type: "locklearn/cards/learn_instead",
    profile_id: e,
    track_id: t,
    card_key: s
  });
}
async function kr(i, e, t, s) {
  return i.callWS({
    type: "locklearn/reminders/ready/status",
    profile_id: e,
    track_id: t,
    mode: s
  });
}
async function _r(i, e, t, s) {
  return i.callWS({
    type: "locklearn/reminders/ready/arm",
    profile_id: e,
    track_id: t,
    mode: s
  });
}
async function xr(i, e, t, s) {
  return i.callWS({
    type: "locklearn/reminders/ready/cancel",
    profile_id: e,
    track_id: t,
    mode: s
  });
}
async function Sr(i, e, t, s, a) {
  return i.callWS({
    type: "locklearn/content/report_question",
    profile_id: e,
    track_id: t,
    card_key: s.card_key,
    learning_item_id: s.learning_item_id,
    prompt_facet_id: s.prompt_facet_id,
    answer_facet_id: s.answer_facet_id,
    reason: "user_reported_question",
    ...s.payload.exercise === void 0 ? {} : { draw_id: s.payload.exercise.draw_id },
    ...a === void 0 || a.trim() === "" ? {} : { message: a.trim() }
  });
}
async function Tr(i, e, t, s) {
  return i.callWS({
    type: "locklearn/annotations/create",
    profile_id: e,
    card_key: t,
    note: s.trim()
  });
}
async function al(i, e, t, s) {
  return i.callWS({
    type: "locklearn/annotations/update",
    profile_id: e,
    annotation_id: t,
    note: s.trim()
  });
}
async function rl(i, e, t, s) {
  return i.callWS({
    type: "locklearn/leeches/reactivate",
    profile_id: e,
    track_id: t,
    card_key: s
  });
}
async function nl(i, e, t, s = 20) {
  return i.callWS({
    type: "locklearn/session/start",
    profile_id: e,
    track_id: t,
    session_type: "learn",
    strategy: "default",
    settings: {
      requested_cards: s,
      leeches_only: !0
    }
  });
}
async function ol(i, e, t, s) {
  return i.callWS({
    type: "locklearn/exam/start",
    profile_id: e,
    track_id: t,
    requested_cards: s.requestedCards,
    ...s.contentTypes === void 0 ? {} : { content_types: s.contentTypes },
    ...s.direction === void 0 ? {} : { direction: s.direction },
    ...s.packId === void 0 ? {} : { pack_id: s.packId },
    ...s.packVersionId === void 0 ? {} : { pack_version_id: s.packVersionId },
    ...s.levels === void 0 ? {} : { levels: s.levels },
    ...s.tags === void 0 ? {} : { tags: s.tags },
    ...s.shuffle === void 0 ? {} : { shuffle: s.shuffle },
    ...s.optionCount === void 0 ? {} : { option_count: s.optionCount }
  });
}
async function ll(i, e, t, s) {
  return i.callWS({
    type: "locklearn/exam/answer",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    selected_answer_id: s
  });
}
async function cl(i, e) {
  return i.callWS({
    type: "locklearn/exam/finish",
    session_id: e.id,
    expected_version: e.version
  });
}
async function da(i, e) {
  return i.callWS({
    type: "locklearn/exam/result",
    session_id: e
  });
}
async function dl(i, e) {
  return i.callWS({
    type: "locklearn/exam/history",
    profile_id: e,
    limit: 20
  });
}
async function hl(i, e, t) {
  return i.callWS({
    type: "locklearn/session/pause",
    session_id: e.id,
    expected_version: e.version,
    paused: t
  });
}
var ul = Object.defineProperty, pl = Object.getOwnPropertyDescriptor, _e = (i, e, t, s) => {
  for (var a = s > 1 ? void 0 : s ? pl(e, t) : e, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = (s ? o(e, t, a) : o(a)) || a);
  return s && a && ul(e, t, a), a;
};
let oe = class extends y {
  constructor() {
    super(...arguments), this.profileId = "", this.trackId = "", this.filter = "current_waiting_context", this.mode = "learn", this.language = "en", this.timeZone = "UTC", this.cards = [], this.loading = !0, this.errorMessage = "";
  }
  connectedCallback() {
    super.connectedCallback(), this.refresh();
  }
  updated(i) {
    (i.has("profileId") || i.has("trackId") || i.has("filter") || i.has("mode")) && this.refresh();
  }
  tr(i) {
    return q(this.language, i);
  }
  filterCopy() {
    const i = this.language === "fr", s = {
      known_pending: { en: ["Already-known cards to verify", "These cards were marked as already known and will be verified later."], fr: ["Cartes déjà connues à vérifier", "Ces cartes ont été marquées comme déjà connues et seront vérifiées plus tard."] },
      suspended: { en: ["Suspended cards", "These cards are excluded until you reactivate them."], fr: ["Cartes suspendues", "Ces cartes restent exclues tant que vous ne les réactivez pas."] },
      buried: { en: ["Cards temporarily set aside", "These cards are temporarily hidden from normal sessions."], fr: ["Cartes mises de côté temporairement", "Ces cartes sont temporairement retirées des sessions normales."] },
      prerequisite_support: { en: ["Prerequisites to learn first", "These prerequisite cards currently block other material."], fr: ["Prérequis à apprendre d’abord", "Ces cartes prérequises bloquent actuellement d’autres contenus."] },
      current_waiting_context: { en: ["Cards currently waiting", "These cards explain why the current mode is not ready yet."], fr: ["Cartes actuellement en attente", "Ces cartes expliquent pourquoi ce mode n’est pas encore disponible."] }
    }[this.filter][i ? "fr" : "en"];
    return { title: s[0], body: s[1] };
  }
  stateLabel(i) {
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
    }[i] ?? ["Waiting", "En attente"])[e ? 1 : 0];
  }
  horizonLabel(i) {
    const e = new Date(i);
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
        const i = await il(
          this.hass,
          this.profileId,
          this.trackId,
          this.filter,
          this.mode
        );
        this.cards = i.cards;
      } catch (i) {
        this.errorMessage = i instanceof Error ? i.message : String(i);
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
  async apply(i) {
    if (this.hass !== void 0) {
      this.loading = !0, this.errorMessage = "";
      try {
        i.action === "learn_instead" ? await wr(this.hass, this.profileId, this.trackId, i.card_key) : i.action === "reactivate" && await $r(this.hass, this.profileId, this.trackId, i.card_key, "active"), await this.refresh(), this.dispatchEvent(new CustomEvent("locklearn-concerned-cards-changed", {
          bubbles: !0,
          composed: !0
        }));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e), this.loading = !1;
      }
    }
  }
  renderCard(i) {
    return n`
      <li>
        <div>
          ${i.prompt.blocks.map((e, t) => Me(e, t === 0))}
        </div>
        <div class="meta">
          ${this.stateLabel(i.user_state)}
          ${i.horizon_utc === null ? l : n` · ${this.horizonLabel(i.horizon_utc)}`}
        </div>
        ${i.action === null ? l : n`
              <div class="actions">
                <button class="primary" @click=${() => {
      this.apply(i);
    }} ?disabled=${this.loading}>
                  ${i.action === "learn_instead" ? this.tr("cards.learnInstead") : this.tr("cards.reactivate")}
                </button>
                ${i.action === "learn_instead" ? n`<span class="meta">${this.language === "fr" ? "Annule le marquage « déjà connue » et remet cette carte dans l’apprentissage normal." : "Cancels the already-known mark and returns this card to normal learning."}</span>` : i.action === "reactivate" ? n`<span class="meta">${this.language === "fr" ? "Remet cette carte dans les sessions normales." : "Returns this card to normal sessions."}</span>` : l}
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
        ${!this.loading && this.cards.length === 0 ? n`<p>${this.tr("cards.noneConcerned")}</p>` : n`<ul>${this.cards.map((i) => this.renderCard(i))}</ul>`}
      </section>
    `;
  }
};
oe.styles = [
  cr,
  Dt,
  b`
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
_e([
  p({ attribute: !1 })
], oe.prototype, "hass", 2);
_e([
  p()
], oe.prototype, "profileId", 2);
_e([
  p()
], oe.prototype, "trackId", 2);
_e([
  p()
], oe.prototype, "filter", 2);
_e([
  p()
], oe.prototype, "mode", 2);
_e([
  p()
], oe.prototype, "language", 2);
_e([
  p()
], oe.prototype, "timeZone", 2);
_e([
  h()
], oe.prototype, "cards", 2);
_e([
  h()
], oe.prototype, "loading", 2);
_e([
  h()
], oe.prototype, "errorMessage", 2);
oe = _e([
  Ue("locklearn-concerned-cards")
], oe);
const ml = 64, gl = 2048, fl = 4e-3, vl = 1500, bl = -1, yl = 2;
function $l(i) {
  return i === "pen" || i === "touch" ? i : "mouse";
}
function ha(i) {
  return Math.min(yl, Math.max(bl, i));
}
function wl(i, e, t) {
  const s = Math.min(t.width, t.height);
  return s <= 0 ? [0, 0] : [
    ha((i - t.left) / s),
    ha((e - t.top) / s)
  ];
}
class kl {
  constructor() {
    this.lastPenTime = Number.NEGATIVE_INFINITY;
  }
  get active() {
    return this.activePointerId;
  }
  accepts(e) {
    return this.activePointerId !== void 0 ? e.kind === "pen" && this.activeKind === "touch" : !(e.kind === "touch" && e.time - this.lastPenTime < vl);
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
class _l {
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
    return t !== void 0 && Math.hypot(e.x - t.x, e.y - t.y) < fl ? !1 : (this.points.length >= gl && this.thin(), this.points.push({
      x: e.x,
      y: e.y,
      pressure: Ar(e.pressure)
    }), !0);
  }
  finish() {
    const e = this.points;
    return this.points = [], e;
  }
  thin() {
    const e = this.points[this.points.length - 1];
    this.points = this.points.filter((t, s) => s % 2 === 0), e !== void 0 && this.points[this.points.length - 1] !== e && this.points.push(e);
  }
}
function Ar(i) {
  return !Number.isFinite(i) || i <= 0 ? 0.5 : Math.min(1, i);
}
function ua(i, e) {
  return e !== "pen" ? 0.022 : 0.022 * (0.55 + 0.9 * Ar(i));
}
function xl(i) {
  return i.map((e) => [pa(e.x), pa(e.y)]);
}
function pa(i) {
  return Math.round(i * 1e4) / 1e4;
}
function qr(i) {
  let e = 0;
  for (let t = 1; t < i.length; t += 1)
    e += Math.hypot(
      i[t][0] - i[t - 1][0],
      i[t][1] - i[t - 1][1]
    );
  return e;
}
function Cr(i, e) {
  if (i.length === 0) return [];
  const t = qr(i);
  if (t <= 0 || i.length < 2)
    return Array.from({ length: e }, () => i[0]);
  const s = t / (e - 1), a = [i[0]];
  let r = 0, o = s;
  for (let c = 1; c < i.length; c += 1) {
    const d = i[c - 1], u = i[c], g = Math.hypot(u[0] - d[0], u[1] - d[1]);
    for (; g > 0 && r + g >= o && a.length < e - 1; ) {
      const m = (o - r) / g;
      a.push([
        d[0] + (u[0] - d[0]) * m,
        d[1] + (u[1] - d[1]) * m
      ]), o += s;
    }
    r += g;
  }
  for (; a.length < e; ) a.push(i[i.length - 1]);
  return a;
}
function Sl(i) {
  return i === void 0 ? [] : i.strokes.map(
    (e) => e.map((t) => [t[0], t[1]])
  );
}
function Tl(i) {
  return i.map((e) => `${Math.round(e[0] * 1e3)},${Math.round(e[1] * 1e3)}`).join(" ");
}
const ss = 0.055, Al = 0.05, ql = 1.25, Cl = 0.3, El = 0.05, ma = 0.04;
function Ul(i, e, t) {
  const s = t[0] - e[0], a = t[1] - e[1], r = s * s + a * a, o = r === 0 ? 0 : Math.min(1, Math.max(0, ((i[0] - e[0]) * s + (i[1] - e[1]) * a) / r));
  return Math.hypot(i[0] - e[0] - s * o, i[1] - e[1] - a * o);
}
function ga(i, e) {
  let t = Number.POSITIVE_INFINITY;
  for (let s = 1; s < e.length; s += 1)
    t = Math.min(t, Ul(i, e[s - 1], e[s]));
  return t;
}
function zl(i) {
  const e = qr(i), t = Cr(i, 49), s = (u) => {
    const g = e <= 0 ? 0 : Math.min(1, u / e) * (t.length - 1), m = Math.min(t.length - 2, Math.floor(g)), f = t[m], v = t[m + 1], x = Math.hypot(v[0] - f[0], v[1] - f[1]) || 1, te = g - m;
    return {
      point: [f[0] + (v[0] - f[0]) * te, f[1] + (v[1] - f[1]) * te],
      ux: (v[0] - f[0]) / x,
      uy: (v[1] - f[1]) / x
    };
  }, a = (u, g, m, f = ss) => [
    u[0] + g * f,
    u[1] + m * f
  ], r = s(0), o = Math.SQRT1_2, c = [
    [a(r.point, -r.ux, -r.uy)],
    [
      a(r.point, (-r.ux - r.uy) * o, (-r.uy + r.ux) * o),
      a(r.point, (-r.ux + r.uy) * o, (-r.uy - r.ux) * o)
    ]
  ], d = Math.min(Cl, e * 0.6);
  for (let u = 0; u <= d + 1e-9; u += El) {
    const g = s(u);
    c.push([
      a(g.point, -g.uy, g.ux),
      a(g.point, g.uy, -g.ux)
    ]);
  }
  return c.push([a(r.point, -r.ux, -r.uy, ss * 2)]), c;
}
function Rl(i, e, t, s) {
  const a = (c) => c >= ma && c <= 1 - ma;
  if (!a(i[0]) || !a(i[1])) return 0;
  let r = Number.POSITIVE_INFINITY;
  t.forEach((c, d) => {
    d !== e && (r = Math.min(r, ga(i, c)));
  });
  let o = Number.POSITIVE_INFINITY;
  for (const c of s)
    o = Math.min(o, Math.hypot(i[0] - c[0], i[1] - c[1]));
  return Math.min(
    r / (ss * ql),
    o / Al,
    ga(i, t[e]) / (ss * 0.75)
  );
}
function Ml(i) {
  const e = [];
  return i.forEach((t, s) => {
    let a, r = Number.NEGATIVE_INFINITY, o;
    for (const c of zl(t)) {
      let d, u = Number.NEGATIVE_INFINITY;
      for (const g of c) {
        const m = Rl(g, s, i, e);
        m > u && ([d, u] = [g, m]);
      }
      if (d !== void 0 && u >= 1) {
        o = d;
        break;
      }
      d !== void 0 && u > r && ([a, r] = [d, u]);
    }
    e.push(o ?? a ?? t[0]);
  }), e;
}
const fa = /* @__PURE__ */ new WeakMap();
function Pl(i) {
  if (i === void 0) return [];
  const e = fa.get(i);
  if (e !== void 0) return e;
  const t = Sl(i), s = Ml(t), a = t.map((r, o) => {
    const c = Cr(r, 12), d = c[0], u = c[2] ?? c[c.length - 1], g = Math.hypot(u[0] - d[0], u[1] - d[1]) || 1, m = (u[0] - d[0]) / g, f = (u[1] - d[1]) / g, v = [d[0] + m * 0.085, d[1] + f * 0.085], x = [d[0] + m * 0.04, d[1] + f * 0.04], te = [
      v,
      [x[0] - f * 0.024, x[1] + m * 0.024],
      [x[0] + f * 0.024, x[1] - m * 0.024]
    ].map((lt) => `${Math.round(lt[0] * 1e3)},${Math.round(lt[1] * 1e3)}`).join(" ");
    return {
      index: o,
      points: Tl(r),
      start: [Math.round(d[0] * 1e3), Math.round(d[1] * 1e3)],
      label: [Math.round(s[o][0] * 1e3), Math.round(s[o][1] * 1e3)],
      arrow: te
    };
  });
  return fa.set(i, a), a;
}
function va(i) {
  const e = /* @__PURE__ */ new Map(), t = [];
  for (const s of i) {
    if (s.drawn_index === null) {
      s.model_index !== null && t.push(s.model_index);
      continue;
    }
    const a = e.get(s.drawn_index) ?? {
      severity: "minor",
      kinds: [],
      modelIndex: null
    };
    s.severity === "major" && (a.severity = "major"), a.kinds.includes(s.kind) || a.kinds.push(s.kind), s.model_index !== null && s.kind !== "extra_stroke" && (a.modelIndex = s.model_index), e.set(s.drawn_index, a);
  }
  return t.sort((s, a) => s - a), { drawn: e, missing: t };
}
const Is = {
  en: {
    surface: "Drawing area",
    undo: "Undo last stroke",
    clear: "Clear",
    strokeCount: (i) => i === 1 ? "1 stroke drawn" : `${i} strokes drawn`,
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
    strokeCount: (i) => i <= 1 ? `${i} trait tracé` : `${i} traits tracés`,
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
var Il = Object.defineProperty, Dl = Object.getOwnPropertyDescriptor, ce = (i, e, t, s) => {
  for (var a = s > 1 ? void 0 : s ? Dl(e, t) : e, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = (s ? o(e, t, a) : o(a)) || a);
  return s && a && Il(e, t, a), a;
};
let Q = class extends y {
  constructor() {
    super(...arguments), this.guide = "outline", this.nextStroke = -1, this.disabled = !1, this.leftHanded = !1, this.language = "en", this.defects = [], this.strokeCount = 0, this.playing = !1, this.strokes = [], this.recorder = new _l(), this.gate = new kl(), this.activeKind = "mouse";
  }
  /** Strokes drawn so far, as sent to the backend. */
  getStrokes() {
    return this.strokes.map((i) => xl(i.ink));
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
  updated(i) {
    i.has("defects") && this.redraw();
  }
  get labels() {
    return Is[this.language] ?? Is.en;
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
  sample(i) {
    const e = this.activeRect ?? this.pad?.getBoundingClientRect(), [t, s] = e === void 0 ? [0, 0] : wl(i.clientX, i.clientY, e);
    return {
      pointerId: i.pointerId,
      kind: $l(i.pointerType),
      x: t,
      y: s,
      pressure: i.pressure,
      time: i.timeStamp
    };
  }
  onPointerDown(i) {
    if (i.pointerType === "pen" && this.gate.notePen(i.timeStamp), this.disabled || this.strokes.length >= ml || i.pointerType === "mouse" && i.button !== 0) return;
    this.activeRect = this.pad?.getBoundingClientRect();
    const e = this.sample(i), t = this.gate.active;
    if (this.gate.begin(e)) {
      if (i.preventDefault(), t !== void 0)
        try {
          this.pad?.releasePointerCapture(t);
        } catch {
        }
      try {
        this.pad?.setPointerCapture(i.pointerId);
      } catch {
      }
      this.activeKind = e.kind, this.recorder.finish(), t !== void 0 && this.redraw(), this.recorder.add(e), this.paintLive();
    }
  }
  onPointerMove(i) {
    if (!this.gate.owns(i.pointerId)) {
      i.pointerType === "pen" && this.gate.notePen(i.timeStamp);
      return;
    }
    i.preventDefault();
    const e = i.getCoalescedEvents?.() ?? [];
    for (const t of e.length > 0 ? e : [i])
      this.recorder.add(this.sample(t)) && this.paintLive();
  }
  /** Also ends a stroke whose pointer capture was lost without a pointerup. */
  onPointerUp(i) {
    if (!this.gate.owns(i.pointerId)) return;
    this.gate.end(this.sample(i)), this.activeRect = void 0;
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
  onPointerCancel(i) {
    this.gate.owns(i.pointerId) && (this.gate.end(this.sample(i)), this.activeRect = void 0, this.recorder.finish(), this.redraw());
  }
  onKeyDown(i) {
    this.disabled || (i.key === "Backspace" || i.key === "z" && (i.ctrlKey || i.metaKey)) && (i.preventDefault(), this.undo());
  }
  resizeCanvas() {
    const i = this.canvas;
    if (!i) return;
    const e = Math.round(i.clientWidth * (globalThis.devicePixelRatio || 1));
    e > 0 && i.width !== e && (i.width = e, i.height = e), this.redraw();
  }
  tone(i) {
    const e = this.renderRoot.querySelector(`.probe.${i}`);
    return e === null ? "#000" : getComputedStyle(e).color;
  }
  redraw() {
    const i = this.canvas?.getContext("2d");
    if (!i) return;
    i.clearRect(0, 0, i.canvas.width, i.canvas.height);
    const e = va(this.defects);
    this.strokes.forEach((t, s) => {
      const a = e.drawn.get(s)?.severity ?? "ink";
      this.paintInk(i, t.ink, t.kind, this.tone(a));
    });
  }
  paintLive() {
    const i = this.canvas?.getContext("2d");
    if (!i) return;
    const e = this.recorder.ink;
    this.paintInk(i, e.slice(-2), this.activeKind, this.tone("ink"));
  }
  paintInk(i, e, t, s) {
    const a = i.canvas.width;
    if (i.strokeStyle = s, i.fillStyle = s, i.lineCap = "round", i.lineJoin = "round", e.length === 1) {
      i.beginPath(), i.arc(
        e[0].x * a,
        e[0].y * a,
        ua(e[0].pressure, t) * a / 2,
        0,
        Math.PI * 2
      ), i.fill();
      return;
    }
    for (let r = 1; r < e.length; r += 1) {
      const o = e[r - 1], c = e[r];
      i.lineWidth = ua((o.pressure + c.pressure) / 2, t) * a, i.beginPath(), i.moveTo(o.x * a, o.y * a), i.lineTo(c.x * a, c.y * a), i.stroke();
    }
  }
  /** Maps model coordinates onto a free drawing that was fitted to the model. */
  get modelTransform() {
    const i = this.alignment;
    return i === void 0 || !(i.scale > 0) ? "" : `translate(${-i.dx / i.scale * 1e3} ${-i.dy / i.scale * 1e3}) scale(${1 / i.scale})`;
  }
  renderGuide(i) {
    if (this.guide === "none") return l;
    const e = i[this.nextStroke];
    return N`
      ${i.map((t) => N`<polyline class="ghost" points=${t.points} />`)}
      ${this.playing ? i.map(
      (t) => N`<polyline class="play" pathLength="1" style="--i:${t.index}"
                  points=${t.points} />`
    ) : l}
      ${e === void 0 ? l : N`<polyline class="hint" points=${e.points} />`}
    `;
  }
  /** Guide marks drawn above the ink, so that the strokes drawn do not hide them. */
  renderGuideMarks(i) {
    if (this.guide === "none") return l;
    const e = i[this.nextStroke];
    return N`
      ${e === void 0 ? l : N`<circle class="start" cx=${e.start[0]} cy=${e.start[1]} r="30" />
              <polygon class="arrow" points=${e.arrow} />`}
      ${this.guide === "numbers" ? i.map(
      (t) => N`<text class="number" x=${t.label[0]} y=${t.label[1]}>${t.index + 1}</text>`
    ) : l}
    `;
  }
  renderFeedback(i) {
    if (this.defects.length === 0 || i.length === 0) return l;
    const e = va(this.defects), t = [...e.drawn.values()].filter(
      (s) => s.modelIndex !== null && i[s.modelIndex] !== void 0
    );
    return N`
      <g transform=${this.modelTransform}>
        ${t.map(
      (s) => N`<polyline class="model ${s.severity}"
              points=${i[s.modelIndex ?? 0].points} />`
    )}
        ${e.missing.filter((s) => i[s] !== void 0).map(
      (s) => N`<polyline class="model missing" points=${i[s].points} />`
    )}
      </g>
    `;
  }
  render() {
    const i = this.labels, e = Pl(this.model), t = this.strokeCount === 0;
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
          aria-label=${i.surface}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerCancel}
          @lostpointercapture=${this.onPointerUp}
          @keydown=${this.onKeyDown}
          @contextmenu=${(s) => s.preventDefault()}
        ></div>
      </div>
      <div class="tools">
        <button
          type="button"
          class="undo"
          aria-label=${i.undo}
          title=${i.undo}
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
          aria-label=${i.clear}
          title=${i.clear}
          ?disabled=${t || this.disabled}
          @click=${this.clear}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          </svg>
        </button>
        <p class="status" aria-live="polite">${i.strokeCount(this.strokeCount)}</p>
      </div>
      <span class="probe ink" style="color:var(--_ink)"></span>
      <span class="probe minor" style="color:var(--_minor)"></span>
      <span class="probe major" style="color:var(--_major)"></span>
    `;
  }
};
Q.styles = b`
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
ce([
  p({ attribute: !1 })
], Q.prototype, "model", 2);
ce([
  p()
], Q.prototype, "guide", 2);
ce([
  p({ type: Number, attribute: "next-stroke" })
], Q.prototype, "nextStroke", 2);
ce([
  p({ type: Boolean, reflect: !0 })
], Q.prototype, "disabled", 2);
ce([
  p({ type: Boolean, reflect: !0, attribute: "left-handed" })
], Q.prototype, "leftHanded", 2);
ce([
  p()
], Q.prototype, "language", 2);
ce([
  p({ attribute: !1 })
], Q.prototype, "defects", 2);
ce([
  p({ attribute: !1 })
], Q.prototype, "alignment", 2);
ce([
  h()
], Q.prototype, "strokeCount", 2);
ce([
  h()
], Q.prototype, "playing", 2);
ce([
  Ne("canvas")
], Q.prototype, "canvas", 2);
ce([
  Ne(".pad")
], Q.prototype, "pad", 2);
Q = ce([
  Ue("locklearn-draw-surface")
], Q);
var Nl = Object.defineProperty, Ll = Object.getOwnPropertyDescriptor, E = (i, e, t, s) => {
  for (var a = s > 1 ? void 0 : s ? Ll(e, t) : e, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = (s ? o(e, t, a) : o(a)) || a);
  return s && a && Nl(e, t, a), a;
};
const ri = b`
  :focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 3px;
  }
`;
let Ze = class extends y {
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
Ze.shadowRootOptions = { ...y.shadowRootOptions, delegatesFocus: !0 };
Ze.styles = [
  ri,
  b`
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
E([
  p()
], Ze.prototype, "variant", 2);
E([
  p({ type: Boolean, reflect: !0 })
], Ze.prototype, "disabled", 2);
E([
  p()
], Ze.prototype, "label", 2);
Ze = E([
  Ue("ll-button")
], Ze);
let is = class extends y {
  constructor() {
    super(...arguments), this.lit = !1;
  }
  render() {
    return n`<slot></slot>`;
  }
};
is.styles = b`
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
E([
  p({ type: Boolean, reflect: !0 })
], is.prototype, "lit", 2);
is = E([
  Ue("ll-card")
], is);
let as = class extends y {
  constructor() {
    super(...arguments), this.tone = "neutral";
  }
  render() {
    return n`<slot></slot>`;
  }
};
as.styles = b`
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
E([
  p({ reflect: !0 })
], as.prototype, "tone", 2);
as = E([
  Ue("ll-chip")
], as);
const Ol = 40;
function Fl(i, e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0;
  return { value: Number.isFinite(i) ? Math.min(Math.max(i, 0), t) : 0, max: t };
}
let Xe = class extends y {
  constructor() {
    super(...arguments), this.value = 0, this.max = 0, this.started = 0, this.label = "";
  }
  render() {
    const { value: i, max: e } = Fl(this.value, this.max), t = Number.isInteger(e) && e > 0 && e <= Ol;
    return n`<div
      class="track"
      role="progressbar"
      aria-label=${this.label}
      aria-valuemin="0"
      aria-valuemax=${e}
      aria-valuenow=${i}
    >
      ${t ? Array.from(
      { length: e },
      (s, a) => n`<span
                class="tick ${a < i ? "on" : a < i + this.started ? "started" : ""}"
              ></span>`
    ) : n`<span class="bar"
            ><div class="fill" style="width: ${e === 0 ? 0 : i / e * 100}%"></div
          ></span>`}
    </div>`;
  }
};
Xe.styles = b`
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
E([
  p({ type: Number })
], Xe.prototype, "value", 2);
E([
  p({ type: Number })
], Xe.prototype, "max", 2);
E([
  p({ type: Number })
], Xe.prototype, "started", 2);
E([
  p()
], Xe.prototype, "label", 2);
Xe = E([
  Ue("ll-progress")
], Xe);
let et = class extends y {
  constructor() {
    super(...arguments), this.open = !1, this.heading = "", this.closeLabel = "";
  }
  updated(i) {
    i.has("open") && (this.open && !this.dialog.open ? this.dialog.showModal() : !this.open && this.dialog.open && this.dialog.close());
  }
  requestClose(i) {
    i.preventDefault(), this.dispatchEvent(new CustomEvent("ll-close", { bubbles: !0, composed: !0 }));
  }
  handleClick(i) {
    if (i.target !== this.dialog) return;
    const e = this.dialog.getBoundingClientRect();
    i.clientX >= e.left && i.clientX <= e.right && i.clientY >= e.top && i.clientY <= e.bottom || this.requestClose(i);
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
et.styles = [
  ri,
  b`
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
E([
  p({ type: Boolean, reflect: !0 })
], et.prototype, "open", 2);
E([
  p()
], et.prototype, "heading", 2);
E([
  p()
], et.prototype, "closeLabel", 2);
E([
  Ne("dialog")
], et.prototype, "dialog", 2);
et = E([
  Ue("ll-sheet")
], et);
let tt = class extends y {
  constructor() {
    super(...arguments), this.items = [], this.current = "", this.label = "", this.wide = !1;
  }
  select(i) {
    this.dispatchEvent(
      new CustomEvent("ll-navigate", {
        detail: { id: i },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    return n`<nav aria-label=${this.label}>
      ${this.items.map(
      (i) => n`<button
          type="button"
          aria-current=${i.id === this.current ? "page" : l}
          @click=${() => this.select(i.id)}
        >
          ${i.icon ?? l}<span>${i.label}</span>
        </button>`
    )}
    </nav>`;
  }
};
tt.styles = [
  ri,
  b`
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
E([
  p({ attribute: !1 })
], tt.prototype, "items", 2);
E([
  p()
], tt.prototype, "current", 2);
E([
  p()
], tt.prototype, "label", 2);
E([
  p({ type: Boolean, reflect: !0 })
], tt.prototype, "wide", 2);
tt = E([
  Ue("ll-nav")
], tt);
const jl = "3.6.1", Bl = { ambulance: ["救急車"], ant: ["蟻"], apple: ["林檎"], arm: ["腕"], art_class: ["美術"], "ask_,_to": ["質問"], aubergine: ["茄子"], back: ["背中"], back_garden: ["庭"], bad: ["悪い"], "bathe_,_to": ["お風呂に入る"], beach: ["浜辺"], bed_time: ["寝る"], bee_honey: ["蜂"], behind: ["後ろ"], bell: ["鐘"], beside_next_to: ["隣"], between: ["間"], "bite_,_to": ["噛む"], blackboard: ["黒板"], "blow_,_to": ["吹く"], body_outline: ["体"], bonfire: ["焚き火"], bookcase: ["本棚"], brain: ["脳"], branch: ["枝"], "break_,_to": ["割る"], break_2: ["折る"], breakfast_1: ["朝食"], bright_room: ["明るい"], broad_beans: ["豆"], broken: ["壊れる"], broken_bone: ["骨折"], "brush_teeth_,_to": ["歯磨き", "歯を磨く", "磨く"], "build_,_to": ["建てる"], burn: ["燃える"], "burn_2_,_to": ["火傷"], busy: ["忙しい"], butterfly: ["蝶"], calculator: ["電卓"], "call_out_,_to": ["呼ぶ"], carpenter_1a: ["大工"], carrot: ["人参"], "carry_books_,_to": ["運ぶ"], ceiling: ["天井"], "change_,_to": ["変わる"], "change_clothes_,_to": ["着替える"], "chase_,_to": ["追う", "追いかける"], cheek: ["頬"], chestnuts: ["栗"], chicken: ["鶏肉"], chimney: ["煙突"], chin: ["顎"], church: ["教会"], cigarette: ["煙草"], "clap_hands_,_to": ["拍手"], class_room: ["教室"], clean_room: ["綺麗"], "climb_tree_,_to": ["登る"], "close_door_,_to": ["閉める"], cloudy: ["曇り", "曇る"], coat: ["上着"], "come_,_to": ["来る"], correct: ["正しい"], "count_,_to": ["数える"], crab: ["蟹"], cucumber: ["胡瓜"], cut: ["傷"], "cut_with_scissors_,_to": ["切る"], daughter: ["娘"], deep: ["深い"], deer: ["鹿"], "deliver_,_to": ["配達"], dentist_1a: ["歯医者"], desk: ["机"], "dig_,_to": ["掘る"], dinner_hot: ["夕食"], dirty: ["汚い"], dove: ["鳩"], "draw_,_to": ["描く"], drawer: ["引き出し"], "dream_,_to": ["夢"], "drink_3_,_to": ["飲む"], "drive_,_to": ["運転", "運転する"], drum: ["太鼓"], dry: ["乾く"], duck: ["鴨"], east: ["東"], "eat_,_to": ["食べる"], elbow: ["肘"], envelope: ["封筒"], "escape_,_to": ["逃げる"], eyebrow: ["眉"], "fall_off_,_to": ["落ちる"], "fall_over_,_to": ["転ぶ"], farmer_1a: ["農家"], fast_2: ["速い"], feather: ["羽"], field: ["畑"], finger: ["指"], fire_engine: ["消防車"], first: ["最初"], "fish_,_to": ["釣り", "釣る"], flame: ["炎"], floor: ["床"], flute: ["笛"], "fold_clothes_,_to": ["畳む"], fox: ["狐"], fridge: ["冷蔵庫"], frog: ["蛙"], front_door: ["戸", "扉"], future: ["未来"], geography: ["地理"], "get_off_bus_,_to": ["降りる"], "get_on_bus_,_to": ["乗る"], "give_,_to": ["渡す"], gloves: ["手袋"], "go_,_to": ["行く"], "go_in_,_to": ["入る"], "go_out_2_,_to": ["出る"], gold_bar: ["金"], good: ["良い"], grandfather: ["祖父"], grandmother: ["祖母"], grapes: ["葡萄"], ground: ["地面"], "grow_,_to": ["育つ"], half: ["半分"], "hang_coat_,_to": ["掛ける"], head: ["頭"], headache: ["頭痛"], "hear_,_to": ["聞く"], heart: ["心臓"], hello: ["挨拶"], high: ["高い"], "hike_,_to": ["山登り", "登山"], hip: ["腰"], history_class: ["歴史"], "hold_,_to": ["持つ"], honey: ["蜂蜜"], "hoover_,_to": ["掃除", "掃除する"], "hug_,_to": ["抱く"], husband: ["夫"], in: ["中"], in_front: ["前"], "jump_,_to": ["跳ぶ"], "kick_ball_1_,_to": ["蹴る"], knee: ["膝"], "knit_,_to": ["編む"], "lady_-_face": ["顔"], large: ["大きい"], last: ["最後"], leg: ["脚"], lips_1: ["唇"], little: ["小さい"], long: ["長い"], long_hair: ["髪"], lost: ["迷う"], lunch_1: ["昼食"], "make_,_to": ["作る"], maths_class: ["数学"], "meet_,_to": ["会う"], mirror_1: ["鏡"], mistake_no_wrong: ["間違い", "間違える"], mouse: ["鼠"], muscles: ["筋肉"], nail: ["釘"], neck: ["首"], nest: ["巣"], noodles: ["麺"], north: ["北"], now: ["今"], nurse_1a: ["看護師"], office_block: ["建物"], old_person_1: ["お年寄り", "老人"], one_hour: ["一時間"], onion: ["玉葱"], "open_door_1_,_to": ["開ける"], operation: ["手術"], outside: ["外"], owl: ["梟"], parachute: ["落下傘"], parents: ["両親"], past: ["過去"], petal: ["花びら"], "pick_up_,_to": ["拾う"], plane_landing: ["着陸"], plane_take_off: ["離陸"], planets: ["惑星"], "plant_,_to": ["植える"], "play_,_to": ["遊ぶ"], pond: ["池"], "post_letter_,_to": ["送る"], "pour_,_to": ["注ぐ"], prawn: ["海老"], "pray_,_to": ["祈る"], "pull_2_,_to": ["引く"], pumpkin: ["南瓜"], "push_,_to": ["押す"], "put_,_to": ["置く"], "put_in_,_to": ["入れる"], "put_on_cap_,_to": ["被る"], "put_on_coat_,_to": ["着る"], "queue_,_to": ["並ぶ"], "read_,_to": ["読む"], "relax_,_to": ["休む"], "return_,_to": ["戻る"], ring: ["指輪"], roots: ["根"], rose: ["薔薇"], same: ["同じ"], saucepan: ["鍋"], saw: ["鋸"], science_class: ["科学"], seeds: ["種"], "sew_,_to": ["縫う"], "shake_,_to": ["揺れる"], "shake_hands_,_to": ["握手"], shallow: ["浅い"], short_2: ["短い"], shoulder: ["肩"], "shout_,_to": ["叫ぶ"], "sing_,_to": ["歌う"], singer_1a: ["歌手"], "sink_,_to": ["沈む"], "sit_,_to": ["座る"], "sleep_male_,_to": ["眠る"], sneeze_cold: ["風邪"], soldier_1a: ["兵士"], son: ["息子"], sour: ["酸っぱい"], south: ["南"], spider: ["蜘蛛"], "spin_,_to": ["回る"], stairs: ["階段"], "steal_,_to": ["盗む"], stick: ["棒"], "stir_,_to": ["混ぜる"], stomach: ["胃"], stomach_1: ["お腹", "腹"], stomach_ache: ["腹痛"], strawberry: ["苺"], "stretch_,_to": ["伸ばす"], "stroke_,_to": ["撫でる"], strong: ["強い"], "study_,_to": ["勉強", "勉強する"], sugar_white: ["砂糖"], surprised_man: ["驚く"], swan: ["白鳥"], "take_,_to": ["取る"], "take_out_,_to": ["出す"], "take_picture_,_to": ["撮る", "写真を撮る"], "talk_2_,_to": ["話す"], "talk_4_,_to": ["会話"], "taste_,_to": ["味"], taxi_driver_1a: ["運転手"], tea: ["紅茶"], teapot: ["急須"], "tear_,_to": ["破る"], "telephone_2_,_to": ["電話する"], theme_park: ["遊園地"], throat: ["喉"], "throw_away_,_to": ["捨てる"], "tidy_up_,_to": ["片付ける"], "tie_,_to": ["結ぶ"], today: ["今日"], toilets: ["お手洗い"], tomorrow: ["明日"], tongue: ["舌"], "touch_,_to": ["触る"], traffic_lights: ["信号"], tree_trunk: ["幹"], "turn_,_to": ["曲がる"], "undress_,_to": ["脱ぐ"], vacuum_cleaner_1: ["掃除機"], vase: ["花瓶"], vinegar: ["酢"], "visit_,_to": ["帰る"], "wake_up_,_to": ["起きる"], wall: ["壁"], "wash_clothes_,_to": ["洗濯", "洗濯する"], "wash_face_,_to": ["顔を洗う"], "wash_hands_,_to": ["洗う", "手を洗う"], "wash_up_,_to": ["皿洗い"], washing_machine: ["洗濯機"], watch: ["腕時計"], watermelon: ["西瓜"], west: ["西"], wet: ["濡れる"], what: ["何"], who: ["誰"], wife: ["妻"], window: ["窓"], wing: ["翼"], winner: ["勝つ"], wolf: ["狼"], wool: ["毛糸"], "work_,_to": ["働く"], "wrap_,_to": ["包む"], yesterday: ["昨日"], young: ["若い"], yucky: ["不味い"], yummy: ["美味しい"], zebra_crossing: ["横断歩道"] }, Er = {
  release: jl,
  words: Bl
}, Hl = `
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
function Wl(i) {
  return `${i.replace(/[^A-Za-z0-9]+/g, "-")}.webp`;
}
const Kl = new Map([
  ...Hl.trim().split(/[\n|]/).map((i) => {
    const [e, t] = i.trim().split(" ");
    return [e, t];
  }),
  ...Object.entries(Er.words).flatMap(
    ([i, e]) => e.map((t) => [t, Wl(i)])
  )
]);
function Ur(i, e = import.meta.url) {
  return i.endsWith(".webp") ? new URL(`pictograms/${i}?v=${Er.release}`, e).href : void 0;
}
function Lt(...i) {
  for (const { text: e, language: t } of i) {
    if (!e || !t?.toLowerCase().startsWith("ja")) continue;
    const s = Kl.get(e.trim());
    if (s !== void 0) return s;
  }
}
function L(i, e = {}) {
  return Object.entries(e).reduce(
    (t, [s, a]) => t.replace(`{${s}}`, () => String(a)),
    i
  );
}
function G(i, e) {
  return `${i}${e === "fr" ? " :" : ":"}`;
}
function se(i, e) {
  return n`<span class="content-block" lang=${e || l}>${i}</span>`;
}
function ni(i) {
  const e = Ur(i);
  return e === void 0 ? n`${i}` : n`<img class="pictogram" src=${e} alt="" width="128" height="128" />`;
}
function Vl(i) {
  const e = Ur(i);
  e !== void 0 && (new Image().src = e);
}
function Ut(i) {
  return i === void 0 ? l : n`<div class="picture" aria-hidden="true">${ni(i)}</div>`;
}
function Ds(i, e, t) {
  if (!e) return "";
  try {
    return new Intl.DisplayNames([t], { type: i, fallback: "none" }).of(e) ?? "";
  } catch {
    return "";
  }
}
function zr(i, e, t, s, a = Date.now()) {
  if (!i) return "";
  const r = new Date(i);
  if (Number.isNaN(r.getTime())) return "";
  const o = Math.max(1, Math.ceil((r.getTime() - a) / 6e4)), c = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: s }), d = c.format(r) === c.format(new Date(a)), u = new Intl.DateTimeFormat(e, {
    ...d ? {} : { weekday: "long", day: "numeric", month: "long" },
    hour: "2-digit",
    minute: "2-digit",
    timeZone: s
  }).format(r);
  return r.getTime() > a && o <= 90 ? `${u} · ${t} ${o} min` : u;
}
function nt(i, e) {
  const t = (a) => Ds("language", a, e) || a, s = [i.source_language, i.target_language].filter(
    (a) => a !== null && a !== ""
  );
  return [i.name, s.map(t).join(" → ")].filter(Boolean).join(" · ");
}
function oi(i) {
  const e = /* @__PURE__ */ new Map();
  for (const r of i.items) {
    const o = e.get(r.card_key) ?? { answered: 0, asked: 0 };
    o.asked += 1, r.status === "answered" && (o.answered += 1), e.set(r.card_key, o);
  }
  const t = [...e.values()], s = t.filter((r) => r.answered === r.asked).length, a = t.filter((r) => r.answered > 0).length - s;
  return { done: s, started: a, total: t.length };
}
function hs(i) {
  return n`<div class="cockpit">
    ${i.onLeave === void 0 ? l : n`<button
          class="leave"
          aria-label=${i.leaveLabel}
          @click=${i.onLeave}
          ?disabled=${i.disabled ?? !1}
        >
          ${R.close}
        </button>`}
    <ll-progress
      .value=${i.progress.done}
      .started=${i.progress.started}
      .max=${i.progress.total}
      .label=${i.progressLabel}
    ></ll-progress>
    <span class="count">${i.progress.done} / ${i.progress.total}</span>
  </div>`;
}
function Ot() {
  return n`<div class="celebration" aria-hidden="true">
    ${Array.from({ length: 12 }, (i, e) => n`<i style="--turn: ${e * 30}deg"></i>`)}
    <span>${R.check}</span>
  </div>`;
}
function li() {
  return n`<div class="confetti" aria-hidden="true">
    ${Array.from(
    { length: 80 },
    (i, e) => n`<i
        class="tint-${e % 4}"
        style="left: ${e * 61.8 % 100}%; --delay: ${e * 37 % 100}; --drift: ${e * 53 % 90 - 45}px; --spin: ${360 + e * 97 % 540}deg"
      ></i>`
  )}
  </div>`;
}
function us() {
  return n`<span class="sparks" aria-hidden="true">
    ${Array.from({ length: 8 }, (i, e) => n`<i style="--turn: ${e * 45}deg"></i>`)}
  </span>`;
}
function mt(i) {
  return n`<fieldset class="choice-group" ?disabled=${i.disabled ?? !1}>
    <legend>${i.legend}</legend>
    <div class="choice-list">
      ${i.choices.map(
    (e) => n`<label class="choice">
          <input
            type="radio"
            name=${i.name}
            value=${e.value}
            .checked=${e.value === i.value}
            ?disabled=${e.disabled ?? !1}
            @change=${() => i.onChange(e.value)}
          />
          <span>${e.label}</span>
        </label>`
  )}
    </div>
  </fieldset>`;
}
const Gl = {
  scheduled_step: ["blocker.step", "blocker.stepBody"],
  known_already_verification: ["blocker.known", "blocker.knownBody"],
  new_quota: ["blocker.quota", "blocker.quotaBody"],
  sibling_gap: ["blocker.similar", "blocker.similarBody"],
  confusable_gap: ["blocker.similar", "blocker.similarBody"],
  buried: ["blocker.buried", "blocker.buriedBody"],
  prerequisite: ["blocker.prerequisite", "blocker.prerequisiteBody"],
  suspended: ["blocker.suspended", "blocker.suspendedBody"]
};
function Ql(i) {
  return i === "known_already_verification" ? "known_pending" : i === "suspended" ? "suspended" : i === "buried" ? "buried" : i === "prerequisite" ? "prerequisite_support" : "current_waiting_context";
}
function Rr(i) {
  return i.blockers.length === 0 ? l : n`<h3>${i.t("learn.conditionsTitle")}</h3>
    <ul class="blockers">
      ${i.blockers.map((e) => {
    const [t, s] = Gl[e.code] ?? ["blocker.other", "blocker.otherBody"], a = i.due(e.until_utc);
    return n`<li>
          <div>
            <strong>${i.t(t)}</strong>
            <p class="muted">
              ${i.t(s, { n: e.count })}${a === "" ? l : n` ${a}`}
            </p>
          </div>
          <ll-button
            variant="quiet"
            @click=${() => i.onView(Ql(e.code))}
            ?disabled=${i.disabled ?? !1}
            >${i.t("learn.viewCards")}</ll-button
          >
        </li>`;
  })}
    </ul>`;
}
const O = b`
  ${cr}
  ${Dt}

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
var Yl = Object.defineProperty, ue = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Yl(e, t, a), a;
};
const vi = class vi extends y {
  constructor() {
    super(...arguments), this.profileId = "", this.character = "", this.mode = "guided", this.accepted = 0, this.drawn = 0, this.refused = [], this.busy = !1, this.errorMessage = "", this.queue = Promise.resolve(), this.generation = 0, this.t = (e, t) => L(q(this.locale(), e), t);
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
      const t = await $o(this.hass, this.profileId, this.character);
      e === this.generation && (this.model = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = this.describeError(t));
    }
  }
  describeError(e) {
    return typeof e == "object" && e !== null && "message" in e ? String(e.message) : String(e);
  }
  locale() {
    return ke(this.hass);
  }
  onStroke(e) {
    if (this.drawn = e.detail.strokes.length, this.mode === "guided") {
      const { stroke: t, index: s } = e.detail, a = this.generation;
      this.queue = this.queue.then(() => this.checkStroke(t, s, a));
    }
  }
  async checkStroke(e, t, s) {
    const a = this.model?.strokes.length ?? 0;
    if (!(this.hass === void 0 || s !== this.generation) && !(t !== this.accepted || t >= a)) {
      this.busy = !0, this.errorMessage = "";
      try {
        const r = await wo(
          this.hass,
          this.profileId,
          this.character,
          this.accepted,
          e
        );
        if (s !== this.generation) return;
        r.accepted ? (this.refused = [], this.accepted += 1, this.accepted === a && await this.finish()) : (this.refused = r.defects, this.dropUnchecked());
      } catch (r) {
        if (s !== this.generation) return;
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
      const { result: t, model: s } = await ko(
        this.hass,
        this.profileId,
        this.character,
        this.mode === "guided" ? this.surface.getStrokes().slice(0, this.accepted) : this.surface.getStrokes()
      );
      if (e !== this.generation) return;
      this.model = s, this.result = t, this.dispatchEvent(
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
    const s = Is[this.locale()], a = (e.severity === "minor" ? s.minorDefects[e.kind] : void 0) ?? s.defects[e.kind];
    if (!t) return a;
    const r = e.drawn_index === null, o = (r ? e.model_index : e.drawn_index) ?? 0, c = this.t(r ? "draw.expectedStroke" : "draw.stroke", { n: o + 1 });
    return `${G(c, this.locale())} ${a.toLocaleLowerCase(this.locale())}`;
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
        @locklearn-drawing-changed=${(s) => {
      this.drawn = s.detail.strokes.length, t || (this.accepted = Math.min(this.accepted, this.drawn));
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
        <b>${e.grade}${e.grade === "A" ? us() : l}</b>
        <h3>${this.t(`draw.grade.${e.grade}`)}</h3>
      </div>
      ${e.defects.length === 0 ? l : n`<ul class="defects muted">
            ${e.defects.slice(0, 4).map((t) => n`<li>${this.describeDefect(t)}</li>`)}
          </ul>`}`;
  }
};
vi.styles = [
  O,
  b`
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
let Y = vi;
ue([
  p({ attribute: !1 })
], Y.prototype, "hass");
ue([
  p()
], Y.prototype, "profileId");
ue([
  p()
], Y.prototype, "character");
ue([
  p()
], Y.prototype, "mode");
ue([
  h()
], Y.prototype, "model");
ue([
  h()
], Y.prototype, "accepted");
ue([
  h()
], Y.prototype, "drawn");
ue([
  h()
], Y.prototype, "refused");
ue([
  h()
], Y.prototype, "result");
ue([
  h()
], Y.prototype, "busy");
ue([
  h()
], Y.prototype, "errorMessage");
ue([
  Ne("locklearn-draw-surface")
], Y.prototype, "surface");
globalThis.customElements !== void 0 && customElements.get("locklearn-draw-practice") === void 0 && customElements.define("locklearn-draw-practice", Y);
function Mr(i) {
  return i?.payload.exercise;
}
function Jl(i) {
  return typeof i == "object" && i !== null && i.type === "number" && typeof i.value == "string";
}
function ps(i, e, t, s) {
  const r = new Intl.NumberFormat(t, {
    minimumFractionDigits: e,
    maximumFractionDigits: e
  }).format(i).replace(/^-/, "−");
  return s ? `${r} ${s}` : r;
}
function ht(i, e) {
  const t = /* @__PURE__ */ new Date(`${i}T00:00:00Z`);
  return Number.isNaN(t.getTime()) ? i : new Intl.DateTimeFormat(e, { dateStyle: "long", timeZone: "UTC" }).format(t);
}
function ms(i, e) {
  return i.map((t) => {
    if (Array.isArray(t.children)) return ms(t.children, e);
    if (t.type === "text") return String(t.text ?? "");
    if (t.type === "line_break") return " ";
    if (t.type !== "value") return "";
    const s = String(t.value ?? "");
    if (t.format === "date") return ht(s, e);
    const a = typeof t.places == "number" ? t.places : 0;
    return ps(s, a, e, t.unit);
  }).join("");
}
function Zl(i) {
  return typeof i == "string" ? i.trim() === "" : typeof i != "object" || i === null || Object.keys(i).length === 0;
}
function Pr(i) {
  return Object.values(i).some((e) => !Zl(e));
}
function ba(i) {
  return i === "correct" || i === "carried" ? "good" : i === "blank" || i === "partial" ? "rest" : "bad";
}
const ci = 24;
function st(i) {
  return Array.isArray(i) ? i.filter(
    (e) => typeof e == "object" && e !== null && typeof e.type == "string"
  ) : [];
}
const w = (i) => typeof i == "string" ? i : "";
function Ir(i, e) {
  const t = w(i.value);
  if (i.format === "date") return ht(t, e.locale);
  const s = typeof i.places == "number" ? i.places : 0;
  return n`<span class="value"
    >${ps(t, s, e.locale, w(i.unit) || null)}</span
  >`;
}
function he(i, e, t = 0) {
  return t > ci ? [] : st(i).map((s) => {
    switch (s.type) {
      case "text":
        return w(s.text);
      case "strong":
        return n`<strong>${he(s.children, e, t + 1)}</strong>`;
      case "emphasis":
        return n`<em>${he(s.children, e, t + 1)}</em>`;
      case "line_break":
        return n`<br />`;
      case "value":
        return Ir(s, e);
      case "field":
        return e.field?.(w(s.id)) ?? l;
      default:
        return l;
    }
  });
}
function Dr(i, e, t = 0) {
  if (t > ci) return [];
  const s = (a) => Dr(a, e, t + 1);
  return st(i).map((a) => {
    switch (a.type) {
      case "text":
        return w(a.text);
      case "value":
        return Ir(a, e);
      case "fraction":
        return n`<span class="fraction"
          ><span>${s(a.top)}</span><span class="over"> / </span
          ><span>${s(a.bottom)}</span></span
        >`;
      case "power":
        return n`<span>${s(a.base)}<sup>${s(a.exponent)}</sup></span>`;
      case "index":
        return n`<span>${s(a.base)}<sub>${s(a.index)}</sub></span>`;
      default:
        return l;
    }
  });
}
function Xl(i, e, t) {
  const s = Array.isArray(i.rows) ? i.rows : [], a = Array.isArray(i.header) ? i.header : [], r = w(i.caption), o = s.some(
    (d) => Array.isArray(d) && d.some((u) => st(u).some((g) => g.type === "field"))
  ), c = a.map((d) => ms(st(d), e.locale));
  return n`<div class="table ${o ? "fill" : ""}" tabindex="0" role="region" aria-label=${r || l}>
    <table>
      ${r === "" ? l : n`<caption>${r}</caption>`}
      ${a.length === 0 ? l : n`<thead>
            <tr>
              ${a.map(
    (d) => n`<th scope="col">${he(d, e, t + 1)}</th>`
  )}
            </tr>
          </thead>`}
      <tbody>
        ${s.map(
    (d) => n`<tr>
            ${(Array.isArray(d) ? d : []).map(
      (u, g) => n`<td
                class=${sc(u) ? "number" : ""}
                data-name=${c[g] || l}
                >${he(u, e, t + 1)}</td
              >`
    )}
          </tr>`
  )}
      </tbody>
    </table>
  </div>`;
}
function Nr(i, e) {
  const t = (s) => n`<tr>
    <td>
      ${s.sign ?? l}${w(s.key) === "" ? l : n`<strong class="value">${w(s.key)}</strong> `}${w(
    s.label
  )}
      ${s.mark ?? l}
    </td>
    <td class="number">${he(s.left, e)}</td>
    <td class="number">${he(s.right, e)}</td>
  </tr>`;
  return n`<div class="table two-sided" tabindex="0" role="region" aria-label=${i.title || l}>
    <table>
      ${w(i.title) === "" ? l : n`<caption>${w(i.title)}</caption>`}
      <thead>
        <tr>
          <th scope="col">${w(i.key_label)}</th>
          <th scope="col">${w(i.left_label)}</th>
          <th scope="col">${w(i.right_label)}</th>
        </tr>
      </thead>
      <tbody>
        ${i.rows.map(t)}
      </tbody>
      ${i.total === void 0 ? l : n`<tfoot>${t(i.total)}</tfoot>`}
    </table>
  </div>`;
}
function ec(i, e) {
  const t = (s) => n`<div>
    <strong>${w(i[`${s}_label`])}</strong>
    <ul>
      ${i.rows.filter((a) => Array.isArray(a[s])).map(
    (a) => n`<li>
            <span>${w(a.key)} ${w(a.label)}</span>
            <span>${he(a[s], e)}</span>
          </li>`
  )}
    </ul>
    ${i.total === void 0 ? l : n`<div class="sum">
          <span>${w(i.total.label)}</span>
          <span>${he(i.total[s], e)}</span>
        </div>`}
  </div>`;
  return n`<figure class="t-shape">
    ${w(i.title) === "" ? l : n`<figcaption>${w(i.title)}</figcaption>`}
    <div class="arms">${t("left")}${t("right")}</div>
  </figure>`;
}
function tc(i, e) {
  if (!Array.isArray(i.rows)) return l;
  const t = i;
  return i.layout === "t" ? ec(t, e) : Nr(t, e);
}
function sc(i) {
  const e = st(i);
  return e.length === 1 && e[0].type === "value" && e[0].format === "number";
}
function Lr(i, e) {
  const t = st(i);
  return t.length === 0 || e > 6 ? l : n`<ol>
    ${t.map(
    (s) => n`<li>
        <div>
          <strong>${w(s.label)}</strong>
          ${w(s.detail) === "" ? l : n`<span>${w(s.detail)}</span>`}
        </div>
        ${Lr(s.children, e + 1)}
      </li>`
  )}
  </ol>`;
}
function ic(i, e, t) {
  if (t > ci) return l;
  switch (i.type) {
    case "paragraph":
      return n`<p>${he(i.children, e, t + 1)}</p>`;
    case "heading": {
      const s = he(i.children, e, t + 1);
      return i.level === 2 ? n`<h2>${s}</h2>` : i.level === 3 ? n`<h3>${s}</h3>` : n`<h4>${s}</h4>`;
    }
    case "list": {
      const s = (Array.isArray(i.items) ? i.items : []).map(
        (a) => n`<li>${he(a, e, t + 1)}</li>`
      );
      return i.ordered === !0 ? n`<ol>${s}</ol>` : n`<ul>${s}</ul>`;
    }
    case "table":
      return Xl(i, e, t);
    case "two_sided":
      return tc(i, e);
    case "callout":
      return n`<aside class="callout ${w(i.tone)}">
        ${w(i.title) === "" ? l : n`<strong>${w(i.title)}</strong>`}
        ${Ve(i.children, e, t + 1)}
      </aside>`;
    case "image":
      return n`<figure>
        <ll-asset-image asset-id=${w(i.asset_id)} .alt=${w(i.alt)}></ll-asset-image>
        ${w(i.caption) === "" ? l : n`<figcaption>${w(i.caption)}</figcaption>`}
      </figure>`;
    case "formula":
      return n`<p class="formula">${Dr(i.children, e)}</p>`;
    case "diagram":
      return n`<figure class="diagram ${i.layout === "tree" ? "tree" : "steps"}">
        ${Lr(i.nodes, 1)}
        ${w(i.caption) === "" ? l : n`<figcaption>${w(i.caption)}</figcaption>`}
      </figure>`;
    default:
      return l;
  }
}
function Ve(i, e, t = 0) {
  return st(i).map((s) => ic(s, e, t));
}
const di = b`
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

  .course .two-sided td.number {
    white-space: nowrap;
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
const ya = (i, e, t) => {
  const s = /* @__PURE__ */ new Map();
  for (let a = e; a <= t; a++) s.set(i[a], a);
  return s;
}, ac = ur(class extends pr {
  constructor(i) {
    if (super(i), i.type !== Gn.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, e, t) {
    let s;
    t === void 0 ? t = e : e !== void 0 && (s = e);
    const a = [], r = [];
    let o = 0;
    for (const c of i) a[o] = s ? s(c, o) : o, r[o] = t(c, o), o++;
    return { values: r, keys: a };
  }
  render(i, e, t) {
    return this.dt(i, e, t).values;
  }
  update(i, [e, t, s]) {
    const a = Jn(i), { values: r, keys: o } = this.dt(e, t, s);
    if (!Array.isArray(a)) return this.ut = o, r;
    const c = this.ut ??= [], d = [];
    let u, g, m = 0, f = a.length - 1, v = 0, x = r.length - 1;
    for (; m <= f && v <= x; ) if (a[m] === null) m++;
    else if (a[f] === null) f--;
    else if (c[m] === o[v]) d[v] = je(a[m], r[v]), m++, v++;
    else if (c[f] === o[x]) d[x] = je(a[f], r[x]), f--, x--;
    else if (c[m] === o[x]) d[x] = je(a[m], r[x]), bt(i, d[x + 1], a[m]), m++, x--;
    else if (c[f] === o[v]) d[v] = je(a[f], r[v]), bt(i, a[m], a[f]), f--, v++;
    else if (u === void 0 && (u = ya(o, v, x), g = ya(c, m, f)), u.has(c[m])) if (u.has(c[f])) {
      const te = g.get(o[v]), lt = te !== void 0 ? a[te] : null;
      if (lt === null) {
        const Ni = bt(i, a[m]);
        je(Ni, r[v]), d[v] = Ni;
      } else d[v] = je(lt, r[v]), bt(i, a[m], lt), a[te] = null;
      v++;
    } else bs(a[f]), f--;
    else bs(a[m]), m++;
    for (; v <= x; ) {
      const te = bt(i, d[x + 1]);
      je(te, r[v]), d[v++] = te;
    }
    for (; m <= f; ) {
      const te = a[m++];
      te !== null && bs(te);
    }
    return this.ut = o, mr(i, d), Ye;
  }
}), Vt = ["left", "right"], $a = 40, Gt = 6, Bt = () => ({ key: "", left: "", right: "" }), Or = (i) => i.key.trim() === "" && i.left.trim() === "" && i.right.trim() === "", rc = { en: ".", fr: "," };
function $s(i, e) {
  const [t, ...s] = i.split(e);
  return /^\d{1,3}$/.test(t) && s.every((r) => /^\d{3}$/.test(r)) ? t + s.join("") : "";
}
function Fr(i, e, t) {
  let s = i.replace(/\s+/g, " ").trim();
  if (t) {
    const [d, u] = [s.toLowerCase(), t.toLowerCase()];
    d.endsWith(u) ? s = s.slice(0, -t.length).trim() : d.startsWith(u) && (s = s.slice(t.length).trim());
  }
  s = s.replace(/^\+\s*/, "");
  const a = s.includes(" ");
  if (a) {
    const d = s.split(/[.,]/, 1)[0];
    s = $s(d, " ") + s.slice(d.length);
  }
  const r = s.lastIndexOf(",") > s.lastIndexOf(".") ? "," : ".", o = s.lastIndexOf(r);
  if (o >= 0) {
    const [d, u] = [s.slice(0, o), s.slice(o + 1)], g = r === "," ? "." : ",";
    if (d.includes(r)) {
      if (a || d.includes(g)) return;
      s = $s(s, r);
    } else if (d.includes(g)) {
      if (a) return;
      s = `${$s(d, g)}.${u}`;
    } else
      s = !a && /^[1-9]\d{0,2}$/.test(d) && u.length === 3 && r !== rc[e] ? d + u : `${d}.${u}`;
  }
  const c = /^(\d{1,16})(?:\.(\d{1,6}))?$/.exec(s);
  if (c !== null)
    return BigInt(c[1] + (c[2] ?? "").padEnd(Gt, "0"));
}
function nc(i) {
  const e = (i < 0n ? -i : i).toString().padStart(Gt + 1, "0"), t = e.slice(-Gt).replace(/0+$/, ""), s = e.slice(0, -Gt);
  return `${i < 0n ? "-" : ""}${s}${t === "" ? "" : `.${t}`}`;
}
function oc(i, e, t) {
  const s = Vt.filter((a) => i[a].trim() !== "");
  return i.key.trim() === "" || s.length !== 1 ? !1 : (Fr(i[s[0]], e, t) ?? 0n) > 0n;
}
function lc(i, e, t, s) {
  return i.reduce((a, r) => a + (Fr(r[e], t, s) ?? 0n), 0n);
}
const We = (i) => i.normalize("NFD").replace(new RegExp("\\p{Diacritic}", "gu"), "").toLowerCase();
function wa(i, e, t = 8) {
  const s = We(e).split(/\s+/).filter(Boolean);
  if (s.length === 0) return [];
  const a = s.join(" "), r = i.filter((c) => We(c.key).startsWith(a)).sort((c, d) => +(We(d.key) === a) - +(We(c.key) === a)), o = i.filter(
    (c) => !r.includes(c) && s.every((d) => We(`${c.key} ${c.label}`).includes(d))
  );
  return [...r, ...o].slice(0, t);
}
function cc(i, e) {
  const t = We(e).trim(), s = i[0] === void 0 ? "" : We(i[0].key);
  return s.startsWith(t) && s !== t ? -1 : 0;
}
function dc(i) {
  return i.filter((e) => !Or(e)).map((e) => Object.fromEntries(Object.entries(e).filter(([, t]) => t.trim() !== "")));
}
function jr(i, e) {
  const t = e.trim().toLowerCase();
  let s;
  for (const a of i) {
    const r = a.key.toLowerCase();
    t.startsWith(r) && r.length > (s?.key.length ?? 0) && (s = a);
  }
  return s?.label ?? "";
}
var hc = Object.defineProperty, Le = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && hc(e, t, a), a;
};
const bi = class bi extends y {
  constructor() {
    super(...arguments), this.rows = [], this.entries = [], this.language = "en", this.disabled = !1, this.unread = !1, this.open = -1, this.active = 0;
  }
  t(e, t) {
    return L(q(this.language, e), t);
  }
  updated() {
    this.focusOn !== void 0 && (this.renderRoot.querySelector(this.focusOn)?.focus(), this.focusOn = void 0);
  }
  /** The first thing to correct, or the first cell. */
  async focus() {
    await this.updateComplete, (this.renderRoot.querySelector('[aria-invalid="true"]') ?? this.renderRoot.querySelector("input"))?.focus();
  }
  shownRows() {
    return this.rows.length === 0 ? [Bt(), Bt()] : this.rows;
  }
  change(e) {
    this.dispatchEvent(new CustomEvent("ll-rows", { detail: e }));
  }
  setCell(e, t, s) {
    this.change(
      this.shownRows().map((a, r) => r === e ? { ...a, [t]: s } : a)
    );
  }
  choose(e, t) {
    this.open = -1, this.setCell(e, "key", t.key), this.focusOn = `#cell-${e}-left`;
  }
  addRow() {
    const e = this.shownRows();
    e.length >= $a || (this.focusOn = `#cell-${e.length}-key`, this.change([...e, Bt()]));
  }
  removeRow(e) {
    const t = this.shownRows().filter((s, a) => a !== e);
    this.focusOn = `#cell-${Math.min(e, Math.max(0, t.length - 1))}-key`, this.change(t.length === 0 ? [Bt()] : t);
  }
  /** Enter goes on to the next cell, and adds a row after the last one. */
  advance(e, t, s) {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    const a = this.shownRows()[t];
    s === "right" || s === "left" && a.left.trim() !== "" ? t + 1 < this.shownRows().length ? this.renderRoot.querySelector(`#cell-${t + 1}-key`)?.focus() : this.addRow() : this.renderRoot.querySelector(`#cell-${t}-${s === "key" ? "left" : "right"}`)?.focus();
  }
  searchKeys(e, t, s) {
    if (this.open === t && s.length > 0) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const a = e.key === "ArrowDown" ? 1 : -1;
        this.active = this.active < 0 && a < 0 ? s.length - 1 : (this.active + a + s.length) % s.length;
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault(), e.stopPropagation(), this.open = -1;
        return;
      }
      if (e.key === "Enter" && this.active >= 0) {
        e.preventDefault(), this.choose(t, s[Math.min(this.active, s.length - 1)]);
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
        ${t.map((s, a) => this.renderRow(e, s, a))}
      </ol>
      ${this.renderTotals(e, t)}
      <div class="actions" lang=${this.language}>
        <ll-button @click=${() => this.addRow()} ?disabled=${this.disabled || t.length >= $a}
          >${this.t("balance.addRow")}</ll-button
        >
      </div>`;
  }
  renderRow(e, t, s) {
    const a = this.open === s ? wa(this.entries, t.key) : [], r = this.unread && !Or(t) && !oc(t, this.language, e.unit), o = jr(this.entries, t.key), c = (d) => this.t("balance.cell", { name: d ?? "", n: s + 1 });
    return n`<li class="line">
      <div class="cell key">
        <span class="name" aria-hidden="true">${e.key_label}</span>
        <input
          id=${`cell-${s}-key`}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          maxlength="40"
          aria-label=${c(e.key_label)}
          aria-expanded=${a.length > 0 ? "true" : "false"}
          aria-controls=${`keys-${s}`}
          aria-activedescendant=${a.length > 0 && this.active >= 0 ? `key-${s}-${this.active}` : l}
          aria-describedby=${`label-${s}`}
          aria-invalid=${r ? "true" : "false"}
          .value=${t.key}
          ?disabled=${this.disabled}
          @input=${(d) => {
      const u = d.currentTarget.value;
      this.open = s, this.active = cc(wa(this.entries, u), u), this.setCell(s, "key", u);
    }}
          @blur=${() => {
      this.open = -1;
    }}
          @keydown=${(d) => this.searchKeys(d, s, a)}
        />
        <span class="label" id=${`label-${s}`}>${o}</span>
        ${a.length === 0 ? l : n`<ul id=${`keys-${s}`} role="listbox" aria-label=${e.key_label ?? ""}>
              ${a.map(
      (d, u) => n`<li
                  id=${`key-${s}-${u}`}
                  role="option"
                  aria-selected=${u === this.active ? "true" : "false"}
                  @mousedown=${(g) => g.preventDefault()}
                  @click=${() => this.choose(s, d)}
                >
                  <strong>${d.key}</strong><span>${d.label}</span>
                </li>`
    )}
            </ul>`}
      </div>
      ${Vt.map(
      (d) => n`<div class="cell amount ${d}">
          <span class="name" aria-hidden="true">${e[`${d}_label`]}</span>
          <input
            id=${`cell-${s}-${d}`}
            type="text"
            inputmode="decimal"
            autocomplete="off"
            aria-label=${c(e[`${d}_label`])}
            aria-invalid=${r ? "true" : "false"}
            .value=${t[d]}
            ?disabled=${this.disabled}
            @input=${(u) => this.setCell(s, d, u.currentTarget.value)}
            @keydown=${(u) => this.advance(u, s, d)}
          />
        </div>`
    )}
      <button
        type="button"
        class="remove"
        aria-label=${this.t("balance.removeRow", { n: s + 1 })}
        ?disabled=${this.disabled}
        @click=${() => this.removeRow(s)}
      >
        ${R.close}
      </button>
    </li>`;
  }
  renderTotals(e, t) {
    const s = Vt.map((c) => lc(t, c, this.language, e.unit)), a = s[0] > s[1] ? s[0] - s[1] : s[1] - s[0], r = (c) => ps(nc(c), e.places ?? 0, this.language, e.unit), o = (c) => e[`${c}_label`];
    return n`<div class="foot">
        <span class="title" lang=${this.language}>${this.t("balance.totals")}</span>
        ${Vt.map(
      (c, d) => n`<strong><small>${o(c)}</small>${r(s[d])}</strong>`
    )}
      </div>
      <p class="gap ${a === 0n && s[0] > 0n ? "even" : "muted"}" role="status" lang=${this.language}>
        ${s[0] === 0n && s[1] === 0n ? l : a === 0n ? this.t("balance.even") : this.t("balance.gap", { amount: r(a) })}
      </p>`;
  }
};
bi.styles = [
  O,
  b`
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
let be = bi;
Le([
  p({ attribute: !1 })
], be.prototype, "field");
Le([
  p({ attribute: !1 })
], be.prototype, "rows");
Le([
  p({ attribute: !1 })
], be.prototype, "entries");
Le([
  p()
], be.prototype, "language");
Le([
  p({ type: Boolean })
], be.prototype, "disabled");
Le([
  p({ type: Boolean })
], be.prototype, "unread");
Le([
  h()
], be.prototype, "open");
Le([
  h()
], be.prototype, "active");
globalThis.customElements !== void 0 && customElements.get("ll-balance-table") === void 0 && customElements.define("ll-balance-table", be);
const Br = "exercise-form", gs = (i) => Array.isArray(i) ? i.filter((e) => typeof e == "string") : [], Ce = (i, e) => he(i.content, { locale: e.locale });
function Hr(i, e) {
  const t = e.unread.includes(i.id), s = i.type === "number", a = e.answers[i.id];
  return n`<span class="with-unit">
    <input
      id=${`field-${i.id}`}
      form=${Br}
      type="text"
      inputmode=${s ? "decimal" : "text"}
      autocomplete="off"
      autocapitalize="off"
      maxlength=${s ? l : 500}
      .value=${typeof a == "string" ? a : ""}
      ?disabled=${e.disabled}
      aria-label=${i.placed === !0 ? i.label : l}
      aria-invalid=${t ? "true" : "false"}
      aria-describedby=${t ? `help-${i.id}` : l}
      @input=${(r) => e.setAnswer(i.id, r.currentTarget.value)}
    />
    ${i.unit ? n`<span>${i.unit}</span>` : l}
  </span>`;
}
function Wr(i) {
  const { ctx: e } = i;
  return n`<select
    id=${i.id}
    form=${Br}
    aria-label=${i.label ?? l}
    aria-labelledby=${i.labelledBy ?? l}
    ?disabled=${e.disabled}
    @change=${(t) => i.onChange(t.currentTarget.value)}
  >
    <option value="" ?selected=${i.value === ""} lang=${e.locale}>
      ${e.t("exercise.choose")}
    </option>
    ${i.items.map(
    (t) => n`<option value=${t.id} ?selected=${i.value === t.id}>
        ${ms(t.content, e.locale)}
      </option>`
  )}
  </select>`;
}
function ka(i, e, t, s) {
  const a = gs(t.answers[i.id]);
  return n`<div class="marks">
    ${e.map(
    (r, o) => n`<label class="choice">
        <input
          id=${o === 0 ? `field-${i.id}` : l}
          type=${s ? "radio" : "checkbox"}
          name=${`field-${i.id}`}
          .checked=${a.includes(r.id)}
          @change=${(c) => {
      const d = c.currentTarget.checked, u = s ? [] : a.filter((g) => g !== r.id);
      t.setAnswer(i.id, d ? [...u, r.id] : u);
    }}
        />
        <span>${Ce(r, t)}</span>
      </label>`
  )}
  </div>`;
}
function uc(i, e) {
  const t = e.answers[i.id] ?? {};
  return n`<ul class="pairs">
    ${(i.left ?? []).map(
    (s, a) => n`<li>
        <span id=${`side-${i.id}-${s.id}`}>${Ce(s, e)}</span>
        ${Wr({
      id: a === 0 ? `field-${i.id}` : `field-${i.id}-${s.id}`,
      labelledBy: `side-${i.id}-${s.id}`,
      items: i.right ?? [],
      value: t[s.id] ?? "",
      ctx: e,
      onChange: (r) => {
        const { [s.id]: o, ...c } = t;
        e.setAnswer(i.id, r === "" ? c : { ...c, [s.id]: r });
      }
    })}
      </li>`
  )}
  </ul>`;
}
function pc(i, e) {
  const t = i.items ?? [], s = gs(e.answers[i.id]), a = s.length === t.length ? s : t.map((o) => o.id), r = (o, c) => {
    const d = [...a], [u] = d.splice(o, 1);
    d.splice(o + c, 0, u), e.setAnswer(i.id, d);
    const g = c === -1 ? 0 : a.length - 1, m = o + c === g ? -c : c;
    e.focus(`#move-${i.id}-${u}-${m === -1 ? "up" : "down"}`);
  };
  return n`<ol class="sortable">
    ${ac(
    a,
    (o) => o,
    (o, c) => {
      const d = t.find((m) => m.id === o);
      if (d === void 0) return l;
      const u = ms(d.content, e.locale), g = (m) => n`<button
          type="button"
          id=${`move-${i.id}-${o}-${m === -1 ? "up" : "down"}`}
          aria-label=${e.t(m === -1 ? "exercise.moveUp" : "exercise.moveDown", { item: u })}
          ?disabled=${c + m < 0 || c + m >= a.length}
          @click=${() => r(c, m)}
        >
          <span aria-hidden="true">${m === -1 ? "↑" : "↓"}</span>
        </button>`;
      return n`<li>
          <span class="place">${c + 1}</span>
          <span class="content">${Ce(d, e)}</span>
          ${g(-1)}${g(1)}
        </li>`;
    }
  )}
  </ol>`;
}
const _a = { left: [], right: [] }, mc = ["left", "right"], gc = (i) => typeof i == "object" && i !== null && "key" in i;
function fc(i, e) {
  const t = { ...i };
  for (const [s, a] of Object.entries(t))
    Array.isArray(a) && a.length > 0 && gc(a[0]) && (t[s] = dc(a));
  for (const [s, a] of Object.entries(e))
    a.left.length > 0 && a.right.length > 0 && (t[s] = [...t[s] ?? [], a]);
  return t;
}
function vc(i, e) {
  const t = e.answers[i.id] ?? [], s = e.marked[i.id] ?? _a, a = s.left.length > 0 && s.right.length > 0;
  return n`<div class="sides">
      ${mc.map((r) => {
    const o = (i[r] ?? []).filter(
      (c) => !t.some((d) => d[r].includes(c.id))
    );
    return n`<div role="group" aria-labelledby=${`${r}-${i.id}`}>
          <strong id=${`${r}-${i.id}`}
            >${r === "left" ? i.left_label : i.right_label}</strong
          >
          <div class="marks">
            ${o.map(
      (c) => n`<label class="choice">
                <input
                  type="checkbox"
                  .checked=${s[r].includes(c.id)}
                  @change=${(d) => {
        const u = s[r].filter((g) => g !== c.id);
        e.setMarked(i.id, {
          ...s,
          [r]: d.currentTarget.checked ? [...u, c.id] : u
        });
      }}
                />
                <span>${Ce(c, e)}</span>
              </label>`
    )}
          </div>
        </div>`;
  })}
    </div>
    <ll-button
      id=${`field-${i.id}`}
      lang=${e.locale}
      ?disabled=${!a || e.disabled}
      @click=${() => {
    e.setAnswer(i.id, [...t, s]), e.setMarked(i.id, _a);
  }}
      >${e.t("exercise.group")}</ll-button
    >
    ${t.length === 0 ? l : n`<ul class="groups" aria-label=${e.t("exercise.groups")}>
          ${t.map(
    (r) => n`<li>
              <span>${Kr(i, r, e)}</span>
              <ll-button
                variant="quiet"
                lang=${e.locale}
                ?disabled=${e.disabled}
                @click=${() => e.setAnswer(
      i.id,
      t.filter((o) => o !== r)
    )}
                >${e.t("exercise.ungroup")}</ll-button
              >
            </li>`
  )}
        </ul>`}`;
}
function bc(i, e) {
  return n`<ll-balance-table
    id=${`field-${i.id}`}
    .field=${i}
    .rows=${e.answers[i.id] ?? []}
    .entries=${e.references[i.reference ?? ""]?.entries ?? []}
    .language=${e.locale}
    .disabled=${e.disabled}
    .unread=${e.unread.includes(i.id)}
    @ll-rows=${(t) => e.setAnswer(i.id, t.detail)}
  ></ll-balance-table>`;
}
function yc(i, e) {
  return i.type !== "choice" ? Hr(i, e) : Wr({
    id: `field-${i.id}`,
    label: i.label,
    items: i.options ?? [],
    value: gs(e.answers[i.id])[0] ?? "",
    ctx: e,
    onChange: (t) => e.setAnswer(i.id, t === "" ? [] : [t])
  });
}
const $c = {
  number: "exercise.unreadNumber",
  balanced_table: "balance.unread"
};
function Ns(i, e) {
  return e.unread.includes(i.id) ? n`<p class="unread" id=${`help-${i.id}`} role="alert" lang=${e.locale}>
    ${i.placed === !0 ? n`<strong>${i.label}</strong> ` : l}
    ${e.t($c[i.type] ?? "exercise.unread")}
  </p>` : l;
}
function wc(i, e) {
  if (i.type === "number" || i.type === "text")
    return n`<div class="entry">
      <label for=${`field-${i.id}`}>${i.label}</label>
      ${Hr(i, e)} ${Ns(i, e)}
    </div>`;
  const s = (() => {
    switch (i.type) {
      case "choice":
        return ka(i, i.options ?? [], e, i.multiple !== !0);
      case "spot_error":
        return ka(i, i.lines ?? [], e, !1);
      case "match":
        return uc(i, e);
      case "order":
        return pc(i, e);
      case "reconcile":
        return vc(i, e);
      case "balanced_table":
        return bc(i, e);
      default:
        return;
    }
  })();
  return s === void 0 ? n`<p class="unread" lang=${e.locale}>${e.t("exercise.unknownField")}</p>` : n`<fieldset class="entry choice-group" ?disabled=${e.disabled}>
    <legend>${i.label}</legend>
    ${s} ${Ns(i, e)}
  </fieldset>`;
}
function Kr(i, e, t) {
  const s = (a) => e[a].map((r, o) => {
    const c = i[a]?.find((d) => d.id === r);
    return n`${o === 0 ? "" : " + "}${c === void 0 ? "?" : Ce(c, t)}`;
  });
  return n`${s("left")} ↔ ${s("right")}`;
}
function Ls(i, e) {
  return n`<span
    class="sign ${i ? "ok" : "ko"}"
    role="img"
    aria-label=${e.t(i ? "exercise.status.correct" : "exercise.status.wrong")}
    >${i ? R.check : R.close}</span
  >`;
}
const kc = {
  amount: "balance.mark.amount",
  key: "balance.mark.key",
  extra: "balance.mark.extra"
};
function xa(i, e, t, s) {
  const a = t.references[i.reference ?? ""]?.entries ?? [], r = e.map((o, c) => {
    const d = s?.rows[c], u = Math.max(i.places ?? 0, o.amount.split(".")[1]?.length ?? 0);
    return {
      key: o.key,
      label: jr(a, o.key),
      [o.side]: [
        { type: "value", format: "number", places: u, value: o.amount, unit: i.unit }
      ],
      sign: d === void 0 ? l : n`${Ls(d === "right", t)} `,
      mark: d === void 0 || d === "right" ? l : n`<small class="ko" lang=${t.locale}>${t.t(kc[d])}</small>`
    };
  });
  return n`<div class="course">
    ${Nr(
    {
      key_label: i.key_label ?? "",
      left_label: i.left_label ?? "",
      right_label: i.right_label ?? "",
      rows: r
    },
    { locale: t.locale }
  )}
  </div>`;
}
function yt(i, e, t, s, a) {
  if (Jl(e))
    return n`<span class="value"
      >${ps(e.value, e.places, t.locale, e.unit)}</span
    >`;
  if (typeof e != "object" || e === null) return l;
  const r = e, o = s;
  if (r.type === "text") return r.text ?? "";
  if (r.type === "rows") {
    if (r.rows !== void 0) return xa(i, r.rows, t, a);
    const c = r.solutions ?? [], d = c[a?.solution ?? 0] ?? [];
    return n`${xa(i, d, t)}
    ${c.length > 1 ? n`<p class="muted" lang=${t.locale}>${t.t("balance.others")}</p>` : l}`;
  }
  if (r.type === "pairs")
    return n`<ul class="plain">
      ${(i.left ?? []).filter((c) => r.pairs?.[c.id] !== void 0).map((c) => {
      const d = r.pairs?.[c.id], u = i.right?.find((g) => g.id === d);
      return n`<li>
            ${Ce(c, t)} → ${u === void 0 ? "?" : Ce(u, t)}
            ${o === void 0 ? l : Ls(o.pairs?.[c.id] === d, t)}
          </li>`;
    })}
    </ul>`;
  if (r.type === "groups")
    return n`<ul class="plain">
      ${(r.groups ?? []).map((c) => n`<li>${Kr(i, c, t)}</li>`)}
    </ul>`;
  if (r.type === "items") {
    const c = i.options ?? i.lines ?? i.items ?? [], d = gs(r.ids).map((g) => c.find((m) => m.id === g));
    if (i.placed === !0 && d[0] !== void 0) return n`${Ce(d[0], t)}`;
    const u = d.map(
      (g) => g === void 0 ? l : n`<li>
            ${Ce(g, t)}
            ${o === void 0 || i.type === "order" ? l : Ls(o.ids?.includes(g.id) === !0, t)}
          </li>`
    );
    return i.type === "order" ? n`<ol class="plain">${u}</ol>` : n`<ul class="plain">${u}</ul>`;
  }
  return l;
}
const _c = b`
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
function De(i, e, t) {
  if (!i) return "";
  const s = [];
  i.edition && s.push(t("validity.edition", { name: i.edition }));
  const { status: a, valid_from: r, valid_until: o } = i;
  return a === "upcoming" && r ? s.push(t("validity.upcoming", { date: ht(r, e) })) : a === "ended" && o ? s.push(t("validity.ended", { date: ht(o, e) })) : o ? s.push(t("validity.until", { date: ht(o, e) })) : r && s.push(t("validity.from", { date: ht(r, e) })), s.join(" · ");
}
function hi(i) {
  return typeof i == "object" && i !== null && "status" in i ? i : void 0;
}
function xc(i, e = Date.now()) {
  const t = (r) => r.next_due_at_utc !== null && Date.parse(r.next_due_at_utc) <= e, s = i.filter(
    (r) => r.state === "new" || ["learning", "relearning"].includes(r.state) && t(r)
  );
  if (s.length > 0) return { mode: "learn", cardKeys: s.map((r) => r.card_key) };
  const a = i.filter((r) => r.state === "review" && t(r));
  return a.length === 0 ? void 0 : { mode: "quiz", cardKeys: a.map((r) => r.card_key) };
}
function Sc(i, e) {
  return e <= 1 ? 0 : Math.min(1, Math.max(0, i / e));
}
function Tc(i, e) {
  return Math.min(Math.max(0, e - 1), Math.max(0, Math.round(i * e)));
}
var Ac = Object.defineProperty, V = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Ac(e, t, a), a;
};
const yi = class yi extends y {
  constructor() {
    super(...arguments), this.profileId = "", this.trackId = "", this.sectionId = "", this.language = "en", this.untitled = !1, this.errorMessage = "", this.t = (e, t) => L(q(this.language, e), t);
  }
  /** The blocks on the page, to remember the first one that is visible. */
  get blockElements() {
    return [...this.renderRoot.querySelectorAll(".course > *")];
  }
  focusTitle() {
    this.renderRoot.querySelector("h2[tabindex]")?.focus({ preventScroll: !0 });
  }
  willUpdate(e) {
    ["sectionId", "trackId", "profileId"].some((t) => e.has(t)) && this.load();
  }
  async load() {
    const { hass: e, profileId: t, trackId: s, sectionId: a } = this;
    if (this.errorMessage = "", this.section = void 0, !(e === void 0 || a === ""))
      try {
        const r = await No(e, t, s, a);
        if (a !== this.sectionId || s !== this.trackId) return;
        this.section = r, await this.updateComplete, this.dispatchEvent(new CustomEvent("ll-lesson-loaded", { detail: { section: r } }));
      } catch {
        a === this.sectionId && (this.errorMessage = this.t("lesson.unavailable"));
      }
  }
  render() {
    if (this.errorMessage !== "")
      return n`<div class="error" role="alert">
        <div>${this.errorMessage}</div>
        <ll-button @click=${() => {
        this.load();
      }}>${this.t("state.retry")}</ll-button>
      </div>`;
    const e = this.section;
    if (e === void 0) return n`<p class="muted">${this.t("lesson.loading")}</p>`;
    const t = De(e.validity, this.language, this.t), s = ze(e.language || this.language);
    return n`<article class="setup">
      <div lang=${e.language || l}>
        <p class="muted">${e.lesson_title}</p>
        ${this.untitled ? l : n`<h2 tabindex="-1">${e.title}</h2>`}
      </div>
      ${t === "" ? l : e.validity?.status === "current" ? n`<p class="muted">${t}</p>` : n`<div class="notice"><strong>${t}</strong></div>`}
      <div class="course" lang=${e.language || l}>
        ${Ve(e.blocks, { locale: s })}
      </div>
    </article>`;
  }
};
yi.styles = [
  O,
  di,
  b`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .course > * {
        scroll-margin-block-start: 76px;
      }

      .course > h2 {
        margin-block-start: var(--ll-space-4);
      }

      h2:focus {
        outline: none;
      }

      .course {
        gap: var(--ll-space-4);
      }
    `
];
let ye = yi;
V([
  p({ attribute: !1 })
], ye.prototype, "hass");
V([
  p()
], ye.prototype, "profileId");
V([
  p()
], ye.prototype, "trackId");
V([
  p()
], ye.prototype, "sectionId");
V([
  p()
], ye.prototype, "language");
V([
  p({ type: Boolean })
], ye.prototype, "untitled");
V([
  h()
], ye.prototype, "section");
V([
  h()
], ye.prototype, "errorMessage");
const $i = class $i extends y {
  constructor() {
    super(...arguments), this.profileId = "", this.trackId = "", this.itemId = "", this.language = "en", this.sections = [], this.t = (e, t) => L(q(this.language, e), t);
  }
  willUpdate(e) {
    this.given !== void 0 ? this.sections = this.given : ["itemId", "trackId", "profileId"].some((t) => e.has(t)) && this.load(), this.hidden = this.sections.length === 0;
  }
  async load() {
    const { hass: e, profileId: t, trackId: s, itemId: a } = this;
    if (this.sections = [], this.shown = void 0, !(e === void 0 || s === "" || a === ""))
      try {
        const r = await Fo(e, t, s, a);
        a === this.itemId && (this.sections = r);
      } catch {
      }
  }
  render() {
    return this.sections.length === 0 ? l : n`<div class="setup">
      <h3>${this.t("lesson.readAgain")}</h3>
      <div class="actions">
        ${this.sections.map(
      (e) => n`<ll-button aria-haspopup="dialog" @click=${() => this.shown = e}
            >${e.title}</ll-button
          >`
    )}
      </div>
      <ll-sheet
        .heading=${this.shown?.title ?? ""}
        .closeLabel=${this.t("common.close")}
        ?open=${this.shown !== void 0}
        @ll-close=${() => this.shown = void 0}
      >
        ${this.shown === void 0 ? l : n`<locklearn-lesson-section
              untitled
              .hass=${this.hass}
              .profileId=${this.profileId}
              .trackId=${this.trackId}
              .sectionId=${this.shown.section_id}
              .language=${this.language}
            ></locklearn-lesson-section>`}
      </ll-sheet>
    </div>`;
  }
};
$i.styles = [
  O,
  b`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      :host([hidden]) {
        display: none;
      }

      locklearn-lesson-section {
        padding-block-start: var(--ll-space-4);
      }
    `
];
let $e = $i;
V([
  p({ attribute: !1 })
], $e.prototype, "hass");
V([
  p()
], $e.prototype, "profileId");
V([
  p()
], $e.prototype, "trackId");
V([
  p()
], $e.prototype, "itemId");
V([
  p({ attribute: !1 })
], $e.prototype, "given");
V([
  p()
], $e.prototype, "language");
V([
  h()
], $e.prototype, "sections");
V([
  h()
], $e.prototype, "shown");
globalThis.customElements !== void 0 && (customElements.get("locklearn-lesson-section") === void 0 && customElements.define("locklearn-lesson-section", ye), customElements.get("locklearn-lesson-links") === void 0 && customElements.define("locklearn-lesson-links", $e));
var qc = Object.defineProperty, B = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && qc(e, t, a), a;
};
const Cc = 8e3, wi = class wi extends y {
  constructor() {
    super(...arguments), this.language = "en", this.early = !1, this.streak = 0, this.answers = {}, this.marked = {}, this.unread = [], this.references = {}, this.loading = !1, this.slow = !1, this.errorMessage = "", this.startedAt = performance.now(), this.shownDraw = "", this.shownKind = "", this.shownUnread = [], this.t = (e, t) => L(q(this.language, e), t);
  }
  shown() {
    return this.exercise ?? this.question?.payload.exercise;
  }
  willUpdate() {
    const e = this.shown()?.draw_id ?? "", t = this.shown()?.kind ?? "";
    if (e === this.shownDraw) {
      if (this.desk === void 0) return;
      t === "correction" && this.shownKind !== t && (this.focusOn = ".verdict h3", this.loadReferences()), this.shownKind = t, this.takeUnread(this.desk.unread);
      return;
    }
    this.shownDraw = e, this.shownKind = t, this.shownUnread = [], this.answers = { ...this.desk?.draft }, this.marked = {}, this.unread = [], this.correction = void 0, this.next = void 0, this.errorMessage = "", this.slow = !1, this.startedAt = performance.now(), this.desk !== void 0 && this.takeUnread(this.desk.unread), this.loadReferences();
  }
  takeUnread(e) {
    e.join() !== this.shownUnread.join() && (this.shownUnread = e, this.unread = e, e.length > 0 && (this.focusOn = `#field-${e[0]}`));
  }
  /** Labels help to fill the table. Without them it can still be filled. */
  async loadReferences() {
    const e = this.shown();
    if (!(this.hass === void 0 || e === void 0))
      for (const t of e.fields) {
        const s = t.reference;
        if (!(s === void 0 || this.references[s] !== void 0))
          try {
            const a = await (this.desk === void 0 ? el(this.hass, e.draw_id, t.id) : this.desk.reference(t.id));
            this.references = { ...this.references, [s]: a };
          } catch {
          }
      }
  }
  updated() {
    if (this.focusOn === void 0 || this.loading || this.desk?.busy === !0) return;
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
      disabled: this.locked(),
      setAnswer: (e, t) => this.setAnswer(e, t),
      setMarked: (e, t) => {
        this.marked = { ...this.marked, [e]: t }, this.desk?.changed(this.allAnswers());
      },
      focus: (e) => {
        this.focusOn = e;
      }
    };
  }
  /** Fields inside the statement: a control, then what was answered there. */
  statementBlocks(e) {
    const t = this.fields(), s = e.answers, a = e.grading?.fields;
    return {
      locale: this.language,
      field: (r) => {
        const o = e.fields.find((u) => u.id === r);
        if (o === void 0) return l;
        if (s === void 0) return yc(o, t);
        const c = a?.find((u) => u.id === r);
        if (c === void 0)
          return n`<strong class="given">${yt(o, s[r], t)}</strong>`;
        const d = ba(c.status);
        return n`<span class="given ${d === "good" ? "ok" : d === "bad" ? "ko" : ""}"
          >${c.given === null ? "…" : yt(o, c.given, t)}<span class="sign"
            >${d === "good" ? R.check : R.close}</span
          ></span
        >`;
      }
    };
  }
  locked() {
    return this.loading || this.desk?.busy === !0 || this.desk?.disabled === !0;
  }
  allAnswers() {
    return fc(this.answers, this.marked);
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
    if (this.desk !== void 0) {
      this.shownUnread = [], this.desk.check && !this.locked() && this.desk.submit(e);
      return;
    }
    const { hass: t, session: s, question: a } = this;
    if (this.loading || t === void 0 || s === void 0 || a === void 0) return;
    this.loading = !0, this.slow = !1, this.errorMessage = "";
    const r = globalThis.setTimeout(() => {
      this.slow = !0, this.loading = !1;
    }, Cc);
    try {
      const o = await tl(t, s, a.question_id, {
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
        this.tell("ll-exercise-session", await re(this.hass, this.session.id));
      } catch {
      }
  }
  async hint() {
    if (this.desk !== void 0) {
      this.desk.hint();
      return;
    }
    const { hass: e, session: t, question: s } = this;
    if (!(this.loading || e === void 0 || t === void 0 || s === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.tell(
          "ll-exercise-session",
          await sl(e, t.id, s.question_id)
        );
      } catch (a) {
        this.errorMessage = a instanceof Error ? a.message : String(a?.message ?? a);
      } finally {
        this.loading = !1;
      }
    }
  }
  setAnswer(e, t) {
    this.answers = { ...this.answers, [e]: t }, this.unread = this.unread.filter((s) => s !== e), this.desk?.changed(this.allAnswers());
  }
  render() {
    const e = this.correction ?? this.shown();
    return e === void 0 ? l : n`<article class="question" lang=${e.language}>
      <h2>${e.title}</h2>
      ${this.renderValidity()}
      <div class="course statement">${Ve(e.statement, this.statementBlocks(e))}</div>
      ${this.renderHints(e)}
      ${e.kind === "correction" ? this.renderCorrection(e) : e.kind === "example" ? this.renderExample(e) : this.renderForm(e)}
      ${this.errorMessage === "" ? l : n`<div class="error" role="alert" lang=${this.language}>
            <strong>${this.t("exercise.error")}</strong>
            <div>${this.errorMessage}</div>
          </div>`}
      <slot></slot>
    </article>`;
  }
  renderValidity() {
    const e = De(
      hi(this.question?.payload.validity),
      this.language,
      this.t
    );
    return e === "" ? l : n`<p class="muted" lang=${this.language}>${e}</p>`;
  }
  /** After a mistake: the part of the lesson that explains it. */
  renderLessons(e) {
    return e.grading.result === "correct" || this.session === void 0 ? l : n`<locklearn-lesson-links
      lang=${this.language}
      .hass=${this.hass}
      .profileId=${this.session.profile_id}
      .trackId=${this.session.track_id ?? ""}
      .itemId=${this.question?.learning_item_id ?? ""}
      .language=${this.language}
    ></locklearn-lesson-links>`;
  }
  renderHints(e) {
    return e.kind === "example" || e.hints.length === 0 ? l : n`<div class="notice" role="status">
      <strong lang=${this.language}>${this.t("exercise.hints")}</strong>
      <div class="course">${Ve(e.hints, this.blocks())}</div>
    </div>`;
  }
  renderForm(e) {
    const t = e.hint_count - e.hints.length, s = this.fields(), a = !Pr(this.allAnswers());
    return n`<form
      id="exercise-form"
      class="setup"
      novalidate
      @submit=${(r) => {
      r.preventDefault(), a || this.submit(this.allAnswers());
    }}
    >
      <fieldset class="fields" ?disabled=${this.locked()}>
        ${e.fields.map(
      (r) => r.placed === !0 ? Ns(r, s) : wc(r, s)
    )}
      </fieldset>
      ${this.slow ? n`<div class="notice" role="status" lang=${this.language}>
            ${this.t("exercise.slow")}
          </div>` : l}
      <!-- With several fields, Enter needs a native button to send the form. -->
      <button type="submit" hidden></button>
      ${this.desk?.check === !0 && !this.desk.disabled ? n`<p class="muted" lang=${this.language}>
            ${this.t(this.desk.counts ? "case.counts" : "case.practice")}
          </p>` : l}
      <div class="actions" lang=${this.language}>
        ${this.desk?.check === !1 ? l : n`<ll-button
                variant="primary"
                @click=${() => {
      this.submit(this.allAnswers());
    }}
                ?disabled=${this.locked() || a}
                >${this.t("exercise.check")}</ll-button
              >
              <ll-button @click=${() => {
      this.submit({});
    }} ?disabled=${this.locked()}
                >${this.t("quiz.idk")}</ll-button
              >`}
        ${t > 0 && this.desk?.disabled !== !0 ? n`<ll-button variant="quiet" @click=${() => {
      this.hint();
    }} ?disabled=${this.locked()}
              >${this.t(t === 1 ? "exercise.lastHint" : "exercise.hint", { n: t })}</ll-button
            >` : l}
      </div>
    </form>`;
  }
  renderExample(e) {
    const t = this.fields();
    return n`<ul class="results">
        ${e.fields.filter((s) => s.placed !== !0).map(
      (s) => n`<li class="result">
            <div>
              <span class="muted">${s.label}</span>
              <div class="given">${yt(s, e.answers[s.id], t)}</div>
            </div>
          </li>`
    )}
      </ul>
      ${this.renderSolution(e)}`;
  }
  renderSolution(e) {
    return e.solution.length === 0 ? l : n`<section class="setup">
      <h3 lang=${this.language}>${this.t("exercise.solution")}</h3>
      <div class="course">${Ve(e.solution, this.blocks())}</div>
    </section>`;
  }
  renderCorrection(e) {
    const { verdict: t, result: s, score: a } = e.grading, r = this.desk?.counts === !1 ? void 0 : t === "hold" ? "exercise.effectHold" : t === "relearn" ? "exercise.effectRelearn" : void 0;
    return n`<section class="verdict" lang=${this.language}>
        <h3 tabindex="-1" class=${s === "correct" ? "ok" : s === "wrong" ? "ko" : ""}>
          ${s === "correct" ? n`<span class="success" aria-hidden="true">${R.check}${us()}</span>` : l}
          ${s === "correct" ? this.t("quiz.correct") : s === "idk" ? this.t("quiz.idkFeedback") : this.t(s === "partial" ? "exercise.partial" : "exercise.wrong", {
      n: Math.floor(a * 100 + 1e-9)
    })}
          ${this.streak >= 3 && s === "correct" ? n`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>` : l}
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
          </div>`}
      ${this.renderLessons(e)}`;
  }
  renderResult(e, t) {
    const s = e.fields.find((d) => d.id === t.id), a = t.status === "correct";
    if (s === void 0 || a && s.placed === !0) return l;
    const r = ba(t.status), o = this.fields(), c = e.answers[t.id];
    return n`<li class="result ${r}">
      ${r === "good" ? R.check : R.close}
      <div>
        <span class="muted">${s.label}</span>
        <strong lang=${this.language}>${this.t(`exercise.status.${t.status}`)}</strong>
        ${t.given === null ? l : n`<div>
              <span lang=${this.language}
                >${G(this.t("quiz.yourAnswer"), this.language)}</span
              >
              ${yt(s, t.given, o, a ? void 0 : c, t.details)}
            </div>`}
        ${a ? l : n`<div>
              <span lang=${this.language}
                >${G(this.t("exercise.expected"), this.language)}</span
              >
              <div class="given">${yt(s, c, o, void 0, t.details)}</div>
            </div>`}
        ${t.details?.turned === !0 ? n`<p lang=${this.language}>
              ${this.t("balance.turned", {
      left: s.left_label ?? "",
      right: s.right_label ?? ""
    })}
            </p>` : l}
        ${t.details?.balanced === !1 ? n`<p lang=${this.language}>${this.t("balance.uneven")}</p>` : l}
        ${t.message === null ? l : n`<p>${t.message}</p>`}
      </div>
    </li>`;
  }
};
wi.styles = [
  O,
  di,
  _c,
  b`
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
let M = wi;
B([
  p({ attribute: !1 })
], M.prototype, "hass");
B([
  p({ attribute: !1 })
], M.prototype, "session");
B([
  p({ attribute: !1 })
], M.prototype, "question");
B([
  p({ attribute: !1 })
], M.prototype, "exercise");
B([
  p({ attribute: !1 })
], M.prototype, "desk");
B([
  p()
], M.prototype, "language");
B([
  p({ type: Boolean })
], M.prototype, "early");
B([
  p({ type: Number })
], M.prototype, "streak");
B([
  h()
], M.prototype, "answers");
B([
  h()
], M.prototype, "marked");
B([
  h()
], M.prototype, "unread");
B([
  h()
], M.prototype, "references");
B([
  h()
], M.prototype, "correction");
B([
  h()
], M.prototype, "next");
B([
  h()
], M.prototype, "loading");
B([
  h()
], M.prototype, "slow");
B([
  h()
], M.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-exercise") === void 0 && customElements.define("locklearn-exercise", M);
const Sa = 10;
function zt(i, e = Math.random) {
  const t = [...i];
  for (let s = t.length - 1; s > 0; s -= 1) {
    const a = Math.floor(e() * (s + 1));
    [t[s], t[a]] = [t[a], t[s]];
  }
  return t;
}
function Ec(i, e = Math.random) {
  const t = i.filter((s) => s.seen);
  return t.length === 0 ? i.slice(0, Sa) : zt(t, e).slice(0, Sa);
}
const Uc = [
  ["Hira", new RegExp("\\p{Script=Hiragana}", "u")],
  ["Kana", new RegExp("\\p{Script=Katakana}", "u")],
  ["Hani", new RegExp("\\p{Script=Han}", "u")]
];
function it(i) {
  return Uc.find(([, e]) => e.test(i))?.[0] ?? null;
}
function zc(i, e) {
  return i === e ? null : i.replaceAll(e, "＿");
}
function ui(i) {
  return i.sort(
    (e, t) => (
      // A higher priority goes first (SPEC_V1 section 27, ADR-0038).
      t.track.priority - e.track.priority || t.availableNow - e.availableNow || e.track.track_id.localeCompare(t.track.track_id)
    )
  );
}
async function Ta(i, e, t, s) {
  const a = await Promise.all(
    t.map(async (r) => {
      const o = await Je(
        i,
        e,
        r.track_id,
        s
      );
      return { track: r, availableNow: o.available_now };
    })
  );
  return ui(a.filter((r) => r.availableNow > 0));
}
async function Vr(i, e, t, s) {
  if (e === void 0 || t === "") return;
  const a = e.tracks.find((f) => f.track_id === t);
  if (a === void 0) return;
  const r = s === "learn" ? "quiz" : "learn", o = e.profile.profile_id, c = await Je(
    i,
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
  const d = e.tracks.filter((f) => f.track_id !== t), u = await Ta(i, o, d, s);
  if (u.length > 0) {
    const f = u[0];
    return {
      trackId: f.track.track_id,
      trackName: f.track.name,
      mode: s,
      availableNow: f.availableNow
    };
  }
  const g = await Ta(i, o, d, r);
  if (g.length === 0) return;
  const m = g[0];
  return {
    trackId: m.track.track_id,
    trackName: m.track.name,
    mode: r,
    availableNow: m.availableNow
  };
}
const Rc = [
  "home",
  "learn",
  "lessons",
  "quiz",
  "exam",
  "cases",
  "draw",
  "play",
  "stats",
  "learning",
  "profiles",
  "tracks",
  "packs",
  "sources",
  "settings"
], Mc = "home", ws = "/locklearn", Os = "/locklearn_app";
function Gr(i) {
  return i === Os || i.startsWith(`${Os}/`);
}
function ks(i) {
  const t = i.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean), s = t[0] === "locklearn" || Gr(`/${t[0]}`) ? t[1] : t[0];
  return Rc.includes(s) ? s : Mc;
}
function Qr(i, e = globalThis.location?.pathname ?? ws) {
  return Gr(e) ? `${Os}/${i === "home" ? "" : i}` : i === "home" ? ws : `${ws}/${i}`;
}
function ne(i) {
  const e = Qr(i);
  globalThis.location?.pathname !== e && (globalThis.history?.pushState({}, "", e), globalThis.dispatchEvent?.(new PopStateEvent("popstate")));
}
function Qt(i) {
  return i != null && ["learn", "learning", "bounded"].includes(i.session_type) && ["active", "paused"].includes(i.status) && // Prepared without any card: there is nothing to go back to.
  i.question_count > 0;
}
function Aa(i) {
  return i?.payload.selection?.progress_state === "new";
}
function Pc(i) {
  const e = i?.payload.available_at_utc;
  if (typeof e != "string") return null;
  const t = Date.parse(e);
  return Number.isNaN(t) ? null : t;
}
function xe(i) {
  return i !== void 0 && i.role !== "viewer";
}
function _s(i) {
  if (i === void 0) return null;
  let e;
  for (const t of i.blockers) {
    if (t.code !== "scheduled_step" || t.until_utc === null) continue;
    const s = Date.parse(t.until_utc);
    Number.isNaN(s) || (e === void 0 || s < e.timestamp) && (e = { raw: t.until_utc, timestamp: s });
  }
  return e?.raw ?? null;
}
function Ic(i) {
  return i === void 0 ? 0 : i.blockers.filter((e) => e.code === "scheduled_step").reduce((e, t) => e + t.count, 0);
}
const Dc = 3, Nc = 5;
function Lc(i) {
  if (typeof i != "object" || i === null) return !1;
  const e = i;
  return e.kind === "learning" && e.action === "known_already";
}
function Oc(i) {
  let e = 0, t = 0;
  for (const [s, a] of i.entries()) {
    if (Lc(a.answer)) {
      if (e += 1, t += 1, t >= Dc || e >= Nc)
        return s;
      continue;
    }
    t = 0;
  }
  return null;
}
function Fc(i) {
  return i.length === 0 ? !1 : Oc(i) === i.length - 1;
}
const jc = {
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
}, Bc = {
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
}, Rt = /* @__PURE__ */ new Map([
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
for (const [i, e] of Object.entries(jc))
  [..."aiueo"].forEach((t, s) => Rt.set(i + t, [...e][s]));
for (const [i, e] of Object.entries(Bc))
  for (const [t, s] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]])
    Rt.set(i + t, e + s);
function qa(i) {
  const e = i.toLowerCase();
  let t = "", s = 0;
  for (; s < e.length; ) {
    const a = e[s], r = [3, 2, 1].find((o) => Rt.has(e.slice(s, s + o)));
    r !== void 0 ? (t += Rt.get(e.slice(s, s + r)), s += r) : a === "n" && e[s + 1] !== "y" ? (t += "ん", s += e[s + 1] === "n" && !/[aiueoy]/.test(e[s + 2] ?? "") ? 2 : 1) : a === e[s + 1] && /[a-z]/.test(a) ? (t += "っ", s += 1) : (t += a, s += 1);
  }
  return t;
}
function Fs(i) {
  return i.replace(/[ァ-ヶ]/g, (e) => String.fromCharCode(e.charCodeAt(0) - 96));
}
const Hc = {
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
}, Ge = new Map(Object.entries(Hc));
for (const [i, e] of Rt) Ge.has(e) || Ge.set(e, i);
for (const [i, e] of [["ji", "ぢ"], ["zu", "づ"], ["o", "を"]]) Ge.set(e, i);
for (const [i, e] of [["sh", "し"], ["ch", "ち"], ["j", "じ"]])
  for (const [t, s] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]])
    Ge.set(e + s, i + t);
const Ca = {
  こんにちは: "konnichiwa",
  こんばんは: "konbanwa"
};
function Wc(i) {
  const e = Fs(i);
  if (Ca[e] !== void 0) return Ca[e];
  let t = "", s = !1;
  for (let a = 0; a < e.length; ) {
    const r = e[a];
    if (r === "っ") {
      s = !0, a += 1;
      continue;
    }
    if (r === "ー") {
      t += /[aiueo]$/.exec(t)?.[0] ?? "", a += 1;
      continue;
    }
    if (r === "ん") {
      const d = Ge.get(e[a + 1] ?? "") ?? "";
      t += /^[aiueoy]/.test(d) ? "n'" : "n", a += 1;
      continue;
    }
    const o = [2, 1].find((d) => Ge.has(e.slice(a, a + d)));
    if (o === void 0) return;
    const c = Ge.get(e.slice(a, a + o));
    t += (s ? c.startsWith("ch") ? "t" : c[0] : "") + c, s = !1, a += o;
  }
  return t === "" ? void 0 : t;
}
const Yr = ["auto", "both", "kana", "romaji"], Kc = {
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
function Vc(i) {
  const e = [...i.normalize("NFD")].filter((t) => /[ぁ-ゖァ-ヺ]/.test(t));
  return [...new Set(e.map((t) => Kc[t] ?? t))];
}
function Gc(i, e) {
  return i.split("-")[0].toLowerCase() === e.split("-")[0].toLowerCase();
}
function Ea(i, e, t, s, a) {
  if (t === void 0 || e?.toLowerCase() !== "ja")
    return { segments: a ?? null, romaji: null };
  const r = a ?? dr({ ruby_segments: t.readings[i] }, i), o = s != null && Gc(e, s), c = o ? null : r, d = c === null ? i : c.map((m) => m.reading ?? m.text).join(""), u = t.aid === "kana" || o && s.toLowerCase() === "ja-latn" ? void 0 : Wc(d), g = t.aid === "auto" && Vc(d).every((m) => t.fluent_kana.includes(m));
  return {
    segments: t.aid === "romaji" && u !== void 0 ? null : c,
    romaji: u === void 0 || g ? null : u
  };
}
function Ua(i, e) {
  const t = e.segments === null ? i : n`${e.segments.map(
    (s) => s.reading === null ? s.text : n`<ruby>${s.text}<rp>(</rp><rt>${s.reading}</rt><rp>)</rp></ruby>`
  )}`;
  return e.romaji === null ? t : n`<span class="read"
        ><span>${t}</span
        ><span class="romaji" lang="ja-Latn" aria-hidden="true">${e.romaji}</span></span
      >`;
}
class pi {
  constructor(e, t) {
    this.host = e, this.scope = t, this.key = "", e.addController(this);
  }
  /** After the render, once the screen has settled on a Track. */
  hostUpdated() {
    const { hass: e, profileId: t, trackId: s, version: a = "" } = this.scope();
    if (e === void 0 || !t || !s) return;
    const r = `${t}|${s}`, o = `${r}|${a}`;
    o !== this.key && (this.key.startsWith(`${r}|`) || (this.state = void 0), this.key = o, bo(e, t, s).then(
      (c) => {
        o === this.key && (this.state = c, this.host.requestUpdate());
      },
      () => {
      }
    ));
  }
  /** A text of a card, with its reading. See `readingOf` for `other`. */
  text(e, t, s) {
    return n`<span class="content-block" lang=${t || l}
      >${Ua(e, Ea(e, t, this.state, s))}</span
    >`;
  }
  /** The same for the blocks of a card, which carry their own reading. */
  block(e) {
    return (t, s, a) => Ua(t, Ea(t, a, this.state, e, s));
  }
}
function fs(i) {
  const e = i?.learning_preferences, t = typeof e == "object" && e !== null ? e.reading_aid : void 0;
  return Yr.find((s) => s === t) ?? "auto";
}
var Qc = Object.defineProperty, k = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Qc(e, t, a), a;
};
function $t() {
  return globalThis.performance?.now() ?? Date.now();
}
const ki = class ki extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.mnemonic = "", this.reportMessage = "", this.forceEarlyCurrent = !1, this.submissionSlow = !1, this.knownNoticeVisible = !1, this.levelTest = !1, this.calibrationSetup = !1, this.calibrationSize = 20, this.hasNotificationTarget = !1, this.knownBulkGuardVisible = !1, this.reading = new pi(this, () => ({
      hass: this.hass,
      profileId: this.profile?.profile_id,
      trackId: this.session?.track_id ?? this.trackId,
      version: `${fs(this.profile?.settings)}|${this.session?.id ?? ""}`
    })), this.announced = !1, this.questionStartedAt = $t(), this.questionId = null, this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.writing = "", this.t = (e, t) => L(q(this.locale(), e), t);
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
      t.some((s) => s.track_id === this.trackId) || (this.trackId = t[0]?.track_id ?? "", this.isRunning() || (this.session = void 0, this.resetQuestionUi())), e.has("profile") && (this.session = void 0, this.resetQuestionUi()), this.refreshAvailability();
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
    return ze(e);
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
    this.clearAvailabilityTimer(), this.waitingUntil = void 0, this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.pendingIdkLatency = void 0, this.mnemonic = "", this.reportMessage = "", this.notice = "", this.forceEarlyCurrent = !1, this.questionStartedAt = $t(), this.questionId = this.session?.current_question?.question_id ?? null;
  }
  clearAvailabilityTimer() {
    this.availabilityTimer !== void 0 && (globalThis.clearTimeout(this.availabilityTimer), this.availabilityTimer = void 0);
  }
  scheduleCurrentQuestionAvailability() {
    const e = Pc(this.session?.current_question);
    e === null || e <= Date.now() || (this.waitingUntil = new Date(e).toISOString(), this.availabilityTimer = globalThis.setTimeout(() => {
      this.availabilityTimer = void 0, this.waitingUntil = void 0, this.questionStartedAt = $t();
    }, e - Date.now()));
  }
  applySession(e) {
    const s = (e.current_question?.question_id ?? null) !== this.questionId;
    this.session = e, s && (this.resetQuestionUi(), this.scheduleCurrentQuestionAvailability());
  }
  async refreshAvailability() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") {
      this.availability = void 0;
      return;
    }
    try {
      this.availability = await Je(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.readyAlternative = this.availability.available_now === 0 ? await Vr(this.hass, this.dashboard, this.trackId, "learn") : void 0, this.reminder = await kr(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.hasNotificationTarget = (await si(this.hass, this.profile.profile_id)).some((s) => s.enabled), this.calibrationFollowup = await Io(
        this.hass,
        this.profile.profile_id,
        this.trackId
      ), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
      const t = [
        _s(this.availability),
        this.availability.next_available_at_utc
      ].filter((s) => s !== null).map((s) => Date.parse(s)).filter((s) => !Number.isNaN(s) && s > Date.now()).sort((s, a) => s - a)[0];
      if (t !== void 0) {
        const s = t - Date.now();
        s > 0 && s < 2147e6 && (this.nextDueTimer = globalThis.setTimeout(() => {
          this.nextDueTimer = void 0, this.refreshAvailability();
        }, s + 250));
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
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await Et(
          this.hass,
          this.profile.profile_id,
          e.trackId
        )), await this.refreshAvailability();
        return;
      }
      const t = await pt(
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
    return zr(e, this.locale(), this.t("learn.inAbout"), this.profile?.timezone);
  }
  continueCurrentEarly() {
    this.clearAvailabilityTimer(), this.waitingUntil = void 0, this.forceEarlyCurrent = !0, this.questionStartedAt = $t();
  }
  elapsedMs() {
    return Math.max(0, Math.round($t() - this.questionStartedAt));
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
        const e = this.retryRequest?.session ?? this.session, t = await re(this.hass, e.id), s = t.version !== e.version || t.current_question?.question_id !== e.current_question?.question_id;
        this.applySession(t), s ? (this.loading = !1, this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("learn.answerApplied")) : (this.loading = !1, this.submissionSlow = !0, this.notice = this.t("learn.answerNotConfirmed"));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      }
  }
  async retrySubmission() {
    if (this.hass === void 0 || this.retryRequest === void 0) return;
    const e = this.retryRequest;
    this.loading = !0, this.errorMessage = "";
    try {
      const t = await re(this.hass, e.session.id);
      if (!(t.version === e.session.version && t.current_question?.question_id === e.questionId)) {
        this.applySession(t), this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("learn.answerApplied");
        return;
      }
      this.applySession(await ys(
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
        this.reminder = await _r(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderArmed");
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
        this.reminder = await xr(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderCancelled");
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
        const e = await Ro(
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
    if (this.session === void 0 || !Fc(this.session.answers)) return;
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
        await wr(this.hass, this.profile.profile_id, this.session.track_id, this.lastKnownCardKey), this.lastKnownCardKey = void 0, this.knownNoticeVisible = !1, this.knownUndoTimer !== void 0 && globalThis.clearTimeout(this.knownUndoTimer), this.knownUndoTimer = void 0, this.notice = this.t("learn.knownUndone"), await this.refreshAvailability();
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async start(e = !1) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !xe(this.profile))) {
      this.loading = !0, this.errorMessage = "", this.notice = "";
      try {
        const t = await Et(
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
    if (!(this.hass === void 0 || !Qt(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(await re(this.hass, e.session_id)), await this.refreshAvailability();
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
    if (!(this.hass === void 0 || !Qt(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        await ai(this.hass, e.session_id), this.endedSessionId = e.session_id, this.notice = this.t("session.stopped"), this.dispatchEvent(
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
        this.applySession(await re(this.hass, this.session.id)), this.notice = this.t("learn.reloaded");
        return;
      } catch {
      }
    this.errorMessage = e instanceof Error ? e.message : String(e);
  }
  async finalizeIfDone(e) {
    return this.hass !== void 0 && e.status === "active" && e.current_question === null && e.question_count > 0 ? ii(this.hass, e) : e;
  }
  async learningAction(e, t) {
    const s = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || s === null || s === void 0) return !1;
    const a = this.session, r = {
      kind: "learning",
      action: e,
      hint_used: this.hintUsed,
      presentation_to_answer_ms: t ?? this.elapsedMs(),
      ...this.forceEarlyCurrent ? { force_early: !0 } : {}
    };
    this.retryRequest = {
      session: a,
      questionId: s.question_id,
      answer: r
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const o = await ys(
        this.hass,
        a,
        s.question_id,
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
        await $r(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          t.card_key,
          e
        );
        const s = await ys(
          this.hass,
          this.session,
          t.question_id,
          { kind: "user_state", action: e }
        );
        this.applySession(await this.finalizeIfDone(s)), await this.refreshAvailability();
      } catch (s) {
        await this.recover(s);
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
        await Sr(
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
        await Tr(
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
    return _s(this.availability) === null ? l : this.hasNotificationTarget ? this.reminder?.active ? n`<ll-button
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
        >` : n`<ll-button variant="quiet" @click=${() => ne("settings")}
        >${this.t("learn.configureNotifications")}</ll-button
      >`;
  }
  /** Returns the one useful date: the next recall, else the next available card. */
  renderNextStep() {
    const e = _s(this.availability), t = this.availability?.next_available_at_utc ?? null, s = e ?? t;
    if (s === null) return l;
    const a = e !== null ? "learn.nextRecall" : this.availability?.next_available_reason === "new_quota" ? "learn.quotaReset" : "learn.nextAvailable";
    return n`<p class="muted">${G(this.t(a), this.locale())} <strong>${this.dueLabel(s)}</strong></p>`;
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
    return this.profile === void 0 ? l : xe(this.profile) ? this.tracks().length === 0 ? n`<ll-card><p>${this.t("learn.noTracks")}</p></ll-card>` : n`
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
    return this.tracks().length < 2 ? l : n`
      <label class="field">
        <span>${this.t("learn.track")}</span>
        <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
          ${this.tracks().map(
      (e) => n`
              <option value=${e.track_id} ?selected=${e.track_id === this.trackId}>
                ${nt(e, this.locale())}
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
        ${mt({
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
    const e = this.availability, t = this.selectedTrack()?.last_session, s = this.session === void 0 && Qt(t) && t.session_id !== this.endedSessionId, a = e?.available_now ?? 0, r = !s && a === 0 && (e?.forceable_early ?? 0) > 0, o = s ? this.t("learn.resumeTitle") : a > 0 ? this.t(a === 1 ? "home.learnOne" : "home.learn", { n: a }) : e === void 0 ? this.t("learn.title") : this.t("learn.noCardsReady");
    return n`
      <h1>${this.t("learn.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.renderTrackChoice()}
          <h2>${o}</h2>
          ${s || a > 0 ? l : this.renderNextStep()}
          ${r ? this.renderContinueEarly(!0) : l}
          <div class="actions">
            ${s ? n`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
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
            ${s ? l : this.renderSetupAlternatives(a === 0 && !r)}
          </div>
          ${s ? n`<p class="muted">${this.t("session.stopHelp")}</p>` : l}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">${this.t(s ? "learn.resumeHelp" : "learn.startHelp")}</p>
              ${e === void 0 ? l : n`<dl>
                      <dt>${this.t("learn.cardsLeft")}</dt>
                      <dd>${e.new_cards}</dd>
                      <dt>${this.t("learn.startedCards")}</dt>
                      <dd>${e.introduced_cards}</dd>
                      <dt>${this.t("learn.waitingCards")}</dt>
                      <dd>${Ic(e)}</dd>
                      <dt>${this.t("learn.newQuotaRemaining")}</dt>
                      <dd>${e.remaining_new_quota}</dd>
                    </dl>
                    ${a === 0 && e.next_available_at_utc === null ? n`<p class="muted">${this.t("learn.noExactTime")}</p>` : l}
                    ${Rr({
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
    const s = this.readyAlternative === void 0 ? l : n`<ll-button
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
      ${e ? s : l}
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
      ${e ? l : s}
      ${this.renderReminderAction()}
    `;
  }
  async startCalibrationFollowup() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.calibrationFollowup?.source_session_id === null || this.calibrationFollowup?.source_session_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await yr(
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
      ${hs({
      progress: oi(this.session),
      progressLabel: this.t("learn.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${F(
      e.question_id,
      this.waitingUntil !== void 0 ? this.renderWaiting(this.waitingUntil) : Mr(e) !== void 0 ? this.renderExercise(e) : Aa(e) ? this.renderIntroduction(e) : this.renderRetrieval(e)
    )}
    `;
  }
  renderCompleted() {
    const e = (this.availability?.available_now ?? 0) > 0;
    return n`<ll-card class="enter">
      <section class="setup">
        ${Ot()}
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
              >` : n`<ll-button @click=${() => ne("home")}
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
    return Lt(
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
    const t = Aa(e);
    return n`<ll-card lit class="enter">
      ${t ? n`<div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>` : l}
      <locklearn-exercise
        .hass=${this.hass}
        .session=${this.session}
        .question=${e}
        .language=${this.locale()}
        .early=${this.forceEarlyCurrent}
        @ll-exercise-session=${(s) => this.applySession(s.detail.session)}
        @ll-exercise-done=${(s) => {
      this.exerciseDone(s);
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
  renderValidity(e) {
    const t = De(hi(e.payload.validity), this.locale(), this.t);
    return t === "" ? l : n`<p class="muted">${t}</p>`;
  }
  renderIntroduction(e) {
    const t = e.payload.presentation;
    if (t === void 0) return l;
    const s = e.position + 1 >= (this.session?.question_count ?? 0), a = t.introduction_blocks.find(
      (r) => r.language_tag === "ja-Latn"
    )?.language_tag;
    return n`
      <ll-card lit class="enter">
        <article class="question">
          <div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>
          ${this.renderValidity(e)}
          ${Ut(this.cardPicture(t))}
          <div class="content">
            ${t.introduction_blocks.map(
      (r, o) => Me(r, o === 0, this.reading.block(a))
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
              >${this.t(s ? "learn.continueSession" : "learn.nextCard")}</ll-button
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
    ), s = [
      ...new Set(
        t.flatMap((r) => typeof r == "string" ? [...r] : [])
      )
    ].filter((r) => it(r) !== null);
    if (s.length === 0) return l;
    const a = s.includes(this.writing) ? this.writing : s[0];
    return n`<details
      @toggle=${(r) => this.writing = r.target.open ? a : ""}
    >
      <summary>${this.t("draw.learnToWrite")}</summary>
      ${this.writing === "" ? l : n`<div class="details-body">
            ${s.length === 1 ? l : mt({
      name: "writing",
      legend: this.t("draw.which"),
      choices: s.map((r) => ({ value: r, label: r })),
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
    const s = [...t.hint_blocks, ...t.mnemonic_blocks];
    return n`
      <ll-card lit class="enter">
        <article class="question">
          ${this.renderValidity(e)}
          ${this.revealed ? l : n`<p class="muted">${this.t("learn.answerMentally")}</p>`}
          <div class="content">
            ${t.context.flatMap(
      (a) => a.blocks.map((r) => Me(r))
    )}
            ${t.prompt.blocks.map(
      (a) => Me(a, !0, this.reading.block(t.answer.language_tag))
    )}
          </div>
          ${this.hintUsed ? n`
                <div class="notice" role="status">
                  ${s.map((a) => Me(a))}
                  <p class="muted">${this.t("learn.hintUsed")}</p>
                </div>
              ` : l}
          ${this.revealed ? n`
                ${Ut(this.cardPicture(t))}
                <div class="content answer" role="status">
                  <h3>${this.t("learn.answer")}</h3>
                  ${t.answer.blocks.map(
      (a) => Me(a, !0, this.reading.block(t.prompt.language_tag))
    )}
                  ${t.example_blocks.map((a) => Me(a))}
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
                  ${s.length > 0 && !this.hintUsed ? n`<ll-button
                        variant="quiet"
                        @click=${this.showHint}
                        ?disabled=${this.loading}
                        >${this.t("learn.hint")}</ll-button
                      >` : l}
                `}
          </div>
          ${this.revealed ? n`<locklearn-lesson-links
                .hass=${this.hass}
                .profileId=${this.profile?.profile_id ?? ""}
                .trackId=${this.session?.track_id ?? ""}
                .itemId=${e.learning_item_id}
                .language=${this.locale()}
              ></locklearn-lesson-links>` : l}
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
ki.styles = [
  O,
  b`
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
let $ = ki;
k([
  p({ attribute: !1 })
], $.prototype, "hass");
k([
  p({ attribute: !1 })
], $.prototype, "profile");
k([
  p({ attribute: !1 })
], $.prototype, "dashboard");
k([
  p({ attribute: !1 })
], $.prototype, "externalSession");
k([
  h()
], $.prototype, "trackId");
k([
  h()
], $.prototype, "session");
k([
  h()
], $.prototype, "loading");
k([
  h()
], $.prototype, "errorMessage");
k([
  h()
], $.prototype, "notice");
k([
  h()
], $.prototype, "revealed");
k([
  h()
], $.prototype, "hintUsed");
k([
  h()
], $.prototype, "pendingIdk");
k([
  h()
], $.prototype, "pendingIdkLatency");
k([
  h()
], $.prototype, "mnemonic");
k([
  h()
], $.prototype, "reportMessage");
k([
  h()
], $.prototype, "waitingUntil");
k([
  h()
], $.prototype, "availability");
k([
  h()
], $.prototype, "forceEarlyCurrent");
k([
  h()
], $.prototype, "reminder");
k([
  h()
], $.prototype, "submissionSlow");
k([
  h()
], $.prototype, "retryRequest");
k([
  h()
], $.prototype, "lastKnownCardKey");
k([
  h()
], $.prototype, "knownNoticeVisible");
k([
  h()
], $.prototype, "concernedFilter");
k([
  h()
], $.prototype, "readyAlternative");
k([
  p({ type: Boolean })
], $.prototype, "levelTest");
k([
  h()
], $.prototype, "calibrationSetup");
k([
  h()
], $.prototype, "calibrationSize");
k([
  h()
], $.prototype, "hasNotificationTarget");
k([
  h()
], $.prototype, "knownBulkGuardVisible");
k([
  h()
], $.prototype, "calibrationFollowup");
k([
  h()
], $.prototype, "writing");
globalThis.customElements !== void 0 && customElements.get("locklearn-learn-view") === void 0 && customElements.define("locklearn-learn-view", $);
function ve(i) {
  let e = i;
  for (; e !== null; )
    e instanceof Element && e.scrollTop > 0 && (e.scrollTop = 0), e = e instanceof ShadowRoot ? e.host : e instanceof Element && e.assignedSlot !== null ? e.assignedSlot : e.parentNode;
  const t = globalThis.document?.scrollingElement;
  t && (t.scrollTop = 0);
}
var Yc = Object.defineProperty, pe = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Yc(e, t, a), a;
};
const Jc = 1200, Zc = 250, _i = class _i extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.sectionId = "", this.query = "", this.loading = !1, this.errorMessage = "", this.asked = "", this.position = 0, this.savedPosition = 0, this.t = (e, t) => L(q(this.locale(), e), t), this.loaded = (e) => {
      const { section: t } = e.detail;
      if (t.section_id !== this.sectionId) return;
      this.section = t, this.position = t.position, this.savedPosition = t.position, this.save(t.section_id, t.position);
      const s = this.reader?.blockElements ?? [];
      this.reader?.focusTitle(), t.position > 0 && s[Tc(t.position, s.length)]?.scrollIntoView(), this.follow(t.section_id, s);
    }, this.type = (e) => {
      if (this.query = e.currentTarget.value, globalThis.clearTimeout(this.searchTimer), this.query.trim() === "") {
        this.results = void 0;
        return;
      }
      this.searchTimer = globalThis.setTimeout(() => {
        this.search();
      }, Zc);
    };
  }
  disconnectedCallback() {
    this.leaveSection(), globalThis.clearTimeout(this.searchTimer), super.disconnectedCallback();
  }
  locale() {
    return ze(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  tracks() {
    return (this.dashboard?.tracks ?? []).filter((e) => e.has_lessons === !0);
  }
  willUpdate(e) {
    e.has("profile") && e.get("profile") !== void 0 && e.get("profile").profile_id !== this.profile?.profile_id && this.selectTrack("");
    const t = this.tracks();
    t.some((a) => a.track_id === this.trackId) || this.selectTrack(t[0]?.track_id ?? "");
    const s = `${this.profile?.profile_id ?? ""}|${this.trackId}`;
    this.trackId !== "" && this.hass !== void 0 && s !== this.asked && (this.asked = s, this.load());
  }
  selectTrack(e) {
    this.leaveSection(), this.trackId = e, this.asked = "", this.overview = void 0, this.results = void 0, this.query = "";
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") return;
    const e = this.asked;
    this.errorMessage = "";
    try {
      const t = await Do(this.hass, this.profile.profile_id, this.trackId);
      e === this.asked && (this.overview = t);
    } catch {
      e === this.asked && (this.errorMessage = this.t("lesson.unavailable"));
    }
  }
  // --- reading --------------------------------------------------------------
  open(e) {
    this.leaveSection(), this.sectionId = e, this.errorMessage = "", ve(this);
  }
  async close() {
    await this.leaveSection(), ve(this), await this.load();
  }
  leaveSection() {
    this.observer?.disconnect(), this.observer = void 0;
    const e = this.section !== void 0 && this.position !== this.savedPosition ? this.save(this.section.section_id, this.position) : Promise.resolve();
    return globalThis.clearTimeout(this.saveTimer), this.section = void 0, this.sectionId = "", e;
  }
  async save(e, t, s = !1) {
    if (!(this.hass === void 0 || !xe(this.profile)))
      try {
        await Lo(this.hass, this.profile.profile_id, this.trackId, e, {
          position: t,
          read: s
        });
      } catch {
      }
  }
  /** Watches the blocks and not the page: Home Assistant decides what scrolls. */
  follow(e, t) {
    if (typeof IntersectionObserver > "u" || t.length === 0) return;
    const s = /* @__PURE__ */ new Set();
    this.observer?.disconnect(), this.observer = new IntersectionObserver(
      (a) => {
        for (const o of a)
          o.isIntersecting ? s.add(o.target) : s.delete(o.target);
        const r = t.findIndex((o) => s.has(o));
        r < 0 || e !== this.sectionId || (this.position = Sc(r, t.length), globalThis.clearTimeout(this.saveTimer), this.position !== this.savedPosition && (this.saveTimer = globalThis.setTimeout(() => {
          this.savedPosition = this.position, this.save(e, this.position);
        }, Jc)));
      },
      // Under the header of the panel.
      { rootMargin: "-70px 0px 0px 0px" }
    );
    for (const a of t) this.observer.observe(a);
  }
  async goOn(e) {
    const t = this.section;
    if (t === void 0) return;
    this.savedPosition = this.position, globalThis.clearTimeout(this.saveTimer);
    const s = this.save(t.section_id, 0, !0);
    if (e !== void 0) {
      await s, this.open(e);
      return;
    }
    await s, await this.close();
  }
  /** Only these cards, as often as wanted, whatever the reviews planned. */
  practise(e) {
    return this.openSession(
      (t, s) => br(t, s, this.trackId, e.map((a) => a.card_key))
    );
  }
  /** The real thing: it counts, and follows the limits of the day. */
  study(e) {
    return this.openSession(
      (t, s) => e.mode === "learn" ? Et(t, s, this.trackId, void 0, !1, e.cardKeys) : pt(t, s, this.trackId, void 0, "mixed", void 0, e.cardKeys)
    );
  }
  async openSession(e) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.loading)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const t = await e(this.hass, this.profile.profile_id);
        if (t.question_count === 0) {
          this.errorMessage = this.t("lesson.practiseLater");
          return;
        }
        this.dispatchEvent(
          new CustomEvent("locklearn-open-session", {
            detail: { session: t },
            bubbles: !0,
            composed: !0
          })
        );
      } catch {
        this.errorMessage = this.t("lesson.practiseFailed");
      } finally {
        this.loading = !1;
      }
    }
  }
  async search() {
    if (this.hass === void 0 || this.profile === void 0) return;
    const { query: e, trackId: t } = this;
    try {
      const s = await Oo(this.hass, this.profile.profile_id, t, e);
      e === this.query && t === this.trackId && (this.results = s);
    } catch {
      this.errorMessage = this.t("lesson.unavailable");
    }
  }
  // --- screens --------------------------------------------------------------
  render() {
    return n`<section class="stack">
      ${this.sectionId === "" ? n`<h1>${this.t("lesson.title")}</h1>` : l}
      ${this.errorMessage === "" ? l : n`<div class="error" role="alert">
            <div>${this.errorMessage}</div>
          </div>`}
      ${this.sectionId === "" ? this.renderContents() : this.renderReader()}
    </section>`;
  }
  renderContents() {
    const e = this.tracks();
    if (this.dashboard !== void 0 && e.length === 0)
      return n`<ll-card><p>${this.t("lesson.none")}</p></ll-card>`;
    const t = this.overview;
    return n`${e.length < 2 ? l : n`<label class="field">
            <span>${this.t("lesson.track")}</span>
            <select
              @change=${(s) => this.selectTrack(s.currentTarget.value)}
            >
              ${e.map(
      (s) => n`<option
                  value=${s.track_id}
                  ?selected=${s.track_id === this.trackId}
                >
                  ${nt(s, this.locale())}
                </option>`
    )}
            </select>
          </label>`}
      ${t === void 0 ? this.errorMessage === "" ? n`<p class="muted">${this.t("lesson.loading")}</p>` : n`<div class="actions">
              <ll-button @click=${() => {
      this.load();
    }}>${this.t("state.retry")}</ll-button>
            </div>` : n`${t.resume === null ? l : n`<ll-card lit>
                <div class="setup">
                  <h2>${this.t("lesson.resume")}</h2>
                  <p lang=${t.language || l}>${t.resume.title}</p>
                  <div class="actions">
                    <ll-button
                      variant="primary"
                      @click=${() => this.open(t.resume.section_id)}
                      >${this.t("lesson.continue")}</ll-button
                    >
                  </div>
                </div>
              </ll-card>`}
          ${t.lessons.length === 0 ? l : n`<label class="field">
                <span>${this.t("lesson.search")}</span>
                <input
                  type="search"
                  maxlength="100"
                  autocomplete="off"
                  .value=${this.query}
                  @input=${this.type}
                />
              </label>`}
          ${this.results === void 0 ? t.lessons.map((s) => this.renderLesson(t, s)) : this.renderResults(t, this.results)}
          ${this.renderEnded(t)}`}`;
  }
  renderLesson(e, t) {
    const s = De(t.validity, this.locale(), this.t), a = Math.min(...t.sections.map((r) => r.level));
    return n`<ll-card>
      <div class="setup">
        <h2 lang=${e.language || l}>${t.title}</h2>
        ${s === "" ? l : n`<p class="muted">${s}</p>`}
        <ul class="contents">
          ${t.sections.map(
      (r) => n`<li>
              <button
                class="row ${r.level > a ? "deeper" : ""} ${e.resume?.section_id === r.section_id ? "last" : ""}"
                @click=${() => this.open(r.section_id)}
              >
                <span lang=${e.language || l}>${r.title}</span>
                ${r.read ? n`<span class="read">${R.check}${this.t("lesson.read")}</span>` : l}
              </button>
            </li>`
    )}
        </ul>
      </div>
    </ll-card>`;
  }
  renderResults(e, t) {
    return n`<ll-card>
      <div class="setup">
        <p class="muted" role="status">
          ${t.length === 0 ? this.t("lesson.noResult") : this.t(t.length === 1 ? "lesson.oneResult" : "lesson.results", {
      n: t.length
    })}
        </p>
        <ul class="results">
          ${t.map(
      (s) => n`<li>
              <button
                class="row"
                lang=${e.language || l}
                @click=${() => this.open(s.section_id)}
              >
                <strong>${s.title}</strong>
                <span class="muted">${s.snippet}</span>
              </button>
            </li>`
    )}
        </ul>
      </div>
    </ll-card>`;
  }
  /** What is no longer asked, so that nobody looks for it. Its progress is kept. */
  renderEnded(e) {
    return e.ended.length === 0 ? l : n`<ll-card>
      <details class="plain">
        <summary>${this.t("lesson.ended")}</summary>
        <div class="details-body">
          <p class="muted">${this.t("lesson.endedBody")}</p>
          <ul class="cards">
            ${e.ended.map(
      (t) => n`<li>
                <span lang=${e.language || l}>${t.title}</span>
                <div class="muted">
                  ${De(t.validity, this.locale(), this.t)}
                  ${t.replacement === null ? l : n`<div>${this.t("lesson.replacedBy", { title: t.replacement })}</div>`}
                </div>
              </li>`
    )}
          </ul>
        </div>
      </details>
    </ll-card>`;
  }
  renderReader() {
    const e = this.section;
    return n`<div class="back">
        <ll-button variant="quiet" @click=${() => {
      this.close();
    }}
          >‹ ${this.t("lesson.contents")}</ll-button
        >
      </div>
      <ll-card>
        <locklearn-lesson-section
          .hass=${this.hass}
          .profileId=${this.profile?.profile_id ?? ""}
          .trackId=${this.trackId}
          .sectionId=${this.sectionId}
          .language=${this.locale()}
          @ll-lesson-loaded=${this.loaded}
        ></locklearn-lesson-section>
      </ll-card>
      ${e === void 0 ? l : n`${this.renderCards(e)}${this.renderTurn(e)}`}`;
  }
  renderCards(e) {
    const t = e.cards.length > 0, s = t ? e.cards : e.lesson_cards ?? [];
    if (s.length === 0) return l;
    const a = [...new Set(s.map((o) => o.title))], r = t ? xc(s) : void 0;
    return n`<ll-card>
      <div class="setup">
        <h2>${this.t(t ? "lesson.cards" : "lesson.lessonCards")}</h2>
        ${t ? n`<ul class="cards" lang=${e.language || l}>
              ${a.map((o) => n`<li>${o}</li>`)}
            </ul>` : n`<p>${this.t("lesson.lessonCardsBody", { n: a.length })}</p>`}
        ${xe(this.profile) ? n`<div class="actions">
                <ll-button @click=${() => {
      this.practise(s);
    }} ?disabled=${this.loading}
                  >${this.t("lesson.practise")}</ll-button
                >
                ${r === void 0 ? l : n`<ll-button
                      variant="quiet"
                      @click=${() => {
      this.study(r);
    }}
                      ?disabled=${this.loading}
                      >${this.t(
      r.mode === "learn" ? "lesson.studyCards" : "lesson.reviewCards"
    )}</ll-button
                    >`}
              </div>
              <p class="muted">
                ${this.t(r === void 0 ? "lesson.practiseHelp" : "lesson.practiseHelpBoth")}
              </p>` : l}
      </div>
    </ll-card>`;
  }
  renderTurn(e) {
    const { previous: t, next: s } = e;
    return n`<nav class="actions turn" aria-label=${this.t("lesson.turn")}>
      ${t === null ? n`<span></span>` : n`<ll-button variant="quiet" @click=${() => this.open(t.section_id)}
            >${this.t("lesson.previous")}</ll-button
          >`}
      <ll-button variant="primary" @click=${() => {
      this.goOn(s?.section_id);
    }}
        >${s === null ? this.t("lesson.finish") : this.t("lesson.next", { title: s.title })}</ll-button
      >
    </nav>`;
  }
};
_i.styles = [
  O,
  b`
      .contents,
      .results {
        display: grid;
        gap: var(--ll-space-1);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 2px var(--ll-space-3);
        width: 100%;
        min-height: 48px;
        padding: var(--ll-space-2) var(--ll-space-3);
        border: 1px solid transparent;
        border-radius: var(--ll-radius-control);
        color: var(--ll-text);
        background: transparent;
        font: inherit;
        text-align: start;
        overflow-wrap: anywhere;
        cursor: pointer;
      }

      .row:hover {
        background: var(--ll-raised);
      }

      .row.last {
        border-color: var(--ll-edge);
      }

      .row.deeper {
        padding-inline-start: var(--ll-space-6, 32px);
      }

      .row .read {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--ll-ok);
        font-size: var(--ll-text-small);
      }

      .row .read svg {
        width: 18px;
        height: 18px;
      }

      .row .muted {
        grid-column: 1 / -1;
      }

      .cards {
        margin: 0;
        padding-inline-start: 1.3em;
      }

      .plain {
        padding: 0;
        border: 0;
      }

      .back {
        display: flex;
      }

      .turn {
        justify-content: space-between;
      }
    `
];
let J = _i;
pe([
  p({ attribute: !1 })
], J.prototype, "hass");
pe([
  p({ attribute: !1 })
], J.prototype, "profile");
pe([
  p({ attribute: !1 })
], J.prototype, "dashboard");
pe([
  h()
], J.prototype, "trackId");
pe([
  h()
], J.prototype, "overview");
pe([
  h()
], J.prototype, "sectionId");
pe([
  h()
], J.prototype, "section");
pe([
  h()
], J.prototype, "query");
pe([
  h()
], J.prototype, "results");
pe([
  h()
], J.prototype, "loading");
pe([
  h()
], J.prototype, "errorMessage");
pe([
  Ne("locklearn-lesson-section")
], J.prototype, "reader");
globalThis.customElements !== void 0 && customElements.get("locklearn-lesson-view") === void 0 && customElements.define("locklearn-lesson-view", J);
function xs(i) {
  return i.current ?? i.questions[0]?.key ?? "";
}
function Jr(i, e) {
  return e[i.key] ?? i.draft;
}
function Zr(i, e) {
  return i.questions.filter(
    (t) => t.status === "open" && !Pr(Jr(t, e))
  ).length;
}
function za(i) {
  const e = i.questions.reduce((t, s) => t + (s.points ?? 0), 0);
  return Math.round(e * 100) / 100;
}
function ae(i, e) {
  return new Intl.NumberFormat(e, { maximumFractionDigits: 2 }).format(i);
}
var Xc = Object.defineProperty, me = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Xc(e, t, a), a;
};
const xi = class xi extends y {
  constructor() {
    super(...arguments), this.question = "", this.unread = {}, this.saving = "", this.busy = !1, this.mayAnswer = !1, this.exam = !1, this.language = "en", this.papers = !1, this.t = (e, t) => L(q(this.language, e), t);
  }
  locale() {
    return this.language;
  }
  go(e) {
    this.actions?.go(e);
  }
  /** Shows the question from its start: under the result, once there is one. */
  async reveal() {
    await this.updateComplete, this.case?.status === "open" ? ve(this) : this.renderRoot.querySelector(".question")?.scrollIntoView({ block: "start" });
  }
  exerciseDesk(e, t) {
    const { actions: s } = this;
    return {
      draft: Jr(t, this.drafts?.typed ?? {}),
      unread: this.unread[t.key] ?? [],
      counts: t.counts,
      check: e.correction === "each" && e.current === t.key,
      disabled: e.status !== "open" || !this.mayAnswer,
      busy: this.busy,
      changed: (a) => this.drafts?.type(t.key, a),
      submit: (a) => s?.answer?.(t.key, a),
      hint: () => s?.hint?.(t.key),
      reference: (a) => s === void 0 ? Promise.reject(new Error("closed")) : s.reference(a)
    };
  }
  render() {
    const e = this.case;
    if (e === void 0) return l;
    const t = e.questions.find((r) => r.key === this.question) ?? e.questions[0], s = e.questions.indexOf(t), a = s === 0 && e.current === t.key;
    return n`<div class="screen">
      <section class="stack">
        <div class="head">
          <slot name="head"></slot>
          <ll-button
            class="open-papers"
            aria-haspopup="dialog"
            @click=${() => this.papers = !0}
            >${this.t("case.openPapers")}</ll-button
          >
        </div>
        <slot name="total"></slot>
        <h2 lang=${e.language}>${e.title}</h2>
        ${this.renderSteps(e, t)}
        <div class="desk">
          <section class="papers ${a ? "first" : ""}" aria-label=${this.t("case.papers")}>
            ${this.renderPapers(e)}
          </section>
          <div class="stack question">${this.renderQuestion(e, t, s)}</div>
        </div>
      </section>
      <ll-sheet
        .heading=${this.t("case.papers")}
        .closeLabel=${this.t("common.close")}
        ?open=${this.papers}
        @ll-close=${() => this.papers = !1}
      >
        ${this.papers ? n`<div class="papers">${this.renderPapers(e)}</div>` : l}
      </ll-sheet>
    </div>`;
  }
  points(e, t) {
    return this.t("case.pointsOf", {
      n: ae(e ?? 0, this.locale()),
      max: ae(t, this.locale())
    });
  }
  renderSteps(e, t) {
    return n`<nav aria-label=${this.t("case.questions")}>
      <ol class="steps">
        ${e.questions.map((s, a) => {
      const r = s.points === null ? null : s.points / s.max_points;
      return n`<li>
            <button
              class="step"
              aria-current=${s === t ? "step" : l}
              aria-label=${this.t(
        s.points === null ? "case.step" : "case.stepDone",
        {
          n: a + 1,
          points: this.points(s.points, s.max_points)
        }
      )}
              @click=${() => this.go(s.key)}
            >
              ${a + 1}
              ${r === null ? l : n`<span class=${r === 1 ? "ok" : r === 0 ? "ko" : ""}
                    >${r === 1 ? R.check : r === 0 ? R.close : "~"}</span
                  >`}
            </button>
          </li>`;
    })}
      </ol>
    </nav>`;
  }
  renderPapers(e) {
    const t = { locale: this.locale() };
    return n`<ll-card>
        <div class="course" lang=${e.language}>${Ve(e.statement, t)}</div>
      </ll-card>
      ${e.documents.map(
      (s) => n`<ll-card>
          <details ?open=${!s.annex}>
            <summary>
              <span lang=${e.language}>${s.title}</span>
              ${s.annex ? n`<span class="muted">· ${this.t("case.annex")}</span>` : l}
            </summary>
            <div class="details-body course" lang=${e.language}>
              ${Ve(s.blocks, t)}
            </div>
          </details>
        </ll-card>`
    )}`;
  }
  renderQuestion(e, t, s) {
    const a = e.questions[s + 1], r = e.correction === "each" && t.status === "open", o = a === void 0;
    return n`<ll-card>
        <div class="setup">
          <div class="marks muted">
            <span
              >${this.t("case.position", { n: s + 1, total: e.questions.length })} ·
              ${t.points === null ? this.t("case.points", { n: ae(t.max_points, this.locale()) }) : this.points(t.points, t.max_points)}</span
            >
            ${e.status !== "open" || t.status !== "open" || this.saving === "" || !this.mayAnswer ? l : n`<span role="status">${this.t(`case.save.${this.saving}`)}</span>`}
          </div>
          <locklearn-exercise
            .hass=${this.hass}
            .exercise=${t.exercise}
            .desk=${this.exerciseDesk(e, t)}
            .language=${this.locale()}
          ></locklearn-exercise>
          ${t.sections.length === 0 || t.points === t.max_points ? l : n`<locklearn-lesson-links
                .hass=${this.hass}
                .profileId=${e.profile_id}
                .trackId=${e.track_id}
                .given=${t.sections}
                .language=${this.locale()}
              ></locklearn-lesson-links>`}
          ${r && !this.exam && e.status === "open" && e.current !== t.key ? n`<p class="notice">${this.t("case.inOrder")}</p>` : l}
        </div>
      </ll-card>
      <slot name="notice"></slot>
      <nav class="actions" aria-label=${this.t("case.turn")}>
        ${s === 0 ? l : n`<ll-button
              variant="quiet"
              @click=${() => this.go(e.questions[s - 1].key)}
              >${this.t("case.previous")}</ll-button
            >`}
        ${o ? l : n`<ll-button
              variant=${r ? "quiet" : "primary"}
              @click=${() => this.go(a.key)}
              >${this.t("case.next")}</ll-button
            >`}
        <slot name="end"></slot>
      </nav>
      ${e.status === "open" && e.correction === "each" && za(e) > 0 ? n`<p class="muted">
            ${this.t("case.soFar", { points: this.points(za(e), e.max_points) })}
          </p>` : l}`;
  }
};
xi.styles = [
  O,
  di,
  b`
      :host {
        max-width: none;
        margin-inline: 0;
      }

      .screen {
        container-type: inline-size;
      }

      .desk {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: var(--ll-space-5);
      }

      .papers {
        display: grid;
        gap: var(--ll-space-4);
      }

      .desk .papers:not(.first) {
        display: none;
      }

      .papers details {
        padding: 0;
        border: 0;
      }

      ll-sheet .papers {
        padding-block-start: var(--ll-space-4);
      }

      /* On a phone, the papers stay one touch away while typing. */
      .head {
        position: sticky;
        top: 56px;
        z-index: 2;
        padding-block: var(--ll-space-2);
        background: var(--ll-ground, var(--ll-surface));
      }

      @container (min-width: 860px) {
        .desk {
          grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
        }

        .desk .papers,
        .desk .papers:not(.first) {
          display: grid;
          position: sticky;
          top: 80px;
          max-height: calc(100vh - 110px);
          overflow: auto;
        }

        .open-papers {
          display: none;
        }

        .head {
          position: static;
        }
      }

      /* Clear of the bars that stay on top of the page. */
      .question {
        scroll-margin-top: 130px;
      }

      .steps {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ll-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .step {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-width: 44px;
        min-height: 44px;
        padding: 0 var(--ll-space-3);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-pill);
        color: var(--ll-text);
        background: transparent;
        font: inherit;
        cursor: pointer;
      }

      .step[aria-current] {
        border-color: var(--ll-lamp);
        background: var(--ll-raised);
        font-weight: 700;
      }

      .step svg {
        width: 16px;
        height: 16px;
      }

      .step .ok {
        color: var(--ll-ok);
      }

      .step .ko {
        color: var(--ll-ko);
      }

      .head,
      .marks {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--ll-space-2) var(--ll-space-4);
      }

    `
];
let Z = xi;
me([
  p({ attribute: !1 })
], Z.prototype, "hass");
me([
  p({ attribute: !1 })
], Z.prototype, "case");
me([
  p()
], Z.prototype, "question");
me([
  p({ attribute: !1 })
], Z.prototype, "drafts");
me([
  p({ attribute: !1 })
], Z.prototype, "actions");
me([
  p({ attribute: !1 })
], Z.prototype, "unread");
me([
  p()
], Z.prototype, "saving");
me([
  p({ type: Boolean })
], Z.prototype, "busy");
me([
  p({ type: Boolean })
], Z.prototype, "mayAnswer");
me([
  p({ type: Boolean })
], Z.prototype, "exam");
me([
  p()
], Z.prototype, "language");
me([
  h()
], Z.prototype, "papers");
globalThis.customElements !== void 0 && customElements.get("locklearn-case-desk") === void 0 && customElements.define("locklearn-case-desk", Z);
const ed = 800;
function mi(i) {
  return i?.code === "locklearn/stale_session";
}
class Xr {
  constructor(e, t, s) {
    this.write = e, this.changed = t, this.stale = s, this.typed = {}, this.status = "", this.waiting = /* @__PURE__ */ new Set(), this.saves = Promise.resolve();
  }
  type(e, t) {
    this.typed = { ...this.typed, [e]: t }, this.waiting.add(e), this.tell("saving"), globalThis.clearTimeout(this.timer), this.timer = globalThis.setTimeout(() => {
      this.flush();
    }, ed);
  }
  /** The question was corrected: its draft is of no use. */
  forget(e) {
    delete this.typed[e], this.waiting.delete(e);
  }
  /** Lets the drafts under way arrive, without sending the one that is being answered. */
  async before(e) {
    this.waiting.delete(e), await this.saves;
  }
  /** Sends what waits, one at a time: an older text never replaces a newer one. */
  async flush() {
    return globalThis.clearTimeout(this.timer), this.saves = this.saves.then(() => this.save()), await this.saves, this.waiting.size === 0;
  }
  async save() {
    const e = [...this.waiting];
    this.waiting.clear();
    for (const t of e) {
      const s = this.typed[t];
      if (s !== void 0)
        try {
          await this.write(t, s);
        } catch (a) {
          if (mi(a)) {
            this.stale();
            return;
          }
          this.waiting.add(t);
        }
    }
    e.length > 0 && this.tell(this.waiting.size === 0 ? "saved" : "failed");
  }
  tell(e) {
    this.status !== e && (this.status = e, this.changed());
  }
}
var td = Object.defineProperty, de = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && td(e, t, a), a;
};
const Si = class Si extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.mode = "each", this.shown = "", this.unread = {}, this.saving = "", this.confirming = "", this.loading = !1, this.errorMessage = "", this.asked = "", this.hidden_ = () => {
      document.visibilityState === "hidden" && this.drafts?.flush();
    }, this.t = (e, t) => L(q(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("visibilitychange", this.hidden_);
  }
  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this.hidden_), this.drafts?.flush(), super.disconnectedCallback();
  }
  locale() {
    return ze(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  tracks() {
    return (this.dashboard?.tracks ?? []).filter((e) => e.has_cases === !0);
  }
  willUpdate(e) {
    e.has("profile") && e.get("profile") !== void 0 && e.get("profile").profile_id !== this.profile?.profile_id && this.selectTrack("");
    const t = this.tracks();
    t.some((a) => a.track_id === this.trackId) || this.selectTrack(t[0]?.track_id ?? "");
    const s = `${this.profile?.profile_id ?? ""}|${this.trackId}`;
    this.trackId !== "" && this.hass !== void 0 && s !== this.asked && (this.asked = s, this.load()), this.toggleAttribute("working", this.case !== void 0);
  }
  selectTrack(e) {
    this.drafts?.flush(), this.leave(), this.trackId = e, this.asked = "", this.list = void 0;
  }
  leave() {
    this.case = void 0, this.drafts = void 0, this.unread = {}, this.saving = "", this.confirming = "";
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") return;
    const e = this.asked;
    this.errorMessage = "";
    try {
      const t = await jo(this.hass, this.profile.profile_id, this.trackId);
      e === this.asked && (this.list = t);
    } catch {
      e === this.asked && (this.errorMessage = this.t("case.unavailable"));
    }
  }
  // --- one case -------------------------------------------------------------
  async run(e) {
    if (!this.loading) {
      this.loading = !0, this.errorMessage = "";
      try {
        await e();
      } catch (t) {
        mi(t) ? await this.changedElsewhere() : this.errorMessage = this.t("case.failed");
      } finally {
        this.loading = !1;
      }
    }
  }
  start(e, t = !1) {
    return this.run(async () => {
      this.show(
        await Bo(this.hass, this.profile.profile_id, this.trackId, e, {
          correction: this.mode,
          restart: t
        })
      );
    });
  }
  read(e) {
    return this.run(async () => this.show(await la(this.hass, e)));
  }
  show(e) {
    this.leave(), this.case = e, this.drafts = this.keeper(e.attempt_id), this.shown = xs(e), ve(this);
  }
  /** Another device answered: take its answers, keep what is typed for the open questions. */
  async refresh() {
    if (!(this.hass === void 0 || this.case === void 0))
      try {
        const e = await la(this.hass, this.case.attempt_id);
        this.accept({ case: e, unrecognized: {} }), this.shown = xs(e);
      } catch {
      }
  }
  accept(e) {
    for (const t of e.case.questions)
      t.status !== "open" && this.drafts?.forget(t.key);
    this.case = e.case, this.unread = e.unrecognized;
  }
  async close() {
    await this.drafts?.flush(), this.leave(), this.errorMessage = "", ve(this), await this.load();
  }
  go(e) {
    this.drafts?.flush(), this.shown = e, this.confirming = "", this.errorMessage = "", this.updateComplete.then(
      () => this.renderRoot.querySelector("locklearn-case-desk")?.reveal()
    );
  }
  // --- answers --------------------------------------------------------------
  keeper(e) {
    const t = new Xr(
      (s, a) => Ho(this.hass, e, s, a),
      () => {
        t === this.drafts && (this.saving = t.status);
      },
      () => {
        t === this.drafts && this.changedElsewhere();
      }
    );
    return t;
  }
  async changedElsewhere() {
    await this.refresh(), this.errorMessage = this.t("case.changed");
  }
  actions(e) {
    const { hass: t } = this;
    return {
      go: (s) => this.go(s),
      answer: (s, a) => {
        this.run(async () => {
          await this.drafts?.before(s), this.accept(await Wo(t, e.attempt_id, s, a, this.locale()));
        });
      },
      hint: (s) => {
        this.run(async () => {
          await this.drafts?.flush(), this.accept({
            case: await Ko(t, e.attempt_id, s),
            unrecognized: this.unread
          });
        });
      },
      reference: (s) => Go(t, e.attempt_id, s)
    };
  }
  finish(e) {
    return this.run(async () => {
      if (await this.drafts?.flush() === !1) throw new Error("not saved");
      this.confirming = "";
      const t = await Vo(this.hass, e.attempt_id, this.locale());
      this.accept(t);
      const s = Object.keys(t.unrecognized)[0];
      this.shown = s ?? xs(t.case), ve(this);
    });
  }
  // --- screens --------------------------------------------------------------
  render() {
    return n`<section class="stack">
        ${this.case === void 0 ? n`<h1>${this.t("case.title")}</h1>` : l}
        ${this.errorMessage === "" ? l : n`<div class="error" role="alert"><div>${this.errorMessage}</div></div>`}
        ${this.case === void 0 ? this.renderList() : this.renderCase(this.case)}
    </section>`;
  }
  renderList() {
    const e = this.tracks();
    if (this.dashboard !== void 0 && e.length === 0)
      return n`<ll-card><p>${this.t("case.none")}</p></ll-card>`;
    const t = this.list, s = xe(this.profile);
    return n`${e.length < 2 ? l : n`<label class="field">
            <span>${this.t("lesson.track")}</span>
            <select
              @change=${(a) => this.selectTrack(a.currentTarget.value)}
            >
              ${e.map(
      (a) => n`<option
                  value=${a.track_id}
                  ?selected=${a.track_id === this.trackId}
                >
                  ${nt(a, this.locale())}
                </option>`
    )}
            </select>
          </label>`}
      ${t === void 0 ? this.errorMessage === "" ? n`<p class="muted">${this.t("case.loading")}</p>` : n`<div class="actions">
              <ll-button @click=${() => {
      this.load();
    }}>${this.t("state.retry")}</ll-button>
            </div>` : n`${s && t.cases.length > 0 ? n`<label class="field">
                  <span>${this.t("case.correction")}</span>
                  <select
                    @change=${(a) => {
      this.mode = a.currentTarget.value;
    }}
                  >
                    ${["each", "end"].map(
      (a) => n`<option value=${a} ?selected=${a === this.mode}>
                        ${this.t(`case.correction.${a}`)}
                      </option>`
    )}
                  </select>
                </label>` : l}
            ${t.cases.map((a) => this.renderSummary(t, a, s))}`}`;
  }
  points(e, t) {
    return this.t("case.pointsOf", {
      n: ae(e ?? 0, this.locale()),
      max: ae(t, this.locale())
    });
  }
  renderSummary(e, t, s) {
    const a = De(t.validity, this.locale(), this.t), { open: r, last: o } = t;
    return n`<ll-card>
      <div class="setup">
        <h2 lang=${e.language || l}>${t.title}</h2>
        <p class="muted">
          ${this.t("case.size", {
      n: t.question_count,
      points: ae(t.max_points, this.locale())
    })}
        </p>
        ${a === "" ? l : n`<p class="muted">${a}</p>`}
        ${r === null ? l : n`<p>${this.t("case.open", { n: r.written, total: t.question_count })}</p>`}
        ${o === null ? l : n`<p>${this.t("case.last", { points: this.points(o.points, o.max_points) })}</p>`}
        ${this.confirming === t.case_id ? n`<div class="notice" role="alert">
              <p>${this.t("case.restartBody")}</p>
              <div class="actions">
                <ll-button
                  variant="primary"
                  ?disabled=${this.loading}
                  @click=${() => {
      this.start(t.case_id, !0);
    }}
                  >${this.t("case.restart")}</ll-button
                >
                <ll-button @click=${() => this.confirming = ""}
                  >${this.t("case.cancel")}</ll-button
                >
              </div>
            </div>` : n`<div class="actions">
              ${s ? n`<ll-button
                    variant="primary"
                    ?disabled=${this.loading}
                    @click=${() => {
      this.start(t.case_id);
    }}
                    >${this.t(
      r !== null ? "case.resume" : o !== null ? "case.again" : "case.start"
    )}</ll-button
                  >` : l}
              ${s && r !== null ? n`<ll-button variant="quiet" @click=${() => this.confirming = t.case_id}
                    >${this.t("case.restart")}</ll-button
                  >` : l}
              ${o === null ? l : n`<ll-button
                    variant="quiet"
                    ?disabled=${this.loading}
                    @click=${() => {
      this.read(o.attempt_id);
    }}
                    >${this.t("case.readLast")}</ll-button
                  >`}
            </div>`}
      </div>
    </ll-card>`;
  }
  renderCase(e) {
    const t = e.questions.at(-1)?.key === this.shown;
    return n`<locklearn-case-desk
      .hass=${this.hass}
      .case=${e}
      .question=${this.shown}
      .drafts=${this.drafts}
      .actions=${this.actions(e)}
      .unread=${this.unread}
      .saving=${this.saving}
      .busy=${this.loading}
      .mayAnswer=${xe(this.profile)}
      .language=${this.locale()}
    >
      <ll-button slot="head" variant="quiet" @click=${() => {
      this.close();
    }}
        >‹ ${this.t("case.title")}</ll-button
      >
      ${e.status === "finished" ? this.renderTotal(e) : l}
      ${this.confirming === "finish" ? this.renderFinish(e) : l}
      ${e.status === "open" && e.correction === "end" && xe(this.profile) && this.confirming !== "finish" ? n`<ll-button
            slot="end"
            variant=${t ? "primary" : "quiet"}
            ?disabled=${this.loading}
            @click=${() => this.confirming = "finish"}
            >${this.t("case.finish")}</ll-button
          >` : l}
    </locklearn-case-desk>`;
  }
  renderTotal(e) {
    return n`<ll-card slot="total" lit>
      <div class="setup">
        <p class="total" role="status">${this.points(e.points, e.max_points)}</p>
        ${xe(this.profile) ? n`<div class="actions">
              <ll-button
                variant="primary"
                ?disabled=${this.loading}
                @click=${() => {
      this.start(e.case_id);
    }}
                >${this.t("case.again")}</ll-button
              >
            </div>` : l}
      </div>
    </ll-card>`;
  }
  renderFinish(e) {
    const t = Zr(e, this.drafts?.typed ?? {});
    return n`<div slot="notice" class="notice" role="alert">
      <p>
        ${t === 0 ? this.t("case.finishBody") : this.t(t === 1 ? "case.finishOneEmpty" : "case.finishEmpty", { n: t })}
      </p>
      <div class="actions">
        <ll-button
          variant="primary"
          ?disabled=${this.loading}
          @click=${() => {
      this.finish(e);
    }}
          >${this.t("case.finishNow")}</ll-button
        >
        <ll-button @click=${() => this.confirming = ""}>${this.t("case.cancel")}</ll-button>
      </div>
    </div>`;
  }
};
Si.styles = [
  O,
  b`
      :host([working]) {
        max-width: 1180px;
      }

      .total {
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }
    `
];
let K = Si;
de([
  p({ attribute: !1 })
], K.prototype, "hass");
de([
  p({ attribute: !1 })
], K.prototype, "profile");
de([
  p({ attribute: !1 })
], K.prototype, "dashboard");
de([
  h()
], K.prototype, "trackId");
de([
  h()
], K.prototype, "list");
de([
  h()
], K.prototype, "mode");
de([
  h()
], K.prototype, "case");
de([
  h()
], K.prototype, "shown");
de([
  h()
], K.prototype, "unread");
de([
  h()
], K.prototype, "saving");
de([
  h()
], K.prototype, "confirming");
de([
  h()
], K.prototype, "loading");
de([
  h()
], K.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-case-view") === void 0 && customElements.define("locklearn-case-view", K);
const sd = "_locklearn_orientation", id = /* @__PURE__ */ new Set([
  "scheduler.default_learning_count",
  "scheduler.default_quiz_count"
]);
function Yt(i, e) {
  return i.filter((t) => {
    if (t.only_if === null) return !0;
    const s = e[t.only_if.question];
    return s !== void 0 && t.only_if.answers.includes(s);
  });
}
function ad(i, e, t) {
  const s = Yt(i, e);
  return t === null ? s : s.filter(
    (a) => a.id === t || a.only_if?.question === t
  );
}
function rs(i, e) {
  const t = `${i}.child`;
  return e && t in ts.en ? t : i;
}
function Ss(i, e) {
  return i.filter(
    (t) => t.because === e && !id.has(t.key)
  );
}
function js(i, e) {
  const t = /* @__PURE__ */ new Date(`${i}T12:00:00Z`);
  return Number.isNaN(t.getTime()) ? i : new Intl.DateTimeFormat(e, { dateStyle: "long", timeZone: "UTC" }).format(t);
}
function Ra(i) {
  if (typeof i != "object" || i === null) return null;
  const { start: e, end: t } = i;
  return typeof e == "string" && typeof t == "string" ? { start: e, end: t } : null;
}
function rd(i, e, t, s) {
  const a = (o, c) => t(e === 1 ? o : c).replace("{n}", String(e)), r = (o, c) => c === null ? t("orientation.effect.none") : t(o).replace("{start}", c.start).replace("{end}", c.end);
  if (e == null)
    return t(
      i === "learning_preferences.exam_date" ? "orientation.effect.noExamDate" : "orientation.effect.none"
    );
  switch (i) {
    case "max_new_per_day_cards":
      return a("orientation.effect.newCard", "orientation.effect.newCards");
    case "session_length_cards":
      return a("orientation.effect.sessionCard", "orientation.effect.sessionCards");
    case "daily_push_budget":
      return e === 0 ? t("orientation.effect.noReminder") : a("orientation.effect.reminder", "orientation.effect.reminders");
    case "scheduler.active_windows":
      return r(
        "orientation.effect.window",
        Array.isArray(e) ? Ra(e[0]) : null
      );
    case "quiet_hours":
      return r("orientation.effect.quiet", Ra(e));
    case "learning_preferences.session_notice_minutes":
      return a("orientation.effect.notice", "orientation.effect.notice");
    case "learning_preferences.exam_date":
      return t("orientation.effect.examDate").replace(
        "{date}",
        js(String(e), s)
      );
    default: {
      const o = `orientation.effect.${i.split(".").at(-1)}.${String(e)}`;
      return o in ts.en ? t(o) : String(e);
    }
  }
}
function en(i) {
  const e = i?.settings?.learning_preferences, t = typeof e == "object" && e !== null ? e.quiz_format : void 0;
  return t === "mcq" || t === "free_text" ? t : "mixed";
}
function nd(i) {
  return i?.role === "owner" && i.settings !== void 0 && !(sd in i.settings);
}
function St(i) {
  return i != null && ["quiz", "calibration"].includes(i.session_type) && ["active", "paused"].includes(i.status) && // Prepared without any card: there is nothing to go back to.
  i.question_count > 0;
}
function ns(i) {
  return i !== void 0 && i.role !== "viewer";
}
function Ma(i) {
  return i.settings?.practice === !0;
}
function od(i) {
  const e = i.settings?.card_keys;
  return Array.isArray(e) ? e.map(String) : [];
}
function ld(i) {
  return i?.payload.quiz;
}
function Ts(i) {
  return i?.format === "mcq" || i?.format === "cloze_mcq";
}
function Pa(i) {
  return i?.format === "free_text" && i.result === "wrong" && i.reportable && typeof i.submitted_text == "string" && i.grading_policy_kind !== void 0 && i.grading_policy_version !== void 0 && i.normalization_version !== void 0;
}
function tn(i) {
  if (i.format === "cloze_mcq") return { key: "quiz.askCloze" };
  const e = i.answer_role === "reading";
  return i.format === "mcq" ? { key: e ? "quiz.askReading" : "quiz.askChoice" } : e && i.answer_script ? { key: "quiz.askTypeReading", script: i.answer_script } : i.answer_language ? { key: "quiz.askTypeIn", language: i.answer_language } : { key: "quiz.askType" };
}
function cd(i, e) {
  const t = e.selected_answer_id === i.answer_id;
  return t && e.result === "correct" || e.reveal_correct_answer && e.correct_answer === i.text ? "good" : t ? "bad" : "rest";
}
var dd = Object.defineProperty, U = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && dd(e, t, a), a;
};
function As() {
  return globalThis.performance?.now() ?? Date.now();
}
const Ti = class Ti extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.format = "mixed", this.focusChoice = "all", this.loading = !1, this.errorMessage = "", this.notice = "", this.streak = 0, this.freeText = "", this.hintUsed = !1, this.submissionSlow = !1, this.hasNotificationTarget = !1, this.reading = new pi(this, () => ({
      hass: this.hass,
      profileId: this.profile?.profile_id,
      trackId: this.session?.track_id ?? this.trackId,
      version: `${fs(this.profile?.settings)}|${this.session?.id ?? ""}`
    })), this.announced = !1, this.questionStartedAt = As(), this.questionId = null, this.formatSource = "", this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.t = (e, t) => L(q(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), globalThis.addEventListener("focus", this.refreshOnReturn), globalThis.addEventListener("online", this.refreshOnReturn), globalThis.addEventListener("pageshow", this.refreshOnReturn), document.addEventListener("visibilitychange", this.refreshOnReturn);
  }
  disconnectedCallback() {
    this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer), this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), globalThis.removeEventListener("focus", this.refreshOnReturn), globalThis.removeEventListener("online", this.refreshOnReturn), globalThis.removeEventListener("pageshow", this.refreshOnReturn), document.removeEventListener("visibilitychange", this.refreshOnReturn), super.disconnectedCallback();
  }
  willUpdate(e) {
    if (e.has("feedback") && this.countAnswer(), !e.has("profile")) return;
    const t = en(this.profile), s = `${this.profile?.profile_id ?? ""}:${t}`;
    s !== this.formatSource && (this.formatSource = s, this.format = t);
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
      t.some((s) => s.track_id === this.trackId) || (this.trackId = t[0]?.track_id ?? "", this.isRunning() || (this.session = void 0, this.resetQuestionUi())), e.has("profile") && (this.session = void 0, this.resetQuestionUi()), this.refreshAvailability();
    }
    e.has("externalSession") && this.externalSession !== void 0 && this.profile !== void 0 && this.externalSession.profile_id === this.profile.profile_id && ["quiz", "calibration"].includes(this.externalSession.type) && (this.trackId = this.externalSession.track_id ?? this.trackId, this.applySession(this.externalSession), this.externalSession.type === "calibration" && (this.notice = this.t("quiz.calibrationStarted")), this.dispatchEvent(new CustomEvent("locklearn-session-handoff-consumed", {
      bubbles: !0,
      composed: !0
    })));
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return ze(e);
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
    this.feedback = void 0, this.pendingAnswer = void 0, this.pendingSession = void 0, this.freeText = "", this.hintUsed = !1, this.notice = "", this.questionStartedAt = As(), this.questionId = this.session?.current_question?.question_id ?? null;
  }
  /** One answer counts once, even when it is checked again or confirmed later. */
  countAnswer() {
    const e = this.session?.current_question?.question_id;
    this.feedback === void 0 || e === void 0 || e === this.countedQuestion || this.feedback.result !== "unrecognized" && (this.countedQuestion = e, this.streak = this.feedback.result === "correct" ? this.streak + 1 : 0);
  }
  applySession(e) {
    e.id !== this.session?.id && (this.streak = 0);
    const s = (e.current_question?.question_id ?? null) !== this.questionId;
    this.session = e, s && this.resetQuestionUi();
  }
  async refreshAvailability() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") {
      this.availability = void 0;
      return;
    }
    try {
      this.availability = await Je(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.focusChoice !== "all" && (this.availability.focus_counts?.[this.focusChoice] ?? 0) === 0 && (this.focusChoice = "all"), this.readyAlternative = this.availability.available_now === 0 ? await Vr(this.hass, this.dashboard, this.trackId, "quiz") : void 0, this.reminder = await kr(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.hasNotificationTarget = (await si(this.hass, this.profile.profile_id)).some((t) => t.enabled), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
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
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await pt(
          this.hass,
          this.profile.profile_id,
          e.trackId,
          void 0,
          this.format
        )), await this.refreshAvailability();
        return;
      }
      const t = await Et(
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
    return zr(e, this.locale(), this.t("quiz.inAbout"), this.profile?.timezone);
  }
  elapsedMs() {
    return Math.max(0, Math.round(As() - this.questionStartedAt));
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
        const e = this.retryRequest?.session ?? this.session, t = await re(this.hass, e.id), s = t.version !== e.version || t.current_question?.question_id !== e.current_question?.question_id;
        this.applySession(t), s ? (this.loading = !1, this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("quiz.answerApplied")) : (this.loading = !1, this.submissionSlow = !0, this.notice = this.t("quiz.answerNotConfirmed"));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      }
  }
  async retrySubmission() {
    if (this.hass === void 0 || this.retryRequest === void 0) return;
    const e = this.retryRequest;
    this.loading = !0, this.errorMessage = "";
    try {
      const t = await re(this.hass, e.session.id);
      if (!(t.version === e.session.version && t.current_question?.question_id === e.questionId)) {
        this.applySession(t), this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("quiz.answerApplied");
        return;
      }
      const a = await jt(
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
        this.reminder = await _r(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderArmed");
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
        this.reminder = await xr(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderCancelled");
      } finally {
        this.loading = !1;
      }
    }
  }
  async start() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !ns(this.profile))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(
          await pt(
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
  /** The same cards once more, in another order and with other values. */
  async practiseAgain(e) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.loading)) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(
          await br(
            this.hass,
            this.profile.profile_id,
            e.track_id ?? this.trackId,
            od(e)
          )
        );
      } catch (t) {
        this.errorMessage = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async resume() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !St(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(await re(this.hass, e.session_id)), await this.refreshAvailability();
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
    if (!(this.hass === void 0 || !St(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        await ai(this.hass, e.session_id), this.endedSessionId = e.session_id, this.notice = this.t("session.stopped"), this.dispatchEvent(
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
        this.applySession(await re(this.hass, this.session.id)), this.notice = this.t("quiz.reloaded");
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
    const s = this.enrichAnswer(e);
    this.loading = !0, this.errorMessage = "";
    try {
      this.feedback = await Mo(
        this.hass,
        this.session.id,
        t.question_id,
        s
      ), this.pendingAnswer = s;
    } catch (a) {
      await this.recover(a);
    } finally {
      this.loading = !1;
    }
  }
  async submitDirect(e) {
    const t = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || t === null || t === void 0) return;
    const s = this.enrichAnswer(e), a = this.session;
    this.retryRequest = {
      session: a,
      questionId: t.question_id,
      answer: s
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const r = await jt(
        this.hass,
        a,
        t.question_id,
        s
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
    const t = this.session, s = this.pendingAnswer;
    this.retryRequest = {
      session: t,
      questionId: e.question_id,
      answer: s
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const a = await jt(
        this.hass,
        t,
        e.question_id,
        s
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
    this.hass !== void 0 && t.status === "active" && t.current_question === null && t.question_count > 0 && (t = await ii(this.hass, t)), this.applySession(t), await this.refreshAvailability();
  }
  async startLearningAfterCalibration() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.session?.track_id === null || this.session?.track_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await yr(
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
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || this.session.track_id === null || e === null || e === void 0 || this.feedback === void 0 || this.pendingAnswer === void 0 || !Pa(this.feedback))) {
      this.loading = !0, this.errorMessage = "";
      try {
        if ((await Po(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          e,
          this.feedback
        )).srs_penalized)
          throw new Error("unrecognized free-text report unexpectedly penalized SRS");
        const s = {
          ...this.pendingAnswer,
          should_be_accepted: !0
        }, a = await jt(
          this.hass,
          this.session,
          e.question_id,
          s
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
        await Sr(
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
        >` : n`<ll-button variant="quiet" @click=${() => ne("settings")}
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
    return this.profile === void 0 ? l : ns(this.profile) ? this.tracks().length === 0 ? n`<ll-card><p>${this.t("quiz.noTracks")}</p></ll-card>` : n`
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
    const e = this.availability, t = this.selectedTrack()?.last_session, s = this.session === void 0 && St(t) && t.session_id !== this.endedSessionId, a = s && t?.session_type === "calibration", r = e?.available_now ?? 0, o = !s && (e === void 0 || r > 0), c = e?.introduced_cards ?? 0, d = s ? this.t(a ? "quiz.resumeCalibrationTitle" : "quiz.resumeTitle") : r > 0 ? this.t(r === 1 ? "home.reviewOne" : "home.review", { n: r }) : e === void 0 ? this.t("quiz.title") : this.t("quiz.notReadyTitle");
    return n`
      <h1>${this.t("quiz.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.tracks().length < 2 ? l : n`<label class="field">
            <span>${this.t("quiz.track")}</span>
            <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
              ${this.tracks().map(
      (u) => n`
                  <option value=${u.track_id} ?selected=${u.track_id === this.trackId}>
                    ${nt(u, this.locale())}
                  </option>
                `
    )}
            </select>
          </label>`}
          <h2>${d}</h2>
          ${s || r > 0 || e === void 0 ? l : c === 0 ? n`<p>${this.t("quiz.learnFirst")}</p>` : e.next_available_at_utc === null ? l : n`<p class="muted">
                    ${G(this.t("quiz.nextCard"), this.locale())}
                    <strong>${this.dueLabel(e.next_available_at_utc)}</strong>
                  </p>`}
          ${o ? this.renderFocusChoice() : l}
          ${o ? mt({
      name: "quiz-format",
      legend: this.t("quiz.format"),
      choices: [
        { value: "mixed", label: this.t("quiz.formatMixed") },
        { value: "mcq", label: this.t("quiz.formatMcq") },
        { value: "free_text", label: this.t("quiz.formatFreeText") },
        { value: "cloze_mcq", label: this.t("quiz.formatCloze") }
      ],
      value: this.format,
      onChange: (u) => this.format = u,
      disabled: this.loading
    }) : l}
          ${o && this.format === "free_text" ? n`<p class="muted">${this.t("quiz.formatFreeTextHelp")}</p>` : l}
          <div class="actions">
            ${s ? n`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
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
            ${s || this.readyAlternative === void 0 ? l : n`<ll-button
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
            ${s ? l : this.renderReminderButton()}
          </div>
          ${s ? n`<p class="muted">${this.t("session.stopHelp")}</p>` : l}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">
                ${this.t(
      s ? a ? "quiz.resumeCalibrationHelp" : "quiz.resumeHelp" : "quiz.startHelp"
    )}
              </p>
              ${e === void 0 ? l : n`<dl>
                      <dt>${this.t("quiz.startedCards")}</dt>
                      <dd>${c}</dd>
                      <dt>${this.t("quiz.readyCards")}</dt>
                      <dd>${r}</dd>
                    </dl>
                    ${r === 0 && c > 0 && e.next_available_at_utc === null ? n`<p class="muted">${this.t("quiz.noExactTime")}</p>` : l}
                    ${Rr({
      t: this.t,
      blockers: e.blockers,
      due: (u) => this.dueLabel(u),
      onView: (u) => this.openConcerned(u),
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
    return e === void 0 || (this.availability?.available_now ?? 0) === 0 ? l : mt({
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
    const e = this.session.current_question, t = ld(e);
    return n`
      ${hs({
      // An answered question counts at once, before "Continue".
      progress: oi(this.pendingSession ?? this.session),
      progressLabel: this.t("quiz.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${Ma(this.session) ? n`<p class="muted">${this.t("quiz.practiceNote")}</p>` : l}
      ${Mr(e) !== void 0 ? F(e.question_id, this.renderExercise(e)) : t === void 0 ? n`<ll-card><p>${this.t("quiz.invalidQuestion")}</p></ll-card>` : F(e.question_id, this.renderQuestion(t))}
    `;
  }
  renderCompleted(e) {
    const t = e.type === "calibration", s = Ma(e), a = e.calibration_summary, r = !t && e.question_count >= 3 && this.streak >= e.question_count;
    return n`
      ${r ? li() : l}
      <ll-card class="enter">
        <section class="setup">
          ${Ot()}
          <h2>${this.t(
      t ? "quiz.calibrationCompleted" : r ? "quiz.perfect" : "quiz.completed"
    )}</h2>
          <p>${this.t(
      t ? "quiz.calibrationCompletedBody" : s ? "quiz.practiceCompletedBody" : "quiz.completedBody"
    )}</p>
          ${t && a !== void 0 ? n`<dl>
                <dt>${this.t("quiz.calibrationKnown")}</dt>
                <dd>${a.known}</dd>
                <dt>${this.t("quiz.calibrationNeedsLearning")}</dt>
                <dd>${a.needs_learning}</dd>
              </dl>` : l}
          <div class="actions">
            ${t && (a?.needs_learning ?? 0) > 0 ? n`<ll-button
                  variant="primary"
                  @click=${() => {
      this.startLearningAfterCalibration();
    }}
                  ?disabled=${this.loading}
                  >${this.t("quiz.learnRemaining")}</ll-button
                >` : l}
            ${s ? n`<ll-button
                    variant="primary"
                    @click=${() => {
      this.practiseAgain(e);
    }}
                    ?disabled=${this.loading}
                    >${this.t("quiz.practiseAgain")}</ll-button
                  >
                  ${this.selectedTrack()?.has_lessons === !0 ? n`<ll-button @click=${() => ne("lessons")}
                        >${this.t("quiz.backToLessons")}</ll-button
                      >` : l}` : t ? (this.availability?.available_now ?? 0) > 0 ? n`<ll-button @click=${() => {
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
                  >` : n`<ll-button variant="primary" @click=${() => ne("home")}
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
      const s = t.detail.correction.grading.result === "correct";
      this.streak = s ? this.streak + 1 : 0, this.pendingSession = t.detail.session;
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
    const t = this.feedback, { key: s, script: a, language: r } = tn(e), o = this.locale(), c = hi(this.session?.current_question?.payload.validity), d = De(c, o, this.t);
    return n`
      <ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">
            ${this.t(s, {
      script: Ds("script", a, o),
      language: Ds("language", r, o)
    })}
          </h2>
          ${e.context_hint ? n`<p class="muted">
                ${G(this.t("quiz.context"), this.locale())}
                ${se(e.context_hint, e.context_language)}
              </p>` : l}
          ${d === "" ? l : n`<p class="muted">${d}</p>`}
          <div class="prompt">${this.reading.text(e.prompt_text, e.prompt_language, e.answer_language)}</div>
          ${this.hintUsed ? n`<div class="notice" role="status">
                ${e.hint_blocks.map((u) => Me(u))}
                <p class="muted">${this.t("quiz.hintUsed")}</p>
              </div>` : l}
          ${Ts(e) ? t === void 0 ? this.renderAnswerChoices(e) : this.renderAnsweredOptions(e, t) : t === void 0 ? this.renderTextInput(e) : l}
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
      (t, s) => n`
            <button
              class="option"
              @click=${() => {
        this.submitDirect({ selected_answer_id: t.answer_id });
      }}
              ?disabled=${this.loading}
            >
              <span>${s + 1}. ${this.reading.text(t.text, t.language, e.prompt_language)}</span>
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
      ${e.options.map((s) => {
      const a = cd(s, t);
      return n`<li class="option ${a}">
          ${a === "good" ? R.check : a === "bad" ? R.close : l}
          <span>${this.reading.text(s.text, s.language, e.prompt_language)}</span>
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
      const s = t.currentTarget;
      s instanceof HTMLInputElement && (this.freeText = s.value);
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
    const s = Ts(e) ? void 0 : t.selected_answer ?? t.submitted_text, a = t.result === "correct" ? "ok" : t.result === "wrong" ? "ko" : "";
    return n`
      <div class="verdict" role="status" aria-live="polite">
        <h3 class=${a}>
          ${t.result === "correct" ? n`<span class="success" aria-hidden="true">${R.check}${us()}</span>` : l}
          ${this.feedbackLabel(t.result)}
          ${this.streak >= 3 ? n`<span class="streak">${this.t("play.streak", { n: this.streak })}</span>` : l}
        </h3>
        ${Ut(
      Lt(
        { text: e.prompt_text, language: e.prompt_language },
        { text: t.correct_answer, language: e.answer_language },
        {
          text: t.result === "correct" ? t.selected_answer : null,
          language: e.answer_language
        }
      )
    )}
        ${s ? n`<p>
              ${G(this.t("quiz.yourAnswer"), this.locale())} ${this.reading.text(s, e.answer_language, e.prompt_language)}
            </p>` : l}
        ${!Ts(e) && t.reveal_correct_answer && t.correct_answer ? n`<p>
              ${G(this.t("quiz.correctAnswer"), this.locale())}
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
          ${Pa(t) ? n`<ll-button
                @click=${() => {
      this.acceptReportedFreeText();
    }}
                ?disabled=${this.loading}
                >${this.t("quiz.shouldAccept")}</ll-button
              >` : l}
        </div>
        ${this.pendingSession === void 0 || t.result === "correct" ? l : n`<locklearn-lesson-links
                  .hass=${this.hass}
                  .profileId=${this.profile?.profile_id ?? ""}
                  .trackId=${this.session?.track_id ?? ""}
                  .itemId=${this.session?.current_question?.learning_item_id ?? ""}
                  .language=${this.locale()}
                ></locklearn-lesson-links>`}
      </div>
    `;
  }
  feedbackLabel(e) {
    return e === "correct" ? this.t("quiz.correct") : e === "wrong" ? this.t("quiz.wrong") : e === "idk" ? this.t("quiz.idkFeedback") : this.t("quiz.unrecognized");
  }
};
Ti.styles = [
  O,
  b`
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
let T = Ti;
U([
  p({ attribute: !1 })
], T.prototype, "hass");
U([
  p({ attribute: !1 })
], T.prototype, "profile");
U([
  p({ attribute: !1 })
], T.prototype, "dashboard");
U([
  p({ attribute: !1 })
], T.prototype, "externalSession");
U([
  h()
], T.prototype, "trackId");
U([
  h()
], T.prototype, "format");
U([
  h()
], T.prototype, "focusChoice");
U([
  h()
], T.prototype, "session");
U([
  h()
], T.prototype, "loading");
U([
  h()
], T.prototype, "errorMessage");
U([
  h()
], T.prototype, "notice");
U([
  h()
], T.prototype, "feedback");
U([
  h()
], T.prototype, "pendingAnswer");
U([
  h()
], T.prototype, "pendingSession");
U([
  h()
], T.prototype, "freeText");
U([
  h()
], T.prototype, "hintUsed");
U([
  h()
], T.prototype, "availability");
U([
  h()
], T.prototype, "reminder");
U([
  h()
], T.prototype, "submissionSlow");
U([
  h()
], T.prototype, "retryRequest");
U([
  h()
], T.prototype, "concernedFilter");
U([
  h()
], T.prototype, "readyAlternative");
U([
  h()
], T.prototype, "hasNotificationTarget");
globalThis.customElements !== void 0 && customElements.get("locklearn-quiz-view") === void 0 && customElements.define("locklearn-quiz-view", T);
var hd = Object.defineProperty, Ae = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && hd(e, t, a), a;
};
const Ai = class Ai extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.mode = "guided", this.run = [], this.position = 0, this.grades = /* @__PURE__ */ new Map(), this.errorMessage = "", this.generation = 0, this.announced = !1, this.t = (e, t) => L(q(this.locale(), e), t);
  }
  willUpdate(e) {
    const t = e.get("profile"), s = e.has("profile") && t?.profile_id !== this.profile?.profile_id, a = this.tracks();
    if (s || !a.some((r) => r.track_id === this.trackId)) {
      const r = a[0]?.track_id ?? "";
      (s || r !== this.trackId) && this.selectTrack(r);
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
  tracks() {
    return (this.dashboard?.tracks ?? []).filter((e) => e.has_drawing !== !1);
  }
  selectTrack(e) {
    this.trackId = e, this.characters = void 0, this.run = [], this.errorMessage = "", this.load();
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") return;
    const e = ++this.generation;
    try {
      const t = await yo(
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
    return ke(this.hass);
  }
  render() {
    return this.position < this.run.length ? this.renderDrawing(this.run[this.position]) : this.run.length > 0 ? this.renderEnd() : this.renderSetup();
  }
  renderSetup() {
    const e = this.tracks(), t = this.characters ?? [], s = t.filter((r) => r.seen), a = t.filter((r) => !r.seen);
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
                      ${nt(r, this.locale())}
                    </option>`
    )}
                </select>
              </label>`}
          <h2 role="status">
            ${this.trackId === "" ? this.t("dashboard.noTracks") : this.characters === void 0 ? this.t("common.loading") : t.length === 0 ? this.t("draw.nothing") : this.t("draw.ready")}
          </h2>
          ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
          ${t.length === 0 ? l : n`${mt({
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
                    @click=${() => this.start(Ec(t))}
                    >${this.t("draw.start")}</ll-button
                  >
                </div>
                <p class="muted">${this.t("draw.neverCounts")}</p>`}
        </div>
      </ll-card>
      ${this.renderGlyphs(this.t("draw.seen"), s)}
      ${this.renderGlyphs(this.t("draw.toDiscover"), a)}
    </section>`;
  }
  renderGlyphs(e, t) {
    return t.length === 0 ? l : n`<section class="setup">
      <h2>${e}</h2>
      <ul class="glyphs">
        ${t.map(
      (s) => n`<li>
            <button
              class="glyph"
              aria-label=${this.t("draw.one", { character: s.character })}
              @click=${() => this.start([s])}
            >
              ${se(s.character, s.language)}
            </button>
          </li>`
    )}
      </ul>
    </section>`;
  }
  renderDrawing(e) {
    const t = this.grades.has(e.character), s = this.position + 1 === this.run.length;
    return n`<section class="stack">
      ${hs({
      progress: {
        done: this.position + (t ? 1 : 0),
        started: 0,
        total: this.run.length
      },
      progressLabel: this.t("draw.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.run = []
    })}
      ${F(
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
                >${this.t(t ? s ? "draw.finish" : "draw.next" : "draw.skip")}</ll-button
              >
            </locklearn-draw-practice>
          </div>
        </ll-card>`
    )}
    </section>`;
  }
  /** From memory the sign stays hidden until it is drawn: only its clue shows. */
  renderQuestion(e, t) {
    const s = e.words[0], a = it(e.character), r = this.mode === "memory" && !t, o = s === void 0 ? e.character : r ? zc(s.text, e.character) : s.text;
    return n`
      <h2 class="ask">
        ${this.t(this.mode === "memory" ? "draw.askMemory" : "draw.askGuided")}
        ${a === null ? l : n`<ll-chip>${this.t(`draw.script.${a}`)}</ll-chip>`}
      </h2>
      ${Ut(
      // The picture says the word on screen, not another word with this character.
      Lt({ text: s?.text ?? e.character, language: e.language })
    )}
      <p class="clue">
        ${o === null ? l : n`<strong>${se(o, e.language)}</strong>`}
        ${s === void 0 ? l : se(s.clue.text, s.clue.language)}
      </p>
    `;
  }
  renderEnd() {
    const e = this.run.filter((a) => this.grades.has(a.character)), t = this.run.filter(
      (a) => ["C", "D"].includes(this.grades.get(a.character) ?? "D")
    ), s = e.length > 1 && e.every((a) => this.grades.get(a.character) === "A");
    return n`<section class="stack">
      ${s ? li() : l}
      <ll-card class="enter">
        <div class="setup">
          ${e.length === 0 ? l : Ot()}
          <h2>${this.t(e.length === 0 ? "draw.endNothing" : "draw.end")}</h2>
          <ul class="options">
            ${e.map(
      (a) => n`<li class="option">
                <span>${se(a.character, a.language)}</span>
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
Ai.styles = [
  O,
  b`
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
let le = Ai;
Ae([
  p({ attribute: !1 })
], le.prototype, "hass");
Ae([
  p({ attribute: !1 })
], le.prototype, "profile");
Ae([
  p({ attribute: !1 })
], le.prototype, "dashboard");
Ae([
  h()
], le.prototype, "trackId");
Ae([
  h()
], le.prototype, "characters");
Ae([
  h()
], le.prototype, "mode");
Ae([
  h()
], le.prototype, "run");
Ae([
  h()
], le.prototype, "position");
Ae([
  h()
], le.prototype, "grades");
Ae([
  h()
], le.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-draw-view") === void 0 && customElements.define("locklearn-draw-view", le);
var ud = Object.defineProperty, H = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && ud(e, t, a), a;
};
const pd = ["vocabulary", "kanji", "grammar", "expression", "sentence"];
function Be(i) {
  return i.currentTarget.value;
}
const qi = class qi extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.count = 20, this.contentTypes = [], this.direction = "any", this.packId = "", this.level = "", this.tags = "", this.shuffle = !0, this.optionCount = 4, this.history = [], this.busy = !1, this.error = "", this.announced = !1, this.t = (e, t) => L(q(this.locale(), e), t);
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
    if (this.announce(), e.has("profile") && (this.session = void 0, this.result = void 0, this.trackId = this.dashboard?.tracks[0]?.track_id ?? "", this.history = [], this.hass && this.profile && this.loadHistory(this.profile.profile_id)), e.has("dashboard")) {
      const t = this.dashboard?.tracks ?? [];
      t.some((s) => s.track_id === this.trackId) || (this.trackId = t[0]?.track_id ?? "");
    }
  }
  async loadHistory(e) {
    try {
      const t = await dl(this.hass, e);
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
      !this.hass || !this.profile || !this.trackId || (this.session = await ol(this.hass, this.profile.profile_id, this.trackId, {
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
      !this.hass || !this.session || this.session.status !== "active" || (this.session = await hl(this.hass, this.session, !0));
    });
  }
  resume() {
    this.perform(async () => {
      const e = this.dashboard?.tracks.find((t) => t.track_id === this.trackId)?.last_session;
      !this.hass || e?.session_type !== "exam" || (this.session = await re(this.hass, e.session_id), this.session.status === "completed" && (this.result = await da(this.hass, this.session.id)));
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
      const t = await re(this.hass, e.attempt_id);
      this.session = t, this.result = e.status === "completed" ? await da(this.hass, e.attempt_id) : void 0, t.track_id && (this.trackId = t.track_id);
    });
  }
  answer(e) {
    this.perform(async () => {
      !this.hass || !this.session?.current_question || (this.session = await ll(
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
      const e = await cl(this.hass, this.session);
      this.session = e.session, this.result = e.result, await this.loadHistory(this.profile?.profile_id ?? "");
    });
  }
  locale() {
    return ke(this.hass);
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
    const e = this.dashboard?.tracks ?? [], t = e.find((r) => r.track_id === this.trackId)?.last_session, s = t?.session_type === "exam" && ["active", "paused", "completed"].includes(t.status), a = s && t.status !== "completed";
    return n`
      <h1>${this.t("exam.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <h2>${this.t("exam.setupTitle")}</h2>
          <p>${this.t("exam.rules")}</p>
          ${e.length < 2 ? l : n`<label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              .value=${this.trackId}
              @change=${(r) => this.trackId = Be(r)}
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
          </label>`}
          <label class="field">
            <span>${this.t("exam.count")}</span>
            <select
              .value=${String(this.count)}
              @change=${(r) => this.count = Number(Be(r))}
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
            ${s ? n`<ll-button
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
          ${pd.map(
      (t) => n`<label class="choice">
              <input
                type="checkbox"
                .checked=${this.contentTypes.includes(t)}
                @change=${(s) => {
        const a = s.currentTarget.checked;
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
          @change=${(t) => this.direction = Be(t)}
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
          @change=${(t) => this.optionCount = Number(Be(t))}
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
          @input=${(t) => this.packId = Be(t)}
        />
      </label>
      <label class="field">
        <span>${this.t("exam.level")}</span>
        <input .value=${this.level} @input=${(t) => this.level = Be(t)} />
      </label>
      <label class="field">
        <span>${this.t("exam.tags")}</span>
        <input .value=${this.tags} @input=${(t) => this.tags = Be(t)} />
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
    const t = e.current_question, s = t?.payload.quiz;
    if (!t || !s)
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
      ${hs({
      progress: oi(e),
      progressLabel: this.t("exam.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.back(),
      disabled: this.busy
    })}
      ${F(
      t.question_id,
      n`<ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">${this.t(tn(s).key)}</h2>
          ${s.context_hint ? n`<p class="muted">
                ${G(this.t("quiz.context"), this.locale())} ${se(s.context_hint, s.context_language)}
              </p>` : l}
          <div class="prompt">${se(s.prompt_text, s.prompt_language)}</div>
          <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
            ${s.options.map(
        (r) => n`<button
                class="option"
                ?disabled=${a}
                @click=${() => this.answer(r.answer_id)}
              >
                <span>${se(r.text, r.language)}</span>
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
    const t = e.questions.filter((s) => s.result !== "correct");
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
      (s) => n`<ll-card class="mistake">
                <div class="setup">
                  <h3>${se(s.prompt, s.prompt_language)}</h3>
                  ${s.context ? n`<p class="muted">
                        ${se(s.context, s.context_language)}
                      </p>` : l}
                  <p>
                    ${G(this.t("quiz.yourAnswer"), this.locale())}
                    ${s.given === null ? this.t("quiz.idk") : se(s.given, s.given_language)}
                  </p>
                  <p>
                    ${G(this.t("quiz.correctAnswer"), this.locale())}
                    <strong>${se(s.correct, s.correct_language)}</strong>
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
qi.styles = [
  O,
  b`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .mistake {
        border-inline-start: 3px solid var(--ll-lamp-text);
      }
    `
];
let P = qi;
H([
  p({ attribute: !1 })
], P.prototype, "hass");
H([
  p({ attribute: !1 })
], P.prototype, "profile");
H([
  p({ attribute: !1 })
], P.prototype, "dashboard");
H([
  h()
], P.prototype, "trackId");
H([
  h()
], P.prototype, "count");
H([
  h()
], P.prototype, "contentTypes");
H([
  h()
], P.prototype, "direction");
H([
  h()
], P.prototype, "packId");
H([
  h()
], P.prototype, "level");
H([
  h()
], P.prototype, "tags");
H([
  h()
], P.prototype, "shuffle");
H([
  h()
], P.prototype, "optionCount");
H([
  h()
], P.prototype, "session");
H([
  h()
], P.prototype, "result");
H([
  h()
], P.prototype, "history");
H([
  h()
], P.prototype, "busy");
H([
  h()
], P.prototype, "error");
customElements.define("locklearn-exam-view", P);
function md(i) {
  return i.parts.flatMap(
    (e, t) => e.questions.flatMap(
      (s, a) => s.points !== null && s.points < s.max_points ? [{ part: t, position: a + 1, question: s }] : []
    )
  );
}
function Ia(i) {
  const e = Math.max(0, Math.ceil(i)), t = (r) => String(r).padStart(2, "0"), s = Math.floor(e / 3600), a = Math.floor(e % 3600 / 60);
  return s > 0 ? `${s}:${t(a)}:${t(e % 60)}` : `${a}:${t(e % 60)}`;
}
function gd(i) {
  return i <= 0 ? null : i <= 60 ? 1 : i <= 300 ? 5 : null;
}
var fd = Object.defineProperty, W = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && fd(e, t, a), a;
};
const vd = 500, bd = 2e3, Ci = class Ci extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.labels = !0, this.current = 0, this.question = "", this.saving = "", this.unread = [], this.left = 0, this.confirming = "", this.wanted = "", this.otherRunning = !1, this.loading = !1, this.errorMessage = "", this.asked = "", this.keepers = [], this.endsAt = 0, this.closing = !1, this.askedAt = 0, this.seen = () => {
      document.visibilityState === "hidden" ? this.flush() : this.exam?.status === "open" && this.refresh();
    }, this.t = (e, t) => L(q(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("visibilitychange", this.seen);
  }
  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this.seen), globalThis.clearTimeout(this.timer), this.flush(), super.disconnectedCallback();
  }
  locale() {
    return ze(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  tracks() {
    return (this.dashboard?.tracks ?? []).filter((e) => e.has_exam_papers === !0);
  }
  willUpdate(e) {
    e.has("profile") && e.get("profile") !== void 0 && e.get("profile").profile_id !== this.profile?.profile_id && this.selectTrack("");
    const t = this.tracks();
    t.some((a) => a.track_id === this.trackId) || this.selectTrack(t[0]?.track_id ?? "");
    const s = `${this.profile?.profile_id ?? ""}|${this.trackId}`;
    this.trackId !== "" && this.hass !== void 0 && s !== this.asked && (this.asked = s, this.load()), this.toggleAttribute("working", this.exam !== void 0);
  }
  updated(e) {
    if (!e.has("exam")) return;
    const t = e.get("exam"), s = this.exam?.status === "open";
    t?.status === "open" !== s && this.dispatchEvent(
      new CustomEvent("locklearn-session-active", {
        detail: { active: s },
        bubbles: !0,
        composed: !0
      })
    );
  }
  selectTrack(e) {
    this.flush(), this.leave(), this.trackId = e, this.asked = "", this.list = void 0;
  }
  leave() {
    globalThis.clearTimeout(this.timer), this.exam = void 0, this.keepers = [], this.unread = [], this.confirming = "", this.saving = "", this.closing = !1;
  }
  async load() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") return;
    const e = this.asked;
    this.errorMessage = "";
    try {
      const t = await Qo(this.hass, this.profile.profile_id, this.trackId);
      e === this.asked && (this.list = t);
    } catch {
      e === this.asked && (this.errorMessage = this.t("paper.unavailable"));
    }
  }
  // --- one exam -------------------------------------------------------------
  async run(e) {
    if (!this.loading) {
      this.loading = !0, this.errorMessage = "";
      try {
        await e();
      } catch (t) {
        mi(t) ? await this.refresh() : this.errorMessage = this.t("case.failed");
      } finally {
        this.loading = !1;
      }
    }
  }
  start(e) {
    return this.run(async () => {
      this.show(
        await Yo(this.hass, this.profile.profile_id, this.trackId, e.exam_paper_id, {
          labels: this.labels,
          language: this.locale()
        })
      );
    });
  }
  read(e) {
    return this.run(async () => this.show(await ca(this.hass, e)));
  }
  show(e) {
    this.leave(), this.keepers = e.parts.map((t, s) => this.keeper(e.attempt_id, s)), this.accept(e), this.place(0), ve(this);
  }
  accept(e) {
    const t = this.exam?.status === "open";
    if (this.exam = e, globalThis.clearTimeout(this.timer), e.status === "open") {
      this.endsAt = performance.now() + e.remaining_seconds * 1e3, this.left = e.remaining_seconds, this.wait();
      return;
    }
    this.closing = !1, this.confirming = "", this.keepers = e.parts.map((s, a) => this.keeper(e.attempt_id, a)), this.unread = [], t && (this.place(0), ve(this));
  }
  keeper(e, t) {
    const s = new Xr(
      (a, r) => Jo(this.hass, e, t, a, r),
      () => {
        s === this.keepers[this.current] && (this.saving = s.status);
      },
      () => {
        this.exam?.attempt_id === e && this.refresh();
      }
    );
    return s;
  }
  async flush() {
    return (await Promise.all(this.keepers.map((t) => t.flush()))).every(Boolean);
  }
  async refresh() {
    const e = this.exam?.attempt_id;
    if (!(this.hass === void 0 || e === void 0)) {
      this.askedAt = performance.now();
      try {
        const t = await ca(this.hass, e);
        this.exam?.attempt_id === e && this.accept(t);
      } catch {
      }
    }
  }
  /** One beat of the clock on screen: the next one only while this exam is open. */
  wait() {
    globalThis.clearTimeout(this.timer), this.timer = globalThis.setTimeout(() => {
      !this.isConnected || this.exam?.status !== "open" || (this.wait(), this.tick());
    }, vd);
  }
  tick() {
    if (this.left = Math.max(0, (this.endsAt - performance.now()) / 1e3), !(this.left > 0)) {
      if (!this.closing) {
        this.closing = !0, this.askedAt = performance.now(), this.flush();
        return;
      }
      performance.now() - this.askedAt > bd && this.refresh();
    }
  }
  go(e, t) {
    this.place(e, t), this.updateComplete.then(
      () => this.renderRoot.querySelector("locklearn-case-desk")?.reveal()
    );
  }
  place(e, t) {
    this.keepers[this.current]?.flush(), this.current = e, this.question = t ?? this.exam?.parts[e]?.questions[0]?.key ?? "", this.saving = this.keepers[e]?.status ?? "", this.confirming = "";
  }
  async close() {
    await this.flush(), this.leave(), this.errorMessage = "", ve(this), await this.load();
  }
  finish(e) {
    return this.run(async () => {
      const { exam: t } = this;
      if (t === void 0) return;
      if (!await this.flush()) throw new Error("not saved");
      const s = await Zo(this.hass, t.attempt_id, e), [a] = s.unrecognized;
      if (a === void 0) {
        this.accept(s.exam);
        return;
      }
      this.unread = t.parts.map(
        (r, o) => Object.fromEntries(
          s.unrecognized.filter((c) => c.part === o).map((c) => [c.question_key, c.fields])
        )
      ), this.go(a.part, a.question_key), this.confirming = "unread";
    });
  }
  // --- screens --------------------------------------------------------------
  render() {
    const { exam: e } = this;
    return n`<section class="stack">
      ${this.errorMessage === "" ? l : n`<div class="error" role="alert"><div>${this.errorMessage}</div></div>`}
      ${e !== void 0 ? this.renderExam(e) : this.tracks().length === 0 || this.otherRunning ? l : this.renderList()}
      <div
        ?hidden=${e !== void 0}
        @locklearn-session-active=${(t) => {
      this.otherRunning = t.detail.active;
    }}
      >
        <slot></slot>
      </div>
    </section>`;
  }
  renderList() {
    const e = this.tracks(), { list: t } = this;
    return n`<h1>${this.t("paper.title")}</h1>
      ${e.length < 2 ? l : n`<label class="field">
            <span>${this.t("lesson.track")}</span>
            <select
              @change=${(s) => this.selectTrack(s.currentTarget.value)}
            >
              ${e.map(
      (s) => n`<option
                  value=${s.track_id}
                  ?selected=${s.track_id === this.trackId}
                >
                  ${nt(s, this.locale())}
                </option>`
    )}
            </select>
          </label>`}
      ${t === void 0 ? this.errorMessage === "" ? n`<p class="muted">${this.t("paper.loading")}</p>` : n`<div class="actions">
              <ll-button @click=${() => {
      this.load();
    }}>${this.t("state.retry")}</ll-button>
            </div>` : t.papers.map((s) => this.renderSummary(t, s))}`;
  }
  /** "15 of 20" out of the scale of the paper, or its points. */
  mark(e) {
    const [t, s] = e.mark !== null && e.scale !== null ? [e.mark, e.scale] : [e.points ?? 0, e.max_points];
    return this.t("paper.markOf", {
      n: ae(t, this.locale()),
      max: ae(s, this.locale())
    });
  }
  date(e) {
    return new Intl.DateTimeFormat(this.locale(), {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: this.profile?.timezone
    }).format(new Date(e));
  }
  renderSummary(e, t) {
    const s = De(t.validity, this.locale(), this.t), a = xe(this.profile), r = this.confirming === "start" && this.wanted === t.exam_paper_id;
    return n`<ll-card>
      <div class="setup">
        <h2 lang=${e.language || l}>${t.title}</h2>
        <p class="muted">
          ${this.t("paper.size", {
      minutes: t.duration_minutes,
      parts: t.part_count,
      n: t.question_count,
      points: ae(t.max_points, this.locale())
    })}
        </p>
        ${s === "" ? l : n`<p class="muted">${s}</p>`}
        ${r ? n`<div class="notice" role="alert">
              <p>${this.t("paper.startBody", { minutes: t.duration_minutes })}</p>
              ${t.labels ? n`<label class="choice">
                    <input
                      type="checkbox"
                      .checked=${this.labels}
                      @change=${(o) => {
      this.labels = o.currentTarget.checked;
    }}
                    />
                    <span>${this.t("paper.labels")}</span>
                  </label>` : l}
              <div class="actions">
                <ll-button
                  variant="primary"
                  ?disabled=${this.loading}
                  @click=${() => {
      this.start(t);
    }}
                  >${this.t("paper.startNow")}</ll-button
                >
                <ll-button @click=${() => this.confirming = ""}
                  >${this.t("case.cancel")}</ll-button
                >
              </div>
            </div>` : t.open !== null ? n`<p>${this.t("paper.open", { date: this.date(t.open.ends_at_utc) })}</p>
                <div class="actions">
                  <ll-button
                    variant="primary"
                    ?disabled=${this.loading}
                    @click=${() => {
      this.read(t.open.attempt_id);
    }}
                    >${this.t("paper.resume")}</ll-button
                  >
                </div>` : a ? n`<div class="actions">
                  <ll-button
                    variant="primary"
                    @click=${() => {
      this.wanted = t.exam_paper_id, this.confirming = "start";
    }}
                    >${this.t("paper.start")}</ll-button
                  >
                </div>` : l}
        ${t.results.length === 0 ? l : n`<h3>${this.t("paper.results")}</h3>
              <ul class="options">
                ${t.results.map(
      (o) => n`<li>
                    <button
                      class="option"
                      ?disabled=${this.loading}
                      @click=${() => {
        this.read(o.attempt_id);
      }}
                    >
                      <span>${this.date(o.started_at_utc)}</span>
                      <small>${this.mark(o)}</small>
                    </button>
                  </li>`
    )}
              </ul>`}
      </div>
    </ll-card>`;
  }
  actions(e, t) {
    return {
      go: (s) => this.go(t, s),
      reference: (s) => Xo(this.hass, e.attempt_id, t, s)
    };
  }
  renderExam(e) {
    const t = e.parts[this.current], s = e.status === "open", a = s && this.closing, r = xe(this.profile) && !a, o = t.questions.at(-1)?.key === this.question, c = this.current + 1 < e.parts.length, d = s ? gd(this.left) : null;
    return n`<h1 lang=${e.language}>${e.title}</h1>
      <p class="hidden" role="status">
        ${d === null ? "" : this.t(d === 1 ? "paper.oneMinute" : "paper.fiveMinutes")}
      </p>
      ${a ? n`<div class="notice" role="alert">${this.t("paper.timeUp")}</div>` : l}
      ${e.parts.length < 2 ? l : n`<nav class="parts" aria-label=${this.t("paper.parts")}>
            ${e.parts.map(
      (u, g) => n`<button
                aria-current=${g === this.current ? "step" : l}
                title=${u.title}
                @click=${() => this.go(g)}
              >
                ${this.t("paper.part", { n: g + 1 })}
              </button>`
    )}
          </nav>`}
      ${F(
      `${t.attempt_id}`,
      n`<locklearn-case-desk
          exam
          .hass=${this.hass}
          .case=${t}
          .question=${this.question}
          .drafts=${this.keepers[this.current]}
          .actions=${this.actions(e, this.current)}
          .unread=${this.unread[this.current] ?? {}}
          .saving=${this.saving}
          .busy=${this.loading}
          .mayAnswer=${r}
          .language=${this.locale()}
        >
          <div slot="head" class="lead">
            <ll-button variant="quiet" @click=${() => {
        this.close();
      }}
              >‹ ${this.t(s ? "paper.leave" : "paper.back")}</ll-button
            >
            ${s ? n`<span
                  class="clock ${this.left <= 300 ? "short" : ""}"
                  role="timer"
                  aria-label=${this.t("paper.left", { time: Ia(this.left) })}
                  >${Ia(this.left)}</span
                >` : l}
          </div>
          ${s ? l : this.renderResult(e)}
          ${this.confirming === "finish" || this.confirming === "unread" ? this.renderFinish(e) : l}
          ${o && c ? n`<ll-button slot="end" variant="primary" @click=${() => this.go(this.current + 1)}
                >${this.t("paper.nextPart")}</ll-button
              >` : l}
          ${s && r && this.confirming !== "finish" && this.confirming !== "unread" ? n`<ll-button
                slot="end"
                variant=${o && !c ? "primary" : "quiet"}
                ?disabled=${this.loading}
                @click=${() => this.confirming = "finish"}
                >${this.t("paper.finish")}</ll-button
              >` : l}
        </locklearn-case-desk>`
    )}`;
  }
  renderFinish(e) {
    const t = e.parts.reduce(
      (a, r, o) => a + Zr(r, this.keepers[o]?.typed ?? {}),
      0
    ), s = this.confirming === "unread";
    return n`<div slot="notice" class="notice" role="alert">
      <p>
        ${s ? this.t("paper.unread") : t === 0 ? this.t("case.finishBody") : this.t(t === 1 ? "case.finishOneEmpty" : "case.finishEmpty", { n: t })}
      </p>
      <div class="actions">
        <ll-button
          variant=${s ? "secondary" : "primary"}
          ?disabled=${this.loading}
          @click=${() => {
      this.finish(s);
    }}
          >${this.t(s ? "paper.finishAnyway" : "paper.finishNow")}</ll-button
        >
        <ll-button @click=${() => this.confirming = ""}
          >${this.t(s ? "paper.correctFirst" : "case.cancel")}</ll-button
        >
      </div>
    </div>`;
  }
  renderResult(e) {
    const t = md(e), s = [
      ...e.end_reason === "time_up" ? [this.t("paper.endedByTime")] : [],
      // Without a scale, or with the same one, the mark already says it.
      ...e.scale === null || e.scale === e.max_points ? [] : [
        this.t("case.pointsOf", {
          n: ae(e.points ?? 0, this.locale()),
          max: ae(e.max_points, this.locale())
        })
      ]
    ];
    return n`<ll-card slot="total" lit>
      <div class="setup">
        <p class="total" role="status">${this.mark(e)}</p>
        ${s.length === 0 ? l : n`<p class="muted">${s.join(" ")}</p>`}
        ${t.length === 0 ? n`<p>${this.t("paper.noMistake")}</p>` : n`<h3>${this.t("paper.review")}</h3>
              <ul class="options">
                ${t.map(
      (a) => n`<li>
                    <button
                      class="option"
                      @click=${() => this.go(a.part, a.question.key)}
                    >
                      <span
                        >${e.parts.length < 2 ? l : `${this.t("paper.part", { n: a.part + 1 })} · `}<span
                          lang=${e.language}
                          >${a.question.exercise.title}</span
                        ></span
                      >
                      <small
                        >${this.t("case.pointsOf", {
        n: ae(a.question.points ?? 0, this.locale()),
        max: ae(a.question.max_points, this.locale())
      })}</small
                      >
                    </button>
                  </li>`
    )}
              </ul>`}
      </div>
    </ll-card>`;
  }
};
Ci.styles = [
  O,
  b`
      :host([working]) {
        max-width: 1180px;
      }

      .total {
        font: 700 var(--ll-text-title) / 1.25 var(--ll-font-display);
      }

      .clock {
        font: 700 var(--ll-text-lead) / 1.2 var(--ll-font-display);
        font-variant-numeric: tabular-nums;
      }

      .clock.short {
        color: var(--ll-ko);
      }

      .lead {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ll-space-2) var(--ll-space-3);
      }

      .parts {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ll-space-2);
      }

      .parts button {
        min-height: 44px;
        padding: 0 var(--ll-space-4);
        border: 1px solid var(--ll-edge);
        border-radius: var(--ll-radius-pill);
        color: var(--ll-text);
        background: transparent;
        font: inherit;
        cursor: pointer;
      }

      .parts button[aria-current] {
        border-color: var(--ll-lamp);
        background: var(--ll-raised);
        font-weight: 700;
      }

      .hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `
];
let I = Ci;
W([
  p({ attribute: !1 })
], I.prototype, "hass");
W([
  p({ attribute: !1 })
], I.prototype, "profile");
W([
  p({ attribute: !1 })
], I.prototype, "dashboard");
W([
  h()
], I.prototype, "trackId");
W([
  h()
], I.prototype, "list");
W([
  h()
], I.prototype, "labels");
W([
  h()
], I.prototype, "exam");
W([
  h()
], I.prototype, "current");
W([
  h()
], I.prototype, "question");
W([
  h()
], I.prototype, "saving");
W([
  h()
], I.prototype, "unread");
W([
  h()
], I.prototype, "left");
W([
  h()
], I.prototype, "confirming");
W([
  h()
], I.prototype, "wanted");
W([
  h()
], I.prototype, "otherRunning");
W([
  h()
], I.prototype, "loading");
W([
  h()
], I.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-paper-view") === void 0 && customElements.define("locklearn-paper-view", I);
const yd = ["karuta", "pictures", "twins", "typing", "answers"], Da = 3, qs = 20, $d = 3, sn = {
  karuta: ["sign", "word"],
  pictures: ["sign", "word"],
  twins: ["sign"],
  typing: ["sign", "word"],
  answers: ["question"]
}, wd = 120, Na = {
  karuta: 4,
  pictures: 4,
  twins: 2,
  typing: 1,
  answers: 4
};
function os(i) {
  const e = [...i.text].map(it);
  return e.includes("Hani") ? 3 : e.some((t) => t !== null) ? 2 : 1;
}
function kd(i) {
  return Math.max(os(i.prompt), os(i.answer)) > 1 ? "sign" : i.prompt.language === i.answer.language ? "question" : "word";
}
const La = (i) => /[?？:]\s*$/.test(i.text);
function _d(i, e) {
  const t = e.filter(
    (s) => sn[i].includes(s.kind) && (s.kind !== "question" || s.sign.text.length <= wd)
  );
  return i === "pictures" ? Td(t) : t;
}
function xd(i) {
  const e = new Set(i.map((t) => t.kind));
  return yd.filter((t) => sn[t].some((s) => e.has(s)));
}
function Sd(i) {
  const e = /* @__PURE__ */ new Map();
  for (const t of i) {
    if (t.prompt.text === t.answer.text) continue;
    const s = e.get(t.learning_item_id);
    if (s !== void 0) {
      e.set(s.id, { ...s, cards: [...s.cards, t.card_key] });
      continue;
    }
    const a = kd(t), r = a === "question" ? !(La(t.answer) && !La(t.prompt)) : os(t.answer) > os(t.prompt);
    e.set(t.learning_item_id, {
      id: t.learning_item_id,
      kind: a,
      sign: r ? t.answer : t.prompt,
      clue: r ? t.prompt : t.answer,
      groups: t.confusable_group_ids,
      cards: [t.card_key]
    });
  }
  return [...e.values()];
}
function Td(i) {
  return i.flatMap((e) => {
    const t = Lt(e.sign, e.clue);
    return t === void 0 ? [] : [{ ...e, clue: { text: t, language: "", script: null } }];
  });
}
function an(i, e, t = Math.random) {
  const s = [];
  for (const a of zt(i, t)) {
    if (s.length === e) break;
    s.every((r) => rn(r, a)) && s.push(a);
  }
  return s;
}
function rn(i, e) {
  return i.sign.text !== e.sign.text && i.clue.text !== e.clue.text;
}
const Ad = [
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
].map((i) => [...i]);
function qd(i, e) {
  if ([...i].length !== [...e].length) return !1;
  const s = [...i].map((a, r) => [a, [...e][r]]).filter(([a, r]) => a !== r);
  return s.length === 1 && Ad.some((a) => s[0].every((r) => a.includes(r)));
}
function Bs(i) {
  const e = i.flatMap(
    (a, r) => i.slice(r + 1).filter((o) => rn(a, o)).map((o) => [a, o])
  ), t = e.filter(
    ([a, r]) => a.groups.some((o) => r.groups.includes(o)) || qd(a.sign.text, r.sign.text)
  );
  if (t.length > 0) return t;
  const s = e.filter(
    ([a, r]) => [...a.sign.text].length === [...r.sign.text].length && it(a.sign.text) === it(r.sign.text)
  );
  return s.length > 0 ? s : e;
}
const Oa = (i) => i.normalize("NFKC").trim().toLowerCase().replace(/[\s'’-]/g, "");
function Fa(i, e) {
  const t = Oa(i);
  if (t === "") return !1;
  const s = Oa(e.clue.text);
  return t === s ? !0 : (it(e.clue.text) !== null || e.clue.language === "ja-Latn") && Fs(qa(t)) === Fs(qa(s));
}
function ja(i, e, t) {
  const [s, a] = { karuta: [7, 2], pictures: [7, 2], twins: [4.5, 1.5], typing: [8, 3], answers: [20, 8] }[i], r = Math.max(a, s * 0.9 ** Math.floor(e / 5));
  return t ? r * 1.5 : r;
}
function Hs(i, e) {
  const t = Math.round(i * 10), s = Math.floor(t / 600), a = (t - s * 600) / 10, r = new Intl.NumberFormat(e, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    minimumIntegerDigits: s > 0 ? 2 : 1
  }).format(a);
  return s > 0 ? `${s}:${r}` : `${r} s`;
}
function Cs(i, e, t, s = Math.random) {
  const a = i.length > 1 ? i.filter((c) => c.id !== t) : i, r = a.map((c) => 1 + 3 * Math.min(2, e.get(c.id) ?? 0));
  let o = s() * r.reduce((c, d) => c + d, 0);
  return a.find((c, d) => (o -= r[d]) < 0) ?? a[a.length - 1];
}
var Cd = Object.defineProperty, D = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Cd(e, t, a), a;
};
const Ed = 12, Ud = 6, zd = 6, Rd = 4, Md = 4e3, Pd = 450, Id = 2200, Dd = 1500, Ei = class Ei extends y {
  constructor() {
    super(...arguments), this.items = [], this.game = "karuta", this.pace = "calm", this.child = !1, this.duel = !1, this.score = 0, this.lights = Da, this.choices = [], this.taken = /* @__PURE__ */ new Set(), this.streak = 0, this.deal = 0, this.typed = "", this.question = 0, this.points = [0, 0], this.misses = /* @__PURE__ */ new Map(), this.spent = 0, this.askedAt = 0, this.frame = 0, this.t = (e, t) => L(q(this.locale(), e), t), this.runClock = () => {
      if (this.outcome === void 0) {
        if (this.clock !== null) {
          const e = this.spent + performance.now() - this.askedAt;
          this.clock.textContent = Hs(e / 1e3, this.locale());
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
    const e = this.items.filter((t) => this.misses.has(t.id)).sort((t, s) => (this.misses.get(s.id) ?? 0) - (this.misses.get(t.id) ?? 0));
    this.dispatchEvent(
      new CustomEvent("locklearn-game-over", {
        detail: {
          score: this.score,
          missed: e,
          ...this.duel ? { duel: this.points } : {},
          ...this.sprint && this.score >= qs ? { time: this.spent / 1e3 } : {}
        },
        bubbles: !0,
        composed: !0
      })
    );
  }
  locale() {
    return ke(this.hass);
  }
  /** Karuta, called by a reading or by a picture. */
  get onMat() {
    return this.game === "karuta" || this.game === "pictures" || this.game === "answers";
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
      const t = Bs(this.items), s = t.filter((c) => !c.some((d) => d.id === e)), a = s.length > 0 ? s : t, r = Cs([...new Set(a.flat())], this.misses, void 0), o = zt(a.filter((c) => c.includes(r)))[0];
      this.asked = r, this.choices = zt(o);
    } else this.onMat ? (this.left().length === 0 && (this.deal += 1, this.taken = /* @__PURE__ */ new Set(), this.choices = an(this.items, this.matSize())), this.asked = Cs(this.left(), this.misses, void 0)) : (this.asked = Cs(this.items, this.misses, e), this.updateComplete.then(() => this.field?.focus()));
    this.askedAt = performance.now(), this.sprint && (cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(this.runClock)), this.startTimer();
  }
  matSize() {
    return this.game === "answers" ? this.child ? Rd : zd : this.child || this.duel ? Ud : Ed;
  }
  left() {
    return this.choices.filter((e) => !this.taken.has(e.id));
  }
  startTimer() {
    if (clearTimeout(this.timer), !this.timed) return;
    const e = ja(this.game, this.score, this.child);
    this.timer = setTimeout(() => {
      document.hidden ? (this.question += 1, this.startTimer()) : this.settle(!1);
    }, e * 1e3);
  }
  choose(e, t) {
    this.outcome !== void 0 || this.asked === void 0 || this.settle(e.id === this.asked.id, e.id, t);
  }
  settle(e, t, s) {
    const a = this.asked;
    if (!(a === void 0 || this.outcome !== void 0)) {
      if (clearTimeout(this.timer), this.spent += performance.now() - this.askedAt + (e ? 0 : $d * 1e3), this.outcome = { right: e, chosen: t, player: s }, this.streak = e ? this.streak + 1 : 0, e && this.onMat && (this.taken = /* @__PURE__ */ new Set([...this.taken, a.id])), e)
        this.score += 1;
      else {
        for (const r of /* @__PURE__ */ new Set([a.id, t ?? a.id]))
          this.misses.set(r, (this.misses.get(r) ?? 0) + 1);
        this.timed && (this.lights -= 1);
      }
      if (s !== void 0) {
        const r = e ? s : s === 0 ? 1 : 0;
        this.points = r === 0 ? [this.points[0] + 1, this.points[1]] : [this.points[0], this.points[1] + 1];
      }
      this.timer = setTimeout(
        () => {
          this.onMat && (e || this.duel || this.pace !== "calm") && (this.taken = /* @__PURE__ */ new Set([...this.taken, a.id]));
          const r = this.timed && this.lights === 0 || this.sprint && this.score >= qs, o = this.duel && this.left().length === 0;
          r || o ? this.end() : this.ask();
        },
        e ? Pd : this.game === "answers" ? Md : this.pace === "calm" || this.duel ? Id : Dd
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
                >${F(
      this.score,
      n`<span class="score ${this.score > 0 ? "bump" : ""}"
                    >${this.sprint ? `${this.score} / ${qs}` : this.score}</span
                  >`
    )}</span
              >
              ${this.timed ? this.renderLights() : l}
              ${this.sprint ? n`<span class="clock" aria-hidden="true"></span>` : l}
              <ll-button variant="quiet" @click=${() => this.end()}>${this.t("play.stop")}</ll-button>
            </div>
            ${this.timed ? F(
      this.question,
      n`<div class="time ${t === void 0 ? "" : "stopped"}" aria-hidden="true">
                    <i style="--seconds: ${ja(this.game, this.score, this.child)}s"></i>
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
      { length: Da },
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
    const t = it(e.sign.text);
    return n`<div class="call" aria-live="polite">
      ${F(this.question, n`<strong class=${this.game === "pictures" ? "image" : this.game === "answers" ? "sentence" : ""}>${this.game === "pictures" ? ni(e.clue.text) : this.reading(e.clue, e.sign)}</strong>`)}
      ${this.game === "pictures" || t === null || t === "Hani" ? l : n`<ll-chip>${this.t(`draw.script.${t}`)}</ll-chip>`}
    </div>`;
  }
  renderChoice(e) {
    return n`${this.renderCall(e)}
      <div
        class="mat ${this.game === "twins" || this.game === "answers" ? this.game : ""}"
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
    const s = this.outcome;
    return this.choices.map((a, r) => {
      const o = this.taken.has(a.id), c = t === void 0 || s?.player === t, d = o ? "away" : s === void 0 ? "" : a.id === e.id ? s.right ? "good" : "show" : a.id === s.chosen && c ? "bad" : "";
      return F(
        `${a.id}-${this.game === "twins" ? this.question : this.deal}`,
        n`<button
          class="sign ${d} ${[...a.sign.text].length > 2 ? "long" : ""}"
          style="--i: ${r}"
          ?disabled=${o || s !== void 0}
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
    return n`${F(
      this.question,
      n`<div
          class="falling enter ${t?.right ? "good" : ""} ${[...e.sign.text].length > 2 ? "long" : ""}"
        >
          ${this.reading(e.sign, e.clue)}
        </div>`
    )}
      <form
        class="setup"
        @submit=${(s) => {
      s.preventDefault(), this.typed.trim() !== "" && this.settle(Fa(this.typed, e));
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
            @input=${(s) => {
      this.outcome === void 0 && (this.typed = s.target.value, !s.isComposing && Fa(this.typed, e) && this.settle(!0));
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
            >${R.check}${us()}</span
          >` : l;
    const s = this.choices.find(
      (r) => r.id === t.chosen && r.id !== e.id
    );
    if (this.game === "answers")
      return n`${e.clue.text}<br /><b>${e.sign.text}</b>`;
    const a = (r) => n`${this.reading(r.sign, r.clue)} = ${this.reading(r.clue, r.sign)}`;
    return n`<b>${a(e)}</b>${s ? n`<br />${a(s)}` : l}`;
  }
};
Ei.styles = [
  O,
  b`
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
      .mat.answers {
        grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
      }
      .answers .sign,
      .answers .sign.long {
        min-height: 64px;
        font-size: var(--ll-text-body, 1rem);
        line-height: 1.35;
        overflow-wrap: anywhere;
      }
      .call strong.sentence {
        font-size: var(--ll-text-lead);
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
let C = Ei;
D([
  p({ attribute: !1 })
], C.prototype, "hass");
D([
  p({ attribute: !1 })
], C.prototype, "items");
D([
  p({ attribute: !1 })
], C.prototype, "aid");
D([
  p({ attribute: !1 })
], C.prototype, "readings");
D([
  p()
], C.prototype, "game");
D([
  p()
], C.prototype, "pace");
D([
  p({ type: Boolean })
], C.prototype, "child");
D([
  p({ type: Boolean })
], C.prototype, "duel");
D([
  h()
], C.prototype, "score");
D([
  h()
], C.prototype, "lights");
D([
  h()
], C.prototype, "asked");
D([
  h()
], C.prototype, "choices");
D([
  h()
], C.prototype, "taken");
D([
  h()
], C.prototype, "streak");
D([
  h()
], C.prototype, "outcome");
D([
  h()
], C.prototype, "typed");
D([
  h()
], C.prototype, "question");
D([
  h()
], C.prototype, "points");
D([
  Ne("input")
], C.prototype, "field");
D([
  Ne(".clock")
], C.prototype, "clock");
globalThis.customElements !== void 0 && customElements.get("locklearn-game-board") === void 0 && customElements.define("locklearn-game-board", C);
var Nd = Object.defineProperty, ot = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Nd(e, t, a), a;
};
const Ui = class Ui extends y {
  constructor() {
    super(...arguments), this.items = [], this.left = [], this.shown = !1, this.step = 0, this.t = (e, t) => L(q(ke(this.hass), e), t);
  }
  willUpdate(e) {
    e.has("items") && (this.left = zt(this.items), this.shown = !1, this.step += 1);
  }
  answer(e) {
    const [t, ...s] = this.left;
    this.left = e ? s : [...s, t], this.shown = !1, this.step += 1;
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
          ${Ot()}
          <h2>${this.t("replay.done")}</h2>
          <div class="actions">
            <ll-button variant="primary" @click=${this.close}>${this.t("replay.back")}</ll-button>
          </div>
        </div>
      </ll-card>` : n`${F(
      this.step,
      n`<ll-card class="enter" lit>
        <div class="setup">
          <p class="muted">${this.t("replay.left", { n: this.left.length })}</p>
          <div class="face" aria-live="polite">
            <strong class=${[...e.sign.text].length > 2 ? "long" : ""}
              >${this.aid.text(e.sign.text, e.sign.language, e.clue.language)}</strong
            >
            ${this.shown ? Ut(Lt(e.sign, e.clue)) : l}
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
Ui.styles = [
  O,
  b`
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
let Te = Ui;
ot([
  p({ attribute: !1 })
], Te.prototype, "hass");
ot([
  p({ attribute: !1 })
], Te.prototype, "items");
ot([
  p({ attribute: !1 })
], Te.prototype, "aid");
ot([
  p({ attribute: !1 })
], Te.prototype, "readings");
ot([
  h()
], Te.prototype, "left");
ot([
  h()
], Te.prototype, "shown");
ot([
  h()
], Te.prototype, "step");
globalThis.customElements !== void 0 && customElements.get("locklearn-replay-cards") === void 0 && customElements.define("locklearn-replay-cards", Te);
var Ld = Object.defineProperty, ge = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Ld(e, t, a), a;
};
const Od = 5, zi = class zi extends y {
  constructor() {
    super(...arguments), this.trackId = "", this.pace = "timed", this.due = 0, this.busy = !1, this.errorMessage = "", this.reading = new pi(this, () => ({
      hass: this.hass,
      profileId: this.profile?.profile_id,
      trackId: this.trackId,
      version: fs(this.profile?.settings)
    })), this.generation = 0, this.announced = !1, this.t = (e, t) => L(q(this.locale(), e), t);
  }
  willUpdate(e) {
    const t = e.get("profile"), s = e.has("profile") && t?.profile_id !== this.profile?.profile_id;
    s && (this.pace = this.isChild() ? "calm" : "timed");
    const a = this.dashboard?.tracks ?? [];
    if (s || !a.some((r) => r.track_id === this.trackId)) {
      const r = a[0]?.track_id ?? "";
      (s || r !== this.trackId) && this.selectTrack(r);
    }
  }
  updated(e) {
    this.hasUpdated && ["run", "result", "replay"].some((s) => e.has(s)) && ve(this);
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
      const t = await vo(this.hass, this.profile.profile_id, this.trackId);
      e === this.generation && (this.items = Sd(t));
    } catch (t) {
      e === this.generation && (this.errorMessage = t instanceof Error ? t.message : String(t));
    }
  }
  itemsFor(e) {
    return _d(e, this.items ?? []);
  }
  playable(e) {
    const t = this.itemsFor(e);
    return e === "twins" ? Bs(t).length > 0 : an(t, Na[e]).length === Na[e];
  }
  start(e, t = !1) {
    if (this.result = void 0, this.run = { game: e, duel: t, number: (this.run?.number ?? 0) + 1 }, e === "pictures") for (const { clue: s } of this.itemsFor(e)) Vl(s.text);
  }
  /** A record is a small pleasure of this device: it is not learning data. */
  recordKey(e, t) {
    const s = `locklearn:game-record:${this.profile?.profile_id ?? ""}:${this.trackId}:${e}`;
    return t === "sprint" ? `${s}:time` : s;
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
    const { score: s, time: a } = e.detail, r = e.detail.missed.map(
      ({ id: g }) => this.items?.find((m) => m.id === g)
    ).filter((g) => g !== void 0), o = t.duel || this.pace === "calm" ? void 0 : this.pace === "sprint" ? a : s, c = this.best(t.game, this.pace), d = o !== void 0 && o > 0 && (c === 0 || (this.pace === "sprint" ? o < c : o > c));
    if (d)
      try {
        globalThis.localStorage?.setItem(this.recordKey(t.game, this.pace), String(o));
      } catch {
      }
    const u = d ? o : c;
    this.result = {
      ...e.detail,
      missed: r,
      record: d,
      best: t.duel || this.pace === "calm" || u === 0 ? void 0 : this.bestText(this.pace, u)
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
      const { available_now: s } = await Je(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz",
        { card_keys: this.missedCards(e) }
      );
      t === this.result && (this.due = s);
    } catch {
    }
  }
  async review(e) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.busy)) {
      this.busy = !0, this.errorMessage = "";
      try {
        const t = await pt(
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
    return e === "sprint" ? this.t("play.bestTime", { time: Hs(t, this.locale()) }) : this.t("play.best", { n: t });
  }
  locale() {
    return ke(this.hass);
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
      ${F(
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
    const e = this.dashboard?.tracks ?? [], t = this.items === void 0 && this.trackId !== "" && this.errorMessage === "", s = xd(this.items ?? []), a = !t && !s.some((o) => this.playable(o)), r = e.find((o) => o.track_id === this.trackId)?.has_drawing !== !1;
    return n`<section class="stack">
      <h1>${this.t("nav.play")}</h1>
      ${e.length < 2 ? l : n`<label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              @change=${(o) => this.selectTrack(o.target.value)}
            >
              ${e.map(
      (o) => n`<option
                  value=${o.track_id}
                  ?selected=${o.track_id === this.trackId}
                >
                  ${nt(o, this.locale())}
                </option>`
    )}
            </select>
          </label>`}
      ${this.errorMessage ? n`<p class="error" role="alert">${this.errorMessage}</p>` : l}
      ${t ? n`<p role="status">${this.t("common.loading")}</p>` : a ? n`<ll-card lit>
              <div class="setup">
                <h2>${this.t("play.empty")}</h2>
                <p>${this.t("play.emptyBody")}</p>
                <div class="actions">
                  <ll-button variant="primary" @click=${() => ne("learn")}
                    >${this.t("play.learn")}</ll-button
                  >
                </div>
              </div>
            </ll-card>` : mt({
      name: "pace",
      legend: this.t("play.pace"),
      choices: [
        { value: "timed", label: this.t("play.timed") },
        { value: "sprint", label: this.t("play.sprint") },
        { value: "calm", label: this.t("play.calm") }
      ],
      value: this.pace,
      onChange: (o) => this.pace = o
    })}
      ${t ? l : n`<div class="games">
              ${a ? l : s.map((o) => this.renderGame(o))}
              ${r ? this.renderCalligraphy() : l}
            </div>
            <p class="muted">${this.t("play.neverCounts")}</p>`}
    </section>`;
  }
  renderGame(e) {
    const t = ["timed", "sprint"].flatMap((a) => {
      const r = this.best(e, a);
      return r === 0 ? [] : [this.bestText(a, r)];
    }), s = this.playable(e);
    return n`<ll-card>
      <div class="game">
        <div class="setup">
          ${this.renderFace(e)}
          <h2>${this.t(`play.${e}.name`)}</h2>
          <p class="muted">
            ${this.t(s ? `play.${e}.body` : "play.needsMore")}
          </p>
          ${t.length === 0 ? l : n`<p class="muted">${t.join(" · ")}</p>`}
        </div>
        <div class="actions">
          <ll-button
            variant="primary"
            ?disabled=${!s}
            .label=${`${this.t("play.start")} ${this.t(`play.${e}.name`)}`}
            @click=${() => this.start(e)}
            >${this.t("play.start")}</ll-button
          >
          ${e === "karuta" && s ? n`<ll-button @click=${() => this.start(e, !0)}
                >${this.t("play.karuta.duel")}</ll-button
              >` : l}
        </div>
      </div>
    </ll-card>`;
  }
  /** A taste of the game, made of the player's own cards. */
  renderFace(e) {
    if (e === "answers") return l;
    const t = this.itemsFor(e), s = e === "twins" ? Bs(t)[0] ?? [] : t.slice(0, e === "karuta" ? 3 : 1);
    return n`<div class="face" aria-hidden="true">
      ${s.map((a) => se(a.sign.text, a.sign.language))}
      ${s.length > 0 && e === "typing" ? n`<span>${s[0].clue.text}</span>` : l}
      ${s.length > 0 && e === "pictures" ? n`<span>${ni(s[0].clue.text)}</span>` : l}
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
          <ll-button @click=${() => ne("draw")}>${this.t("draw.homeAction")}</ll-button>
        </div>
      </div>
    </ll-card>`;
  }
  renderResult(e, t) {
    const s = t.duel === void 0 || t.duel[0] === t.duel[1] ? 0 : t.duel[0] > t.duel[1] ? 1 : 2, a = t.duel === void 0 && t.missed.length === 0 && t.score >= Od, r = t.record || a || this.pace === "sprint" && t.time !== void 0 || t.duel !== void 0 && s !== 0;
    return n`<section class="stack">
      ${r ? li() : l}
      <ll-card class="enter" lit>
        <div class="setup">
          ${t.score === 0 ? l : Ot()}
          <h2 class="center ${r ? "record" : ""}">
            ${t.duel !== void 0 ? this.t(s === 0 ? "play.draw" : "play.winner", { n: s }) : this.t(t.record ? "play.record" : "play.over")}
          </h2>
          <p class="big">
            ${t.duel !== void 0 ? `${t.duel[0]} – ${t.duel[1]}` : t.time !== void 0 ? Hs(t.time, this.locale()) : t.score}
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
zi.styles = [
  O,
  b`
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
let X = zi;
ge([
  p({ attribute: !1 })
], X.prototype, "hass");
ge([
  p({ attribute: !1 })
], X.prototype, "profile");
ge([
  p({ attribute: !1 })
], X.prototype, "dashboard");
ge([
  h()
], X.prototype, "trackId");
ge([
  h()
], X.prototype, "items");
ge([
  h()
], X.prototype, "pace");
ge([
  h()
], X.prototype, "run");
ge([
  h()
], X.prototype, "result");
ge([
  h()
], X.prototype, "replay");
ge([
  h()
], X.prototype, "due");
ge([
  h()
], X.prototype, "busy");
ge([
  h()
], X.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-play-view") === void 0 && customElements.define("locklearn-play-view", X);
const nn = b`
  ${O}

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
`, Mt = [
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
], Fd = Mt.slice(0, 5), jd = ["notion", "exercise"], Pt = { never: 0, less: 0.5, normal: 1, more: 2 };
function It(i, e) {
  return Object.keys(i).length === 0 ? Pt.normal : Number(i[e] ?? 0);
}
function Bd(i) {
  const e = Object.entries(Pt).find(([, t]) => t === i);
  return e === void 0 ? null : e[0];
}
function Hd(i, e = !1) {
  const t = e ? jd : Fd;
  return Mt.filter(
    (s) => t.includes(s) || It(i, s) !== Pt.normal
  );
}
function Wd(i, e) {
  if (Mt.some(
    (s) => e[s] !== void 0 && e[s] !== It(i, s)
  ))
    return {
      ...i,
      ...Object.fromEntries(Mt.map((s) => [s, It(i, s)])),
      ...e
    };
}
const on = 1, Kd = 3;
function Ws(i) {
  return i > on;
}
function Ba(i, e) {
  return i === Ws(e) ? e : i ? Kd : on;
}
var Vd = Object.defineProperty, z = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Vd(e, t, a), a;
};
function He(i, e, t) {
  const s = Number.parseInt(String(i ?? ""), 10);
  return Number.isFinite(s) && s >= t ? s : e;
}
function Es(i, e) {
  const t = String(i ?? "").trim();
  if (t === "") return null;
  const s = Number.parseInt(t, 10);
  return Number.isFinite(s) && s >= e ? s : null;
}
function Us(i, e, t, s) {
  const a = Number.parseFloat(String(i ?? ""));
  return Number.isFinite(a) && a >= t && a <= s ? a : e;
}
function wt(i) {
  if (i instanceof Error && i.message) return i.message;
  if (typeof i == "string") return i;
  if (typeof i == "object" && i !== null) {
    const e = i;
    if (typeof e.message == "string" && e.message) return e.message;
    if (typeof e.code == "string" && e.code) return e.code;
    try {
      return JSON.stringify(e);
    } catch {
      return "Unknown error";
    }
  }
  return String(i);
}
function Ha(i) {
  const e = String(i ?? "").trim();
  return e === "" ? {} : { target_language: e };
}
function kt(i, e) {
  if (i === "ja-Latn")
    return e === "fr" ? "Japonais (rōmaji)" : "Japanese (romaji)";
  try {
    const t = i.split("-", 1)[0] ?? i;
    return new Intl.DisplayNames([e], { type: "language" }).of(t) ?? i;
  } catch {
    return i;
  }
}
function Re(i, e) {
  const t = i?.[e];
  return typeof t == "object" && t !== null ? t : {};
}
function Gd(i) {
  return i === "owner";
}
function Qd(i) {
  return i === "owner" || i === "editor";
}
const Ri = class Ri extends y {
  constructor() {
    super(...arguments), this.route = "profiles", this.tracks = [], this.packs = [], this.notificationTargets = [], this.notificationCandidates = [], this.members = [], this.shareTargets = [], this.createTrackPackId = "", this.createTrackSource = "", this.forecasts = {}, this.forecastPlans = {}, this.packDiffTrack = "", this.packDiffTarget = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.dirtyScopes = /* @__PURE__ */ new Set(), this.formResetVersions = {}, this.saveFeedback = {}, this.loadGeneration = 0;
  }
  willUpdate(e) {
    if (!e.has("profile") && !e.has("route")) return;
    const t = e.get("profile"), s = e.has("profile") && t?.profile_id !== this.profile?.profile_id;
    !s && !e.has("route") || (this.notice = "", this.errorMessage = "", this.packDiff = void 0, s && (this.tracks = [], this.notificationTargets = [], this.notificationCandidates = [], this.members = [], this.shareTargets = [], this.forecasts = {}, this.forecastPlans = {}));
  }
  updated(e) {
    (e.has("profile") || e.has("route")) && this.load();
  }
  locale() {
    return ke(this.hass);
  }
  t(e, t = {}) {
    return L(q(this.locale(), e), t);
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
    return Gd(this.profile?.role);
  }
  canEditTrack() {
    return Qd(this.profile?.role);
  }
  async load() {
    const e = ++this.loadGeneration;
    if (this.hass === void 0 || this.profile === void 0) return;
    const t = this.hass, s = this.profile.profile_id, a = this.isOwner() && this.route === "settings", r = this.isOwner() && this.route === "profiles";
    this.loading = !0, this.errorMessage = "";
    try {
      const [o, c, d, u, g, m] = await Promise.all([
        fr(t, s),
        xo(t),
        this.canEditTrack() ? si(t, s) : [],
        a ? no(t, s) : [],
        r ? io(t, s) : [],
        r ? ao(t, s) : []
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = o, this.packs = c, this.notificationTargets = d, this.notificationCandidates = u, this.members = g, this.shareTargets = m, c.some((f) => f.pack_version_id === this.createTrackPackId) || (this.createTrackPackId = c[0]?.pack_version_id ?? "", this.createTrackSource = "");
    } catch (o) {
      e === this.loadGeneration && (this.errorMessage = wt(o));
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
    const t = e.querySelector(":invalid"), s = t?.closest("details");
    return s instanceof HTMLDetailsElement && (s.open = !0), t?.focus(), e.reportValidity(), !1;
  }
  async mutateScope(e, t, s) {
    this.clearSaveFeedback(e), this.submittingScope = e, this.loading = !0, this.errorMessage = "";
    try {
      await t(), this.clearScopeDirty(e), this.saveFeedback = { ...this.saveFeedback, [e]: "saved" }, await this.load(), this.notice = s, this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 }));
    } catch (a) {
      this.saveFeedback = { ...this.saveFeedback, [e]: "error" }, this.errorMessage = wt(a);
    } finally {
      this.loading = !1, this.submittingScope = void 0;
    }
  }
  async saveTrackDetails(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const s = new FormData(t), a = Re(e.settings, "scheduler"), r = e.content_weights ?? {}, o = s.getAll("notificationTarget").map(String), c = this.defaultReminderCounts(), d = (f, v) => {
      const x = He(s.get(v), Number(a[f] ?? c[f]), 0);
      return a[f] === void 0 && x === c[f] ? {} : { [f]: x };
    }, u = {};
    for (const f of Mt) {
      const v = s.get(`weight-${f}`);
      v !== null && (u[f] = Us(v, It(r, f), 0, 100));
    }
    const g = Wd(r, u), m = this.scopeKey(e.track_id, "details");
    return await this.mutateScope(
      m,
      () => go(this.hass, e.track_id, {
        name: String(s.get("name") ?? e.name),
        source_language: String(s.get("source") ?? e.source_language ?? "").trim(),
        ...Ha(s.get("target") ?? e.target_language),
        status: String(s.get("status") ?? e.status),
        priority: Ba(s.get("main") === "on", e.priority),
        ...g === void 0 ? {} : { content_weights: g },
        scheduler_settings: {
          ...d("learning_count", "learningCount"),
          ...d("quiz_count", "quizCount"),
          ...o.length === 0 ? {} : { target_ids: o }
        }
      }),
      this.t("manage.saved")
    ), !this.isScopeDirty(m);
  }
  async savePlanScope(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const s = this.scopeKey(e.track_id, "plan"), a = this.planFrom(t);
    return await this.mutateScope(
      s,
      () => oa(this.hass, e.track_id, a),
      this.t("manage.saved")
    ), !this.isScopeDirty(s);
  }
  async saveProfileSettings(e) {
    if (this.hass === void 0 || this.profile === void 0 || !this.validateScope(e)) return !1;
    const t = this.profileSettingsScope(), s = new FormData(e), a = this.profile.settings ?? {}, r = Re(a, "scheduler");
    return await this.mutateScope(
      t,
      () => ia(this.hass, this.profile.profile_id, {
        settings_patch: {
          session_length_cards: He(s.get("session"), 20, 1),
          max_new_per_day_cards: He(s.get("new"), 8, 0),
          daily_push_budget: He(s.get("push"), 6, 0),
          quiet_hours: {
            start: String(s.get("quietStart") ?? "22:00"),
            end: String(s.get("quietEnd") ?? "08:00")
          },
          learning_preferences: {
            ...Re(a, "learning_preferences"),
            reading_aid: String(s.get("readingAid") ?? "auto")
          },
          scheduler: {
            ...r,
            active_windows: [{
              start: String(s.get("activeStart") ?? "08:00"),
              end: String(s.get("activeEnd") ?? "20:00")
            }]
          }
        }
      }),
      this.t("manage.saved")
    ), !this.isScopeDirty(t);
  }
  async saveNotificationTarget(e, t) {
    if (this.hass === void 0 || this.profile === void 0 || !this.validateScope(t)) return !1;
    const s = this.targetScope(e.target_id), a = new FormData(t);
    return await this.mutateScope(
      s,
      () => lo(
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
          minimum_gap_seconds: Es(a.get("minimumGap"), 0),
          maximum_notifications_per_hour: Es(a.get("maxPerHour"), 1),
          daily_push_budget: Es(a.get("targetBudget"), 0)
        }
      ),
      this.t("manage.notificationTargetUpdated")
    ), !this.isScopeDirty(s);
  }
  async saveDirtyScopes() {
    const e = [...this.dirtyScopes];
    for (const t of e) {
      const s = this.renderRoot.querySelector(
        `form[data-save-scope="${t}"]`
      );
      if (s === null) return !1;
      if (t.startsWith("settings:")) {
        if (!await this.saveProfileSettings(s)) return !1;
        continue;
      }
      if (t.startsWith("target:")) {
        const u = t.slice(7), g = this.notificationTargets.find((m) => m.target_id === u);
        if (g === void 0 || !await this.saveNotificationTarget(g, s)) return !1;
        continue;
      }
      const a = t.lastIndexOf(":");
      if (a < 1) continue;
      const r = t.slice(0, a), o = t.slice(a + 1), c = this.tracks.find((u) => u.track_id === r);
      if (c === void 0 || !(o === "details" ? await this.saveTrackDetails(c, s) : o === "plan" ? await this.savePlanScope(c, s) : !1)) return !1;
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
    } catch (s) {
      this.errorMessage = wt(s);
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
        () => ia(this.hass, this.profile.profile_id, {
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
    const e = new Set(this.members.map((a) => a.ha_user_id)), t = this.shareTargets.filter((a) => !e.has(a.ha_user_id)), s = this.members.filter((a) => a.role === "owner").length;
    return n`
      <article class="card">
        <h2>${this.t("manage.sharing")}</h2>
        <p class="muted">${this.t("manage.sharingHelp")}</p>
        ${this.members.length === 0 ? n`<p>${this.t("manage.none")}</p>` : n`
          <ul class="rows">${this.members.map((a) => n`<li class="member">
            <span>${a.name}</span>
            <select
              aria-label=${`${this.t("manage.role")} · ${a.name}`}
              ?disabled=${a.role === "owner" && s === 1}
              @change=${(r) => {
      const o = r.currentTarget;
      o instanceof HTMLSelectElement && this.changeMemberRole(a.ha_user_id, o.value);
    }}
            >
              ${this.roleOptions(a.role)}
            </select>
            ${a.role === "owner" && s === 1 ? l : n`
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
    !e || this.hass === void 0 || this.profile === void 0 || await this.mutate(() => ra(this.hass, this.profile.profile_id, e, t), this.t("manage.saved"));
  }
  async removeMember(e) {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmRemoveMember")) && await this.mutate(() => ro(this.hass, this.profile.profile_id, e), this.t("manage.saved"));
  }
  async changeMemberRole(e, t) {
    this.hass === void 0 || this.profile === void 0 || await this.mutate(
      () => ra(this.hass, this.profile.profile_id, e, t),
      this.t("manage.saved")
    );
  }
  async archiveProfile() {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmArchiveProfile")) && await this.mutate(
      () => aa(this.hass, this.profile.profile_id, "archive"),
      this.t("manage.archivedNotice")
    );
  }
  async deleteProfilePermanently() {
    if (this.hass === void 0 || this.profile === void 0) return;
    const e = `DELETE ${this.profile.profile_id}`, t = globalThis.prompt?.(
      `${this.t("manage.confirmDeletePermanently")} ${e}`
    );
    t === e && await this.mutate(
      () => aa(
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
      const t = e.currentTarget, s = new FormData(t).getAll("archive").filter((a) => a instanceof File);
      this.mutate(async () => {
        for (const a of s) await mo(this.hass, a);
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
      const s = new FormData(t.currentTarget);
      this.hass !== void 0 && this.mutate(
        () => Xn(
          this.hass,
          String(s.get("name") ?? "").trim(),
          String(s.get("preset") ?? "standard"),
          String(s.get("timezone") ?? "UTC").trim()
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
      this.packDirections(e).map((s) => s.source_language)
    )].sort((s, a) => s.localeCompare(a));
  }
  targetLanguages(e, t) {
    return [...new Set(
      this.packDirections(e).filter((s) => s.source_language === t).map((s) => s.target_language)
    )].sort((s, a) => s.localeCompare(a));
  }
  renderTrack(e) {
    const t = Re(e.settings, "scheduler"), s = Array.isArray(t.target_ids) ? t.target_ids.map(String) : [], a = e.content_weights ?? {}, r = this.scopeKey(e.track_id, "details"), o = e.target_language === null, c = [e.source_language, e.target_language].filter((u) => u !== null).map((u) => kt(u, this.locale())).join(" → "), d = this.packs.find((u) => u.pack_version_id === e.pack_version_id);
    return n`
      <article class="card">
        <div class="track-summary">
          <h2>${e.name}</h2>
          <p class="muted">
            ${c} · ${this.statusName(e.status)}
            ${Ws(e.priority) ? n` · ${this.t("manage.mainTrack")}` : l}
          </p>
          ${d?.private ? this.renderPrivate() : l}
        </div>
        ${this.canEditTrack() ? n`
          ${F(`${r}:${this.formResetVersions[r] ?? 0}`, n`<form
            class="track-form"
            data-save-scope=${r}
            @input=${() => this.markScopeDirty(r)}
            @change=${() => this.markScopeDirty(r)}
            @submit=${(u) => {
      u.preventDefault(), this.saveTrackDetails(e, u.currentTarget);
    }}>
            <div class="form-grid">
              <label>${this.t("manage.name")}<input name="name" .value=${e.name} /></label>
              <label>${this.t("manage.status")}
                <select name="status">
                  ${["active", "paused", "archived"].map(
      (u) => n`<option value=${u} ?selected=${u === e.status}>${this.statusName(u)}</option>`
    )}
                </select>
              </label>
              <label>${this.t(o ? "manage.studyLanguage" : "manage.sourceLanguage")}
                <select name="source" .value=${e.source_language ?? ""} required>
                  ${this.sourceLanguages(e.pack_version_id ?? "").map((u) => n`
                    <option value=${u} ?selected=${u === e.source_language}>${kt(u, this.locale())}</option>
                  `)}
                </select>
              </label>
              ${o ? l : n`<label>${this.t("manage.targetLanguage")}
                <select name="target" .value=${e.target_language ?? ""} required>
                  ${this.targetLanguages(
      e.pack_version_id ?? "",
      e.source_language ?? ""
    ).map((u) => n`
                    <option value=${u} ?selected=${u === e.target_language}>${kt(u, this.locale())}</option>
                  `)}
                </select>
              </label>`}
            </div>

            <details class="section-panel">
              <summary>${this.t("manage.advancedTrackSettings")}</summary>
              <div class="section-body">
                <label class="check-row">
                  <input name="main" type="checkbox" .checked=${Ws(e.priority)} />
                  <span>${this.t("manage.mainTrack")}</span>
                </label>
                <p class="muted">${this.t("manage.mainTrackHelp")}</p>
                <h3>${this.t("manage.contentAmount")}</h3>
                <div class="form-grid">
                  ${Hd(a, o).map((u) => this.renderWeight(a, u))}
                </div>
                <h3>${this.t("manage.reminders")}</h3>
                <p class="muted">${this.t("manage.remindersHelp")}</p>
                <div class="form-grid">
                  <label>${this.t("manage.learningNotifications")}<input name="learningCount" type="number" min="0" .value=${String(t.learning_count ?? this.defaultReminderCounts().learning_count)} /></label>
                  <label>${this.t("manage.quizNotifications")}<input name="quizCount" type="number" min="0" .value=${String(t.quiz_count ?? this.defaultReminderCounts().quiz_count)} /></label>
                  <label>${this.t("manage.notificationTargets")}
                    <select name="notificationTarget" multiple size=${Math.min(4, Math.max(2, this.notificationTargets.length))}>
                      ${this.notificationTargets.map((u) => n`
                        <option value=${u.target_id} ?selected=${s.includes(u.target_id)}>
                          ${u.friendly_name} · ${u.platform}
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
              <p class="meta">${G(this.t("manage.packVersion"), this.locale())} ${e.pack_version_id ?? "—"}</p>
            </div>
          </details>
        ` : l}
      </article>
    `;
  }
  renderWeight(e, t) {
    const s = It(e, t), a = Bd(s), r = {
      never: "manage.weightNever",
      less: "manage.weightLess",
      normal: "manage.weightNormal",
      more: "manage.weightMore"
    };
    return n`<label
      >${this.t(`manage.type.${t}`)}
      <select name=${`weight-${t}`}>
        ${Object.keys(Pt).map(
      (o) => n`<option value=${Pt[o]} ?selected=${o === a}>
            ${this.t(r[o])}
          </option>`
    )}
        ${a === null ? n`<option value=${s} selected>
              ${this.t("manage.weightCustom", {
      n: new Intl.NumberFormat(this.locale()).format(s)
    })}
            </option>` : l}
      </select>
    </label>`;
  }
  renderCreateTrack() {
    const e = this.createTrackPackId || this.packs[0]?.pack_version_id || "", t = this.sourceLanguages(e), s = t.includes(this.createTrackSource) ? this.createTrackSource : t[0] ?? "", a = this.studyLanguages(e).length > 0, r = this.targetLanguages(e, s);
    return n`
      <article class="card">
        <h2>${this.t("manage.createTrack")}</h2>
        ${this.packs.length === 0 ? n`<p>${this.t("manage.noPacks")}</p>` : n`
          <form class="form-grid" @submit=${(o) => {
      o.preventDefault();
      const c = new FormData(o.currentTarget);
      this.hass === void 0 || this.profile === void 0 || this.mutate(() => po(this.hass, {
        profile_id: this.profile.profile_id,
        name: String(c.get("name") ?? "").trim(),
        pack_version_id: String(c.get("pack") ?? ""),
        source_language: String(c.get("source") ?? "").trim(),
        ...Ha(c.get("target")),
        priority: Ba(!1, 1)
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
                  .value=${s}
                  required
                  @change=${(o) => {
      const c = o.currentTarget;
      c instanceof HTMLSelectElement && (this.createTrackSource = c.value);
    }}
                >
                  ${t.map((o) => n`
                    <option value=${o} ?selected=${o === s}>${kt(o, this.locale())}</option>
                  `)}
                </select>
              </label>
              ${a ? l : n`<label>${this.t("manage.targetLanguage")}
                <select name="target" required>
                  ${r.map((o) => n`
                    <option value=${o}>${kt(o, this.locale())}</option>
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
    this.hass !== void 0 && globalThis.confirm?.(`${this.t("manage.confirmDeleteTrack")} "${t}"?`) && await this.mutate(() => fo(this.hass, e), this.t("manage.trackDeleted"));
  }
  /** Reminder counts of a Track that has none of its own (ADR-0062). */
  defaultReminderCounts() {
    const e = Re(this.profile?.settings, "scheduler");
    return {
      learning_count: Number(e.default_learning_count ?? 0),
      quiz_count: Number(e.default_quiz_count ?? 0)
    };
  }
  planFrom(e) {
    const t = new FormData(e);
    return {
      max_new_per_day_cards: He(t.get("new"), 0, 0),
      max_reviews_per_day_cards: He(t.get("reviews"), 50, 1),
      max_notification_new_teasers: He(t.get("teasers"), 2, 0),
      target_date: String(t.get("date") ?? "").trim() || null,
      target_coverage: Us(t.get("coverage"), 1, 0.01, 1),
      target_retention: Us(t.get("retention"), 0.9, 0.01, 1)
    };
  }
  renderPlan(e) {
    const t = Re(e.settings, "learning_plan"), s = this.scopeKey(e.track_id, "plan"), a = Number(this.profile?.settings?.max_new_per_day_cards ?? 8), r = this.forecasts[e.track_id];
    return n`
      <div class="stack">
        <p class="muted">${this.t("manage.planHelp")}</p>
        ${F(`${s}:${this.formResetVersions[s] ?? 0}`, n`<form
          class="stack"
          data-save-scope=${s}
          @input=${() => this.markScopeDirty(s)}
          @change=${() => this.markScopeDirty(s)}
          @submit=${(o) => {
      if (o.preventDefault(), this.hass === void 0) return;
      const c = o.currentTarget;
      if (!this.validateScope(c)) return;
      const d = this.planFrom(c);
      this.loading = !0, this.errorMessage = "", Eo(this.hass, e.track_id, d).then((u) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: u }, this.forecastPlans = { ...this.forecastPlans, [e.track_id]: d };
      }).catch((u) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: void 0 }, this.errorMessage = `${this.t("manage.previewFailed")} ${wt(u)}`;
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
          <p class="scope-state ${this.saveFeedback[s] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(s)}</p>
          <div class="scope-actions ${this.isScopeDirty(s) ? "is-dirty" : ""}">
            <button
              class="primary"
              type="button"
              @click=${(o) => {
      const c = o.currentTarget.closest("form");
      c instanceof HTMLFormElement && this.savePlanScope(e, c);
    }}
              ?disabled=${!this.isScopeDirty(s) || this.submittingScope === s}
            >
              ${this.submittingScope === s ? this.t("form.saving") : this.t("form.save")}
            </button>
            <button
              type="button"
              ?disabled=${!this.isScopeDirty(s) || this.submittingScope === s}
              @click=${() => {
      this.forecasts = { ...this.forecasts, [e.track_id]: void 0 }, this.forecastPlans = { ...this.forecastPlans, [e.track_id]: void 0 }, this.cancelScope(s);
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
    const s = t.selected_cards === 0;
    return n`
      <div class=${t.warnings.length > 0 || s ? "warning" : "notice"}>
        <strong>${this.t("manage.forecast")}</strong>
        ${s ? n`<p>${this.t("manage.forecastZeroWarning")}</p>` : l}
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
          <button class="primary" @click=${() => this.applyPlan(e)} ?disabled=${s}>
            ${this.t("manage.applyPlan")}
          </button>
        </div>
      </div>
    `;
  }
  async applyPlan(e) {
    const t = this.forecastPlans[e.track_id];
    if (this.hass === void 0 || t === void 0) return;
    const s = this.scopeKey(e.track_id, "plan");
    await this.mutateScope(
      s,
      () => oa(this.hass, e.track_id, t),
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
      const s = this.packs.find((a) => a.pack_version_id === t.pack_version_id);
      return s === void 0 ? [] : this.packs.filter((a) => a.pack_id === s.pack_id && a.pack_version_id !== s.pack_version_id).map((a) => ({ track: t, current: s, pack: a }));
    });
    return n`
      <article class="card">
        <h2>${this.t("manage.packUpdates")}</h2>
        ${e.length === 0 ? n`<p>${this.t("manage.noPackUpdates")}</p>` : n`
          <ul class="rows">${e.map(({ track: t, current: s, pack: a }) => n`<li>
            <p>${G(t.name, this.locale())} ${a.name}, ${s.version} → ${a.version}</p>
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
        this.packDiff = await qo(this.hass, e.track_id, t.pack_version_id), this.packDiffTrack = e.track_id, this.packDiffTarget = t.pack_version_id;
      } catch (s) {
        this.errorMessage = wt(s);
      } finally {
        this.loading = !1;
      }
    }
  }
  async applyPackUpdate() {
    if (this.hass === void 0 || !this.packDiffTrack || !this.packDiffTarget) return;
    const e = this.packDiffTrack, t = this.packDiffTarget;
    await this.mutate(
      () => Co(this.hass, e, t),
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
      const s = new FormData(t.currentTarget), a = String(s.get("device") ?? "");
      !a || this.hass === void 0 || this.profile === void 0 || this.mutate(
        () => oo(this.hass, this.profile.profile_id, a),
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
      const s = this.targetScope(t.target_id);
      return F(`${s}:${this.formResetVersions[s] ?? 0}`, n`
              <form
                class="target-card"
                data-save-scope=${s}
                @input=${() => this.markScopeDirty(s)}
                @change=${() => this.markScopeDirty(s)}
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

                <p class="scope-state ${this.saveFeedback[s] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(s)}</p>
                <div class="scope-actions ${this.isScopeDirty(s) ? "is-dirty" : ""}">
                  <button
                    class="primary"
                    type="submit"
                    ?disabled=${!this.isScopeDirty(s) || this.submittingScope === s}
                  >
                    ${this.submittingScope === s ? this.t("form.saving") : this.t("form.save")}
                  </button>
                  <button
                    type="button"
                    ?disabled=${!this.isScopeDirty(s) || this.submittingScope === s}
                    @click=${() => this.cancelScope(s)}
                  >
                    ${this.t("form.cancel")}
                  </button>
                </div>
                <div class="actions">
                  <button
                    type="button"
                    @click=${() => {
        this.hass === void 0 || this.profile === void 0 || this.mutate(
          () => co(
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
    const e = this.profile?.settings ?? {}, t = Re(e, "quiet_hours"), s = Re(e, "scheduler"), a = Array.isArray(s.active_windows) ? s.active_windows : [], r = typeof a[0] == "object" && a[0] !== null ? a[0] : {}, o = this.profileSettingsScope();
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
        ${F(`${o}:${this.formResetVersions[o] ?? 0}`, n`<form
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
            ${Yr.map((c) => n`<option value=${c} ?selected=${c === fs(e)}>${this.t(`manage.readingAid.${c}`)}</option>`)}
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
Ri.styles = nn;
let A = Ri;
z([
  p({ attribute: !1 })
], A.prototype, "hass");
z([
  p({ attribute: !1 })
], A.prototype, "profile");
z([
  p({ attribute: !1 })
], A.prototype, "route");
z([
  h()
], A.prototype, "tracks");
z([
  h()
], A.prototype, "packs");
z([
  h()
], A.prototype, "notificationTargets");
z([
  h()
], A.prototype, "notificationCandidates");
z([
  h()
], A.prototype, "members");
z([
  h()
], A.prototype, "shareTargets");
z([
  h()
], A.prototype, "createTrackPackId");
z([
  h()
], A.prototype, "createTrackSource");
z([
  h()
], A.prototype, "forecasts");
z([
  h()
], A.prototype, "forecastPlans");
z([
  h()
], A.prototype, "packDiff");
z([
  h()
], A.prototype, "packDiffTrack");
z([
  h()
], A.prototype, "packDiffTarget");
z([
  h()
], A.prototype, "loading");
z([
  h()
], A.prototype, "errorMessage");
z([
  h()
], A.prototype, "notice");
z([
  h()
], A.prototype, "dirtyScopes");
z([
  h()
], A.prototype, "formResetVersions");
z([
  h()
], A.prototype, "submittingScope");
z([
  h()
], A.prototype, "saveFeedback");
globalThis.customElements !== void 0 && customElements.get("locklearn-management-view") === void 0 && customElements.define("locklearn-management-view", A);
var Yd = Object.defineProperty, Oe = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && Yd(e, t, a), a;
};
function ct(i) {
  if (i === null) return null;
  try {
    const e = new URL(i);
    return e.protocol === "https:" || e.protocol === "http:" ? e.href : null;
  } catch {
    return null;
  }
}
function Jd(i) {
  if (i < 1024) return `${i} B`;
  const e = ["KiB", "MiB", "GiB"];
  let t = i / 1024, s = 0;
  for (; t >= 1024 && s < e.length - 1; )
    t /= 1024, s += 1;
  return `${t.toFixed(t >= 10 ? 1 : 2)} ${e[s]}`;
}
const Zd = {
  error: "datasets.stateError",
  update_available: "datasets.stateUpdate",
  installed: "datasets.stateInstalled",
  available: "datasets.stateAvailable",
  unknown: "datasets.stateUnknown"
}, Mi = class Mi extends y {
  constructor() {
    super(...arguments), this.admin = !1, this.datasets = [], this.loading = !1, this.errorMessage = "", this.notice = "", this.bundled = [], this.attributionPages = {};
  }
  updated(e) {
    e.has("hass") && e.get("hass") === void 0 && this.load();
  }
  locale() {
    return ke(this.hass);
  }
  t(e) {
    return q(this.locale(), e);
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
          So(this.hass),
          _o(this.hass)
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
        this.datasets = await To(this.hass), this.notice = this.t("datasets.refreshed");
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
        const t = await Ao(this.hass, e.dataset_id, e.available_version);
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
    const s = this.attributionKey(e, t), a = this.attributionPages[s];
    if (a !== void 0) {
      this.attributionPages = {
        ...this.attributionPages,
        [s]: { ...a, expanded: !a.expanded }
      };
      return;
    }
    this.attributionPages = {
      ...this.attributionPages,
      [s]: { items: [], cursor: null, expanded: !0, loading: !0 }
    };
    try {
      const r = await na(this.hass, e, t);
      this.attributionPages = {
        ...this.attributionPages,
        [s]: { ...r, expanded: !0, loading: !1 }
      };
    } catch (r) {
      this.errorMessage = r instanceof Error ? r.message : String(r), this.attributionPages = {
        ...this.attributionPages,
        [s]: { items: [], cursor: null, expanded: !0, loading: !1 }
      };
    }
  }
  async loadMoreAttributions(e, t) {
    if (this.hass === void 0) return;
    const s = this.attributionKey(e, t), a = this.attributionPages[s];
    if (!(a === void 0 || a.cursor === null || a.loading)) {
      this.attributionPages = {
        ...this.attributionPages,
        [s]: { ...a, loading: !0 }
      };
      try {
        const r = await na(
          this.hass,
          e,
          t,
          a.cursor
        );
        this.attributionPages = {
          ...this.attributionPages,
          [s]: {
            items: [...a.items, ...r.items],
            cursor: r.cursor,
            expanded: !0,
            loading: !1
          }
        };
      } catch (r) {
        this.errorMessage = r instanceof Error ? r.message : String(r), this.attributionPages = {
          ...this.attributionPages,
          [s]: { ...a, loading: !1 }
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
    const t = ct(e.url), s = ct(e.license_url), a = e.picture_count !== void 0;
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
        ${s ? n`<a href=${s} target="_blank" rel="noopener noreferrer">${e.license_id}</a>` : e.license_id}
      </p>
    </article>`;
  }
  renderDataset(e) {
    const t = e.error !== null || e.stale_sources.length > 0, s = ct(e.release_url);
    return n`
      <article class="card">
        <h2>${e.name}</h2>
        ${e.private ? n`<p><ll-chip>${this.t("manage.privatePack")}</ll-chip></p>` : l}
        <p class="muted">
          ${this.t(Zd[e.state])}${e.installed_version === null ? l : n` · ${e.installed_version}`}
        </p>
        ${t ? n`<div class="warning" role="status">
              ${e.error ? n`<div>${e.error}</div>` : l}
              ${e.stale_sources.length > 0 ? n`<div>${G(this.t("datasets.stale"), this.locale())} ${e.stale_sources.join(", ")}</div>` : l}
            </div>` : l}
        ${e.changelog ? n`<h3>${this.t("datasets.changelog")}</h3><p>${e.changelog}</p>` : l}
        ${s ? n`<p><a href=${s} target="_blank" rel="noopener noreferrer">${this.t("datasets.release")}</a></p>` : l}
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
            <dt>${this.t("datasets.disk")}</dt><dd>${Jd(e.cache_bytes)}</dd>
            <dt>${this.t("datasets.builtAt")}</dt><dd>${this.day(e.built_at_utc)}</dd>
          </dl>
        </details>
        <h3>${this.t("datasets.sources")}</h3>
        ${e.sources.length === 0 ? n`<p class="muted">${this.t("datasets.noSources")}</p>` : n`<ul class="rows">${e.sources.map((a) => {
      const r = ct(a.homepage), o = this.attributionKey(e.dataset_id, a.source_id), c = this.attributionPages[o];
      return n`
                <li>
                  <strong>${a.name}</strong> — ${a.provider}
                  <div class="meta">${a.attribution_template}</div>
                  <div class="meta">
                    ${G(this.t("datasets.upstream"), this.locale())} ${a.upstream_version}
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
                ${ct(a.source_url) ? n`<a href=${ct(a.source_url)} target="_blank" rel="noopener noreferrer">${this.t("datasets.licensePage")}</a>` : l}
              </li>
            `)}</ul>`}
      </article>
    `;
  }
};
Mi.styles = nn;
let we = Mi;
Oe([
  p({ attribute: !1 })
], we.prototype, "hass");
Oe([
  p({ type: Boolean })
], we.prototype, "admin");
Oe([
  h()
], we.prototype, "datasets");
Oe([
  h()
], we.prototype, "loading");
Oe([
  h()
], we.prototype, "errorMessage");
Oe([
  h()
], we.prototype, "notice");
Oe([
  h()
], we.prototype, "bundled");
Oe([
  h()
], we.prototype, "attributionPages");
globalThis.customElements !== void 0 && customElements.get("locklearn-dataset-view") === void 0 && customElements.define("locklearn-dataset-view", we);
var Xd = Object.defineProperty, eh = Object.getOwnPropertyDescriptor, Ft = (i, e, t, s) => {
  for (var a = s > 1 ? void 0 : s ? eh(e, t) : e, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = (s ? o(e, t, a) : o(a)) || a);
  return s && a && Xd(e, t, a), a;
};
function th(i, e) {
  const t = Math.max(0, ...i), s = /* @__PURE__ */ new Set();
  return t > 0 && s.add(i.indexOf(t)), i.length <= 7 && (i[e] ?? 0) > 0 && s.add(e), s;
}
let at = class extends y {
  constructor() {
    super(...arguments), this.bars = [], this.label = "", this.main = 0, this.chosen = null;
  }
  willUpdate(i) {
    const e = i.get("bars");
    e !== void 0 && e.length !== this.bars.length && (this.chosen = null);
  }
  move(i, e) {
    const t = this.bars.length - 1, s = {
      ArrowLeft: Math.max(0, e - 1),
      ArrowRight: Math.min(t, e + 1),
      Home: 0,
      End: t
    }[i.key];
    s !== void 0 && (i.preventDefault(), this.chosen = s, this.renderRoot.querySelectorAll("button")[s]?.focus());
  }
  render() {
    const i = this.bars.map((a) => a.value), e = Math.max(1, ...i), t = th(i, this.main), s = this.chosen ?? this.main;
    return n`<div class="plot" role="group" aria-label=${this.label}>
        ${this.bars.map(
      (a, r) => n`<button
            type="button"
            aria-label=${a.description}
            aria-pressed=${r === s ? "true" : "false"}
            tabindex=${r === s ? 0 : -1}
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
      <p aria-hidden="true">${this.bars[s]?.description}</p>`;
  }
};
at.styles = b`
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
Ft([
  p({ attribute: !1 })
], at.prototype, "bars", 2);
Ft([
  p()
], at.prototype, "label", 2);
Ft([
  p({ type: Number })
], at.prototype, "main", 2);
Ft([
  h()
], at.prototype, "chosen", 2);
at = Ft([
  Ue("ll-bars")
], at);
const gi = 14, sh = 10;
function zs(i, e = "en") {
  return i === null ? "—" : new Intl.NumberFormat(e, { style: "percent", maximumFractionDigits: 0 }).format(i);
}
function ln(i, e = gi) {
  if (e <= 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const a = t.get(s.local_date);
    if (a === void 0) {
      t.set(s.local_date, { ...s });
      continue;
    }
    a.learning_exposures += s.learning_exposures, a.verified_retrievals += s.verified_retrievals, a.self_known += s.self_known, a.verified_correct += s.verified_correct, a.verified_wrong += s.verified_wrong, a.quiz_total += s.quiz_total, a.free_text_total += s.free_text_total, a.hints_used += s.hints_used, a.new_cards += s.new_cards, a.reviewed_cards += s.reviewed_cards, a.relearning_cards += s.relearning_cards, a.leech_cards += s.leech_cards, a.active_seconds += s.active_seconds;
  }
  return [...t.values()].sort((s, a) => s.local_date.localeCompare(a.local_date)).slice(-e).reverse();
}
function ih(i, e, t = gi) {
  const s = new Map(ln(i, i.length).map((r) => [r.local_date, r])), a = Date.parse(`${e}T00:00:00Z`);
  return Array.from({ length: t }, (r, o) => {
    const c = new Date(a - (t - 1 - o) * 864e5).toISOString().slice(0, 10), d = s.get(c);
    return {
      localDate: c,
      exposures: d?.learning_exposures ?? 0,
      verified: d?.verified_retrievals ?? 0
    };
  });
}
function Ht(i, e, t) {
  return new Intl.DateTimeFormat(e, { ...t, timeZone: "UTC" }).format(
    /* @__PURE__ */ new Date(`${i}T00:00:00Z`)
  );
}
const Ks = [
  "new",
  "learning",
  "review",
  "relearning",
  "leech"
];
function ah(i) {
  return Ks.reduce((e, t) => e + i[t], 0);
}
function Wa(i) {
  return i?.role === "owner" || i?.role === "editor";
}
function rh(i) {
  return [...new Map(i.map((e) => [e.track_id, e])).values()];
}
var nh = Object.defineProperty, ie = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && nh(e, t, a), a;
};
const oh = {
  new: "stats.stateNew",
  learning: "stats.stateLearning",
  review: "stats.stateReview",
  relearning: "stats.stateRelearning",
  leech: "stats.stateLeech"
}, Ka = 5, Pi = class Pi extends y {
  constructor() {
    super(...arguments), this.difficulties = [], this.course = "", this.tracks = [], this.selectedTrackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.mnemonicEdits = {}, this.busy = !1, this.allDifficulties = !1, this.allConfusions = !1, this.loadGeneration = 0, this.t = (e, t = {}) => L(q(this.locale(), e), t);
  }
  willUpdate(e) {
    e.has("course") && (this.selectedTrackId = this.course), !(!e.has("profile") || e.get("profile")?.profile_id === this.profile?.profile_id) && (this.stats = void 0, this.difficulties = [], this.tracks = [], this.selectedTrackId = this.course, this.mnemonicEdits = {}, this.errorMessage = "", this.notice = "", this.allDifficulties = !1, this.allConfusions = !1);
  }
  updated(e) {
    (e.has("hass") && e.get("hass") === void 0 || e.has("profile") || e.has("course")) && this.load();
  }
  locale() {
    return ke(this.hass);
  }
  /** French uses the singular for zero too. */
  count(e, t, s) {
    const a = new Intl.PluralRules(this.locale()).select(s) === "one";
    return this.t(a ? e : t, { n: this.number(s) });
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
    const t = this.hass, s = this.profile.profile_id;
    this.loading = !0, this.errorMessage = "";
    try {
      const a = (await fr(t, s)).filter(
        (u) => u.status === "active"
      );
      if (e !== this.loadGeneration) return;
      const r = a.some((u) => u.track_id === this.selectedTrackId) ? this.selectedTrackId : "", [o, c] = await Promise.all([
        ho(t, s, r || null),
        uo(t, s, r || null)
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = a, this.selectedTrackId = r, this.stats = o, this.difficulties = c;
      const d = { ...this.mnemonicEdits };
      for (const u of c)
        d[u.card_key] ??= u.annotations[0]?.note ?? "";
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
    if (!(this.busy || this.hass === void 0 || !Wa(this.profile))) {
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
    return t ? this.act(async (s, a) => {
      const r = e.annotations[0];
      r === void 0 ? await Tr(s, a, e.card_key, t) : await al(s, a, r.annotation_id, t), this.notice = this.t("stats.mnemonicSaved"), await this.load();
    }) : Promise.resolve();
  }
  startTargetedSession(e) {
    return this.act(async (t, s) => {
      const a = await nl(
        t,
        s,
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
    return globalThis.confirm?.(this.t("stats.reactivateConfirm")) ?? !0 ? this.act(async (t, s) => {
      await rl(t, s, e.track_id, e.card_key), this.notice = this.t("stats.reactivated"), await this.load();
    }) : Promise.resolve();
  }
  render() {
    return this.profile === void 0 ? l : n`
      <section class="stack" aria-busy=${this.loading ? "true" : "false"}>
        <header>
          <h1>${this.t("stats.title")}</h1>
          ${this.tracks.length < 2 || this.course !== "" ? l : n`<label class="field">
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
          ${e.due_forecast.every((s) => s.cards === 0) ? n`<p>${this.t("stats.forecastNone")}</p>` : n`<ll-bars
                .label=${this.t("stats.forecast")}
                .bars=${e.due_forecast.map((s) => ({
      tick: Ht(s.local_date, this.locale(), { weekday: "short" }),
      description: this.dayText(
        s.local_date,
        this.count("stats.cardOne", "stats.cardMany", s.cards)
      ),
      value: s.cards,
      text: this.number(s.cards)
    }))}
              ></ll-bars>`}
        </div>
      </div>
      <p class="muted">${this.t("stats.forecastExplain")}</p>
    </ll-card>`;
  }
  dayText(e, t) {
    const s = Ht(e, this.locale(), {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
    return this.t("stats.dayValue", { day: s, value: t });
  }
  renderAccuracy(e) {
    const { correct: t, partial: s = 0, total: a, accuracy: r } = e.recent_verified_accuracy;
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
        <p class="figure">${zs(r, this.locale())}</p>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p class="muted">${o}</p>
        ${s === 0 ? l : n`<p class="muted">${this.t("stats.partly", { n: s })}</p>`}
      </div>
      <ll-progress .value=${t} .max=${a} .label=${o}></ll-progress>
      ${a < sh ? n`<p class="muted">${this.t("stats.fewRecalls")}</p>` : l}
      <p class="muted">${this.t("stats.exposureExplain")}</p>
    </ll-card>`;
  }
  renderStates(e) {
    const t = ah(e.states);
    return t === 0 ? n`<ll-card>
        <h2>${this.t("stats.states")}</h2>
        <p class="muted">${this.t("stats.noCards")}</p>
      </ll-card>` : n`<ll-card>
      <h2>${this.count("stats.statesOne", "stats.statesMany", t)}</h2>
      <div class="states" aria-hidden="true">
        ${Ks.filter((s) => e.states[s] > 0).map(
      (s) => n`<i style="--share: ${e.states[s]}; --state: var(--ll-srs-${s})"></i>`
    )}
      </div>
      <ul class="legend">
        ${Ks.map(
      (s) => n`<li>
            <i style="--state: var(--ll-srs-${s})" aria-hidden="true"></i>
            <span>${this.t(oh[s])}</span>
            <b>${this.number(e.states[s])}</b>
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
    const t = ih(e.daily, e.local_date), s = t.some((d) => d.exposures > 0 || d.verified > 0), a = ln(e.daily), r = (d, u, g) => n`<div>
      <h3>${this.t(d)}</h3>
      <p class="muted chart-title">${this.t("stats.total", { n: this.number(u) })}</p>
      <ll-bars
        .label=${this.t(d)}
        .main=${t.length - 1}
        .bars=${t.map((m) => ({
      tick: Ht(m.localDate, "en", { day: "numeric" }),
      description: this.dayText(m.localDate, this.number(g(m))),
      value: g(m),
      text: this.number(g(m))
    }))}
      ></ll-bars>
    </div>`, o = t.reduce((d, u) => d + u.verified, 0), c = t.reduce((d, u) => d + u.exposures, 0);
    return n`<ll-card>
      <h2>${this.t("stats.recentActivity", { n: gi })}</h2>
      ${s ? n`<div class="activity">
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
                        ${Ht(d.local_date, this.locale(), {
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
    return e === null ? n`<span class="muted">${this.t("stats.removedText")}</span>` : se(e.text, e.language);
  }
  renderDifficulties() {
    const e = this.difficulties, t = this.allDifficulties ? e : e.slice(0, Ka), s = Wa(this.profile), a = rh(e), r = (o) => this.tracks.find((c) => c.track_id === o)?.name ?? "";
    return n`<ll-card>
      <h2>${this.t("stats.difficulties")}</h2>
      ${e.length === 0 ? n`<p class="muted">${this.t("stats.noDifficulties")}</p>` : n`
            ${s ? n`<div class="actions">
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
              ${t.map((o) => this.renderDifficulty(o, s))}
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
    const s = e.annotations[0]?.note;
    return n`<li>
      <p class="pair">
        <span class="word">${this.word(e.prompt)}</span>
        ${e.answer === null ? l : this.word(e.answer)}
      </p>
      <p class="muted">
        ${this.count("stats.missedOne", "stats.missedMany", e.verified_wrong_count)} ·
        ${this.count("stats.foundOne", "stats.foundMany", e.verified_correct_count)}
      </p>
      ${s ? n`<p>${s}</p>` : l}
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
                  >${this.t(s ? "stats.updateMnemonic" : "stats.createMnemonic")}</ll-button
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
    const t = this.allConfusions ? e.confusions : e.confusions.slice(0, Ka), s = (a, r) => this.word(a === null ? null : { text: a, language: r });
    return n`<ll-card>
      <h2>${this.t("stats.confusions")}</h2>
      <ul class="rows">
        ${t.map(
      (a) => n`<li>
            <p class="pair">
              <span class="word">${s(a.expected_text, a.expected_language)}</span>
              <span class="muted">${this.t("stats.confusedWith")}</span>
              <span class="word">${s(a.chosen_text, a.chosen_language)}</span>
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
    const t = e.calibration, s = e.latest_verified_retention, a = (r, o) => n`<dt>${this.t(r)}</dt>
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
      zs(t.later_verified_accuracy, this.locale())
    )}
        </dl>
        <h3>${this.t("stats.mastery")}</h3>
        <p class="muted">${this.t("stats.masteryExplain")}</p>
        <dl>
          ${a("stats.mastery", zs(e.mastery.value, this.locale()))}
          ${s === null ? l : a(
      "stats.latestRetention",
      this.t(s.retained ? "stats.retained" : "stats.notRetained")
    )}
        </dl>
      </div>
    </details>`;
  }
};
Pi.styles = [
  O,
  b`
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
let j = Pi;
ie([
  p({ attribute: !1 })
], j.prototype, "hass");
ie([
  p({ attribute: !1 })
], j.prototype, "profile");
ie([
  h()
], j.prototype, "stats");
ie([
  h()
], j.prototype, "difficulties");
ie([
  p()
], j.prototype, "course");
ie([
  h()
], j.prototype, "tracks");
ie([
  h()
], j.prototype, "selectedTrackId");
ie([
  h()
], j.prototype, "loading");
ie([
  h()
], j.prototype, "errorMessage");
ie([
  h()
], j.prototype, "notice");
ie([
  h()
], j.prototype, "mnemonicEdits");
ie([
  h()
], j.prototype, "busy");
ie([
  h()
], j.prototype, "allDifficulties");
ie([
  h()
], j.prototype, "allConfusions");
globalThis.customElements !== void 0 && customElements.get("locklearn-stats-view") === void 0 && customElements.define("locklearn-stats-view", j);
function lh(i, e) {
  const t = i.tracks.filter(
    (a) => St(a.last_session) || Qt(a.last_session)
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
      mode: St(t.last_session) ? "quiz" : "learn"
    };
  for (const [a, r] of [["review", "quiz"], ["learn", "learn"]]) {
    const [o] = ui(
      e.filter((c) => c[r].available_now > 0).map((c) => ({ track: c.track, availableNow: c[r].available_now }))
    );
    if (o !== void 0) return { kind: a, track: o.track, count: o.availableNow };
  }
  return { kind: "none", nextAtUtc: e.flatMap((a) => [a.quiz.next_available_at_utc, a.learn.next_available_at_utc]).filter((a) => a !== null).sort((a, r) => Date.parse(a) - Date.parse(r))[0] ?? null };
}
function ch(i) {
  const [e] = ui(
    i.filter((t) => t.learn.available_now > 0).map((t) => ({
      track: t.track,
      availableNow: Math.min(t.learn.new_cards, t.learn.remaining_new_quota)
    })).filter((t) => t.availableNow > 0)
  );
  return e === void 0 ? null : { track: e.track, atMost: e.availableNow };
}
var dh = Object.defineProperty, ft = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && dh(e, t, a), a;
};
const Ii = class Ii extends y {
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
    return ke(this.hass);
  }
  isChild() {
    return this.profile?.preset === "child";
  }
  t(e, t = {}) {
    let s = q(this.locale(), rs(e, this.isChild()));
    for (const [a, r] of Object.entries(t))
      s = s.replace(`{${a}}`, () => String(r));
    return s;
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
    const e = ++this.generation, { hass: t, dashboard: s } = this;
    if (!(t === void 0 || s === void 0))
      try {
        const a = s.profile.profile_id, r = await Promise.all(
          s.tracks.map(async (o) => {
            const [c, d] = await Promise.all([
              Je(t, a, o.track_id, "quiz"),
              Je(t, a, o.track_id, "learn")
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
      () => Et(this.hass, this.dashboard.profile.profile_id, e.track_id)
    );
  }
  run(e) {
    if (e.kind === "learn") {
      this.startLearning(e.track);
      return;
    }
    this.open(
      () => e.kind === "resume" ? re(this.hass, e.sessionId) : pt(
        this.hass,
        this.dashboard.profile.profile_id,
        e.track.track_id,
        void 0,
        en(this.profile)
      )
    );
  }
  /** Ends an unfinished session, so that Home can offer something else. */
  async stop(e) {
    if (!(this.busy || this.hass === void 0)) {
      this.busy = !0, this.errorMessage = "";
      try {
        await ai(this.hass, e), this.dispatchEvent(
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
        ${ns(this.profile) ? n`<ll-button variant="primary" @click=${() => ne("tracks")}>
              ${this.t("home.createTrack")}
            </ll-button>` : l}
      </div>
    </ll-card>`;
  }
  renderNow(e) {
    if (!ns(this.profile))
      return n`<p class="muted">${this.t("learn.readOnly")}</p>`;
    if (this.readiness === void 0)
      return n`<ll-card><p role="status">${this.t("home.checking")}</p></ll-card>`;
    const t = lh(e, this.readiness);
    if (t.kind === "none")
      return n`<ll-card>
        <div class="now">
          <h2>${this.t("home.done")}</h2>
          <p class="muted">
            ${t.nextAtUtc === null ? this.t("home.noNext") : this.t("home.next", { time: this.time(t.nextAtUtc) })}
          </p>
        </div>
      </ll-card>`;
    const s = t.kind === "review" ? ch(this.readiness) : null, a = t.kind === "resume" ? "home.resume" : t.count === 1 ? `home.${t.kind}One` : `home.${t.kind}`;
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
      ${s === null ? l : n`<div class="row">
            <p class="muted">
              ${this.t("home.alsoNewBody", { track: s.track.name, n: s.atMost })}
            </p>
            <ll-button ?disabled=${this.busy} @click=${() => this.startLearning(s.track)}>
              ${this.t("home.alsoNew")}
            </ll-button>
          </div>`}`;
  }
  /** Shown when the learning choices put writing forward (ADR-0062). */
  renderWriting() {
    return this.preference("guided_drawing") !== "featured" || !this.dashboard?.tracks.some((e) => e.has_drawing !== !1) ? l : n`<ll-card>
      <div class="row">
        <div>
          <h2>${this.t("draw.homeTitle")}</h2>
          <p class="muted">${this.t("draw.homeBody")}</p>
        </div>
        <ll-button @click=${() => ne("draw")}>${this.t("draw.homeAction")}</ll-button>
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
        <ll-button @click=${() => ne("play")}>${this.t("nav.play")}</ll-button>
      </div>
    </ll-card>`;
  }
  renderGoal({ streak: e }) {
    const { treated_due: t, target: s } = e.today, a = s === 0 ? this.t("home.goalNone") : this.t(t >= s ? "home.goalReached" : "home.goalProgress", { done: t, target: s });
    return n`<ll-card>
      <section class="goal" aria-labelledby="goal">
        <div class="row">
          <h2 id="goal">${this.t("home.goal")}</h2>
          ${e.days === 0 ? l : n`<ll-chip tone="active">
                ${this.t(e.days === 1 ? "home.streakOne" : "home.streak", { n: e.days })}
              </ll-chip>`}
        </div>
        ${s === 0 ? l : n`<ll-progress .value=${t} .max=${s} .label=${a}></ll-progress>`}
        <p>${a}</p>
        ${e.days === 0 && s > 0 ? n`<p class="muted">${this.t("home.streakNone")}</p>` : e.days > 0 && e.grace_days_used > 0 ? n`<p class="muted">${this.t("home.grace")}</p>` : l}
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
Ii.styles = [
  Dt,
  b`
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
let Ee = Ii;
ft([
  p({ attribute: !1 })
], Ee.prototype, "hass");
ft([
  p({ attribute: !1 })
], Ee.prototype, "profile");
ft([
  p({ attribute: !1 })
], Ee.prototype, "dashboard");
ft([
  h()
], Ee.prototype, "readiness");
ft([
  h()
], Ee.prototype, "busy");
ft([
  h()
], Ee.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-home-view") === void 0 && customElements.define("locklearn-home-view", Ee);
var hh = Object.defineProperty, fe = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && hh(e, t, a), a;
};
function Rs(i) {
  return typeof i == "object" && i !== null && "message" in i ? String(i.message) : String(i);
}
const Di = class Di extends y {
  constructor() {
    super(...arguments), this.mode = "overview", this.answers = {}, this.step = 0, this.only = null, this.replace = /* @__PURE__ */ new Set(), this.busy = !1, this.errorMessage = "", this.notice = "", this.generation = 0, this.focusHeading = !1, this.t = (e) => q(this.locale(), e);
  }
  locale() {
    return ke(this.hass);
  }
  wording(e) {
    return this.t(rs(e, this.data?.child ?? !1));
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
      const t = await eo(this.hass, this.profile.profile_id);
      e === this.generation && (this.data = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = Rs(t));
    }
  }
  showOverview() {
    this.mode = "overview", this.preview = void 0, this.only = null, this.step = 0, this.errorMessage = "";
  }
  ask(e) {
    this.answers = { ...this.data?.stored?.answers }, this.only = e, this.step = 0, this.mode = "ask", this.notice = "", this.errorMessage = "", this.focusHeading = !0;
  }
  asked() {
    return ad(this.data?.questions ?? [], this.answers, this.only);
  }
  setAnswer(e, t) {
    const s = { ...this.answers };
    t === void 0 || t === "" ? delete s[e] : s[e] = t, this.answers = s;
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
      const t = await to(
        this.hass,
        this.profile.profile_id,
        this.answers
      );
      if (e !== this.generation) return;
      this.preview = t, this.replace = /* @__PURE__ */ new Set(), this.mode = "review", this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = Rs(t));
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
      const t = await so(
        this.hass,
        this.profile.profile_id,
        this.preview.answers,
        [...this.replace]
      );
      if (this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 })), e !== this.generation) return;
      this.data = t, this.showOverview(), this.notice = this.t("orientation.applied"), this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = Rs(t));
    } finally {
      this.busy = !1;
    }
  }
  toggleReplace(e, t) {
    const s = new Set(this.replace);
    t ? s.add(e) : s.delete(e), this.replace = s;
  }
  openLevelTest() {
    this.dispatchEvent(
      new CustomEvent("locklearn-open-level-test", { bubbles: !0, composed: !0 })
    );
  }
  answerText(e, t) {
    const s = t[e.id];
    return s === void 0 ? this.t("orientation.skipped") : e.kind === "date" ? js(s, this.locale()) : this.wording(`orientation.a.${e.id}.${s}`);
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
      <ll-card>${Yt(e.questions, t.answers).map((s) => {
      const a = this.wording(`orientation.q.${s.id}`), r = Ss(e.settings, s.id).filter(
        (c) => c.used_now
      ), o = s.id in t.answers;
      return n`<div class="entry">
          <div class="row">
            <div>
              <h2>${a}</h2>
              <p class="answer">${this.answerText(s, t.answers)}</p>
            </div>
            ${this.canEdit() ? n`<ll-button variant="quiet" @click=${() => this.ask(s.id)}>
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
          ${s.id === "level" && this.canEdit() && ["basics", "comfortable"].includes(t.answers.level ?? "") ? n`<p class="muted">${this.wording("orientation.levelTestHelp")}</p>
                <div class="actions">
                  <ll-button @click=${() => this.openLevelTest()}>
                    ${this.t("orientation.levelTest")}
                  </ll-button>
                </div>` : l}
          ${s.id === "reminder_time" && (t.answers.reminder_time ?? "never") !== "never" ? n`<p class="muted">${this.t("orientation.reminderHelp")}</p>` : l}
        </div>`;
    })}</ll-card>
      ${this.renderSoon(
      this.settingsForLater(e.settings, e.questions, t.answers),
      (s) => n`<li>${this.describe(s, s.current)}</li>`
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
        ${js(t.date, this.locale())} ·
        ${t.days_remaining === 0 ? this.t("orientation.examPast") : this.t(t.days_remaining === 1 ? "orientation.examDay" : "orientation.examDays").replace("{n}", String(t.days_remaining))}
      </p>
      ${t.tracks.length === 0 ? l : n`<ul>
            ${t.tracks.map(
      (s) => n`<li>
                <strong>${s.name}</strong> :
                ${s.remaining_cards === 0 ? this.t("orientation.examReady") : this.t(s.feasible ? "orientation.examPace" : "orientation.examTooFast").replace("{needed}", String(s.required_new_per_day)).replace("{allowed}", String(s.allowed_new_per_day))}
              </li>`
    )}
          </ul>`}
    </ll-card>`;
  }
  renderQuestion() {
    const e = this.asked(), t = e[this.step];
    if (t === void 0) return l;
    const s = this.answers[t.id], a = this.wording(`orientation.q.${t.id}`);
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
            .value=${s ?? ""}
            @input=${(r) => this.setAnswer(t.id, r.target.value)}
          />` : n`<fieldset aria-labelledby="question">
            ${t.options.map(
      (r) => n`<label class="choice">
                <input
                  type="radio"
                  name=${t.id}
                  value=${r}
                  .checked=${r === s}
                  @change=${() => this.setAnswer(t.id, r)}
                />
                <span>${this.wording(`orientation.a.${t.id}.${r}`)}</span>
              </label>`
    )}
          </fieldset>`}
      <div class="actions">
        <ll-button
          variant="primary"
          ?disabled=${s === void 0 || this.busy}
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
    const t = this.data?.questions ?? [], s = (o) => Ss(e.settings, o.id).filter((c) => c.used_now), a = Yt(t, e.answers).filter(
      (o) => s(o).length > 0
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
            ${s(o).map((c) => this.renderPlanned(c))}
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
            @change=${(s) => this.toggleReplace(e.key, s.target.checked)}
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
  settingsForLater(e, t, s) {
    return Yt(t, s).flatMap((a) => Ss(e, a.id)).filter((a) => !a.used_now);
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
    return rd(e.key, t, this.t, this.locale());
  }
};
Di.styles = [
  Dt,
  b`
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
let ee = Di;
fe([
  p({ attribute: !1 })
], ee.prototype, "hass");
fe([
  p({ attribute: !1 })
], ee.prototype, "profile");
fe([
  h()
], ee.prototype, "data");
fe([
  h()
], ee.prototype, "mode");
fe([
  h()
], ee.prototype, "answers");
fe([
  h()
], ee.prototype, "step");
fe([
  h()
], ee.prototype, "only");
fe([
  h()
], ee.prototype, "preview");
fe([
  h()
], ee.prototype, "replace");
fe([
  h()
], ee.prototype, "busy");
fe([
  h()
], ee.prototype, "errorMessage");
fe([
  h()
], ee.prototype, "notice");
globalThis.customElements !== void 0 && customElements.get("locklearn-orientation-view") === void 0 && customElements.define("locklearn-orientation-view", ee);
const cn = [
  { route: "home", labelKey: "nav.home", icon: "home" },
  { route: "learn", labelKey: "nav.learn", icon: "learn" },
  { route: "quiz", labelKey: "nav.review", icon: "review" },
  { route: "play", labelKey: "nav.play", icon: "play" },
  { route: "stats", labelKey: "nav.progress", icon: "progress" }
], dn = [
  { route: "quiz", labelKey: "nav.quiz" },
  { route: "exam", labelKey: "nav.exam" },
  { route: "cases", labelKey: "nav.cases" },
  { route: "draw", labelKey: "nav.draw" }
], uh = [
  { route: "learn", labelKey: "nav.cards" },
  { route: "lessons", labelKey: "nav.lessons" }
], Va = [
  { route: "learning", labelKey: "nav.learning" },
  { route: "profiles", labelKey: "nav.profiles" },
  { route: "tracks", labelKey: "nav.tracks" },
  { route: "packs", labelKey: "nav.packs" },
  { route: "sources", labelKey: "nav.sources" }
], ph = [
  { route: "settings", labelKey: "nav.settings" }
];
function mh(i) {
  return i.length === 0 ? [] : cn;
}
function hn(i) {
  return i.length === 0 ? [] : i.some((e) => e.role === "owner") ? [...Va, ...ph] : Va;
}
function Jt(i) {
  return dn.some((e) => e.route === i) ? "quiz" : i === "lessons" ? "learn" : cn.some((e) => e.route === i) ? i : null;
}
function Wt(i, e) {
  return e.length === 0 ? !1 : Jt(i) !== null || hn(e).some((t) => t.route === i);
}
const un = ["auto", "light", "dark"], Vs = "locklearn:color-scheme";
function pn(i) {
  return un.find((e) => e === i) ?? "auto";
}
function gh() {
  try {
    return pn(globalThis.localStorage?.getItem(Vs));
  } catch {
    return "auto";
  }
}
function fh(i) {
  try {
    i === "auto" ? globalThis.localStorage?.removeItem(Vs) : globalThis.localStorage?.setItem(Vs, i);
  } catch {
  }
}
function Ga(i, e) {
  e === "auto" ? delete i.dataset.scheme : i.dataset.scheme = e;
}
const Gs = (i) => `locklearn:course:${i}`;
function vh(i) {
  try {
    return globalThis.localStorage?.getItem(Gs(i)) ?? "";
  } catch {
    return "";
  }
}
function bh(i, e) {
  try {
    e === "" ? globalThis.localStorage?.removeItem(Gs(i)) : globalThis.localStorage?.setItem(Gs(i), e);
  } catch {
  }
}
function Zt(i, e) {
  const t = i?.tracks ?? [];
  return t.length < 2 ? void 0 : t.find((s) => s.track_id === e);
}
function Qa(i, e) {
  const t = Zt(i, e);
  return i === void 0 || t === void 0 ? i : { ...i, tracks: [t] };
}
function yh(i, e) {
  return e === void 0 || e.kioskMode === !0 ? !1 : i === !0 || e.dockedSidebar === "always_hidden";
}
function $h(i) {
  i.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 }));
}
const _t = {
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
}, Ya = {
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
function Ms(i, e) {
  const t = Object.entries(e).map(([s, a]) => `--ll-${s}: ${a};`);
  return Js(`color-scheme: ${i}; ${t.join(" ")}`);
}
const wh = b`
  :host {
    ${Ms("light", _t)}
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
      ${Ms("dark", Ya)}
    }
  }

  :host([data-scheme="dark"]) {
    ${Ms("dark", Ya)}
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
function kh(i) {
  return {
    mine: i.filter((e) => e.role === "owner"),
    shared: i.filter((e) => e.role !== "owner")
  };
}
function Ja(i, e) {
  const t = e.personal_profile?.profile_id;
  if (t !== void 0 && i.some((a) => a.profile_id === t))
    return t;
  const s = i.find((a) => a.role === "owner");
  return s !== void 0 ? s.profile_id : i[0]?.profile_id ?? null;
}
function _h(i) {
  if (i === void 0) return { kind: "define" };
  const e = typeof i.locklearnFrontendProtocol == "number" ? i.locklearnFrontendProtocol : null;
  return e === Ie ? { kind: "reuse" } : {
    kind: "reload",
    existingProtocol: e,
    frontendProtocol: Ie
  };
}
function xh(i, e, t) {
  return !i && e && t;
}
const Sh = 600;
class Th {
  constructor() {
    this.pending = 0, this.generation = 0, this.tracked = /* @__PURE__ */ new WeakMap();
  }
  /** The same connection, with its commands counted. One result per `hass` object. */
  track(e) {
    if (e === void 0) return;
    let t = this.tracked.get(e);
    return t === void 0 && (t = Object.create(e, {
      callWS: {
        value: async (s) => {
          this.pending += 1;
          try {
            return await e.callWS(s);
          } finally {
            this.pending -= 1;
          }
        }
      }
    }), this.tracked.set(e, t)), t;
  }
  /** Calls `done` once nothing is awaited any more; a later call replaces this one. */
  wait(e, t = Ah, s = () => performance.now()) {
    const a = ++this.generation, r = s() + Sh;
    let o = 0;
    const c = () => {
      a === this.generation && (o = this.pending === 0 ? o + 1 : 0, o >= 2 || s() >= r ? e() : t(c));
    };
    t(c);
  }
}
function Ah(i) {
  typeof requestAnimationFrame > "u" || document.hidden ? setTimeout(i, 16) : requestAnimationFrame(i);
}
var qh = Object.defineProperty, S = (i, e, t, s) => {
  for (var a = void 0, r = i.length - 1, o; r >= 0; r--)
    (o = i[r]) && (a = o(e, t, a) || a);
  return a && qh(e, t, a), a;
};
const Za = 960, Xa = 1240, er = "locklearn-hard-reload-required";
async function Ch(i, e) {
  let t;
  try {
    return await Promise.race([
      i,
      new Promise((s, a) => {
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
const ls = class ls extends y {
  constructor() {
    super(...arguments), this.status = "loading", this.activeRoute = ks(
      globalThis.location?.pathname ?? "/locklearn"
    ), this.profiles = [], this.selectedProfileId = null, this.course = "", this.dashboardLoading = !1, this.dashboardError = "", this.errorMessage = "", this.managementDirty = !1, this.navigationSaving = !1, this.loadFailures = 0, this.diagnosticNotice = "", this.narrow = !1, this.wide = !1, this.roomy = !1, this.manageOpen = !1, this.levelTest = !1, this.sessionActive = !1, this.schemePreference = gh(), this.online = globalThis.navigator?.onLine ?? !0, this.settling = !1, this.settler = new Th(), this.loadGeneration = 0, this.dashboardGeneration = 0, this.initialLoadStarted = !1, this.sizeObserver = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(([e]) => {
      this.wide = e.contentRect.width >= Za, this.roomy = e.contentRect.width >= Xa;
    }), this.handlePopState = () => {
      const e = ks(globalThis.location?.pathname ?? "/locklearn"), t = Wt(e, this.profiles) ? e : "home";
      if (this.managementDirty && t !== this.activeRoute) {
        this.pendingNavigation = { kind: "route", route: t }, globalThis.history?.replaceState({}, "", Qr(this.activeRoute)), this.requestUpdate();
        return;
      }
      this.levelTest = !1, t === "home" && this.activeRoute !== "home" && this.loadDashboard(), this.activeRoute = t;
    }, this.handleBeforeUnload = (e) => {
      this.managementDirty && (e.preventDefault(), e.returnValue = "");
    }, this.selectScheme = (e) => {
      this.schemePreference = pn(e.target.value), fh(this.schemePreference), Ga(this, this.schemePreference);
    }, this.handleConnectivity = () => {
      this.online = globalThis.navigator?.onLine ?? !0;
    }, this.openLevelTest = () => {
      this.selectRoute("learn"), this.levelTest = !0;
    };
  }
  connectedCallback() {
    super.connectedCallback(), Wn(), this.scrollRestoration = globalThis.history?.scrollRestoration, this.scrollRestoration !== void 0 && (globalThis.history.scrollRestoration = "manual");
    const { width: e } = this.getBoundingClientRect();
    this.wide = e >= Za, this.roomy = e >= Xa, this.sizeObserver?.observe(this), Ga(this, this.schemePreference), globalThis.addEventListener?.("popstate", this.handlePopState), globalThis.addEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.addEventListener?.("online", this.handleConnectivity), globalThis.addEventListener?.("offline", this.handleConnectivity);
  }
  disconnectedCallback() {
    this.scrollRestoration !== void 0 && (globalThis.history.scrollRestoration = this.scrollRestoration), globalThis.removeEventListener?.("popstate", this.handlePopState), globalThis.removeEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.removeEventListener?.("online", this.handleConnectivity), globalThis.removeEventListener?.("offline", this.handleConnectivity), this.sizeObserver?.disconnect(), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("hass") && On(this.hass), e.has("activeRoute") && (this.sessionActive = !1), e.has("selectedProfileId") && (this.course = vh(this.selectedProfileId ?? "")), (e.has("dashboard") || e.has("course") || e.has("selectedProfileId")) && (this.shown = Qa(this.dashboard, this.course)), this.status === "ready" && ["status", "activeRoute", "selectedProfileId"].some((t) => e.has(t)) && (this.settling = !0, this.settler.wait(() => this.settling = !1));
  }
  updated(e) {
    (e.has("activeRoute") && e.get("activeRoute") !== void 0 || e.has("sessionActive") && e.get("sessionActive") !== void 0) && ve(this), xh(
      this.initialLoadStarted,
      e.has("hass"),
      this.hass !== void 0
    ) && (this.initialLoadStarted = !0, this.load());
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return ze(e);
  }
  t(e) {
    return q(this.locale(), e);
  }
  async load() {
    if (this.hass === void 0) return;
    const e = ++this.loadGeneration;
    this.status = "loading", this.errorMessage = "";
    try {
      const { bootstrapState: t, profiles: s } = await Ch((async () => {
        const r = await Zn(this.hass), o = await sa(this.hass);
        return { bootstrapState: r, profiles: o };
      })(), 1e4);
      if (e !== this.loadGeneration) return;
      this.bootstrapState = t, this.profiles = s, this.selectedProfileId = Ja(s, t);
      const a = ks(globalThis.location?.pathname ?? t.panel_path);
      this.activeRoute = Wt(a, s) ? a : "home", this.status = "ready", this.loadFailures = 0, this.diagnosticNotice = "", this.loadDashboard();
    } catch (t) {
      if (e !== this.loadGeneration) return;
      if (t instanceof gr) {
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
    if (!(!Wt(e, this.profiles) || e === this.activeRoute)) {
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
    const s = t.value;
    if (!(!this.profiles.some((a) => a.profile_id === s) || s === this.selectedProfileId)) {
      if (this.managementDirty) {
        this.pendingNavigation = { kind: "profile", profileId: s }, this.requestUpdate();
        return;
      }
      this.applyNavigation({ kind: "profile", profileId: s });
    }
  }
  setCourse(e) {
    this.course = e, this.selectedProfileId !== null && bh(this.selectedProfileId, e);
    const t = Qa(this.dashboard, e)?.tracks ?? [];
    this.activeRoute === "lessons" && !t.some((s) => s.has_lessons === !0) && this.selectRoute("learn"), this.activeRoute === "draw" && !t.some((s) => s.has_drawing !== !1) && this.selectRoute("quiz"), this.activeRoute === "cases" && !t.some((s) => s.has_cases === !0) && this.selectRoute("quiz");
  }
  applyNavigation(e) {
    if (this.levelTest = !1, e.kind === "route") {
      this.activeRoute = e.route, ne(e.route);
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
    const e = this.profiles.find((s) => s.profile_id === this.selectedProfileId);
    if (e === void 0 || !nd(e) || this.isInviteDismissed(e.profile_id))
      return l;
    const t = e.preset === "child";
    return n`<ll-card class="invite">
      <h2>${this.t(rs("orientation.inviteTitle", t))}</h2>
      <p>${this.t(rs("orientation.intro", t))}</p>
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
    t.track_id && t.track_id !== (Zt(this.dashboard, this.course)?.track_id ?? t.track_id) && this.setCourse(t.track_id), this.handoffSession = t;
    const s = ["quiz", "calibration"].includes(t.type) ? "quiz" : "learn";
    this.activeRoute = s, ne(s);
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
        const e = await sa(this.hass), t = this.selectedProfileId;
        this.profiles = e, this.selectedProfileId = t !== null && e.some((s) => s.profile_id === t) ? t : this.bootstrapState === void 0 ? e[0]?.profile_id ?? null : Ja(e, this.bootstrapState), Wt(this.activeRoute, e) || (this.activeRoute = "home", ne("home")), await this.loadDashboard();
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
      const t = await Uo(this.settler.track(this.hass), this.selectedProfileId);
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
      `LockLearn frontend protocol: ${Ie}`,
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
              frontend protocol ${Ie} · backend protocol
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
    const t = mh(this.profiles), s = t.length === 0 ? l : n`<ll-nav
          ?wide=${this.wide}
          .label=${this.t("nav.main")}
          .current=${Jt(this.activeRoute) ?? ""}
          .items=${t.map((o) => ({
      id: o.route,
      label: this.t(o.labelKey),
      icon: R[o.icon]
    }))}
          @ll-navigate=${(o) => this.selectRoute(o.detail.id)}
        ></ll-nav>`, a = this.renderCourseSelect(), r = this.wide && (this.roomy || a === l);
    return n`
      <div class="shell ${this.wide ? "wide" : "narrow"} ${this.sessionActive ? "in-session" : ""}">
        <header>
          ${yh(this.narrow, this.hass) ? n`<button
                class="bar-button"
                aria-label=${this.t("nav.haMenu")}
                @click=${() => $h(this)}
              >
                ${R.menu}
              </button>` : l}
          ${r ? n`<div class="brand">${this.t("app.title")}</div>` : l}
          ${this.wide ? s : l}
          ${this.renderProfileSelect()}${a}
          <button
            class="bar-button"
            aria-haspopup="dialog"
            aria-label=${this.t("nav.manage")}
            @click=${() => this.manageOpen = !0}
          >
            ${R.manage}${r ? n`<span>${this.t("nav.manage")}</span>` : l}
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
      (o) => o.profile_id === this.selectedProfileId
    )}
                    .dashboard=${this.shown}
                    .externalSession=${this.handoffSession}
                    .levelTest=${this.levelTest}
                    @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                    @locklearn-open-session=${this.openTargetedSession}
                  ></locklearn-learn-view>` : this.activeRoute === "lessons" ? n`<locklearn-lesson-view
                      .hass=${e}
                      .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                      .dashboard=${this.shown}
                      @locklearn-open-session=${this.openTargetedSession}
                    ></locklearn-lesson-view>` : this.activeRoute === "cases" ? n`<locklearn-case-view
                      .hass=${e}
                      .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                      .dashboard=${this.shown}
                    ></locklearn-case-view>` : this.activeRoute === "quiz" ? n`<locklearn-quiz-view
                      .hass=${e}
                      .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                      .dashboard=${this.shown}
                      .externalSession=${this.handoffSession}
                      @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                      @locklearn-open-session=${this.openTargetedSession}
                    ></locklearn-quiz-view>` : this.activeRoute === "exam" ? n`<locklearn-paper-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.shown}
                      >
                        <locklearn-exam-view
                          .hass=${e}
                          .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                          .dashboard=${this.shown}
                        ></locklearn-exam-view>
                      </locklearn-paper-view>` : this.activeRoute === "draw" ? n`<locklearn-draw-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.shown}
                      ></locklearn-draw-view>` : this.activeRoute === "stats" ? n`<locklearn-stats-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
    )}
                        .course=${Zt(this.dashboard, this.course)?.track_id ?? ""}
                        @locklearn-open-session=${this.openTargetedSession}
                      ></locklearn-stats-view>` : this.activeRoute === "learning" ? n`<locklearn-orientation-view
                        .hass=${e}
                        .profile=${this.profiles.find(
      (o) => o.profile_id === this.selectedProfileId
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
      (o) => o.profile_id === this.selectedProfileId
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
      (o) => o.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.shown}
                        @locklearn-open-session=${this.openTargetedSession}
                      ></locklearn-play-view>`}
        </main>
        ${this.wide || this.sessionActive ? l : s}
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
      .dashboard=${this.shown}
      @locklearn-open-session=${this.openTargetedSession}
      >${this.renderOrientationInvite()}</locklearn-home-view
    >`;
  }
  renderState(e) {
    return n`<main><section class="state-card"><p>${e}</p></section></main>`;
  }
  renderProfileSelect() {
    if (this.profiles.length === 0) return l;
    const e = kh(this.profiles), t = (s, a) => s.length === 0 ? l : n`<optgroup label=${a}>
            ${s.map(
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
  /** One Track, or all: only where it changes something, and never during a session. */
  renderCourseSelect() {
    const e = this.dashboard?.tracks ?? [];
    if (e.length < 2 || this.sessionActive || this.dashboard?.profile.profile_id !== this.selectedProfileId || Jt(this.activeRoute) === null)
      return l;
    const t = Zt(this.dashboard, this.course)?.track_id ?? "";
    return n`<select
      class="profile-select course-select"
      aria-label=${this.t("course.select")}
      @change=${(s) => this.setCourse(s.currentTarget.value)}
    >
      <option value="" ?selected=${t === ""}>${this.t("course.all")}</option>
      ${e.map(
      (s) => n`<option value=${s.track_id} ?selected=${s.track_id === t}>
          ${s.name}
        </option>`
    )}
    </select>`;
  }
  renderReviewModes() {
    if (this.profiles.length === 0 || this.sessionActive) return l;
    const e = Jt(this.activeRoute), t = this.shown?.tracks.some((o) => o.has_lessons === !0) ?? !1, s = this.shown?.tracks.some((o) => o.has_cases === !0) ?? !1, a = this.shown?.tracks.some((o) => o.has_drawing !== !1) ?? !0, r = e === "quiz" ? dn.filter(
      (o) => (o.route !== "cases" || s) && (o.route !== "draw" || a)
    ) : e === "learn" && t ? uh : [];
    return r.length === 0 ? l : n`<nav
      class="review-modes"
      aria-label=${this.t(e === "quiz" ? "nav.reviewModes" : "nav.learnModes")}
    >
      ${r.map((o) => this.renderRouteButton(o))}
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
        ${hn(this.profiles).map(
      (e) => n`<li>${this.renderRouteButton(e)}</li>`
    )}
      </ul>
      <label class="scheme-choice">
        <span>${this.t("scheme.label")}</span>
        <select @change=${this.selectScheme}>
          ${un.map(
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
ls.locklearnFrontendProtocol = Ie, ls.styles = b`
    ${wh}
    ${Dt}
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

    .wide .profile-select {
      padding-inline: 8px 18px;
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
      flex-wrap: wrap;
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
let _ = ls;
S([
  p({ attribute: !1 })
], _.prototype, "hass");
S([
  p({ attribute: !1 })
], _.prototype, "activateUpdate");
S([
  h()
], _.prototype, "status");
S([
  h()
], _.prototype, "activeRoute");
S([
  h()
], _.prototype, "bootstrapState");
S([
  h()
], _.prototype, "profiles");
S([
  h()
], _.prototype, "selectedProfileId");
S([
  h()
], _.prototype, "dashboard");
S([
  h()
], _.prototype, "course");
S([
  h()
], _.prototype, "dashboardLoading");
S([
  h()
], _.prototype, "dashboardError");
S([
  h()
], _.prototype, "errorMessage");
S([
  h()
], _.prototype, "handoffSession");
S([
  h()
], _.prototype, "managementDirty");
S([
  h()
], _.prototype, "pendingNavigation");
S([
  h()
], _.prototype, "navigationSaving");
S([
  h()
], _.prototype, "loadFailures");
S([
  h()
], _.prototype, "diagnosticNotice");
S([
  p({ type: Boolean })
], _.prototype, "narrow");
S([
  h()
], _.prototype, "wide");
S([
  h()
], _.prototype, "roomy");
S([
  h()
], _.prototype, "manageOpen");
S([
  h()
], _.prototype, "levelTest");
S([
  h()
], _.prototype, "sessionActive");
S([
  h()
], _.prototype, "schemePreference");
S([
  h()
], _.prototype, "online");
S([
  h()
], _.prototype, "settling");
function Eh(i) {
  if (typeof document > "u" || document.getElementById(er) !== null) return;
  const e = document.createElement("div");
  e.id = er, e.setAttribute("role", "alert"), e.style.cssText = `position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:${_t.ground};color:${_t.text};color-scheme:light;font-family:system-ui,sans-serif`;
  const t = document.createElement("div");
  t.style.cssText = `max-width:680px;padding:24px;border:1px solid ${_t.line};border-radius:18px;background:${_t.surface}`;
  const s = document.createElement("h1");
  s.textContent = "LockLearn was updated";
  const a = document.createElement("p");
  a.textContent = "An older LockLearn panel is still loaded in this browser. Perform a full browser reload before continuing.";
  const r = document.createElement("p");
  r.textContent = `loaded protocol ${i ?? "unknown"} · current protocol ${Ie}`;
  const o = document.createElement("button");
  o.textContent = "Reload now", o.addEventListener("click", () => globalThis.location?.reload()), t.append(s, a, r, o), e.append(t), document.body.append(e);
}
const Uh = customElements.get(
  "locklearn-panel"
), Ps = _h(Uh);
Ps.kind === "define" ? customElements.define("locklearn-panel", _) : Ps.kind === "reload" && Eh(Ps.existingProtocol);
export {
  _ as LockLearnPanel
};
