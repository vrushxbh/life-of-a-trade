/* ===========================================================
   Deutsche Börse Group — "The Life of a Trade"
   Scroll-driven orchestration (GSAP + ScrollTrigger)
   =========================================================== */
(function(){
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) document.body.classList.add("reduced-motion");

  /* ============================================================
     LIGHT / DARK MODE TOGGLE
     (runs regardless of GSAP availability — core usability)
     ============================================================ */
  (function themeToggle(){
    var btn = document.getElementById("themeToggle");
    if (!btn) return;
    var root = document.documentElement;

    function current(){ return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }

    function apply(theme, persist){
      root.classList.add("theme-transition");
      if (theme === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
      if (persist){
        try{ localStorage.setItem("dbg-theme", theme); }catch(e){}
      }
      window.setTimeout(function(){ root.classList.remove("theme-transition"); }, 400);
    }

    apply(current(), false); // sync aria state with whatever the anti-FOUC script already set

    btn.addEventListener("click", function(){
      apply(current() === "light" ? "dark" : "light", true);
    });
  })();

  if (!window.gsap) return; // graceful no-op if CDN failed
  gsap.registerPlugin(ScrollTrigger);

  var svgns = "http://www.w3.org/2000/svg";
  function el(tag, attrs){
    var n = document.createElementNS(svgns, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function fmt(n){ return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fmtInt(n){ return n.toLocaleString("de-DE"); }

  /* ============================================================
     WELCOME
     ============================================================ */
  (function welcome(){
    var section = document.getElementById("welcome");
    if (!section) return;

    // ambient rising particles
    var field = document.getElementById("welcomeParticles");
    if (field && !reduceMotion){
      var count = 14;
      for (var i = 0; i < count; i++){
        var p = document.createElement("span");
        p.className = "welcome__particle";
        var left = Math.random() * 100;
        var duration = 9 + Math.random() * 8;
        var delay = Math.random() * -duration;
        p.style.left = left + "%";
        p.style.animationDuration = duration + "s";
        p.style.animationDelay = delay + "s";
        field.appendChild(p);
      }
    }

    var tl = gsap.timeline({ delay: 0.15 });
    tl.from(".welcome__brand", { opacity: 0, scale: 0.7, duration: reduceMotion ? 0.01 : 0.6, ease: "back.out(2)" })
      .from(".welcome__kicker", { opacity: 0, y: 10, duration: reduceMotion ? 0.01 : 0.5, ease: "power2.out" }, "-=0.25")
      .from(".welcome__headline", { opacity: 0, y: 18, duration: reduceMotion ? 0.01 : 0.6, ease: "power2.out" }, "-=0.3")
      .from(".welcome__sub", { opacity: 0, y: 14, duration: reduceMotion ? 0.01 : 0.6, ease: "power2.out" }, "-=0.35")
      .from(".welcome__preview-item", {
        opacity: 0, y: 12, scale: 0.85, stagger: 0.1,
        duration: reduceMotion ? 0.01 : 0.45, ease: "back.out(2.5)"
      }, "-=0.25")
      .to(".welcome__preview-line", {
        scaleX: 1, stagger: 0.1, duration: reduceMotion ? 0.01 : 0.35, ease: "power1.out"
      }, "-=0.55")
      .from(".welcome__cta", { opacity: 0, y: 10, duration: reduceMotion ? 0.01 : 0.5, ease: "power2.out" }, "-=0.15")
      .from(section.querySelector(".scroll-cue"), { opacity: 0, duration: reduceMotion ? 0.01 : 0.5 }, "-=0.1");
  })();

  /* ============================================================
     HERO
     ============================================================ */
  (function hero(){
    var status = document.getElementById("ticketStatus");
    var ticket = document.getElementById("heroTicket");
    if (!status) return;

    var tl = gsap.timeline({ delay: 0.4 });
    tl.from(ticket, { opacity: 0, y: 18, duration: reduceMotion ? 0.01 : 0.6, ease: "power2.out" })
      .to(status, {
        duration: 0.01, delay: reduceMotion ? 0.1 : 1.1,
        onComplete: function(){ status.textContent = "Order placed ✓"; }
      });

    gsap.from(".hero__time, .hero__headline, .hero__sub", {
      opacity: 0, y: 14, stagger: 0.12, duration: reduceMotion ? 0.01 : 0.7, ease: "power2.out"
    });
  })();

  /* ============================================================
     TRADE COMPANION RAIL
     ============================================================ */
  (function rail(){
    var fill = document.getElementById("railFill");
    var stops = document.querySelectorAll(".rail__stop");
    var stages = document.querySelectorAll("main [data-stage]");
    var codeEl = document.getElementById("railCode");
    var fracEl = document.getElementById("railFrac");
    if (!fill || !stages.length) return;

    stages.forEach(function(section){
      var stage = parseInt(section.getAttribute("data-stage"), 10);
      ScrollTrigger.create({
        trigger: section,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: function(){ setStage(stage); },
        onEnterBack: function(){ setStage(stage); }
      });
    });

    function setStage(stage){
      var pct = (stage / 5) * 100;
      gsap.to(fill, { height: pct + "%", duration: 0.4, ease: "power1.out" });
      stops.forEach(function(stop){
        var s = parseInt(stop.getAttribute("data-stage"), 10);
        stop.classList.toggle("is-active", s === stage);
        stop.classList.toggle("is-passed", s < stage);
        if (s === stage && codeEl && fracEl){
          codeEl.textContent = stop.getAttribute("data-code");
          fracEl.textContent = "0" + (stage + 1) + "/06";
        }
      });
    }
  })();

  /* ============================================================
     PANEL STEP ACTIVATION (shared helper)
     Each act has .panel[data-step] items; activating a panel
     drives the corresponding visual state via a callback map.
     ============================================================ */
  function wireSteps(actSelector, onStep){
    var act = document.querySelector(actSelector);
    if (!act) return;
    var panels = act.querySelectorAll(".panel");
    panels.forEach(function(panel){
      var step = parseInt(panel.getAttribute("data-step"), 10);
      ScrollTrigger.create({
        trigger: panel,
        start: "top 65%",
        end: "bottom 35%",
        onEnter: function(){ activate(step); },
        onEnterBack: function(){ activate(step); }
      });
    });
    function activate(step){
      panels.forEach(function(p){
        p.classList.toggle("is-active", parseInt(p.getAttribute("data-step"), 10) === step);
      });
      onStep(step);
    }
  }

  /* ============================================================
     ACT 1 — MARKET DATA
     ============================================================ */
  (function marketData(){
    var bidRowsG = document.getElementById("bidRows");
    var askRowsG = document.getElementById("askRows");
    var depthG = document.getElementById("depthChart");
    var tapeG = document.getElementById("tapeRows");
    var priceEl = document.getElementById("tickerPrice");
    if (!bidRowsG) return;

    var basePrice = 142.86;
    var bids = [142.85, 142.84, 142.82, 142.80, 142.77];
    var asks = [142.87, 142.89, 142.91, 142.94, 142.98];
    var rowH = 24;

    bids.forEach(function(price, i){
      var size = 40 + Math.floor(Math.random()*300);
      var w = 90 + i*14;
      var y = i*rowH;
      var rect = el("rect", { x: 130-w, y: y, width: w, height: rowH-4, rx: 3, fill: "url(#bidFill)", class: "book-row-bg" });
      var txtPrice = el("text", { x: 130, y: y+15, class: "book-row-text book-row-text--bid", "text-anchor": "end" });
      txtPrice.textContent = price.toFixed(2);
      var txtSize = el("text", { x: 0, y: y+15, class: "book-row-text book-row-size" });
      txtSize.textContent = fmtInt(size);
      [rect, txtPrice, txtSize].forEach(function(n){ n.style.opacity = 0; });
      bidRowsG.appendChild(rect); bidRowsG.appendChild(txtPrice); bidRowsG.appendChild(txtSize);
    });

    asks.forEach(function(price, i){
      var size = 40 + Math.floor(Math.random()*300);
      var w = 90 + i*14;
      var y = i*rowH;
      var rect = el("rect", { x: 430, y: y, width: w, height: rowH-4, rx: 3, fill: "url(#askFill)", class: "book-row-bg" });
      var txtPrice = el("text", { x: 430, y: y+15, class: "book-row-text book-row-text--ask" });
      txtPrice.textContent = price.toFixed(2);
      var txtSize = el("text", { x: 560, y: y+15, class: "book-row-text book-row-size", "text-anchor": "end" });
      txtSize.textContent = fmtInt(size);
      [rect, txtPrice, txtSize].forEach(function(n){ n.style.opacity = 0; });
      askRowsG.appendChild(rect); askRowsG.appendChild(txtPrice); askRowsG.appendChild(txtSize);
    });

    // depth chart polygons (assembled on reveal)
    var bidDepth = el("polygon", { points: "0,80 80,80 130,50 130,80", fill: "url(#depthGrad)", opacity: 0 });
    var askDepth = el("polygon", { points: "430,80 480,50 560,80 560,80", fill: "url(#depthGrad)", opacity: 0 });
    var depthLabel = el("text", { x: 0, y: 105, class: "viz-subtle" });
    depthLabel.textContent = "CUMULATIVE DEPTH";
    depthG.appendChild(bidDepth); depthG.appendChild(askDepth); depthG.appendChild(depthLabel);

    // distribution feed chips (MDI / EMDI / EOBI / CEF)
    var distG = document.getElementById("distGroup");
    var distChipsG = document.getElementById("distChips");
    var feeds = [
      { code: "MDI", caption: "Top-of-book, netted" },
      { code: "EMDI", caption: "Full depth, live" },
      { code: "EOBI", caption: "Every order, fastest" },
      { code: "CEF", caption: "Consolidated, global" }
    ];
    var chipEls = feeds.map(function(feed, i){
      var x = i * 140;
      var g = el("g", { transform: "translate(" + x + ",0)" });
      var rect = el("rect", { width: 125, height: 44, rx: 8, class: "chip chip--feed" });
      var code = el("text", { x: 62, y: 19, class: "chip__text", "text-anchor": "middle" });
      code.textContent = feed.code;
      var caption = el("text", { x: 62, y: 34, class: "chip__caption", "text-anchor": "middle" });
      caption.textContent = feed.caption;
      g.appendChild(rect); g.appendChild(code); g.appendChild(caption);
      distChipsG.appendChild(g);
      return g;
    });

    // direct-vs-vendor distribution flow (built once, animated on reveal)
    var flowG = document.getElementById("flowGroup");
    (function buildFlow(){
      if (!flowG) return;

      var hub = el("g", { transform: "translate(280,26)" });
      hub.appendChild(el("circle", { r: 20, class: "flow-hub" }));
      var hubT1 = el("text", { y: -2, class: "flow-hub-text", "text-anchor": "middle" }); hubT1.textContent = "T7";
      var hubT2 = el("text", { y: 10, class: "flow-hub-text", "text-anchor": "middle", style: "font-size:6.5px" }); hubT2.textContent = "EXCHANGE";
      hub.appendChild(hubT1); hub.appendChild(hubT2);
      flowG.appendChild(hub);

      var pathA = el("path", { id: "flowPathA", d: "M280,46 Q195,46 110,88 L110,132", class: "flow-path flow-path--direct" });
      var pathB = el("path", { id: "flowPathB", d: "M280,46 Q365,46 450,88 L450,132", class: "flow-path flow-path--vendor" });
      flowG.appendChild(pathA); flowG.appendChild(pathB);

      var laneA = el("text", { x: 110, y: 68, class: "flow-lane-label flow-lane-label--direct" }); laneA.textContent = "DIRECT";
      var laneB = el("text", { x: 450, y: 68, class: "flow-lane-label flow-lane-label--vendor" }); laneB.textContent = "VIA VENDOR";
      flowG.appendChild(laneA); flowG.appendChild(laneB);

      function node(cx, cy, title, caption){
        var g = el("g", { transform: "translate(" + cx + "," + cy + ")" });
        g.appendChild(el("rect", { x: -72, y: -20, width: 144, height: 40, rx: 8, class: "flow-node" }));
        var t = el("text", { y: -3, class: "flow-node-text" }); t.textContent = title;
        var c = el("text", { y: 12, class: "flow-node-caption" }); c.textContent = caption;
        g.appendChild(t); g.appendChild(c);
        flowG.appendChild(g);
        return g;
      }
      node(110, 88, "MEMBER FIRM", "Colocated at T7");
      node(110, 152, "TRADING DESK", "Reads EMDI / MDI live");
      node(450, 88, "DATA VENDOR", "e.g. Bloomberg, LSEG");
      var clientNode = node(450, 152, "END CLIENT", "Bank, investor, corporate");

      var packets = [];
      if (!reduceMotion){
        var packetA = el("circle", { r: 4, class: "flow-packet flow-packet--direct" });
        var motionA = el("animateMotion", { dur: "2.6s", repeatCount: "indefinite", rotate: "auto" });
        var mpathA = el("mpath", {});
        mpathA.setAttributeNS("http://www.w3.org/1999/xlink", "href", "#flowPathA");
        motionA.appendChild(mpathA); packetA.appendChild(motionA);
        flowG.appendChild(packetA);

        var packetB = el("circle", { r: 4, class: "flow-packet flow-packet--vendor" });
        var motionB = el("animateMotion", { dur: "2.6s", begin: "0.5s", repeatCount: "indefinite", rotate: "auto" });
        var mpathB = el("mpath", {});
        mpathB.setAttributeNS("http://www.w3.org/1999/xlink", "href", "#flowPathB");
        motionB.appendChild(mpathB); packetB.appendChild(motionB);
        flowG.appendChild(packetB);
        packets.push(packetA, packetB);
      }

      flowG._packets = packets;
    })();

    var tapeItems = [];
    function pushTapeRow(price, dir){
      var row = el("g", { transform: "translate(0,0)", opacity: 0 });
      var t = el("text", { class: "tape-row-text" });
      t.textContent = (dir === "up" ? "▲ " : "▼ ") + price.toFixed(2) + "  ·  100 shares";
      t.setAttribute("fill", dir === "up" ? "var(--c-accent)" : "#ff8a94");
      row.appendChild(t);
      tapeG.insertBefore(row, tapeG.firstChild);
      tapeItems.forEach(function(r, i){ r.setAttribute("transform", "translate(0," + ((i+1)*16) + ")"); });
      tapeItems.unshift(row);
      if (tapeItems.length > 3){ var old = tapeItems.pop(); old.remove(); }
      gsap.to(row, { opacity: 1, duration: 0.3 });
    }

    var tickerInterval = null;
    function startTicker(){
      if (tickerInterval || reduceMotion) {
        priceEl.textContent = basePrice.toFixed(2);
        return;
      }
      var price = basePrice;
      tickerInterval = setInterval(function(){
        var delta = (Math.random() - 0.5) * 0.06;
        price = Math.max(140, price + delta);
        priceEl.textContent = price.toFixed(2);
        priceEl.setAttribute("fill", delta >= 0 ? "var(--c-accent)" : "#ff8a94");
        if (Math.random() > 0.6) pushTapeRow(price, delta >= 0 ? "up" : "down");
      }, 1400);
    }

    wireSteps("#act-market-data", function(step){
      if (step >= 1){
        gsap.to(bidRowsG.children, { opacity: 1, stagger: 0.06, duration: 0.35, ease: "power1.out" });
      }
      if (step >= 2){
        gsap.to(askRowsG.children, { opacity: 1, stagger: 0.06, duration: 0.35, ease: "power1.out" });
      }
      if (step >= 3){
        gsap.to([bidDepth, askDepth, depthLabel], { opacity: 1, duration: 0.5 });
        startTicker();
      }
      if (step >= 4){
        gsap.to(distG, { opacity: 1, duration: 0.4 });
        gsap.from(chipEls, { opacity: 0, y: 10, stagger: 0.08, duration: 0.35, ease: "power1.out" });
      }
      if (step >= 5){
        chipEls.forEach(function(chip){
          gsap.fromTo(chip.querySelector(".chip--feed"),
            { attr: { stroke: "var(--c-secondary)" } },
            { attr: { stroke: "var(--c-accent)" }, duration: 0.6, yoyo: true, repeat: 1 });
        });
      }
      if (step >= 6 && flowG){
        gsap.to(flowG, { opacity: 1, duration: 0.5 });
      }
    });
  })();

  /* ============================================================
     ACT 2 — TRADING
     ============================================================ */
  (function trading(){
    var orderIn = document.getElementById("orderIn");
    var orderCounter = document.getElementById("orderCounter");
    var pathIn = document.getElementById("pathIn");
    var pathOut = document.getElementById("pathOut");
    var matchBadge = document.getElementById("matchBadge");
    var engineGlow = document.getElementById("engineGlowCircle");
    var tradePrint = document.getElementById("tradePrint");
    var printPrice = document.getElementById("printPrice");
    var tape2Rows = document.getElementById("tape2Rows");
    if (!orderIn) return;

    gsap.set([orderIn, orderCounter], { opacity: 0 });
    gsap.set(matchBadge, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });
    gsap.set(tradePrint, { opacity: 0, y: 8 });

    function addTapeRow(){
      var row = el("g", { opacity: 0 });
      var t = el("text", { class: "tape-row-text" });
      t.textContent = "142.86  ·  100 SAP  ·  09:03:0" + Math.floor(Math.random()*9);
      row.appendChild(t);
      tape2Rows.insertBefore(row, tape2Rows.firstChild);
      var rows = Array.prototype.slice.call(tape2Rows.children);
      rows.forEach(function(r, i){ r.setAttribute("transform", "translate(0," + (i*16) + ")"); });
      if (rows.length > 3){ rows[rows.length-1].remove(); }
      gsap.to(row, { opacity: 1, duration: 0.3 });
    }

    wireSteps("#act-trading", function(step){
      if (step >= 0){
        gsap.to(orderIn, { opacity: 1, duration: 0.4 });
      }
      if (step >= 1){
        gsap.to(orderCounter, { opacity: 1, duration: 0.4 });
        pathIn.classList.add("is-flowing");
        pathOut.classList.add("is-flowing");
      }
      if (step >= 2){
        gsap.to(engineGlow, { opacity: 1, duration: 0.4 });
        gsap.timeline()
          .to(matchBadge, { opacity: 1, scale: 1.15, duration: reduceMotion ? 0.01 : 0.28, ease: "back.out(3)" })
          .to(matchBadge, { scale: 1, duration: 0.18 });
        addTapeRow();
      }
      if (step >= 3){
        printPrice.textContent = "142.86";
        gsap.to(tradePrint, { opacity: 1, y: 0, duration: 0.4 });
      }
    });
  })();

  /* ============================================================
     ACT 3 — CLEARING
     ============================================================ */
  (function clearing(){
    var directLine = document.getElementById("directLine");
    var ccpShield = document.getElementById("ccpShield");
    var legLeft = document.getElementById("legLeft");
    var legRight = document.getElementById("legRight");
    var legLabels = document.getElementById("legLabels");
    if (!ccpShield) return;

    wireSteps("#act-clearing", function(step){
      if (step >= 1){
        gsap.to(ccpShield, {
          opacity: 1, duration: reduceMotion ? 0.01 : 0.55, ease: "back.out(2.2)",
          onStart: function(){ ccpShield.setAttribute("transform", "translate(280,220) scale(1)"); }
        });
        gsap.set(ccpShield, { attr: { transform: "translate(280,220) scale(1)" } });
      }
      if (step >= 2){
        gsap.to(directLine, { opacity: 0, duration: 0.3 });
        gsap.to([legLeft, legRight, legLabels], { opacity: 1, duration: 0.4, delay: 0.15 });
      } else {
        gsap.to(directLine, { opacity: 1, duration: 0.3 });
        gsap.to([legLeft, legRight, legLabels], { opacity: 0, duration: 0.2 });
      }
      if (step >= 3){
        gsap.fromTo(ccpShield, { filter: "drop-shadow(0 0 0 rgba(0,153,255,0))" },
          { filter: "drop-shadow(0 0 14px rgba(0,153,255,0.55))", duration: 0.6, yoyo: true, repeat: 1 });
      }
    });
  })();

  /* ============================================================
     ACT 4 — SETTLEMENT
     ============================================================ */
  (function settlement(){
    var tMover = document.getElementById("tMover");
    var tPoint1 = document.getElementById("tPoint1");
    var tPoint2 = document.getElementById("tPoint2");
    var buyerSec = document.getElementById("buyerSec");
    var sellerCash = document.getElementById("sellerCash");
    var sellerSec = document.getElementById("sellerSec");
    var buyerCash = document.getElementById("buyerCash");
    var settledStamp = document.getElementById("settledStamp");
    if (!tMover) return;

    var TOTAL_CASH = 100 * 142.86;

    function countTo(elNode, target, prefix, suffix, isCurrency){
      var obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: reduceMotion ? 0.01 : 0.9, ease: "power1.out",
        onUpdate: function(){
          var val = isCurrency ? fmt(Math.abs(obj.v)) : fmtInt(Math.abs(obj.v));
          elNode.textContent = prefix + val + suffix;
        }
      });
    }

    wireSteps("#act-settlement", function(step){
      if (step >= 1){
        gsap.to(tMover, { attr: { transform: "translate(250,0)" }, duration: reduceMotion ? 0.01 : 0.6, ease: "power1.inOut" });
        tPoint1.querySelector(".tpoint").classList.add("tpoint--active");
      }
      if (step >= 2){
        countTo(buyerSec, 100, "+", "");
        countTo(sellerSec, -100, "−", "");
      }
      if (step >= 3){
        gsap.to(tMover, { attr: { transform: "translate(500,0)" }, duration: reduceMotion ? 0.01 : 0.6, ease: "power1.inOut" });
        tPoint2.querySelector(".tpoint").classList.add("tpoint--active");
        countTo(sellerCash, TOTAL_CASH, "+", "");
        countTo(buyerCash, -TOTAL_CASH, "−", "");
        gsap.to(settledStamp, { opacity: 1, y: 0, duration: 0.5, delay: 0.3 });
      }
    });
  })();

  /* ============================================================
     MARKET DATA SUMMARY — "in a nutshell" card grid
     ============================================================ */
  (function marketDataSummary(){
    var cards = document.querySelectorAll(".md-card");
    if (!cards.length) return;
    gsap.to(cards, {
      opacity: 1, y: 0, scale: 1, stagger: 0.08,
      duration: reduceMotion ? 0.01 : 0.5, ease: "power2.out",
      scrollTrigger: { trigger: "#market-data-summary", start: "top 75%" }
    });

    // tap-to-flip for touch/keyboard (hover alone doesn't reach touch devices)
    cards.forEach(function(card){
      card.addEventListener("click", function(){
        var wasFlipped = card.classList.contains("is-flipped");
        cards.forEach(function(c){ c.classList.remove("is-flipped"); });
        if (!wasFlipped) card.classList.add("is-flipped");
      });
      card.addEventListener("keydown", function(e){
        if (e.key === "Enter" || e.key === " "){
          e.preventDefault();
          card.click();
        }
      });
    });
  })();

  /* ============================================================
     RESOLUTION — full pipeline diagram
     ============================================================ */
  (function resolution(){
    var nodesG = document.getElementById("pipelineNodes");
    var line = document.getElementById("pipelineLine");
    if (!nodesG) return;

    var stages = ["Order\nPlaced", "Market\nData", "Trading", "Clearing", "Settlement", "Trade\nComplete"];
    var xs = [60, 216, 372, 528, 684, 840];

    stages.forEach(function(label, i){
      var g = el("g", { transform: "translate(" + xs[i] + ",100)" });
      var dot = el("circle", { r: 10, class: "pipeline-node-dot" });
      g.appendChild(dot);
      var lines = label.split("\n");
      lines.forEach(function(ln, li){
        var t = el("text", { class: "pipeline-node-text", y: 32 + li*14, "text-anchor": "middle" });
        t.textContent = ln;
        g.appendChild(t);
      });
      nodesG.appendChild(g);
    });

    var len = line.getTotalLength ? line.getTotalLength() : 780;
    gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });

    ScrollTrigger.create({
      trigger: "#resolution",
      start: "top 60%",
      onEnter: play,
      onEnterBack: play
    });

    var played = false;
    function play(){
      if (played) return; played = true;
      gsap.to(line, { strokeDashoffset: 0, duration: reduceMotion ? 0.01 : 1.1, ease: "power1.inOut" });
      var groups = nodesG.querySelectorAll("g");
      groups.forEach(function(g, i){
        var delay = reduceMotion ? 0 : 0.3 + i * 0.16;
        gsap.delayedCall(delay, function(){
          g.querySelector(".pipeline-node-dot").classList.add("is-lit");
          g.querySelectorAll(".pipeline-node-text").forEach(function(t){ t.classList.add("is-lit"); });
        });
      });
    }
  })();

  /* ============================================================
     EXPLORE CARDS
     ============================================================ */
  (function explore(){
    var cards = document.querySelectorAll(".card");
    cards.forEach(function(card){
      var btn = card.querySelector(".card__toggle");
      var detail = card.querySelector(".card__detail");
      if (!btn) return;
      btn.addEventListener("click", function(){
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        btn.querySelector("span").textContent = open ? "Learn more" : "Show less";
        if (open){
          detail.style.maxHeight = "0px";
        } else {
          detail.style.maxHeight = detail.scrollHeight + "px";
        }
      });
    });
  })();

  /* ============================================================
     RESIZE
     ============================================================ */
  var resizeTimer;
  window.addEventListener("resize", function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){ ScrollTrigger.refresh(); }, 200);
  });

  window.addEventListener("load", function(){
    ScrollTrigger.refresh();
  });

})();
