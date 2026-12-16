// Small progressive enhancements. The site works without this file.
(function () {
  // The page is built on a schedule that GitHub sometimes runs hours late. If the visitor's date
  // (Reykjavík = UTC) is past the build date, bring "today" up to date here: drop finished events
  // and notices, move the "Í dag" / "Á morgun" labels and roll the week headings over.
  var built = document.documentElement.getAttribute("data-built");
  var today = new Date().toISOString().slice(0, 10);
  var dayN = function (d) { return Math.round(Date.parse(d + "T00:00:00Z") / 864e5); };
  var monday = function (n) { return n - ((n + 3) % 7); }; // day 0 (1970-01-01) was a Thursday
  if (built && today > built) {
    var t = dayN(today);
    [].forEach.call(document.querySelectorAll(".card[data-end]"), function (c) {
      if (c.dataset.end < today) c.remove();
    });
    [].forEach.call(document.querySelectorAll(".notice[data-to]"), function (n) {
      if (n.dataset.to < today) n.remove();
    });
    [].forEach.call(document.querySelectorAll(".notices, .notices-more"), function (a) {
      if (!a.querySelector(".notice")) a.remove();
    });
    [].forEach.call(document.querySelectorAll(".day[data-day]"), function (h) {
      var n = dayN(h.dataset.day), label = h.dataset.label;
      if (n < t) { h.remove(); return; }
      var rel = n === t ? "Í dag" : n === t + 1 ? "Á morgun" : "";
      h.classList.toggle("is-today", n === t);
      h.textContent = "";
      if (!rel) { h.textContent = label; return; }
      var r = document.createElement("span"); r.className = "day-rel"; r.textContent = rel;
      var s = document.createElement("span"); s.className = "day-sep"; s.textContent = "·";
      h.append(r, s, label.toLowerCase());
    });
    // Build today's "Í dag" heading in the browser, at the top of a week group.
    var makeToday = function (g) {
      var WD = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
      var MO = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
      var dd = new Date(today + "T12:00:00Z");
      var label = WD[dd.getUTCDay()] + " " + dd.getUTCDate() + ". " + MO[dd.getUTCMonth()];
      var th = document.createElement("h3");
      th.className = "day is-today"; th.dataset.day = today; th.dataset.label = label;
      var r1 = document.createElement("span"); r1.className = "day-rel"; r1.textContent = "Í dag";
      var s1 = document.createElement("span"); s1.className = "day-sep"; s1.textContent = "·";
      th.append(r1, s1, label.toLowerCase());
      g.insertBefore(th, g.querySelector(".week").nextSibling);
      return th;
    };
    // Events that started before today and are still on go under today's heading, as in a fresh build.
    var still = [].filter.call(document.querySelectorAll('.group:not([data-group="running"]) .card[data-date]'), function (c) {
      return c.dataset.date < today;
    });
    if (still.length) {
      var th = document.querySelector(".day.is-today") || makeToday(still[0].closest(".group"));
      var after = th;
      still.forEach(function (c) { after.after(c); after = c; });
    }
    [].forEach.call(document.querySelectorAll(".day-empty"), function (p) { if (p.dataset.day < today) p.remove(); });
    // A new week has started since the build: "Næsta vika" is now "Þessi vika".
    if (monday(t) > monday(dayN(built))) {
      var next = document.querySelector('.group[data-group="next"]');
      var cur = document.querySelector('.group[data-group="this"]');
      if (next) {
        if (cur) [].forEach.call(next.querySelectorAll(".card, .day, .year-break"), function (el) { cur.appendChild(el); });
        else { next.dataset.group = "this"; next.querySelector(".week").textContent = "Þessi vika"; cur = next; }
      }
      if (cur) [].forEach.call(cur.querySelectorAll(".card"), function (c) { c.dataset.week = "this"; });
    }
    // Nothing on today: say so, as a fresh build would.
    var cur2 = document.querySelector('.group[data-group="this"]');
    if (cur2 && !document.querySelector(".day.is-today")) {
      var h0 = makeToday(cur2), p0 = document.createElement("p"), a0 = document.createElement("a");
      p0.className = "day-empty"; p0.dataset.day = today; p0.textContent = "Ekkert er skráð í dag. ";
      var tip = document.querySelector('a[href^="mailto:"]');
      a0.href = tip ? tip.getAttribute("href") : "#"; a0.textContent = "Veistu um eitthvað?";
      p0.appendChild(a0); h0.after(p0);
    }
    [].forEach.call(document.querySelectorAll(".group"), function (g) {
      if (!g.querySelector(".card, .day-empty")) g.remove();
    });
  }

  // Filter chips on the homepage (Allt / Þessi vika / Námskeið).
  var bar = document.querySelector(".filters[hidden]");
  if (bar) {
    bar.hidden = false;
    var cards = [].slice.call(document.querySelectorAll(".card"));
    var groups = [].slice.call(document.querySelectorAll(".group"));
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-filter]");
      if (!b) return;
      [].forEach.call(bar.querySelectorAll(".chip"), function (c) { c.classList.toggle("is-on", c === b); });
      var f = b.getAttribute("data-filter");
      cards.forEach(function (c) {
        c.hidden = !(f === "all" || (f === "this" && c.dataset.week === "this") || (f === "course" && c.dataset.course === "1"));
      });
      var quiet = document.querySelector(".day-empty");
      if (quiet) quiet.hidden = f === "course";
      groups.forEach(function (g) { g.hidden = !g.querySelector(".card:not([hidden])") && !(quiet && !quiet.hidden && g.contains(quiet)); });
      // A day heading is shown only while at least one of its cards is visible.
      [].forEach.call(document.querySelectorAll(".day"), function (d) {
        var el = d.nextElementSibling, any = false;
        if (el && el.classList.contains("day-empty")) { d.hidden = el.hidden; return; }
        while (el && !el.classList.contains("day") && !el.classList.contains("year-break")) {
          if (el.classList.contains("card") && !el.hidden) { any = true; break; }
          el = el.nextElementSibling;
        }
        d.hidden = !any;
      });
      // Likewise the "2027" divider, if none of the cards after it are visible.
      [].forEach.call(document.querySelectorAll(".year-break"), function (y) {
        var el = y.nextElementSibling, any = false;
        while (el && !el.classList.contains("year-break")) {
          if (el.classList.contains("card") && !el.hidden) { any = true; break; }
          el = el.nextElementSibling;
        }
        y.hidden = !any;
      });
    });
  }
  // Until a mailing list is connected (signupAction in site.json), the form only explains itself.
  var form = document.querySelector(".signup[data-inactive]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = document.getElementById("signup-status");
      if (s) s.textContent = "Skráning opnar fljótlega. Takk fyrir áhugann!";
    });
  }
})();
