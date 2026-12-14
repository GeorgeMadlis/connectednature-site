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
      fields: { before: "Before discussion", after: "After discussion" },
      empty: function (f) { return f + ": enter a score. Use a whole number from 0 to 100."; },
      notNumber: function (f) { return f + ": that is not a number. Use a whole number from 0 to 100."; },
      fractional: function (f) {
        return f + ": use a whole number from 0 to 100, such as 55. Decimal scores are not " +
          "accepted, because the example works in whole points and will not round your entry.";
      },
      range: function (f) { return f + ": the score must be a whole number from 0 to 100."; },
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
      fields: { before: "Enne arutelu", after: "Pärast arutelu" },
      empty: function (f) { return f + ": sisesta hinne. Kasuta täisarvu vahemikus 0–100."; },
      notNumber: function (f) { return f + ": see ei ole arv. Kasuta täisarvu vahemikus 0–100."; },
      fractional: function (f) {
        return f + ": kasuta täisarvu vahemikus 0–100, näiteks 55. Komakohaga hindeid ei " +
          "arvestata, sest näide kasutab täispunkte ega ümarda sisestatud väärtust.";
      },
      range: function (f) { return f + ": hinne peab olema täisarv vahemikus 0–100."; },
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

  /*
    Scores must be whole numbers from 0 to 100. Fractional entries are rejected with a message,
    never rounded: with a starting score such as 0.01, a relative change would be dominated by
    an invisible fraction of a point.
    Returns { value: number } or { error: "empty" | "notNumber" | "fractional" | "range" }.
  */
  function parseScore(input) {
    var raw = String(input.value).trim();
    if (raw === "") {
      return { error: input.validity && input.validity.badInput ? "notNumber" : "empty" };
    }
    if (!/^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(raw)) return { error: "notNumber" };
    var value = Number(raw.replace(",", "."));
    if (!isFinite(value)) return { error: "notNumber" };
    if (Math.floor(value) !== value) return { error: "fractional" };
    if (value < 0 || value > 100) return { error: "range" };
    return { value: value };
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
      var problems = [];
      if (before.error) problems.push(m[before.error](m.fields.before));
      if (after.error) problems.push(m[after.error](m.fields.after));
      beforeInput.setAttribute("aria-invalid", String(Boolean(before.error)));
      afterInput.setAttribute("aria-invalid", String(Boolean(after.error)));
      output.textContent = problems.length ? problems.join(" ") :
        describe(before.value, after.value, lang);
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
    window.ConnectedNatureDisagreementExample = { describe: describe, parseScore: parseScore };
  }
})();
