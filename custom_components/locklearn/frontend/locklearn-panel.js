const Ne = globalThis, ft = Ne.ShadowRoot && (Ne.ShadyCSS === void 0 || Ne.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, vt = /* @__PURE__ */ Symbol(), Dt = /* @__PURE__ */ new WeakMap();
let gi = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== vt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (ft && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Dt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Dt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const bt = (s) => new gi(typeof s == "string" ? s : s + "", void 0, vt), S = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, a, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + s[n + 1], s[0]);
  return new gi(t, s, vt);
}, Qi = (s, e) => {
  if (ft) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), a = Ne.litNonce;
    a !== void 0 && i.setAttribute("nonce", a), i.textContent = t.cssText, s.appendChild(i);
  }
}, Lt = ft ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return bt(t);
})(s) : s;
const { is: Yi, defineProperty: Zi, getOwnPropertyDescriptor: Ji, getOwnPropertyNames: Xi, getOwnPropertySymbols: es, getPrototypeOf: ts } = Object, Ve = globalThis, It = Ve.trustedTypes, is = It ? It.emptyScript : "", ss = Ve.reactiveElementPolyfillSupport, ke = (s, e) => s, De = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? is : null;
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
} }, yt = (s, e) => !Yi(s, e), Ot = { attribute: !0, type: String, converter: De, reflect: !1, useDefault: !1, hasChanged: yt };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), Ve.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let ce = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Ot) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), a = this.getPropertyDescriptor(e, i, t);
      a !== void 0 && Zi(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: a, set: n } = Ji(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: a, set(o) {
      const u = a?.call(this);
      n?.call(this, o), this.requestUpdate(e, u, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ot;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ke("elementProperties"))) return;
    const e = ts(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ke("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ke("properties"))) {
      const t = this.properties, i = [...Xi(t), ...es(t)];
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
      for (const a of i) t.unshift(Lt(a));
    } else e !== void 0 && t.push(Lt(e));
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
    return Qi(e, this.constructor.elementStyles), e;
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
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : De).toAttribute(t, i.type);
      this._$Em = e, n == null ? this.removeAttribute(a) : this.setAttribute(a, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, a = i._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const n = i.getPropertyOptions(a), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : De;
      this._$Em = a;
      const u = o.fromAttribute(t, n.type);
      this[a] = u ?? this._$Ej?.get(a) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, a = !1, n) {
    if (e !== void 0) {
      const o = this.constructor;
      if (a === !1 && (n = this[e]), i ??= o.getPropertyOptions(e), !((i.hasChanged ?? yt)(n, t) || i.useDefault && i.reflect && n === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: a, wrapped: n }, o) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), a === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        for (const [a, n] of this._$Ep) this[a] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [a, n] of i) {
        const { wrapped: o } = n, u = this[a];
        o !== !0 || this._$AL.has(a) || u === void 0 || this.C(a, void 0, n, u);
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
ce.elementStyles = [], ce.shadowRootOptions = { mode: "open" }, ce[ke("elementProperties")] = /* @__PURE__ */ new Map(), ce[ke("finalized")] = /* @__PURE__ */ new Map(), ss?.({ ReactiveElement: ce }), (Ve.reactiveElementVersions ??= []).push("2.1.2");
const $t = globalThis, Ut = (s) => s, Le = $t.trustedTypes, Ht = Le ? Le.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, fi = "$lit$", V = `lit$${Math.random().toFixed(9).slice(2)}$`, vi = "?" + V, as = `<${vi}>`, te = document, _e = () => te.createComment(""), xe = (s) => s === null || typeof s != "object" && typeof s != "function", wt = Array.isArray, rs = (s) => wt(s) || typeof s?.[Symbol.iterator] == "function", Ye = `[ 	
\f\r]`, be = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, jt = /-->/g, Ft = />/g, Y = RegExp(`>|${Ye}(?:([^\\s"'>=/]+)(${Ye}*=${Ye}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Bt = /'/g, Wt = /"/g, bi = /^(?:script|style|textarea|title)$/i, yi = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), r = yi(1), H = yi(2), he = /* @__PURE__ */ Symbol.for("lit-noChange"), l = /* @__PURE__ */ Symbol.for("lit-nothing"), Vt = /* @__PURE__ */ new WeakMap(), ee = te.createTreeWalker(te, 129);
function $i(s, e) {
  if (!wt(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ht !== void 0 ? Ht.createHTML(e) : e;
}
const ns = (s, e) => {
  const t = s.length - 1, i = [];
  let a, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = be;
  for (let u = 0; u < t; u++) {
    const d = s[u];
    let p, v, m = -1, A = 0;
    for (; A < d.length && (o.lastIndex = A, v = o.exec(d), v !== null); ) A = o.lastIndex, o === be ? v[1] === "!--" ? o = jt : v[1] !== void 0 ? o = Ft : v[2] !== void 0 ? (bi.test(v[2]) && (a = RegExp("</" + v[2], "g")), o = Y) : v[3] !== void 0 && (o = Y) : o === Y ? v[0] === ">" ? (o = a ?? be, m = -1) : v[1] === void 0 ? m = -2 : (m = o.lastIndex - v[2].length, p = v[1], o = v[3] === void 0 ? Y : v[3] === '"' ? Wt : Bt) : o === Wt || o === Bt ? o = Y : o === jt || o === Ft ? o = be : (o = Y, a = void 0);
    const D = o === Y && s[u + 1].startsWith("/>") ? " " : "";
    n += o === be ? d + as : m >= 0 ? (i.push(p), d.slice(0, m) + fi + d.slice(m) + V + D) : d + V + (m === -2 ? u : D);
  }
  return [$i(s, n + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class Se {
  constructor({ strings: e, _$litType$: t }, i) {
    let a;
    this.parts = [];
    let n = 0, o = 0;
    const u = e.length - 1, d = this.parts, [p, v] = ns(e, t);
    if (this.el = Se.createElement(p, i), ee.currentNode = this.el.content, t === 2 || t === 3) {
      const m = this.el.content.firstChild;
      m.replaceWith(...m.childNodes);
    }
    for (; (a = ee.nextNode()) !== null && d.length < u; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const m of a.getAttributeNames()) if (m.endsWith(fi)) {
          const A = v[o++], D = a.getAttribute(m).split(V), Ce = /([.?@])?(.*)/.exec(A);
          d.push({ type: 1, index: n, name: Ce[2], strings: D, ctor: Ce[1] === "." ? ls : Ce[1] === "?" ? cs : Ce[1] === "@" ? ds : Ke }), a.removeAttribute(m);
        } else m.startsWith(V) && (d.push({ type: 6, index: n }), a.removeAttribute(m));
        if (bi.test(a.tagName)) {
          const m = a.textContent.split(V), A = m.length - 1;
          if (A > 0) {
            a.textContent = Le ? Le.emptyScript : "";
            for (let D = 0; D < A; D++) a.append(m[D], _e()), ee.nextNode(), d.push({ type: 2, index: ++n });
            a.append(m[A], _e());
          }
        }
      } else if (a.nodeType === 8) if (a.data === vi) d.push({ type: 2, index: n });
      else {
        let m = -1;
        for (; (m = a.data.indexOf(V, m + 1)) !== -1; ) d.push({ type: 7, index: n }), m += V.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = te.createElement("template");
    return i.innerHTML = e, i;
  }
}
function pe(s, e, t = s, i) {
  if (e === he) return e;
  let a = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const n = xe(e) ? void 0 : e._$litDirective$;
  return a?.constructor !== n && (a?._$AO?.(!1), n === void 0 ? a = void 0 : (a = new n(s), a._$AT(s, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = a : t._$Cl = a), a !== void 0 && (e = pe(s, a._$AS(s, e.values), a, i)), e;
}
class os {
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
    const { el: { content: t }, parts: i } = this._$AD, a = (e?.creationScope ?? te).importNode(t, !0);
    ee.currentNode = a;
    let n = ee.nextNode(), o = 0, u = 0, d = i[0];
    for (; d !== void 0; ) {
      if (o === d.index) {
        let p;
        d.type === 2 ? p = new qe(n, n.nextSibling, this, e) : d.type === 1 ? p = new d.ctor(n, d.name, d.strings, this, e) : d.type === 6 && (p = new us(n, this, e)), this._$AV.push(p), d = i[++u];
      }
      o !== d?.index && (n = ee.nextNode(), o++);
    }
    return ee.currentNode = te, a;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class qe {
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
    e = pe(this, e, t), xe(e) ? e === l || e == null || e === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : e !== this._$AH && e !== he && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : rs(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== l && xe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(te.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, a = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = Se.createElement($i(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === a) this._$AH.p(t);
    else {
      const n = new os(a, this), o = n.u(this.options);
      n.p(t), this.T(o), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = Vt.get(e.strings);
    return t === void 0 && Vt.set(e.strings, t = new Se(e)), t;
  }
  k(e) {
    wt(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, a = 0;
    for (const n of e) a === t.length ? t.push(i = new qe(this.O(_e()), this.O(_e()), this, this.options)) : i = t[a], i._$AI(n), a++;
    a < t.length && (this._$AR(i && i._$AB.nextSibling, a), t.length = a);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = Ut(e).nextSibling;
      Ut(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class Ke {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, a, n) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = e, this.name = t, this._$AM = a, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = l;
  }
  _$AI(e, t = this, i, a) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = pe(this, e, t, 0), o = !xe(e) || e !== this._$AH && e !== he, o && (this._$AH = e);
    else {
      const u = e;
      let d, p;
      for (e = n[0], d = 0; d < n.length - 1; d++) p = pe(this, u[i + d], t, d), p === he && (p = this._$AH[d]), o ||= !xe(p) || p !== this._$AH[d], p === l ? e = l : e !== l && (e += (p ?? "") + n[d + 1]), this._$AH[d] = p;
    }
    o && !a && this.j(e);
  }
  j(e) {
    e === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ls extends Ke {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === l ? void 0 : e;
  }
}
class cs extends Ke {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== l);
  }
}
class ds extends Ke {
  constructor(e, t, i, a, n) {
    super(e, t, i, a, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = pe(this, e, t, 0) ?? l) === he) return;
    const i = this._$AH, a = e === l && i !== l || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== l && (i === l || a);
    a && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class us {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    pe(this, e);
  }
}
const hs = $t.litHtmlPolyfillSupport;
hs?.(Se, qe), ($t.litHtmlVersions ??= []).push("3.3.3");
const ps = (s, e, t) => {
  const i = t?.renderBefore ?? e;
  let a = i._$litPart$;
  if (a === void 0) {
    const n = t?.renderBefore ?? null;
    i._$litPart$ = a = new qe(e.insertBefore(_e(), n), n, void 0, t ?? {});
  }
  return a._$AI(s), a;
};
const kt = globalThis;
let x = class extends ce {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ps(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return he;
  }
};
x._$litElement$ = !0, x.finalized = !0, kt.litElementHydrateSupport?.({ LitElement: x });
const ms = kt.litElementPolyfillSupport;
ms?.({ LitElement: x });
(kt.litElementVersions ??= []).push("4.2.2");
const Q = (s) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(s, e);
  }) : customElements.define(s, e);
};
const gs = { attribute: !0, type: String, converter: De, reflect: !1, hasChanged: yt }, fs = (s = gs, e, t) => {
  const { kind: i, metadata: a } = t;
  let n = globalThis.litPropertyMetadata.get(a);
  if (n === void 0 && globalThis.litPropertyMetadata.set(a, n = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), n.set(t.name, s), i === "accessor") {
    const { name: o } = t;
    return { set(u) {
      const d = e.get.call(this);
      e.set.call(this, u), this.requestUpdate(o, d, s, !0, u);
    }, init(u) {
      return u !== void 0 && this.C(o, void 0, s, u), u;
    } };
  }
  if (i === "setter") {
    const { name: o } = t;
    return function(u) {
      const d = this[o];
      e.call(this, u), this.requestUpdate(o, d, s, !0, u);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function h(s) {
  return (e, t) => typeof t == "object" ? fs(s, e, t) : ((i, a, n) => {
    const o = a.hasOwnProperty(n);
    return a.constructor.createProperty(n, i), o ? Object.getOwnPropertyDescriptor(a, n) : void 0;
  })(s, e, t);
}
function c(s) {
  return h({ ...s, state: !0, attribute: !1 });
}
const vs = (s, e, t) => (t.configurable = !0, t.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(s, e, t), t);
function bs(s, e) {
  return (t, i, a) => {
    const n = (o) => o.renderRoot?.querySelector(s) ?? null;
    return vs(t, i, { get() {
      return n(this);
    } });
  };
}
const wi = {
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
      file: "klee-one-kanji-1.32ccec9de6.woff2",
      unicodeRange: "U+4EBA, U+4ECA, U+5148, U+5165, U+51FA, U+53E3, U+5927, U+5B66, U+5C71, U+5DDD, U+65E5, U+660E, U+6628, U+6708, U+6728, U+672C, U+6821, U+6C34, U+706B, U+751F"
    }
  ]
}, ys = "LockLearn Display", ki = [
  {
    lang: "ja",
    family: "LockLearn Japanese",
    slices: wi.ja,
    fallback: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "YuGothic", "Noto Sans CJK JP", "Noto Sans JP", Meiryo, sans-serif'
  }
], $s = bt(
  ki.map(
    ({ lang: s, family: e, fallback: t }) => `.content-block:lang(${s}) { font-family: "${e}", ${t}; }`
  ).join(`
`)
);
function ws(s, e) {
  return new URL(`fonts/${s}`, e).href;
}
const Kt = /* @__PURE__ */ new WeakSet();
function ks(s = document, e = import.meta.url) {
  if (typeof FontFace > "u" || Kt.has(s.fonts)) return;
  Kt.add(s.fonts);
  const t = (i, a, n) => s.fonts.add(
    new FontFace(i, `url("${ws(a.file, e)}") format("woff2")`, {
      display: "swap",
      unicodeRange: a.unicodeRange,
      weight: n
    })
  );
  for (const i of wi.display) t(ys, i, "300 900");
  for (const { family: i, slices: a } of ki)
    for (const n of a) t(i, n, "400");
}
const _i = S`
  .content-block {
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
    word-break: normal;
    line-height: 1.55;
  }

  ${$s}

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

  .content-block p {
    margin: 0.35em 0;
  }

  .content-block code {
    font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
    overflow-wrap: anywhere;
  }
`, re = S`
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
function _s(s, e) {
  const t = s.ruby_segments;
  if (!Array.isArray(t) || t.length === 0) return null;
  const i = [];
  for (const a of t) {
    if (typeof a != "object" || a === null) return null;
    const n = a;
    if (typeof n.text != "string" || n.text === "") return null;
    const o = n.reading === void 0 || n.reading === null ? null : typeof n.reading == "string" && n.reading !== "" ? n.reading : void 0;
    if (o === void 0) return null;
    i.push({ text: n.text, reading: o });
  }
  return i.map((a) => a.text).join("") !== e ? null : i;
}
function xs(s) {
  return r`${s.map(
    (e) => e.reading === null ? e.text : r`<ruby>${e.text}<rp>(</rp><rt>${e.reading}</rt><rp>)</rp></ruby>`
  )}`;
}
function xi(s, e = 0) {
  if (e > 16 || typeof s != "object" || s === null) return l;
  const t = s;
  if ((t.type === "text" || t.type === "inline_code") && typeof t.text == "string")
    return t.type === "inline_code" ? r`<code>${t.text}</code>` : t.text;
  if (t.type === "line_break") return r`<br />`;
  if (t.type === "ruby" && typeof t.text == "string" && t.text !== "" && typeof t.reading == "string" && t.reading !== "")
    return r`<ruby>${t.text}<rp>(</rp><rt>${t.reading}</rt><rp>)</rp></ruby>`;
  if ((t.type === "paragraph" || t.type === "emphasis" || t.type === "strong") && Array.isArray(t.children)) {
    const i = t.children.map((a) => xi(a, e + 1));
    return t.type === "paragraph" ? r`<p>${i}</p>` : t.type === "emphasis" ? r`<em>${i}</em>` : r`<strong>${i}</strong>`;
  }
  return l;
}
function Ss(s) {
  const e = s.payload.text;
  if (typeof e == "string" && e !== "") {
    const t = _s(s.payload, e);
    return t === null ? e : xs(t);
  }
  return s.kind === "rich_text" && s.payload.type === "document" && Array.isArray(s.payload.children) ? r`${s.payload.children.map((t) => xi(t, 1))}` : l;
}
function X(s, e = !1) {
  const t = Ss(s);
  return t === l ? l : r`
    <div
      class="content-block ${e ? "primary-content" : ""}"
      lang=${s.language_tag ?? l}
    >
      ${t}
    </div>
  `;
}
const Gt = ["en", "fr"], Ie = {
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
    "quiz.formatFreeTextHelp": "You type the word or its reading. Cards that cannot be checked this way are left out.",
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
    "learn.resumeHelp": "A session is already in progress. Resume returns to the exact cards and position you left; starting a new session is only offered when there is no unfinished session.",
    "learn.startHelp": "Start builds a new learning session from cards that are eligible now. LockLearn may ask you to wait between recalls so the answer is not still in short-term memory.",
    "learn.readyAlternative": "{mode} is ready on {track}",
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
    "quiz.readyAlternative": "{mode} is ready on {track}",
    "quiz.track": "Track",
    "quiz.format": "Format",
    "quiz.formatMixed": "Mixed",
    "quiz.formatMcq": "Multiple choice",
    "quiz.formatFreeText": "Type the answer",
    "quiz.formatCloze": "Cloze multiple choice",
    "quiz.start": "Start quiz",
    "quiz.resume": "Resume quiz",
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
    "manage.sharingHelp": "Sharing gives another Home Assistant user access to this LockLearn Profile. Viewer can read it, editor can learn and edit Tracks, and owner can also manage the Profile, sharing and notification targets.",
    "manage.confirmRemoveMember": "Remove this Home Assistant user from the Profile?",
    "manage.none": "None",
    "manage.remove": "Remove",
    "manage.user": "Home Assistant user",
    "manage.share": "Share",
    "manage.createProfile": "Create Profile",
    "manage.created": "Created.",
    "manage.create": "Create",
    "manage.noTracks": "No Track is configured for this Profile.",
    "manage.packVersion": "Pack version",
    "manage.priority": "Priority",
    "manage.plan": "Learning pace & goal",
    "manage.planHelp": "Optional. Use this section to choose how quickly this Track should introduce new cards and to estimate the future review workload. It does not schedule one specific session.",
    "manage.planPreviewHelp": "Preview calculates an estimate only; it does not save anything. Apply the plan only if the workload looks reasonable.",
    "manage.basicPlan": "Main pace settings",
    "manage.advancedPlan": "Advanced planning assumptions",
    "manage.newPerDayHelp": "Maximum number of never-seen cards LockLearn may introduce in one day.",
    "manage.reviewsPerDayHelp": "Safety ceiling for scheduled reviews in one day. Existing learning steps can still affect the real daily experience.",
    "manage.targetDateHelp": "Optional date by which you would like to reach the selected coverage. Leave empty if you only want a daily pace.",
    "manage.coverageHelp": "Share of the Track you want to have introduced by the target date. 1.00 means 100%.",
    "manage.notificationTeasersHelp": "Maximum new-card teaser notifications per day. Most new cards are still introduced in the panel.",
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
    "manage.advancedTrackSettings": "Advanced Track settings",
    "manage.advancedTrackSettingsHelp": "These settings tune prioritization, content weighting and automatic notifications. The defaults are suitable for normal use.",
    "manage.dangerZone": "Danger zone",
    "manage.deleteTrack": "Delete this Track…",
    "manage.deleteTrackHelp": "Deleting a Track removes its Track-specific settings and learning progress. It does not delete the installed Pack or Dataset.",
    "manage.confirmDeleteTrack": "Are you sure you want to permanently delete Track",
    "manage.trackDeleted": "Track deleted.",
    "manage.delete": "Delete",
    "manage.archiveProfile": "Archive Profile",
    "manage.confirmArchiveProfile": "Archive this Profile and disable its scheduler/notifications?",
    "manage.archivedNotice": "Profile archived.",
    "manage.deletePermanently": "Delete permanently",
    "manage.confirmDeletePermanently": "Permanent deletion removes private LockLearn data. Type exactly:",
    "manage.deleted": "Deleted permanently.",
    "manage.createTrack": "Create Track",
    "manage.noPacks": "No installed PackVersion is available.",
    "manage.noPackDirections": "This pack does not expose any usable language direction.",
    "manage.pack": "Pack",
    "manage.sourceLanguage": "Source language",
    "manage.targetLanguage": "Target language",
    "manage.newPerDay": "New cards / day",
    "manage.reviewsPerDay": "Reviews / day",
    "manage.notificationTeasers": "New notification teasers / day",
    "manage.targetDate": "Target date",
    "manage.coverage": "Target coverage",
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
    "manage.noPackUpdates": "No alternate PackVersion is available for these Tracks.",
    "manage.packDiff": "Pack change preview",
    "manage.integrate": "Integrate update",
    "manage.packIntegrated": "Pack update integrated.",
    "manage.profileSettings": "Profile settings",
    "manage.presetInitialOnly": "The preset supplies initial defaults only",
    "manage.sessionLength": "Session length (cards)",
    "manage.pushBudget": "Daily push budget",
    "manage.weightVocabulary": "Vocabulary weight",
    "manage.weightKanji": "Kanji weight",
    "manage.weightGrammar": "Grammar weight",
    "manage.weightExpression": "Expression weight",
    "manage.learningNotifications": "Learning notifications / day",
    "manage.quizNotifications": "Quiz notifications / day",
    "manage.notificationTargets": "Notification targets",
    "manage.notificationTargetsHelp": "No selection means all enabled Profile targets.",
    "manage.noNotificationTargets": "No notification target is configured for this Profile.",
    "manage.notificationTargetSettings": "Companion notification targets",
    "manage.notificationTargetSettingsHelp": "Targets use stable Home Assistant device identity. Technical capabilities stay conservative until they have been qualified.",
    "manage.advancedTargetSettings": "Advanced target settings",
    "manage.availableNotificationDevice": "Available Companion device",
    "manage.noAvailableNotificationDevices": "No unconfigured Companion device is available.",
    "manage.addNotificationTarget": "Add target",
    "manage.notificationTargetCreated": "Notification target added.",
    "manage.notificationTargetUpdated": "Notification target updated.",
    "manage.testNotification": "Test notification",
    "manage.notificationTestSent": "Test notification sent.",
    "manage.routeUnavailable": "route currently unavailable",
    "manage.platform": "Platform",
    "manage.lockscreenVisibility": "Lock-screen visibility",
    "manage.minimumGapSeconds": "Minimum gap (seconds)",
    "manage.maximumPerHour": "Maximum notifications / hour",
    "manage.targetPushBudget": "Target daily push budget",
    "manage.targetEnabled": "Target enabled",
    "manage.sharedDevice": "Shared device",
    "manage.capabilitiesConservative": "Notification capabilities remain conservative until qualified",
    "manage.activeStart": "Active window start",
    "manage.activeEnd": "Active window end",
    "manage.notifications3Months": "Notifications / day in 3 months",
    "manage.sessionLoad3Months": "Active-session cards / day in 3 months",
    "manage.quietStart": "Quiet hours start",
    "manage.quietEnd": "Quiet hours end",
    "datasets.title": "Sources & Licences",
    "datasets.intro": "Installed dataset versions, update state, provenance, attribution and licence details.",
    "datasets.adminOnly": "Dataset update actions are available to Home Assistant administrators only.",
    "datasets.check": "Check for updates",
    "datasets.refreshed": "Dataset update information refreshed.",
    "datasets.installed": "Dataset installed and activated.",
    "datasets.loading": "Loading dataset information…",
    "datasets.empty": "No official dataset definition is available.",
    "datasets.state": "State",
    "datasets.installedVersion": "Installed version",
    "datasets.availableVersion": "Available version",
    "datasets.sourceAge": "Source age",
    "datasets.days": "days",
    "datasets.disk": "Disk cache",
    "datasets.builtAt": "Built at",
    "datasets.stale": "Stale sources",
    "datasets.changelog": "Changelog",
    "datasets.release": "Release details",
    "datasets.install": "Install",
    "datasets.update": "Update",
    "datasets.sources": "Sources & attribution",
    "datasets.noSources": "No provenance source is recorded for this dataset.",
    "datasets.upstream": "Upstream",
    "datasets.records": "provenance records",
    "datasets.modified": "modified",
    "datasets.sourcePage": "Source website",
    "datasets.showAttributions": "View individual attributions",
    "datasets.hideAttributions": "Hide individual attributions",
    "datasets.individualAttributions": "Individual attributions",
    "datasets.loadMore": "Load more",
    "datasets.licenses": "Licences",
    "datasets.noLicenses": "No dataset licence is recorded.",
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
    "form.pristine": "No unsaved changes",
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
    "play.body": "Games on the cards you already know are being prepared. Until then, you can learn or review.",
    "play.learn": "Go to Learn",
    "play.review": "Go to Review",
    "nav.learn": "Learn",
    "nav.quiz": "Quiz",
    "nav.exam": "Exam",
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
    "orientation.later": "Not used yet: this feature is coming",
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
    "home.resumeBody": "{track}: {answered} of {total} cards done",
    "home.resumeAction": "Resume",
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
    "quiz.formatFreeTextHelp": "Vous écrivez le mot ou sa lecture. Les cartes qui ne peuvent pas être vérifiées ainsi sont laissées de côté.",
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
    "learn.resumeHelp": "Une session est déjà en cours. « Reprendre » revient exactement aux cartes et à la position où vous vous êtes arrêté ; une nouvelle session n’est proposée que lorsqu’aucune session n’est inachevée.",
    "learn.startHelp": "« Commencer » crée une nouvelle session avec les cartes disponibles maintenant. LockLearn peut imposer un délai entre deux rappels pour éviter de mesurer uniquement la mémoire à court terme.",
    "learn.readyAlternative": "{mode} est disponible sur {track}",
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
    "quiz.readyAlternative": "{mode} est disponible sur {track}",
    "quiz.track": "Parcours",
    "quiz.format": "Format",
    "quiz.formatMixed": "Mixte",
    "quiz.formatMcq": "QCM",
    "quiz.formatFreeText": "Réponse à écrire",
    "quiz.formatCloze": "Texte à trous — QCM",
    "quiz.start": "Commencer le quiz",
    "quiz.resume": "Reprendre le quiz",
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
    "manage.sharingHelp": "Le partage donne à un autre utilisateur Home Assistant accès à ce profil LockLearn. Lecteur peut le consulter, éditeur peut apprendre et modifier les parcours, propriétaire peut aussi gérer le profil, le partage et les cibles de notification.",
    "manage.confirmRemoveMember": "Retirer cet utilisateur Home Assistant du profil ?",
    "manage.none": "Aucun",
    "manage.remove": "Retirer",
    "manage.user": "Utilisateur Home Assistant",
    "manage.share": "Partager",
    "manage.createProfile": "Créer un profil",
    "manage.created": "Créé.",
    "manage.create": "Créer",
    "manage.noTracks": "Aucun parcours n’est configuré pour ce profil.",
    "manage.packVersion": "Version du pack",
    "manage.priority": "Priorité",
    "manage.plan": "Objectif & rythme d’apprentissage",
    "manage.planHelp": "Facultatif. Cette section sert à choisir à quelle vitesse ce parcours introduit de nouvelles cartes et à estimer la charge de révisions à venir. Elle ne programme pas une session précise.",
    "manage.planPreviewHelp": "Prévisualiser calcule seulement une estimation : rien n’est enregistré. Appliquez le plan uniquement si la charge vous convient.",
    "manage.basicPlan": "Rythme principal",
    "manage.advancedPlan": "Hypothèses avancées",
    "manage.newPerDayHelp": "Nombre maximum de cartes jamais vues que LockLearn peut introduire dans une journée.",
    "manage.reviewsPerDayHelp": "Plafond de sécurité pour les révisions planifiées dans une journée. Les étapes d’apprentissage déjà en cours peuvent encore influencer la charge réelle.",
    "manage.targetDateHelp": "Date facultative à laquelle vous aimeriez atteindre la couverture choisie. Laissez vide si vous souhaitez seulement fixer un rythme quotidien.",
    "manage.coverageHelp": "Part du parcours que vous voulez avoir commencée à la date cible. 1,00 correspond à 100 %.",
    "manage.notificationTeasersHelp": "Nombre maximal de notifications quotidiennes servant à introduire de nouvelles cartes. La majorité des nouvelles cartes restent introduites dans le panneau.",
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
    "manage.advancedTrackSettings": "Paramètres avancés du parcours",
    "manage.advancedTrackSettingsHelp": "Ces réglages ajustent la priorité, la pondération du contenu et les notifications automatiques. Les valeurs par défaut conviennent à un usage normal.",
    "manage.dangerZone": "Zone sensible",
    "manage.deleteTrack": "Supprimer ce parcours…",
    "manage.deleteTrackHelp": "Supprimer un parcours efface ses réglages et sa progression propres. Le pack et le dataset installés ne sont pas supprimés.",
    "manage.confirmDeleteTrack": "Êtes-vous sûr de vouloir supprimer définitivement le parcours",
    "manage.trackDeleted": "Parcours supprimé.",
    "manage.delete": "Supprimer",
    "manage.archiveProfile": "Archiver le profil",
    "manage.confirmArchiveProfile": "Archiver ce profil et désactiver son scheduler et ses notifications ?",
    "manage.archivedNotice": "Profil archivé.",
    "manage.deletePermanently": "Supprimer définitivement",
    "manage.confirmDeletePermanently": "La suppression définitive efface les données privées LockLearn. Saisissez exactement :",
    "manage.deleted": "Supprimé définitivement.",
    "manage.createTrack": "Créer un parcours",
    "manage.noPacks": "Aucune PackVersion installée n’est disponible.",
    "manage.noPackDirections": "Ce pack ne propose aucune direction de langue exploitable.",
    "manage.pack": "Pack",
    "manage.sourceLanguage": "Langue source",
    "manage.targetLanguage": "Langue cible",
    "manage.newPerDay": "Nouvelles cartes / jour",
    "manage.reviewsPerDay": "Révisions / jour",
    "manage.notificationTeasers": "Teasers de nouvelles cartes / jour",
    "manage.targetDate": "Date cible",
    "manage.coverage": "Couverture cible",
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
    "manage.noPackUpdates": "Aucune autre PackVersion n’est disponible pour ces parcours.",
    "manage.packDiff": "Prévisualisation des changements du pack",
    "manage.integrate": "Intégrer la mise à jour",
    "manage.packIntegrated": "Mise à jour du pack intégrée.",
    "manage.profileSettings": "Réglages du profil",
    "manage.presetInitialOnly": "Le préréglage fournit uniquement les valeurs initiales",
    "manage.sessionLength": "Taille de session (cartes)",
    "manage.pushBudget": "Budget push quotidien",
    "manage.weightVocabulary": "Poids vocabulaire",
    "manage.weightKanji": "Poids kanji",
    "manage.weightGrammar": "Poids grammaire",
    "manage.weightExpression": "Poids expressions",
    "manage.learningNotifications": "Notifications apprentissage / jour",
    "manage.quizNotifications": "Notifications quiz / jour",
    "manage.notificationTargets": "Cibles de notification",
    "manage.notificationTargetsHelp": "Aucune sélection signifie toutes les cibles actives du profil.",
    "manage.noNotificationTargets": "Aucune cible de notification n’est configurée pour ce profil.",
    "manage.notificationTargetSettings": "Cibles de notification Companion",
    "manage.notificationTargetSettingsHelp": "Les cibles utilisent l’identité stable des appareils Home Assistant. Les capacités techniques restent prudentes tant qu’elles n’ont pas été qualifiées.",
    "manage.advancedTargetSettings": "Paramètres avancés de la cible",
    "manage.availableNotificationDevice": "Appareil Companion disponible",
    "manage.noAvailableNotificationDevices": "Aucun appareil Companion non configuré n’est disponible.",
    "manage.addNotificationTarget": "Ajouter la cible",
    "manage.notificationTargetCreated": "Cible de notification ajoutée.",
    "manage.notificationTargetUpdated": "Cible de notification mise à jour.",
    "manage.testNotification": "Tester la notification",
    "manage.notificationTestSent": "Notification de test envoyée.",
    "manage.routeUnavailable": "route actuellement indisponible",
    "manage.platform": "Plateforme",
    "manage.lockscreenVisibility": "Visibilité écran verrouillé",
    "manage.minimumGapSeconds": "Écart minimum (secondes)",
    "manage.maximumPerHour": "Notifications maximum / heure",
    "manage.targetPushBudget": "Budget push quotidien de la cible",
    "manage.targetEnabled": "Cible active",
    "manage.sharedDevice": "Appareil partagé",
    "manage.capabilitiesConservative": "Les capacités de notification restent prudentes tant qu’elles ne sont pas qualifiées",
    "manage.activeStart": "Début de la fenêtre active",
    "manage.activeEnd": "Fin de la fenêtre active",
    "manage.notifications3Months": "Notifications / jour à 3 mois",
    "manage.sessionLoad3Months": "Cartes en session / jour à 3 mois",
    "manage.quietStart": "Début des heures calmes",
    "manage.quietEnd": "Fin des heures calmes",
    "datasets.title": "Sources & licences",
    "datasets.intro": "Versions des datasets installés, état des mises à jour, provenance, attribution et détails de licence.",
    "datasets.adminOnly": "Les actions de mise à jour des datasets sont réservées aux administrateurs Home Assistant.",
    "datasets.check": "Vérifier les mises à jour",
    "datasets.refreshed": "Informations de mise à jour des datasets actualisées.",
    "datasets.installed": "Dataset installé et activé.",
    "datasets.loading": "Chargement des informations des datasets…",
    "datasets.empty": "Aucune définition de dataset officiel n’est disponible.",
    "datasets.state": "État",
    "datasets.installedVersion": "Version installée",
    "datasets.availableVersion": "Version disponible",
    "datasets.sourceAge": "Âge des sources",
    "datasets.days": "jours",
    "datasets.disk": "Cache disque",
    "datasets.builtAt": "Construit le",
    "datasets.stale": "Sources obsolètes",
    "datasets.changelog": "Changelog",
    "datasets.release": "Détails de la release",
    "datasets.install": "Installer",
    "datasets.update": "Mettre à jour",
    "datasets.sources": "Sources & attribution",
    "datasets.noSources": "Aucune source de provenance n’est enregistrée pour ce dataset.",
    "datasets.upstream": "Amont",
    "datasets.records": "enregistrements de provenance",
    "datasets.modified": "modifiés",
    "datasets.sourcePage": "Site de la source",
    "datasets.showAttributions": "Voir les attributions individuelles",
    "datasets.hideAttributions": "Masquer les attributions individuelles",
    "datasets.individualAttributions": "Attributions individuelles",
    "datasets.loadMore": "Afficher la suite",
    "datasets.licenses": "Licences",
    "datasets.noLicenses": "Aucune licence de dataset n’est enregistrée.",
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
    "form.pristine": "Aucune modification non enregistrée",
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
    "play.body": "Des jeux sur les cartes que vous connaissez déjà sont en préparation. En attendant, vous pouvez apprendre ou réviser.",
    "play.learn": "Aller à Apprendre",
    "play.review": "Aller à Réviser",
    "nav.learn": "Apprendre",
    "nav.quiz": "Quiz",
    "nav.exam": "Examen",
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
    "orientation.later": "Pas encore utilisé : la fonction arrive",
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
    "home.resumeBody": "{track} : {answered} cartes faites sur {total}",
    "home.resumeAction": "Reprendre",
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
function W(s) {
  const e = s.trim().toLowerCase().replaceAll("_", "-");
  if (Gt.includes(e))
    return e;
  const t = e.split("-", 1)[0];
  return Gt.includes(t) ? t : "en";
}
function U(s, e) {
  return Ie[s][e] ?? Ie.en[e];
}
const G = 3;
class Si extends Error {
  constructor(e, t, i) {
    super(
      `LockLearn frontend protocol ${e} does not match backend protocol ${t}`
    ), this.frontendProtocol = e, this.backendProtocol = t, this.backendVersion = i;
  }
}
async function qs(s) {
  const e = await s.callWS({
    type: "locklearn/bootstrap"
  });
  if (e.frontend_protocol !== G)
    throw new Si(
      G,
      e.frontend_protocol,
      e.backend_version
    );
  return e;
}
async function Qt(s) {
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
async function Te(s, e, t = {}) {
  const i = [];
  let a = null;
  do {
    const n = await s.callWS({
      type: e,
      limit: 100,
      ...t,
      ...a === null ? {} : { cursor: a }
    });
    i.push(...n.items), a = n.cursor;
  } while (a !== null);
  return i;
}
async function Ts(s, e, t, i) {
  return s.callWS({
    type: "locklearn/profiles/create",
    name: e,
    preset: t,
    timezone: i
  });
}
async function Yt(s, e, t) {
  return s.callWS({
    type: "locklearn/profiles/update",
    profile_id: e,
    ...t
  });
}
async function As(s, e) {
  return s.callWS({
    type: "locklearn/orientation/get",
    profile_id: e
  });
}
async function Cs(s, e, t) {
  return s.callWS({
    type: "locklearn/orientation/preview",
    profile_id: e,
    answers: t
  });
}
async function zs(s, e, t, i) {
  return s.callWS({
    type: "locklearn/orientation/apply",
    profile_id: e,
    answers: t,
    replace: i
  });
}
async function Zt(s, e, t, i) {
  await s.callWS({
    type: "locklearn/profiles/delete",
    profile_id: e,
    action: t,
    ...i === void 0 ? {} : { confirmation: i }
  });
}
async function Rs(s, e) {
  return s.callWS({
    type: "locklearn/profiles/members",
    profile_id: e
  });
}
async function Es(s, e) {
  return s.callWS({
    type: "locklearn/profiles/share_targets",
    profile_id: e
  });
}
async function Jt(s, e, t, i) {
  await s.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    role: i
  });
}
async function Ps(s, e, t) {
  await s.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    remove: !0
  });
}
async function qi(s, e) {
  return Te(s, "locklearn/tracks/list", {
    profile_id: e
  });
}
async function _t(s, e) {
  return Te(s, "locklearn/targets/list", {
    profile_id: e
  });
}
async function Ms(s, e) {
  return Te(s, "locklearn/targets/discover", {
    profile_id: e
  });
}
async function Ns(s, e, t) {
  return s.callWS({
    type: "locklearn/targets/create",
    profile_id: e,
    device_registry_id: t
  });
}
async function Ds(s, e, t, i) {
  return s.callWS({
    type: "locklearn/targets/update",
    profile_id: e,
    target_id: t,
    ...i
  });
}
async function Ls(s, e, t) {
  return s.callWS({
    type: "locklearn/targets/test",
    profile_id: e,
    target_id: t
  });
}
async function Is(s, e, t) {
  return s.callWS({
    type: "locklearn/stats/get",
    profile_id: e,
    recent_verified_limit: 30,
    calibration_days: 7,
    confusion_limit: 20,
    ...t ? { track_id: t } : {}
  });
}
async function Os(s, e, t) {
  return (await s.callWS({
    type: "locklearn/difficulties/list",
    profile_id: e,
    ...t ? { track_id: t } : {}
  })).items;
}
async function Us(s, e) {
  return s.callWS({
    type: "locklearn/tracks/create",
    ...e
  });
}
async function Hs(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/update",
    track_id: e,
    ...t
  });
}
async function js(s, e) {
  await s.callWS({
    type: "locklearn/tracks/delete",
    track_id: e
  });
}
async function Fs(s) {
  return Te(s, "locklearn/packs/list");
}
async function Bs(s) {
  return Te(s, "locklearn/datasets/list");
}
async function Xt(s, e, t, i) {
  return s.callWS({
    type: "locklearn/datasets/attributions",
    dataset_id: e,
    source_id: t,
    limit: 50,
    ...i ? { cursor: i } : {}
  });
}
async function Ws(s) {
  return (await s.callWS({
    type: "locklearn/datasets/refresh"
  })).items;
}
async function Vs(s, e, t) {
  return s.callWS({
    type: "locklearn/datasets/install",
    dataset_id: e,
    ...t ? { version: t } : {}
  });
}
async function Ks(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/preview_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
async function Gs(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/integrate_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
function Ti(s, e, t) {
  return {
    type: s,
    track_id: e,
    ...t
  };
}
async function Qs(s, e, t) {
  return s.callWS(
    Ti("locklearn/tracks/plan_preview", e, t)
  );
}
async function ei(s, e, t) {
  return s.callWS(
    Ti("locklearn/tracks/plan_set", e, t)
  );
}
async function Ys(s, e) {
  return s.callWS({
    type: "locklearn/dashboard/get",
    profile_id: e
  });
}
async function me(s, e, t, i, a = {}) {
  return s.callWS({
    type: "locklearn/session/availability",
    profile_id: e,
    track_id: t,
    session_type: i,
    settings: a
  });
}
async function Oe(s, e, t, i, a = "mixed", n) {
  return s.callWS({
    type: "locklearn/session/start_v04",
    profile_id: e,
    track_id: t,
    session_type: "quiz",
    strategy: "default",
    settings: {
      quiz_format: a,
      ...n === void 0 ? {} : { review_focus: n },
      option_count: 4
    }
  });
}
async function Zs(s, e, t, i = 20) {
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
async function ze(s, e, t, i) {
  return s.callWS({
    type: "locklearn/quiz/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: i
  });
}
async function Js(s, e, t, i) {
  return s.callWS({
    type: "locklearn/quiz/evaluate",
    session_id: e,
    question_id: t,
    answer: i
  });
}
async function Xs(s, e, t, i, a) {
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
async function Ue(s, e, t, i, a = !1) {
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
async function ea(s, e, t, i) {
  return s.callWS({
    type: "locklearn/calibration/followup/status",
    profile_id: e,
    track_id: t
  });
}
async function Ai(s, e, t, i) {
  return s.callWS({
    type: "locklearn/calibration/followup/start",
    profile_id: e,
    track_id: t,
    calibration_session_id: i
  });
}
async function L(s, e) {
  return s.callWS({
    type: "locklearn/session/get",
    session_id: e
  });
}
async function Ze(s, e, t, i) {
  return s.callWS({
    type: "locklearn/session/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: i
  });
}
async function Ci(s, e) {
  return s.callWS({
    type: "locklearn/session/complete",
    session_id: e.id,
    expected_version: e.version
  });
}
async function zi(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/progress/set_user_state",
    profile_id: e,
    track_id: t,
    card_key: i,
    user_state: a
  });
}
async function ta(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/cards/concerned/list",
    profile_id: e,
    track_id: t,
    filter: i,
    mode: a
  });
}
async function Ri(s, e, t, i) {
  return s.callWS({
    type: "locklearn/cards/learn_instead",
    profile_id: e,
    track_id: t,
    card_key: i
  });
}
async function Ei(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/status",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Pi(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/arm",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Mi(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/cancel",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Ni(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/content/report_question",
    profile_id: e,
    track_id: t,
    card_key: i.card_key,
    learning_item_id: i.learning_item_id,
    prompt_facet_id: i.prompt_facet_id,
    answer_facet_id: i.answer_facet_id,
    reason: "user_reported_question",
    ...a === void 0 || a.trim() === "" ? {} : { message: a.trim() }
  });
}
async function Di(s, e, t, i) {
  return s.callWS({
    type: "locklearn/annotations/create",
    profile_id: e,
    card_key: t,
    note: i.trim()
  });
}
async function ia(s, e, t, i) {
  return s.callWS({
    type: "locklearn/annotations/update",
    profile_id: e,
    annotation_id: t,
    note: i.trim()
  });
}
async function sa(s, e, t, i) {
  return s.callWS({
    type: "locklearn/leeches/reactivate",
    profile_id: e,
    track_id: t,
    card_key: i
  });
}
async function aa(s, e, t, i = 20) {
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
async function ra(s, e, t, i) {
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
async function na(s, e, t, i) {
  return s.callWS({
    type: "locklearn/exam/answer",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    selected_answer_id: i
  });
}
async function oa(s, e) {
  return s.callWS({
    type: "locklearn/exam/finish",
    session_id: e.id,
    expected_version: e.version
  });
}
async function ti(s, e) {
  return s.callWS({
    type: "locklearn/exam/result",
    session_id: e
  });
}
async function la(s, e) {
  return s.callWS({
    type: "locklearn/exam/history",
    profile_id: e,
    limit: 20
  });
}
async function ca(s, e, t) {
  return s.callWS({
    type: "locklearn/session/pause",
    session_id: e.id,
    expected_version: e.version,
    paused: t
  });
}
var da = Object.defineProperty, ua = Object.getOwnPropertyDescriptor, I = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? ua(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && da(e, t, a), a;
};
let P = class extends x {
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
    return U(this.language, s);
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
        const s = await ta(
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
        s.action === "learn_instead" ? await Ri(this.hass, this.profileId, this.trackId, s.card_key) : s.action === "reactivate" && await zi(this.hass, this.profileId, this.trackId, s.card_key, "active"), await this.refresh(), this.dispatchEvent(new CustomEvent("locklearn-concerned-cards-changed", {
          bubbles: !0,
          composed: !0
        }));
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e), this.loading = !1;
      }
    }
  }
  renderCard(s) {
    return r`
      <li>
        <div>
          ${s.prompt.blocks.map((e, t) => X(e, t === 0))}
        </div>
        <div class="meta">
          ${this.stateLabel(s.user_state)}
          ${s.horizon_utc === null ? l : r` · ${this.horizonLabel(s.horizon_utc)}`}
        </div>
        ${s.action === null ? l : r`
              <div class="actions">
                <button class="primary" @click=${() => {
      this.apply(s);
    }} ?disabled=${this.loading}>
                  ${s.action === "learn_instead" ? this.tr("cards.learnInstead") : this.tr("cards.reactivate")}
                </button>
                ${s.action === "learn_instead" ? r`<span class="meta">${this.language === "fr" ? "Annule le marquage « déjà connue » et remet cette carte dans l’apprentissage normal." : "Cancels the already-known mark and returns this card to normal learning."}</span>` : s.action === "reactivate" ? r`<span class="meta">${this.language === "fr" ? "Remet cette carte dans les sessions normales." : "Returns this card to normal sessions."}</span>` : l}
              </div>
            `}
      </li>
    `;
  }
  render() {
    return r`
      <div class="backdrop" @click=${this.close}></div>
      <section class="sheet" role="dialog" aria-modal="true" aria-labelledby="concerned-title">
        <header>
          <h2 id="concerned-title">${this.filterCopy().title}</h2>
          <button @click=${this.close} aria-label=${this.tr("common.close")}>×</button>
        </header>
        <p class="meta">${this.filterCopy().body}</p>
        ${this.loading && this.cards.length === 0 ? r`<p role="status">${this.tr("common.loading")}</p>` : l}
        ${this.errorMessage === "" ? l : r`<p class="error" role="alert">${this.errorMessage}</p>`}
        ${!this.loading && this.cards.length === 0 ? r`<p>${this.tr("cards.noneConcerned")}</p>` : r`<ul>${this.cards.map((s) => this.renderCard(s))}</ul>`}
      </section>
    `;
  }
};
P.styles = [
  _i,
  re,
  S`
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
I([
  h({ attribute: !1 })
], P.prototype, "hass", 2);
I([
  h()
], P.prototype, "profileId", 2);
I([
  h()
], P.prototype, "trackId", 2);
I([
  h()
], P.prototype, "filter", 2);
I([
  h()
], P.prototype, "mode", 2);
I([
  h()
], P.prototype, "language", 2);
I([
  h()
], P.prototype, "timeZone", 2);
I([
  c()
], P.prototype, "cards", 2);
I([
  c()
], P.prototype, "loading", 2);
I([
  c()
], P.prototype, "errorMessage", 2);
P = I([
  Q("locklearn-concerned-cards")
], P);
function xt(s) {
  return s.sort(
    (e, t) => e.track.priority - t.track.priority || t.availableNow - e.availableNow || e.track.track_id.localeCompare(t.track.track_id)
  );
}
async function ii(s, e, t, i) {
  const a = await Promise.all(
    t.map(async (n) => {
      const o = await me(
        s,
        e,
        n.track_id,
        i
      );
      return { track: n, availableNow: o.available_now };
    })
  );
  return xt(a.filter((n) => n.availableNow > 0));
}
async function Li(s, e, t, i) {
  if (e === void 0 || t === "") return;
  const a = e.tracks.find((A) => A.track_id === t);
  if (a === void 0) return;
  const n = i === "learn" ? "quiz" : "learn", o = e.profile.profile_id, u = await me(
    s,
    o,
    t,
    n
  );
  if (u.available_now > 0)
    return {
      trackId: a.track_id,
      trackName: a.name,
      mode: n,
      availableNow: u.available_now
    };
  const d = e.tracks.filter((A) => A.track_id !== t), p = await ii(s, o, d, i);
  if (p.length > 0) {
    const A = p[0];
    return {
      trackId: A.track.track_id,
      trackName: A.track.name,
      mode: i,
      availableNow: A.availableNow
    };
  }
  const v = await ii(s, o, d, n);
  if (v.length === 0) return;
  const m = v[0];
  return {
    trackId: m.track.track_id,
    trackName: m.track.name,
    mode: n,
    availableNow: m.availableNow
  };
}
const ha = [
  "home",
  "learn",
  "quiz",
  "exam",
  "play",
  "stats",
  "learning",
  "profiles",
  "tracks",
  "packs",
  "sources",
  "settings"
], pa = "home";
function Je(s) {
  const t = s.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean), i = t[0] === "locklearn" ? t[1] : t[0];
  return ha.includes(i) ? i : pa;
}
function Ii(s) {
  return s === "home" ? "/locklearn" : `/locklearn/${s}`;
}
function de(s) {
  const e = Ii(s);
  globalThis.location?.pathname !== e && (globalThis.history?.pushState({}, "", e), globalThis.dispatchEvent?.(new PopStateEvent("popstate")));
}
function lt(s) {
  return s != null && ["learn", "learning", "bounded"].includes(s.session_type) && ["active", "paused"].includes(s.status);
}
function ma(s) {
  return s?.payload.selection?.progress_state === "new";
}
function ga(s) {
  const e = s?.payload.available_at_utc;
  if (typeof e != "string") return null;
  const t = Date.parse(e);
  return Number.isNaN(t) ? null : t;
}
function si(s) {
  return s !== void 0 && s.role !== "viewer";
}
function Xe(s) {
  if (s === void 0) return null;
  let e;
  for (const t of s.blockers) {
    if (t.code !== "scheduled_step" || t.until_utc === null) continue;
    const i = Date.parse(t.until_utc);
    Number.isNaN(i) || (e === void 0 || i < e.timestamp) && (e = { raw: t.until_utc, timestamp: i });
  }
  return e?.raw ?? null;
}
function fa(s) {
  return s === void 0 ? 0 : s.blockers.filter((e) => e.code === "scheduled_step").reduce((e, t) => e + t.count, 0);
}
const va = 3, ba = 5;
function ya(s) {
  if (typeof s != "object" || s === null) return !1;
  const e = s;
  return e.kind === "learning" && e.action === "known_already";
}
function $a(s) {
  let e = 0, t = 0;
  for (const [i, a] of s.entries()) {
    if (ya(a.answer)) {
      if (e += 1, t += 1, t >= va || e >= ba)
        return i;
      continue;
    }
    t = 0;
  }
  return null;
}
function wa(s) {
  return s.length === 0 ? !1 : $a(s) === s.length - 1;
}
var ka = Object.defineProperty, _a = Object.getOwnPropertyDescriptor, q = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? _a(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && ka(e, t, a), a;
};
const St = S`
  :focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 3px;
  }
`;
let ge = class extends x {
  constructor() {
    super(...arguments), this.variant = "secondary", this.disabled = !1;
  }
  render() {
    return r`<button type="button" class=${this.variant} ?disabled=${this.disabled}>
      <slot></slot>
    </button>`;
  }
};
ge.shadowRootOptions = { ...x.shadowRootOptions, delegatesFocus: !0 };
ge.styles = [
  St,
  S`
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
q([
  h()
], ge.prototype, "variant", 2);
q([
  h({ type: Boolean, reflect: !0 })
], ge.prototype, "disabled", 2);
ge = q([
  Q("ll-button")
], ge);
let He = class extends x {
  constructor() {
    super(...arguments), this.lit = !1;
  }
  render() {
    return r`<slot></slot>`;
  }
};
He.styles = S`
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
q([
  h({ type: Boolean, reflect: !0 })
], He.prototype, "lit", 2);
He = q([
  Q("ll-card")
], He);
let je = class extends x {
  constructor() {
    super(...arguments), this.tone = "neutral";
  }
  render() {
    return r`<slot></slot>`;
  }
};
je.styles = S`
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
q([
  h({ reflect: !0 })
], je.prototype, "tone", 2);
je = q([
  Q("ll-chip")
], je);
const xa = 40;
function Sa(s, e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0;
  return { value: Number.isFinite(s) ? Math.min(Math.max(s, 0), t) : 0, max: t };
}
let fe = class extends x {
  constructor() {
    super(...arguments), this.value = 0, this.max = 0, this.label = "";
  }
  render() {
    const { value: s, max: e } = Sa(this.value, this.max), t = Number.isInteger(e) && e > 0 && e <= xa;
    return r`<div
      class="track"
      role="progressbar"
      aria-label=${this.label}
      aria-valuemin="0"
      aria-valuemax=${e}
      aria-valuenow=${s}
    >
      ${t ? Array.from(
      { length: e },
      (i, a) => r`<span class="tick ${a < s ? "on" : ""}"></span>`
    ) : r`<span class="bar"
            ><div class="fill" style="width: ${e === 0 ? 0 : s / e * 100}%"></div
          ></span>`}
    </div>`;
  }
};
fe.styles = S`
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
    }
  `;
q([
  h({ type: Number })
], fe.prototype, "value", 2);
q([
  h({ type: Number })
], fe.prototype, "max", 2);
q([
  h()
], fe.prototype, "label", 2);
fe = q([
  Q("ll-progress")
], fe);
let ie = class extends x {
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
    return r`<dialog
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
ie.styles = [
  St,
  S`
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
q([
  h({ type: Boolean, reflect: !0 })
], ie.prototype, "open", 2);
q([
  h()
], ie.prototype, "heading", 2);
q([
  h()
], ie.prototype, "closeLabel", 2);
q([
  bs("dialog")
], ie.prototype, "dialog", 2);
ie = q([
  Q("ll-sheet")
], ie);
let se = class extends x {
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
    return r`<nav aria-label=${this.label}>
      ${this.items.map(
      (s) => r`<button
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
se.styles = [
  St,
  S`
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
q([
  h({ attribute: !1 })
], se.prototype, "items", 2);
q([
  h()
], se.prototype, "current", 2);
q([
  h()
], se.prototype, "label", 2);
q([
  h({ type: Boolean, reflect: !0 })
], se.prototype, "wide", 2);
se = q([
  Q("ll-nav")
], se);
function j(s) {
  return r`<svg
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
const ue = {
  home: j(H`<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>`),
  learn: j(
    H`<path d="M12 7v13M12 7c-2-2-5-2.5-8-2.5V17c3 0 6 .5 8 3 2-2.5 5-3 8-3V4.5C17 4.5 14 5 12 7z"/>`
  ),
  review: j(
    H`<rect x="4" y="8" width="12" height="12" rx="2.5"/><path d="M8.5 4.5H17A2.5 2.5 0 0 1 19.5 7v8.5M7.5 14l2 2 3.5-4"/>`
  ),
  play: j(H`<path d="M8 5.5v13l10.5-6.5z"/>`),
  progress: j(H`<path d="M5 20v-6M12 20V4M19 20v-9"/>`),
  manage: j(
    H`<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>`
  ),
  close: j(H`<path d="M6 6l12 12M18 6 6 18"/>`),
  check: j(H`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
  menu: j(H`<path d="M4 7h16M4 12h16M4 17h16"/>`)
};
function Ge(s, e = {}) {
  return Object.entries(e).reduce(
    (t, [i, a]) => t.replace(`{${i}}`, () => String(a)),
    s
  );
}
function K(s, e) {
  return `${s}${e === "fr" ? " :" : ":"}`;
}
function E(s, e) {
  return r`<span class="content-block" lang=${e || l}>${s}</span>`;
}
function ai(s, e, t) {
  if (!e) return "";
  try {
    return new Intl.DisplayNames([t], { type: s, fallback: "none" }).of(e) ?? "";
  } catch {
    return "";
  }
}
function Oi(s, e, t, i, a = Date.now()) {
  if (!s) return "";
  const n = new Date(s);
  if (Number.isNaN(n.getTime())) return "";
  const o = Math.max(1, Math.ceil((n.getTime() - a) / 6e4)), u = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: i }), d = u.format(n) === u.format(new Date(a)), p = new Intl.DateTimeFormat(e, {
    ...d ? {} : { weekday: "long", day: "numeric", month: "long" },
    hour: "2-digit",
    minute: "2-digit",
    timeZone: i
  }).format(n);
  return n.getTime() > a && o <= 90 ? `${p} · ${t} ${o} min` : p;
}
function qt(s) {
  return r`<div class="cockpit">
    ${s.onLeave === void 0 ? l : r`<button
          class="leave"
          aria-label=${s.leaveLabel}
          @click=${s.onLeave}
          ?disabled=${s.disabled ?? !1}
        >
          ${ue.close}
        </button>`}
    <ll-progress
      .value=${s.position}
      .max=${s.count}
      .label=${s.progressLabel}
    ></ll-progress>
    <span class="count">${s.position + 1} / ${s.count}</span>
  </div>`;
}
function ct(s) {
  return r`<fieldset class="choice-group" ?disabled=${s.disabled ?? !1}>
    <legend>${s.legend}</legend>
    <div class="choice-list">
      ${s.choices.map(
    (e) => r`<label class="choice">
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
const qa = {
  scheduled_step: ["blocker.step", "blocker.stepBody"],
  known_already_verification: ["blocker.known", "blocker.knownBody"],
  new_quota: ["blocker.quota", "blocker.quotaBody"],
  sibling_gap: ["blocker.similar", "blocker.similarBody"],
  confusable_gap: ["blocker.similar", "blocker.similarBody"],
  buried: ["blocker.buried", "blocker.buriedBody"],
  prerequisite: ["blocker.prerequisite", "blocker.prerequisiteBody"],
  suspended: ["blocker.suspended", "blocker.suspendedBody"]
};
function Ta(s) {
  return s === "known_already_verification" ? "known_pending" : s === "suspended" ? "suspended" : s === "buried" ? "buried" : s === "prerequisite" ? "prerequisite_support" : "current_waiting_context";
}
function Ui(s) {
  return s.blockers.length === 0 ? l : r`<h3>${s.t("learn.conditionsTitle")}</h3>
    <ul class="blockers">
      ${s.blockers.map((e) => {
    const [t, i] = qa[e.code] ?? ["blocker.other", "blocker.otherBody"], a = s.due(e.until_utc);
    return r`<li>
          <div>
            <strong>${s.t(t)}</strong>
            <p class="muted">
              ${s.t(i, { n: e.count })}${a === "" ? l : r` ${a}`}
            </p>
          </div>
          <ll-button
            variant="quiet"
            @click=${() => s.onView(Ta(e.code))}
            ?disabled=${s.disabled ?? !1}
            >${s.t("learn.viewCards")}</ll-button
          >
        </li>`;
  })}
    </ul>`;
}
const Qe = S`
  ${_i}
  ${re}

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

  button.option:hover:not(:disabled) {
    border-color: var(--ll-lamp-text);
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

  @media (max-width: 600px) {
    .actions {
      align-items: stretch;
      flex-direction: column;
    }
  }
`;
var Aa = Object.defineProperty, f = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Aa(e, t, a), a;
};
function ye() {
  return globalThis.performance?.now() ?? Date.now();
}
const At = class At extends x {
  constructor() {
    super(...arguments), this.trackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.mnemonic = "", this.reportMessage = "", this.forceEarlyCurrent = !1, this.submissionSlow = !1, this.knownNoticeVisible = !1, this.levelTest = !1, this.calibrationSetup = !1, this.calibrationSize = 20, this.hasNotificationTarget = !1, this.knownBulkGuardVisible = !1, this.announced = !1, this.questionStartedAt = ye(), this.questionId = null, this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.t = (e, t) => Ge(U(this.locale(), e), t);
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
    return W(e);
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
    this.clearAvailabilityTimer(), this.waitingUntil = void 0, this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.pendingIdkLatency = void 0, this.mnemonic = "", this.reportMessage = "", this.notice = "", this.forceEarlyCurrent = !1, this.questionStartedAt = ye(), this.questionId = this.session?.current_question?.question_id ?? null;
  }
  clearAvailabilityTimer() {
    this.availabilityTimer !== void 0 && (globalThis.clearTimeout(this.availabilityTimer), this.availabilityTimer = void 0);
  }
  scheduleCurrentQuestionAvailability() {
    const e = ga(this.session?.current_question);
    e === null || e <= Date.now() || (this.waitingUntil = new Date(e).toISOString(), this.availabilityTimer = globalThis.setTimeout(() => {
      this.availabilityTimer = void 0, this.waitingUntil = void 0, this.questionStartedAt = ye();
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
      this.availability = await me(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.readyAlternative = this.availability.available_now === 0 ? await Li(this.hass, this.dashboard, this.trackId, "learn") : void 0, this.reminder = await Ei(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.hasNotificationTarget = (await _t(this.hass, this.profile.profile_id)).some((i) => i.enabled), this.calibrationFollowup = await ea(
        this.hass,
        this.profile.profile_id,
        this.trackId
      ), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
      const t = [
        Xe(this.availability),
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
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await Ue(
          this.hass,
          this.profile.profile_id,
          e.trackId
        )), await this.refreshAvailability();
        return;
      }
      const t = await Oe(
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
    return Oi(e, this.locale(), this.t("learn.inAbout"), this.profile?.timezone);
  }
  continueCurrentEarly() {
    this.clearAvailabilityTimer(), this.waitingUntil = void 0, this.forceEarlyCurrent = !0, this.questionStartedAt = ye();
  }
  elapsedMs() {
    return Math.max(0, Math.round(ye() - this.questionStartedAt));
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
        const e = this.retryRequest?.session ?? this.session, t = await L(this.hass, e.id), i = t.version !== e.version || t.current_question?.question_id !== e.current_question?.question_id;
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
      const t = await L(this.hass, e.session.id);
      if (!(t.version === e.session.version && t.current_question?.question_id === e.questionId)) {
        this.applySession(t), this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("learn.answerApplied");
        return;
      }
      this.applySession(await Ze(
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
        this.reminder = await Pi(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderArmed");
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
        this.reminder = await Mi(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderCancelled");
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
        const e = await Zs(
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
    if (this.session === void 0 || !wa(this.session.answers)) return;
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
        await Ri(this.hass, this.profile.profile_id, this.session.track_id, this.lastKnownCardKey), this.lastKnownCardKey = void 0, this.knownNoticeVisible = !1, this.knownUndoTimer !== void 0 && globalThis.clearTimeout(this.knownUndoTimer), this.knownUndoTimer = void 0, this.notice = this.t("learn.knownUndone"), await this.refreshAvailability();
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async start(e = !1) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !si(this.profile))) {
      this.loading = !0, this.errorMessage = "", this.notice = "";
      try {
        const t = await Ue(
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
    if (!(this.hass === void 0 || !lt(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(await L(this.hass, e.session_id)), await this.refreshAvailability();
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
        this.applySession(await L(this.hass, this.session.id)), this.notice = this.t("learn.reloaded");
        return;
      } catch {
      }
    this.errorMessage = e instanceof Error ? e.message : String(e);
  }
  async finalizeIfDone(e) {
    return this.hass !== void 0 && e.status === "active" && e.current_question === null && e.question_count > 0 ? Ci(this.hass, e) : e;
  }
  async learningAction(e, t) {
    const i = this.session?.current_question;
    if (this.hass === void 0 || this.session === void 0 || i === null || i === void 0) return !1;
    const a = this.session, n = {
      kind: "learning",
      action: e,
      hint_used: this.hintUsed,
      presentation_to_answer_ms: t ?? this.elapsedMs(),
      ...this.forceEarlyCurrent ? { force_early: !0 } : {}
    };
    this.retryRequest = {
      session: a,
      questionId: i.question_id,
      answer: n
    }, this.loading = !0, this.errorMessage = "", this.beginSubmissionWatch();
    try {
      const o = await Ze(
        this.hass,
        a,
        i.question_id,
        n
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
        await zi(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          t.card_key,
          e
        );
        const i = await Ze(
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
        await Ni(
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
        await Di(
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
    return Xe(this.availability) === null ? l : this.hasNotificationTarget ? this.reminder?.active ? r`<ll-button
          variant="quiet"
          @click=${() => {
      this.cancelReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("learn.cancelReminder")}</ll-button
        >` : r`<ll-button
          variant="quiet"
          @click=${() => {
      this.armReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("learn.remindRecall")}</ll-button
        >` : r`<ll-button variant="quiet" @click=${() => de("settings")}
        >${this.t("learn.configureNotifications")}</ll-button
      >`;
  }
  /** Returns the one useful date: the next recall, else the next available card. */
  renderNextStep() {
    const e = Xe(this.availability), t = this.availability?.next_available_at_utc ?? null, i = e ?? t;
    if (i === null) return l;
    const a = e !== null ? "learn.nextRecall" : this.availability?.next_available_reason === "new_quota" ? "learn.quotaReset" : "learn.nextAvailable";
    return r`<p class="muted">${K(this.t(a), this.locale())} <strong>${this.dueLabel(i)}</strong></p>`;
  }
  renderContinueEarly(e) {
    const t = this.availability;
    return t === void 0 || t.forceable_early <= 0 ? l : r`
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
    return this.profile === void 0 ? l : si(this.profile) ? this.tracks().length === 0 ? r`<ll-card><p>${this.t("learn.noTracks")}</p></ll-card>` : r`
      <section class="stack">
        ${this.calibrationSetup ? this.renderCalibrationSetup() : this.session === void 0 || this.session.question_count === 0 ? this.renderSetup() : l}
        ${this.loading && this.session === void 0 ? r`<div class="notice" role="status">${this.t("learn.loading")}</div>` : l}
        ${this.errorMessage ? r`<div class="error" role="alert">
              <strong>${this.t("learn.error")}</strong>
              <div>${this.errorMessage}</div>
            </div>` : l}
        ${this.submissionSlow ? r`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("learn.answerUnconfirmed")}</strong>
              <div class="actions">
                <ll-button @click=${() => {
      this.verifySubmission();
    }}
                  >${this.t("learn.verify")}</ll-button
                >
                ${this.retryRequest === void 0 ? l : r`<ll-button @click=${() => {
      this.retrySubmission();
    }}
                      >${this.t("learn.retryAnswer")}</ll-button
                    >`}
              </div>
            </div>` : l}
        ${this.notice ? r`<div class="notice" role="status" aria-live="polite">${this.notice}</div>` : l}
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
        ${this.knownNoticeVisible && this.lastKnownCardKey !== void 0 ? r`<div class="known-snackbar" role="status" aria-live="polite">
              <span>${this.t("learn.knownPending")}</span>
              <ll-button @click=${() => {
      this.undoKnownAlready();
    }} ?disabled=${this.loading}
                >${this.t("learn.undo")}</ll-button
              >
            </div>` : l}
        ${this.concernedFilter === void 0 ? l : r`<locklearn-concerned-cards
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
    ` : r`<ll-card><p>${this.t("learn.readOnly")}</p></ll-card>`;
  }
  renderTrackChoice() {
    return r`
      <label class="field">
        <span>${this.t("learn.track")}</span>
        <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
          ${this.tracks().map(
      (e) => r`
              <option value=${e.track_id} ?selected=${e.track_id === this.trackId}>
                ${e.name} · ${e.source_language} → ${e.target_language}
              </option>
            `
    )}
        </select>
      </label>
    `;
  }
  renderCalibrationSetup() {
    return r`<ll-card>
      <section class="setup" aria-labelledby="calibration-title">
        <h2 id="calibration-title">${this.t("learn.calibrationTitle")}</h2>
        <p>${this.t("learn.calibrationHelp")}</p>
        ${this.renderTrackChoice()}
        ${ct({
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
    const e = this.availability, t = this.session === void 0 && lt(this.selectedTrack()?.last_session), i = e?.available_now ?? 0, a = !t && i === 0 && (e?.forceable_early ?? 0) > 0, n = t ? this.t("learn.resumeTitle") : i > 0 ? this.t(i === 1 ? "home.learnOne" : "home.learn", { n: i }) : e === void 0 ? this.t("learn.title") : this.t("learn.noCardsReady");
    return r`
      <h1>${this.t("learn.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.renderTrackChoice()}
          <h2>${n}</h2>
          ${t || i > 0 ? l : this.renderNextStep()}
          ${a ? this.renderContinueEarly(!0) : l}
          <div class="actions">
            ${t ? r`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t("learn.resume")}</ll-button
                >` : a ? l : r`<ll-button
                  variant="primary"
                  @click=${() => {
      this.start();
    }}
                  ?disabled=${this.loading}
                  >${this.t("learn.start")}</ll-button
                >`}
            ${this.renderSetupAlternatives()}
          </div>
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">${this.t(t ? "learn.resumeHelp" : "learn.startHelp")}</p>
              ${e === void 0 ? l : r`<dl>
                      <dt>${this.t("learn.cardsLeft")}</dt>
                      <dd>${e.new_cards}</dd>
                      <dt>${this.t("learn.startedCards")}</dt>
                      <dd>${e.introduced_cards}</dd>
                      <dt>${this.t("learn.waitingCards")}</dt>
                      <dd>${fa(e)}</dd>
                      <dt>${this.t("learn.newQuotaRemaining")}</dt>
                      <dd>${e.remaining_new_quota}</dd>
                    </dl>
                    ${i === 0 && e.next_available_at_utc === null ? r`<p class="muted">${this.t("learn.noExactTime")}</p>` : l}
                    ${Ui({
      t: this.t,
      blockers: e.blockers,
      due: (o) => this.dueLabel(o),
      onView: (o) => this.openConcerned(o),
      disabled: this.loading
    })}`}
            </div>
          </details>
        </div>
      </ll-card>
    `;
  }
  renderSetupAlternatives() {
    const e = this.availability;
    return e === void 0 ? l : r`
      ${(this.calibrationFollowup?.pending_count ?? 0) > 0 ? r`<ll-button
            @click=${() => {
      this.startCalibrationFollowup();
    }}
            ?disabled=${this.loading}
            >${this.t("learn.calibrationFollowup")}</ll-button
          >` : e.new_cards > 0 ? r`<ll-button
              variant="quiet"
              @click=${this.openCalibrationSetup}
              ?disabled=${this.loading}
              >${this.t("learn.quickCalibration")}</ll-button
            >` : l}
      ${this.readyAlternative === void 0 ? l : r`<ll-button
            @click=${() => {
      this.openReadyAlternative();
    }}
            ?disabled=${this.loading}
            >${this.t("learn.readyAlternative", {
      track: this.readyAlternative.trackName,
      mode: this.t(this.readyAlternative.mode === "learn" ? "learn.title" : "quiz.title")
    })}</ll-button
          >`}
      ${this.renderReminderAction()}
    `;
  }
  async startCalibrationFollowup() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.calibrationFollowup?.source_session_id === null || this.calibrationFollowup?.source_session_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await Ai(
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
    return e === null || this.session.status === "completed" ? this.renderCompleted() : r`
      ${qt({
      position: e.position,
      count: this.session.question_count,
      progressLabel: this.t("learn.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${this.waitingUntil !== void 0 ? this.renderWaiting(this.waitingUntil) : ma(e) ? this.renderIntroduction(e) : this.renderRetrieval(e)}
    `;
  }
  renderCompleted() {
    const e = (this.availability?.available_now ?? 0) > 0;
    return r`<ll-card>
      <section class="setup">
        <h2>${this.t("learn.completed")}</h2>
        <p>${this.t("learn.completedBody")}</p>
        ${this.renderNextStep()} ${e ? l : this.renderContinueEarly(!0)}
        <div class="actions">
          <ll-button
            variant=${e ? "primary" : "secondary"}
            @click=${() => {
      this.start();
    }}
            ?disabled=${this.loading}
            >${this.t("learn.newSession")}</ll-button
          >
          ${this.renderReminderAction()}
        </div>
      </section>
    </ll-card>`;
  }
  renderWaiting(e) {
    return r`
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
  renderIntroduction(e) {
    const t = e.payload.presentation;
    if (t === void 0) return l;
    const i = e.position + 1 >= (this.session?.question_count ?? 0);
    return r`
      <ll-card lit>
        <article class="question">
          <div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>
          <div class="content">
            ${t.introduction_blocks.map(
      (a, n) => X(a, n === 0)
    )}
          </div>
          <p class="muted">${this.t("learn.introductionHelp")}</p>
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
  renderRetrieval(e) {
    const t = e.payload.presentation;
    if (t === void 0) return l;
    const i = [...t.hint_blocks, ...t.mnemonic_blocks];
    return r`
      <ll-card lit>
        <article class="question">
          ${this.revealed ? l : r`<p class="muted">${this.t("learn.answerMentally")}</p>`}
          <div class="content">
            ${t.context.flatMap(
      (a) => a.blocks.map((n) => X(n))
    )}
            ${t.prompt.blocks.map((a) => X(a, !0))}
          </div>
          ${this.hintUsed ? r`
                <div class="notice" role="status">
                  ${i.map((a) => X(a))}
                  <p class="muted">${this.t("learn.hintUsed")}</p>
                </div>
              ` : l}
          ${this.revealed ? r`
                <div class="content answer" role="status">
                  <h3>${this.t("learn.answer")}</h3>
                  ${t.answer.blocks.map((a) => X(a, !0))}
                  ${this.pendingIdk ? r`<p>${this.t("learn.feedbackIdk")}</p>` : l}
                </div>
              ` : l}
          <div class="actions">
            ${this.revealed ? this.pendingIdk ? r`<ll-button
                    variant="primary"
                    @click=${() => {
      this.learningAction("idk", this.pendingIdkLatency);
    }}
                    ?disabled=${this.loading}
                    >${this.t("learn.continueSession")}</ll-button
                  >` : r`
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
                  ` : r`
                  <ll-button variant="primary" @click=${this.reveal} ?disabled=${this.loading}
                    >${this.t("learn.reveal")}</ll-button
                  >
                  <ll-button @click=${this.idk} ?disabled=${this.loading}
                    >${this.t("learn.idk")}</ll-button
                  >
                  ${i.length > 0 && !this.hintUsed ? r`<ll-button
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
    return r`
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
At.styles = [
  Qe,
  S`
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
let g = At;
f([
  h({ attribute: !1 })
], g.prototype, "hass");
f([
  h({ attribute: !1 })
], g.prototype, "profile");
f([
  h({ attribute: !1 })
], g.prototype, "dashboard");
f([
  h({ attribute: !1 })
], g.prototype, "externalSession");
f([
  c()
], g.prototype, "trackId");
f([
  c()
], g.prototype, "session");
f([
  c()
], g.prototype, "loading");
f([
  c()
], g.prototype, "errorMessage");
f([
  c()
], g.prototype, "notice");
f([
  c()
], g.prototype, "revealed");
f([
  c()
], g.prototype, "hintUsed");
f([
  c()
], g.prototype, "pendingIdk");
f([
  c()
], g.prototype, "pendingIdkLatency");
f([
  c()
], g.prototype, "mnemonic");
f([
  c()
], g.prototype, "reportMessage");
f([
  c()
], g.prototype, "waitingUntil");
f([
  c()
], g.prototype, "availability");
f([
  c()
], g.prototype, "forceEarlyCurrent");
f([
  c()
], g.prototype, "reminder");
f([
  c()
], g.prototype, "submissionSlow");
f([
  c()
], g.prototype, "retryRequest");
f([
  c()
], g.prototype, "lastKnownCardKey");
f([
  c()
], g.prototype, "knownNoticeVisible");
f([
  c()
], g.prototype, "concernedFilter");
f([
  c()
], g.prototype, "readyAlternative");
f([
  h({ type: Boolean })
], g.prototype, "levelTest");
f([
  c()
], g.prototype, "calibrationSetup");
f([
  c()
], g.prototype, "calibrationSize");
f([
  c()
], g.prototype, "hasNotificationTarget");
f([
  c()
], g.prototype, "knownBulkGuardVisible");
f([
  c()
], g.prototype, "calibrationFollowup");
globalThis.customElements !== void 0 && customElements.get("locklearn-learn-view") === void 0 && customElements.define("locklearn-learn-view", g);
const Ca = "_locklearn_orientation", za = /* @__PURE__ */ new Set([
  "scheduler.default_learning_count",
  "scheduler.default_quiz_count"
]);
function dt(s, e) {
  return s.filter((t) => {
    if (t.only_if === null) return !0;
    const i = e[t.only_if.question];
    return i !== void 0 && t.only_if.answers.includes(i);
  });
}
function Ra(s, e, t) {
  const i = dt(s, e);
  return t === null ? i : i.filter(
    (a) => a.id === t || a.only_if?.question === t
  );
}
function Fe(s, e) {
  const t = `${s}.child`;
  return e && t in Ie.en ? t : s;
}
function et(s, e) {
  return s.filter(
    (t) => t.because === e && !za.has(t.key)
  );
}
function ut(s, e) {
  const t = /* @__PURE__ */ new Date(`${s}T12:00:00Z`);
  return Number.isNaN(t.getTime()) ? s : new Intl.DateTimeFormat(e, { dateStyle: "long", timeZone: "UTC" }).format(t);
}
function ri(s) {
  if (typeof s != "object" || s === null) return null;
  const { start: e, end: t } = s;
  return typeof e == "string" && typeof t == "string" ? { start: e, end: t } : null;
}
function Ea(s, e, t, i) {
  const a = (o, u) => t(e === 1 ? o : u).replace("{n}", String(e)), n = (o, u) => u === null ? t("orientation.effect.none") : t(o).replace("{start}", u.start).replace("{end}", u.end);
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
      return n(
        "orientation.effect.window",
        Array.isArray(e) ? ri(e[0]) : null
      );
    case "quiet_hours":
      return n("orientation.effect.quiet", ri(e));
    case "learning_preferences.session_notice_minutes":
      return a("orientation.effect.notice", "orientation.effect.notice");
    case "learning_preferences.exam_date":
      return t("orientation.effect.examDate").replace(
        "{date}",
        ut(String(e), i)
      );
    default: {
      const o = `orientation.effect.${s.split(".").at(-1)}.${String(e)}`;
      return o in Ie.en ? t(o) : String(e);
    }
  }
}
function Hi(s) {
  const e = s?.settings?.learning_preferences, t = typeof e == "object" && e !== null ? e.quiz_format : void 0;
  return t === "mcq" || t === "free_text" ? t : "mixed";
}
function Pa(s) {
  return s?.role === "owner" && s.settings !== void 0 && !(Ca in s.settings);
}
function ht(s) {
  return s != null && ["quiz", "calibration"].includes(s.session_type) && ["active", "paused"].includes(s.status);
}
function Be(s) {
  return s !== void 0 && s.role !== "viewer";
}
function Ma(s) {
  return s?.payload.quiz;
}
function tt(s) {
  return s?.format === "mcq" || s?.format === "cloze_mcq";
}
function ni(s) {
  return s?.format === "free_text" && s.result === "wrong" && s.reportable && typeof s.submitted_text == "string" && s.grading_policy_kind !== void 0 && s.grading_policy_version !== void 0 && s.normalization_version !== void 0;
}
function ji(s) {
  if (s.format === "cloze_mcq") return { key: "quiz.askCloze" };
  const e = s.answer_role === "reading";
  return s.format === "mcq" ? { key: e ? "quiz.askReading" : "quiz.askChoice" } : e && s.answer_script ? { key: "quiz.askTypeReading", script: s.answer_script } : s.answer_language ? { key: "quiz.askTypeIn", language: s.answer_language } : { key: "quiz.askType" };
}
function Na(s, e) {
  const t = e.selected_answer_id === s.answer_id;
  return t && e.result === "correct" || e.reveal_correct_answer && e.correct_answer === s.text ? "good" : t ? "bad" : "rest";
}
var Da = Object.defineProperty, w = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Da(e, t, a), a;
};
function it() {
  return globalThis.performance?.now() ?? Date.now();
}
const Ct = class Ct extends x {
  constructor() {
    super(...arguments), this.trackId = "", this.format = "mixed", this.focusChoice = "all", this.loading = !1, this.errorMessage = "", this.notice = "", this.freeText = "", this.hintUsed = !1, this.submissionSlow = !1, this.hasNotificationTarget = !1, this.announced = !1, this.questionStartedAt = it(), this.questionId = null, this.formatSource = "", this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.t = (e, t) => Ge(U(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), globalThis.addEventListener("focus", this.refreshOnReturn), globalThis.addEventListener("online", this.refreshOnReturn), globalThis.addEventListener("pageshow", this.refreshOnReturn), document.addEventListener("visibilitychange", this.refreshOnReturn);
  }
  disconnectedCallback() {
    this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer), this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), globalThis.removeEventListener("focus", this.refreshOnReturn), globalThis.removeEventListener("online", this.refreshOnReturn), globalThis.removeEventListener("pageshow", this.refreshOnReturn), document.removeEventListener("visibilitychange", this.refreshOnReturn), super.disconnectedCallback();
  }
  willUpdate(e) {
    if (!e.has("profile")) return;
    const t = Hi(this.profile), i = `${this.profile?.profile_id ?? ""}:${t}`;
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
    return W(e);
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
    this.feedback = void 0, this.pendingAnswer = void 0, this.pendingSession = void 0, this.freeText = "", this.hintUsed = !1, this.notice = "", this.questionStartedAt = it(), this.questionId = this.session?.current_question?.question_id ?? null;
  }
  applySession(e) {
    const i = (e.current_question?.question_id ?? null) !== this.questionId;
    this.session = e, i && this.resetQuestionUi();
  }
  async refreshAvailability() {
    if (this.hass === void 0 || this.profile === void 0 || this.trackId === "") {
      this.availability = void 0;
      return;
    }
    try {
      this.availability = await me(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.focusChoice !== "all" && (this.availability.focus_counts?.[this.focusChoice] ?? 0) === 0 && (this.focusChoice = "all"), this.readyAlternative = this.availability.available_now === 0 ? await Li(this.hass, this.dashboard, this.trackId, "quiz") : void 0, this.reminder = await Ei(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.hasNotificationTarget = (await _t(this.hass, this.profile.profile_id)).some((t) => t.enabled), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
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
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await Oe(
          this.hass,
          this.profile.profile_id,
          e.trackId,
          void 0,
          this.format
        )), await this.refreshAvailability();
        return;
      }
      const t = await Ue(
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
    return Oi(e, this.locale(), this.t("quiz.inAbout"), this.profile?.timezone);
  }
  elapsedMs() {
    return Math.max(0, Math.round(it() - this.questionStartedAt));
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
        const e = this.retryRequest?.session ?? this.session, t = await L(this.hass, e.id), i = t.version !== e.version || t.current_question?.question_id !== e.current_question?.question_id;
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
      const t = await L(this.hass, e.session.id);
      if (!(t.version === e.session.version && t.current_question?.question_id === e.questionId)) {
        this.applySession(t), this.retryRequest = void 0, this.endSubmissionWatch(), this.notice = this.t("quiz.answerApplied");
        return;
      }
      const a = await ze(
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
        this.reminder = await Pi(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderArmed");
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
        this.reminder = await Mi(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderCancelled");
      } finally {
        this.loading = !1;
      }
    }
  }
  async start() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !Be(this.profile))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(
          await Oe(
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
    if (!(this.hass === void 0 || !ht(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(await L(this.hass, e.session_id)), await this.refreshAvailability();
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
        this.applySession(await L(this.hass, this.session.id)), this.notice = this.t("quiz.reloaded");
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
      this.feedback = await Js(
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
      const n = await ze(
        this.hass,
        a,
        t.question_id,
        i
      );
      this.feedback = n.feedback, this.pendingAnswer = void 0, this.pendingSession = n.session, this.retryRequest = void 0;
    } catch (n) {
      await this.recover(n);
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
      const a = await ze(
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
    this.hass !== void 0 && t.status === "active" && t.current_question === null && t.question_count > 0 && (t = await Ci(this.hass, t)), this.applySession(t), await this.refreshAvailability();
  }
  async startLearningAfterCalibration() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.session?.track_id === null || this.session?.track_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await Ai(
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
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || this.session.track_id === null || e === null || e === void 0 || this.feedback === void 0 || this.pendingAnswer === void 0 || !ni(this.feedback))) {
      this.loading = !0, this.errorMessage = "";
      try {
        if ((await Xs(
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
        }, a = await ze(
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
        await Ni(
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
    return this.availability?.available_now !== 0 || this.availability.next_available_at_utc === null ? l : this.hasNotificationTarget ? this.reminder?.active ? r`<ll-button
          variant="quiet"
          @click=${() => {
      this.cancelReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("quiz.cancelReminder")}</ll-button
        >` : r`<ll-button
          variant="quiet"
          @click=${() => {
      this.armReminder();
    }}
          ?disabled=${this.loading}
          >${this.t("quiz.remindMe")}</ll-button
        >` : r`<ll-button variant="quiet" @click=${() => de("settings")}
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
    return this.profile === void 0 ? l : Be(this.profile) ? this.tracks().length === 0 ? r`<ll-card><p>${this.t("quiz.noTracks")}</p></ll-card>` : r`
      <section class="stack">
        ${this.session === void 0 || this.session.question_count === 0 ? this.renderSetup() : l}
        ${this.submissionSlow ? r`<div class="notice" role="status" aria-live="polite">
              <strong>${this.t("quiz.answerUnconfirmed")}</strong>
              <div class="actions">
                <ll-button @click=${() => {
      this.verifySubmission();
    }}
                  >${this.t("quiz.verify")}</ll-button
                >
                ${this.retryRequest === void 0 ? l : r`<ll-button @click=${() => {
      this.retrySubmission();
    }}
                      >${this.t("quiz.retryAnswer")}</ll-button
                    >`}
              </div>
            </div>` : l}
        ${this.errorMessage ? r`<div class="error" role="alert">
              <strong>${this.t("quiz.error")}</strong>
              <div>${this.errorMessage}</div>
            </div>` : l}
        ${this.notice ? r`<div class="notice" role="status" aria-live="polite">${this.notice}</div>` : l}
        ${this.renderSession()}
        ${this.concernedFilter === void 0 ? l : r`<locklearn-concerned-cards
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
    ` : r`<ll-card><p>${this.t("quiz.readOnly")}</p></ll-card>`;
  }
  renderSetup() {
    const e = this.availability, t = this.selectedTrack()?.last_session, i = this.session === void 0 && ht(t), a = i && t?.session_type === "calibration", n = e?.available_now ?? 0, o = e?.introduced_cards ?? 0, u = i ? this.t(a ? "quiz.resumeCalibrationTitle" : "quiz.resumeTitle") : n > 0 ? this.t(n === 1 ? "home.reviewOne" : "home.review", { n }) : e === void 0 ? this.t("quiz.title") : this.t("quiz.notReadyTitle");
    return r`
      <h1>${this.t("quiz.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <label class="field">
            <span>${this.t("quiz.track")}</span>
            <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
              ${this.tracks().map(
      (d) => r`
                  <option value=${d.track_id} ?selected=${d.track_id === this.trackId}>
                    ${d.name} · ${d.source_language} → ${d.target_language}
                  </option>
                `
    )}
            </select>
          </label>
          <h2>${u}</h2>
          ${i || n > 0 || e === void 0 ? l : o === 0 ? r`<p>${this.t("quiz.learnFirst")}</p>` : e.next_available_at_utc === null ? l : r`<p class="muted">
                    ${K(this.t("quiz.nextCard"), this.locale())}
                    <strong>${this.dueLabel(e.next_available_at_utc)}</strong>
                  </p>`}
          ${i ? l : this.renderFocusChoice()}
          ${i ? l : ct({
      name: "quiz-format",
      legend: this.t("quiz.format"),
      choices: [
        { value: "mixed", label: this.t("quiz.formatMixed") },
        { value: "mcq", label: this.t("quiz.formatMcq") },
        { value: "free_text", label: this.t("quiz.formatFreeText") },
        { value: "cloze_mcq", label: this.t("quiz.formatCloze") }
      ],
      value: this.format,
      onChange: (d) => this.format = d,
      disabled: this.loading
    })}
          ${!i && this.format === "free_text" ? r`<p class="muted">${this.t("quiz.formatFreeTextHelp")}</p>` : l}
          <div class="actions">
            ${i ? r`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t(a ? "quiz.resumeCalibration" : "quiz.resume")}</ll-button
                >` : r`<ll-button
                  variant=${e !== void 0 && n === 0 ? "secondary" : "primary"}
                  @click=${() => {
      this.start();
    }}
                  ?disabled=${this.loading}
                  >${this.t("quiz.start")}</ll-button
                >`}
            ${this.readyAlternative === void 0 ? l : r`<ll-button
                  @click=${() => {
      this.openReadyAlternative();
    }}
                  ?disabled=${this.loading}
                  >${this.t("quiz.readyAlternative", {
      track: this.readyAlternative.trackName,
      mode: this.t(
        this.readyAlternative.mode === "learn" ? "learn.title" : "quiz.title"
      )
    })}</ll-button
                >`}
            ${this.renderReminderButton()}
          </div>
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">
                ${this.t(
      i ? a ? "quiz.resumeCalibrationHelp" : "quiz.resumeHelp" : "quiz.startHelp"
    )}
              </p>
              ${e === void 0 ? l : r`<dl>
                      <dt>${this.t("quiz.startedCards")}</dt>
                      <dd>${o}</dd>
                      <dt>${this.t("quiz.readyCards")}</dt>
                      <dd>${n}</dd>
                    </dl>
                    ${n === 0 && o > 0 && e.next_available_at_utc === null ? r`<p class="muted">${this.t("quiz.noExactTime")}</p>` : l}
                    ${Ui({
      t: this.t,
      blockers: e.blockers,
      due: (d) => this.dueLabel(d),
      onView: (d) => this.openConcerned(d),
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
    return e === void 0 || (this.availability?.available_now ?? 0) === 0 ? l : ct({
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
    const e = this.session.current_question, t = Ma(e);
    return r`
      ${qt({
      position: e.position,
      count: this.session.question_count,
      progressLabel: this.t("quiz.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${t === void 0 ? r`<ll-card><p>${this.t("quiz.invalidQuestion")}</p></ll-card>` : this.renderQuestion(t)}
    `;
  }
  renderCompleted(e) {
    const t = e.type === "calibration", i = e.calibration_summary;
    return r`
      <ll-card>
        <section class="setup">
          <h2>${this.t(t ? "quiz.calibrationCompleted" : "quiz.completed")}</h2>
          <p>${this.t(t ? "quiz.calibrationCompletedBody" : "quiz.completedBody")}</p>
          ${t && i !== void 0 ? r`<dl>
                <dt>${this.t("quiz.calibrationKnown")}</dt>
                <dd>${i.known}</dd>
                <dt>${this.t("quiz.calibrationNeedsLearning")}</dt>
                <dd>${i.needs_learning}</dd>
              </dl>` : l}
          <div class="actions">
            ${t && (i?.needs_learning ?? 0) > 0 ? r`<ll-button
                  variant="primary"
                  @click=${() => {
      this.startLearningAfterCalibration();
    }}
                  ?disabled=${this.loading}
                  >${this.t("quiz.learnRemaining")}</ll-button
                >` : l}
            ${t ? (this.availability?.available_now ?? 0) > 0 ? r`<ll-button @click=${() => {
      this.start();
    }} ?disabled=${this.loading}
                    >${this.t("quiz.start")}</ll-button
                  >` : l : r`<ll-button variant="primary" @click=${() => {
      this.start();
    }} ?disabled=${this.loading}
                  >${this.t("quiz.newSession")}</ll-button
                >`}
          </div>
        </section>
      </ll-card>
    `;
  }
  renderQuestion(e) {
    const t = this.feedback, { key: i, script: a, language: n } = ji(e), o = this.locale();
    return r`
      <ll-card lit>
        <article class="question">
          <h2 class="ask">
            ${this.t(i, {
      script: ai("script", a, o),
      language: ai("language", n, o)
    })}
          </h2>
          ${e.context_hint ? r`<p class="muted">
                ${K(this.t("quiz.context"), this.locale())}
                ${E(e.context_hint, e.context_language)}
              </p>` : l}
          <div class="prompt">${E(e.prompt_text, e.prompt_language)}</div>
          ${this.hintUsed ? r`<div class="notice" role="status">
                ${e.hint_blocks.map((u) => X(u))}
                <p class="muted">${this.t("quiz.hintUsed")}</p>
              </div>` : l}
          ${tt(e) ? t === void 0 ? this.renderAnswerChoices(e) : this.renderAnsweredOptions(e, t) : t === void 0 ? this.renderTextInput(e) : l}
          ${t === void 0 ? l : this.renderFeedback(e, t)}
          <div class="actions">
            ${t === void 0 && e.hint_blocks.length > 0 && !this.hintUsed ? r`<ll-button variant="quiet" @click=${this.showHint} ?disabled=${this.loading}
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
    return r`
      <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
        ${e.options.map(
      (t, i) => r`
            <button
              class="option"
              @click=${() => {
        this.submitDirect({ selected_answer_id: t.answer_id });
      }}
              ?disabled=${this.loading}
            >
              <span>${i + 1}. ${E(t.text, t.language)}</span>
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
    return r`<ul class="options" aria-label=${this.t("quiz.answers")}>
      ${e.options.map((i) => {
      const a = Na(i, t);
      return r`<li class="option ${a}">
          ${a === "good" ? ue.check : a === "bad" ? ue.close : l}
          <span>${E(i.text, i.language)}</span>
          ${a === "rest" ? l : r`<small
                >${this.t(a === "good" ? "quiz.correctAnswer" : "quiz.yourChoice")}</small
              >`}
        </li>`;
    })}
    </ul>`;
  }
  renderTextInput(e) {
    return r`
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
    const i = tt(e) ? void 0 : t.selected_answer ?? t.submitted_text, a = t.result === "correct" ? "ok" : t.result === "wrong" ? "ko" : "";
    return r`
      <div class="verdict" role="status" aria-live="polite">
        <h3 class=${a}>${this.feedbackLabel(t.result)}</h3>
        ${i ? r`<p>
              ${K(this.t("quiz.yourAnswer"), this.locale())} ${E(i, e.answer_language)}
            </p>` : l}
        ${!tt(e) && t.reveal_correct_answer && t.correct_answer ? r`<p>
              ${K(this.t("quiz.correctAnswer"), this.locale())}
              <strong>${E(t.correct_answer, e.answer_language)}</strong>
            </p>` : l}
        ${t.contrastive_feedback ? r`<p>${this.t("quiz.contrastive")}</p>` : l}
        <div class="actions">
          ${this.pendingSession !== void 0 ? r`<ll-button
                variant="primary"
                @click=${() => {
      this.advanceCommitted();
    }}
                ?disabled=${this.loading}
                >${this.t("quiz.continue")}</ll-button
              >` : r`<ll-button
                variant="primary"
                @click=${() => {
      this.submitProvisional();
    }}
                ?disabled=${this.loading}
                >${this.t(
      t.result === "wrong" ? "quiz.showCorrection" : "quiz.continue"
    )}</ll-button
              >`}
          ${ni(t) ? r`<ll-button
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
Ct.styles = [
  Qe,
  S`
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
let b = Ct;
w([
  h({ attribute: !1 })
], b.prototype, "hass");
w([
  h({ attribute: !1 })
], b.prototype, "profile");
w([
  h({ attribute: !1 })
], b.prototype, "dashboard");
w([
  h({ attribute: !1 })
], b.prototype, "externalSession");
w([
  c()
], b.prototype, "trackId");
w([
  c()
], b.prototype, "format");
w([
  c()
], b.prototype, "focusChoice");
w([
  c()
], b.prototype, "session");
w([
  c()
], b.prototype, "loading");
w([
  c()
], b.prototype, "errorMessage");
w([
  c()
], b.prototype, "notice");
w([
  c()
], b.prototype, "feedback");
w([
  c()
], b.prototype, "pendingAnswer");
w([
  c()
], b.prototype, "pendingSession");
w([
  c()
], b.prototype, "freeText");
w([
  c()
], b.prototype, "hintUsed");
w([
  c()
], b.prototype, "availability");
w([
  c()
], b.prototype, "reminder");
w([
  c()
], b.prototype, "submissionSlow");
w([
  c()
], b.prototype, "retryRequest");
w([
  c()
], b.prototype, "concernedFilter");
w([
  c()
], b.prototype, "readyAlternative");
w([
  c()
], b.prototype, "hasNotificationTarget");
globalThis.customElements !== void 0 && customElements.get("locklearn-quiz-view") === void 0 && customElements.define("locklearn-quiz-view", b);
var La = Object.defineProperty, C = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && La(e, t, a), a;
};
const Ia = ["vocabulary", "kanji", "grammar", "expression", "sentence"];
function Z(s) {
  return s.currentTarget.value;
}
const zt = class zt extends x {
  constructor() {
    super(...arguments), this.trackId = "", this.count = 20, this.contentTypes = [], this.direction = "any", this.packId = "", this.level = "", this.tags = "", this.shuffle = !0, this.optionCount = 4, this.history = [], this.busy = !1, this.error = "", this.announced = !1, this.t = (e, t) => Ge(U(this.locale(), e), t);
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
      const t = await la(this.hass, e);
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
      !this.hass || !this.profile || !this.trackId || (this.session = await ra(this.hass, this.profile.profile_id, this.trackId, {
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
      !this.hass || !this.session || this.session.status !== "active" || (this.session = await ca(this.hass, this.session, !0));
    });
  }
  resume() {
    this.perform(async () => {
      const e = this.dashboard?.tracks.find((t) => t.track_id === this.trackId)?.last_session;
      !this.hass || e?.session_type !== "exam" || (this.session = await L(this.hass, e.session_id), this.session.status === "completed" && (this.result = await ti(this.hass, this.session.id)));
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
      const t = await L(this.hass, e.attempt_id);
      this.session = t, this.result = e.status === "completed" ? await ti(this.hass, e.attempt_id) : void 0, t.track_id && (this.trackId = t.track_id);
    });
  }
  answer(e) {
    this.perform(async () => {
      !this.hass || !this.session?.current_question || (this.session = await na(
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
      const e = await oa(this.hass, this.session);
      this.session = e.session, this.result = e.result, await this.loadHistory(this.profile?.profile_id ?? "");
    });
  }
  locale() {
    return W(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  readOnly() {
    return this.profile?.role === "viewer";
  }
  back() {
    this.session = void 0, this.result = void 0, this.error = "", this.dispatchEvent(new CustomEvent("locklearn-session-left", { bubbles: !0, composed: !0 }));
  }
  render() {
    return this.profile ? r`<section class="stack">
      ${this.session === void 0 ? this.renderSetup() : this.result !== void 0 ? this.renderResult(this.result) : this.session.status === "paused" ? this.renderPaused() : this.renderRunning(this.session)}
      ${this.error ? r`<p class="error" role="alert">${this.error}</p>` : l}
    </section>` : r`<ll-card><p>${this.t("exam.noProfile")}</p></ll-card>`;
  }
  renderSetup() {
    const e = this.dashboard?.tracks ?? [], t = e.find((n) => n.track_id === this.trackId)?.last_session, i = t?.session_type === "exam" && ["active", "paused", "completed"].includes(t.status), a = i && t.status !== "completed";
    return r`
      <h1>${this.t("exam.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <h2>${this.t("exam.setupTitle")}</h2>
          <p>${this.t("exam.rules")}</p>
          <label class="field">
            <span>${this.t("learn.track")}</span>
            <select
              .value=${this.trackId}
              @change=${(n) => this.trackId = Z(n)}
            >
              ${e.map(
      (n) => r`<option
                  value=${n.track_id}
                  ?selected=${n.track_id === this.trackId}
                >
                  ${n.name}
                </option>`
    )}
            </select>
          </label>
          <label class="field">
            <span>${this.t("exam.count")}</span>
            <select
              .value=${String(this.count)}
              @change=${(n) => this.count = Number(Z(n))}
            >
              ${[10, 20, 30, 40].map(
      (n) => r`<option value=${n} ?selected=${n === this.count}>${n}</option>`
    )}
            </select>
          </label>
          <div class="actions">
            ${this.readOnly() ? l : r`<ll-button
                  variant=${a ? "secondary" : "primary"}
                  @click=${this.begin}
                  ?disabled=${this.busy || !this.trackId}
                  >${this.t("exam.start")}</ll-button
                >`}
            ${i ? r`<ll-button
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
      ${this.history.length === 0 ? l : r`<ll-card>
            <div class="setup">
              <h2>${this.t("exam.history")}</h2>
              <ul class="options">
                ${this.history.map(
      (n) => r`<li>
                    <button
                      class="option"
                      @click=${() => this.openHistory(n)}
                      ?disabled=${this.busy}
                    >
                      <span>${this.date(n.started_at_utc)}</span>
                      <small
                        >${n.status === "completed" ? `${n.correct_count} / ${n.question_count}` : this.t("exam.unfinished")}</small
                      >
                    </button>
                  </li>`
    )}
              </ul>
            </div>
          </ll-card>`}
    `;
  }
  renderExamOptions() {
    return r`
      <fieldset class="choice-group">
        <legend>${this.t("exam.contentTypes")}</legend>
        <div class="choice-list">
          ${Ia.map(
      (e) => r`<label class="choice">
              <input
                type="checkbox"
                .checked=${this.contentTypes.includes(e)}
                @change=${(t) => {
        const i = t.currentTarget.checked;
        this.contentTypes = i ? [...this.contentTypes, e] : this.contentTypes.filter((a) => a !== e);
      }}
              />
              <span>${this.t(`exam.type.${e}`)}</span>
            </label>`
    )}
        </div>
      </fieldset>
      <p class="muted">${this.t("exam.contentTypesHelp")}</p>
      <label class="field">
        <span>${this.t("exam.direction")}</span>
        <select
          .value=${this.direction}
          @change=${(e) => this.direction = Z(e)}
        >
          ${["any", "forward", "reverse"].map(
      (e) => r`<option value=${e} ?selected=${e === this.direction}>
              ${this.t(`exam.direction.${e}`)}
            </option>`
    )}
        </select>
      </label>
      <label class="field">
        <span>${this.t("exam.optionCount")}</span>
        <select
          .value=${String(this.optionCount)}
          @change=${(e) => this.optionCount = Number(Z(e))}
        >
          ${[2, 3, 4, 5, 6].map(
      (e) => r`<option value=${e} ?selected=${e === this.optionCount}>${e}</option>`
    )}
        </select>
      </label>
      <label class="field">
        <span>${this.t("exam.pack")}</span>
        <input
          .value=${this.packId}
          @input=${(e) => this.packId = Z(e)}
        />
      </label>
      <label class="field">
        <span>${this.t("exam.level")}</span>
        <input .value=${this.level} @input=${(e) => this.level = Z(e)} />
      </label>
      <label class="field">
        <span>${this.t("exam.tags")}</span>
        <input .value=${this.tags} @input=${(e) => this.tags = Z(e)} />
      </label>
      <label class="choice">
        <input
          type="checkbox"
          .checked=${this.shuffle}
          @change=${(e) => this.shuffle = e.currentTarget.checked}
        />
        <span>${this.t("exam.shuffle")}</span>
      </label>
    `;
  }
  renderPaused() {
    return r`<ll-card lit>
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
      return r`<ll-card lit>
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
    return r`
      ${qt({
      position: t.position,
      count: e.question_count,
      progressLabel: this.t("exam.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.back(),
      disabled: this.busy
    })}
      <ll-card lit>
        <article class="question">
          <h2 class="ask">${this.t(ji(i).key)}</h2>
          ${i.context_hint ? r`<p class="muted">
                ${K(this.t("quiz.context"), this.locale())} ${E(i.context_hint, i.context_language)}
              </p>` : l}
          <div class="prompt">${E(i.prompt_text, i.prompt_language)}</div>
          <div class="options" role="group" aria-label=${this.t("quiz.answers")}>
            ${i.options.map(
      (n) => r`<button
                class="option"
                ?disabled=${a}
                @click=${() => this.answer(n.answer_id)}
              >
                <span>${E(n.text, n.language)}</span>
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
      </ll-card>
    `;
  }
  renderResult(e) {
    const t = e.questions.filter((i) => i.result !== "correct");
    return r`<ll-card>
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
      ${t.length === 0 ? r`<p>${this.t("exam.noMistake")}</p>` : r`<h2>${this.t("exam.mistakes")}</h2>
            ${t.map(
      (i) => r`<ll-card class="mistake">
                <div class="setup">
                  <h3>${E(i.prompt, i.prompt_language)}</h3>
                  ${i.context ? r`<p class="muted">
                        ${E(i.context, i.context_language)}
                      </p>` : l}
                  <p>
                    ${K(this.t("quiz.yourAnswer"), this.locale())}
                    ${i.given === null ? this.t("quiz.idk") : E(i.given, i.given_language)}
                  </p>
                  <p>
                    ${K(this.t("quiz.correctAnswer"), this.locale())}
                    <strong>${E(i.correct, i.correct_language)}</strong>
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
zt.styles = [
  Qe,
  S`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .mistake {
        border-inline-start: 3px solid var(--ll-lamp-text);
      }
    `
];
let T = zt;
C([
  h({ attribute: !1 })
], T.prototype, "hass");
C([
  h({ attribute: !1 })
], T.prototype, "profile");
C([
  h({ attribute: !1 })
], T.prototype, "dashboard");
C([
  c()
], T.prototype, "trackId");
C([
  c()
], T.prototype, "count");
C([
  c()
], T.prototype, "contentTypes");
C([
  c()
], T.prototype, "direction");
C([
  c()
], T.prototype, "packId");
C([
  c()
], T.prototype, "level");
C([
  c()
], T.prototype, "tags");
C([
  c()
], T.prototype, "shuffle");
C([
  c()
], T.prototype, "optionCount");
C([
  c()
], T.prototype, "session");
C([
  c()
], T.prototype, "result");
C([
  c()
], T.prototype, "history");
C([
  c()
], T.prototype, "busy");
C([
  c()
], T.prototype, "error");
customElements.define("locklearn-exam-view", T);
const Oa = (s) => (...e) => ({ _$litDirective$: s, values: e });
let Ua = class {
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
const Ha = {}, ja = (s, e = Ha) => s._$AH = e;
const Re = Oa(class extends Ua {
  constructor() {
    super(...arguments), this.key = l;
  }
  render(s, e) {
    return this.key = s, e;
  }
  update(s, [e, t]) {
    return e !== this.key && (ja(s), this.key = e), t;
  }
});
var Fa = Object.defineProperty, k = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Fa(e, t, a), a;
};
function F(s, e, t) {
  const i = Number.parseInt(String(s ?? ""), 10);
  return Number.isFinite(i) && i >= t ? i : e;
}
function st(s, e) {
  const t = String(s ?? "").trim();
  if (t === "") return null;
  const i = Number.parseInt(t, 10);
  return Number.isFinite(i) && i >= e ? i : null;
}
function oe(s, e, t, i) {
  const a = Number.parseFloat(String(s ?? ""));
  return Number.isFinite(a) && a >= t && a <= i ? a : e;
}
function $e(s) {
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
function le(s, e) {
  if (s === "ja-Latn")
    return e === "fr" ? "Japonais (rōmaji)" : "Japanese (romaji)";
  try {
    const t = s.split("-", 1)[0] ?? s;
    return new Intl.DisplayNames([e], { type: "language" }).of(t) ?? s;
  } catch {
    return s;
  }
}
function J(s, e) {
  const t = s?.[e];
  return typeof t == "object" && t !== null ? t : {};
}
function Ba(s) {
  return s === "owner";
}
function Wa(s) {
  return s === "owner" || s === "editor";
}
const Rt = class Rt extends x {
  constructor() {
    super(...arguments), this.route = "profiles", this.tracks = [], this.packs = [], this.notificationTargets = [], this.notificationCandidates = [], this.members = [], this.shareTargets = [], this.createTrackPackId = "", this.createTrackSource = "", this.forecasts = {}, this.forecastPlans = {}, this.packDiffTrack = "", this.packDiffTarget = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.dirtyScopes = /* @__PURE__ */ new Set(), this.formResetVersions = {}, this.saveFeedback = {};
  }
  updated(e) {
    (e.has("profile") || e.has("route")) && this.load();
  }
  locale() {
    return W(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  t(e) {
    return U(this.locale(), e);
  }
  isOwner() {
    return Ba(this.profile?.role);
  }
  canEditTrack() {
    return Wa(this.profile?.role);
  }
  async load() {
    if (this.hass !== void 0) {
      if (this.profile === void 0) {
        this.tracks = [], this.packs = [], this.notificationTargets = [], this.notificationCandidates = [], this.members = [], this.shareTargets = [];
        return;
      }
      this.loading = !0, this.errorMessage = "";
      try {
        [this.tracks, this.packs] = await Promise.all([
          qi(this.hass, this.profile.profile_id),
          Fs(this.hass)
        ]), this.notificationTargets = this.canEditTrack() ? await _t(this.hass, this.profile.profile_id) : [], this.notificationCandidates = this.isOwner() && this.route === "settings" ? await Ms(this.hass, this.profile.profile_id) : [], this.packs.some((e) => e.pack_version_id === this.createTrackPackId) || (this.createTrackPackId = this.packs[0]?.pack_version_id ?? "", this.createTrackSource = ""), this.isOwner() && this.route === "profiles" ? [this.members, this.shareTargets] = await Promise.all([
          Rs(this.hass, this.profile.profile_id),
          Es(this.hass, this.profile.profile_id)
        ]) : (this.members = [], this.shareTargets = []);
      } catch (e) {
        this.errorMessage = $e(e);
      } finally {
        this.loading = !1;
      }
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
    const t = this.locale() === "fr";
    return this.submittingScope === e ? t ? "Enregistrement…" : "Saving…" : this.saveFeedback[e] === "error" ? t ? "Échec de l’enregistrement" : "Save failed" : this.isScopeDirty(e) ? t ? "Modifications non enregistrées" : "Unsaved changes" : this.saveFeedback[e] === "saved" ? t ? "Enregistré ✓" : "Saved ✓" : this.t("form.pristine");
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
      this.saveFeedback = { ...this.saveFeedback, [e]: "error" }, this.errorMessage = $e(a);
    } finally {
      this.loading = !1, this.submittingScope = void 0;
    }
  }
  async saveTrackDetails(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const i = new FormData(t), a = J(e.settings, "scheduler"), n = e.content_weights ?? {}, o = i.getAll("notificationTarget").map(String), u = this.defaultReminderCounts(), d = (m, A) => {
      const D = F(i.get(A), Number(a[m] ?? u[m]), 0);
      return a[m] === void 0 && D === u[m] ? {} : { [m]: D };
    }, p = {
      vocabulary: oe(i.get("weightVocabulary"), Number(n.vocabulary ?? 1), 0, 100),
      kanji: oe(i.get("weightKanji"), Number(n.kanji ?? 1), 0, 100),
      grammar: oe(i.get("weightGrammar"), Number(n.grammar ?? 1), 0, 100),
      expression: oe(i.get("weightExpression"), Number(n.expression ?? 1), 0, 100)
    }, v = this.scopeKey(e.track_id, "details");
    return await this.mutateScope(
      v,
      () => Hs(this.hass, e.track_id, {
        name: String(i.get("name") ?? e.name),
        source_language: String(i.get("source") ?? e.source_language ?? "").trim(),
        target_language: String(i.get("target") ?? e.target_language ?? "").trim(),
        status: String(i.get("status") ?? e.status),
        priority: F(i.get("priority"), e.priority, 1),
        content_weights: p,
        scheduler_settings: {
          ...d("learning_count", "learningCount"),
          ...d("quiz_count", "quizCount"),
          ...o.length === 0 ? {} : { target_ids: o }
        }
      }),
      this.t("manage.saved")
    ), !this.isScopeDirty(v);
  }
  async savePlanScope(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const i = this.scopeKey(e.track_id, "plan"), a = this.planFrom(t);
    return await this.mutateScope(
      i,
      () => ei(this.hass, e.track_id, a),
      this.t("manage.saved")
    ), !this.isScopeDirty(i);
  }
  async saveProfileSettings(e) {
    if (this.hass === void 0 || this.profile === void 0 || !this.validateScope(e)) return !1;
    const t = this.profileSettingsScope(), i = new FormData(e), a = this.profile.settings ?? {}, n = J(a, "scheduler");
    return await this.mutateScope(
      t,
      () => Yt(this.hass, this.profile.profile_id, {
        settings_patch: {
          session_length_cards: F(i.get("session"), 20, 1),
          max_new_per_day_cards: F(i.get("new"), 8, 0),
          daily_push_budget: F(i.get("push"), 6, 0),
          quiet_hours: {
            start: String(i.get("quietStart") ?? "22:00"),
            end: String(i.get("quietEnd") ?? "08:00")
          },
          scheduler: {
            ...n,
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
      () => Ds(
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
          minimum_gap_seconds: st(a.get("minimumGap"), 0),
          maximum_notifications_per_hour: st(a.get("maxPerHour"), 1),
          daily_push_budget: st(a.get("targetBudget"), 0)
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
        const p = t.slice(7), v = this.notificationTargets.find((m) => m.target_id === p);
        if (v === void 0 || !await this.saveNotificationTarget(v, i)) return !1;
        continue;
      }
      const a = t.lastIndexOf(":");
      if (a < 1) continue;
      const n = t.slice(0, a), o = t.slice(a + 1), u = this.tracks.find((p) => p.track_id === n);
      if (u === void 0 || !(o === "details" ? await this.saveTrackDetails(u, i) : o === "plan" ? await this.savePlanScope(u, i) : !1)) return !1;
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
      this.errorMessage = $e(i);
    } finally {
      this.loading = !1;
    }
  }
  render() {
    return this.profile === void 0 ? r`<section class="stack">
        <h1>${this.t("manage.profiles")}</h1>
        ${this.errorMessage ? r`<div class="error" role="alert">${this.errorMessage}</div>` : l}
        ${this.notice ? r`<div class="notice" role="status">${this.notice}</div>` : l}
        ${this.renderCreateProfile()}
      </section>` : r`
      <section class="stack">
        <h1>${this.routeTitle()}</h1>
        ${this.errorMessage ? r`<div class="error" role="alert">${this.errorMessage}</div>` : l}
        ${this.notice ? r`<div class="notice" role="status">${this.notice}</div>` : l}
        ${this.route === "profiles" ? this.renderProfiles() : this.route === "tracks" ? this.renderTracks() : this.route === "packs" ? this.renderPacks() : this.renderSettings()}
      </section>
    `;
  }
  routeTitle() {
    return this.route === "profiles" ? this.t("manage.profiles") : this.route === "tracks" ? this.t("manage.tracks") : this.route === "packs" ? this.t("manage.packs") : this.t("manage.settings");
  }
  renderProfiles() {
    return r`
      <div class="grid">
        <article class="card">
          <h2>${this.profile?.name}</h2>
          <dl>
            <dt>${this.t("manage.role")}</dt><dd>${this.profile?.role}</dd>
            <dt>${this.t("manage.preset")}</dt><dd>${this.profile?.preset}</dd>
            <dt>${this.t("manage.timezone")}</dt><dd>${this.profile?.timezone}</dd>
            <dt>${this.t("manage.status")}</dt><dd>${this.profile?.status}</dd>
          </dl>
          ${this.isOwner() ? this.renderProfileForm() : r`<p class="muted">${this.t("manage.readOnly")}</p>`}
        </article>
        ${this.isOwner() ? this.renderSharing() : l}
      </div>
      ${this.renderCreateProfile()}
    `;
  }
  renderProfileForm() {
    return r`
      <form class="form-grid" @submit=${(e) => {
      e.preventDefault();
      const t = new FormData(e.currentTarget);
      this.hass === void 0 || this.profile === void 0 || this.mutate(
        () => Yt(this.hass, this.profile.profile_id, {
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
          <select name="status" .value=${this.profile?.status ?? "active"}>
            <option value="active">${this.t("manage.active")}</option>
            <option value="archived">${this.t("manage.archived")}</option>
          </select>
        </label>
        <div class="actions">
          <button class="primary" type="submit">${this.t("manage.save")}</button>
          <button type="button" @click=${() => this.archiveProfile()}>${this.t("manage.archiveProfile")}</button>
          <button type="button" @click=${() => this.deleteProfilePermanently()}>${this.t("manage.deletePermanently")}</button>
        </div>
      </form>
    `;
  }
  renderSharing() {
    const e = new Set(this.members.map((a) => a.ha_user_id)), t = this.shareTargets.filter((a) => !e.has(a.ha_user_id)), i = this.members.filter((a) => a.role === "owner").length;
    return r`
      <article class="card">
        <h2>${this.t("manage.sharing")}</h2>
        <p class="muted">${this.t("manage.sharingHelp")}</p>
        ${this.members.length === 0 ? r`<p>${this.t("manage.none")}</p>` : r`
          <ul>${this.members.map((a) => r`<li>
            ${a.name}
            <select
              aria-label=${this.t("manage.role")}
              .value=${a.role}
              ?disabled=${a.role === "owner" && i === 1}
              @change=${(n) => {
      const o = n.currentTarget;
      o instanceof HTMLSelectElement && this.changeMemberRole(a.ha_user_id, o.value);
    }}
            >
              <option value="viewer">viewer</option>
              <option value="editor">editor</option>
              <option value="owner">owner</option>
            </select>
            ${a.role === "owner" && i === 1 ? l : r`
              <button @click=${() => this.removeMember(a.ha_user_id)}>${this.t("manage.remove")}</button>`}
          </li>`)}</ul>`}
        ${t.length === 0 ? l : r`
          <form class="form-grid" @submit=${(a) => {
      a.preventDefault();
      const n = new FormData(a.currentTarget);
      this.addMember(
        String(n.get("user") ?? ""),
        String(n.get("role") ?? "viewer")
      );
    }}>
            <label>${this.t("manage.user")}<select name="user">
              ${t.map((a) => r`<option value=${a.ha_user_id}>${a.name}</option>`)}
            </select></label>
            <label>${this.t("manage.role")}<select name="role">
              <option value="viewer">viewer</option><option value="editor">editor</option><option value="owner">owner</option>
            </select></label>
            <div class="actions"><button type="submit">${this.t("manage.share")}</button></div>
          </form>`}
      </article>
    `;
  }
  async addMember(e, t) {
    !e || this.hass === void 0 || this.profile === void 0 || await this.mutate(() => Jt(this.hass, this.profile.profile_id, e, t), this.t("manage.saved"));
  }
  async removeMember(e) {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmRemoveMember")) && await this.mutate(() => Ps(this.hass, this.profile.profile_id, e), this.t("manage.saved"));
  }
  async changeMemberRole(e, t) {
    this.hass === void 0 || this.profile === void 0 || await this.mutate(
      () => Jt(this.hass, this.profile.profile_id, e, t),
      this.t("manage.saved")
    );
  }
  async archiveProfile() {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmArchiveProfile")) && await this.mutate(
      () => Zt(this.hass, this.profile.profile_id, "archive"),
      this.t("manage.archivedNotice")
    );
  }
  async deleteProfilePermanently() {
    if (this.hass === void 0 || this.profile === void 0) return;
    const e = `DELETE ${this.profile.profile_id}`, t = globalThis.prompt?.(
      `${this.t("manage.confirmDeletePermanently")} ${e}`
    );
    t === e && await this.mutate(
      () => Zt(
        this.hass,
        this.profile.profile_id,
        "delete_permanently",
        t
      ),
      this.t("manage.deleted")
    );
  }
  renderCreateProfile() {
    return r`
      <article class="card">
        <h2>${this.t("manage.createProfile")}</h2>
        <form class="form-grid" @submit=${(e) => {
      e.preventDefault();
      const t = new FormData(e.currentTarget);
      this.hass !== void 0 && this.mutate(
        () => Ts(
          this.hass,
          String(t.get("name") ?? "").trim(),
          String(t.get("preset") ?? "standard"),
          String(t.get("timezone") ?? "UTC").trim()
        ),
        this.t("manage.created")
      );
    }}>
          <label>${this.t("manage.name")}<input name="name" required /></label>
          <label>${this.t("manage.preset")}<select name="preset">
            <option value="child">child</option><option value="standard">standard</option>
            <option value="intensive">intensive</option><option value="custom">custom</option>
          </select></label>
          <label>${this.t("manage.timezone")}<input name="timezone" .value=${this.profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"} required /></label>
          <div class="actions"><button class="primary" type="submit">${this.t("manage.create")}</button></div>
        </form>
      </article>
    `;
  }
  renderTracks() {
    return r`
      ${this.tracks.length === 0 ? r`<div class="card"><p>${this.t("manage.noTracks")}</p></div>` : r`
        <div class="grid">${this.tracks.map((e) => this.renderTrack(e))}</div>`}
      ${this.canEditTrack() ? this.renderCreateTrack() : r`<div class="card"><p>${this.t("manage.readOnly")}</p></div>`}
    `;
  }
  packDirections(e) {
    return this.packs.find((t) => t.pack_version_id === e)?.directions ?? [];
  }
  sourceLanguages(e) {
    return [...new Set(
      this.packDirections(e).map((t) => t.source_language)
    )].sort((t, i) => t.localeCompare(i));
  }
  targetLanguages(e, t) {
    return [...new Set(
      this.packDirections(e).filter((i) => i.source_language === t).map((i) => i.target_language)
    )].sort((i, a) => i.localeCompare(a));
  }
  renderTrack(e) {
    const t = J(e.settings, "scheduler"), i = Array.isArray(t.target_ids) ? t.target_ids.map(String) : [], a = e.content_weights ?? {}, n = this.scopeKey(e.track_id, "details"), o = le(e.source_language ?? "", this.locale()), u = le(e.target_language ?? "", this.locale());
    return r`
      <article class="card">
        <div class="track-summary">
          <h2>${e.name}</h2>
          <p class="meta">${o} → ${u} · ${e.status === "active" ? this.t("manage.active") : e.status === "paused" ? this.t("manage.paused") : this.t("manage.archived")}</p>
          <p class="meta">${this.t("manage.packVersion")}: ${e.pack_version_id ?? "—"}</p>
        </div>
        ${this.canEditTrack() ? r`
          ${Re(`${n}:${this.formResetVersions[n] ?? 0}`, r`<form
            class="track-form"
            data-save-scope=${n}
            @input=${() => this.markScopeDirty(n)}
            @change=${() => this.markScopeDirty(n)}
            @submit=${(d) => {
      d.preventDefault(), this.saveTrackDetails(e, d.currentTarget);
    }}>
            <div class="form-grid">
              <label>${this.t("manage.name")}<input name="name" .value=${e.name} /></label>
              <label>${this.t("manage.status")}
                <select name="status" .value=${e.status}>
                  <option value="active">${this.t("manage.active")}</option>
                  <option value="paused">${this.t("manage.paused")}</option>
                  <option value="archived">${this.t("manage.archived")}</option>
                </select>
              </label>
              <label>${this.t("manage.sourceLanguage")}
                <select name="source" .value=${e.source_language ?? ""} required>
                  ${this.sourceLanguages(e.pack_version_id ?? "").map((d) => r`
                    <option value=${d} ?selected=${d === e.source_language}>${le(d, this.locale())}</option>
                  `)}
                </select>
              </label>
              <label>${this.t("manage.targetLanguage")}
                <select name="target" .value=${e.target_language ?? ""} required>
                  ${this.targetLanguages(
      e.pack_version_id ?? "",
      e.source_language ?? ""
    ).map((d) => r`
                    <option value=${d} ?selected=${d === e.target_language}>${le(d, this.locale())}</option>
                  `)}
                </select>
              </label>
            </div>

            <details class="section-panel">
              <summary>${this.t("manage.advancedTrackSettings")}</summary>
              <div class="section-body">
                <p class="muted">${this.t("manage.advancedTrackSettingsHelp")}</p>
                <div class="form-grid">
                  <label>${this.t("manage.priority")}<input name="priority" type="number" min="1" .value=${String(e.priority)} /></label>
                  <label>${this.t("manage.weightVocabulary")}<input name="weightVocabulary" type="number" min="0" step=".1" .value=${String(a.vocabulary ?? 1)} /></label>
                  <label>${this.t("manage.weightKanji")}<input name="weightKanji" type="number" min="0" step=".1" .value=${String(a.kanji ?? 1)} /></label>
                  <label>${this.t("manage.weightGrammar")}<input name="weightGrammar" type="number" min="0" step=".1" .value=${String(a.grammar ?? 1)} /></label>
                  <label>${this.t("manage.weightExpression")}<input name="weightExpression" type="number" min="0" step=".1" .value=${String(a.expression ?? 1)} /></label>
                  <label>${this.t("manage.learningNotifications")}<input name="learningCount" type="number" min="0" .value=${String(t.learning_count ?? this.defaultReminderCounts().learning_count)} /></label>
                  <label>${this.t("manage.quizNotifications")}<input name="quizCount" type="number" min="0" .value=${String(t.quiz_count ?? this.defaultReminderCounts().quiz_count)} /></label>
                  <label>${this.t("manage.notificationTargets")}
                    <select name="notificationTarget" multiple size=${Math.min(4, Math.max(2, this.notificationTargets.length))}>
                      ${this.notificationTargets.map((d) => r`
                        <option value=${d.target_id} ?selected=${i.includes(d.target_id)}>
                          ${d.friendly_name} · ${d.platform}
                        </option>`)}
                    </select>
                    <span class="meta">${this.notificationTargets.length === 0 ? this.t("manage.noNotificationTargets") : this.t("manage.notificationTargetsHelp")}</span>
                  </label>
                </div>
              </div>
            </details>

            <p class="scope-state ${this.saveFeedback[n] === "error" ? "is-error" : ""}" role="status">
              ${this.scopeFeedbackText(n)}
            </p>
            <div class="scope-actions ${this.isScopeDirty(n) ? "is-dirty" : ""}">
              <button
                class="primary"
                type="submit"
                ?disabled=${!this.isScopeDirty(n) || this.submittingScope === n}
              >
                ${this.submittingScope === n ? this.t("form.saving") : this.t("form.save")}
              </button>
              <button
                type="button"
                ?disabled=${!this.isScopeDirty(n) || this.submittingScope === n}
                @click=${() => this.cancelScope(n)}
              >
                ${this.t("form.cancel")}
              </button>
            </div>
          </form>`)}

          <details class="section-panel">
            <summary>${this.t("manage.plan")}</summary>
            <div class="section-body">${this.renderPlan(e)}</div>
          </details>

          <div class="danger-zone">
            <strong>${this.t("manage.dangerZone")}</strong>
            <p class="muted">${this.t("manage.deleteTrackHelp")}</p>
            <button type="button" @click=${() => this.removeTrack(e.track_id, e.name)}>
              ${this.t("manage.deleteTrack")}
            </button>
          </div>
        ` : l}
      </article>
    `;
  }
  renderCreateTrack() {
    const e = this.createTrackPackId || this.packs[0]?.pack_version_id || "", t = this.sourceLanguages(e), i = t.includes(this.createTrackSource) ? this.createTrackSource : t[0] ?? "", a = this.targetLanguages(e, i);
    return r`
      <article class="card">
        <h2>${this.t("manage.createTrack")}</h2>
        ${this.packs.length === 0 ? r`<p>${this.t("manage.noPacks")}</p>` : r`
          <form class="form-grid" @submit=${(n) => {
      n.preventDefault();
      const o = new FormData(n.currentTarget);
      this.hass === void 0 || this.profile === void 0 || this.mutate(() => Us(this.hass, {
        profile_id: this.profile.profile_id,
        name: String(o.get("name") ?? "").trim(),
        pack_version_id: String(o.get("pack") ?? ""),
        source_language: String(o.get("source") ?? "").trim(),
        target_language: String(o.get("target") ?? "").trim(),
        priority: F(o.get("priority"), 1, 1)
      }), this.t("manage.created"));
    }}>
            <label>${this.t("manage.name")}<input name="name" required /></label>
            <label>${this.t("manage.pack")}
              <select
                name="pack"
                .value=${e}
                @change=${(n) => {
      const o = n.currentTarget;
      o instanceof HTMLSelectElement && (this.createTrackPackId = o.value, this.createTrackSource = "");
    }}
              >
                ${this.packs.map((n) => r`
                  <option value=${n.pack_version_id} ?selected=${n.pack_version_id === e}>${n.name} · ${n.version}</option>
                `)}
              </select>
            </label>
            ${t.length === 0 ? r`
              <p class="warning">${this.t("manage.noPackDirections")}</p>
            ` : r`
              <label>${this.t("manage.sourceLanguage")}
                <select
                  name="source"
                  .value=${i}
                  required
                  @change=${(n) => {
      const o = n.currentTarget;
      o instanceof HTMLSelectElement && (this.createTrackSource = o.value);
    }}
                >
                  ${t.map((n) => r`
                    <option value=${n} ?selected=${n === i}>${le(n, this.locale())}</option>
                  `)}
                </select>
              </label>
              <label>${this.t("manage.targetLanguage")}
                <select name="target" required>
                  ${a.map((n) => r`
                    <option value=${n}>${le(n, this.locale())}</option>
                  `)}
                </select>
              </label>
            `}
            <label>${this.t("manage.priority")}<input name="priority" type="number" min="1" value="1" /></label>
            <div class="actions">
              <button class="primary" type="submit" ?disabled=${t.length === 0 || a.length === 0}>
                ${this.t("manage.create")}
              </button>
            </div>
          </form>`}
      </article>
    `;
  }
  async removeTrack(e, t) {
    this.hass !== void 0 && globalThis.confirm?.(`${this.t("manage.confirmDeleteTrack")} "${t}"?`) && await this.mutate(() => js(this.hass, e), this.t("manage.trackDeleted"));
  }
  /** Reminder counts of a Track that has none of its own (ADR-0062). */
  defaultReminderCounts() {
    const e = J(this.profile?.settings, "scheduler");
    return {
      learning_count: Number(e.default_learning_count ?? 0),
      quiz_count: Number(e.default_quiz_count ?? 0)
    };
  }
  planFrom(e) {
    const t = new FormData(e);
    return {
      max_new_per_day_cards: F(t.get("new"), 0, 0),
      max_reviews_per_day_cards: F(t.get("reviews"), 50, 1),
      max_notification_new_teasers: F(t.get("teasers"), 2, 0),
      target_date: String(t.get("date") ?? "").trim() || null,
      target_coverage: oe(t.get("coverage"), 1, 0.01, 1),
      target_retention: oe(t.get("retention"), 0.9, 0.01, 1)
    };
  }
  renderPlan(e) {
    const t = J(e.settings, "learning_plan"), i = this.scopeKey(e.track_id, "plan"), a = Number(this.profile?.settings?.max_new_per_day_cards ?? 8), n = this.forecasts[e.track_id];
    return r`
      <div class="stack">
        <p class="muted">${this.t("manage.planHelp")}</p>
        ${Re(`${i}:${this.formResetVersions[i] ?? 0}`, r`<form
          class="stack"
          data-save-scope=${i}
          @input=${() => this.markScopeDirty(i)}
          @change=${() => this.markScopeDirty(i)}
          @submit=${(o) => {
      if (o.preventDefault(), this.hass === void 0) return;
      const u = o.currentTarget;
      if (!this.validateScope(u)) return;
      const d = this.planFrom(u);
      this.loading = !0, this.errorMessage = "", Qs(this.hass, e.track_id, d).then((p) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: p }, this.forecastPlans = { ...this.forecastPlans, [e.track_id]: d };
      }).catch((p) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: void 0 }, this.errorMessage = `${this.t("manage.previewFailed")} ${$e(p)}`;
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
          <p class="scope-state ${this.saveFeedback[i] === "error" ? "is-error" : ""}" role="status">
            ${this.scopeFeedbackText(i)}
          </p>
          <div class="scope-actions ${this.isScopeDirty(i) ? "is-dirty" : ""}">
            <button
              class="primary"
              type="button"
              @click=${(o) => {
      const u = o.currentTarget.closest("form");
      u instanceof HTMLFormElement && this.savePlanScope(e, u);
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
        ${n === void 0 ? l : this.renderForecast(e, n)}
      </div>
    `;
  }
  forecastWarning(e) {
    return e === "target_date_requires_more_new_cards_than_daily_quota" ? this.t("manage.warningTargetDate") : e === "review_load_exceeds_quota_in_3_weeks" ? this.t("manage.warningReviews3Weeks") : e === "review_load_exceeds_quota_in_3_months" ? this.t("manage.warningReviews3Months") : e === "current_due_backlog_exceeds_review_quota" ? this.t("manage.warningDueBacklog") : e;
  }
  renderForecast(e, t) {
    const i = t.selected_cards === 0;
    return r`
      <div class=${t.warnings.length > 0 || i ? "warning" : "notice"}>
        <strong>${this.t("manage.forecast")}</strong>
        ${i ? r`<p>${this.t("manage.forecastZeroWarning")}</p>` : l}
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
        ${t.warnings.length === 0 ? l : r`<ul>${t.warnings.map((a) => r`<li>${this.forecastWarning(a)}</li>`)}</ul>`}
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
      () => ei(this.hass, e.track_id, t),
      this.t("manage.saved")
    );
  }
  renderPacks() {
    return r`
      <div class="grid">${this.packs.map((e) => r`
        <article class="card">
          <h2>${e.name}</h2><p>${e.version}</p>
          <p class="meta">${e.total_items} items · ${e.total_cards} cards</p>
        </article>`)}</div>
      ${this.canEditTrack() ? this.renderPackUpdates() : l}
    `;
  }
  renderPackUpdates() {
    const e = this.tracks.flatMap((t) => {
      const i = this.packs.find((a) => a.pack_version_id === t.pack_version_id);
      return i === void 0 ? [] : this.packs.filter((a) => a.pack_id === i.pack_id && a.pack_version_id !== i.pack_version_id).map((a) => ({ track: t, pack: a }));
    });
    return r`
      <article class="card">
        <h2>${this.t("manage.packUpdates")}</h2>
        ${e.length === 0 ? r`<p>${this.t("manage.noPackUpdates")}</p>` : r`
          <ul>${e.map(({ track: t, pack: i }) => r`<li>
            ${t.name}: ${t.pack_version_id} → ${i.pack_version_id}
            <button @click=${() => this.previewUpdate(t, i)}>${this.t("manage.preview")}</button>
          </li>`)}</ul>`}
        ${this.packDiff === void 0 ? l : r`
          <div class="notice">
            <strong>${this.t("manage.packDiff")}</strong>
            <p>+ ${this.packDiff.added_learning_item_ids.length} · − ${this.packDiff.removed_learning_item_ids.length} · ~ ${this.packDiff.changed_learning_item_ids.length}</p>
            <button class="primary" @click=${() => this.applyPackUpdate()}>${this.t("manage.integrate")}</button>
          </div>`}
      </article>
    `;
  }
  async previewUpdate(e, t) {
    if (this.hass !== void 0) {
      this.loading = !0;
      try {
        this.packDiff = await Ks(this.hass, e.track_id, t.pack_version_id), this.packDiffTrack = e.track_id, this.packDiffTarget = t.pack_version_id;
      } catch (i) {
        this.errorMessage = $e(i);
      } finally {
        this.loading = !1;
      }
    }
  }
  async applyPackUpdate() {
    if (this.hass === void 0 || !this.packDiffTrack || !this.packDiffTarget) return;
    const e = this.packDiffTrack, t = this.packDiffTarget;
    await this.mutate(
      () => Gs(this.hass, e, t),
      this.t("manage.packIntegrated")
    ), this.errorMessage === "" && (this.packDiff = void 0, this.packDiffTrack = "", this.packDiffTarget = "");
  }
  renderNotificationTargets() {
    const e = this.notificationCandidates.filter(
      (t) => t.configured_target_id === null
    );
    return r`
      <article class="card">
        <h2>${this.t("manage.notificationTargetSettings")}</h2>
        <p class="muted">${this.t("manage.notificationTargetSettingsHelp")}</p>

        <div class="section-panel">
          <div class="section-body">
            ${e.length === 0 ? r`
              <p class="muted">${this.t("manage.noAvailableNotificationDevices")}</p>
            ` : r`
              <form class="form-grid" @submit=${(t) => {
      t.preventDefault();
      const i = new FormData(t.currentTarget), a = String(i.get("device") ?? "");
      !a || this.hass === void 0 || this.profile === void 0 || this.mutate(
        () => Ns(this.hass, this.profile.profile_id, a),
        this.t("manage.notificationTargetCreated")
      );
    }}>
                <label>${this.t("manage.availableNotificationDevice")}
                  <select name="device" required>
                    ${e.map((t) => r`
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

        ${this.notificationTargets.length === 0 ? r`
          <p>${this.t("manage.noNotificationTargets")}</p>
        ` : r`
          <div class="target-grid">
            ${this.notificationTargets.map((t) => {
      const i = this.targetScope(t.target_id);
      return Re(`${i}:${this.formResetVersions[i] ?? 0}`, r`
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
                  <span class="meta">${t.platform} · ${t.enabled ? this.t("manage.active") : this.t("manage.paused")}</span>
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
                        <select name="lockscreenVisibility" .value=${t.lockscreen_visibility}>
                          <option value="public">public</option>
                          <option value="private">private</option>
                          <option value="secret">secret</option>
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
                    <p class="meta">
                      ${this.t("manage.capabilitiesConservative")} · ${t.device_registry_id}
                    </p>
                  </div>
                </details>

                <p class="scope-state ${this.saveFeedback[i] === "error" ? "is-error" : ""}" role="status">
                  ${this.scopeFeedbackText(i)}
                </p>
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
          () => Ls(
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
  renderSettings() {
    if (!this.isOwner()) return r`<div class="card"><p>${this.t("manage.readOnly")}</p></div>`;
    const e = this.profile?.settings ?? {}, t = J(e, "quiet_hours"), i = J(e, "scheduler"), a = Array.isArray(i.active_windows) ? i.active_windows : [], n = typeof a[0] == "object" && a[0] !== null ? a[0] : {}, o = this.profileSettingsScope();
    return r`
      <article class="card">
        <h2>${this.t("manage.profileSettings")}</h2>
        <p class="muted">${this.t("manage.presetInitialOnly")}: ${this.profile?.preset}</p>
        ${Re(`${o}:${this.formResetVersions[o] ?? 0}`, r`<form
          class="form-grid"
          data-save-scope=${o}
          @input=${() => this.markScopeDirty(o)}
          @change=${() => this.markScopeDirty(o)}
          @submit=${(u) => {
      u.preventDefault(), this.saveProfileSettings(u.currentTarget);
    }}>
          <label>${this.t("manage.sessionLength")}<input name="session" type="number" min="1" .value=${String(e.session_length_cards ?? 20)} /></label>
          <label>${this.t("manage.newPerDay")}<input name="new" type="number" min="0" .value=${String(e.max_new_per_day_cards ?? 8)} /></label>
          <label>${this.t("manage.pushBudget")}<input name="push" type="number" min="0" .value=${String(e.daily_push_budget ?? 6)} /></label>
          <label>${this.t("manage.quietStart")}<input name="quietStart" type="time" .value=${String(t.start ?? "22:00")} /></label>
          <label>${this.t("manage.quietEnd")}<input name="quietEnd" type="time" .value=${String(t.end ?? "08:00")} /></label>
          <label>${this.t("manage.activeStart")}<input name="activeStart" type="time" .value=${String(n.start ?? "08:00")} /></label>
          <label>${this.t("manage.activeEnd")}<input name="activeEnd" type="time" .value=${String(n.end ?? "20:00")} /></label>
          <p class="scope-state ${this.saveFeedback[o] === "error" ? "is-error" : ""}" role="status">
            ${this.scopeFeedbackText(o)}
          </p>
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
Rt.styles = S`
    ${re}
    :host, .stack, .grid, .card, .form-grid, .actions, label, input, select, button {
      box-sizing: border-box;
      min-width: 0;
      max-width: 100%;
    }
    :host { display: block; }
    .stack { display: grid; gap: 16px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(280px,1fr)); gap: 14px; }
    .card {
      padding: 18px; border: 1px solid var(--ll-line); border-radius: 12px;
      background: var(--ll-surface);
    }
    .card h2, .card h3 { margin-top: 0; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(190px,1fr)); gap: 12px; }
    label { display: grid; gap: 5px; color: var(--ll-muted); font-size: .82rem; }
    input, select {
      width: 100%; padding: 9px; border: 1px solid var(--ll-edge); border-radius: 8px;
      color: var(--ll-text); background: var(--ll-surface);
      font: inherit;
    }
    button {
      min-height: 40px; padding: 8px 12px; border: 1px solid var(--ll-edge);
      border-radius: 8px; color: var(--ll-text); background: var(--ll-raised);
      font: inherit; cursor: pointer;
    }
    button.primary { border-color: var(--ll-lamp); color: var(--ll-on-lamp); background: var(--ll-lamp); }
    button:disabled { cursor: not-allowed; opacity: .55; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .scope-state {
      margin-top: 10px;
      color: var(--ll-muted);
      font-size: .86rem;
    }
    .scope-state.is-error { color: var(--ll-ko); }
    .scope-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }
    .scope-error-summary {
      margin-top: 10px;
      color: var(--ll-ko);
    }
    .track-form { display: grid; gap: 14px; }
    .section-panel {
      margin-top: 14px;
      border: 1px solid var(--ll-line);
      border-radius: 10px;
      overflow: clip;
      background: var(--ll-raised);
    }
    .section-panel > summary {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 12px 14px;
      cursor: pointer;
      list-style: none;
      font-weight: 650;
      color: var(--ll-text);
      background: var(--ll-surface);
    }
    .section-panel > summary::-webkit-details-marker { display: none; }
    .section-panel > summary::before {
      content: "›";
      display: inline-block;
      font-size: 1.2rem;
      line-height: 1;
      transition: transform 120ms ease;
    }
    .section-panel[open] > summary::before { transform: rotate(90deg); }
    .section-body { padding: 14px; }
    .section-body > :first-child { margin-top: 0; }
    .section-body > :last-child { margin-bottom: 0; }
    .target-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit,minmax(300px,1fr));
      gap: 14px;
      margin-top: 14px;
    }
    .target-card {
      display: grid;
      align-content: start;
      gap: 12px;
      padding: 16px;
      border: 1px solid var(--ll-line);
      border-radius: 10px;
      background: var(--ll-surface);
    }
    .target-header { display: grid; gap: 3px; }
    .target-header h3 { margin: 0; }
    .target-card .section-panel { margin-top: 0; }
    .check-row {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ll-text);
      font-size: .9rem;
    }
    .check-row input { width: auto; }
    .track-summary {
      display: grid;
      gap: 4px;
      margin-bottom: 14px;
    }
    .danger-zone {
      margin-top: 18px;
      padding: 14px;
      border: 1px solid var(--ll-ko);
      border-radius: 9px;
      background: var(--ll-raised);
    }
    .danger-zone button {
      border-color: var(--ll-ko);
    }
    .muted, .meta { color: var(--ll-muted); }
    .meta { font-size: .82rem; overflow-wrap: anywhere; }
    .notice, .error, .warning { padding: 12px; border-radius: 9px; background: var(--ll-raised); line-height: 1.45; }
    .error, .warning { color: var(--ll-ko); }
    dl { display: grid; grid-template-columns: minmax(150px,auto) 1fr; gap: 6px 12px; margin: 0; }
    dt { color: var(--ll-muted); }
    dd { margin: 0; overflow-wrap: anywhere; }
    ul { padding-left: 20px; }
    @media (max-width: 600px) {
      .grid, .form-grid, dl { grid-template-columns: 1fr; }
      .actions { flex-direction: column; align-items: stretch; }
      button { width: 100%; }
      .scope-actions.is-dirty {
        position: sticky;
        bottom: var(--ll-bottom-inset, 0px);
        z-index: 10;
        margin-inline: -18px;
        margin-bottom: -18px;
        padding: 10px max(18px, env(safe-area-inset-right))
          max(10px, env(safe-area-inset-bottom))
          max(18px, env(safe-area-inset-left));
        background: var(--ll-surface);
        border-top: 1px solid var(--ll-line);
        box-shadow: 0 -4px 14px rgb(0 0 0 / 10%);
      }
    }
  `;
let y = Rt;
k([
  h({ attribute: !1 })
], y.prototype, "hass");
k([
  h({ attribute: !1 })
], y.prototype, "profile");
k([
  h({ attribute: !1 })
], y.prototype, "route");
k([
  c()
], y.prototype, "tracks");
k([
  c()
], y.prototype, "packs");
k([
  c()
], y.prototype, "notificationTargets");
k([
  c()
], y.prototype, "notificationCandidates");
k([
  c()
], y.prototype, "members");
k([
  c()
], y.prototype, "shareTargets");
k([
  c()
], y.prototype, "createTrackPackId");
k([
  c()
], y.prototype, "createTrackSource");
k([
  c()
], y.prototype, "forecasts");
k([
  c()
], y.prototype, "forecastPlans");
k([
  c()
], y.prototype, "packDiff");
k([
  c()
], y.prototype, "packDiffTrack");
k([
  c()
], y.prototype, "packDiffTarget");
k([
  c()
], y.prototype, "loading");
k([
  c()
], y.prototype, "errorMessage");
k([
  c()
], y.prototype, "notice");
k([
  c()
], y.prototype, "dirtyScopes");
k([
  c()
], y.prototype, "formResetVersions");
k([
  c()
], y.prototype, "submittingScope");
k([
  c()
], y.prototype, "saveFeedback");
globalThis.customElements !== void 0 && customElements.get("locklearn-management-view") === void 0 && customElements.define("locklearn-management-view", y);
var Va = Object.defineProperty, ne = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Va(e, t, a), a;
};
function Ee(s) {
  if (s === null) return null;
  try {
    const e = new URL(s);
    return e.protocol === "https:" || e.protocol === "http:" ? e.href : null;
  } catch {
    return null;
  }
}
function Ka(s) {
  if (s < 1024) return `${s} B`;
  const e = ["KiB", "MiB", "GiB"];
  let t = s / 1024, i = 0;
  for (; t >= 1024 && i < e.length - 1; )
    t /= 1024, i += 1;
  return `${t.toFixed(t >= 10 ? 1 : 2)} ${e[i]}`;
}
const Et = class Et extends x {
  constructor() {
    super(...arguments), this.admin = !1, this.datasets = [], this.loading = !1, this.errorMessage = "", this.notice = "", this.attributionPages = {};
  }
  connectedCallback() {
    super.connectedCallback(), this.load();
  }
  updated(e) {
    e.has("hass") && this.hass !== void 0 && this.load();
  }
  locale() {
    return W(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  t(e) {
    return U(this.locale(), e);
  }
  async load() {
    if (this.hass !== void 0) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.datasets = await Bs(this.hass);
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
        this.datasets = await Ws(this.hass), this.notice = this.t("datasets.refreshed");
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
        const t = await Vs(this.hass, e.dataset_id, e.available_version);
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
      const n = await Xt(this.hass, e, t);
      this.attributionPages = {
        ...this.attributionPages,
        [i]: { ...n, expanded: !0, loading: !1 }
      };
    } catch (n) {
      this.errorMessage = n instanceof Error ? n.message : String(n), this.attributionPages = {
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
        const n = await Xt(
          this.hass,
          e,
          t,
          a.cursor
        );
        this.attributionPages = {
          ...this.attributionPages,
          [i]: {
            items: [...a.items, ...n.items],
            cursor: n.cursor,
            expanded: !0,
            loading: !1
          }
        };
      } catch (n) {
        this.errorMessage = n instanceof Error ? n.message : String(n), this.attributionPages = {
          ...this.attributionPages,
          [i]: { ...a, loading: !1 }
        };
      }
    }
  }
  render() {
    return r`
      <section class="stack">
        <div>
          <h1>${this.t("datasets.title")}</h1>
          <p class="muted">${this.t("datasets.intro")}</p>
          ${this.admin ? r`<div class="actions">
                <button ?disabled=${this.loading} @click=${() => {
      this.refresh();
    }}>
                  ${this.t("datasets.check")}
                </button>
              </div>` : r`<p class="muted">${this.t("datasets.adminOnly")}</p>`}
        </div>
        ${this.errorMessage ? r`<div class="error" role="alert">${this.errorMessage}</div>` : l}
        ${this.notice ? r`<div class="notice" role="status">${this.notice}</div>` : l}
        ${this.loading && this.datasets.length === 0 ? r`<p>${this.t("datasets.loading")}</p>` : this.datasets.length === 0 ? r`<p>${this.t("datasets.empty")}</p>` : r`<div class="grid">${this.datasets.map((e) => this.renderDataset(e))}</div>`}
      </section>
    `;
  }
  renderDataset(e) {
    const t = e.error !== null || e.stale_sources.length > 0, i = Ee(e.release_url);
    return r`
      <article class="card">
        <h2>${e.name}</h2>
        <dl>
          <dt>${this.t("datasets.state")}</dt><dd>${e.state}</dd>
          <dt>${this.t("datasets.installedVersion")}</dt><dd>${e.installed_version ?? "—"}</dd>
          <dt>${this.t("datasets.availableVersion")}</dt><dd>${e.available_version ?? "—"}</dd>
          <dt>${this.t("datasets.sourceAge")}</dt>
          <dd>${e.source_age_days === null ? "—" : `${e.source_age_days} ${this.t("datasets.days")}`}</dd>
          <dt>${this.t("datasets.disk")}</dt><dd>${Ka(e.cache_bytes)}</dd>
          <dt>${this.t("datasets.builtAt")}</dt><dd>${e.built_at_utc ?? "—"}</dd>
        </dl>
        ${t ? r`<div class="warning" role="status">
              ${e.error ? r`<div>${e.error}</div>` : l}
              ${e.stale_sources.length > 0 ? r`<div>${this.t("datasets.stale")}: ${e.stale_sources.join(", ")}</div>` : l}
            </div>` : l}
        ${e.changelog ? r`<h3>${this.t("datasets.changelog")}</h3><p>${e.changelog}</p>` : l}
        ${i ? r`<p><a href=${i} target="_blank" rel="noopener noreferrer">${this.t("datasets.release")}</a></p>` : l}
        ${this.admin && (e.update_available || e.installed_version === null) && e.available_version ? r`<div class="actions">
              <button class="primary" ?disabled=${this.loading} @click=${() => {
      this.install(e);
    }}>
                ${e.installed_version === null ? this.t("datasets.install") : this.t("datasets.update")}
              </button>
            </div>` : l}
        <h3>${this.t("datasets.sources")}</h3>
        ${e.sources.length === 0 ? r`<p class="muted">${this.t("datasets.noSources")}</p>` : r`<ul>${e.sources.map((a) => {
      const n = Ee(a.homepage), o = this.attributionKey(e.dataset_id, a.source_id), u = this.attributionPages[o];
      return r`
                <li>
                  <strong>${a.name}</strong> — ${a.provider}
                  <div class="meta">${a.attribution_template}</div>
                  <div class="meta">
                    ${this.t("datasets.upstream")}: ${a.upstream_version}
                    ${a.upstream_date ? r` · ${a.upstream_date}` : l}
                    · ${a.provenance_records} ${this.t("datasets.records")}
                    ${a.modified_records > 0 ? r` · ${a.modified_records} ${this.t("datasets.modified")}` : l}
                  </div>
                  ${n ? r`<a href=${n} target="_blank" rel="noopener noreferrer">${this.t("datasets.sourcePage")}</a>` : l}
                  ${a.attribution_records > 0 ? r`
                        <div class="actions">
                          <button
                            type="button"
                            @click=${() => {
        this.toggleAttributions(e.dataset_id, a.source_id);
      }}
                          >
                            ${u?.expanded ? this.t("datasets.hideAttributions") : this.t("datasets.showAttributions")}
                          </button>
                        </div>
                        ${u?.expanded ? r`
                              <div class="notice">
                                <strong>${this.t("datasets.individualAttributions")}</strong>
                                ${u.loading && u.items.length === 0 ? r`<p>${this.t("datasets.loading")}</p>` : r`<ul>
                                      ${u.items.map((d) => r`
                                        <li>
                                          ${d.attribution_text}
                                          <div class="meta">
                                            ${d.source_record_id ?? "—"}
                                            ${d.author ? r` · ${d.author}` : l}
                                            ${d.language_tag ? r` · ${d.language_tag}` : l}
                                            ${d.modified_from_source ? r` · ${this.t("datasets.modified")}` : l}
                                          </div>
                                        </li>
                                      `)}
                                    </ul>`}
                                ${u.cursor !== null ? r`<button
                                      type="button"
                                      ?disabled=${u.loading}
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
        ${e.licenses.length === 0 ? r`<p class="muted">${this.t("datasets.noLicenses")}</p>` : r`<ul>${e.licenses.map((a) => r`
              <li>
                <strong>${a.name}</strong>
                <span class="meta">(${a.license_id} · ${a.license_scope})</span>
                <div class="meta">
                  ${a.attribution_required ? this.t("datasets.attributionRequired") : this.t("datasets.attributionOptional")}
                  · ${a.commercial_use_allowed ? this.t("datasets.commercialAllowed") : this.t("datasets.commercialBlocked")}
                  ${a.share_alike ? r` · ${this.t("datasets.shareAlike")}` : l}
                </div>
                ${Ee(a.source_url) ? r`<a href=${Ee(a.source_url)} target="_blank" rel="noopener noreferrer">${this.t("datasets.licensePage")}</a>` : l}
              </li>
            `)}</ul>`}
      </article>
    `;
  }
};
Et.styles = S`
    ${re}
    :host, .stack, .grid, .card, .actions, button, a { box-sizing: border-box; min-width: 0; max-width: 100%; }
    :host { display: block; }
    .stack { display: grid; gap: 16px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(300px,1fr)); gap: 14px; }
    .card { padding: 18px; border: 1px solid var(--ll-line); border-radius: 12px;
      background: var(--ll-surface); overflow-wrap: anywhere; }
    .card h2, .card h3 { margin-top: 0; }
    .meta, .muted { color: var(--ll-muted); }
    .meta { font-size: .86rem; }
    .notice, .error, .warning { padding: 12px; border-radius: 9px; background: var(--ll-raised); line-height: 1.45; }
    .error, .warning { color: var(--ll-ko); }
    dl { display: grid; grid-template-columns: minmax(150px,auto) 1fr; gap: 6px 12px; margin: 0; }
    dt { color: var(--ll-muted); }
    dd { margin: 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    button { min-height: 40px; padding: 8px 12px; border: 1px solid var(--ll-edge); border-radius: 8px;
      color: var(--ll-text); background: var(--ll-raised); font: inherit; cursor: pointer; }
    button.primary { border-color: var(--ll-lamp); color: var(--ll-on-lamp); background: var(--ll-lamp); }
    button:disabled { cursor: not-allowed; opacity: .55; }
    ul { padding-left: 20px; }
    a { color: var(--ll-lamp-text); }
    @media (max-width: 600px) {
      .grid, dl { grid-template-columns: 1fr; }
      .actions { flex-direction: column; align-items: stretch; }
      button { width: 100%; }
    }
  `;
let O = Et;
ne([
  h({ attribute: !1 })
], O.prototype, "hass");
ne([
  h({ type: Boolean })
], O.prototype, "admin");
ne([
  c()
], O.prototype, "datasets");
ne([
  c()
], O.prototype, "loading");
ne([
  c()
], O.prototype, "errorMessage");
ne([
  c()
], O.prototype, "notice");
ne([
  c()
], O.prototype, "attributionPages");
globalThis.customElements !== void 0 && customElements.get("locklearn-dataset-view") === void 0 && customElements.define("locklearn-dataset-view", O);
var Ga = Object.defineProperty, Qa = Object.getOwnPropertyDescriptor, Ae = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? Qa(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && Ga(e, t, a), a;
};
function Ya(s, e) {
  const t = Math.max(0, ...s), i = /* @__PURE__ */ new Set();
  return t > 0 && i.add(s.indexOf(t)), s.length <= 7 && (s[e] ?? 0) > 0 && i.add(e), i;
}
let ae = class extends x {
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
    const s = this.bars.map((a) => a.value), e = Math.max(1, ...s), t = Ya(s, this.main), i = this.chosen ?? this.main;
    return r`<div class="plot" role="group" aria-label=${this.label}>
        ${this.bars.map(
      (a, n) => r`<button
            type="button"
            aria-label=${a.description}
            aria-pressed=${n === i ? "true" : "false"}
            tabindex=${n === i ? 0 : -1}
            @click=${() => this.chosen = n}
            @pointerenter=${() => this.chosen = n}
            @keydown=${(o) => this.move(o, n)}
          >
            <span class="column"
              ><span
                class="bar ${n === this.main ? "main" : ""} ${a.value === 0 ? "none" : ""}"
                style="height: ${a.value / e * 100}%"
                >${t.has(n) ? r`<span class="value">${a.text ?? a.value}</span>` : l}</span
              ></span
            >
            <span class="tick">${a.tick}</span>
          </button>`
    )}
      </div>
      <p aria-hidden="true">${this.bars[i]?.description}</p>`;
  }
};
ae.styles = S`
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
Ae([
  h({ attribute: !1 })
], ae.prototype, "bars", 2);
Ae([
  h()
], ae.prototype, "label", 2);
Ae([
  h({ type: Number })
], ae.prototype, "main", 2);
Ae([
  c()
], ae.prototype, "chosen", 2);
ae = Ae([
  Q("ll-bars")
], ae);
const Tt = 14, Za = 10;
function at(s, e = "en") {
  return s === null ? "—" : new Intl.NumberFormat(e, { style: "percent", maximumFractionDigits: 0 }).format(s);
}
function Fi(s, e = Tt) {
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
function Ja(s, e, t = Tt) {
  const i = new Map(Fi(s, s.length).map((n) => [n.local_date, n])), a = Date.parse(`${e}T00:00:00Z`);
  return Array.from({ length: t }, (n, o) => {
    const u = new Date(a - (t - 1 - o) * 864e5).toISOString().slice(0, 10), d = i.get(u);
    return {
      localDate: u,
      exposures: d?.learning_exposures ?? 0,
      verified: d?.verified_retrievals ?? 0
    };
  });
}
function Pe(s, e, t) {
  return new Intl.DateTimeFormat(e, { ...t, timeZone: "UTC" }).format(
    /* @__PURE__ */ new Date(`${s}T00:00:00Z`)
  );
}
const pt = [
  "new",
  "learning",
  "review",
  "relearning",
  "leech"
];
function Xa(s) {
  return pt.reduce((e, t) => e + s[t], 0);
}
function oi(s) {
  return s?.role === "owner" || s?.role === "editor";
}
function er(s) {
  return [...new Map(s.map((e) => [e.track_id, e])).values()];
}
var tr = Object.defineProperty, M = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && tr(e, t, a), a;
};
const ir = {
  new: "stats.stateNew",
  learning: "stats.stateLearning",
  review: "stats.stateReview",
  relearning: "stats.stateRelearning",
  leech: "stats.stateLeech"
}, li = 5, Pt = class Pt extends x {
  constructor() {
    super(...arguments), this.difficulties = [], this.tracks = [], this.selectedTrackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.mnemonicEdits = {}, this.busy = !1, this.allDifficulties = !1, this.allConfusions = !1, this.loadGeneration = 0, this.t = (e, t = {}) => Ge(U(this.locale(), e), t);
  }
  willUpdate(e) {
    !e.has("profile") || e.get("profile")?.profile_id === this.profile?.profile_id || (this.stats = void 0, this.difficulties = [], this.tracks = [], this.selectedTrackId = "", this.mnemonicEdits = {}, this.errorMessage = "", this.notice = "", this.allDifficulties = !1, this.allConfusions = !1);
  }
  updated(e) {
    (e.has("hass") && e.get("hass") === void 0 || e.has("profile")) && this.load();
  }
  locale() {
    return W(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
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
      const a = (await qi(t, i)).filter(
        (p) => p.status === "active"
      );
      if (e !== this.loadGeneration) return;
      const n = a.some((p) => p.track_id === this.selectedTrackId) ? this.selectedTrackId : "", [o, u] = await Promise.all([
        Is(t, i, n || null),
        Os(t, i, n || null)
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = a, this.selectedTrackId = n, this.stats = o, this.difficulties = u;
      const d = { ...this.mnemonicEdits };
      for (const p of u)
        d[p.card_key] ??= p.annotations[0]?.note ?? "";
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
    if (!(this.busy || this.hass === void 0 || !oi(this.profile))) {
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
      const n = e.annotations[0];
      n === void 0 ? await Di(i, a, e.card_key, t) : await ia(i, a, n.annotation_id, t), this.notice = this.t("stats.mnemonicSaved"), await this.load();
    }) : Promise.resolve();
  }
  startTargetedSession(e) {
    return this.act(async (t, i) => {
      const a = await aa(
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
      await sa(t, i, e.track_id, e.card_key), this.notice = this.t("stats.reactivated"), await this.load();
    }) : Promise.resolve();
  }
  render() {
    return this.profile === void 0 ? l : r`
      <section class="stack" aria-busy=${this.loading ? "true" : "false"}>
        <header>
          <h1>${this.t("stats.title")}</h1>
          ${this.tracks.length < 2 ? l : r`<label class="field">
                <span>${this.t("stats.track")}</span>
                <select @change=${this.selectTrack}>
                  <option value="" ?selected=${this.selectedTrackId === ""}>
                    ${this.t("stats.allTracks")}
                  </option>
                  ${this.tracks.map(
      (e) => r`<option
                      value=${e.track_id}
                      ?selected=${e.track_id === this.selectedTrackId}
                    >
                      ${e.name}
                    </option>`
    )}
                </select>
              </label>`}
        </header>

        ${this.errorMessage ? r`<div class="error" role="alert">
              ${this.errorMessage}
              <ll-button variant="quiet" @click=${() => {
      this.load();
    }}
                >${this.t("state.retry")}</ll-button
              >
            </div>` : l}
        ${this.notice ? r`<div class="notice" role="status" aria-live="polite">${this.notice}</div>` : l}
        ${this.stats !== void 0 ? this.renderStats(this.stats) : this.loading ? r`<p role="status">${this.t("stats.loading")}</p>` : l}
      </section>
    `;
  }
  renderStats(e) {
    return r`
      ${this.renderDue(e)} ${this.renderAccuracy(e)} ${this.renderStates(e)}
      ${this.renderActivity(e)} ${this.renderDifficulties()} ${this.renderConfusions(e)}
      ${this.renderDetails(e)}
    `;
  }
  renderDue(e) {
    const t = e.streak.days;
    return r`<ll-card>
      <div class="due">
        <div>
          <p class="figure">${this.number(e.due_today)}</p>
          <h2>${this.t("stats.dueToday")}</h2>
          ${t > 0 ? r`<p class="muted">${this.count("home.streakOne", "home.streak", t)}</p>` : l}
        </div>
        <div>
          <p class="muted chart-title">${this.t("stats.forecast")}</p>
          ${e.due_forecast.every((i) => i.cards === 0) ? r`<p>${this.t("stats.forecastNone")}</p>` : r`<ll-bars
                .label=${this.t("stats.forecast")}
                .bars=${e.due_forecast.map((i) => ({
      tick: Pe(i.local_date, this.locale(), { weekday: "short" }),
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
    const i = Pe(e, this.locale(), {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
    return this.t("stats.dayValue", { day: i, value: t });
  }
  renderAccuracy(e) {
    const { correct: t, total: i, accuracy: a } = e.recent_verified_accuracy;
    if (i === 0)
      return r`<ll-card>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p>${this.t("stats.noRecall")}</p>
        <p class="muted">${this.t("stats.exposureExplain")}</p>
      </ll-card>`;
    const n = this.t(i === 1 ? "stats.recallsOne" : "stats.recalls", {
      correct: t,
      total: i
    });
    return r`<ll-card>
      <div class="proof">
        <p class="figure">${at(a, this.locale())}</p>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p class="muted">${n}</p>
      </div>
      <ll-progress .value=${t} .max=${i} .label=${n}></ll-progress>
      ${i < Za ? r`<p class="muted">${this.t("stats.fewRecalls")}</p>` : l}
      <p class="muted">${this.t("stats.exposureExplain")}</p>
    </ll-card>`;
  }
  renderStates(e) {
    const t = Xa(e.states);
    return t === 0 ? r`<ll-card>
        <h2>${this.t("stats.states")}</h2>
        <p class="muted">${this.t("stats.noCards")}</p>
      </ll-card>` : r`<ll-card>
      <h2>${this.count("stats.statesOne", "stats.statesMany", t)}</h2>
      <div class="states" aria-hidden="true">
        ${pt.filter((i) => e.states[i] > 0).map(
      (i) => r`<i style="--share: ${e.states[i]}; --state: var(--ll-srs-${i})"></i>`
    )}
      </div>
      <ul class="legend">
        ${pt.map(
      (i) => r`<li>
            <i style="--state: var(--ll-srs-${i})" aria-hidden="true"></i>
            <span>${this.t(ir[i])}</span>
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
    const t = Ja(e.daily, e.local_date), i = t.some((d) => d.exposures > 0 || d.verified > 0), a = Fi(e.daily), n = (d, p, v) => r`<div>
      <h3>${this.t(d)}</h3>
      <p class="muted chart-title">${this.t("stats.total", { n: this.number(p) })}</p>
      <ll-bars
        .label=${this.t(d)}
        .main=${t.length - 1}
        .bars=${t.map((m) => ({
      tick: Pe(m.localDate, "en", { day: "numeric" }),
      description: this.dayText(m.localDate, this.number(v(m))),
      value: v(m),
      text: this.number(v(m))
    }))}
      ></ll-bars>
    </div>`, o = t.reduce((d, p) => d + p.verified, 0), u = t.reduce((d, p) => d + p.exposures, 0);
    return r`<ll-card>
      <h2>${this.t("stats.recentActivity", { n: Tt })}</h2>
      ${i ? r`<div class="activity">
            ${n("stats.verifiedRetrievals", o, (d) => d.verified)}
            ${n("stats.exposures", u, (d) => d.exposures)}
          </div>` : r`<p class="muted">${this.t("stats.noActivity")}</p>`}
      ${a.length === 0 ? l : r`<details>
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
      (d) => r`<tr>
                      <td>
                        ${Pe(d.local_date, this.locale(), {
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
    return e === null ? r`<span class="muted">${this.t("stats.removedText")}</span>` : E(e.text, e.language);
  }
  renderDifficulties() {
    const e = this.difficulties, t = this.allDifficulties ? e : e.slice(0, li), i = oi(this.profile), a = er(e), n = (o) => this.tracks.find((u) => u.track_id === o)?.name ?? "";
    return r`<ll-card>
      <h2>${this.t("stats.difficulties")}</h2>
      ${e.length === 0 ? r`<p class="muted">${this.t("stats.noDifficulties")}</p>` : r`
            ${i ? r`<div class="actions">
                  ${a.map(
      (o) => r`<ll-button
                      ?disabled=${this.busy}
                      @click=${() => {
        this.startTargetedSession(o);
      }}
                      >${a.length === 1 ? this.t("stats.targetedSession") : this.t("stats.targetedSessionTrack", {
        track: n(o.track_id)
      })}</ll-button
                    >`
    )}
                </div>` : r`<p class="muted">${this.t("stats.readOnlyDifficulty")}</p>`}
            <ul class="rows">
              ${t.map((o) => this.renderDifficulty(o, i))}
            </ul>
            ${this.renderMore(e.length - t.length, () => this.allDifficulties = !0)}
          `}
    </ll-card>`;
  }
  renderMore(e, t) {
    return e <= 0 ? l : r`<ll-button class="more" variant="quiet" @click=${t}
      >${this.t("stats.showMore", { n: e })}</ll-button
    >`;
  }
  renderDifficulty(e, t) {
    const i = e.annotations[0]?.note;
    return r`<li>
      <p class="pair">
        <span class="word">${this.word(e.prompt)}</span>
        ${e.answer === null ? l : this.word(e.answer)}
      </p>
      <p class="muted">
        ${this.count("stats.missedOne", "stats.missedMany", e.verified_wrong_count)} ·
        ${this.count("stats.foundOne", "stats.foundMany", e.verified_correct_count)}
      </p>
      ${i ? r`<p>${i}</p>` : l}
      ${t ? r`<details>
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
    const t = this.allConfusions ? e.confusions : e.confusions.slice(0, li), i = (a, n) => this.word(a === null ? null : { text: a, language: n });
    return r`<ll-card>
      <h2>${this.t("stats.confusions")}</h2>
      <ul class="rows">
        ${t.map(
      (a) => r`<li>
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
    const t = e.calibration, i = e.latest_verified_retention, a = (n, o) => r`<dt>${this.t(n)}</dt>
        <dd>${o}</dd>`;
    return r`<details>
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
      at(t.later_verified_accuracy, this.locale())
    )}
        </dl>
        <h3>${this.t("stats.mastery")}</h3>
        <p class="muted">${this.t("stats.masteryExplain")}</p>
        <dl>
          ${a("stats.mastery", at(e.mastery.value, this.locale()))}
          ${i === null ? l : a(
      "stats.latestRetention",
      this.t(i.retained ? "stats.retained" : "stats.notRetained")
    )}
        </dl>
      </div>
    </details>`;
  }
};
Pt.styles = [
  Qe,
  S`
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
let z = Pt;
M([
  h({ attribute: !1 })
], z.prototype, "hass");
M([
  h({ attribute: !1 })
], z.prototype, "profile");
M([
  c()
], z.prototype, "stats");
M([
  c()
], z.prototype, "difficulties");
M([
  c()
], z.prototype, "tracks");
M([
  c()
], z.prototype, "selectedTrackId");
M([
  c()
], z.prototype, "loading");
M([
  c()
], z.prototype, "errorMessage");
M([
  c()
], z.prototype, "notice");
M([
  c()
], z.prototype, "mnemonicEdits");
M([
  c()
], z.prototype, "busy");
M([
  c()
], z.prototype, "allDifficulties");
M([
  c()
], z.prototype, "allConfusions");
globalThis.customElements !== void 0 && customElements.get("locklearn-stats-view") === void 0 && customElements.define("locklearn-stats-view", z);
function sr(s, e) {
  const t = s.tracks.filter(
    (a) => ht(a.last_session) || lt(a.last_session)
  ).sort(
    (a, n) => n.last_session.last_activity_at_utc.localeCompare(
      a.last_session.last_activity_at_utc
    )
  )[0];
  if (t?.last_session)
    return {
      kind: "resume",
      track: t,
      sessionId: t.last_session.session_id,
      answered: t.last_session.answered_count,
      total: t.last_session.question_count
    };
  for (const [a, n] of [["review", "quiz"], ["learn", "learn"]]) {
    const [o] = xt(
      e.filter((u) => u[n].available_now > 0).map((u) => ({ track: u.track, availableNow: u[n].available_now }))
    );
    if (o !== void 0) return { kind: a, track: o.track, count: o.availableNow };
  }
  return { kind: "none", nextAtUtc: e.flatMap((a) => [a.quiz.next_available_at_utc, a.learn.next_available_at_utc]).filter((a) => a !== null).sort((a, n) => Date.parse(a) - Date.parse(n))[0] ?? null };
}
function ar(s) {
  const [e] = xt(
    s.filter((t) => t.learn.available_now > 0).map((t) => ({
      track: t.track,
      availableNow: Math.min(t.learn.new_cards, t.learn.remaining_new_quota)
    })).filter((t) => t.availableNow > 0)
  );
  return e === void 0 ? null : { track: e.track, atMost: e.availableNow };
}
var rr = Object.defineProperty, ve = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && rr(e, t, a), a;
};
const Mt = class Mt extends x {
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
    return W(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  isChild() {
    return this.profile?.preset === "child";
  }
  t(e, t = {}) {
    let i = U(this.locale(), Fe(e, this.isChild()));
    for (const [a, n] of Object.entries(t))
      i = i.replace(`{${a}}`, () => String(n));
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
        const a = i.profile.profile_id, n = await Promise.all(
          i.tracks.map(async (o) => {
            const [u, d] = await Promise.all([
              me(t, a, o.track_id, "quiz"),
              me(t, a, o.track_id, "learn")
            ]);
            return { track: o, quiz: u, learn: d };
          })
        );
        e === this.generation && (this.readiness = n);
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
      () => Ue(this.hass, this.dashboard.profile.profile_id, e.track_id)
    );
  }
  run(e) {
    if (e.kind === "learn") {
      this.startLearning(e.track);
      return;
    }
    this.open(
      () => e.kind === "resume" ? L(this.hass, e.sessionId) : Oe(
        this.hass,
        this.dashboard.profile.profile_id,
        e.track.track_id,
        void 0,
        Hi(this.profile)
      )
    );
  }
  render() {
    const e = this.dashboard;
    return e === void 0 ? l : r`<section class="stack ${this.isChild() ? "child" : ""}">
      <h1>${e.profile.name}</h1>
      ${e.tracks.length === 0 ? this.renderNoTrack() : this.renderNow(e)}
      ${this.errorMessage ? r`<p class="error" role="alert">${this.errorMessage}</p>` : l}
      <slot></slot>
      ${e.tracks.length === 0 ? l : r`${this.renderGoal(e)}
          ${this.isChild() ? l : this.renderTracks(e)}`}
    </section>`;
  }
  renderNoTrack() {
    return r`<ll-card>
      <div class="now">
        <p>${this.t("dashboard.noTracks")}</p>
        ${Be(this.profile) ? r`<ll-button variant="primary" @click=${() => de("tracks")}>
              ${this.t("home.createTrack")}
            </ll-button>` : l}
      </div>
    </ll-card>`;
  }
  renderNow(e) {
    if (!Be(this.profile))
      return r`<p class="muted">${this.t("learn.readOnly")}</p>`;
    if (this.readiness === void 0)
      return r`<ll-card><p role="status">${this.t("home.checking")}</p></ll-card>`;
    const t = sr(e, this.readiness);
    if (t.kind === "none")
      return r`<ll-card>
        <div class="now">
          <h2>${this.t("home.done")}</h2>
          <p class="muted">
            ${t.nextAtUtc === null ? this.t("home.noNext") : this.t("home.next", { time: this.time(t.nextAtUtc) })}
          </p>
        </div>
      </ll-card>`;
    const i = t.kind === "review" ? ar(this.readiness) : null, a = t.kind === "resume" ? "home.resume" : t.count === 1 ? `home.${t.kind}One` : `home.${t.kind}`;
    return r`<ll-card lit>
        <div class="now">
          <h2>${this.t(a, t.kind === "resume" ? {} : { n: t.count })}</h2>
          <p class="muted">
            ${t.kind === "resume" ? this.t("home.resumeBody", {
      track: t.track.name,
      answered: t.answered,
      total: t.total
    }) : t.track.name}
          </p>
          <ll-button variant="primary" ?disabled=${this.busy} @click=${() => this.run(t)}>
            ${this.t(`home.${t.kind}Action`)}
          </ll-button>
        </div>
      </ll-card>
      ${i === null ? l : r`<div class="row">
            <p class="muted">
              ${this.t("home.alsoNewBody", { track: i.track.name, n: i.atMost })}
            </p>
            <ll-button ?disabled=${this.busy} @click=${() => this.startLearning(i.track)}>
              ${this.t("home.alsoNew")}
            </ll-button>
          </div>`}`;
  }
  renderGoal({ streak: e }) {
    const { treated_due: t, target: i } = e.today, a = i === 0 ? this.t("home.goalNone") : this.t(t >= i ? "home.goalReached" : "home.goalProgress", { done: t, target: i });
    return r`<ll-card>
      <section class="goal" aria-labelledby="goal">
        <div class="row">
          <h2 id="goal">${this.t("home.goal")}</h2>
          ${e.days === 0 ? l : r`<ll-chip tone="active">
                ${this.t(e.days === 1 ? "home.streakOne" : "home.streak", { n: e.days })}
              </ll-chip>`}
        </div>
        ${i === 0 ? l : r`<ll-progress .value=${t} .max=${i} .label=${a}></ll-progress>`}
        <p>${a}</p>
        ${e.days === 0 && i > 0 ? r`<p class="muted">${this.t("home.streakNone")}</p>` : e.days > 0 && e.grace_days_used > 0 ? r`<p class="muted">${this.t("home.grace")}</p>` : l}
      </section>
    </ll-card>`;
  }
  renderTracks(e) {
    return r`<section aria-labelledby="tracks">
      <h2 id="tracks">${this.t("home.tracks")}</h2>
      <ul class="tracks">
        ${e.tracks.map(
      (t) => r`<li>
            <ll-card>
              <h3>${t.name}</h3>
              <p class="due">
                ${t.due_today === 0 ? this.t("home.trackUpToDate") : this.t("home.trackDue", { n: t.due_today })}
              </p>
              ${(t.states.new ?? 0) === 0 ? l : r`<p class="muted">${this.t("home.trackNew", { n: t.states.new })}</p>`}
              ${t.next_notification === null ? l : r`<p class="muted">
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
Mt.styles = [
  re,
  S`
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
let B = Mt;
ve([
  h({ attribute: !1 })
], B.prototype, "hass");
ve([
  h({ attribute: !1 })
], B.prototype, "profile");
ve([
  h({ attribute: !1 })
], B.prototype, "dashboard");
ve([
  c()
], B.prototype, "readiness");
ve([
  c()
], B.prototype, "busy");
ve([
  c()
], B.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-home-view") === void 0 && customElements.define("locklearn-home-view", B);
var nr = Object.defineProperty, N = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && nr(e, t, a), a;
};
function rt(s) {
  return typeof s == "object" && s !== null && "message" in s ? String(s.message) : String(s);
}
const Nt = class Nt extends x {
  constructor() {
    super(...arguments), this.mode = "overview", this.answers = {}, this.step = 0, this.only = null, this.replace = /* @__PURE__ */ new Set(), this.busy = !1, this.errorMessage = "", this.notice = "", this.generation = 0, this.focusHeading = !1, this.t = (e) => U(this.locale(), e);
  }
  locale() {
    return W(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  wording(e) {
    return this.t(Fe(e, this.data?.child ?? !1));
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
      const t = await As(this.hass, this.profile.profile_id);
      e === this.generation && (this.data = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = rt(t));
    }
  }
  showOverview() {
    this.mode = "overview", this.preview = void 0, this.only = null, this.step = 0, this.errorMessage = "";
  }
  ask(e) {
    this.answers = { ...this.data?.stored?.answers }, this.only = e, this.step = 0, this.mode = "ask", this.notice = "", this.errorMessage = "", this.focusHeading = !0;
  }
  asked() {
    return Ra(this.data?.questions ?? [], this.answers, this.only);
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
      const t = await Cs(
        this.hass,
        this.profile.profile_id,
        this.answers
      );
      if (e !== this.generation) return;
      this.preview = t, this.replace = /* @__PURE__ */ new Set(), this.mode = "review", this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = rt(t));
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
      const t = await zs(
        this.hass,
        this.profile.profile_id,
        this.preview.answers,
        [...this.replace]
      );
      if (this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 })), e !== this.generation) return;
      this.data = t, this.showOverview(), this.notice = this.t("orientation.applied"), this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = rt(t));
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
    return i === void 0 ? this.t("orientation.skipped") : e.kind === "date" ? ut(i, this.locale()) : this.wording(`orientation.a.${e.id}.${i}`);
  }
  render() {
    return this.data === void 0 ? r`<section class="stack">
        <h1 tabindex="-1">${this.t("nav.learning")}</h1>
        ${this.errorMessage ? r`<p class="error" role="alert">${this.errorMessage}</p>
              <div class="actions">
                <ll-button @click=${() => {
      this.load();
    }}>${this.t("state.retry")}</ll-button>
              </div>` : r`<p>${this.t("common.loading")}</p>`}
      </section>` : r`<section class="stack">
      ${this.mode === "ask" ? this.renderQuestion() : this.mode === "review" ? this.renderReview() : this.renderOverview(this.data)}
      ${this.errorMessage ? r`<p class="error" role="alert">${this.errorMessage}</p>` : l}
    </section>`;
  }
  renderOverview(e) {
    const t = e.stored;
    return t === null ? r`
        <h1 tabindex="-1">${this.t("nav.learning")}</h1>
        <p>${this.wording("orientation.intro")}</p>
        ${this.canEdit() ? r`<p class="muted">${this.t("orientation.introDetail")}</p>
              <div class="actions">
                <ll-button variant="primary" @click=${() => this.ask(null)}>
                  ${this.t("orientation.start")}
                </ll-button>
              </div>` : r`<p class="muted">${this.t("orientation.readOnly")}</p>`}
      ` : r`
      <h1 tabindex="-1">${this.t("nav.learning")}</h1>
      <p role="status">${this.notice}</p>
      ${t.orientation === null ? l : r`<p>${this.wording(`orientation.name.${t.orientation}`)}</p>`}
      ${t.update_available && this.canEdit() ? r`<ll-card>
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
      ${dt(e.questions, t.answers).map((i) => {
      const a = this.wording(`orientation.q.${i.id}`), n = et(e.settings, i.id), o = i.id in t.answers;
      return r`<ll-card>
          <div class="row">
            <div>
              <h2>${a}</h2>
              <p class="answer">${this.answerText(i, t.answers)}</p>
            </div>
            ${this.canEdit() ? r`<ll-button variant="quiet" @click=${() => this.ask(i.id)}>
                  ${this.t(o ? "orientation.change" : "orientation.answer")}
                </ll-button>` : l}
          </div>
          ${n.length === 0 ? l : r`<ul>
                ${n.map(
        (u) => r`<li>
                    ${this.describe(u, u.current)}
                    ${u.status === "kept" ? r`<ll-chip tone="active">${this.t("orientation.byHand")}</ll-chip>` : l}
                    ${this.renderLater(u)}
                  </li>`
      )}
              </ul>`}
          ${i.id === "level" && this.canEdit() && ["basics", "comfortable"].includes(t.answers.level ?? "") ? r`<p class="muted">${this.wording("orientation.levelTestHelp")}</p>
                <div class="actions">
                  <ll-button @click=${() => this.openLevelTest()}>
                    ${this.t("orientation.levelTest")}
                  </ll-button>
                </div>` : l}
          ${i.id === "reminder_time" && (t.answers.reminder_time ?? "never") !== "never" ? r`<p class="muted">${this.t("orientation.reminderHelp")}</p>` : l}
        </ll-card>`;
    })}
      ${this.canEdit() ? r`<div class="actions">
              <ll-button @click=${() => this.ask(null)}>${this.t("orientation.again")}</ll-button>
            </div>
            <p class="muted">${this.t("orientation.progressSafe")}</p>` : r`<p class="muted">${this.t("orientation.readOnly")}</p>`}
    `;
  }
  renderExam(e) {
    const t = e.exam;
    return t === null ? l : r`<ll-card>
      <h2>${this.t("orientation.exam")}</h2>
      <p>
        ${ut(t.date, this.locale())} ·
        ${t.days_remaining === 0 ? this.t("orientation.examPast") : this.t(t.days_remaining === 1 ? "orientation.examDay" : "orientation.examDays").replace("{n}", String(t.days_remaining))}
      </p>
      ${t.tracks.length === 0 ? l : r`<ul>
            ${t.tracks.map(
      (i) => r`<li>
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
    return r`
      ${e.length > 1 ? r`<ll-progress
            .value=${this.step + 1}
            .max=${e.length}
            .label=${this.t("orientation.progress").replace("{step}", String(this.step + 1)).replace("{total}", String(e.length))}
          ></ll-progress>` : l}
      <h1 id="question" tabindex="-1">${a}</h1>
      ${t.kind === "date" ? r`<input
            type="date"
            aria-labelledby="question"
            .value=${i ?? ""}
            @input=${(n) => this.setAnswer(t.id, n.target.value)}
          />` : r`<fieldset aria-labelledby="question">
            ${t.options.map(
      (n) => r`<label class="choice">
                <input
                  type="radio"
                  name=${t.id}
                  value=${n}
                  .checked=${n === i}
                  @change=${() => this.setAnswer(t.id, n)}
                />
                <span>${this.wording(`orientation.a.${t.id}.${n}`)}</span>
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
    const t = dt(this.data?.questions ?? [], e.answers).filter(
      (i) => et(e.settings, i.id).length > 0
    );
    return r`
      <h1 tabindex="-1">${this.t("orientation.reviewTitle")}</h1>
      <p>${this.t("orientation.reviewBody")}</p>
      ${t.length === 0 ? r`<p>${this.t("orientation.nothing")}</p>` : l}
      ${t.map(
      (i) => r`<ll-card>
          <h2>${this.wording(`orientation.q.${i.id}`)}</h2>
          <p class="answer">${this.answerText(i, e.answers)}</p>
          <ul>
            ${et(e.settings, i.id).map(
        (a) => this.renderPlanned(a)
      )}
          </ul>
        </ll-card>`
    )}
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
    return e.status === "kept" ? r`<li>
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
      </li>` : r`<li>
      ${t}
      <span class="muted">
        ${e.status === "unchanged" ? this.t("orientation.unchanged") : e.current === null ? l : this.t("orientation.before").replace(
      "{value}",
      this.describe(e, e.current)
    )}
      </span>
      ${this.renderLater(e)}
    </li>`;
  }
  renderLater(e) {
    return e.used_now ? l : r`<ll-chip>${this.t("orientation.later")}</ll-chip>`;
  }
  describe(e, t) {
    return Ea(e.key, t, this.t, this.locale());
  }
};
Nt.styles = [
  re,
  S`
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
let R = Nt;
N([
  h({ attribute: !1 })
], R.prototype, "hass");
N([
  h({ attribute: !1 })
], R.prototype, "profile");
N([
  c()
], R.prototype, "data");
N([
  c()
], R.prototype, "mode");
N([
  c()
], R.prototype, "answers");
N([
  c()
], R.prototype, "step");
N([
  c()
], R.prototype, "only");
N([
  c()
], R.prototype, "preview");
N([
  c()
], R.prototype, "replace");
N([
  c()
], R.prototype, "busy");
N([
  c()
], R.prototype, "errorMessage");
N([
  c()
], R.prototype, "notice");
globalThis.customElements !== void 0 && customElements.get("locklearn-orientation-view") === void 0 && customElements.define("locklearn-orientation-view", R);
const Bi = [
  { route: "home", labelKey: "nav.home", icon: "home" },
  { route: "learn", labelKey: "nav.learn", icon: "learn" },
  { route: "quiz", labelKey: "nav.review", icon: "review" },
  { route: "play", labelKey: "nav.play", icon: "play" },
  { route: "stats", labelKey: "nav.progress", icon: "progress" }
], Wi = [
  { route: "quiz", labelKey: "nav.quiz" },
  { route: "exam", labelKey: "nav.exam" }
], ci = [
  { route: "learning", labelKey: "nav.learning" },
  { route: "profiles", labelKey: "nav.profiles" },
  { route: "tracks", labelKey: "nav.tracks" },
  { route: "packs", labelKey: "nav.packs" },
  { route: "sources", labelKey: "nav.sources" }
], or = [
  { route: "settings", labelKey: "nav.settings" }
];
function lr(s) {
  return s.length === 0 ? [] : Bi;
}
function Vi(s) {
  return s.length === 0 ? [] : s.some((e) => e.role === "owner") ? [...ci, ...or] : ci;
}
function mt(s) {
  return Wi.some((e) => e.route === s) ? "quiz" : Bi.some((e) => e.route === s) ? s : null;
}
function Me(s, e) {
  return e.length === 0 ? !1 : mt(s) !== null || Vi(e).some((t) => t.route === s);
}
const Ki = ["auto", "light", "dark"], gt = "locklearn:color-scheme";
function Gi(s) {
  return Ki.find((e) => e === s) ?? "auto";
}
function cr() {
  try {
    return Gi(globalThis.localStorage?.getItem(gt));
  } catch {
    return "auto";
  }
}
function dr(s) {
  try {
    s === "auto" ? globalThis.localStorage?.removeItem(gt) : globalThis.localStorage?.setItem(gt, s);
  } catch {
  }
}
function di(s, e) {
  e === "auto" ? delete s.dataset.scheme : s.dataset.scheme = e;
}
function ur(s, e) {
  return e === void 0 || e.kioskMode === !0 ? !1 : s === !0 || e.dockedSidebar === "always_hidden";
}
function hr(s) {
  s.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: !0, composed: !0 }));
}
const we = {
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
}, ui = {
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
function nt(s, e) {
  const t = Object.entries(e).map(([i, a]) => `--ll-${i}: ${a};`);
  return bt(`color-scheme: ${s}; ${t.join(" ")}`);
}
const pr = S`
  :host {
    ${nt("light", we)}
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
    --ll-press-scale: 0.98;
    --ll-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    --ll-focus-width: 3px;
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([data-scheme="light"])) {
      ${nt("dark", ui)}
    }
  }

  :host([data-scheme="dark"]) {
    ${nt("dark", ui)}
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --ll-motion-fast: 0ms;
      --ll-press-scale: 1;
    }
  }
`;
function mr(s) {
  return {
    mine: s.filter((e) => e.role === "owner"),
    shared: s.filter((e) => e.role !== "owner")
  };
}
function hi(s, e) {
  const t = e.personal_profile?.profile_id;
  if (t !== void 0 && s.some((a) => a.profile_id === t))
    return t;
  const i = s.find((a) => a.role === "owner");
  return i !== void 0 ? i.profile_id : s[0]?.profile_id ?? null;
}
function gr(s) {
  if (s === void 0) return { kind: "define" };
  const e = typeof s.locklearnFrontendProtocol == "number" ? s.locklearnFrontendProtocol : null;
  return e === G ? { kind: "reuse" } : {
    kind: "reload",
    existingProtocol: e,
    frontendProtocol: G
  };
}
function fr(s, e, t) {
  return !s && e && t;
}
var vr = Object.defineProperty, _ = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && vr(e, t, a), a;
};
const pi = 960, mi = "locklearn-hard-reload-required";
async function br(s, e) {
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
const We = class We extends x {
  constructor() {
    super(...arguments), this.status = "loading", this.activeRoute = Je(
      globalThis.location?.pathname ?? "/locklearn"
    ), this.profiles = [], this.selectedProfileId = null, this.dashboardLoading = !1, this.dashboardError = "", this.errorMessage = "", this.managementDirty = !1, this.navigationSaving = !1, this.loadFailures = 0, this.diagnosticNotice = "", this.narrow = !1, this.wide = !1, this.manageOpen = !1, this.levelTest = !1, this.sessionActive = !1, this.schemePreference = cr(), this.online = globalThis.navigator?.onLine ?? !0, this.loadGeneration = 0, this.dashboardGeneration = 0, this.initialLoadStarted = !1, this.sizeObserver = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(([e]) => {
      this.wide = e.contentRect.width >= pi;
    }), this.handlePopState = () => {
      const e = Je(globalThis.location?.pathname ?? "/locklearn"), t = Me(e, this.profiles) ? e : "home";
      if (this.managementDirty && t !== this.activeRoute) {
        this.pendingNavigation = { kind: "route", route: t }, globalThis.history?.replaceState({}, "", Ii(this.activeRoute)), this.requestUpdate();
        return;
      }
      this.levelTest = !1, t === "home" && this.activeRoute !== "home" && this.loadDashboard(), this.activeRoute = t;
    }, this.handleBeforeUnload = (e) => {
      this.managementDirty && (e.preventDefault(), e.returnValue = "");
    }, this.selectScheme = (e) => {
      this.schemePreference = Gi(e.target.value), dr(this.schemePreference), di(this, this.schemePreference);
    }, this.handleConnectivity = () => {
      this.online = globalThis.navigator?.onLine ?? !0;
    }, this.openLevelTest = () => {
      this.selectRoute("learn"), this.levelTest = !0;
    };
  }
  connectedCallback() {
    super.connectedCallback(), ks(), this.wide = this.getBoundingClientRect().width >= pi, this.sizeObserver?.observe(this), di(this, this.schemePreference), globalThis.addEventListener?.("popstate", this.handlePopState), globalThis.addEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.addEventListener?.("online", this.handleConnectivity), globalThis.addEventListener?.("offline", this.handleConnectivity);
  }
  disconnectedCallback() {
    globalThis.removeEventListener?.("popstate", this.handlePopState), globalThis.removeEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.removeEventListener?.("online", this.handleConnectivity), globalThis.removeEventListener?.("offline", this.handleConnectivity), this.sizeObserver?.disconnect(), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("activeRoute") && (this.sessionActive = !1);
  }
  updated(e) {
    fr(
      this.initialLoadStarted,
      e.has("hass"),
      this.hass !== void 0
    ) && (this.initialLoadStarted = !0, this.load());
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return W(e);
  }
  t(e) {
    return U(this.locale(), e);
  }
  async load() {
    if (this.hass === void 0) return;
    const e = ++this.loadGeneration;
    this.status = "loading", this.errorMessage = "";
    try {
      const { bootstrapState: t, profiles: i } = await br((async () => {
        const n = await qs(this.hass), o = await Qt(this.hass);
        return { bootstrapState: n, profiles: o };
      })(), 1e4);
      if (e !== this.loadGeneration) return;
      this.bootstrapState = t, this.profiles = i, this.selectedProfileId = hi(i, t);
      const a = Je(globalThis.location?.pathname ?? t.panel_path);
      this.activeRoute = Me(a, i) ? a : "home", this.status = "ready", this.loadFailures = 0, this.diagnosticNotice = "", this.loadDashboard();
    } catch (t) {
      if (e !== this.loadGeneration) return;
      if (t instanceof Si) {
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
    if (!(!Me(e, this.profiles) || e === this.activeRoute)) {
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
      this.activeRoute = e.route, de(e.route);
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
    if (e === void 0 || !Pa(e) || this.isInviteDismissed(e.profile_id))
      return l;
    const t = e.preset === "child";
    return r`<ll-card class="invite">
      <h2>${this.t(Fe("orientation.inviteTitle", t))}</h2>
      <p>${this.t(Fe("orientation.intro", t))}</p>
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
    this.activeRoute = i, de(i);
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
        const e = await Qt(this.hass), t = this.selectedProfileId;
        this.profiles = e, this.selectedProfileId = t !== null && e.some((i) => i.profile_id === t) ? t : this.bootstrapState === void 0 ? e[0]?.profile_id ?? null : hi(e, this.bootstrapState), Me(this.activeRoute, e) || (this.activeRoute = "home", de("home")), await this.loadDashboard();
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
      const t = await Ys(this.hass, this.selectedProfileId);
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
      `LockLearn frontend protocol: ${G}`,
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
    if (this.status === "loading")
      return this.renderState(this.t("state.loading"));
    if (this.status === "protocol-mismatch")
      return r`
        <main>
          <section class="state-card" role="alert">
            <h1>${this.t("state.protocol.title")}</h1>
            <p>${this.t("state.protocol.body")}</p>
            <button class="primary-button" @click=${this.hardReload}>
              ${this.t("state.protocol.reload")}
            </button>
            <div class="meta">
              frontend protocol ${G} · backend protocol
              ${this.bootstrapState?.frontend_protocol ?? "?"} · backend
              ${this.bootstrapState?.backend_version ?? "?"}
            </div>
          </section>
        </main>
      `;
    if (this.status === "error")
      return r`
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
              ${this.loadFailures >= 3 ? r`<button @click=${() => {
        this.copyDiagnostic();
      }}>
                    ${this.t("state.copyDiagnostic")}
                  </button>` : l}
            </div>
            ${this.diagnosticNotice ? r`<p class="meta" role="status">${this.diagnosticNotice}</p>` : l}
          </section>
        </main>
      `;
    const e = lr(this.profiles), t = e.length === 0 ? l : r`<ll-nav
          ?wide=${this.wide}
          .label=${this.t("nav.main")}
          .current=${mt(this.activeRoute) ?? ""}
          .items=${e.map((i) => ({
      id: i.route,
      label: this.t(i.labelKey),
      icon: ue[i.icon]
    }))}
          @ll-navigate=${(i) => this.selectRoute(i.detail.id)}
        ></ll-nav>`;
    return r`
      <div class="shell ${this.wide ? "wide" : "narrow"} ${this.sessionActive ? "in-session" : ""}">
        <header>
          ${ur(this.narrow, this.hass) ? r`<button
                class="bar-button"
                aria-label=${this.t("nav.haMenu")}
                @click=${() => hr(this)}
              >
                ${ue.menu}
              </button>` : l}
          ${this.wide ? r`<div class="brand">${this.t("app.title")}</div>${t}` : l}
          ${this.renderProfileSelect()}
          <button
            class="bar-button"
            aria-haspopup="dialog"
            aria-label=${this.t("nav.manage")}
            @click=${() => this.manageOpen = !0}
          >
            ${ue.manage}${this.wide ? r`<span>${this.t("nav.manage")}</span>` : l}
          </button>
        </header>
        ${this.online ? l : r`<div class="connection-banner" role="status">${this.t("state.offline")}</div>`}
        <main
          @locklearn-session-active=${this.setSessionActive}
          @locklearn-session-left=${() => {
      this.loadDashboard();
    }}
        >
          ${this.renderReviewModes()}
          ${this.profiles.length === 0 ? r`<locklearn-management-view
                .hass=${this.hass}
                .profile=${void 0}
                .route=${"profiles"}
                @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
              ></locklearn-management-view>` : this.activeRoute === "home" ? this.renderHome() : this.activeRoute === "learn" ? r`<locklearn-learn-view
                    .hass=${this.hass}
                    .profile=${this.profiles.find(
      (i) => i.profile_id === this.selectedProfileId
    )}
                    .dashboard=${this.dashboard}
                    .externalSession=${this.handoffSession}
                    .levelTest=${this.levelTest}
                    @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                    @locklearn-open-session=${this.openTargetedSession}
                  ></locklearn-learn-view>` : this.activeRoute === "quiz" ? r`<locklearn-quiz-view
                      .hass=${this.hass}
                      .profile=${this.profiles.find(
      (i) => i.profile_id === this.selectedProfileId
    )}
                      .dashboard=${this.dashboard}
                      .externalSession=${this.handoffSession}
                      @locklearn-session-handoff-consumed=${this.clearSessionHandoff}
                      @locklearn-open-session=${this.openTargetedSession}
                    ></locklearn-quiz-view>` : this.activeRoute === "exam" ? r`<locklearn-exam-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
      (i) => i.profile_id === this.selectedProfileId
    )}
                        .dashboard=${this.dashboard}
                      ></locklearn-exam-view>` : this.activeRoute === "stats" ? r`<locklearn-stats-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
      (i) => i.profile_id === this.selectedProfileId
    )}
                        @locklearn-open-session=${this.openTargetedSession}
                      ></locklearn-stats-view>` : this.activeRoute === "learning" ? r`<locklearn-orientation-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
      (i) => i.profile_id === this.selectedProfileId
    )}
                        @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
                        @locklearn-open-level-test=${this.openLevelTest}
                      ></locklearn-orientation-view>` : this.activeRoute === "sources" ? r`<locklearn-dataset-view
                        .hass=${this.hass}
                        .admin=${this.bootstrapState?.is_admin ?? !1}
                        @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
                      ></locklearn-dataset-view>` : ["profiles", "tracks", "packs", "settings"].includes(this.activeRoute) ? r`<locklearn-management-view
                        .hass=${this.hass}
                        .profile=${this.profiles.find(
      (i) => i.profile_id === this.selectedProfileId
    )}
                        .route=${this.activeRoute}
                        @locklearn-refresh=${() => {
      this.refreshManagement();
    }}
                        @locklearn-dirty-state-changed=${this.handleManagementDirty}
                      ></locklearn-management-view>` : this.renderPlay()}
        </main>
        ${this.wide || this.sessionActive ? l : t}
        ${this.renderManageSheet()}
        ${this.pendingNavigation === void 0 ? l : r`<div class="guard-backdrop">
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
    return this.dashboardLoading && this.dashboard?.profile.profile_id !== this.selectedProfileId ? r`<section class="page"><p>${this.t("dashboard.loading")}</p></section>` : this.dashboardError ? r`<section class="page" role="alert">
        <h1>${this.t("dashboard.error")}</h1>
        <p>${this.dashboardError}</p>
      </section>` : this.dashboard === void 0 ? r`<section class="page"><p>${this.t("dashboard.noTracks")}</p></section>` : r`<locklearn-home-view
      .hass=${this.hass}
      .profile=${this.profiles.find((e) => e.profile_id === this.selectedProfileId)}
      .dashboard=${this.dashboard}
      @locklearn-open-session=${this.openTargetedSession}
      >${this.renderOrientationInvite()}</locklearn-home-view
    >`;
  }
  renderState(e) {
    return r`<main><section class="state-card"><p>${e}</p></section></main>`;
  }
  renderProfileSelect() {
    if (this.profiles.length === 0) return l;
    const e = mr(this.profiles), t = (i, a) => i.length === 0 ? l : r`<optgroup label=${a}>
            ${i.map(
      (n) => r`<option
                value=${n.profile_id}
                ?selected=${n.profile_id === this.selectedProfileId}
              >${n.name}</option>`
    )}
          </optgroup>`;
    return r`<select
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
    return this.profiles.length === 0 || mt(this.activeRoute) !== "quiz" || this.sessionActive ? l : r`<nav class="review-modes" aria-label=${this.t("nav.reviewModes")}>
      ${Wi.map((e) => this.renderRouteButton(e))}
    </nav>`;
  }
  renderRouteButton(e) {
    return r`<button
      aria-current=${this.activeRoute === e.route ? "page" : l}
      @click=${() => {
      this.manageOpen = !1, this.selectRoute(e.route);
    }}
    >
      ${this.t(e.labelKey)}
    </button>`;
  }
  renderManageSheet() {
    return r`<ll-sheet
      .heading=${this.t("nav.manage")}
      .closeLabel=${this.t("common.close")}
      ?open=${this.manageOpen}
      @ll-close=${() => this.manageOpen = !1}
    >
      <ul class="manage-list">
        ${Vi(this.profiles).map(
      (e) => r`<li>${this.renderRouteButton(e)}</li>`
    )}
      </ul>
      <label class="scheme-choice">
        <span>${this.t("scheme.label")}</span>
        <select @change=${this.selectScheme}>
          ${Ki.map(
      (e) => r`<option value=${e} ?selected=${e === this.schemePreference}>
                ${this.t(`scheme.${e}`)}
              </option>`
    )}
        </select>
      </label>
    </ll-sheet>`;
  }
  /** The games come with UX-R.11; until then this screen leads somewhere useful. */
  renderPlay() {
    return r`<section class="page">
      <h1>${this.t("nav.play")}</h1>
      <p>${this.t("play.body")}</p>
      <div class="play-actions">
        <ll-button variant="primary" @click=${() => this.selectRoute("learn")}>
          ${this.t("play.learn")}
        </ll-button>
        <ll-button @click=${() => this.selectRoute("quiz")}>${this.t("play.review")}</ll-button>
      </div>
    </section>`;
  }
};
We.locklearnFrontendProtocol = G, We.styles = S`
    ${pr}
    ${re}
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
let $ = We;
_([
  h({ attribute: !1 })
], $.prototype, "hass");
_([
  c()
], $.prototype, "status");
_([
  c()
], $.prototype, "activeRoute");
_([
  c()
], $.prototype, "bootstrapState");
_([
  c()
], $.prototype, "profiles");
_([
  c()
], $.prototype, "selectedProfileId");
_([
  c()
], $.prototype, "dashboard");
_([
  c()
], $.prototype, "dashboardLoading");
_([
  c()
], $.prototype, "dashboardError");
_([
  c()
], $.prototype, "errorMessage");
_([
  c()
], $.prototype, "handoffSession");
_([
  c()
], $.prototype, "managementDirty");
_([
  c()
], $.prototype, "pendingNavigation");
_([
  c()
], $.prototype, "navigationSaving");
_([
  c()
], $.prototype, "loadFailures");
_([
  c()
], $.prototype, "diagnosticNotice");
_([
  h({ type: Boolean })
], $.prototype, "narrow");
_([
  c()
], $.prototype, "wide");
_([
  c()
], $.prototype, "manageOpen");
_([
  c()
], $.prototype, "levelTest");
_([
  c()
], $.prototype, "sessionActive");
_([
  c()
], $.prototype, "schemePreference");
_([
  c()
], $.prototype, "online");
function yr(s) {
  if (typeof document > "u" || document.getElementById(mi) !== null) return;
  const e = document.createElement("div");
  e.id = mi, e.setAttribute("role", "alert"), e.style.cssText = `position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:${we.ground};color:${we.text};color-scheme:light;font-family:system-ui,sans-serif`;
  const t = document.createElement("div");
  t.style.cssText = `max-width:680px;padding:24px;border:1px solid ${we.line};border-radius:18px;background:${we.surface}`;
  const i = document.createElement("h1");
  i.textContent = "LockLearn was updated";
  const a = document.createElement("p");
  a.textContent = "An older LockLearn panel is still loaded in this browser. Perform a full browser reload before continuing.";
  const n = document.createElement("p");
  n.textContent = `loaded protocol ${s ?? "unknown"} · current protocol ${G}`;
  const o = document.createElement("button");
  o.textContent = "Reload now", o.addEventListener("click", () => globalThis.location?.reload()), t.append(i, a, n, o), e.append(t), document.body.append(e);
}
const $r = customElements.get(
  "locklearn-panel"
), ot = gr($r);
ot.kind === "define" ? customElements.define("locklearn-panel", $) : ot.kind === "reload" && yr(ot.existingProtocol);
export {
  $ as LockLearnPanel
};
