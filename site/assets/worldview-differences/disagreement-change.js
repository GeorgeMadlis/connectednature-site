/*
  Hypothetical before-and-after example for Figure 6 of "How Much Do We Really Disagree?".
  Runs entirely in the page. Nothing is stored, tracked or sent anywhere.
  The form is hidden in the HTML and shown only when this script runs, so the figure and
  its explanation remain complete without JavaScript.
*/
(function () {
  "use strict";

  var MESSAGES = {
    en: {
      invalid: "Enter two numbers from 0 to 100.",
      decrease: function (p, a, b, pct) {
        return "Perceived disagreement fell by " + p + " " + (p === "1" ? "point" : "points") +
          ", from " + a + " to " + b + ". That is a relative reduction of " + pct + "%.";
      },
      increase: function (p, a, b, pct) {
        return "Perceived disagreement rose by " + p + " " + (p === "1" ? "point" : "points") +
          ", from " + a + " to " + b + ". That is a relative increase of " + pct + "%.";
      },
      increaseFromZero: function (p, b) {
        return "Perceived disagreement rose by " + p + " " + (p === "1" ? "point" : "points") +
          ", from 0 to " + b + ". No percentage is shown. With a starting score of zero, a " +
          "relative change would require dividing by zero, so it is undefined.";
      },
      unchanged: function (a) {
        return "Perceived disagreement is unchanged at " + a + ". The change is 0 points (0%).";
      },
      unchangedZero: "Perceived disagreement is unchanged at 0. The change is 0 points. The " +
        "percentage is undefined because the starting score is zero.",
      caveat: "This describes a change in perceived disagreement. It cannot show how much of " +
        "the original disagreement came from miscommunication."
    },
    et: {
      invalid: "Sisesta kaks arvu vahemikus 0–100.",
      decrease: function (p, a, b, pct) {
        return "Tajutud erimeelsus vähenes " + p + " punkti võrra (algväärtus " + a +
          ", lõppväärtus " + b + "). Suhteline vähenemine on " + pct + "%.";
      },
      increase: function (p, a, b, pct) {
        return "Tajutud erimeelsus suurenes " + p + " punkti võrra (algväärtus " + a +
          ", lõppväärtus " + b + "). Suhteline suurenemine on " + pct + "%.";
      },
      increaseFromZero: function (p, b) {
        return "Tajutud erimeelsus suurenes " + p + " punkti võrra (algväärtus 0, lõppväärtus " +
          b + "). Protsenti ei näidata. Kui algväärtus on null, tuleks suhtelise muutuse " +
          "leidmiseks jagada nulliga, seega on see määramata.";
      },
      unchanged: function (a) {
        return "Tajutud erimeelsus ei muutunud (" + a + "). Muutus on 0 punkti (0%).";
      },
      unchangedZero: "Tajutud erimeelsus ei muutunud (0). Muutus on 0 punkti. Protsent on " +
        "määramata, sest algväärtus on null.",
      caveat: "See kirjeldab tajutud erimeelsuse muutust. See ei näita, kui suur osa algsest " +
        "erimeelsusest tulenes valesti mõistmisest."
    }
  };

  function parseScore(input) {
    var raw = String(input.value).trim().replace(",", ".");
    if (raw === "") return NaN;
    var value = Number(raw);
    if (!isFinite(value) || value < 0 || value > 100) return NaN;
    return value;
  }

  function describe(before, after, lang) {
    var m = MESSAGES[lang] || MESSAGES.en;
    var fmt = new Intl.NumberFormat(lang === "et" ? "et-EE" : "en-GB", { maximumFractionDigits: 1 });
    var points = Math.abs(after - before);
    var p = fmt.format(points);
    var a = fmt.format(before);
    var b = fmt.format(after);
    var text;

    if (after === before) {
      text = before === 0 ? m.unchangedZero : m.unchanged(a);
    } else if (before === 0) {
      text = m.increaseFromZero(p, b);
    } else if (after < before) {
      text = m.decrease(p, a, b, fmt.format((100 * (before - after)) / before));
    } else {
      text = m.increase(p, a, b, fmt.format((100 * (after - before)) / before));
    }
    return text + " " + m.caveat;
  }

  function setUp(form) {
    var lang = (document.documentElement.lang || "en").slice(0, 2);
    var beforeInput = form.querySelector("[data-before]");
    var afterInput = form.querySelector("[data-after]");
    var output = form.querySelector("[data-result]");
    var resetButton = form.querySelector("[data-reset]");
    if (!beforeInput || !afterInput || !output) return;

    var defaults = { before: beforeInput.defaultValue, after: afterInput.defaultValue };

    function update() {
      var before = parseScore(beforeInput);
      var after = parseScore(afterInput);
      var m = MESSAGES[lang] || MESSAGES.en;
      var valid = !isNaN(before) && !isNaN(after);
      beforeInput.setAttribute("aria-invalid", String(isNaN(before)));
      afterInput.setAttribute("aria-invalid", String(isNaN(after)));
      output.textContent = valid ? describe(before, after, lang) : m.invalid;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      update();
    });
    form.addEventListener("input", update);
    if (resetButton) {
      resetButton.addEventListener("click", function () {
        beforeInput.value = defaults.before;
        afterInput.value = defaults.after;
        update();
        beforeInput.focus();
      });
    }

    form.hidden = false;
    update();
  }

  var forms = document.querySelectorAll("form[data-disagreement-example]");
  for (var i = 0; i < forms.length; i += 1) {
    setUp(forms[i]);
  }

  if (typeof window !== "undefined") {
    window.ConnectedNatureDisagreementExample = { describe: describe };
  }
})();
