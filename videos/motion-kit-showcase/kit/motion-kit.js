/* Motion Kit — deterministic motion and editing helpers for HyperFrames + GSAP.
 *
 *   <link rel="stylesheet" href="kit/motion-kit.css">
 *   <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
 *   <script src="kit/motion-kit.js"></script>
 *   const tl = gsap.timeline({ paused: true });
 *   const mk = MK.create(tl, { root: "#root", duration: 24 });
 *   mk.text.slam("#title", 0.3);
 *
 * Rules the kit keeps so renders stay reproducible:
 *   - every effect is placed on the one paused timeline at an absolute time;
 *   - randomness comes from MK.rng(seed), never Math.random();
 *   - entrances use fromTo (hidden from frame 0), exits use to().
 * See kit/README.md for the full reference.
 */
(function (global) {
  "use strict";
  var gsap = global.gsap;
  if (!gsap) throw new Error("motion-kit: load GSAP before motion-kit.js");

  // ---------- pure utilities ----------
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(i, j, seed) {
    return rng((seed || 1) * 7919 + i * 104729 + j * 1299709)();
  }
  /** Beat grid: MK.grid(120).beat(4) -> seconds of the 5th beat. */
  function grid(bpm, offset, beatsPerBar) {
    var step = 60 / bpm, off = offset || 0, per = beatsPerBar || 4;
    return {
      step: step,
      beat: function (n) { return off + n * step; },
      bar: function (n) { return off + n * per * step; },
      snap: function (t) { return off + Math.round((t - off) / step) * step; },
    };
  }
  /** Piecewise-linear ease through [[x, y], ...] points, x and y in 0..1. */
  function curve(points) {
    var pts = points.slice().sort(function (a, b) { return a[0] - b[0]; });
    return function (p) {
      if (p <= pts[0][0]) return pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        if (p <= pts[i][0]) {
          var a = pts[i - 1], b = pts[i], w = b[0] - a[0];
          return w === 0 ? b[1] : a[1] + (b[1] - a[1]) * ((p - a[0]) / w);
        }
      }
      return pts[pts.length - 1][1];
    };
  }
  /** Speed ramp ease from [[shareOfScreenTime, speed], ...], e.g. [[.3,1],[.4,.2],[.3,1]]. */
  function ramp(segments) {
    var pts = [[0, 0]], x = 0, y = 0, total = 0;
    segments.forEach(function (s) { total += s[0] * s[1]; });
    segments.forEach(function (s) { x += s[0]; y += (s[0] * s[1]) / total; pts.push([x, y]); });
    var xmax = x;
    return curve(pts.map(function (p) { return [p[0] / xmax, p[1]]; }));
  }
  function make(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function els(target) {
    if (!target) return [];
    if (typeof target === "string") return Array.prototype.slice.call(document.querySelectorAll(target));
    if (target.nodeType) return [target];
    return Array.prototype.slice.call(target);
  }
  function one(target) { return els(target)[0]; }
  /** Box of el in the untransformed pixel space of ancestor. */
  function rectOf(el, ancestor) {
    var x = 0, y = 0, n = el;
    while (n && n !== ancestor) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }
  function def(v, d) { return v === undefined ? d : v; }

  // ---------- text splitting ----------
  function split(target, opts) {
    var by = (opts && opts.by) || "chars", mask = !!(opts && opts.mask), out = [];
    els(target).forEach(function (node) {
      var key = by + (mask ? "+m" : "");
      if (node.__mk && node.__mk.key === key) { out = out.concat(node.__mk.units); return; }
      var units = [];
      if (by === "lines") {
        var parts = node.innerHTML.split(/<br\s*\/?>/i);
        node.innerHTML = "";
        parts.forEach(function (html) {
          var holder = mask ? make("span", "mk-l mk-mask", node) : node;
          var line = make("span", "mk-l", holder);
          line.innerHTML = html;
          units.push(line);
        });
      } else {
        var text = node.textContent;
        node.setAttribute("aria-label", text);
        node.textContent = "";
        text.trim().split(/\s+/).forEach(function (word, i) {
          if (i) node.appendChild(document.createTextNode(" "));
          var holder = mask ? make("span", "mk-mask", node) : node;
          var w = make("span", "mk-w", holder);
          if (by === "words") { w.textContent = word; units.push(w); return; }
          Array.from(word).forEach(function (ch) {
            var c = make("span", "mk-c", w);
            c.textContent = ch;
            units.push(c);
          });
        });
      }
      node.__mk = { key: key, units: units };
      out = out.concat(units);
    });
    return out;
  }

  // ---------- the kit, bound to one timeline ----------
  function create(tl, options) {
    var o = options || {};
    var root = one(o.root || "[data-composition-id]");
    var W = o.width || Number(root.getAttribute("data-width")) || 1920;
    var H = o.height || Number(root.getAttribute("data-height")) || 1080;
    var D = o.duration || Number(root.getAttribute("data-duration")) || 10;
    var overlay = make("div", "mk-overlay", root);
    overlay.setAttribute("data-layout-ignore", "");

    /** Run fn(progress 0..1) across [t, t + dur]. Base for effects GSAP cannot tween directly. */
    function drive(t, dur, fn, ease, init) {
      var p = { v: 0 };
      if (init !== false) fn(0);
      tl.fromTo(p, { v: 0 }, { v: 1, duration: dur, ease: ease || "none", immediateRender: false, onUpdate: function () { fn(p.v); } }, t);
      return t + dur;
    }
    function end(t, dur, n, stagger) { return t + dur + Math.max(0, n - 1) * (stagger || 0); }

    // ----- text -----
    var text = {
      /** Characters (or words) drop in with a small alternating rotation. */
      slam: function (target, t, a) {
        a = a || {};
        var u = split(target, { by: a.by || "chars" }), dur = def(a.dur, 0.5), st = def(a.stagger, 0.03), rot = def(a.rot, 8);
        tl.fromTo(u, { opacity: 0, y: def(a.y, 90), scale: def(a.scale, 1.15), rotation: function (i) { return (i % 2 ? 1 : -1) * rot; } },
          { opacity: 1, y: 0, scale: 1, rotation: 0, duration: dur, stagger: st, ease: a.ease || "back.out(1.8)" }, t);
        return end(t, dur, u.length, st);
      },
      /** Words (or chars / <br> lines) rise out of a mask. */
      rise: function (target, t, a) {
        a = a || {};
        var u = split(target, { by: a.by || "words", mask: true }), dur = def(a.dur, 0.6), st = def(a.stagger, 0.06);
        tl.fromTo(u, { yPercent: 115 }, { yPercent: 0, duration: dur, stagger: st, ease: a.ease || "power4.out" }, t);
        return end(t, dur, u.length, st);
      },
      fadeUp: function (target, t, a) {
        a = a || {};
        var u = els(target), dur = def(a.dur, 0.45), st = def(a.stagger, 0.08);
        tl.fromTo(u, { opacity: 0, y: def(a.y, 30), filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: dur, stagger: st, ease: a.ease || "power3.out" }, t);
        return end(t, dur, u.length, st);
      },
      /** Types the text at cps characters per second. caret: true adds a caret and lets the line grow. */
      typewriter: function (target, t, a) {
        a = a || {};
        var node = one(target), cps = def(a.cps, 30), reflow = def(a.reflow, !!a.caret);
        var chars = Array.from(node.textContent);
        node.setAttribute("aria-label", node.textContent);
        node.textContent = "";
        var spans = chars.map(function (ch) {
          var s = make("span", "mk-c", node);
          s.textContent = ch;
          s.style.whiteSpace = "pre";
          return s;
        });
        var hidden = reflow ? { display: "none" } : { opacity: 0 }, shown = reflow ? { display: "inline-block" } : { opacity: 1 };
        gsap.set(spans, hidden);
        spans.forEach(function (s, i) { tl.set(s, shown, t + i / cps); });
        var done = t + spans.length / cps;
        if (a.caret) {
          var caret = make("span", "mk-caret", node);
          gsap.set(caret, { opacity: 0 });
          tl.set(caret, { opacity: 1 }, t);
          tl.set(caret, { opacity: 0 }, done + def(a.caretHold, 0.6));
        }
        return done;
      },
      /** Counts from `from` to `to`. Options: decimals, prefix, suffix, sep. */
      countUp: function (target, t, a) {
        a = a || {};
        var node = one(target), from = def(a.from, 0), to = def(a.to, 100), dec = def(a.decimals, 0), sep = def(a.sep, ",");
        function fmt(v) {
          var s = v.toFixed(dec).split(".");
          s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep);
          return (a.prefix || "") + s.join(".") + (a.suffix || "");
        }
        return drive(t, def(a.dur, 1), function (p) { node.textContent = fmt(from + (to - from) * p); }, a.ease || "power2.out");
      },
      /** Resolves left to right out of seeded random glyphs. Best with a monospace or tabular face. */
      scramble: function (target, t, a) {
        a = a || {};
        var node = one(target), fin = node.textContent, dur = def(a.dur, 0.8), seed = def(a.seed, 1);
        var glyphs = a.chars || "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&", steps = Math.max(1, Math.round(dur * def(a.fps, 20)));
        node.setAttribute("aria-label", fin);
        tl.fromTo(node, { opacity: 0 }, { opacity: 1, duration: 0.15 }, t);
        return drive(t, dur, function (p) {
          if (p >= 1) { node.textContent = fin; return; }
          var n = Math.floor(p * fin.length), k = Math.floor(p * steps), s = fin.slice(0, n);
          for (var i = n; i < fin.length; i++) s += fin[i] === " " ? " " : glyphs[Math.floor(hash(i, k, seed) * glyphs.length)];
          node.textContent = s;
        }, "none", false);
      },
      /** Marker sweep behind inline text. */
      highlight: function (target, t, a) {
        a = a || {};
        var u = els(target), dur = def(a.dur, 0.5), size = def(a.size, "38%");
        u.forEach(function (n) { n.classList.add("mk-hl"); if (a.color) n.style.setProperty("--mk-hl", a.color); });
        tl.fromTo(u, { backgroundSize: "0% " + size }, { backgroundSize: "100% " + size, duration: dur, ease: a.ease || "power2.inOut" }, t);
        return t + dur;
      },
      out: function (target, t, a) {
        a = a || {};
        var u = els(target), dur = def(a.dur, 0.35), st = def(a.stagger, 0.04);
        tl.to(u, { opacity: 0, y: def(a.y, -40), filter: "blur(10px)", duration: dur, stagger: st, ease: a.ease || "power2.in" }, t);
        return end(t, dur, u.length, st);
      },
    };

    // ----- SVG paths -----
    function draw(target, t, dur, a) {
      a = a || {};
      els(target).forEach(function (p, i) {
        var len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, visibility: "hidden" });
        var at = t + i * def(a.stagger, 0);
        tl.set(p, { visibility: "visible" }, at);
        tl.to(p, { strokeDashoffset: 0, duration: dur, ease: a.ease || "power2.inOut" }, at);
      });
      return t + dur;
    }
    /** Moves el along an SVG path whose user units match el's parent pixels. */
    function follow(target, path, t, dur, a) {
      a = a || {};
      var node = one(target), p = one(path), len = p.getTotalLength();
      return drive(t, dur, function (v) {
        var pt = p.getPointAtLength(v * len), vars = { x: pt.x + def(a.dx, 0), y: pt.y + def(a.dy, 0) };
        if (a.rotate) {
          var q = p.getPointAtLength(Math.min(len, v * len + 1)), r = p.getPointAtLength(Math.max(0, v * len - 1));
          vars.rotation = (Math.atan2(q.y - r.y, q.x - r.x) * 180) / Math.PI;
        }
        gsap.set(node, vars);
      }, a.ease || "power1.inOut");
    }

    // ----- camera -----
    /** Virtual camera over a stage of w x h pixels shown in a viewport of vw x vh. */
    function camera(stageTarget, a) {
      a = a || {};
      var stage = one(stageTarget), w = a.w || W, h = a.h || H, vw = a.vw || w, vh = a.vh || h, base = vw / w;
      gsap.set(stage, { transformOrigin: "0 0", scale: base, x: 0, y: 0 });
      function to(t, v) {
        var s = base * def(v.zoom, 1);
        var x = vw / 2 - def(v.x, w / 2) * s, y = vh / 2 - def(v.y, h / 2) * s;
        if (v.clamp !== false) { x = Math.min(0, Math.max(vw - w * s, x)); y = Math.min(0, Math.max(vh - h * s, y)); }
        tl.to(stage, { scale: s, x: x, y: y, duration: def(v.dur, 1), ease: v.ease || "power3.inOut" }, t);
        return t + def(v.dur, 1);
      }
      return {
        to: to,
        /** Frames an element of the stage, with padding. */
        focus: function (t, target, v) {
          v = v || {};
          var r = rectOf(one(target), stage), pad = def(v.pad, 80);
          var zoom = Math.min(def(v.maxZoom, 3), vw / base / (r.w + 2 * pad), vh / base / (r.h + 2 * pad));
          return to(t, { x: r.x + r.w / 2, y: r.y + r.h / 2, zoom: Math.max(1, zoom), dur: v.dur, ease: v.ease });
        },
        reset: function (t, v) { v = v || {}; return to(t, { zoom: 1, dur: v.dur, ease: v.ease }); },
      };
    }
    /** Seeded decaying shake. Put it on a wrapper that has no other x/y tween. */
    function shake(target, t, a) {
      a = a || {};
      var node = els(target), amp = def(a.amp, 14), dur = def(a.dur, 0.5), n = Math.max(2, Math.round(dur * def(a.freq, 30))), r = rng(def(a.seed, 1)), step = dur / n;
      for (var i = 0; i < n; i++) {
        var k = i === n - 1 ? 0 : amp * (1 - i / n);
        tl.to(node, { x: (r() * 2 - 1) * k, y: (r() * 2 - 1) * k, rotation: (r() * 2 - 1) * k * def(a.rot, 0.02), duration: step, ease: "none" }, t + i * step);
      }
      return t + dur;
    }
    function kenBurns(target, t, dur, a) {
      a = a || {};
      var f = a.from || {}, e = a.to || {};
      tl.fromTo(els(target), { scale: def(f.scale, 1), x: def(f.x, 0), y: def(f.y, 0) }, { scale: def(e.scale, 1.12), x: def(e.x, 0), y: def(e.y, 0), duration: dur, ease: a.ease || "none" }, t);
      return t + dur;
    }
    /** layers: [[target, depth], ...]; each moves by (x, y) * depth. */
    function parallax(layers, t, a) {
      a = a || {};
      layers.forEach(function (l) {
        tl.to(els(l[0]), { x: "+=" + def(a.x, 0) * l[1], y: "+=" + def(a.y, 0) * l[1], duration: def(a.dur, 2), ease: a.ease || "none" }, t);
      });
      return t + def(a.dur, 2);
    }
    function tiltIn(target, t, a) {
      a = a || {};
      var dur = def(a.dur, 0.7);
      tl.fromTo(els(target), { opacity: 0, y: def(a.y, 160), scale: def(a.scale, 0.92), rotationX: def(a.rotX, 14), rotationY: def(a.rotY, 0), transformPerspective: 1600 },
        { opacity: 1, y: 0, scale: 1, rotationX: 0, rotationY: 0, duration: dur, ease: a.ease || "power3.out" }, t);
      return t + dur;
    }

    // ----- transitions: (from, to, t, opts). `to` must already be on screen at t, `from` until t + dur. -----
    var DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    function cut(from, to, t) {
      if (to) { gsap.set(to, { opacity: 0 }); tl.set(to, { opacity: 1 }, t); }
      if (from) tl.set(from, { opacity: 0 }, t);
    }
    var transition = {
      cut: function (from, to, t) { cut(one(from), one(to), t); return t; },
      fade: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.5);
        tl.fromTo(els(to), { opacity: 0 }, { opacity: 1, duration: dur, ease: a.ease || "power1.inOut" }, t);
        return t + dur;
      },
      blur: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.6), b = "blur(" + def(a.amount, 20) + "px)";
        tl.to(els(from), { opacity: 0, filter: b, duration: dur, ease: "power2.in" }, t);
        tl.fromTo(els(to), { opacity: 0, filter: b }, { opacity: 1, filter: "blur(0px)", duration: dur, ease: "power2.out" }, t);
        return t + dur;
      },
      /** Both scenes travel. dir is where the content moves to. */
      push: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.6), d = DIR[a.dir || "left"], ease = a.ease || "power3.inOut";
        tl.to(els(from), { x: d[0] * W, y: d[1] * H, duration: dur, ease: ease }, t);
        tl.fromTo(els(to), { x: -d[0] * W, y: -d[1] * H }, { x: 0, y: 0, duration: dur, ease: ease }, t);
        return t + dur;
      },
      /** The new scene slides over the old one. */
      slide: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.6), d = DIR[a.dir || "left"];
        tl.fromTo(els(to), { x: -d[0] * W, y: -d[1] * H }, { x: 0, y: 0, duration: dur, ease: a.ease || "power3.out" }, t);
        return t + dur;
      },
      /** Straight-edge reveal. dir is the way the edge travels. */
      wipe: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.6);
        var start = { right: "inset(0% 100% 0% 0%)", left: "inset(0% 0% 0% 100%)", down: "inset(0% 0% 100% 0%)", up: "inset(100% 0% 0% 0%)" }[a.dir || "right"];
        tl.fromTo(els(to), { clipPath: start }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur, ease: a.ease || "power3.inOut" }, t);
        return t + dur;
      },
      /** Circular reveal from (x, y), given in percent of the frame. */
      iris: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.7), at = " at " + def(a.x, 50) + "% " + def(a.y, 50) + "%)";
        tl.fromTo(els(to), { clipPath: "circle(0%" + at }, { clipPath: "circle(150%" + at, duration: dur, ease: a.ease || "power2.inOut" }, t);
        return t + dur;
      },
      /** The old scene flies past the lens, the new one settles. */
      zoom: function (from, to, t, a) {
        a = a || {};
        var half = def(a.dur, 0.7) / 2;
        tl.to(els(from), { scale: 1.6, opacity: 0, filter: "blur(14px)", duration: half, ease: "power2.in" }, t);
        tl.fromTo(els(to), { scale: 0.7, opacity: 0, filter: "blur(14px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: half, ease: "power2.out" }, t + half);
        return t + half * 2;
      },
      /** Fast blurred sideways pan. */
      whip: function (from, to, t, a) {
        a = a || {};
        var half = def(a.dur, 0.5) / 2, d = DIR[a.dir || "left"], b = "blur(" + def(a.amount, 30) + "px)";
        tl.to(els(from), { x: d[0] * W, y: d[1] * H, skewX: -12 * d[0], filter: b, duration: half, ease: "power3.in" }, t);
        tl.fromTo(els(to), { x: -d[0] * W, y: -d[1] * H, skewX: -12 * d[0], filter: b, opacity: 0 }, { x: 0, y: 0, skewX: 0, filter: "blur(0px)", opacity: 1, duration: half, ease: "power3.out" }, t + half);
        return t + half * 2;
      },
      /** Full-frame colour flash with a hard cut underneath. */
      flash: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.5), f = make("div", "mk-flash", overlay);
        f.style.background = a.color || "#fff";
        tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: dur * 0.25, ease: "power2.in" }, t);
        cut(one(from), one(to), t + dur * 0.25);
        tl.to(f, { opacity: 0, duration: dur * 0.75, ease: "power2.out" }, t + dur * 0.25);
        return t + dur;
      },
      /** A colour panel crosses the frame; the cut happens while it covers everything. */
      curtain: function (from, to, t, a) {
        a = a || {};
        var half = def(a.dur, 0.8) / 2, d = DIR[a.dir || "right"], c = make("div", "mk-curtain", overlay);
        c.style.background = a.color || "#111";
        c.style.opacity = 1;
        tl.fromTo(c, { x: -d[0] * W, y: -d[1] * H }, { x: 0, y: 0, duration: half, ease: "power3.in" }, t);
        cut(one(from), one(to), t + half);
        tl.to(c, { x: d[0] * W, y: d[1] * H, duration: half, ease: "power3.out" }, t + half);
        return t + half * 2;
      },
      /** Vertical strips close over the old scene and open on the new one. */
      slices: function (from, to, t, a) {
        a = a || {};
        var n = def(a.n, 7), half = def(a.dur, 0.9) / 2, st = (half * 0.5) / n, each = half * 0.5, strips = [];
        for (var i = 0; i < n; i++) {
          var s = make("div", "mk-slice", overlay);
          s.style.left = (i * 100) / n + "%";
          s.style.width = 100 / n + 0.1 + "%";
          s.style.background = a.color || "#111";
          strips.push(s);
        }
        tl.fromTo(strips, { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: each, stagger: st, ease: "power3.in" }, t);
        cut(one(from), one(to), t + half);
        tl.set(strips, { transformOrigin: "50% 100%" }, t + half);
        tl.to(strips, { scaleY: 0, duration: each, stagger: st, ease: "power3.out" }, t + half);
        return t + half * 2;
      },
      /** Seeded digital tear on the old scene, then a hard cut. */
      glitch: function (from, to, t, a) {
        a = a || {};
        var dur = def(a.dur, 0.45), n = def(a.steps, 7), r = rng(def(a.seed, 1)), f = one(from), step = dur / n;
        for (var i = 0; i < n - 1; i++) {
          var top = r() * 60, bottom = r() * (90 - top);
          tl.set(f, { x: (r() * 2 - 1) * def(a.amp, 60), clipPath: "inset(" + top.toFixed(1) + "% 0% " + bottom.toFixed(1) + "% 0%)", filter: "hue-rotate(" + Math.round(r() * 180) + "deg) saturate(2)" }, t + i * step);
        }
        cut(f, one(to), t + (n - 1) * step);
        tl.set(f, { x: 0, clipPath: "inset(0% 0% 0% 0%)", filter: "none" }, t + (n - 1) * step);
        return t + dur;
      },
    };

    // ----- pointer -----
    /** A pointer living in `parent`. Coordinates are parent pixels; a string target means "centre of that element". */
    function cursor(parentTarget, a) {
      a = a || {};
      var parent = one(parentTarget), pos = { x: def(a.x, 0), y: def(a.y, 0) };
      var ring = make("div", "mk-ripple", parent);
      var cur = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      cur.setAttribute("class", "mk-cursor");
      cur.setAttribute("viewBox", "0 0 24 24");
      cur.innerHTML = '<path d="M4 2l15 11-6.5 1.2L16 21l-3 1.4-3.4-6.9L4 20z" fill="' + (a.fill || "#1d1d1f") + '" stroke="' + (a.stroke || "#fff") + '" stroke-width="1.4" stroke-linejoin="round"/>';
      parent.appendChild(cur);
      gsap.set(cur, { x: pos.x, y: pos.y, opacity: a.hidden ? 0 : 1, transformOrigin: "20% 10%" });
      function point(x, y) {
        if (typeof x === "number") return { x: x, y: y };
        var r = rectOf(one(x), parent);
        return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      }
      var api = {
        show: function (t) { tl.to(cur, { opacity: 1, duration: 0.2 }, t); return api; },
        hide: function (t) { tl.to(cur, { opacity: 0, duration: 0.2 }, t); return api; },
        move: function (t, x, y, v) {
          v = (typeof x === "number" ? v : y) || {};
          pos = point(x, y);
          tl.to(cur, { x: pos.x, y: pos.y, duration: def(v.dur, 0.9), ease: v.ease || "power3.inOut" }, t);
          return api;
        },
        /** Press and ripple at the pointer's current position. */
        click: function (t) {
          tl.to(cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1 }, t - 0.05);
          tl.set(ring, { x: pos.x + 6, y: pos.y + 6, scale: 0.3, opacity: 0.9 }, t);
          tl.to(ring, { scale: 1.4, opacity: 0, duration: 0.5, ease: "power2.out" }, t);
          return api;
        },
        el: cur,
      };
      return api;
    }
    /** Dims everything in `parent` except a box. */
    function spotlight(parentTarget, a) {
      a = a || {};
      var parent = one(parentTarget), box = make("div", "mk-spot", parent), used = false;
      if (a.dim !== undefined) box.style.boxShadow = "0 0 0 9999px rgba(0,0,0," + a.dim + ")";
      var api = {
        on: function (t, target, v) {
          v = v || {};
          var r = target.nodeType || typeof target === "string" ? rectOf(one(target), parent) : target, pad = def(v.pad, 14);
          var box2 = { x: r.x - pad, y: r.y - pad, width: r.w + pad * 2, height: r.h + pad * 2 };
          if (!used) { tl.set(box, box2, t); tl.to(box, { opacity: 1, duration: def(v.dur, 0.4) }, t); used = true; }
          else { box2.duration = def(v.dur, 0.5); box2.ease = "power3.inOut"; tl.to(box, box2, t); }
          return api;
        },
        off: function (t, v) { tl.to(box, { opacity: 0, duration: def((v || {}).dur, 0.3) }, t); used = false; return api; },
      };
      return api;
    }
    /** Dot, leader line and label at (x, y) in `parent`. */
    function callout(parentTarget, t, a) {
      var parent = one(parentTarget), c = make("div", "mk-callout", parent), dx = def(a.dx, 150), dy = def(a.dy, -110);
      var dot = make("div", "mk-dot", c), line = make("div", "mk-line", c), label = make("div", "mk-label", c);
      label.textContent = a.text;
      gsap.set(c, { x: a.x, y: a.y });
      gsap.set(line, { width: Math.sqrt(dx * dx + dy * dy), rotation: (Math.atan2(dy, dx) * 180) / Math.PI });
      gsap.set(label, { x: dx, y: dy, xPercent: dx < 0 ? -100 : 0, yPercent: -50 });
      tl.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(3)" }, t);
      tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power3.out" }, t + 0.1);
      tl.fromTo(label, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, t + 0.3);
      if (a.hold !== 0) tl.to(c, { opacity: 0, duration: 0.3 }, t + def(a.hold, 2.5));
      return c;
    }

    // ----- editing overlays -----
    /** Cinema bars. Returns { off(t) }. */
    function letterbox(t, a) {
      a = a || {};
      var bh = Math.max(0, (H - W / def(a.ratio, 2.39)) / 2), dur = def(a.dur, 0.6);
      var top = make("div", "mk-bar", overlay), bot = make("div", "mk-bar", overlay);
      top.style.cssText += "top:0;height:" + bh + "px"; bot.style.cssText += "bottom:0;height:" + bh + "px";
      tl.fromTo(top, { yPercent: -100 }, { yPercent: 0, duration: dur, ease: "power3.inOut" }, t);
      tl.fromTo(bot, { yPercent: 100 }, { yPercent: 0, duration: dur, ease: "power3.inOut" }, t);
      return { off: function (t2) { tl.to(top, { yPercent: -100, duration: dur, ease: "power3.inOut" }, t2); tl.to(bot, { yPercent: 100, duration: dur, ease: "power3.inOut" }, t2); } };
    }
    function vignette(a) {
      var v = make("div", "mk-vignette", overlay);
      v.style.opacity = def((a || {}).strength, 0.5);
      return v;
    }
    /** Film grain, re-seated `fps` times a second from a seeded sequence. */
    function grain(a) {
      a = a || {};
      var g = make("div", "mk-grain", overlay), fps = def(a.fps, 12), r = rng(def(a.seed, 3)), n = Math.ceil(D * fps);
      g.style.opacity = def(a.opacity, 0.12);
      for (var i = 0; i < n; i++) tl.set(g, { x: Math.round((r() * 2 - 1) * 150), y: Math.round((r() * 2 - 1) * 150) }, i / fps);
      return g;
    }
    function progress(a) {
      a = a || {};
      var p = make("div", "mk-progress", overlay);
      if (a.color) p.style.background = a.color;
      if (a.height) p.style.height = a.height + "px";
      tl.fromTo(p, { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);
      return p;
    }
    /** cues: [{ t, d, text, words?: [{ t, text }] }]. mode: "line" | "words" | "karaoke". */
    function captions(cues, a) {
      a = a || {};
      var mode = a.mode || "line", box = make("div", "mk-captions", overlay);
      var ink = a.ink || "#f4f1ea", dim = a.dim || "#8a8f9c", accent = a.accent || "#ffb547";
      box.style.bottom = def(a.bottom, 110) + "px";
      cues.forEach(function (c) {
        var row = make("div", "mk-cue-row", box), cue = make("div", "mk-cue", row);
        if (a.size) cue.style.fontSize = a.size + "px";
        var words = c.words || c.text.trim().split(/\s+/).map(function (w, i, all) { return { text: w, t: c.t + 0.15 + (i * (c.d - 0.7)) / all.length }; });
        var spans = words.map(function (w) { var s = make("span", "mk-w", cue); s.textContent = w.text; return s; });
        tl.fromTo(cue, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, c.t);
        tl.to(cue, { opacity: 0, y: -16, duration: 0.25, ease: "power2.in" }, c.t + c.d - 0.25);
        if (mode === "words") {
          spans.forEach(function (s, i) { tl.fromTo(s, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(2.5)" }, words[i].t); });
        } else if (mode === "karaoke") {
          gsap.set(spans, { color: dim });
          spans.forEach(function (s, i) {
            tl.to(s, { color: accent, duration: 0.1 }, words[i].t);
            tl.to(s, { color: ink, duration: 0.2 }, i + 1 < words.length ? words[i + 1].t : c.t + c.d - 0.3);
          });
        }
      });
      return box;
    }
    /** Name strap. x and bottom in frame pixels. */
    function lowerThird(t, a) {
      var l = make("div", "mk-lower", overlay), rule = make("div", "mk-rule", l), body = make("div", "", l);
      var h1 = make("div", "mk-lt", body), title = make("div", "mk-title", h1);
      title.textContent = a.title;
      l.style.left = def(a.x, 120) + "px"; l.style.bottom = def(a.bottom, 130) + "px";
      tl.fromTo(rule, { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "power3.out" }, t);
      tl.fromTo(title, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "power4.out" }, t + 0.1);
      if (a.sub) {
        var h2 = make("div", "mk-lt", body), sub = make("div", "mk-sub", h2);
        sub.textContent = a.sub;
        tl.fromTo(sub, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "power4.out" }, t + 0.2);
      }
      tl.to(l, { opacity: 0, x: -30, duration: 0.3, ease: "power2.in" }, t + def(a.hold, 3));
      return l;
    }

    // ----- time -----
    /** Plays a separate paused timeline inside [t, t + dur] through an ease: speed ramps, freezes, reverses.
     *  Build `child` with gsap.timeline({ paused: true }) and do not add it to the root timeline yourself. */
    function remap(child, t, dur, a) {
      a = a || {};
      child.pause();
      var from = def(a.from, 0), to = def(a.to, child.duration());
      child.time(from);
      tl.fromTo(child, { time: from }, { time: to, duration: dur, ease: a.ease || "none", immediateRender: false }, t);
      return t + dur;
    }

    return {
      tl: tl, root: root, overlay: overlay, width: W, height: H, duration: D,
      drive: drive, split: split, text: text, draw: draw, follow: follow,
      camera: camera, shake: shake, kenBurns: kenBurns, parallax: parallax, tiltIn: tiltIn,
      transition: transition, cursor: cursor, spotlight: spotlight, callout: callout,
      letterbox: letterbox, vignette: vignette, grain: grain, progress: progress, captions: captions, lowerThird: lowerThird,
      remap: remap,
    };
  }

  global.MK = { version: "0.1.0", create: create, rng: rng, grid: grid, curve: curve, ramp: ramp, split: split, rectOf: rectOf };
})(window);
