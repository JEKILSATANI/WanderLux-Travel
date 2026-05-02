
// WanderLux Trip Cost Calculator logic.
// Formula: dailyRate(destination) × days × travellers × styleMultiplier(style)
// Displays amounts in AUD (en-AU) via WanderLux.currency from main.js.
 

(function () {
  "use strict";

  var DESTINATION_RATES = {
    "Paris, France": 125,
    "Sydney & New South Wales": 248,
    "Gold Coast, Queensland": 218,
    "Tokyo, Japan": 138,
    "Melbourne & Victoria": 235,
    "Bali, Indonesia": 185,
    "New York City, USA": 162,
    "Cairns & Great Barrier Reef": 252,
    "Hobart & Tasmania": 242,
    "Uluru / Red Centre": 298,
    "Maldives": 268,
    "Swiss Alps, Switzerland": 210,
    "Santorini, Greece": 148
  };

  var STYLE_MULTIPLIERS = {
    budget: 1,
    standard: 1.38,
    luxury: 1.88
  };

  var STYLE_LABELS = {
    budget: "Budget",
    standard: "Standard",
    luxury: "Luxury"
  };

  function currency(n) {
    return window.WanderLux && typeof WanderLux.currency === "function"
      ? WanderLux.currency(n)
      : new Intl.NumberFormat("en-AU", {
          style: "currency",
          currency: "AUD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(n);
  }

  function compute(destKey, travellers, days, styleKey) {
    var base = DESTINATION_RATES[destKey];
    if (typeof base !== "number") return null;

    var mult = STYLE_MULTIPLIERS[styleKey];
    if (typeof mult !== "number") mult = STYLE_MULTIPLIERS.standard;

    var travellersNum = Number(travellers);
    var daysNum = Number(days);
    if (!(travellersNum > 0) || !(daysNum > 0)) return null;

    var raw = base * travellersNum * daysNum * mult;
    var total = Math.round(raw * 100) / 100;
    var label = STYLE_LABELS[styleKey] || "Standard";

    return {
      total: total,
      basePerDayPerTraveller: base,
      multiplier: mult,
      message:
        "Estimated cost for " +
        travellersNum +
        " traveller" +
        (travellersNum === 1 ? "" : "s") +
        " to " +
        destKey +
        " for " +
        daysNum +
        " day" +
        (daysNum === 1 ? "" : "s") +
        ": " +
        currency(total) +
        " – " +
        label +
        " Package",
      breakdown:
        currency(base) +
        "/day/traveller base × " +
        daysNum +
        " days × " +
        travellersNum +
        " travellers × " +
        mult +
        " (" +
        label +
        " multiplier) — indicative AUD"
    };
  }

  function populateDestinations(selectEl) {
    if (!selectEl) return;
    Object.keys(DESTINATION_RATES).sort().forEach(function (name) {
      var opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name + " (from " + currency(DESTINATION_RATES[name]) + "/day)";
      selectEl.appendChild(opt);
    });
  }

  function attach() {
    var form = document.getElementById("trip-calculator-form");
    if (!form) return;

    var dest = document.getElementById("calc-destination");
    var travellers = document.getElementById("calc-travellers");
    var days = document.getElementById("calc-days");
    var styleSel = document.getElementById("calc-style");
    var outTotal = document.getElementById("calc-output-total");
    var outMsg = document.getElementById("calc-output-message");
    var outBreak = document.getElementById("calc-output-breakdown");

    populateDestinations(dest);

    function refresh() {
      var res = compute(dest.value, travellers.value, days.value, styleSel.value);

      if (!res || !outTotal || !outMsg || !outBreak) return;

      outTotal.textContent = currency(res.total);
      outMsg.textContent = res.message;
      outBreak.textContent = res.breakdown;
    }

    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    refresh();
  }

  document.addEventListener("DOMContentLoaded", attach);
})();
