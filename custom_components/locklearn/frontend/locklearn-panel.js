const Ue = globalThis, _t = Ue.ShadowRoot && (Ue.ShadyCSS === void 0 || Ue.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, xt = /* @__PURE__ */ Symbol(), Vt = /* @__PURE__ */ new WeakMap();
let Si = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== xt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (_t && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Vt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Vt.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const St = (s) => new Si(typeof s == "string" ? s : s + "", void 0, xt), T = (s, ...e) => {
  const t = s.length === 1 ? s[0] : e.reduce((i, a, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(a) + s[n + 1], s[0]);
  return new Si(t, s, xt);
}, cs = (s, e) => {
  if (_t) s.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), a = Ue.litNonce;
    a !== void 0 && i.setAttribute("nonce", a), i.textContent = t.cssText, s.appendChild(i);
  }
}, Kt = _t ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return St(t);
})(s) : s;
const { is: ds, defineProperty: us, getOwnPropertyDescriptor: hs, getOwnPropertyNames: ps, getOwnPropertySymbols: ms, getPrototypeOf: gs } = Object, Xe = globalThis, Gt = Xe.trustedTypes, fs = Gt ? Gt.emptyScript : "", vs = Xe.reactiveElementPolyfillSupport, ke = (s, e) => s, Fe = { toAttribute(s, e) {
  switch (e) {
    case Boolean:
      s = s ? fs : null;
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
} }, qt = (s, e) => !ds(s, e), Qt = { attribute: !0, type: String, converter: Fe, reflect: !1, useDefault: !1, hasChanged: qt };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), Xe.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let he = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Qt) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), a = this.getPropertyDescriptor(e, i, t);
      a !== void 0 && us(this.prototype, e, a);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: a, set: n } = hs(this.prototype, e) ?? { get() {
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
    return this.elementProperties.get(e) ?? Qt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ke("elementProperties"))) return;
    const e = gs(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ke("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ke("properties"))) {
      const t = this.properties, i = [...ps(t), ...ms(t)];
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
      for (const a of i) t.unshift(Kt(a));
    } else e !== void 0 && t.push(Kt(e));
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
    return cs(e, this.constructor.elementStyles), e;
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
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : Fe).toAttribute(t, i.type);
      this._$Em = e, n == null ? this.removeAttribute(a) : this.setAttribute(a, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, a = i._$Eh.get(e);
    if (a !== void 0 && this._$Em !== a) {
      const n = i.getPropertyOptions(a), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : Fe;
      this._$Em = a;
      const u = o.fromAttribute(t, n.type);
      this[a] = u ?? this._$Ej?.get(a) ?? u, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, a = !1, n) {
    if (e !== void 0) {
      const o = this.constructor;
      if (a === !1 && (n = this[e]), i ??= o.getPropertyOptions(e), !((i.hasChanged ?? qt)(n, t) || i.useDefault && i.reflect && n === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, i)))) return;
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
he.elementStyles = [], he.shadowRootOptions = { mode: "open" }, he[ke("elementProperties")] = /* @__PURE__ */ new Map(), he[ke("finalized")] = /* @__PURE__ */ new Map(), vs?.({ ReactiveElement: he }), (Xe.reactiveElementVersions ??= []).push("2.1.2");
const Tt = globalThis, Yt = (s) => s, We = Tt.trustedTypes, Zt = We ? We.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, qi = "$lit$", V = `lit$${Math.random().toFixed(9).slice(2)}$`, Ti = "?" + V, bs = `<${Ti}>`, re = document, xe = () => re.createComment(""), Se = (s) => s === null || typeof s != "object" && typeof s != "function", At = Array.isArray, ys = (s) => At(s) || typeof s?.[Symbol.iterator] == "function", tt = `[ 	
\f\r]`, be = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Jt = /-->/g, Xt = />/g, Z = RegExp(`>|${tt}(?:([^\\s"'>=/]+)(${tt}*=${tt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ei = /'/g, ti = /"/g, Ai = /^(?:script|style|textarea|title)$/i, Ci = (s) => (e, ...t) => ({ _$litType$: s, strings: e, values: t }), r = Ci(1), j = Ci(2), pe = /* @__PURE__ */ Symbol.for("lit-noChange"), l = /* @__PURE__ */ Symbol.for("lit-nothing"), ii = /* @__PURE__ */ new WeakMap(), ie = re.createTreeWalker(re, 129);
function zi(s, e) {
  if (!At(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Zt !== void 0 ? Zt.createHTML(e) : e;
}
const $s = (s, e) => {
  const t = s.length - 1, i = [];
  let a, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = be;
  for (let u = 0; u < t; u++) {
    const d = s[u];
    let h, f, m = -1, b = 0;
    for (; b < d.length && (o.lastIndex = b, f = o.exec(d), f !== null); ) b = o.lastIndex, o === be ? f[1] === "!--" ? o = Jt : f[1] !== void 0 ? o = Xt : f[2] !== void 0 ? (Ai.test(f[2]) && (a = RegExp("</" + f[2], "g")), o = Z) : f[3] !== void 0 && (o = Z) : o === Z ? f[0] === ">" ? (o = a ?? be, m = -1) : f[1] === void 0 ? m = -2 : (m = o.lastIndex - f[2].length, h = f[1], o = f[3] === void 0 ? Z : f[3] === '"' ? ti : ei) : o === ti || o === ei ? o = Z : o === Jt || o === Xt ? o = be : (o = Z, a = void 0);
    const P = o === Z && s[u + 1].startsWith("/>") ? " " : "";
    n += o === be ? d + bs : m >= 0 ? (i.push(h), d.slice(0, m) + qi + d.slice(m) + V + P) : d + V + (m === -2 ? u : P);
  }
  return [zi(s, n + (s[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class qe {
  constructor({ strings: e, _$litType$: t }, i) {
    let a;
    this.parts = [];
    let n = 0, o = 0;
    const u = e.length - 1, d = this.parts, [h, f] = $s(e, t);
    if (this.el = qe.createElement(h, i), ie.currentNode = this.el.content, t === 2 || t === 3) {
      const m = this.el.content.firstChild;
      m.replaceWith(...m.childNodes);
    }
    for (; (a = ie.nextNode()) !== null && d.length < u; ) {
      if (a.nodeType === 1) {
        if (a.hasAttributes()) for (const m of a.getAttributeNames()) if (m.endsWith(qi)) {
          const b = f[o++], P = a.getAttribute(m).split(V), Y = /([.?@])?(.*)/.exec(b);
          d.push({ type: 1, index: n, name: Y[2], strings: P, ctor: Y[1] === "." ? ks : Y[1] === "?" ? _s : Y[1] === "@" ? xs : et }), a.removeAttribute(m);
        } else m.startsWith(V) && (d.push({ type: 6, index: n }), a.removeAttribute(m));
        if (Ai.test(a.tagName)) {
          const m = a.textContent.split(V), b = m.length - 1;
          if (b > 0) {
            a.textContent = We ? We.emptyScript : "";
            for (let P = 0; P < b; P++) a.append(m[P], xe()), ie.nextNode(), d.push({ type: 2, index: ++n });
            a.append(m[b], xe());
          }
        }
      } else if (a.nodeType === 8) if (a.data === Ti) d.push({ type: 2, index: n });
      else {
        let m = -1;
        for (; (m = a.data.indexOf(V, m + 1)) !== -1; ) d.push({ type: 7, index: n }), m += V.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = re.createElement("template");
    return i.innerHTML = e, i;
  }
}
function me(s, e, t = s, i) {
  if (e === pe) return e;
  let a = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const n = Se(e) ? void 0 : e._$litDirective$;
  return a?.constructor !== n && (a?._$AO?.(!1), n === void 0 ? a = void 0 : (a = new n(s), a._$AT(s, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = a : t._$Cl = a), a !== void 0 && (e = me(s, a._$AS(s, e.values), a, i)), e;
}
class ws {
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
    const { el: { content: t }, parts: i } = this._$AD, a = (e?.creationScope ?? re).importNode(t, !0);
    ie.currentNode = a;
    let n = ie.nextNode(), o = 0, u = 0, d = i[0];
    for (; d !== void 0; ) {
      if (o === d.index) {
        let h;
        d.type === 2 ? h = new ze(n, n.nextSibling, this, e) : d.type === 1 ? h = new d.ctor(n, d.name, d.strings, this, e) : d.type === 6 && (h = new Ss(n, this, e)), this._$AV.push(h), d = i[++u];
      }
      o !== d?.index && (n = ie.nextNode(), o++);
    }
    return ie.currentNode = re, a;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class ze {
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
    e = me(this, e, t), Se(e) ? e === l || e == null || e === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : e !== this._$AH && e !== pe && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : ys(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== l && Se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(re.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, a = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = qe.createElement(zi(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === a) this._$AH.p(t);
    else {
      const n = new ws(a, this), o = n.u(this.options);
      n.p(t), this.T(o), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = ii.get(e.strings);
    return t === void 0 && ii.set(e.strings, t = new qe(e)), t;
  }
  k(e) {
    At(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, a = 0;
    for (const n of e) a === t.length ? t.push(i = new ze(this.O(xe()), this.O(xe()), this, this.options)) : i = t[a], i._$AI(n), a++;
    a < t.length && (this._$AR(i && i._$AB.nextSibling, a), t.length = a);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = Yt(e).nextSibling;
      Yt(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class et {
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
    if (n === void 0) e = me(this, e, t, 0), o = !Se(e) || e !== this._$AH && e !== pe, o && (this._$AH = e);
    else {
      const u = e;
      let d, h;
      for (e = n[0], d = 0; d < n.length - 1; d++) h = me(this, u[i + d], t, d), h === pe && (h = this._$AH[d]), o ||= !Se(h) || h !== this._$AH[d], h === l ? e = l : e !== l && (e += (h ?? "") + n[d + 1]), this._$AH[d] = h;
    }
    o && !a && this.j(e);
  }
  j(e) {
    e === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ks extends et {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === l ? void 0 : e;
  }
}
class _s extends et {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== l);
  }
}
class xs extends et {
  constructor(e, t, i, a, n) {
    super(e, t, i, a, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = me(this, e, t, 0) ?? l) === pe) return;
    const i = this._$AH, a = e === l && i !== l || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== l && (i === l || a);
    a && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ss {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    me(this, e);
  }
}
const qs = Tt.litHtmlPolyfillSupport;
qs?.(qe, ze), (Tt.litHtmlVersions ??= []).push("3.3.3");
const Ts = (s, e, t) => {
  const i = t?.renderBefore ?? e;
  let a = i._$litPart$;
  if (a === void 0) {
    const n = t?.renderBefore ?? null;
    i._$litPart$ = a = new ze(e.insertBefore(xe(), n), n, void 0, t ?? {});
  }
  return a._$AI(s), a;
};
const Ct = globalThis;
let S = class extends he {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ts(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return pe;
  }
};
S._$litElement$ = !0, S.finalized = !0, Ct.litElementHydrateSupport?.({ LitElement: S });
const As = Ct.litElementPolyfillSupport;
As?.({ LitElement: S });
(Ct.litElementVersions ??= []).push("4.2.2");
const Q = (s) => (e, t) => {
  t !== void 0 ? t.addInitializer(() => {
    customElements.define(s, e);
  }) : customElements.define(s, e);
};
const Cs = { attribute: !0, type: String, converter: Fe, reflect: !1, hasChanged: qt }, zs = (s = Cs, e, t) => {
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
function p(s) {
  return (e, t) => typeof t == "object" ? zs(s, e, t) : ((i, a, n) => {
    const o = a.hasOwnProperty(n);
    return a.constructor.createProperty(n, i), o ? Object.getOwnPropertyDescriptor(a, n) : void 0;
  })(s, e, t);
}
function c(s) {
  return p({ ...s, state: !0, attribute: !1 });
}
const Rs = (s, e, t) => (t.configurable = !0, t.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(s, e, t), t);
function Es(s, e) {
  return (t, i, a) => {
    const n = (o) => o.renderRoot?.querySelector(s) ?? null;
    return Rs(t, i, { get() {
      return n(this);
    } });
  };
}
const Ri = {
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
}, Ps = "LockLearn Display", Ei = [
  {
    lang: "ja",
    family: "LockLearn Japanese",
    slices: Ri.ja,
    fallback: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "YuGothic", "Noto Sans CJK JP", "Noto Sans JP", Meiryo, sans-serif'
  }
], Ms = St(
  Ei.map(
    ({ lang: s, family: e, fallback: t }) => `.content-block:lang(${s}) { font-family: "${e}", ${t}; }`
  ).join(`
`)
);
function Ns(s, e) {
  return new URL(`fonts/${s}`, e).href;
}
const si = /* @__PURE__ */ new WeakSet();
function Ls(s = document, e = import.meta.url) {
  if (typeof FontFace > "u" || si.has(s.fonts)) return;
  si.add(s.fonts);
  const t = (i, a, n) => s.fonts.add(
    new FontFace(i, `url("${Ns(a.file, e)}") format("woff2")`, {
      display: "swap",
      unicodeRange: a.unicodeRange,
      weight: n
    })
  );
  for (const i of Ri.display) t(Ps, i, "300 900");
  for (const { family: i, slices: a } of Ei)
    for (const n of a) t(i, n, "400");
}
const Pi = T`
  .content-block {
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
    word-break: normal;
    line-height: 1.55;
  }

  ${Ms}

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
`, Re = T`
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
function Ds(s, e) {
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
function Is(s) {
  return r`${s.map(
    (e) => e.reading === null ? e.text : r`<ruby>${e.text}<rp>(</rp><rt>${e.reading}</rt><rp>)</rp></ruby>`
  )}`;
}
function Mi(s, e = 0) {
  if (e > 16 || typeof s != "object" || s === null) return l;
  const t = s;
  if ((t.type === "text" || t.type === "inline_code") && typeof t.text == "string")
    return t.type === "inline_code" ? r`<code>${t.text}</code>` : t.text;
  if (t.type === "line_break") return r`<br />`;
  if (t.type === "ruby" && typeof t.text == "string" && t.text !== "" && typeof t.reading == "string" && t.reading !== "")
    return r`<ruby>${t.text}<rp>(</rp><rt>${t.reading}</rt><rp>)</rp></ruby>`;
  if ((t.type === "paragraph" || t.type === "emphasis" || t.type === "strong") && Array.isArray(t.children)) {
    const i = t.children.map((a) => Mi(a, e + 1));
    return t.type === "paragraph" ? r`<p>${i}</p>` : t.type === "emphasis" ? r`<em>${i}</em>` : r`<strong>${i}</strong>`;
  }
  return l;
}
function Os(s) {
  const e = s.payload.text;
  if (typeof e == "string" && e !== "") {
    const t = Ds(s.payload, e);
    return t === null ? e : Is(t);
  }
  return s.kind === "rich_text" && s.payload.type === "document" && Array.isArray(s.payload.children) ? r`${s.payload.children.map((t) => Mi(t, 1))}` : l;
}
function te(s, e = !1) {
  const t = Os(s);
  return t === l ? l : r`
    <div
      class="content-block ${e ? "primary-content" : ""}"
      lang=${s.language_tag ?? l}
    >
      ${t}
    </div>
  `;
}
const ai = ["en", "fr"], Be = {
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
function B(s) {
  const e = s.trim().toLowerCase().replaceAll("_", "-");
  if (ai.includes(e))
    return e;
  const t = e.split("-", 1)[0];
  return ai.includes(t) ? t : "en";
}
function H(s, e) {
  return Be[s][e] ?? Be.en[e];
}
const Us = (s) => (...e) => ({ _$litDirective$: s, values: e });
let Hs = class {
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
const js = {}, Fs = (s, e = js) => s._$AH = e;
const se = Us(class extends Hs {
  constructor() {
    super(...arguments), this.key = l;
  }
  render(s, e) {
    return this.key = s, e;
  }
  update(s, [e, t]) {
    return e !== this.key && (Fs(s), this.key = e), t;
  }
}), K = 3;
class Ni extends Error {
  constructor(e, t, i) {
    super(
      `LockLearn frontend protocol ${e} does not match backend protocol ${t}`
    ), this.frontendProtocol = e, this.backendProtocol = t, this.backendVersion = i;
  }
}
async function Ws(s) {
  const e = await s.callWS({
    type: "locklearn/bootstrap"
  });
  if (e.frontend_protocol !== K)
    throw new Ni(
      K,
      e.frontend_protocol,
      e.backend_version
    );
  return e;
}
async function ri(s) {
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
async function Ee(s, e, t = {}) {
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
async function Bs(s, e, t, i) {
  return s.callWS({
    type: "locklearn/profiles/create",
    name: e,
    preset: t,
    timezone: i
  });
}
async function ni(s, e, t) {
  return s.callWS({
    type: "locklearn/profiles/update",
    profile_id: e,
    ...t
  });
}
async function Vs(s, e) {
  return s.callWS({
    type: "locklearn/orientation/get",
    profile_id: e
  });
}
async function Ks(s, e, t) {
  return s.callWS({
    type: "locklearn/orientation/preview",
    profile_id: e,
    answers: t
  });
}
async function Gs(s, e, t, i) {
  return s.callWS({
    type: "locklearn/orientation/apply",
    profile_id: e,
    answers: t,
    replace: i
  });
}
async function oi(s, e, t, i) {
  await s.callWS({
    type: "locklearn/profiles/delete",
    profile_id: e,
    action: t,
    ...i === void 0 ? {} : { confirmation: i }
  });
}
async function Qs(s, e) {
  return s.callWS({
    type: "locklearn/profiles/members",
    profile_id: e
  });
}
async function Ys(s, e) {
  return s.callWS({
    type: "locklearn/profiles/share_targets",
    profile_id: e
  });
}
async function li(s, e, t, i) {
  await s.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    role: i
  });
}
async function Zs(s, e, t) {
  await s.callWS({
    type: "locklearn/profiles/share",
    profile_id: e,
    target_user_id: t,
    remove: !0
  });
}
async function Li(s, e) {
  return Ee(s, "locklearn/tracks/list", {
    profile_id: e
  });
}
async function zt(s, e) {
  return Ee(s, "locklearn/targets/list", {
    profile_id: e
  });
}
async function Js(s, e) {
  return Ee(s, "locklearn/targets/discover", {
    profile_id: e
  });
}
async function Xs(s, e, t) {
  return s.callWS({
    type: "locklearn/targets/create",
    profile_id: e,
    device_registry_id: t
  });
}
async function ea(s, e, t, i) {
  return s.callWS({
    type: "locklearn/targets/update",
    profile_id: e,
    target_id: t,
    ...i
  });
}
async function ta(s, e, t) {
  return s.callWS({
    type: "locklearn/targets/test",
    profile_id: e,
    target_id: t
  });
}
async function ia(s, e, t) {
  return s.callWS({
    type: "locklearn/stats/get",
    profile_id: e,
    recent_verified_limit: 30,
    calibration_days: 7,
    confusion_limit: 20,
    ...t ? { track_id: t } : {}
  });
}
async function sa(s, e, t) {
  return (await s.callWS({
    type: "locklearn/difficulties/list",
    profile_id: e,
    ...t ? { track_id: t } : {}
  })).items;
}
async function aa(s, e) {
  return s.callWS({
    type: "locklearn/tracks/create",
    ...e
  });
}
async function ra(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/update",
    track_id: e,
    ...t
  });
}
async function na(s, e) {
  await s.callWS({
    type: "locklearn/tracks/delete",
    track_id: e
  });
}
async function oa(s) {
  return Ee(s, "locklearn/packs/list");
}
async function la(s) {
  return Ee(s, "locklearn/datasets/list");
}
async function ci(s, e, t, i) {
  return s.callWS({
    type: "locklearn/datasets/attributions",
    dataset_id: e,
    source_id: t,
    limit: 50,
    ...i ? { cursor: i } : {}
  });
}
async function ca(s) {
  return (await s.callWS({
    type: "locklearn/datasets/refresh"
  })).items;
}
async function da(s, e, t) {
  return s.callWS({
    type: "locklearn/datasets/install",
    dataset_id: e,
    ...t ? { version: t } : {}
  });
}
async function ua(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/preview_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
async function ha(s, e, t) {
  return s.callWS({
    type: "locklearn/tracks/integrate_pack_update",
    track_id: e,
    pack_version_id: t
  });
}
function Di(s, e, t) {
  return {
    type: s,
    track_id: e,
    ...t
  };
}
async function pa(s, e, t) {
  return s.callWS(
    Di("locklearn/tracks/plan_preview", e, t)
  );
}
async function di(s, e, t) {
  return s.callWS(
    Di("locklearn/tracks/plan_set", e, t)
  );
}
async function ma(s, e) {
  return s.callWS({
    type: "locklearn/dashboard/get",
    profile_id: e
  });
}
async function ge(s, e, t, i, a = {}) {
  return s.callWS({
    type: "locklearn/session/availability",
    profile_id: e,
    track_id: t,
    session_type: i,
    settings: a
  });
}
async function Ve(s, e, t, i, a = "mixed", n) {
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
async function ga(s, e, t, i = 20) {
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
async function Le(s, e, t, i) {
  return s.callWS({
    type: "locklearn/quiz/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: i
  });
}
async function fa(s, e, t, i) {
  return s.callWS({
    type: "locklearn/quiz/evaluate",
    session_id: e,
    question_id: t,
    answer: i
  });
}
async function va(s, e, t, i, a) {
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
async function Ke(s, e, t, i, a = !1) {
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
async function ba(s, e, t, i) {
  return s.callWS({
    type: "locklearn/calibration/followup/status",
    profile_id: e,
    track_id: t
  });
}
async function Ii(s, e, t, i) {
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
async function it(s, e, t, i) {
  return s.callWS({
    type: "locklearn/session/answer_v04",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    answer: i
  });
}
async function Rt(s, e) {
  return s.callWS({
    type: "locklearn/session/complete",
    session_id: e.id,
    expected_version: e.version
  });
}
async function Et(s, e) {
  return Rt(s, await L(s, e));
}
async function Oi(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/progress/set_user_state",
    profile_id: e,
    track_id: t,
    card_key: i,
    user_state: a
  });
}
async function ya(s, e, t, i, a) {
  return s.callWS({
    type: "locklearn/cards/concerned/list",
    profile_id: e,
    track_id: t,
    filter: i,
    mode: a
  });
}
async function Ui(s, e, t, i) {
  return s.callWS({
    type: "locklearn/cards/learn_instead",
    profile_id: e,
    track_id: t,
    card_key: i
  });
}
async function Hi(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/status",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function ji(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/arm",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Fi(s, e, t, i) {
  return s.callWS({
    type: "locklearn/reminders/ready/cancel",
    profile_id: e,
    track_id: t,
    mode: i
  });
}
async function Wi(s, e, t, i, a) {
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
async function Bi(s, e, t, i) {
  return s.callWS({
    type: "locklearn/annotations/create",
    profile_id: e,
    card_key: t,
    note: i.trim()
  });
}
async function $a(s, e, t, i) {
  return s.callWS({
    type: "locklearn/annotations/update",
    profile_id: e,
    annotation_id: t,
    note: i.trim()
  });
}
async function wa(s, e, t, i) {
  return s.callWS({
    type: "locklearn/leeches/reactivate",
    profile_id: e,
    track_id: t,
    card_key: i
  });
}
async function ka(s, e, t, i = 20) {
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
async function _a(s, e, t, i) {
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
async function xa(s, e, t, i) {
  return s.callWS({
    type: "locklearn/exam/answer",
    session_id: e.id,
    expected_version: e.version,
    question_id: t,
    selected_answer_id: i
  });
}
async function Sa(s, e) {
  return s.callWS({
    type: "locklearn/exam/finish",
    session_id: e.id,
    expected_version: e.version
  });
}
async function ui(s, e) {
  return s.callWS({
    type: "locklearn/exam/result",
    session_id: e
  });
}
async function qa(s, e) {
  return s.callWS({
    type: "locklearn/exam/history",
    profile_id: e,
    limit: 20
  });
}
async function Ta(s, e, t) {
  return s.callWS({
    type: "locklearn/session/pause",
    session_id: e.id,
    expected_version: e.version,
    paused: t
  });
}
var Aa = Object.defineProperty, Ca = Object.getOwnPropertyDescriptor, O = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? Ca(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && Aa(e, t, a), a;
};
let M = class extends S {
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
    return H(this.language, s);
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
        const s = await ya(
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
        s.action === "learn_instead" ? await Ui(this.hass, this.profileId, this.trackId, s.card_key) : s.action === "reactivate" && await Oi(this.hass, this.profileId, this.trackId, s.card_key, "active"), await this.refresh(), this.dispatchEvent(new CustomEvent("locklearn-concerned-cards-changed", {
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
          ${s.prompt.blocks.map((e, t) => te(e, t === 0))}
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
M.styles = [
  Pi,
  Re,
  T`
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
O([
  p({ attribute: !1 })
], M.prototype, "hass", 2);
O([
  p()
], M.prototype, "profileId", 2);
O([
  p()
], M.prototype, "trackId", 2);
O([
  p()
], M.prototype, "filter", 2);
O([
  p()
], M.prototype, "mode", 2);
O([
  p()
], M.prototype, "language", 2);
O([
  p()
], M.prototype, "timeZone", 2);
O([
  c()
], M.prototype, "cards", 2);
O([
  c()
], M.prototype, "loading", 2);
O([
  c()
], M.prototype, "errorMessage", 2);
M = O([
  Q("locklearn-concerned-cards")
], M);
function Pt(s) {
  return s.sort(
    (e, t) => (
      // A higher priority goes first (SPEC_V1 section 27, ADR-0038).
      t.track.priority - e.track.priority || t.availableNow - e.availableNow || e.track.track_id.localeCompare(t.track.track_id)
    )
  );
}
async function hi(s, e, t, i) {
  const a = await Promise.all(
    t.map(async (n) => {
      const o = await ge(
        s,
        e,
        n.track_id,
        i
      );
      return { track: n, availableNow: o.available_now };
    })
  );
  return Pt(a.filter((n) => n.availableNow > 0));
}
async function Vi(s, e, t, i) {
  if (e === void 0 || t === "") return;
  const a = e.tracks.find((b) => b.track_id === t);
  if (a === void 0) return;
  const n = i === "learn" ? "quiz" : "learn", o = e.profile.profile_id, u = await ge(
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
  const d = e.tracks.filter((b) => b.track_id !== t), h = await hi(s, o, d, i);
  if (h.length > 0) {
    const b = h[0];
    return {
      trackId: b.track.track_id,
      trackName: b.track.name,
      mode: i,
      availableNow: b.availableNow
    };
  }
  const f = await hi(s, o, d, n);
  if (f.length === 0) return;
  const m = f[0];
  return {
    trackId: m.track.track_id,
    trackName: m.track.name,
    mode: n,
    availableNow: m.availableNow
  };
}
const za = [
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
], Ra = "home", st = "/locklearn", gt = "/locklearn_app";
function Ki(s) {
  return s === gt || s.startsWith(`${gt}/`);
}
function at(s) {
  const t = s.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean), i = t[0] === "locklearn" || Ki(`/${t[0]}`) ? t[1] : t[0];
  return za.includes(i) ? i : Ra;
}
function Gi(s, e = globalThis.location?.pathname ?? st) {
  return Ki(e) ? `${gt}/${s === "home" ? "" : s}` : s === "home" ? st : `${st}/${s}`;
}
function G(s) {
  const e = Gi(s);
  globalThis.location?.pathname !== e && (globalThis.history?.pushState({}, "", e), globalThis.dispatchEvent?.(new PopStateEvent("popstate")));
}
function He(s) {
  return s != null && ["learn", "learning", "bounded"].includes(s.session_type) && ["active", "paused"].includes(s.status) && // Prepared without any card: there is nothing to go back to.
  s.question_count > 0;
}
function Ea(s) {
  return s?.payload.selection?.progress_state === "new";
}
function Pa(s) {
  const e = s?.payload.available_at_utc;
  if (typeof e != "string") return null;
  const t = Date.parse(e);
  return Number.isNaN(t) ? null : t;
}
function pi(s) {
  return s !== void 0 && s.role !== "viewer";
}
function rt(s) {
  if (s === void 0) return null;
  let e;
  for (const t of s.blockers) {
    if (t.code !== "scheduled_step" || t.until_utc === null) continue;
    const i = Date.parse(t.until_utc);
    Number.isNaN(i) || (e === void 0 || i < e.timestamp) && (e = { raw: t.until_utc, timestamp: i });
  }
  return e?.raw ?? null;
}
function Ma(s) {
  return s === void 0 ? 0 : s.blockers.filter((e) => e.code === "scheduled_step").reduce((e, t) => e + t.count, 0);
}
const Na = 3, La = 5;
function Da(s) {
  if (typeof s != "object" || s === null) return !1;
  const e = s;
  return e.kind === "learning" && e.action === "known_already";
}
function Ia(s) {
  let e = 0, t = 0;
  for (const [i, a] of s.entries()) {
    if (Da(a.answer)) {
      if (e += 1, t += 1, t >= Na || e >= La)
        return i;
      continue;
    }
    t = 0;
  }
  return null;
}
function Oa(s) {
  return s.length === 0 ? !1 : Ia(s) === s.length - 1;
}
var Ua = Object.defineProperty, Ha = Object.getOwnPropertyDescriptor, q = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? Ha(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && Ua(e, t, a), a;
};
const Mt = T`
  :focus-visible {
    outline: var(--ll-focus-width) solid var(--ll-lamp-text);
    outline-offset: 3px;
  }
`;
let fe = class extends S {
  constructor() {
    super(...arguments), this.variant = "secondary", this.disabled = !1;
  }
  render() {
    return r`<button type="button" class=${this.variant} ?disabled=${this.disabled}>
      <slot></slot>
    </button>`;
  }
};
fe.shadowRootOptions = { ...S.shadowRootOptions, delegatesFocus: !0 };
fe.styles = [
  Mt,
  T`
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
  p()
], fe.prototype, "variant", 2);
q([
  p({ type: Boolean, reflect: !0 })
], fe.prototype, "disabled", 2);
fe = q([
  Q("ll-button")
], fe);
let Ge = class extends S {
  constructor() {
    super(...arguments), this.lit = !1;
  }
  render() {
    return r`<slot></slot>`;
  }
};
Ge.styles = T`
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
  p({ type: Boolean, reflect: !0 })
], Ge.prototype, "lit", 2);
Ge = q([
  Q("ll-card")
], Ge);
let Qe = class extends S {
  constructor() {
    super(...arguments), this.tone = "neutral";
  }
  render() {
    return r`<slot></slot>`;
  }
};
Qe.styles = T`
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
  p({ reflect: !0 })
], Qe.prototype, "tone", 2);
Qe = q([
  Q("ll-chip")
], Qe);
const ja = 40;
function Fa(s, e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0;
  return { value: Number.isFinite(s) ? Math.min(Math.max(s, 0), t) : 0, max: t };
}
let ne = class extends S {
  constructor() {
    super(...arguments), this.value = 0, this.max = 0, this.started = 0, this.label = "";
  }
  render() {
    const { value: s, max: e } = Fa(this.value, this.max), t = Number.isInteger(e) && e > 0 && e <= ja;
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
      (i, a) => r`<span
                class="tick ${a < s ? "on" : a < s + this.started ? "started" : ""}"
              ></span>`
    ) : r`<span class="bar"
            ><div class="fill" style="width: ${e === 0 ? 0 : s / e * 100}%"></div
          ></span>`}
    </div>`;
  }
};
ne.styles = T`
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
q([
  p({ type: Number })
], ne.prototype, "value", 2);
q([
  p({ type: Number })
], ne.prototype, "max", 2);
q([
  p({ type: Number })
], ne.prototype, "started", 2);
q([
  p()
], ne.prototype, "label", 2);
ne = q([
  Q("ll-progress")
], ne);
let oe = class extends S {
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
oe.styles = [
  Mt,
  T`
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
q([
  p({ type: Boolean, reflect: !0 })
], oe.prototype, "open", 2);
q([
  p()
], oe.prototype, "heading", 2);
q([
  p()
], oe.prototype, "closeLabel", 2);
q([
  Es("dialog")
], oe.prototype, "dialog", 2);
oe = q([
  Q("ll-sheet")
], oe);
let le = class extends S {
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
le.styles = [
  Mt,
  T`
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
  p({ attribute: !1 })
], le.prototype, "items", 2);
q([
  p()
], le.prototype, "current", 2);
q([
  p()
], le.prototype, "label", 2);
q([
  p({ type: Boolean, reflect: !0 })
], le.prototype, "wide", 2);
le = q([
  Q("ll-nav")
], le);
function F(s) {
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
const ae = {
  home: F(j`<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>`),
  learn: F(
    j`<path d="M12 7v13M12 7c-2-2-5-2.5-8-2.5V17c3 0 6 .5 8 3 2-2.5 5-3 8-3V4.5C17 4.5 14 5 12 7z"/>`
  ),
  review: F(
    j`<rect x="4" y="8" width="12" height="12" rx="2.5"/><path d="M8.5 4.5H17A2.5 2.5 0 0 1 19.5 7v8.5M7.5 14l2 2 3.5-4"/>`
  ),
  play: F(j`<path d="M8 5.5v13l10.5-6.5z"/>`),
  progress: F(j`<path d="M5 20v-6M12 20V4M19 20v-9"/>`),
  manage: F(
    j`<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>`
  ),
  close: F(j`<path d="M6 6l12 12M18 6 6 18"/>`),
  check: F(j`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
  menu: F(j`<path d="M4 7h16M4 12h16M4 17h16"/>`)
};
function Pe(s, e = {}) {
  return Object.entries(e).reduce(
    (t, [i, a]) => t.replace(`{${i}}`, () => String(a)),
    s
  );
}
function D(s, e) {
  return `${s}${e === "fr" ? " :" : ":"}`;
}
function E(s, e) {
  return r`<span class="content-block" lang=${e || l}>${s}</span>`;
}
function ft(s, e, t) {
  if (!e) return "";
  try {
    return new Intl.DisplayNames([t], { type: s, fallback: "none" }).of(e) ?? "";
  } catch {
    return "";
  }
}
function Qi(s, e, t, i, a = Date.now()) {
  if (!s) return "";
  const n = new Date(s);
  if (Number.isNaN(n.getTime())) return "";
  const o = Math.max(1, Math.ceil((n.getTime() - a) / 6e4)), u = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: i }), d = u.format(n) === u.format(new Date(a)), h = new Intl.DateTimeFormat(e, {
    ...d ? {} : { weekday: "long", day: "numeric", month: "long" },
    hour: "2-digit",
    minute: "2-digit",
    timeZone: i
  }).format(n);
  return n.getTime() > a && o <= 90 ? `${h} · ${t} ${o} min` : h;
}
function Yi(s, e) {
  const t = (i) => ft("language", i, e) || i;
  return `${s.name} · ${t(s.source_language)} → ${t(s.target_language)}`;
}
function Nt(s) {
  const e = /* @__PURE__ */ new Map();
  for (const n of s.items) {
    const o = e.get(n.card_key) ?? { answered: 0, asked: 0 };
    o.asked += 1, n.status === "answered" && (o.answered += 1), e.set(n.card_key, o);
  }
  const t = [...e.values()], i = t.filter((n) => n.answered === n.asked).length, a = t.filter((n) => n.answered > 0).length - i;
  return { done: i, started: a, total: t.length };
}
function Lt(s) {
  return r`<div class="cockpit">
    ${s.onLeave === void 0 ? l : r`<button
          class="leave"
          aria-label=${s.leaveLabel}
          @click=${s.onLeave}
          ?disabled=${s.disabled ?? !1}
        >
          ${ae.close}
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
function Zi() {
  return r`<div class="celebration" aria-hidden="true">
    ${Array.from({ length: 12 }, (s, e) => r`<i style="--turn: ${e * 30}deg"></i>`)}
    <span>${ae.check}</span>
  </div>`;
}
function vt(s) {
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
const Wa = {
  scheduled_step: ["blocker.step", "blocker.stepBody"],
  known_already_verification: ["blocker.known", "blocker.knownBody"],
  new_quota: ["blocker.quota", "blocker.quotaBody"],
  sibling_gap: ["blocker.similar", "blocker.similarBody"],
  confusable_gap: ["blocker.similar", "blocker.similarBody"],
  buried: ["blocker.buried", "blocker.buriedBody"],
  prerequisite: ["blocker.prerequisite", "blocker.prerequisiteBody"],
  suspended: ["blocker.suspended", "blocker.suspendedBody"]
};
function Ba(s) {
  return s === "known_already_verification" ? "known_pending" : s === "suspended" ? "suspended" : s === "buried" ? "buried" : s === "prerequisite" ? "prerequisite_support" : "current_waiting_context";
}
function Ji(s) {
  return s.blockers.length === 0 ? l : r`<h3>${s.t("learn.conditionsTitle")}</h3>
    <ul class="blockers">
      ${s.blockers.map((e) => {
    const [t, i] = Wa[e.code] ?? ["blocker.other", "blocker.otherBody"], a = s.due(e.until_utc);
    return r`<li>
          <div>
            <strong>${s.t(t)}</strong>
            <p class="muted">
              ${s.t(i, { n: e.count })}${a === "" ? l : r` ${a}`}
            </p>
          </div>
          <ll-button
            variant="quiet"
            @click=${() => s.onView(Ba(e.code))}
            ?disabled=${s.disabled ?? !1}
            >${s.t("learn.viewCards")}</ll-button
          >
        </li>`;
  })}
    </ul>`;
}
const Me = T`
  ${Pi}
  ${Re}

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
var Va = Object.defineProperty, v = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Va(e, t, a), a;
};
function ye() {
  return globalThis.performance?.now() ?? Date.now();
}
const It = class It extends S {
  constructor() {
    super(...arguments), this.trackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.revealed = !1, this.hintUsed = !1, this.pendingIdk = !1, this.mnemonic = "", this.reportMessage = "", this.forceEarlyCurrent = !1, this.submissionSlow = !1, this.knownNoticeVisible = !1, this.levelTest = !1, this.calibrationSetup = !1, this.calibrationSize = 20, this.hasNotificationTarget = !1, this.knownBulkGuardVisible = !1, this.announced = !1, this.questionStartedAt = ye(), this.questionId = null, this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.t = (e, t) => Pe(H(this.locale(), e), t);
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
    return B(e);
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
    const e = Pa(this.session?.current_question);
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
      this.availability = await ge(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.readyAlternative = this.availability.available_now === 0 ? await Vi(this.hass, this.dashboard, this.trackId, "learn") : void 0, this.reminder = await Hi(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "learn"
      ), this.hasNotificationTarget = (await zt(this.hass, this.profile.profile_id)).some((i) => i.enabled), this.calibrationFollowup = await ba(
        this.hass,
        this.profile.profile_id,
        this.trackId
      ), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
      const t = [
        rt(this.availability),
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
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await Ke(
          this.hass,
          this.profile.profile_id,
          e.trackId
        )), await this.refreshAvailability();
        return;
      }
      const t = await Ve(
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
    return Qi(e, this.locale(), this.t("learn.inAbout"), this.profile?.timezone);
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
      this.applySession(await it(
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
        this.reminder = await ji(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderArmed");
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
        this.reminder = await Fi(this.hass, this.profile.profile_id, this.trackId, "learn"), this.notice = this.t("learn.reminderCancelled");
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
        const e = await ga(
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
    if (this.session === void 0 || !Oa(this.session.answers)) return;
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
        await Ui(this.hass, this.profile.profile_id, this.session.track_id, this.lastKnownCardKey), this.lastKnownCardKey = void 0, this.knownNoticeVisible = !1, this.knownUndoTimer !== void 0 && globalThis.clearTimeout(this.knownUndoTimer), this.knownUndoTimer = void 0, this.notice = this.t("learn.knownUndone"), await this.refreshAvailability();
      } catch (e) {
        this.errorMessage = e instanceof Error ? e.message : String(e);
      } finally {
        this.loading = !1;
      }
    }
  }
  async start(e = !1) {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !pi(this.profile))) {
      this.loading = !0, this.errorMessage = "", this.notice = "";
      try {
        const t = await Ke(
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
    if (!(this.hass === void 0 || !He(e))) {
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
  /** Ends the unfinished session for good; the answers already given are kept. */
  async stop() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !He(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Et(this.hass, e.session_id), this.endedSessionId = e.session_id, this.notice = this.t("session.stopped"), this.dispatchEvent(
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
        this.applySession(await L(this.hass, this.session.id)), this.notice = this.t("learn.reloaded");
        return;
      } catch {
      }
    this.errorMessage = e instanceof Error ? e.message : String(e);
  }
  async finalizeIfDone(e) {
    return this.hass !== void 0 && e.status === "active" && e.current_question === null && e.question_count > 0 ? Rt(this.hass, e) : e;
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
      const o = await it(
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
        await Oi(
          this.hass,
          this.profile.profile_id,
          this.session.track_id,
          t.card_key,
          e
        );
        const i = await it(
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
        await Wi(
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
        await Bi(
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
    return rt(this.availability) === null ? l : this.hasNotificationTarget ? this.reminder?.active ? r`<ll-button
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
        >` : r`<ll-button variant="quiet" @click=${() => G("settings")}
        >${this.t("learn.configureNotifications")}</ll-button
      >`;
  }
  /** Returns the one useful date: the next recall, else the next available card. */
  renderNextStep() {
    const e = rt(this.availability), t = this.availability?.next_available_at_utc ?? null, i = e ?? t;
    if (i === null) return l;
    const a = e !== null ? "learn.nextRecall" : this.availability?.next_available_reason === "new_quota" ? "learn.quotaReset" : "learn.nextAvailable";
    return r`<p class="muted">${D(this.t(a), this.locale())} <strong>${this.dueLabel(i)}</strong></p>`;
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
    return this.profile === void 0 ? l : pi(this.profile) ? this.tracks().length === 0 ? r`<ll-card><p>${this.t("learn.noTracks")}</p></ll-card>` : r`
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
                ${Yi(e, this.locale())}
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
        ${vt({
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
    const e = this.availability, t = this.selectedTrack()?.last_session, i = this.session === void 0 && He(t) && t.session_id !== this.endedSessionId, a = e?.available_now ?? 0, n = !i && a === 0 && (e?.forceable_early ?? 0) > 0, o = i ? this.t("learn.resumeTitle") : a > 0 ? this.t(a === 1 ? "home.learnOne" : "home.learn", { n: a }) : e === void 0 ? this.t("learn.title") : this.t("learn.noCardsReady");
    return r`
      <h1>${this.t("learn.title")}</h1>
      <ll-card lit>
        <div class="setup">
          ${this.renderTrackChoice()}
          <h2>${o}</h2>
          ${i || a > 0 ? l : this.renderNextStep()}
          ${n ? this.renderContinueEarly(!0) : l}
          <div class="actions">
            ${i ? r`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t("learn.resume")}</ll-button
                >
                <ll-button @click=${() => {
      this.stop();
    }} ?disabled=${this.loading}
                  >${this.t("learn.stop")}</ll-button
                >` : e !== void 0 && a === 0 ? l : r`<ll-button
                  variant="primary"
                  @click=${() => {
      this.start();
    }}
                  ?disabled=${this.loading}
                  >${this.t("learn.start")}</ll-button
                >`}
            ${i ? l : this.renderSetupAlternatives(a === 0 && !n)}
          </div>
          ${i ? r`<p class="muted">${this.t("session.stopHelp")}</p>` : l}
          <details>
            <summary>${this.t("learn.details")}</summary>
            <div class="details-body">
              <p class="muted">${this.t(i ? "learn.resumeHelp" : "learn.startHelp")}</p>
              ${e === void 0 ? l : r`<dl>
                      <dt>${this.t("learn.cardsLeft")}</dt>
                      <dd>${e.new_cards}</dd>
                      <dt>${this.t("learn.startedCards")}</dt>
                      <dd>${e.introduced_cards}</dd>
                      <dt>${this.t("learn.waitingCards")}</dt>
                      <dd>${Ma(e)}</dd>
                      <dt>${this.t("learn.newQuotaRemaining")}</dt>
                      <dd>${e.remaining_new_quota}</dd>
                    </dl>
                    ${a === 0 && e.next_available_at_utc === null ? r`<p class="muted">${this.t("learn.noExactTime")}</p>` : l}
                    ${Ji({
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
  renderSetupAlternatives(e) {
    const t = this.availability;
    if (t === void 0) return l;
    const i = this.readyAlternative === void 0 ? l : r`<ll-button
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
    return r`
      ${e ? i : l}
      ${(this.calibrationFollowup?.pending_count ?? 0) > 0 ? r`<ll-button
            @click=${() => {
      this.startCalibrationFollowup();
    }}
            ?disabled=${this.loading}
            >${this.t("learn.calibrationFollowup")}</ll-button
          >` : t.new_cards > 0 ? r`<ll-button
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
        const e = await Ii(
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
      ${Lt({
      progress: Nt(this.session),
      progressLabel: this.t("learn.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${se(
      e.question_id,
      this.waitingUntil !== void 0 ? this.renderWaiting(this.waitingUntil) : Ea(e) ? this.renderIntroduction(e) : this.renderRetrieval(e)
    )}
    `;
  }
  renderCompleted() {
    const e = (this.availability?.available_now ?? 0) > 0;
    return r`<ll-card class="enter">
      <section class="setup">
        ${Zi()}
        <h2>${this.t("learn.completed")}</h2>
        <p>${this.t("learn.completedBody")}</p>
        ${this.renderNextStep()} ${e ? l : this.renderContinueEarly(!0)}
        <div class="actions">
          ${e ? r`<ll-button
                variant="primary"
                @click=${() => {
      this.start();
    }}
                ?disabled=${this.loading}
                >${this.t("learn.newSession")}</ll-button
              >` : r`<ll-button @click=${() => G("home")}
                >${this.t("session.home")}</ll-button
              >`}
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
      <ll-card lit class="enter">
        <article class="question">
          <div class="chips"><ll-chip tone="active">${this.t("learn.introduction")}</ll-chip></div>
          <div class="content">
            ${t.introduction_blocks.map(
      (a, n) => te(a, n === 0)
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
      <ll-card lit class="enter">
        <article class="question">
          ${this.revealed ? l : r`<p class="muted">${this.t("learn.answerMentally")}</p>`}
          <div class="content">
            ${t.context.flatMap(
      (a) => a.blocks.map((n) => te(n))
    )}
            ${t.prompt.blocks.map((a) => te(a, !0))}
          </div>
          ${this.hintUsed ? r`
                <div class="notice" role="status">
                  ${i.map((a) => te(a))}
                  <p class="muted">${this.t("learn.hintUsed")}</p>
                </div>
              ` : l}
          ${this.revealed ? r`
                <div class="content answer" role="status">
                  <h3>${this.t("learn.answer")}</h3>
                  ${t.answer.blocks.map((a) => te(a, !0))}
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
It.styles = [
  Me,
  T`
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
let g = It;
v([
  p({ attribute: !1 })
], g.prototype, "hass");
v([
  p({ attribute: !1 })
], g.prototype, "profile");
v([
  p({ attribute: !1 })
], g.prototype, "dashboard");
v([
  p({ attribute: !1 })
], g.prototype, "externalSession");
v([
  c()
], g.prototype, "trackId");
v([
  c()
], g.prototype, "session");
v([
  c()
], g.prototype, "loading");
v([
  c()
], g.prototype, "errorMessage");
v([
  c()
], g.prototype, "notice");
v([
  c()
], g.prototype, "revealed");
v([
  c()
], g.prototype, "hintUsed");
v([
  c()
], g.prototype, "pendingIdk");
v([
  c()
], g.prototype, "pendingIdkLatency");
v([
  c()
], g.prototype, "mnemonic");
v([
  c()
], g.prototype, "reportMessage");
v([
  c()
], g.prototype, "waitingUntil");
v([
  c()
], g.prototype, "availability");
v([
  c()
], g.prototype, "forceEarlyCurrent");
v([
  c()
], g.prototype, "reminder");
v([
  c()
], g.prototype, "submissionSlow");
v([
  c()
], g.prototype, "retryRequest");
v([
  c()
], g.prototype, "lastKnownCardKey");
v([
  c()
], g.prototype, "knownNoticeVisible");
v([
  c()
], g.prototype, "concernedFilter");
v([
  c()
], g.prototype, "readyAlternative");
v([
  p({ type: Boolean })
], g.prototype, "levelTest");
v([
  c()
], g.prototype, "calibrationSetup");
v([
  c()
], g.prototype, "calibrationSize");
v([
  c()
], g.prototype, "hasNotificationTarget");
v([
  c()
], g.prototype, "knownBulkGuardVisible");
v([
  c()
], g.prototype, "calibrationFollowup");
globalThis.customElements !== void 0 && customElements.get("locklearn-learn-view") === void 0 && customElements.define("locklearn-learn-view", g);
const Ka = "_locklearn_orientation", Ga = /* @__PURE__ */ new Set([
  "scheduler.default_learning_count",
  "scheduler.default_quiz_count"
]);
function je(s, e) {
  return s.filter((t) => {
    if (t.only_if === null) return !0;
    const i = e[t.only_if.question];
    return i !== void 0 && t.only_if.answers.includes(i);
  });
}
function Qa(s, e, t) {
  const i = je(s, e);
  return t === null ? i : i.filter(
    (a) => a.id === t || a.only_if?.question === t
  );
}
function Ye(s, e) {
  const t = `${s}.child`;
  return e && t in Be.en ? t : s;
}
function nt(s, e) {
  return s.filter(
    (t) => t.because === e && !Ga.has(t.key)
  );
}
function bt(s, e) {
  const t = /* @__PURE__ */ new Date(`${s}T12:00:00Z`);
  return Number.isNaN(t.getTime()) ? s : new Intl.DateTimeFormat(e, { dateStyle: "long", timeZone: "UTC" }).format(t);
}
function mi(s) {
  if (typeof s != "object" || s === null) return null;
  const { start: e, end: t } = s;
  return typeof e == "string" && typeof t == "string" ? { start: e, end: t } : null;
}
function Ya(s, e, t, i) {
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
        Array.isArray(e) ? mi(e[0]) : null
      );
    case "quiet_hours":
      return n("orientation.effect.quiet", mi(e));
    case "learning_preferences.session_notice_minutes":
      return a("orientation.effect.notice", "orientation.effect.notice");
    case "learning_preferences.exam_date":
      return t("orientation.effect.examDate").replace(
        "{date}",
        bt(String(e), i)
      );
    default: {
      const o = `orientation.effect.${s.split(".").at(-1)}.${String(e)}`;
      return o in Be.en ? t(o) : String(e);
    }
  }
}
function Xi(s) {
  const e = s?.settings?.learning_preferences, t = typeof e == "object" && e !== null ? e.quiz_format : void 0;
  return t === "mcq" || t === "free_text" ? t : "mixed";
}
function Za(s) {
  return s?.role === "owner" && s.settings !== void 0 && !(Ka in s.settings);
}
function _e(s) {
  return s != null && ["quiz", "calibration"].includes(s.session_type) && ["active", "paused"].includes(s.status) && // Prepared without any card: there is nothing to go back to.
  s.question_count > 0;
}
function Ze(s) {
  return s !== void 0 && s.role !== "viewer";
}
function Ja(s) {
  return s?.payload.quiz;
}
function ot(s) {
  return s?.format === "mcq" || s?.format === "cloze_mcq";
}
function gi(s) {
  return s?.format === "free_text" && s.result === "wrong" && s.reportable && typeof s.submitted_text == "string" && s.grading_policy_kind !== void 0 && s.grading_policy_version !== void 0 && s.normalization_version !== void 0;
}
function es(s) {
  if (s.format === "cloze_mcq") return { key: "quiz.askCloze" };
  const e = s.answer_role === "reading";
  return s.format === "mcq" ? { key: e ? "quiz.askReading" : "quiz.askChoice" } : e && s.answer_script ? { key: "quiz.askTypeReading", script: s.answer_script } : s.answer_language ? { key: "quiz.askTypeIn", language: s.answer_language } : { key: "quiz.askType" };
}
function Xa(s, e) {
  const t = e.selected_answer_id === s.answer_id;
  return t && e.result === "correct" || e.reveal_correct_answer && e.correct_answer === s.text ? "good" : t ? "bad" : "rest";
}
var er = Object.defineProperty, _ = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && er(e, t, a), a;
};
function lt() {
  return globalThis.performance?.now() ?? Date.now();
}
const Ot = class Ot extends S {
  constructor() {
    super(...arguments), this.trackId = "", this.format = "mixed", this.focusChoice = "all", this.loading = !1, this.errorMessage = "", this.notice = "", this.freeText = "", this.hintUsed = !1, this.submissionSlow = !1, this.hasNotificationTarget = !1, this.announced = !1, this.questionStartedAt = lt(), this.questionId = null, this.formatSource = "", this.refreshOnReturn = () => {
      document.visibilityState === "visible" && this.refreshAvailability();
    }, this.t = (e, t) => Pe(H(this.locale(), e), t);
  }
  connectedCallback() {
    super.connectedCallback(), globalThis.addEventListener("focus", this.refreshOnReturn), globalThis.addEventListener("online", this.refreshOnReturn), globalThis.addEventListener("pageshow", this.refreshOnReturn), document.addEventListener("visibilitychange", this.refreshOnReturn);
  }
  disconnectedCallback() {
    this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer), this.submissionTimer !== void 0 && globalThis.clearTimeout(this.submissionTimer), globalThis.removeEventListener("focus", this.refreshOnReturn), globalThis.removeEventListener("online", this.refreshOnReturn), globalThis.removeEventListener("pageshow", this.refreshOnReturn), document.removeEventListener("visibilitychange", this.refreshOnReturn), super.disconnectedCallback();
  }
  willUpdate(e) {
    if (!e.has("profile")) return;
    const t = Xi(this.profile), i = `${this.profile?.profile_id ?? ""}:${t}`;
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
    return B(e);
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
    this.feedback = void 0, this.pendingAnswer = void 0, this.pendingSession = void 0, this.freeText = "", this.hintUsed = !1, this.notice = "", this.questionStartedAt = lt(), this.questionId = this.session?.current_question?.question_id ?? null;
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
      this.availability = await ge(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.focusChoice !== "all" && (this.availability.focus_counts?.[this.focusChoice] ?? 0) === 0 && (this.focusChoice = "all"), this.readyAlternative = this.availability.available_now === 0 ? await Vi(this.hass, this.dashboard, this.trackId, "quiz") : void 0, this.reminder = await Hi(
        this.hass,
        this.profile.profile_id,
        this.trackId,
        "quiz"
      ), this.hasNotificationTarget = (await zt(this.hass, this.profile.profile_id)).some((t) => t.enabled), this.nextDueTimer !== void 0 && globalThis.clearTimeout(this.nextDueTimer);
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
        this.trackId = e.trackId, this.session = void 0, this.resetQuestionUi(), this.applySession(await Ve(
          this.hass,
          this.profile.profile_id,
          e.trackId,
          void 0,
          this.format
        )), await this.refreshAvailability();
        return;
      }
      const t = await Ke(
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
    return Qi(e, this.locale(), this.t("quiz.inAbout"), this.profile?.timezone);
  }
  elapsedMs() {
    return Math.max(0, Math.round(lt() - this.questionStartedAt));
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
      const a = await Le(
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
        this.reminder = await ji(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderArmed");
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
        this.reminder = await Fi(this.hass, this.profile.profile_id, this.trackId, "quiz"), this.notice = this.t("quiz.reminderCancelled");
      } finally {
        this.loading = !1;
      }
    }
  }
  async start() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.trackId === "" || !Ze(this.profile))) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.applySession(
          await Ve(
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
    if (!(this.hass === void 0 || !_e(e))) {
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
  /** Ends the unfinished session for good; the answers already given are kept. */
  async stop() {
    const e = this.selectedTrack()?.last_session;
    if (!(this.hass === void 0 || !_e(e))) {
      this.loading = !0, this.errorMessage = "";
      try {
        await Et(this.hass, e.session_id), this.endedSessionId = e.session_id, this.notice = this.t("session.stopped"), this.dispatchEvent(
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
      this.feedback = await fa(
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
      const n = await Le(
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
      const a = await Le(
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
    this.hass !== void 0 && t.status === "active" && t.current_question === null && t.question_count > 0 && (t = await Rt(this.hass, t)), this.applySession(t), await this.refreshAvailability();
  }
  async startLearningAfterCalibration() {
    if (!(this.hass === void 0 || this.profile === void 0 || this.session?.track_id === null || this.session?.track_id === void 0)) {
      this.loading = !0, this.errorMessage = "";
      try {
        const e = await Ii(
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
    if (!(this.hass === void 0 || this.profile === void 0 || this.session === void 0 || this.session.track_id === null || e === null || e === void 0 || this.feedback === void 0 || this.pendingAnswer === void 0 || !gi(this.feedback))) {
      this.loading = !0, this.errorMessage = "";
      try {
        if ((await va(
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
        }, a = await Le(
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
        await Wi(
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
        >` : r`<ll-button variant="quiet" @click=${() => G("settings")}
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
    return this.profile === void 0 ? l : Ze(this.profile) ? this.tracks().length === 0 ? r`<ll-card><p>${this.t("quiz.noTracks")}</p></ll-card>` : r`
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
    const e = this.availability, t = this.selectedTrack()?.last_session, i = this.session === void 0 && _e(t) && t.session_id !== this.endedSessionId, a = i && t?.session_type === "calibration", n = e?.available_now ?? 0, o = !i && (e === void 0 || n > 0), u = e?.introduced_cards ?? 0, d = i ? this.t(a ? "quiz.resumeCalibrationTitle" : "quiz.resumeTitle") : n > 0 ? this.t(n === 1 ? "home.reviewOne" : "home.review", { n }) : e === void 0 ? this.t("quiz.title") : this.t("quiz.notReadyTitle");
    return r`
      <h1>${this.t("quiz.title")}</h1>
      <ll-card lit>
        <div class="setup">
          <label class="field">
            <span>${this.t("quiz.track")}</span>
            <select .value=${this.trackId} @change=${this.setTrack} ?disabled=${this.loading}>
              ${this.tracks().map(
      (h) => r`
                  <option value=${h.track_id} ?selected=${h.track_id === this.trackId}>
                    ${Yi(h, this.locale())}
                  </option>
                `
    )}
            </select>
          </label>
          <h2>${d}</h2>
          ${i || n > 0 || e === void 0 ? l : u === 0 ? r`<p>${this.t("quiz.learnFirst")}</p>` : e.next_available_at_utc === null ? l : r`<p class="muted">
                    ${D(this.t("quiz.nextCard"), this.locale())}
                    <strong>${this.dueLabel(e.next_available_at_utc)}</strong>
                  </p>`}
          ${o ? this.renderFocusChoice() : l}
          ${o ? vt({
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
          ${o && this.format === "free_text" ? r`<p class="muted">${this.t("quiz.formatFreeTextHelp")}</p>` : l}
          <div class="actions">
            ${i ? r`<ll-button variant="primary" @click=${this.resume} ?disabled=${this.loading}
                  >${this.t(a ? "quiz.resumeCalibration" : "quiz.resume")}</ll-button
                >
                <ll-button @click=${() => {
      this.stop();
    }} ?disabled=${this.loading}
                  >${this.t(a ? "quiz.stopCalibration" : "quiz.stop")}</ll-button
                >` : o ? r`<ll-button
                    variant="primary"
                    @click=${() => {
      this.start();
    }}
                    ?disabled=${this.loading}
                    >${this.t("quiz.start")}</ll-button
                  >` : l}
            ${i || this.readyAlternative === void 0 ? l : r`<ll-button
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
          ${i ? r`<p class="muted">${this.t("session.stopHelp")}</p>` : l}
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
                      <dd>${u}</dd>
                      <dt>${this.t("quiz.readyCards")}</dt>
                      <dd>${n}</dd>
                    </dl>
                    ${n === 0 && u > 0 && e.next_available_at_utc === null ? r`<p class="muted">${this.t("quiz.noExactTime")}</p>` : l}
                    ${Ji({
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
    return e === void 0 || (this.availability?.available_now ?? 0) === 0 ? l : vt({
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
    const e = this.session.current_question, t = Ja(e);
    return r`
      ${Lt({
      // An answered question counts at once, before "Continue".
      progress: Nt(this.pendingSession ?? this.session),
      progressLabel: this.t("quiz.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.leave(),
      disabled: this.loading
    })}
      ${t === void 0 ? r`<ll-card><p>${this.t("quiz.invalidQuestion")}</p></ll-card>` : se(e.question_id, this.renderQuestion(t))}
    `;
  }
  renderCompleted(e) {
    const t = e.type === "calibration", i = e.calibration_summary;
    return r`
      <ll-card class="enter">
        <section class="setup">
          ${Zi()}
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
                  >` : l : (this.availability?.available_now ?? 0) > 0 ? r`<ll-button
                    variant="primary"
                    @click=${() => {
      this.start();
    }}
                    ?disabled=${this.loading}
                    >${this.t("quiz.newSession")}</ll-button
                  >` : r`<ll-button variant="primary" @click=${() => G("home")}
                    >${this.t("session.home")}</ll-button
                  >`}
          </div>
        </section>
      </ll-card>
    `;
  }
  renderQuestion(e) {
    const t = this.feedback, { key: i, script: a, language: n } = es(e), o = this.locale();
    return r`
      <ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">
            ${this.t(i, {
      script: ft("script", a, o),
      language: ft("language", n, o)
    })}
          </h2>
          ${e.context_hint ? r`<p class="muted">
                ${D(this.t("quiz.context"), this.locale())}
                ${E(e.context_hint, e.context_language)}
              </p>` : l}
          <div class="prompt">${E(e.prompt_text, e.prompt_language)}</div>
          ${this.hintUsed ? r`<div class="notice" role="status">
                ${e.hint_blocks.map((u) => te(u))}
                <p class="muted">${this.t("quiz.hintUsed")}</p>
              </div>` : l}
          ${ot(e) ? t === void 0 ? this.renderAnswerChoices(e) : this.renderAnsweredOptions(e, t) : t === void 0 ? this.renderTextInput(e) : l}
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
      const a = Xa(i, t);
      return r`<li class="option ${a}">
          ${a === "good" ? ae.check : a === "bad" ? ae.close : l}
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
    const i = ot(e) ? void 0 : t.selected_answer ?? t.submitted_text, a = t.result === "correct" ? "ok" : t.result === "wrong" ? "ko" : "";
    return r`
      <div class="verdict" role="status" aria-live="polite">
        <h3 class=${a}>${this.feedbackLabel(t.result)}</h3>
        ${i ? r`<p>
              ${D(this.t("quiz.yourAnswer"), this.locale())} ${E(i, e.answer_language)}
            </p>` : l}
        ${!ot(e) && t.reveal_correct_answer && t.correct_answer ? r`<p>
              ${D(this.t("quiz.correctAnswer"), this.locale())}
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
          ${gi(t) ? r`<ll-button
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
Ot.styles = [
  Me,
  T`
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
let $ = Ot;
_([
  p({ attribute: !1 })
], $.prototype, "hass");
_([
  p({ attribute: !1 })
], $.prototype, "profile");
_([
  p({ attribute: !1 })
], $.prototype, "dashboard");
_([
  p({ attribute: !1 })
], $.prototype, "externalSession");
_([
  c()
], $.prototype, "trackId");
_([
  c()
], $.prototype, "format");
_([
  c()
], $.prototype, "focusChoice");
_([
  c()
], $.prototype, "session");
_([
  c()
], $.prototype, "loading");
_([
  c()
], $.prototype, "errorMessage");
_([
  c()
], $.prototype, "notice");
_([
  c()
], $.prototype, "feedback");
_([
  c()
], $.prototype, "pendingAnswer");
_([
  c()
], $.prototype, "pendingSession");
_([
  c()
], $.prototype, "freeText");
_([
  c()
], $.prototype, "hintUsed");
_([
  c()
], $.prototype, "availability");
_([
  c()
], $.prototype, "reminder");
_([
  c()
], $.prototype, "submissionSlow");
_([
  c()
], $.prototype, "retryRequest");
_([
  c()
], $.prototype, "concernedFilter");
_([
  c()
], $.prototype, "readyAlternative");
_([
  c()
], $.prototype, "hasNotificationTarget");
globalThis.customElements !== void 0 && customElements.get("locklearn-quiz-view") === void 0 && customElements.define("locklearn-quiz-view", $);
var tr = Object.defineProperty, C = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && tr(e, t, a), a;
};
const ir = ["vocabulary", "kanji", "grammar", "expression", "sentence"];
function J(s) {
  return s.currentTarget.value;
}
const Ut = class Ut extends S {
  constructor() {
    super(...arguments), this.trackId = "", this.count = 20, this.contentTypes = [], this.direction = "any", this.packId = "", this.level = "", this.tags = "", this.shuffle = !0, this.optionCount = 4, this.history = [], this.busy = !1, this.error = "", this.announced = !1, this.t = (e, t) => Pe(H(this.locale(), e), t);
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
      const t = await qa(this.hass, e);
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
      !this.hass || !this.profile || !this.trackId || (this.session = await _a(this.hass, this.profile.profile_id, this.trackId, {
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
      !this.hass || !this.session || this.session.status !== "active" || (this.session = await Ta(this.hass, this.session, !0));
    });
  }
  resume() {
    this.perform(async () => {
      const e = this.dashboard?.tracks.find((t) => t.track_id === this.trackId)?.last_session;
      !this.hass || e?.session_type !== "exam" || (this.session = await L(this.hass, e.session_id), this.session.status === "completed" && (this.result = await ui(this.hass, this.session.id)));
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
      this.session = t, this.result = e.status === "completed" ? await ui(this.hass, e.attempt_id) : void 0, t.track_id && (this.trackId = t.track_id);
    });
  }
  answer(e) {
    this.perform(async () => {
      !this.hass || !this.session?.current_question || (this.session = await xa(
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
      const e = await Sa(this.hass, this.session);
      this.session = e.session, this.result = e.result, await this.loadHistory(this.profile?.profile_id ?? "");
    });
  }
  locale() {
    return B(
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
              @change=${(n) => this.trackId = J(n)}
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
              @change=${(n) => this.count = Number(J(n))}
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
          ${ir.map(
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
          @change=${(e) => this.direction = J(e)}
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
          @change=${(e) => this.optionCount = Number(J(e))}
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
          @input=${(e) => this.packId = J(e)}
        />
      </label>
      <label class="field">
        <span>${this.t("exam.level")}</span>
        <input .value=${this.level} @input=${(e) => this.level = J(e)} />
      </label>
      <label class="field">
        <span>${this.t("exam.tags")}</span>
        <input .value=${this.tags} @input=${(e) => this.tags = J(e)} />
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
      ${Lt({
      progress: Nt(e),
      progressLabel: this.t("exam.progress"),
      leaveLabel: this.t("session.leave"),
      onLeave: () => this.back(),
      disabled: this.busy
    })}
      ${se(
      t.question_id,
      r`<ll-card lit class="enter">
        <article class="question">
          <h2 class="ask">${this.t(es(i).key)}</h2>
          ${i.context_hint ? r`<p class="muted">
                ${D(this.t("quiz.context"), this.locale())} ${E(i.context_hint, i.context_language)}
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
      </ll-card>`
    )}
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
                    ${D(this.t("quiz.yourAnswer"), this.locale())}
                    ${i.given === null ? this.t("quiz.idk") : E(i.given, i.given_language)}
                  </p>
                  <p>
                    ${D(this.t("quiz.correctAnswer"), this.locale())}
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
Ut.styles = [
  Me,
  T`
      .ask {
        color: var(--ll-muted);
        font-size: var(--ll-text-lead);
      }

      .mistake {
        border-inline-start: 3px solid var(--ll-lamp-text);
      }
    `
];
let A = Ut;
C([
  p({ attribute: !1 })
], A.prototype, "hass");
C([
  p({ attribute: !1 })
], A.prototype, "profile");
C([
  p({ attribute: !1 })
], A.prototype, "dashboard");
C([
  c()
], A.prototype, "trackId");
C([
  c()
], A.prototype, "count");
C([
  c()
], A.prototype, "contentTypes");
C([
  c()
], A.prototype, "direction");
C([
  c()
], A.prototype, "packId");
C([
  c()
], A.prototype, "level");
C([
  c()
], A.prototype, "tags");
C([
  c()
], A.prototype, "shuffle");
C([
  c()
], A.prototype, "optionCount");
C([
  c()
], A.prototype, "session");
C([
  c()
], A.prototype, "result");
C([
  c()
], A.prototype, "history");
C([
  c()
], A.prototype, "busy");
C([
  c()
], A.prototype, "error");
customElements.define("locklearn-exam-view", A);
const ts = T`
  ${Me}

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
`, Te = [
  "vocabulary",
  "kanji",
  "grammar",
  "expression",
  "sentence",
  "conjugation",
  "culture",
  "custom"
], sr = Te.slice(0, 5), Ae = { never: 0, less: 0.5, normal: 1, more: 2 };
function Ce(s, e) {
  return Object.keys(s).length === 0 ? Ae.normal : Number(s[e] ?? 0);
}
function ar(s) {
  const e = Object.entries(Ae).find(([, t]) => t === s);
  return e === void 0 ? null : e[0];
}
function rr(s) {
  return Te.filter(
    (e) => sr.includes(e) || Ce(s, e) !== Ae.normal
  );
}
function nr(s, e) {
  if (Te.some(
    (i) => e[i] !== void 0 && e[i] !== Ce(s, i)
  ))
    return {
      ...s,
      ...Object.fromEntries(Te.map((i) => [i, Ce(s, i)])),
      ...e
    };
}
const is = 1, or = 3;
function yt(s) {
  return s > is;
}
function fi(s, e) {
  return s === yt(e) ? e : s ? or : is;
}
var lr = Object.defineProperty, x = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && lr(e, t, a), a;
};
function X(s, e, t) {
  const i = Number.parseInt(String(s ?? ""), 10);
  return Number.isFinite(i) && i >= t ? i : e;
}
function ct(s, e) {
  const t = String(s ?? "").trim();
  if (t === "") return null;
  const i = Number.parseInt(t, 10);
  return Number.isFinite(i) && i >= e ? i : null;
}
function dt(s, e, t, i) {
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
function ue(s, e) {
  if (s === "ja-Latn")
    return e === "fr" ? "Japonais (rōmaji)" : "Japanese (romaji)";
  try {
    const t = s.split("-", 1)[0] ?? s;
    return new Intl.DisplayNames([e], { type: "language" }).of(t) ?? s;
  } catch {
    return s;
  }
}
function ee(s, e) {
  const t = s?.[e];
  return typeof t == "object" && t !== null ? t : {};
}
function cr(s) {
  return s === "owner";
}
function dr(s) {
  return s === "owner" || s === "editor";
}
const Ht = class Ht extends S {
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
    return B(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  t(e, t = {}) {
    return Pe(H(this.locale(), e), t);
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
    return cr(this.profile?.role);
  }
  canEditTrack() {
    return dr(this.profile?.role);
  }
  async load() {
    const e = ++this.loadGeneration;
    if (this.hass === void 0 || this.profile === void 0) return;
    const t = this.hass, i = this.profile.profile_id, a = this.isOwner() && this.route === "settings", n = this.isOwner() && this.route === "profiles";
    this.loading = !0, this.errorMessage = "";
    try {
      const [o, u, d, h, f, m] = await Promise.all([
        Li(t, i),
        oa(t),
        this.canEditTrack() ? zt(t, i) : [],
        a ? Js(t, i) : [],
        n ? Qs(t, i) : [],
        n ? Ys(t, i) : []
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = o, this.packs = u, this.notificationTargets = d, this.notificationCandidates = h, this.members = f, this.shareTargets = m, u.some((b) => b.pack_version_id === this.createTrackPackId) || (this.createTrackPackId = u[0]?.pack_version_id ?? "", this.createTrackSource = "");
    } catch (o) {
      e === this.loadGeneration && (this.errorMessage = $e(o));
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
      this.saveFeedback = { ...this.saveFeedback, [e]: "error" }, this.errorMessage = $e(a);
    } finally {
      this.loading = !1, this.submittingScope = void 0;
    }
  }
  async saveTrackDetails(e, t) {
    if (this.hass === void 0 || !this.validateScope(t)) return !1;
    const i = new FormData(t), a = ee(e.settings, "scheduler"), n = e.content_weights ?? {}, o = i.getAll("notificationTarget").map(String), u = this.defaultReminderCounts(), d = (b, P) => {
      const Y = X(i.get(P), Number(a[b] ?? u[b]), 0);
      return a[b] === void 0 && Y === u[b] ? {} : { [b]: Y };
    }, h = {};
    for (const b of Te) {
      const P = i.get(`weight-${b}`);
      P !== null && (h[b] = dt(P, Ce(n, b), 0, 100));
    }
    const f = nr(n, h), m = this.scopeKey(e.track_id, "details");
    return await this.mutateScope(
      m,
      () => ra(this.hass, e.track_id, {
        name: String(i.get("name") ?? e.name),
        source_language: String(i.get("source") ?? e.source_language ?? "").trim(),
        target_language: String(i.get("target") ?? e.target_language ?? "").trim(),
        status: String(i.get("status") ?? e.status),
        priority: fi(i.get("main") === "on", e.priority),
        ...f === void 0 ? {} : { content_weights: f },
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
    const i = this.scopeKey(e.track_id, "plan"), a = this.planFrom(t);
    return await this.mutateScope(
      i,
      () => di(this.hass, e.track_id, a),
      this.t("manage.saved")
    ), !this.isScopeDirty(i);
  }
  async saveProfileSettings(e) {
    if (this.hass === void 0 || this.profile === void 0 || !this.validateScope(e)) return !1;
    const t = this.profileSettingsScope(), i = new FormData(e), a = this.profile.settings ?? {}, n = ee(a, "scheduler");
    return await this.mutateScope(
      t,
      () => ni(this.hass, this.profile.profile_id, {
        settings_patch: {
          session_length_cards: X(i.get("session"), 20, 1),
          max_new_per_day_cards: X(i.get("new"), 8, 0),
          daily_push_budget: X(i.get("push"), 6, 0),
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
      () => ea(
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
          minimum_gap_seconds: ct(a.get("minimumGap"), 0),
          maximum_notifications_per_hour: ct(a.get("maxPerHour"), 1),
          daily_push_budget: ct(a.get("targetBudget"), 0)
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
        const h = t.slice(7), f = this.notificationTargets.find((m) => m.target_id === h);
        if (f === void 0 || !await this.saveNotificationTarget(f, i)) return !1;
        continue;
      }
      const a = t.lastIndexOf(":");
      if (a < 1) continue;
      const n = t.slice(0, a), o = t.slice(a + 1), u = this.tracks.find((h) => h.track_id === n);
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
          <p class="muted">
            ${this.roleName(this.profile?.role)} · ${this.presetName(this.profile?.preset)} ·
            ${this.statusName(this.profile?.status)}
          </p>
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
        () => ni(this.hass, this.profile.profile_id, {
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
    return r`
      <article class="card">
        <h2>${this.t("manage.sharing")}</h2>
        <p class="muted">${this.t("manage.sharingHelp")}</p>
        ${this.members.length === 0 ? r`<p>${this.t("manage.none")}</p>` : r`
          <ul class="rows">${this.members.map((a) => r`<li class="member">
            <span>${a.name}</span>
            <select
              aria-label=${`${this.t("manage.role")} · ${a.name}`}
              ?disabled=${a.role === "owner" && i === 1}
              @change=${(n) => {
      const o = n.currentTarget;
      o instanceof HTMLSelectElement && this.changeMemberRole(a.ha_user_id, o.value);
    }}
            >
              ${this.roleOptions(a.role)}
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
              ${this.roleOptions("viewer")}
            </select></label>
            <div class="actions"><button type="submit">${this.t("manage.share")}</button></div>
          </form>`}
      </article>
    `;
  }
  roleOptions(e) {
    return ["viewer", "editor", "owner"].map(
      (t) => r`<option value=${t} ?selected=${t === e}>${this.roleName(t)}</option>`
    );
  }
  async addMember(e, t) {
    !e || this.hass === void 0 || this.profile === void 0 || await this.mutate(() => li(this.hass, this.profile.profile_id, e, t), this.t("manage.saved"));
  }
  async removeMember(e) {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmRemoveMember")) && await this.mutate(() => Zs(this.hass, this.profile.profile_id, e), this.t("manage.saved"));
  }
  async changeMemberRole(e, t) {
    this.hass === void 0 || this.profile === void 0 || await this.mutate(
      () => li(this.hass, this.profile.profile_id, e, t),
      this.t("manage.saved")
    );
  }
  async archiveProfile() {
    this.hass === void 0 || this.profile === void 0 || globalThis.confirm?.(this.t("manage.confirmArchiveProfile")) && await this.mutate(
      () => oi(this.hass, this.profile.profile_id, "archive"),
      this.t("manage.archivedNotice")
    );
  }
  async deleteProfilePermanently() {
    if (this.hass === void 0 || this.profile === void 0) return;
    const e = `DELETE ${this.profile.profile_id}`, t = globalThis.prompt?.(
      `${this.t("manage.confirmDeletePermanently")} ${e}`
    );
    t === e && await this.mutate(
      () => oi(
        this.hass,
        this.profile.profile_id,
        "delete_permanently",
        t
      ),
      this.t("manage.deleted")
    );
  }
  renderCreateProfile() {
    const e = r`<form class="form-grid" @submit=${(t) => {
      t.preventDefault();
      const i = new FormData(t.currentTarget);
      this.hass !== void 0 && this.mutate(
        () => Bs(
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
      (t) => r`<option value=${t}>${this.presetName(t)}</option>`
    )}
          </select></label>
          <label>${this.t("manage.timezone")}<input name="timezone" .value=${this.profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"} required /></label>
          <div class="actions"><button class="primary" type="submit">${this.t("manage.create")}</button></div>
        </form>`;
    return r`<article class="card">
      ${this.profile === void 0 ? r`<h2>${this.t("manage.createProfile")}</h2>${e}` : r`<details>
            <summary>${this.t("manage.createProfile")}</summary>
            <div class="section-body">${e}</div>
          </details>`}
    </article>`;
  }
  renderTracks() {
    return r`
      ${this.tracks.length === 0 ? r`<div class="card"><p>${this.t("manage.noTracks")}</p></div>` : r`
        <div class="grid">${this.tracks.map((e) => this.renderTrack(e))}</div>`}
      ${this.canEditTrack() ? this.renderCreateTrack() : r`<p class="notice">${this.t("manage.readOnly")}</p>`}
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
    const t = ee(e.settings, "scheduler"), i = Array.isArray(t.target_ids) ? t.target_ids.map(String) : [], a = e.content_weights ?? {}, n = this.scopeKey(e.track_id, "details"), o = ue(e.source_language ?? "", this.locale()), u = ue(e.target_language ?? "", this.locale());
    return r`
      <article class="card">
        <div class="track-summary">
          <h2>${e.name}</h2>
          <p class="muted">
            ${o} → ${u} · ${this.statusName(e.status)}
            ${yt(e.priority) ? r` · ${this.t("manage.mainTrack")}` : l}
          </p>
        </div>
        ${this.canEditTrack() ? r`
          ${se(`${n}:${this.formResetVersions[n] ?? 0}`, r`<form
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
                <select name="status">
                  ${["active", "paused", "archived"].map(
      (d) => r`<option value=${d} ?selected=${d === e.status}>${this.statusName(d)}</option>`
    )}
                </select>
              </label>
              <label>${this.t("manage.sourceLanguage")}
                <select name="source" .value=${e.source_language ?? ""} required>
                  ${this.sourceLanguages(e.pack_version_id ?? "").map((d) => r`
                    <option value=${d} ?selected=${d === e.source_language}>${ue(d, this.locale())}</option>
                  `)}
                </select>
              </label>
              <label>${this.t("manage.targetLanguage")}
                <select name="target" .value=${e.target_language ?? ""} required>
                  ${this.targetLanguages(
      e.pack_version_id ?? "",
      e.source_language ?? ""
    ).map((d) => r`
                    <option value=${d} ?selected=${d === e.target_language}>${ue(d, this.locale())}</option>
                  `)}
                </select>
              </label>
            </div>

            <details class="section-panel">
              <summary>${this.t("manage.advancedTrackSettings")}</summary>
              <div class="section-body">
                <label class="check-row">
                  <input name="main" type="checkbox" .checked=${yt(e.priority)} />
                  <span>${this.t("manage.mainTrack")}</span>
                </label>
                <p class="muted">${this.t("manage.mainTrackHelp")}</p>
                <h3>${this.t("manage.contentAmount")}</h3>
                <div class="form-grid">
                  ${rr(a).map((d) => this.renderWeight(a, d))}
                </div>
                <h3>${this.t("manage.reminders")}</h3>
                <p class="muted">${this.t("manage.remindersHelp")}</p>
                <div class="form-grid">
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

            <p class="scope-state ${this.saveFeedback[n] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(n)}</p>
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

          <details class="section-panel">
            <summary>${this.t("manage.deleteSection")}</summary>
            <div class="section-body">
              <p class="muted">${this.t("manage.deleteTrackHelp")}</p>
              <button class="danger" type="button" @click=${() => this.removeTrack(e.track_id, e.name)}>
                ${this.t("manage.deleteTrack")}
              </button>
              <p class="meta">${D(this.t("manage.packVersion"), this.locale())} ${e.pack_version_id ?? "—"}</p>
            </div>
          </details>
        ` : l}
      </article>
    `;
  }
  renderWeight(e, t) {
    const i = Ce(e, t), a = ar(i), n = {
      never: "manage.weightNever",
      less: "manage.weightLess",
      normal: "manage.weightNormal",
      more: "manage.weightMore"
    };
    return r`<label
      >${this.t(`manage.type.${t}`)}
      <select name=${`weight-${t}`}>
        ${Object.keys(Ae).map(
      (o) => r`<option value=${Ae[o]} ?selected=${o === a}>
            ${this.t(n[o])}
          </option>`
    )}
        ${a === null ? r`<option value=${i} selected>
              ${this.t("manage.weightCustom", {
      n: new Intl.NumberFormat(this.locale()).format(i)
    })}
            </option>` : l}
      </select>
    </label>`;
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
      this.hass === void 0 || this.profile === void 0 || this.mutate(() => aa(this.hass, {
        profile_id: this.profile.profile_id,
        name: String(o.get("name") ?? "").trim(),
        pack_version_id: String(o.get("pack") ?? ""),
        source_language: String(o.get("source") ?? "").trim(),
        target_language: String(o.get("target") ?? "").trim(),
        priority: fi(!1, 1)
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
                    <option value=${n} ?selected=${n === i}>${ue(n, this.locale())}</option>
                  `)}
                </select>
              </label>
              <label>${this.t("manage.targetLanguage")}
                <select name="target" required>
                  ${a.map((n) => r`
                    <option value=${n}>${ue(n, this.locale())}</option>
                  `)}
                </select>
              </label>
            `}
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
    this.hass !== void 0 && globalThis.confirm?.(`${this.t("manage.confirmDeleteTrack")} "${t}"?`) && await this.mutate(() => na(this.hass, e), this.t("manage.trackDeleted"));
  }
  /** Reminder counts of a Track that has none of its own (ADR-0062). */
  defaultReminderCounts() {
    const e = ee(this.profile?.settings, "scheduler");
    return {
      learning_count: Number(e.default_learning_count ?? 0),
      quiz_count: Number(e.default_quiz_count ?? 0)
    };
  }
  planFrom(e) {
    const t = new FormData(e);
    return {
      max_new_per_day_cards: X(t.get("new"), 0, 0),
      max_reviews_per_day_cards: X(t.get("reviews"), 50, 1),
      max_notification_new_teasers: X(t.get("teasers"), 2, 0),
      target_date: String(t.get("date") ?? "").trim() || null,
      target_coverage: dt(t.get("coverage"), 1, 0.01, 1),
      target_retention: dt(t.get("retention"), 0.9, 0.01, 1)
    };
  }
  renderPlan(e) {
    const t = ee(e.settings, "learning_plan"), i = this.scopeKey(e.track_id, "plan"), a = Number(this.profile?.settings?.max_new_per_day_cards ?? 8), n = this.forecasts[e.track_id];
    return r`
      <div class="stack">
        <p class="muted">${this.t("manage.planHelp")}</p>
        ${se(`${i}:${this.formResetVersions[i] ?? 0}`, r`<form
          class="stack"
          data-save-scope=${i}
          @input=${() => this.markScopeDirty(i)}
          @change=${() => this.markScopeDirty(i)}
          @submit=${(o) => {
      if (o.preventDefault(), this.hass === void 0) return;
      const u = o.currentTarget;
      if (!this.validateScope(u)) return;
      const d = this.planFrom(u);
      this.loading = !0, this.errorMessage = "", pa(this.hass, e.track_id, d).then((h) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: h }, this.forecastPlans = { ...this.forecastPlans, [e.track_id]: d };
      }).catch((h) => {
        this.forecasts = { ...this.forecasts, [e.track_id]: void 0 }, this.errorMessage = `${this.t("manage.previewFailed")} ${$e(h)}`;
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
      () => di(this.hass, e.track_id, t),
      this.t("manage.saved")
    );
  }
  number(e) {
    return new Intl.NumberFormat(this.locale()).format(e);
  }
  renderPacks() {
    return r`
      <div class="grid">${this.packs.map((e) => r`
        <article class="card">
          <h2>${e.name}</h2>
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
    return r`
      <article class="card">
        <h2>${this.t("manage.packUpdates")}</h2>
        ${e.length === 0 ? r`<p>${this.t("manage.noPackUpdates")}</p>` : r`
          <ul class="rows">${e.map(({ track: t, current: i, pack: a }) => r`<li>
            <p>${D(t.name, this.locale())} ${a.name}, ${i.version} → ${a.version}</p>
            <button @click=${() => this.previewUpdate(t, a)}>${this.t("manage.preview")}</button>
          </li>`)}</ul>`}
        ${this.packDiff === void 0 ? l : r`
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
        this.packDiff = await ua(this.hass, e.track_id, t.pack_version_id), this.packDiffTrack = e.track_id, this.packDiffTarget = t.pack_version_id;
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
      () => ha(this.hass, e, t),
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

        <div>
          <div>
            ${e.length === 0 ? r`
              <p class="muted">${this.t("manage.noAvailableNotificationDevices")}</p>
            ` : r`
              <form class="form-grid" @submit=${(t) => {
      t.preventDefault();
      const i = new FormData(t.currentTarget), a = String(i.get("device") ?? "");
      !a || this.hass === void 0 || this.profile === void 0 || this.mutate(
        () => Xs(this.hass, this.profile.profile_id, a),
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
      return se(`${i}:${this.formResetVersions[i] ?? 0}`, r`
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
        ([a, n]) => r`<option value=${a} ?selected=${a === t.lockscreen_visibility}>${this.t(n)}</option>`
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
          () => ta(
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
    if (!this.isOwner()) return r`<p class="notice">${this.t("manage.readOnly")}</p>`;
    const e = this.profile?.settings ?? {}, t = ee(e, "quiet_hours"), i = ee(e, "scheduler"), a = Array.isArray(i.active_windows) ? i.active_windows : [], n = typeof a[0] == "object" && a[0] !== null ? a[0] : {}, o = this.profileSettingsScope();
    return r`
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
        ${se(`${o}:${this.formResetVersions[o] ?? 0}`, r`<form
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
          <div class="form-grid hours">
          <label>${this.t("manage.quietStart")}<input name="quietStart" type="time" .value=${String(t.start ?? "22:00")} /></label>
          <label>${this.t("manage.quietEnd")}<input name="quietEnd" type="time" .value=${String(t.end ?? "08:00")} /></label>
          <label>${this.t("manage.activeStart")}<input name="activeStart" type="time" .value=${String(n.start ?? "08:00")} /></label>
          <label>${this.t("manage.activeEnd")}<input name="activeEnd" type="time" .value=${String(n.end ?? "20:00")} /></label>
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
Ht.styles = ts;
let w = Ht;
x([
  p({ attribute: !1 })
], w.prototype, "hass");
x([
  p({ attribute: !1 })
], w.prototype, "profile");
x([
  p({ attribute: !1 })
], w.prototype, "route");
x([
  c()
], w.prototype, "tracks");
x([
  c()
], w.prototype, "packs");
x([
  c()
], w.prototype, "notificationTargets");
x([
  c()
], w.prototype, "notificationCandidates");
x([
  c()
], w.prototype, "members");
x([
  c()
], w.prototype, "shareTargets");
x([
  c()
], w.prototype, "createTrackPackId");
x([
  c()
], w.prototype, "createTrackSource");
x([
  c()
], w.prototype, "forecasts");
x([
  c()
], w.prototype, "forecastPlans");
x([
  c()
], w.prototype, "packDiff");
x([
  c()
], w.prototype, "packDiffTrack");
x([
  c()
], w.prototype, "packDiffTarget");
x([
  c()
], w.prototype, "loading");
x([
  c()
], w.prototype, "errorMessage");
x([
  c()
], w.prototype, "notice");
x([
  c()
], w.prototype, "dirtyScopes");
x([
  c()
], w.prototype, "formResetVersions");
x([
  c()
], w.prototype, "submittingScope");
x([
  c()
], w.prototype, "saveFeedback");
globalThis.customElements !== void 0 && customElements.get("locklearn-management-view") === void 0 && customElements.define("locklearn-management-view", w);
var ur = Object.defineProperty, de = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && ur(e, t, a), a;
};
function De(s) {
  if (s === null) return null;
  try {
    const e = new URL(s);
    return e.protocol === "https:" || e.protocol === "http:" ? e.href : null;
  } catch {
    return null;
  }
}
function hr(s) {
  if (s < 1024) return `${s} B`;
  const e = ["KiB", "MiB", "GiB"];
  let t = s / 1024, i = 0;
  for (; t >= 1024 && i < e.length - 1; )
    t /= 1024, i += 1;
  return `${t.toFixed(t >= 10 ? 1 : 2)} ${e[i]}`;
}
const pr = {
  error: "datasets.stateError",
  update_available: "datasets.stateUpdate",
  installed: "datasets.stateInstalled",
  available: "datasets.stateAvailable",
  unknown: "datasets.stateUnknown"
}, jt = class jt extends S {
  constructor() {
    super(...arguments), this.admin = !1, this.datasets = [], this.loading = !1, this.errorMessage = "", this.notice = "", this.attributionPages = {};
  }
  updated(e) {
    e.has("hass") && e.get("hass") === void 0 && this.load();
  }
  locale() {
    return B(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  t(e) {
    return H(this.locale(), e);
  }
  day(e) {
    const t = new Date(e ?? "");
    return Number.isNaN(t.getTime()) ? "—" : new Intl.DateTimeFormat(this.locale(), { dateStyle: "medium" }).format(t);
  }
  async load() {
    if (this.hass !== void 0) {
      this.loading = !0, this.errorMessage = "";
      try {
        this.datasets = await la(this.hass);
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
        this.datasets = await ca(this.hass), this.notice = this.t("datasets.refreshed");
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
        const t = await da(this.hass, e.dataset_id, e.available_version);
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
      const n = await ci(this.hass, e, t);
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
        const n = await ci(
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
        <div class="intro">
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
    const t = e.error !== null || e.stale_sources.length > 0, i = De(e.release_url);
    return r`
      <article class="card">
        <h2>${e.name}</h2>
        <p class="muted">
          ${this.t(pr[e.state])}${e.installed_version === null ? l : r` · ${e.installed_version}`}
        </p>
        ${t ? r`<div class="warning" role="status">
              ${e.error ? r`<div>${e.error}</div>` : l}
              ${e.stale_sources.length > 0 ? r`<div>${D(this.t("datasets.stale"), this.locale())} ${e.stale_sources.join(", ")}</div>` : l}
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
        <details>
          <summary>${this.t("datasets.details")}</summary>
          <dl class="section-body">
            <dt>${this.t("datasets.availableVersion")}</dt><dd>${e.available_version ?? "—"}</dd>
            <dt>${this.t("datasets.sourceAge")}</dt>
            <dd>${e.source_age_days === null ? "—" : `${e.source_age_days} ${this.t("datasets.days")}`}</dd>
            <dt>${this.t("datasets.disk")}</dt><dd>${hr(e.cache_bytes)}</dd>
            <dt>${this.t("datasets.builtAt")}</dt><dd>${this.day(e.built_at_utc)}</dd>
          </dl>
        </details>
        <h3>${this.t("datasets.sources")}</h3>
        ${e.sources.length === 0 ? r`<p class="muted">${this.t("datasets.noSources")}</p>` : r`<ul class="rows">${e.sources.map((a) => {
      const n = De(a.homepage), o = this.attributionKey(e.dataset_id, a.source_id), u = this.attributionPages[o];
      return r`
                <li>
                  <strong>${a.name}</strong> — ${a.provider}
                  <div class="meta">${a.attribution_template}</div>
                  <div class="meta">
                    ${D(this.t("datasets.upstream"), this.locale())} ${a.upstream_version}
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
                                ${u.loading && u.items.length === 0 ? r`<p>${this.t("datasets.loading")}</p>` : r`<ul class="rows">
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
        ${e.licenses.length === 0 ? r`<p class="muted">${this.t("datasets.noLicenses")}</p>` : r`<ul class="rows">${e.licenses.map((a) => r`
              <li>
                <strong>${a.name}</strong>
                <span class="meta">(${a.license_id} · ${a.license_scope})</span>
                <div class="meta">
                  ${a.attribution_required ? this.t("datasets.attributionRequired") : this.t("datasets.attributionOptional")}
                  · ${a.commercial_use_allowed ? this.t("datasets.commercialAllowed") : this.t("datasets.commercialBlocked")}
                  ${a.share_alike ? r` · ${this.t("datasets.shareAlike")}` : l}
                </div>
                ${De(a.source_url) ? r`<a href=${De(a.source_url)} target="_blank" rel="noopener noreferrer">${this.t("datasets.licensePage")}</a>` : l}
              </li>
            `)}</ul>`}
      </article>
    `;
  }
};
jt.styles = ts;
let U = jt;
de([
  p({ attribute: !1 })
], U.prototype, "hass");
de([
  p({ type: Boolean })
], U.prototype, "admin");
de([
  c()
], U.prototype, "datasets");
de([
  c()
], U.prototype, "loading");
de([
  c()
], U.prototype, "errorMessage");
de([
  c()
], U.prototype, "notice");
de([
  c()
], U.prototype, "attributionPages");
globalThis.customElements !== void 0 && customElements.get("locklearn-dataset-view") === void 0 && customElements.define("locklearn-dataset-view", U);
var mr = Object.defineProperty, gr = Object.getOwnPropertyDescriptor, Ne = (s, e, t, i) => {
  for (var a = i > 1 ? void 0 : i ? gr(e, t) : e, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = (i ? o(e, t, a) : o(a)) || a);
  return i && a && mr(e, t, a), a;
};
function fr(s, e) {
  const t = Math.max(0, ...s), i = /* @__PURE__ */ new Set();
  return t > 0 && i.add(s.indexOf(t)), s.length <= 7 && (s[e] ?? 0) > 0 && i.add(e), i;
}
let ce = class extends S {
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
    const s = this.bars.map((a) => a.value), e = Math.max(1, ...s), t = fr(s, this.main), i = this.chosen ?? this.main;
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
ce.styles = T`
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
Ne([
  p({ attribute: !1 })
], ce.prototype, "bars", 2);
Ne([
  p()
], ce.prototype, "label", 2);
Ne([
  p({ type: Number })
], ce.prototype, "main", 2);
Ne([
  c()
], ce.prototype, "chosen", 2);
ce = Ne([
  Q("ll-bars")
], ce);
const Dt = 14, vr = 10;
function ut(s, e = "en") {
  return s === null ? "—" : new Intl.NumberFormat(e, { style: "percent", maximumFractionDigits: 0 }).format(s);
}
function ss(s, e = Dt) {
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
function br(s, e, t = Dt) {
  const i = new Map(ss(s, s.length).map((n) => [n.local_date, n])), a = Date.parse(`${e}T00:00:00Z`);
  return Array.from({ length: t }, (n, o) => {
    const u = new Date(a - (t - 1 - o) * 864e5).toISOString().slice(0, 10), d = i.get(u);
    return {
      localDate: u,
      exposures: d?.learning_exposures ?? 0,
      verified: d?.verified_retrievals ?? 0
    };
  });
}
function Ie(s, e, t) {
  return new Intl.DateTimeFormat(e, { ...t, timeZone: "UTC" }).format(
    /* @__PURE__ */ new Date(`${s}T00:00:00Z`)
  );
}
const $t = [
  "new",
  "learning",
  "review",
  "relearning",
  "leech"
];
function yr(s) {
  return $t.reduce((e, t) => e + s[t], 0);
}
function vi(s) {
  return s?.role === "owner" || s?.role === "editor";
}
function $r(s) {
  return [...new Map(s.map((e) => [e.track_id, e])).values()];
}
var wr = Object.defineProperty, N = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && wr(e, t, a), a;
};
const kr = {
  new: "stats.stateNew",
  learning: "stats.stateLearning",
  review: "stats.stateReview",
  relearning: "stats.stateRelearning",
  leech: "stats.stateLeech"
}, bi = 5, Ft = class Ft extends S {
  constructor() {
    super(...arguments), this.difficulties = [], this.tracks = [], this.selectedTrackId = "", this.loading = !1, this.errorMessage = "", this.notice = "", this.mnemonicEdits = {}, this.busy = !1, this.allDifficulties = !1, this.allConfusions = !1, this.loadGeneration = 0, this.t = (e, t = {}) => Pe(H(this.locale(), e), t);
  }
  willUpdate(e) {
    !e.has("profile") || e.get("profile")?.profile_id === this.profile?.profile_id || (this.stats = void 0, this.difficulties = [], this.tracks = [], this.selectedTrackId = "", this.mnemonicEdits = {}, this.errorMessage = "", this.notice = "", this.allDifficulties = !1, this.allConfusions = !1);
  }
  updated(e) {
    (e.has("hass") && e.get("hass") === void 0 || e.has("profile")) && this.load();
  }
  locale() {
    return B(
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
      const a = (await Li(t, i)).filter(
        (h) => h.status === "active"
      );
      if (e !== this.loadGeneration) return;
      const n = a.some((h) => h.track_id === this.selectedTrackId) ? this.selectedTrackId : "", [o, u] = await Promise.all([
        ia(t, i, n || null),
        sa(t, i, n || null)
      ]);
      if (e !== this.loadGeneration) return;
      this.tracks = a, this.selectedTrackId = n, this.stats = o, this.difficulties = u;
      const d = { ...this.mnemonicEdits };
      for (const h of u)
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
    if (!(this.busy || this.hass === void 0 || !vi(this.profile))) {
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
      n === void 0 ? await Bi(i, a, e.card_key, t) : await $a(i, a, n.annotation_id, t), this.notice = this.t("stats.mnemonicSaved"), await this.load();
    }) : Promise.resolve();
  }
  startTargetedSession(e) {
    return this.act(async (t, i) => {
      const a = await ka(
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
      await wa(t, i, e.track_id, e.card_key), this.notice = this.t("stats.reactivated"), await this.load();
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
      tick: Ie(i.local_date, this.locale(), { weekday: "short" }),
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
    const i = Ie(e, this.locale(), {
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
        <p class="figure">${ut(a, this.locale())}</p>
        <h2>${this.t("stats.verifiedAccuracy")}</h2>
        <p class="muted">${n}</p>
      </div>
      <ll-progress .value=${t} .max=${i} .label=${n}></ll-progress>
      ${i < vr ? r`<p class="muted">${this.t("stats.fewRecalls")}</p>` : l}
      <p class="muted">${this.t("stats.exposureExplain")}</p>
    </ll-card>`;
  }
  renderStates(e) {
    const t = yr(e.states);
    return t === 0 ? r`<ll-card>
        <h2>${this.t("stats.states")}</h2>
        <p class="muted">${this.t("stats.noCards")}</p>
      </ll-card>` : r`<ll-card>
      <h2>${this.count("stats.statesOne", "stats.statesMany", t)}</h2>
      <div class="states" aria-hidden="true">
        ${$t.filter((i) => e.states[i] > 0).map(
      (i) => r`<i style="--share: ${e.states[i]}; --state: var(--ll-srs-${i})"></i>`
    )}
      </div>
      <ul class="legend">
        ${$t.map(
      (i) => r`<li>
            <i style="--state: var(--ll-srs-${i})" aria-hidden="true"></i>
            <span>${this.t(kr[i])}</span>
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
    const t = br(e.daily, e.local_date), i = t.some((d) => d.exposures > 0 || d.verified > 0), a = ss(e.daily), n = (d, h, f) => r`<div>
      <h3>${this.t(d)}</h3>
      <p class="muted chart-title">${this.t("stats.total", { n: this.number(h) })}</p>
      <ll-bars
        .label=${this.t(d)}
        .main=${t.length - 1}
        .bars=${t.map((m) => ({
      tick: Ie(m.localDate, "en", { day: "numeric" }),
      description: this.dayText(m.localDate, this.number(f(m))),
      value: f(m),
      text: this.number(f(m))
    }))}
      ></ll-bars>
    </div>`, o = t.reduce((d, h) => d + h.verified, 0), u = t.reduce((d, h) => d + h.exposures, 0);
    return r`<ll-card>
      <h2>${this.t("stats.recentActivity", { n: Dt })}</h2>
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
                        ${Ie(d.local_date, this.locale(), {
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
    const e = this.difficulties, t = this.allDifficulties ? e : e.slice(0, bi), i = vi(this.profile), a = $r(e), n = (o) => this.tracks.find((u) => u.track_id === o)?.name ?? "";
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
    const t = this.allConfusions ? e.confusions : e.confusions.slice(0, bi), i = (a, n) => this.word(a === null ? null : { text: a, language: n });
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
      ut(t.later_verified_accuracy, this.locale())
    )}
        </dl>
        <h3>${this.t("stats.mastery")}</h3>
        <p class="muted">${this.t("stats.masteryExplain")}</p>
        <dl>
          ${a("stats.mastery", ut(e.mastery.value, this.locale()))}
          ${i === null ? l : a(
      "stats.latestRetention",
      this.t(i.retained ? "stats.retained" : "stats.notRetained")
    )}
        </dl>
      </div>
    </details>`;
  }
};
Ft.styles = [
  Me,
  T`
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
let z = Ft;
N([
  p({ attribute: !1 })
], z.prototype, "hass");
N([
  p({ attribute: !1 })
], z.prototype, "profile");
N([
  c()
], z.prototype, "stats");
N([
  c()
], z.prototype, "difficulties");
N([
  c()
], z.prototype, "tracks");
N([
  c()
], z.prototype, "selectedTrackId");
N([
  c()
], z.prototype, "loading");
N([
  c()
], z.prototype, "errorMessage");
N([
  c()
], z.prototype, "notice");
N([
  c()
], z.prototype, "mnemonicEdits");
N([
  c()
], z.prototype, "busy");
N([
  c()
], z.prototype, "allDifficulties");
N([
  c()
], z.prototype, "allConfusions");
globalThis.customElements !== void 0 && customElements.get("locklearn-stats-view") === void 0 && customElements.define("locklearn-stats-view", z);
function _r(s, e) {
  const t = s.tracks.filter(
    (a) => _e(a.last_session) || He(a.last_session)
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
      mode: _e(t.last_session) ? "quiz" : "learn"
    };
  for (const [a, n] of [["review", "quiz"], ["learn", "learn"]]) {
    const [o] = Pt(
      e.filter((u) => u[n].available_now > 0).map((u) => ({ track: u.track, availableNow: u[n].available_now }))
    );
    if (o !== void 0) return { kind: a, track: o.track, count: o.availableNow };
  }
  return { kind: "none", nextAtUtc: e.flatMap((a) => [a.quiz.next_available_at_utc, a.learn.next_available_at_utc]).filter((a) => a !== null).sort((a, n) => Date.parse(a) - Date.parse(n))[0] ?? null };
}
function xr(s) {
  const [e] = Pt(
    s.filter((t) => t.learn.available_now > 0).map((t) => ({
      track: t.track,
      availableNow: Math.min(t.learn.new_cards, t.learn.remaining_new_quota)
    })).filter((t) => t.availableNow > 0)
  );
  return e === void 0 ? null : { track: e.track, atMost: e.availableNow };
}
var Sr = Object.defineProperty, ve = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Sr(e, t, a), a;
};
const Wt = class Wt extends S {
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
    return B(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  isChild() {
    return this.profile?.preset === "child";
  }
  t(e, t = {}) {
    let i = H(this.locale(), Ye(e, this.isChild()));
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
              ge(t, a, o.track_id, "quiz"),
              ge(t, a, o.track_id, "learn")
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
      () => Ke(this.hass, this.dashboard.profile.profile_id, e.track_id)
    );
  }
  run(e) {
    if (e.kind === "learn") {
      this.startLearning(e.track);
      return;
    }
    this.open(
      () => e.kind === "resume" ? L(this.hass, e.sessionId) : Ve(
        this.hass,
        this.dashboard.profile.profile_id,
        e.track.track_id,
        void 0,
        Xi(this.profile)
      )
    );
  }
  /** Ends an unfinished session, so that Home can offer something else. */
  async stop(e) {
    if (!(this.busy || this.hass === void 0)) {
      this.busy = !0, this.errorMessage = "";
      try {
        await Et(this.hass, e), this.dispatchEvent(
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
    return e === void 0 ? l : r`<section class="stack ${this.isChild() ? "child" : ""}">
      <h1 class="for-screen-readers">${e.profile.name}</h1>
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
        ${Ze(this.profile) ? r`<ll-button variant="primary" @click=${() => G("tracks")}>
              ${this.t("home.createTrack")}
            </ll-button>` : l}
      </div>
    </ll-card>`;
  }
  renderNow(e) {
    if (!Ze(this.profile))
      return r`<p class="muted">${this.t("learn.readOnly")}</p>`;
    if (this.readiness === void 0)
      return r`<ll-card><p role="status">${this.t("home.checking")}</p></ll-card>`;
    const t = _r(e, this.readiness);
    if (t.kind === "none")
      return r`<ll-card>
        <div class="now">
          <h2>${this.t("home.done")}</h2>
          <p class="muted">
            ${t.nextAtUtc === null ? this.t("home.noNext") : this.t("home.next", { time: this.time(t.nextAtUtc) })}
          </p>
        </div>
      </ll-card>`;
    const i = t.kind === "review" ? xr(this.readiness) : null, a = t.kind === "resume" ? "home.resume" : t.count === 1 ? `home.${t.kind}One` : `home.${t.kind}`;
    return r`<ll-card lit>
        <div class="now">
          <h2>${this.t(a, t.kind === "resume" ? {} : { n: t.count })}</h2>
          <p class="muted">
            ${t.kind === "resume" ? `${this.t(t.mode === "quiz" ? "quiz.title" : "learn.title")} · ${t.track.name}` : t.track.name}
          </p>
          <ll-button variant="primary" ?disabled=${this.busy} @click=${() => this.run(t)}>
            ${this.t(`home.${t.kind}Action`)}
          </ll-button>
          ${t.kind === "resume" ? r`<ll-button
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
Wt.styles = [
  Re,
  T`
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
let W = Wt;
ve([
  p({ attribute: !1 })
], W.prototype, "hass");
ve([
  p({ attribute: !1 })
], W.prototype, "profile");
ve([
  p({ attribute: !1 })
], W.prototype, "dashboard");
ve([
  c()
], W.prototype, "readiness");
ve([
  c()
], W.prototype, "busy");
ve([
  c()
], W.prototype, "errorMessage");
globalThis.customElements !== void 0 && customElements.get("locklearn-home-view") === void 0 && customElements.define("locklearn-home-view", W);
var qr = Object.defineProperty, I = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && qr(e, t, a), a;
};
function ht(s) {
  return typeof s == "object" && s !== null && "message" in s ? String(s.message) : String(s);
}
const Bt = class Bt extends S {
  constructor() {
    super(...arguments), this.mode = "overview", this.answers = {}, this.step = 0, this.only = null, this.replace = /* @__PURE__ */ new Set(), this.busy = !1, this.errorMessage = "", this.notice = "", this.generation = 0, this.focusHeading = !1, this.t = (e) => H(this.locale(), e);
  }
  locale() {
    return B(
      this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en"
    );
  }
  wording(e) {
    return this.t(Ye(e, this.data?.child ?? !1));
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
      const t = await Vs(this.hass, this.profile.profile_id);
      e === this.generation && (this.data = t);
    } catch (t) {
      e === this.generation && (this.errorMessage = ht(t));
    }
  }
  showOverview() {
    this.mode = "overview", this.preview = void 0, this.only = null, this.step = 0, this.errorMessage = "";
  }
  ask(e) {
    this.answers = { ...this.data?.stored?.answers }, this.only = e, this.step = 0, this.mode = "ask", this.notice = "", this.errorMessage = "", this.focusHeading = !0;
  }
  asked() {
    return Qa(this.data?.questions ?? [], this.answers, this.only);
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
      const t = await Ks(
        this.hass,
        this.profile.profile_id,
        this.answers
      );
      if (e !== this.generation) return;
      this.preview = t, this.replace = /* @__PURE__ */ new Set(), this.mode = "review", this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = ht(t));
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
      const t = await Gs(
        this.hass,
        this.profile.profile_id,
        this.preview.answers,
        [...this.replace]
      );
      if (this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: !0, composed: !0 })), e !== this.generation) return;
      this.data = t, this.showOverview(), this.notice = this.t("orientation.applied"), this.focusHeading = !0;
    } catch (t) {
      e === this.generation && (this.errorMessage = ht(t));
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
    return i === void 0 ? this.t("orientation.skipped") : e.kind === "date" ? bt(i, this.locale()) : this.wording(`orientation.a.${e.id}.${i}`);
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
      <ll-card>${je(e.questions, t.answers).map((i) => {
      const a = this.wording(`orientation.q.${i.id}`), n = nt(e.settings, i.id).filter(
        (u) => u.used_now
      ), o = i.id in t.answers;
      return r`<div class="entry">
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
        </div>`;
    })}</ll-card>
      ${this.renderSoon(
      this.settingsForLater(e.settings, e.questions, t.answers),
      (i) => r`<li>${this.describe(i, i.current)}</li>`
    )}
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
        ${bt(t.date, this.locale())} ·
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
    const t = this.data?.questions ?? [], i = (o) => nt(e.settings, o.id).filter((u) => u.used_now), a = je(t, e.answers).filter(
      (o) => i(o).length > 0
    ), n = this.settingsForLater(e.settings, t, e.answers);
    return r`
      <h1 tabindex="-1">${this.t("orientation.reviewTitle")}</h1>
      <p>${this.t("orientation.reviewBody")}</p>
      ${a.length + n.length === 0 ? r`<p>${this.t("orientation.nothing")}</p>` : l}
      ${a.map(
      (o) => r`<ll-card>
          <h2>${this.wording(`orientation.q.${o.id}`)}</h2>
          <p class="answer">${this.answerText(o, e.answers)}</p>
          <ul>
            ${i(o).map((u) => this.renderPlanned(u))}
          </ul>
        </ll-card>`
    )}
      ${this.renderSoon(n, (o) => this.renderPlanned(o))}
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
    </li>`;
  }
  /** Choices kept for functions that do not exist yet, told once instead of on every line. */
  settingsForLater(e, t, i) {
    return je(t, i).flatMap((a) => nt(e, a.id)).filter((a) => !a.used_now);
  }
  renderSoon(e, t) {
    return e.length === 0 ? l : r`<ll-card>
          <h2>${this.t("orientation.soon")}</h2>
          <p class="muted">${this.t("orientation.soonBody")}</p>
          <ul>
            ${e.map(t)}
          </ul>
        </ll-card>`;
  }
  describe(e, t) {
    return Ya(e.key, t, this.t, this.locale());
  }
};
Bt.styles = [
  Re,
  T`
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
let R = Bt;
I([
  p({ attribute: !1 })
], R.prototype, "hass");
I([
  p({ attribute: !1 })
], R.prototype, "profile");
I([
  c()
], R.prototype, "data");
I([
  c()
], R.prototype, "mode");
I([
  c()
], R.prototype, "answers");
I([
  c()
], R.prototype, "step");
I([
  c()
], R.prototype, "only");
I([
  c()
], R.prototype, "preview");
I([
  c()
], R.prototype, "replace");
I([
  c()
], R.prototype, "busy");
I([
  c()
], R.prototype, "errorMessage");
I([
  c()
], R.prototype, "notice");
globalThis.customElements !== void 0 && customElements.get("locklearn-orientation-view") === void 0 && customElements.define("locklearn-orientation-view", R);
const as = [
  { route: "home", labelKey: "nav.home", icon: "home" },
  { route: "learn", labelKey: "nav.learn", icon: "learn" },
  { route: "quiz", labelKey: "nav.review", icon: "review" },
  { route: "play", labelKey: "nav.play", icon: "play" },
  { route: "stats", labelKey: "nav.progress", icon: "progress" }
], rs = [
  { route: "quiz", labelKey: "nav.quiz" },
  { route: "exam", labelKey: "nav.exam" }
], yi = [
  { route: "learning", labelKey: "nav.learning" },
  { route: "profiles", labelKey: "nav.profiles" },
  { route: "tracks", labelKey: "nav.tracks" },
  { route: "packs", labelKey: "nav.packs" },
  { route: "sources", labelKey: "nav.sources" }
], Tr = [
  { route: "settings", labelKey: "nav.settings" }
];
function Ar(s) {
  return s.length === 0 ? [] : as;
}
function ns(s) {
  return s.length === 0 ? [] : s.some((e) => e.role === "owner") ? [...yi, ...Tr] : yi;
}
function wt(s) {
  return rs.some((e) => e.route === s) ? "quiz" : as.some((e) => e.route === s) ? s : null;
}
function Oe(s, e) {
  return e.length === 0 ? !1 : wt(s) !== null || ns(e).some((t) => t.route === s);
}
const os = ["auto", "light", "dark"], kt = "locklearn:color-scheme";
function ls(s) {
  return os.find((e) => e === s) ?? "auto";
}
function Cr() {
  try {
    return ls(globalThis.localStorage?.getItem(kt));
  } catch {
    return "auto";
  }
}
function zr(s) {
  try {
    s === "auto" ? globalThis.localStorage?.removeItem(kt) : globalThis.localStorage?.setItem(kt, s);
  } catch {
  }
}
function $i(s, e) {
  e === "auto" ? delete s.dataset.scheme : s.dataset.scheme = e;
}
function Rr(s, e) {
  return e === void 0 || e.kioskMode === !0 ? !1 : s === !0 || e.dockedSidebar === "always_hidden";
}
function Er(s) {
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
}, wi = {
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
function pt(s, e) {
  const t = Object.entries(e).map(([i, a]) => `--ll-${i}: ${a};`);
  return St(`color-scheme: ${s}; ${t.join(" ")}`);
}
const Pr = T`
  :host {
    ${pt("light", we)}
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
    --ll-press-scale: 0.98;
    --ll-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    --ll-focus-width: 3px;
  }

  @media (prefers-color-scheme: dark) {
    :host(:not([data-scheme="light"])) {
      ${pt("dark", wi)}
    }
  }

  :host([data-scheme="dark"]) {
    ${pt("dark", wi)}
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --ll-motion-fast: 0ms;
      --ll-motion-enter: 0ms;
      --ll-motion-reward: 0ms;
      --ll-press-scale: 1;
    }
  }
`;
function Mr(s) {
  return {
    mine: s.filter((e) => e.role === "owner"),
    shared: s.filter((e) => e.role !== "owner")
  };
}
function ki(s, e) {
  const t = e.personal_profile?.profile_id;
  if (t !== void 0 && s.some((a) => a.profile_id === t))
    return t;
  const i = s.find((a) => a.role === "owner");
  return i !== void 0 ? i.profile_id : s[0]?.profile_id ?? null;
}
function Nr(s) {
  if (s === void 0) return { kind: "define" };
  const e = typeof s.locklearnFrontendProtocol == "number" ? s.locklearnFrontendProtocol : null;
  return e === K ? { kind: "reuse" } : {
    kind: "reload",
    existingProtocol: e,
    frontendProtocol: K
  };
}
function Lr(s, e, t) {
  return !s && e && t;
}
var Dr = Object.defineProperty, k = (s, e, t, i) => {
  for (var a = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (a = o(e, t, a) || a);
  return a && Dr(e, t, a), a;
};
const _i = 960, xi = "locklearn-hard-reload-required";
async function Ir(s, e) {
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
const Je = class Je extends S {
  constructor() {
    super(...arguments), this.status = "loading", this.activeRoute = at(
      globalThis.location?.pathname ?? "/locklearn"
    ), this.profiles = [], this.selectedProfileId = null, this.dashboardLoading = !1, this.dashboardError = "", this.errorMessage = "", this.managementDirty = !1, this.navigationSaving = !1, this.loadFailures = 0, this.diagnosticNotice = "", this.narrow = !1, this.wide = !1, this.manageOpen = !1, this.levelTest = !1, this.sessionActive = !1, this.schemePreference = Cr(), this.online = globalThis.navigator?.onLine ?? !0, this.loadGeneration = 0, this.dashboardGeneration = 0, this.initialLoadStarted = !1, this.sizeObserver = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(([e]) => {
      this.wide = e.contentRect.width >= _i;
    }), this.handlePopState = () => {
      const e = at(globalThis.location?.pathname ?? "/locklearn"), t = Oe(e, this.profiles) ? e : "home";
      if (this.managementDirty && t !== this.activeRoute) {
        this.pendingNavigation = { kind: "route", route: t }, globalThis.history?.replaceState({}, "", Gi(this.activeRoute)), this.requestUpdate();
        return;
      }
      this.levelTest = !1, t === "home" && this.activeRoute !== "home" && this.loadDashboard(), this.activeRoute = t;
    }, this.handleBeforeUnload = (e) => {
      this.managementDirty && (e.preventDefault(), e.returnValue = "");
    }, this.selectScheme = (e) => {
      this.schemePreference = ls(e.target.value), zr(this.schemePreference), $i(this, this.schemePreference);
    }, this.handleConnectivity = () => {
      this.online = globalThis.navigator?.onLine ?? !0;
    }, this.openLevelTest = () => {
      this.selectRoute("learn"), this.levelTest = !0;
    };
  }
  connectedCallback() {
    super.connectedCallback(), Ls(), this.wide = this.getBoundingClientRect().width >= _i, this.sizeObserver?.observe(this), $i(this, this.schemePreference), globalThis.addEventListener?.("popstate", this.handlePopState), globalThis.addEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.addEventListener?.("online", this.handleConnectivity), globalThis.addEventListener?.("offline", this.handleConnectivity);
  }
  disconnectedCallback() {
    globalThis.removeEventListener?.("popstate", this.handlePopState), globalThis.removeEventListener?.("beforeunload", this.handleBeforeUnload), globalThis.removeEventListener?.("online", this.handleConnectivity), globalThis.removeEventListener?.("offline", this.handleConnectivity), this.sizeObserver?.disconnect(), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("activeRoute") && (this.sessionActive = !1);
  }
  updated(e) {
    Lr(
      this.initialLoadStarted,
      e.has("hass"),
      this.hass !== void 0
    ) && (this.initialLoadStarted = !0, this.load());
  }
  locale() {
    const e = this.hass?.locale?.language ?? this.hass?.language ?? globalThis.navigator?.language ?? "en";
    return B(e);
  }
  t(e) {
    return H(this.locale(), e);
  }
  async load() {
    if (this.hass === void 0) return;
    const e = ++this.loadGeneration;
    this.status = "loading", this.errorMessage = "";
    try {
      const { bootstrapState: t, profiles: i } = await Ir((async () => {
        const n = await Ws(this.hass), o = await ri(this.hass);
        return { bootstrapState: n, profiles: o };
      })(), 1e4);
      if (e !== this.loadGeneration) return;
      this.bootstrapState = t, this.profiles = i, this.selectedProfileId = ki(i, t);
      const a = at(globalThis.location?.pathname ?? t.panel_path);
      this.activeRoute = Oe(a, i) ? a : "home", this.status = "ready", this.loadFailures = 0, this.diagnosticNotice = "", this.loadDashboard();
    } catch (t) {
      if (e !== this.loadGeneration) return;
      if (t instanceof Ni) {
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
    if (!(!Oe(e, this.profiles) || e === this.activeRoute)) {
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
      this.activeRoute = e.route, G(e.route);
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
    if (e === void 0 || !Za(e) || this.isInviteDismissed(e.profile_id))
      return l;
    const t = e.preset === "child";
    return r`<ll-card class="invite">
      <h2>${this.t(Ye("orientation.inviteTitle", t))}</h2>
      <p>${this.t(Ye("orientation.intro", t))}</p>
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
    this.activeRoute = i, G(i);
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
        const e = await ri(this.hass), t = this.selectedProfileId;
        this.profiles = e, this.selectedProfileId = t !== null && e.some((i) => i.profile_id === t) ? t : this.bootstrapState === void 0 ? e[0]?.profile_id ?? null : ki(e, this.bootstrapState), Oe(this.activeRoute, e) || (this.activeRoute = "home", G("home")), await this.loadDashboard();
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
      const t = await ma(this.hass, this.selectedProfileId);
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
      `LockLearn frontend protocol: ${K}`,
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
              frontend protocol ${K} · backend protocol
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
    const e = Ar(this.profiles), t = e.length === 0 ? l : r`<ll-nav
          ?wide=${this.wide}
          .label=${this.t("nav.main")}
          .current=${wt(this.activeRoute) ?? ""}
          .items=${e.map((i) => ({
      id: i.route,
      label: this.t(i.labelKey),
      icon: ae[i.icon]
    }))}
          @ll-navigate=${(i) => this.selectRoute(i.detail.id)}
        ></ll-nav>`;
    return r`
      <div class="shell ${this.wide ? "wide" : "narrow"} ${this.sessionActive ? "in-session" : ""}">
        <header>
          ${Rr(this.narrow, this.hass) ? r`<button
                class="bar-button"
                aria-label=${this.t("nav.haMenu")}
                @click=${() => Er(this)}
              >
                ${ae.menu}
              </button>` : l}
          ${this.wide ? r`<div class="brand">${this.t("app.title")}</div>${t}` : l}
          ${this.renderProfileSelect()}
          <button
            class="bar-button"
            aria-haspopup="dialog"
            aria-label=${this.t("nav.manage")}
            @click=${() => this.manageOpen = !0}
          >
            ${ae.manage}${this.wide ? r`<span>${this.t("nav.manage")}</span>` : l}
          </button>
        </header>
        ${this.online ? l : r`<div class="connection-banner" role="status">${this.t("state.offline")}</div>`}
        ${this.activateUpdate === void 0 || this.sessionActive || this.managementDirty ? l : r`<div class="update-banner" role="status">
              <span>${this.t("app.updateReady")}</span>
              <ll-button @click=${this.activateUpdate}>${this.t("app.updateNow")}</ll-button>
            </div>`}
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
                        @locklearn-open-learning=${() => this.selectRoute("learning")}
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
    const e = Mr(this.profiles), t = (i, a) => i.length === 0 ? l : r`<optgroup label=${a}>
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
    return this.profiles.length === 0 || wt(this.activeRoute) !== "quiz" || this.sessionActive ? l : r`<nav class="review-modes" aria-label=${this.t("nav.reviewModes")}>
      ${rs.map((e) => this.renderRouteButton(e))}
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
        ${ns(this.profiles).map(
      (e) => r`<li>${this.renderRouteButton(e)}</li>`
    )}
      </ul>
      <label class="scheme-choice">
        <span>${this.t("scheme.label")}</span>
        <select @change=${this.selectScheme}>
          ${os.map(
      (e) => r`<option value=${e} ?selected=${e === this.schemePreference}>
                ${this.t(`scheme.${e}`)}
              </option>`
    )}
        </select>
      </label>
      ${this.hass?.signOut === void 0 ? l : r`<div class="sign-out">
            <ll-button variant="quiet" @click=${() => {
      this.hass?.signOut?.();
    }}>
              ${this.t("app.signOut")}
            </ll-button>
          </div>`}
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
Je.locklearnFrontendProtocol = K, Je.styles = T`
    ${Pr}
    ${Re}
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

    /* A new screen is a new element: it fades in by itself. */
    main > * {
      animation: screen var(--ll-motion-enter) var(--ll-ease) backwards;
    }

    @keyframes screen {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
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
let y = Je;
k([
  p({ attribute: !1 })
], y.prototype, "hass");
k([
  p({ attribute: !1 })
], y.prototype, "activateUpdate");
k([
  c()
], y.prototype, "status");
k([
  c()
], y.prototype, "activeRoute");
k([
  c()
], y.prototype, "bootstrapState");
k([
  c()
], y.prototype, "profiles");
k([
  c()
], y.prototype, "selectedProfileId");
k([
  c()
], y.prototype, "dashboard");
k([
  c()
], y.prototype, "dashboardLoading");
k([
  c()
], y.prototype, "dashboardError");
k([
  c()
], y.prototype, "errorMessage");
k([
  c()
], y.prototype, "handoffSession");
k([
  c()
], y.prototype, "managementDirty");
k([
  c()
], y.prototype, "pendingNavigation");
k([
  c()
], y.prototype, "navigationSaving");
k([
  c()
], y.prototype, "loadFailures");
k([
  c()
], y.prototype, "diagnosticNotice");
k([
  p({ type: Boolean })
], y.prototype, "narrow");
k([
  c()
], y.prototype, "wide");
k([
  c()
], y.prototype, "manageOpen");
k([
  c()
], y.prototype, "levelTest");
k([
  c()
], y.prototype, "sessionActive");
k([
  c()
], y.prototype, "schemePreference");
k([
  c()
], y.prototype, "online");
function Or(s) {
  if (typeof document > "u" || document.getElementById(xi) !== null) return;
  const e = document.createElement("div");
  e.id = xi, e.setAttribute("role", "alert"), e.style.cssText = `position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:${we.ground};color:${we.text};color-scheme:light;font-family:system-ui,sans-serif`;
  const t = document.createElement("div");
  t.style.cssText = `max-width:680px;padding:24px;border:1px solid ${we.line};border-radius:18px;background:${we.surface}`;
  const i = document.createElement("h1");
  i.textContent = "LockLearn was updated";
  const a = document.createElement("p");
  a.textContent = "An older LockLearn panel is still loaded in this browser. Perform a full browser reload before continuing.";
  const n = document.createElement("p");
  n.textContent = `loaded protocol ${s ?? "unknown"} · current protocol ${K}`;
  const o = document.createElement("button");
  o.textContent = "Reload now", o.addEventListener("click", () => globalThis.location?.reload()), t.append(i, a, n, o), e.append(t), document.body.append(e);
}
const Ur = customElements.get(
  "locklearn-panel"
), mt = Nr(Ur);
mt.kind === "define" ? customElements.define("locklearn-panel", y) : mt.kind === "reload" && Or(mt.existingProtocol);
export {
  y as LockLearnPanel
};
