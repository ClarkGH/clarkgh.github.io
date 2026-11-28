// src/audio.ts
var e = [{
	frequency: 880,
	offset: 0
}, {
	frequency: 1318.5,
	offset: .2
}], t = .35, n = .15, r = class r {
	#e = null;
	#t = [];
	static get supported() {
		return typeof AudioContext == "function";
	}
	unlock() {
		if (r.supported) {
			try {
				this.#e ??= new AudioContext();
			} catch {
				return;
			}
			this.#e.state === "suspended" && this.#e.resume().catch(() => {});
		}
	}
	schedule(r) {
		let i = this.#e;
		if (!i) return;
		this.cancel();
		let a = i.currentTime + Math.max(0, (r - performance.now()) / 1e3);
		for (let { frequency: r, offset: o } of e) {
			let e = i.createOscillator(), s = i.createGain(), c = a + o;
			e.type = "triangle", e.frequency.value = r, s.gain.setValueAtTime(0, c), s.gain.linearRampToValueAtTime(n, c + .01), s.gain.exponentialRampToValueAtTime(1e-4, c + t), e.connect(s).connect(i.destination), e.start(c), e.stop(c + t + .02), e.onended = () => {
				this.#t = this.#t.filter((t) => t !== e);
			}, this.#t.push(e);
		}
	}
	cancel() {
		for (let e of this.#t) e.onended = null, e.stop(), e.disconnect();
		this.#t = [];
	}
}, i = { kind: "keep" }, a = { kind: "cancel" };
function o(e, t, n) {
	return t.status === "running" ? e.status === "running" && e.endsAt === t.endsAt ? i : {
		kind: "schedule",
		at: t.endsAt
	} : t.status === "done" ? e.status === "running" ? e.endsAt <= n ? i : {
		kind: "schedule",
		at: n
	} : i : e.status === "running" || e.status === "done" ? a : i;
}
// src/timer.ts
var s = 86399;
function c(e, t) {
	if (!Number.isInteger(e) || e < 0 || e > 86399) throw RangeError(`${t} must be whole seconds from 0 to ${s}, got ${e}`);
}
function l(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function u(e) {
	return c(e, "duration"), {
		status: "idle",
		duration: e
	};
}
function d(e, t) {
	return Math.max(0, Math.round(e - t));
}
function f(e, t) {
	switch (e.status) {
		case "idle": return e.duration;
		case "paused": return Math.ceil(e.remainingMs / 1e3);
		case "done": return 0;
		case "running": return Math.ceil(d(e.endsAt, t) / 1e3);
	}
}
function p(e, t) {
	return e.status === "running" && f(e, t) === 0 ? {
		status: "done",
		duration: e.duration
	} : e;
}
function m(e, t) {
	if (e.status === "running") return e;
	let n = e.status === "paused" ? e.remainingMs : e.duration * 1e3;
	return n === 0 ? e : {
		status: "running",
		duration: e.duration,
		endsAt: t + n
	};
}
function h(e, t) {
	if (e.status !== "running") return e;
	let n = d(e.endsAt, t);
	return n === 0 ? {
		status: "done",
		duration: e.duration
	} : {
		status: "paused",
		duration: e.duration,
		remainingMs: n
	};
}
function g(e) {
	return e.status === "idle" ? e : {
		status: "idle",
		duration: e.duration
	};
}
function _(e, t, n) {
	if (!Number.isInteger(t)) throw RangeError(`deltaSeconds must be a whole number, got ${t}`);
	let r = f(e, n), i = l(r + t, 0, s);
	if (i === r) return e;
	if (e.status === "idle" || e.status === "done") return {
		status: "idle",
		duration: i
	};
	let a = i - r, o = l(e.duration + a, i, s);
	return i === 0 ? {
		status: "done",
		duration: o
	} : e.status === "paused" ? {
		status: "paused",
		duration: o,
		remainingMs: e.remainingMs + a * 1e3
	} : {
		status: "running",
		duration: o,
		endsAt: e.endsAt + a * 1e3
	};
}
// src/format.ts
function v(e) {
	return c(e, "total"), {
		hours: Math.floor(e / 3600),
		minutes: Math.floor(e % 3600 / 60),
		seconds: e % 60
	};
}
function y(e) {
	return String(e).padStart(2, "0");
}
function b(e) {
	let { hours: t, minutes: n, seconds: r } = v(e), i = e < 60, a = "minutes";
	return t >= 10 ? a = "long-hours" : t >= 1 && (a = "hours"), {
		lead: t ? `${t}:${y(n)}` : String(n),
		seconds: i ? String(r) : y(r),
		lastMinute: i,
		size: a,
		captionLead: t ? "hr : min : " : "min : "
	};
}
function x(e, t) {
	return `${e} ${t}${e === 1 ? "" : "s"}`;
}
function S(e) {
	let { hours: t, minutes: n, seconds: r } = v(e), i = [];
	return t && i.push(x(t, "hour")), n && i.push(x(n, "minute")), (r || i.length === 0) && i.push(x(r, "second")), i.join(", ");
}
function C(e) {
	return c(e, "duration"), e === 0 ? "Time's up." : `Time's up, after ${S(e)}.`;
}
function w(e, t) {
	if (c(e, "remaining"), c(t, "duration"), e > t) throw RangeError(`remaining (${e}) can't be more than duration (${t})`);
	let n = e % 60, r = n / 60;
	return e > 0 && n === 0 && (r = 1), {
		seconds: r,
		overall: t === 0 ? 0 : e / t
	};
}
// src/themes.ts
var T = [
	"bg",
	"ink",
	"accent",
	"on-accent",
	"muted",
	"track",
	"line",
	"focus"
], E = {
	bg: "#000000",
	ink: "#e6ffff",
	accent: "#6fc3df",
	"on-accent": "#000000",
	muted: "#8fa9b8",
	track: "#0c141f",
	line: "#4f7d8c",
	focus: "#e6ffff"
}, D = `
:host {
  ${T.map((e) => `--_${e}: var(--cycle-timer-${e}, ${E[e]});`).join("\n  ")}
  --_font: var(--cycle-timer-font, "Tr2n", system-ui, sans-serif);
  --_ui-font: var(--cycle-timer-ui-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);

  display: block;
  max-width: 440px;
  container-type: inline-size;
}

[hidden] { display: none !important; }

.vh {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

.timer {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 32px 20px;
  border-radius: 16px;
  background: var(--_bg);
  color: var(--_ink);
  font-family: var(--_ui-font);
}

.title {
  margin: 0;
  font: 400 clamp(24px, 7.7cqi, 34px)/1 var(--_font);
  letter-spacing: 0.04em;
  color: var(--_accent);
  text-align: center;
}

/* Rings */
.dial {
  position: relative;
  width: min(340px, 100%);
  aspect-ratio: 1;
  container-type: inline-size;
}
.dial svg { display: block; width: 100%; height: 100%; }
.track { stroke: var(--_track); }
.arc-seconds { stroke: var(--_accent); }
.arc-overall { stroke: var(--_ink); }

/* Readout, centered in the inner ring's 196/340 hole */
.readout {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.35cqi;
}
.digits {
  display: flex;
  align-items: baseline;
  font-family: var(--_font);
  line-height: 1;
  color: var(--_accent);
}
/* Fixed-width boxes, so the readout doesn't shift as digits change. */
.d { display: inline-block; width: 0.76em; text-align: center; }
.c { display: inline-block; width: 0.22em; text-align: center; }

.big { font-size: 18.82cqi; }
.colon, .secs { font-size: 8.24cqi; }
[data-size="hours"] .big { font-size: 14.12cqi; }
[data-size="hours"] .colon, [data-size="hours"] .secs { font-size: 6.47cqi; }
[data-size="long-hours"] .big { font-size: 11.76cqi; }
[data-size="long-hours"] .colon, [data-size="long-hours"] .secs { font-size: 5.29cqi; }

.caption {
  display: flex;
  font: 600 clamp(11px, 3.82cqi, 13px)/1.2 var(--_ui-font);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--_muted);
}

/* The last-minute collapse: everything but the seconds folds away, and the
   seconds grow to full size. Size changes at the hour boundary animate too. */
.lead {
  display: inline-block;
  overflow: hidden;
  white-space: pre;
  max-width: 65cqi;
  opacity: 1;
}
[data-last-minute] .lead { max-width: 0; opacity: 0; }
[data-last-minute] .secs { font-size: 18.82cqi; }

/* Transitions switch on only after the first frames (data-animate), so
   nothing animates into place on load. Firefox resolves cqi late and would
   otherwise shrink the readout from ~2x size, and the rings would sweep in
   from empty. */
[data-animate] .arc { transition: stroke-dashoffset 0.25s linear; }
[data-animate] .lead {
  transition: max-width 0.45s ease, opacity 0.3s ease, font-size 0.45s ease;
}
[data-animate] .secs { transition: font-size 0.45s ease; }

@media (prefers-reduced-motion: reduce) {
  [data-animate] .arc, [data-animate] .lead, [data-animate] .secs {
    transition: none;
  }
}

.status {
  margin: 0;
  font: 600 15px/1.3 var(--_ui-font);
  text-align: center;
}

/* Buttons. Nothing here wraps: each row has a fixed shape on each side of
   the one 400px breakpoint, so the timer's height depends only on its width
   and a page can reserve the space before the script loads. */
.controls {
  display: flex;
  gap: 12px;
  width: 100%;
}
.controls button { flex: 1 1 0; min-width: 0; padding: 0 12px; }
.controls .primary { flex-grow: 1.4; }
.adjust {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  width: 100%;
}
@container (max-width: 400px) {
  .controls { flex-direction: column; }
  .controls button { flex: none; }
  .adjust { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

button {
  box-sizing: border-box;
  min-width: 48px;
  min-height: 48px;
  padding: 0 16px;
  border: 2px solid var(--_line);
  border-radius: 8px;
  background: transparent;
  color: var(--_ink);
  font: 600 16px/1 var(--_ui-font);
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
}
button:hover { border-color: var(--_accent); }
.adjust button { padding: 0 8px; }
.primary {
  border-color: var(--_accent);
  background: var(--_accent);
  color: var(--_on-accent);
}
.primary:hover { border-color: var(--_ink); }
button span { display: inline-flex; }
button[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
button[aria-disabled="true"]:hover { border-color: var(--_line); }
.primary[aria-disabled="true"]:hover { border-color: var(--_accent); }

:focus-visible { outline: 3px solid var(--_focus); outline-offset: 3px; }

/* Windows High Contrast and other forced-color modes: the browser replaces
   page colors with the user's, so name system colors explicitly where ours
   would be lost. */
@media (forced-colors: active) {
  .dial svg { forced-color-adjust: none; }
  /* A thin outline, not a band: the user's palette may make the track and
     the arc equally dark, so thickness tells them apart. */
  .track { stroke: CanvasText; stroke-width: 2px; }
  .arc-seconds { stroke: Highlight; }
  .arc-overall { stroke: CanvasText; }
  button, .primary { border-color: ButtonText; }
  button[aria-disabled="true"] {
    opacity: 1;
    color: GrayText;
    border-color: GrayText;
  }
  :focus-visible { outline-color: Highlight; }
}
`, O = "cycle-timer", k = 1800, A = {
	idle: "Start",
	running: "Pause",
	paused: "Resume",
	done: "Restart"
}, j = {
	idle: "Ready",
	running: "Running",
	paused: "Paused",
	done: "Time's up"
}, M = [
	["− 1 hr", -3600],
	["− 1 min", -60],
	["+ 1 min", 60],
	["+ 1 hr", 3600]
], N = (e, t) => `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${t ? "fill=\"currentColor\"" : "fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\""}>${e}</svg>`, P = N("<path d=\"M4 12a8 8 0 1 0 2.34-5.66\"></path><path d=\"M4 4v5h5\"></path>", !1), F = N("<path d=\"M7 5l12 7-12 7z\"></path>", !0), I = N("<rect x=\"6\" y=\"5\" width=\"4\" height=\"14\"></rect><rect x=\"14\" y=\"5\" width=\"4\" height=\"14\"></rect>", !0), L = "<path d=\"M3 9v6h4l5 4V5L7 9z\"></path>", R = N(`${L}<path d="M16 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 6a8.5 8.5 0 0 1 0 12"></path>`, !1), z = N(`${L}<path d="M16 9l5 6"></path><path d="M21 9l-5 6"></path>`, !1), B = {
	seconds: {
		r: 146,
		width: 36
	},
	overall: {
		r: 104,
		width: 12
	}
}, V = (e) => 2 * Math.PI * e, H = (e, { r: t, width: n }) => {
	let r = V(t).toFixed(2), i = (e, r = "") => `<circle class="${e}" cx="170" cy="170" r="${t}" fill="none" stroke-width="${n}"${r}></circle>`;
	return i("track") + i(`arc arc-${e}`, ` stroke-dasharray="${r}" stroke-dashoffset="${r}" transform="rotate(-90 170 170)" data-ring="${e}"`);
}, U = document.createElement("template");
U.innerHTML = `
<div class="timer" role="group" aria-labelledby="title" data-ref="timer">
  <p class="title" id="title">Cycle Timer</p>
  <div class="dial">
    <svg viewBox="0 0 340 340" aria-hidden="true" focusable="false">
      ${H("seconds", B.seconds)}
      ${H("overall", B.overall)}
    </svg>
    <div class="readout" role="timer" aria-atomic="true" data-ref="readout">
      <span class="vh" data-ref="spoken"></span>
      <span class="digits" aria-hidden="true"><span class="lead big" data-ref="lead"></span><span class="lead colon">:</span><span class="secs" data-ref="secs"></span></span>
      <span class="caption" aria-hidden="true"><span class="lead" data-ref="captionLead"></span>sec</span>
    </div>
  </div>
  <p class="status" data-ref="status"></p>
  <div class="controls">
    <button type="button" data-action="reset">${P}Reset</button>
    <button type="button" class="primary" data-action="toggle" data-ref="primary"><span data-ref="playIcon">${F}</span><span data-ref="pauseIcon">${I}</span><span data-ref="primaryLabel"></span></button>
    <button type="button" data-action="sound" data-ref="sound" aria-pressed="true"><span data-ref="soundOnIcon">${R}</span><span data-ref="soundOffIcon">${z}</span>Sound</button>
  </div>
  <div class="adjust" role="group" aria-label="Adjust time">
    ${M.map(([e, t]) => `<button type="button" data-action="adjust" data-delta="${t}">${e}</button>`).join("")}
  </div>
  <p class="vh" role="status" data-ref="announce"></p>
</div>`;
var W;
function G() {
	if (W !== void 0) return W;
	try {
		W = new CSSStyleSheet(), W.replaceSync(D);
	} catch {
		W = null;
	}
	return W;
}
var K = [
	"readout",
	"spoken",
	"lead",
	"secs",
	"captionLead",
	"status",
	"primary",
	"playIcon",
	"pauseIcon",
	"primaryLabel",
	"announce",
	"timer",
	"sound",
	"soundOnIcon",
	"soundOffIcon"
];
function q(e) {
	if (e === null) return k;
	let t = e.trim();
	return /^\d+$/.test(t) && Number(t) <= 86399 ? Number(t) : (console.warn(`<${O}>: duration must be whole seconds from 0 to ${s}, got "${e}". Using ${k}.`), k);
}
var J = class extends HTMLElement {
	static observedAttributes = ["duration"];
	#e = u(k);
	#t;
	#n = 0;
	#r = new r();
	#i = !0;
	#a;
	#o;
	#s;
	constructor() {
		super();
		let e = this.attachShadow({ mode: "open" });
		e.append(U.content.cloneNode(!0));
		let t = G();
		t && (e.adoptedStyleSheets = [t]);
		let n = {};
		for (let t of K) {
			let r = e.querySelector(`[data-ref="${t}"]`);
			if (!r) throw Error(`<${O}>: template is missing "${t}"`);
			n[t] = r;
		}
		this.#a = n, this.#a.sound.hidden = !r.supported, this.#o = [...e.querySelectorAll("[data-action=\"adjust\"]")];
		let i = (t) => {
			let n = e.querySelector(`[data-ring="${t}"]`);
			if (!n) throw Error(`<${O}>: template is missing ring "${t}"`);
			return n;
		};
		this.#s = {
			seconds: i("seconds"),
			overall: i("overall")
		}, e.addEventListener("click", this.#d);
	}
	connectedCallback() {
		document.addEventListener("visibilitychange", this.#f), this.#g(), this.#h(), this.#c();
		let e = this.#e;
		this.#i && e.status === "running" && this.#r.schedule(e.endsAt);
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.#f), this.#m(), this.#r.cancel(), cancelAnimationFrame(this.#n), this.#a.timer.removeAttribute("data-animate");
	}
	#c() {
		this.#n = requestAnimationFrame(() => {
			this.#n = requestAnimationFrame(() => {
				this.#a.timer.setAttribute("data-animate", "");
			});
		});
	}
	attributeChangedCallback(e, t, n) {
		e === "duration" && this.#l(u(q(n)));
	}
	#l(e) {
		if (e === this.#e) return;
		let t = this.#e;
		if (this.#e = e, e.status === "done" && t.status !== "done" ? this.#a.announce.textContent = C(e.duration) : e.status !== "done" && (this.#a.announce.textContent = ""), this.#i) {
			let n = o(t, e, performance.now());
			n.kind === "schedule" && this.#r.schedule(n.at), n.kind === "cancel" && this.#r.cancel();
		}
		this.#g(), this.#h();
	}
	#u() {
		this.#i = !this.#i;
		let e = this.#e;
		this.#i ? e.status === "running" && (this.#r.unlock(), this.#r.schedule(e.endsAt)) : this.#r.cancel(), this.#g();
	}
	#d = (e) => {
		let t = e.target;
		if (!(t instanceof Element)) return;
		let n = t.closest("button");
		if (!n || n.getAttribute("aria-disabled") === "true") return;
		let r = this.#e, i = performance.now();
		switch (n.dataset.action) {
			case "toggle":
				r.status === "running" ? this.#l(h(r, i)) : (this.#i && this.#r.unlock(), this.#l(m(r, i)));
				break;
			case "sound":
				this.#u();
				break;
			case "reset":
				this.#l(g(r));
				break;
			case "adjust": this.#l(_(r, Number(n.dataset.delta), i));
		}
	};
	#f = () => {
		document.visibilityState === "visible" && this.#p();
	};
	#p = () => {
		this.#t = void 0;
		let e = p(this.#e, performance.now());
		e === this.#e ? (this.#g(), this.#h()) : this.#l(e);
	};
	#m() {
		clearTimeout(this.#t), this.#t = void 0;
	}
	#h() {
		this.#m();
		let e = this.#e;
		if (e.status !== "running" || !this.isConnected) return;
		let t = ((e.endsAt - performance.now()) % 1e3 + 1e3) % 1e3 || 1e3;
		this.#t = setTimeout(this.#p, t + 1);
	}
	#g() {
		let e = this.#e, t = this.#a, n = f(e, performance.now()), r = b(n);
		Y(t.lead, r.lead), Y(t.secs, r.seconds), t.captionLead.textContent = r.captionLead, t.readout.dataset.size = r.size, t.readout.toggleAttribute("data-last-minute", r.lastMinute);
		let i = w(n, e.duration);
		for (let e of ["seconds", "overall"]) {
			let t = V(B[e].r) * (1 - i[e]);
			this.#s[e].setAttribute("stroke-dashoffset", t.toFixed(2));
		}
		t.spoken.textContent = `${S(n)} remaining` + (e.status === "paused" ? ", paused" : ""), t.status.textContent = j[e.status];
		let a = e.status === "running";
		t.primaryLabel.textContent = A[e.status], t.playIcon.hidden = a, t.pauseIcon.hidden = !a, t.sound.setAttribute("aria-pressed", String(this.#i)), t.soundOnIcon.hidden = !this.#i, t.soundOffIcon.hidden = this.#i;
		let o = e.status === "done" ? e.duration === 0 : n === 0;
		X(t.primary, !a && o);
		for (let e of this.#o) X(e, Number(e.dataset.delta) < 0 ? n === 0 : n >= s);
	}
};
function Y(e, t) {
	for ([...t].forEach((t, n) => {
		let r = e.children.item(n);
		r || (r = document.createElement("span"), e.append(r)), r.textContent !== t && (r.textContent = t), r.className = t === ":" ? "c" : "d";
	}); e.children.length > t.length;) e.lastElementChild?.remove();
}
function X(e, t) {
	e.setAttribute("aria-disabled", String(t));
}
customElements.get("cycle-timer") || customElements.define(O, J);
export { J as CycleTimer, O as TAG };
