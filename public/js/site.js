/* Kernwissen – small helpers. No cookies, no tracking, no external requests. */
(function () {
  "use strict";

  // 1) Referral code from the link (?ref=ihk-muenchen) -> pre-fills the form field.
  var params = new URLSearchParams(window.location.search);
  var ref = (params.get("ref") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 60);
  var refField = document.getElementById("ref");
  if (refField && ref) { refField.value = ref; }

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
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      ok.classList.remove("show");
      err.classList.remove("show");
      var action = form.getAttribute("action");
      if (action.indexOf("HIER_EINTRAGEN") !== -1) {
        err.textContent = "Das Formular ist noch nicht verbunden (siehe README, Schritt Formular).";
        err.classList.add("show");
        return;
      }
      fetch(action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      }).then(function (res) {
        if (res.ok) {
          form.reset();
          if (refField && ref) { refField.value = ref; }
          ok.classList.add("show");
        } else {
          throw new Error("bad status");
        }
      }).catch(function () {
        err.textContent = "Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie uns direkt per E-Mail.";
        err.classList.add("show");
      });
    });
  }
})();
