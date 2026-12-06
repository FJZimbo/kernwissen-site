/* Kernwissen – small helpers. No cookies, no tracking, no external requests. */
(function () {
  "use strict";

  // 1) Referral code from the link (?ref=ihk-muenchen) -> pre-fills the hidden form field #ref.
  //    The visible "Wer hat Sie auf uns aufmerksam gemacht?" field stays free text, so a visitor
  //    cannot overwrite the code by accident. A short note tells them the code is sent along.
  var params = new URLSearchParams(window.location.search);
  var ref = (params.get("ref") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 60);
  var refField = document.getElementById("ref");
  var refNote = document.getElementById("ref-note");
  if (refField && ref) {
    refField.value = ref;
    if (refNote) {
      refNote.textContent = "Sie sind über einen Empfehlungslink zu uns gekommen (Kennung: " + ref + "). Diese Kennung senden wir mit Ihrer Anfrage mit.";
      refNote.hidden = false;
    }
  }

  // Direct contact e-mail: stays hidden until a real address replaces the placeholder in index.html.
  var contactMail = document.getElementById("kontakt-mail");
  var contactAddress = "";
  if (contactMail) {
    var mailHref = contactMail.getAttribute("href");
    if (mailHref.indexOf("HIER_EINTRAGEN") === -1) {
      contactAddress = mailHref.replace(/^mailto:/, "");
      document.getElementById("kontakt-mail-p").hidden = false;
    } else {
      console.warn("Kernwissen: kontakt-mail still has the placeholder address (see README).");
    }
  }

  // 2) Link that partners can forward (keeps the ref code of the link they received).
  var url = window.location.origin + window.location.pathname + (ref ? "?ref=" + ref : "");
  var urlSpans = document.querySelectorAll("[data-url]");
  urlSpans.forEach(function (el) { el.textContent = url; });
  var forward = document.getElementById("forward-text");

  var mail = document.getElementById("mail-link");
  if (mail && forward) {
    var text = forward.innerText.trim();
    var subject = "Hinweis: Wissen in kleinen Betrieben sichern";
    mail.href = "mailto:?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
  }

  var copyBtn = document.getElementById("copy-btn");
  var copyMsg = document.getElementById("copy-msg");
  if (copyBtn && forward) {
    copyBtn.addEventListener("click", function () {
      var text = forward.innerText.trim();
      function done(ok) { if (copyMsg) { copyMsg.textContent = ok ? "Text kopiert." : "Kopieren nicht möglich – bitte den Text markieren und kopieren."; } }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var range = document.createRange();
        range.selectNodeContents(forward);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { done(document.execCommand("copy")); } catch (e) { done(false); }
        sel.removeAllRanges();
      }
    });
  }

  // 3) Feedback link: stays hidden until a real link replaces the placeholder in index.html.
  var fb = document.getElementById("feedback-link");
  if (fb && fb.getAttribute("href").indexOf("HIER_EINTRAGEN") !== -1) {
    fb.hidden = true;
    console.warn("Kernwissen: feedback-link still has the placeholder URL (see README).");
  }

  // 4) Contact form: posts to the form service set in the form's action attribute.
  var form = document.getElementById("kontakt-form");
  var ok = document.getElementById("form-ok");
  var err = document.getElementById("form-err");
  var mailHint = contactAddress ? " Sie erreichen uns auch per E-Mail an " + contactAddress + "." : "";

  // 4a) Two audiences: businesses ask for a pilot talk, organisations send their assessment.
  function setAbsender(value) {
    if (!form) { return; }
    var isOrg = value === "organisation";
    var radio = form.querySelector('input[name="absender"][value="' + value + '"]');
    if (radio) { radio.checked = true; }
    document.getElementById("org-label").textContent = isOrg ? "Organisation" : "Betrieb";
    var size = document.getElementById("feld-beschaeftigte");
    size.hidden = isOrg;
    size.querySelector("select").disabled = isOrg;
    document.getElementById("msg-label").textContent = isOrg ? "Ihre Einschätzung" : "Nachricht";
    document.getElementById("msg-hint").hidden = !isOrg;
    document.getElementById("submit-btn").textContent = isOrg ? "Einschätzung senden" : "Anfrage senden";
    // E-mail subject in the team inbox (Formspree special field).
    document.getElementById("betreff").value = "Kernwissen: neue " + (isOrg ? "Einschätzung (Organisation)" : "Anfrage (Betrieb)");
  }
  if (form) {
    form.querySelectorAll('input[name="absender"]').forEach(function (r) {
      r.addEventListener("change", function () { setAbsender(r.value); });
    });
    document.querySelectorAll("a[data-absender]").forEach(function (a) {
      a.addEventListener("click", function () { setAbsender(a.getAttribute("data-absender")); });
    });
    var checked = form.querySelector('input[name="absender"]:checked');
    setAbsender(checked ? checked.value : "betrieb");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      ok.classList.remove("show");
      err.classList.remove("show");
      var action = form.getAttribute("action");
      if (action.indexOf("HIER_EINTRAGEN") !== -1) {
        console.warn("Kernwissen: form action still has the placeholder URL (see README, step: contact form).");
        err.textContent = "Das Formular ist noch nicht freigeschaltet. Bitte versuchen Sie es in einigen Tagen noch einmal." + mailHint;
        err.classList.add("show");
        return;
      }
      // Sending state: prevents double submits.
      var btn = document.getElementById("submit-btn");
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Wird gesendet …";
      var done = function () { btn.disabled = false; btn.textContent = label; };
      fetch(action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      }).then(function (res) {
        done();
        if (res.ok) {
          var absender = form.querySelector('input[name="absender"]:checked').value;
          form.reset();
          setAbsender(absender);
          if (refField && ref) { refField.value = ref; }
          ok.classList.add("show");
        } else {
          throw new Error("bad status");
        }
      }).catch(function () {
        done();
        err.textContent = "Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal." + mailHint;
        err.classList.add("show");
      });
    });
  }
  // 5) Knowledge-network demo in the hero: builds itself once on screen, then cycles
  //    today -> A drops out -> with plan. Any click on a step stops the cycle.
  //    With reduced motion: no build animation, states switch without transitions.
  var demo = document.getElementById("netdemo");
  if (demo) {
    var controls = demo.querySelector(".netdemo-controls");
    var stepBtns = demo.querySelectorAll("[data-step]");
    var caption = document.getElementById("netdemo-caption");
    var timer = null;
    var showStep = function (n) {
      demo.setAttribute("data-state", String(n));
      stepBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-step") === String(n) ? "true" : "false"); });
    };
    controls.hidden = false;
    stepBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        if (timer) { clearTimeout(timer); }
        timer = false;
        demo.classList.remove("autoplay");
        demo.classList.add("built");
        caption.setAttribute("aria-live", "polite");
        showStep(Number(b.getAttribute("data-step")));
      });
    });
    var STEP_MS = 2200;
    var current = 1;
    // Switches Heute -> Ausfall -> Mit Plan -> Heute ... by itself until a visitor clicks a step.
    var tick = function () {
      if (timer === false) { return; }
      demo.style.setProperty("--dur", STEP_MS + "ms");
      demo.classList.add("autoplay");
      timer = setTimeout(function () {
        if (timer === false) { return; }
        current = current % 3 + 1;
        showStep(current);
        tick();
      }, STEP_MS);
    };
    var startCycle = function () { if (timer !== false) { tick(); } };
    if (document.documentElement.classList.contains("motion")) {
      // Build the schema once it is on screen, then start switching.
      showStep(1);
      var built = false;
      var build = function () {
        if (built) { return; }
        built = true;
        demo.classList.add("building");
        setTimeout(function () { demo.classList.add("built"); startCycle(); }, 1500);
      };
      var buildObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { buildObs.disconnect(); build(); }
      }, { threshold: 0.25 });
      buildObs.observe(demo);
      setTimeout(build, 6000); // safety net, e.g. in embedded previews
    } else {
      // Reduced motion: no build animation, but the states still switch (without transitions).
      showStep(1);
      startCycle();
    }
  }
  // 6) Top bar: mobile menu, shadow once scrolled, CTA only after the hero button has left the screen.
  var topbar = document.querySelector(".topbar");
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("hauptnav");
  if (menuBtn && nav) {
    var setMenu = function (open) { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open ? "true" : "false"); };
    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
  }
  if (topbar) {
    var onScroll = function () { topbar.classList.toggle("is-stuck", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    var heroCta = document.getElementById("hero-cta");
    if (heroCta && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        topbar.classList.toggle("show-cta", !entries[0].isIntersecting);
      }, { rootMargin: "-72px 0px 0px 0px" }).observe(heroCta);
    } else {
      topbar.classList.add("show-cta");
    }
  }
  // 7) Scroll animations (only when <html> has the class "motion", see index.html <head>).
  if (document.documentElement.classList.contains("motion")) {
    var groups = new Map();
    document.querySelectorAll(".reveal").forEach(function (el) {
      var list = groups.get(el.parentNode) || [];
      el.style.setProperty("--i", String(list.length));
      list.push(el);
      groups.set(el.parentNode, list);
    });
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); revealer.unobserve(entry.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { revealer.observe(el); });

    // Gentle parallax for the background network in the hero.
    var bg = document.querySelector(".hero-bg");
    var hero = document.querySelector(".hero");
    if (bg && hero) {
      // Draw the background net by scroll position: what is on screen draws from top to bottom,
      // the rest draws as it scrolls into view.
      var bgParts = Array.prototype.map.call(bg.querySelectorAll("line, circle"), function (el) {
        return { el: el, top: el.getBoundingClientRect().top + window.scrollY };
      }).sort(function (a, b) { return a.top - b.top; });
      var drawBg = function () {
        var y = window.scrollY;
        var limit = y + window.innerHeight * 0.9 + y * 0.2; // + parallax shift
        bgParts.forEach(function (part) {
          if (part.done || part.top > limit) { return; }
          part.done = true;
          var delay = Math.min(1.4, Math.max(0, (part.top - y) / window.innerHeight) * 1.4);
          part.el.style.transitionDelay = delay.toFixed(2) + "s";
          part.el.classList.add("on");
        });
      };
      var startBg = function () { window.requestAnimationFrame(function () { window.requestAnimationFrame(drawBg); }); };
      if (document.hidden) {
        document.addEventListener("visibilitychange", function onVis() {
          if (!document.hidden) { document.removeEventListener("visibilitychange", onVis); startBg(); }
        });
      } else { startBg(); }
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) { return; }
        ticking = true;
        window.requestAnimationFrame(function () {
          var y = window.scrollY;
          if (y < hero.offsetHeight) { bg.style.setProperty("--py", (y * 0.2).toFixed(1) + "px"); }
          drawBg();
          ticking = false;
        });
      }, { passive: true });
    }
  }
  // 8) "So funktioniert's": steps light up one after another while scrolling.
  //    Side by side (desktop), each further step needs ~220 px more scrolling; stacked (phone), each card uses its own position.
  var stepItems = document.querySelectorAll("#steps > li");
  if (stepItems.length && document.documentElement.classList.contains("motion")) {
    var stepTick = false;
    var updateSteps = function () {
      stepTick = false;
      var vh = window.innerHeight;
      var sideBySide = stepItems.length > 1 && stepItems[0].offsetTop === stepItems[1].offsetTop;
      var listTop = stepItems[0].parentNode.getBoundingClientRect().top;
      stepItems.forEach(function (li, i) {
        var top = sideBySide ? listTop + i * 220 : li.getBoundingClientRect().top;
        if (top < vh * 0.78) { li.classList.add("in"); }
      });
    };
    window.addEventListener("scroll", function () { if (!stepTick) { stepTick = true; window.requestAnimationFrame(updateSteps); } }, { passive: true });
    window.addEventListener("resize", updateSteps);
    updateSteps();
  }
})();
