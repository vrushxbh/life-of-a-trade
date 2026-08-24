/* ===========================================================
   Deutsche Börse Group — Live Mode (setup / act 0)
   =========================================================== */
(function(){
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============================================================
     THEME TOGGLE (mirrors main.js, self-contained for this page)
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

    apply(current(), false);
    btn.addEventListener("click", function(){
      apply(current() === "light" ? "dark" : "light", true);
    });
  })();

  /* ============================================================
     GLOSSARY DATA
     ============================================================ */
  var GLOSSARY = {
    "cash-market": {
      title: "Cash Market",
      desc: "A market where securities are bought and sold for near-immediate delivery, rather than a future date.",
      example: "e.g. Buying 100 shares of SAP on Xetra settles within two business days."
    },
    "equities": {
      title: "Equities",
      desc: "Shares of ownership in a company, bought and sold on a stock exchange.",
      example: "e.g. One share of SAP SE traded on Xetra."
    },
    "etf": {
      title: "ETFs",
      desc: "A fund holding a basket of assets — like all 40 DAX stocks — that trades on an exchange just like a single share.",
      example: "e.g. One ETF trade gives exposure to all 40 DAX companies at once."
    },
    "etc": {
      title: "ETCs",
      desc: "Exchange-traded commodities — securities that track the price of a physical commodity, tradable like a share.",
      example: "e.g. A gold ETC rises and falls with the spot price of gold."
    },
    "etn": {
      title: "ETNs",
      desc: "Exchange-traded notes — unsecured debt that pays a return based on an index or asset, traded on an exchange.",
      example: "e.g. An ETN tracking a basket of emerging-market currencies."
    },
    "bonds": {
      title: "Bonds",
      desc: "A loan you make to a company or government, which pays interest and returns your money at maturity.",
      example: "e.g. A 10-year German Bund paying a fixed annual coupon."
    },
    "derivatives": {
      title: "Derivatives",
      desc: "A contract whose value is derived from an underlying asset — a stock, index or commodity — rather than the asset itself.",
      example: "e.g. A DAX future lets you take a position on the index without owning any shares."
    },
    "futures": {
      title: "Futures",
      desc: "A standardized contract to buy or sell an asset at a fixed price on a set future date.",
      example: "e.g. A Euro-Bund Future locks in a price for German government debt months ahead."
    },
    "options": {
      title: "Options",
      desc: "A contract giving the right, but not the obligation, to buy or sell an asset at a set price before a certain date.",
      example: "e.g. A EURO STOXX 50 call option pays off if the index rises above the agreed price."
    },
    "volatility": {
      title: "Volatility",
      desc: "A measure of how much and how fast a market's price swings up and down.",
      example: "e.g. The VSTOXX index tracks expected volatility in the EURO STOXX 50."
    },
    "certificates": {
      title: "Certificates",
      desc: "A structured product tracking an underlying asset's performance, often with built-in leverage or downside protection.",
      example: "e.g. A certificate on the DAX with a capped maximum loss."
    },
    "warrants": {
      title: "Warrants",
      desc: "A leveraged product, issued by a bank, giving the right to buy or sell an asset at a fixed price — similar to an option.",
      example: "e.g. A call warrant on Siemens that gains value faster than the share itself."
    },
    "funds": {
      title: "Funds",
      desc: "A professionally managed pool of money invested across a mix of assets on investors' behalf.",
      example: "e.g. A mutual fund investing across European small-cap companies."
    },
    "electricity": {
      title: "Electricity (Power)",
      desc: "Physical or financial contracts for delivery of electric power, traded from same-day out to several years ahead.",
      example: "e.g. A German power future for delivery next quarter."
    },
    "natural-gas": {
      title: "Natural Gas",
      desc: "Contracts for the delivery of gas, traded on spot and futures markets across European hubs.",
      example: "e.g. A month-ahead gas contract for delivery at a German trading hub."
    },
    "emission-allowances": {
      title: "Emission Allowances",
      desc: "A tradable permit giving the holder the right to emit one tonne of CO2, issued under the EU Emissions Trading System.",
      example: "e.g. A manufacturer buys EUAs to cover its factory's annual carbon output."
    },
    "specialist": {
      title: "Specialist",
      desc: "A market professional on the trading floor responsible for setting fair prices and keeping a security liquid.",
      example: "e.g. A specialist at Börse Frankfurt matches a buyer and seller in a less-liquid stock."
    }
  };

  /* ============================================================
     GLOSSARY TOOLTIP
     ============================================================ */
  (function glossary(){
    var tip = document.getElementById("glossaryTip");
    if (!tip) return;
    var titleEl = document.getElementById("glossaryTipTitle");
    var descEl = document.getElementById("glossaryTipDesc");
    var exampleEl = document.getElementById("glossaryTipExample");
    var activeTerm = null;

    function show(termEl){
      var key = termEl.getAttribute("data-term");
      var data = GLOSSARY[key];
      if (!data) return;
      activeTerm = termEl;
      titleEl.textContent = data.title;
      descEl.textContent = data.desc;
      exampleEl.textContent = data.example;
      tip.classList.add("is-visible");
      position(termEl);
    }

    function hide(){
      activeTerm = null;
      tip.classList.remove("is-visible");
    }

    function position(termEl){
      var r = termEl.getBoundingClientRect();
      var tipRect = tip.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;

      var left = r.left + r.width / 2 - tipRect.width / 2;
      left = Math.max(12, Math.min(left, vw - tipRect.width - 12));

      var top = r.top - tipRect.height - 10;
      if (top < 8){ top = r.bottom + 10; }
      top = Math.min(top, vh - tipRect.height - 8);

      tip.style.left = left + "px";
      tip.style.top = top + "px";
    }

    document.querySelectorAll(".term").forEach(function(termEl){
      termEl.addEventListener("mouseenter", function(){ show(termEl); });
      termEl.addEventListener("mouseleave", hide);
      termEl.addEventListener("focus", function(){ show(termEl); });
      termEl.addEventListener("blur", hide);
      termEl.addEventListener("click", function(e){
        e.preventDefault();
        if (activeTerm === termEl){ hide(); } else { show(termEl); }
      });
    });

    document.addEventListener("keydown", function(e){
      if (e.key === "Escape") hide();
    });
    window.addEventListener("scroll", function(){ if (activeTerm) position(activeTerm); }, { passive: true });
    window.addEventListener("resize", function(){ if (activeTerm) position(activeTerm); });
  })();

  /* ============================================================
     MARKET / PRODUCT DATA
     ============================================================ */
  var MARKETS = {
    "xetra": {
      label: "Xetra", code: "XET",
      products: [
        { name: "DAX Blue-Chip Shares", desc: "Germany's 40 largest listed companies — e.g. SAP, Siemens, Allianz, Deutsche Telekom." },
        { name: "ETFs", desc: "Xetra is Europe's largest ETF venue — funds tracking indices, sectors and bonds, traded like a single share." },
        { name: "ETCs", desc: "Exchange-traded commodities tracking assets like gold, oil or silver." },
        { name: "ETNs", desc: "Exchange-traded notes tracking indices, currencies or strategies." },
        { name: "Bonds", desc: "Around 30,000 corporate and government bonds are tradable on Xetra." }
      ]
    },
    "eurex": {
      label: "Eurex", code: "EUX",
      products: [
        { name: "EURO STOXX 50® Futures", desc: "The most actively traded equity index futures in Europe, on the euro area's 50 largest blue chips." },
        { name: "DAX® Futures & Options", desc: "The core hedging and trading tool for Germany's blue-chip index." },
        { name: "Euro-Bund Futures", desc: "The world's most liquid long-term interest rate futures contract, based on German government bonds." },
        { name: "VSTOXX® Futures & Options", desc: "Contracts on Europe's volatility index — a way to trade market uncertainty itself." },
        { name: "Equity Options", desc: "Options on individual European stocks, used to hedge or speculate on single names." }
      ]
    },
    "boerse-frankfurt": {
      label: "Börse Frankfurt", code: "FRA",
      products: [
        { name: "Shares", desc: "Around 13,600 German and international shares are listed for trading." },
        { name: "Bonds", desc: "Roughly 35,000 bonds, from German Bunds to corporate debt worldwide." },
        { name: "Certificates", desc: "Structured products tracking an index or stock, often with capped risk or leverage." },
        { name: "Warrants", desc: "Leveraged products giving the right to buy or sell an asset at a fixed price." },
        { name: "Funds", desc: "About 2,400 managed funds are tradable directly on the exchange." }
      ]
    },
    "eex": {
      label: "EEX", code: "EEX",
      products: [
        { name: "Power Futures", desc: "Europe's most liquid electricity derivatives, traded years ahead of delivery." },
        { name: "Power Spot", desc: "Day-ahead and intraday electricity for same-day or next-day delivery." },
        { name: "Natural Gas", desc: "Spot and futures contracts across more than ten European gas hubs." },
        { name: "EU Emission Allowances", desc: "Tradable permits (EUAs) letting a company emit one tonne of CO2 under the EU ETS." },
        { name: "Freight & Agriculturals", desc: "Financially settled derivatives on shipping routes and dairy products." }
      ]
    }
  };

  /* ============================================================
     WIZARD
     ============================================================ */
  (function wizard(){
    var step1 = document.getElementById("step1");
    var step2 = document.getElementById("step2");
    var step3 = document.getElementById("step3");
    var step4 = document.getElementById("step4");
    var summary = document.getElementById("liveSummary");
    if (!step1) return;

    var companyForm = document.getElementById("companyForm");
    var companyInput = document.getElementById("companyName");
    var marketGrid = document.getElementById("marketGrid");
    var productSelect = document.getElementById("productSelect");
    var productDesc = document.getElementById("productDesc");
    var step3Hint = document.getElementById("step3MarketName");
    var restartBtn = document.getElementById("restartBtn");

    var orderForm = document.getElementById("orderForm");
    var orderQty = document.getElementById("orderQty");
    var submitOrderBtn = document.getElementById("submitOrderBtn");

    var travelPath = document.getElementById("travelPath");
    var travelPacket = document.getElementById("travelPacket");
    var travelPacketLabel = document.getElementById("travelPacketLabel");
    var travelSourceInitial = document.getElementById("travelSourceInitial");
    var travelSourceLabel = document.getElementById("travelSourceLabel");
    var travelDestInitial = document.getElementById("travelDestInitial");
    var travelDestLabel = document.getElementById("travelDestLabel");
    var travelCheck = document.querySelector(".travel-node-check");
    var travelConfirm = document.getElementById("travelConfirm");
    var bubbles = [
      document.getElementById("bubble1"),
      document.getElementById("bubble2"),
      document.getElementById("bubble3")
    ];
    var WAYPOINTS = [220, 350, 480];

    var state = { company: "", market: null, product: null, quantity: null };

    function revealStep(stepEl){
      stepEl.classList.add("is-active");
      if (window.gsap){
        gsap.fromTo(stepEl, { opacity: 0.4, y: 10 }, { opacity: 1, y: 0, duration: reduceMotion ? 0.01 : 0.5, ease: "power2.out" });
      }
      if (!reduceMotion){
        window.setTimeout(function(){
          stepEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      }
    }

    companyForm.addEventListener("submit", function(e){
      e.preventDefault();
      var name = companyInput.value.trim();
      if (!name) return;
      state.company = name;
      step1.classList.add("is-done");
      step1.classList.remove("is-active");
      companyInput.disabled = true;
      companyForm.querySelector(".live-form__submit").textContent = "Saved ✓";
      revealStep(step2);
    });

    marketGrid.addEventListener("click", function(e){
      var card = e.target.closest(".market-card");
      if (!card) return;
      var marketKey = card.getAttribute("data-market");
      state.market = marketKey;

      marketGrid.querySelectorAll(".market-card").forEach(function(c){
        c.classList.toggle("is-selected", c === card);
      });

      // populate product dropdown
      var market = MARKETS[marketKey];
      step3Hint.textContent = market.label + "'s";
      productSelect.innerHTML = '<option value="" selected disabled>Choose a product…</option>';
      market.products.forEach(function(p, i){
        var opt = document.createElement("option");
        opt.value = String(i);
        opt.textContent = p.name;
        productSelect.appendChild(opt);
      });
      productSelect.disabled = false;
      productDesc.textContent = "";
      state.product = null;
      summary.classList.remove("is-visible");

      step2.classList.add("is-done");
      revealStep(step3);
    });

    productSelect.addEventListener("change", function(){
      var market = MARKETS[state.market];
      var idx = parseInt(productSelect.value, 10);
      if (isNaN(idx) || !market) return;
      var product = market.products[idx];
      state.product = product.name;
      productDesc.textContent = product.desc;

      orderForm.classList.add("is-visible");
      if (!reduceMotion){
        window.setTimeout(function(){
          orderForm.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 200);
      }
    });

    orderForm.addEventListener("submit", function(e){
      e.preventDefault();
      var qty = parseInt(orderQty.value, 10);
      if (!qty || qty <= 0) return;
      state.quantity = qty;

      orderQty.disabled = true;
      orderForm.classList.add("is-sent");
      submitOrderBtn.disabled = true;
      submitOrderBtn.textContent = "Order Sent ✓";
      step3.classList.add("is-done");

      revealStep(step4);
      playTravel(qty);
    });

    function initials(name){
      var parts = name.trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return "CO";
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }

    function showBubble(el){
      el.classList.add("is-visible");
    }
    function hideBubble(el){
      el.classList.remove("is-visible");
    }

    function playTravel(qty){
      var market = MARKETS[state.market];
      travelSourceInitial.textContent = initials(state.company);
      travelSourceLabel.textContent = state.company.length > 16 ? state.company.slice(0, 15) + "…" : state.company.toUpperCase();
      travelDestInitial.textContent = market.code;
      travelDestLabel.textContent = market.label.toUpperCase();
      travelPacketLabel.textContent = String(qty);

      if (!window.gsap){
        // graceful no-op path if the CDN failed: skip straight to the result
        travelCheck.style.opacity = 1;
        travelConfirm.style.opacity = 1;
        showSummary();
        return;
      }

      // reset state
      bubbles.forEach(hideBubble);
      gsap.set(travelPacket, { opacity: 0, attr: { transform: "translate(70,110)" } });
      gsap.set(travelCheck, { opacity: 0 });
      gsap.set(travelConfirm, { opacity: 0 });
      travelPath.classList.add("is-flowing");

      var hold = reduceMotion ? 0.6 : 1.5;
      var move = reduceMotion ? 0.01 : 0.9;

      var tl = gsap.timeline({
        onComplete: function(){
          travelPath.classList.remove("is-flowing");
          showSummary();
        }
      });

      tl.to(travelPacket, { opacity: 1, duration: reduceMotion ? 0.01 : 0.3 });

      WAYPOINTS.forEach(function(x, i){
        tl.to(travelPacket, { attr: { transform: "translate(" + x + ",110)" }, duration: move, ease: "power1.inOut" });
        tl.call(function(){ showBubble(bubbles[i]); });
        tl.to({}, { duration: hold });
        tl.call(function(){ hideBubble(bubbles[i]); });
      });

      tl.to(travelPacket, { attr: { transform: "translate(630,110)" }, duration: move, ease: "power1.inOut" });
      tl.to(travelPacket, { opacity: 0, duration: reduceMotion ? 0.01 : 0.25 }, "-=0.1");
      tl.to(travelCheck, { opacity: 1, duration: reduceMotion ? 0.01 : 0.3 });
      tl.to(travelConfirm, { opacity: 1, duration: reduceMotion ? 0.01 : 0.4 }, "-=0.1");
    }

    function showSummary(){
      document.getElementById("summaryCompany").textContent = state.company;
      document.getElementById("summaryCompany2").textContent = state.company;
      document.getElementById("summaryMarket").textContent = MARKETS[state.market].label;
      document.getElementById("summaryProduct").textContent = state.product;
      document.getElementById("summaryQty").textContent = state.quantity;

      try{
        sessionStorage.setItem("dbg-live-setup", JSON.stringify(state));
      }catch(e){}

      summary.classList.add("is-visible");
      if (window.gsap){
        gsap.fromTo(summary, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: reduceMotion ? 0.01 : 0.6, ease: "power2.out" });
      }
      if (!reduceMotion){
        window.setTimeout(function(){
          summary.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 150);
      }
    }

    restartBtn.addEventListener("click", function(){
      state = { company: "", market: null, product: null, quantity: null };
      companyInput.disabled = false;
      companyInput.value = "";
      companyForm.querySelector(".live-form__submit").textContent = "Continue";
      step1.classList.add("is-active");
      step1.classList.remove("is-done");
      step2.classList.remove("is-active", "is-done");
      step3.classList.remove("is-active", "is-done");
      step4.classList.remove("is-active", "is-done");
      marketGrid.querySelectorAll(".market-card").forEach(function(c){ c.classList.remove("is-selected"); });
      productSelect.innerHTML = '<option value="" selected disabled>Select a market first…</option>';
      productSelect.disabled = true;
      productDesc.textContent = "";
      orderForm.classList.remove("is-visible", "is-sent");
      orderQty.disabled = false;
      orderQty.value = "";
      submitOrderBtn.disabled = false;
      submitOrderBtn.textContent = "Submit Order";
      bubbles.forEach(hideBubble);
      if (window.gsap){
        gsap.set(travelPacket, { opacity: 0, attr: { transform: "translate(70,110)" } });
        gsap.set(travelCheck, { opacity: 0 });
        gsap.set(travelConfirm, { opacity: 0 });
      }
      summary.classList.remove("is-visible");
      companyInput.focus();
      window.scrollTo({ top: document.getElementById("liveSetup").offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
    });
  })();

  /* ============================================================
     ENTRANCE ANIMATION
     ============================================================ */
  if (window.gsap){
    gsap.from(".live-pill--lg, .live-setup__intro h1, .live-setup__sub", {
      opacity: 0, y: 14, stagger: 0.1, duration: reduceMotion ? 0.01 : 0.6, ease: "power2.out"
    });
    gsap.from("#step1", { opacity: 0, y: 16, duration: reduceMotion ? 0.01 : 0.6, ease: "power2.out", delay: reduceMotion ? 0 : 0.25 });
  }

})();
