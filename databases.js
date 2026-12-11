
(function () {
  "use strict";

  var DEFAULT_VIEW = "az";

  var esc      = window.Lyceum.escHtml;
  var paras    = window.Lyceum.paragraphs;
  var slug     = window.Lyceum.slug;
  var pipeList = window.Lyceum.pipeList;
  var debounce = window.Lyceum.debounce;
  var ARROW    = window.Lyceum.externalArrow;
  var NEWTAB   = window.Lyceum.newTabNote;

  var SUBJECTS      = window.SUBJECTS;
  var SUBJECT_DESCS = window.SUBJECT_DESCS;

  var allDatabases  = [];
  var matcher       = null;
  var activeSubject = "All";
  var activeVendor  = "All";
  var VENDORS       = [];
  var activeLevel   = "All";
  var LEVELS        = [];
  var LEVEL_ORDER   = ["Elementary", "Middle school", "Middle and high school", "High school", "College", "Multiple levels", "General adult", "For teachers"];
  var searchQuery   = "";
  var activeView    = DEFAULT_VIEW;



  function readStateFromUrl() {
    var p = new URLSearchParams(window.location.search);
    var f = p.get("filter");
    activeSubject = (f && SUBJECTS.indexOf(f) !== -1) ? f : "All";
    var vn = p.get("vendor");
    activeVendor  = (vn && VENDORS.indexOf(vn) !== -1) ? vn : "All";
    var lv = p.get("level");
    activeLevel   = (lv && LEVELS.indexOf(lv) !== -1) ? lv : "All";
    searchQuery   = p.get("q") || "";
    var v = p.get("view");
    activeView    = (v === "grouped" || v === "az") ? v : DEFAULT_VIEW;
  }

  function writeStateToUrl(push) {
    var p = new URLSearchParams();
    if (activeSubject !== "All") p.set("filter", activeSubject);
    if (activeVendor !== "All") p.set("vendor", activeVendor);
    if (activeLevel !== "All") p.set("level", activeLevel);
    if (searchQuery) p.set("q", searchQuery);
    if (activeView !== DEFAULT_VIEW) p.set("view", activeView);
    var qs = p.toString();
    var url = window.location.pathname + (qs ? "?" + qs : "");
    if (push) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
  }



  function buildFilterControls() {
    var bar = document.getElementById("filter-bar");
    var sel = document.getElementById("filter-select");
    bar.innerHTML = "";
    sel.innerHTML = "";

    var present = SUBJECTS.filter(function (s) {
      return allDatabases.some(function (d) { return d.subjects.indexOf(s) !== -1; });
    });

    function addButton(value, label) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn";
      btn.dataset.subject = value;
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = label;
      btn.addEventListener("click", function () { setFilter(value); });
      bar.appendChild(btn);

      var opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      sel.appendChild(opt);
    }

    addButton("All", "All");
    present.forEach(function (s) { addButton(s, s); });

    sel.addEventListener("change", function () { setFilter(this.value); });

    var vsel = document.getElementById("vendor-select");
    vsel.innerHTML = "";
    if (VENDORS.length) {
      var all = document.createElement("option");
      all.value = "All";
      all.textContent = "All";
      vsel.appendChild(all);
      VENDORS.forEach(function (v) {
        var opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        vsel.appendChild(opt);
      });
      vsel.addEventListener("change", function () { setVendor(this.value); });
      document.getElementById("vendor-wrap").hidden = false;
    }

    var lsel = document.getElementById("level-select");
    lsel.innerHTML = "";
    if (LEVELS.length) {
      ["All"].concat(LEVELS).forEach(function (v) {
        var opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        lsel.appendChild(opt);
      });
      lsel.addEventListener("change", function () { setLevel(this.value); });
      document.getElementById("level-wrap").hidden = false;
    }
  }

  function syncFilterControls() {
    var buttons = document.querySelectorAll(".filter-btn");
    Array.prototype.forEach.call(buttons, function (b) {
      var match = b.dataset.subject === activeSubject;
      b.classList.toggle("active", match);
      b.setAttribute("aria-pressed", String(match));
    });

    var sel = document.getElementById("filter-select");
    if (sel) sel.value = activeSubject;

    var vsel = document.getElementById("vendor-select");
    if (vsel && VENDORS.length) vsel.value = activeVendor;

    var lsel = document.getElementById("level-select");
    if (lsel && LEVELS.length) lsel.value = activeLevel;

    var panel = document.getElementById("subject-desc-panel");
    if (activeSubject !== "All" && SUBJECT_DESCS[activeSubject]) {
      panel.textContent = SUBJECT_DESCS[activeSubject];
      panel.classList.add("visible");
    } else {
      panel.textContent = "";
      panel.classList.remove("visible");
    }
  }



  function effectiveView() {
    if (searchQuery.length >= 2) return "az";
    if (activeSubject !== "All" || activeVendor !== "All" || activeLevel !== "All") return "az";
    return activeView;
  }

  function syncToolbar() {
    var view = effectiveView();
    var az = document.getElementById("view-az");
    var gr = document.getElementById("view-grouped");
    var groupingAvailable = (activeSubject === "All" && activeVendor === "All" && activeLevel === "All" && searchQuery.length < 2);

    az.classList.toggle("active", view === "az");
    gr.classList.toggle("active", view === "grouped");
    az.setAttribute("aria-pressed", String(view === "az"));
    gr.setAttribute("aria-pressed", String(view === "grouped"));
    gr.disabled = !groupingAvailable;
    gr.title = groupingAvailable ? "" : "Available when browsing all subjects without a search";

    var filtering = (activeSubject !== "All" || activeVendor !== "All" || activeLevel !== "All" || searchQuery.length > 0);
    document.getElementById("state-wrap").style.display = filtering ? "flex" : "none";
    document.getElementById("state-sep").style.display  = filtering ? "block" : "none";
  }

  function setFilter(subject) {
    activeSubject = subject;
    writeStateToUrl(true);
    syncFilterControls();
    syncToolbar();
    render();
  }

  function setVendor(vendor) {
    activeVendor = vendor;
    writeStateToUrl(true);
    syncFilterControls();
    syncToolbar();
    render();
  }

  function setLevel(level) {
    activeLevel = level;
    writeStateToUrl(true);
    syncFilterControls();
    syncToolbar();
    render();
  }

  function setView(view) {
    activeView = view;
    writeStateToUrl(true);
    syncToolbar();
    render();
  }

  function clearAll() {
    activeSubject = "All";
    activeVendor = "All";
    activeLevel = "All";
    searchQuery = "";
    document.getElementById("search-input").value = "";
    writeStateToUrl(true);
    syncFilterControls();
    syncToolbar();
    render();
    document.getElementById("search-input").focus();
  }

  function copyLink() {
    var url = window.location.href;
    var btn = document.getElementById("copy-btn");
    function confirmCopy() {
      btn.textContent = "Link copied!";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = "Copy link to this view";
        btn.classList.remove("copied");
      }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(confirmCopy, function () { prompt("Copy this link:", url); });
    } else {
      prompt("Copy this link:", url);
    }
  }



  function cardHtml(db) {
    var tags = db.subjects.map(function (s) {
      return '<span class="db-tag">' + esc(s) + "</span>";
    }).join("");

    return '<article class="db-card">' +
      (db.vendor ? '<p class="db-card-vendor">' + esc(db.vendor) + "</p>" : "") +
      '<div class="db-card-header">' +
        '<a class="db-card-name" href="' + esc(db.url) + '" target="_blank" rel="noopener noreferrer">' +
          esc(db.name) + NEWTAB +
        "</a>" +
        ARROW +
      "</div>" +
      '<div class="db-card-desc">' + paras(db.desc) + "</div>" +
      (db.level ? '<p class="db-card-level">Reading level: ' + esc(db.level) + "</p>" : "") +
      (tags ? '<div class="db-card-tags">' + tags + "</div>" : "") +
      "</article>";
  }

  function levelFits(level, wanted) {
    if (level === wanted) return true;
    if (wanted === "General adult" || wanted === "For teachers" || wanted === "Multiple levels") return false;
    if (level === "Multiple levels") return true;
    return level === "Middle and high school" && (wanted === "Middle school" || wanted === "High school");
  }

  function matchingResults() {
    var results = allDatabases;
    if (searchQuery.length >= 2 && matcher) {
      results = matcher.search(searchQuery);
    }
    if (activeVendor !== "All") {
      results = results.filter(function (d) { return d.vendor === activeVendor; });
    }
    if (activeLevel !== "All") {
      results = results.filter(function (d) { return levelFits(d.level, activeLevel); });
    }
    if (activeSubject !== "All") {
      results = results.filter(function (d) { return d.subjects.indexOf(activeSubject) !== -1; });
    }
    return results;
  }

  function groupFor(results, subject) {
    var group = results.filter(function (d) { return d.subjects.indexOf(subject) !== -1; });
    var pinned = group.filter(function (d) { return d.primary === subject; });
    var rest   = group.filter(function (d) { return d.primary !== subject; });
    return pinned.concat(rest);
  }

  function measureIndex() {
    var index = document.getElementById("subject-index");
    var h = index.hidden ? 0 : index.getBoundingClientRect().height;
    document.documentElement.style.setProperty("--index-height", Math.round(h) + "px");
  }

  function render() {
    var grid  = document.getElementById("db-grid");
    var meta  = document.getElementById("results-meta");
    var index = document.getElementById("subject-index");
    var results = matchingResults();
    var view = effectiveView();

    var total = allDatabases.length;
    var shown = results.length;

    meta.innerHTML = (searchQuery || activeSubject !== "All" || activeVendor !== "All" || activeLevel !== "All")
      ? "Showing <strong>" + shown + "</strong> of " + total + " databases"
      : total + " databases in the collection";

    if (results.length === 0) {
      index.hidden = true;
      measureIndex();
      grid.className = "";
      grid.innerHTML =
        '<div class="empty-state"><p>Nothing matched that search. Try different keywords, or clear the filter and browse by subject.</p></div>';
      return;
    }

    if (view === "grouped") {
      var html = "";
      var links = "";

      SUBJECTS.forEach(function (subject) {
        var group = groupFor(results, subject);
        if (group.length === 0) return;

        var id = "subject-" + slug(subject);
        links += '<a class="subject-index-link" href="#' + id + '">' + esc(subject) + "</a>";

        html += '<section class="subject-group" id="' + id + '" aria-labelledby="' + id + '-h">' +
          '<h2 class="subject-group-heading" id="' + id + '-h">' + esc(subject) +
            '<span class="subject-group-count">' + group.length + "</span>" +
          "</h2>" +
          '<div class="subject-group-grid">' + group.map(cardHtml).join("") + "</div>" +
        "</section>";
      });

      var orphans = results.filter(function (d) {
        return !d.subjects.some(function (s) { return SUBJECTS.indexOf(s) !== -1; });
      });
      if (orphans.length) {
        html += '<section class="subject-group" id="subject-other" aria-labelledby="subject-other-h">' +
          '<h2 class="subject-group-heading" id="subject-other-h">Other' +
            '<span class="subject-group-count">' + orphans.length + "</span>" +
          "</h2>" +
          '<div class="subject-group-grid">' + orphans.map(cardHtml).join("") + "</div>" +
        "</section>";
        links += '<a class="subject-index-link" href="#subject-other">Other</a>';
      }

      index.innerHTML = links;
      index.hidden = false;
      grid.className = "";
      grid.innerHTML = html;
      measureIndex();
    } else {
      index.hidden = true;
      measureIndex();
      grid.className = "db-grid";
      grid.innerHTML = results.map(cardHtml).join("");
    }
  }



  function boot() {
    readStateFromUrl();

    var input = document.getElementById("search-input");
    input.value = searchQuery;
    input.addEventListener("input", debounce(function () {
      searchQuery = this.value.trim();
      writeStateToUrl(false);
      syncToolbar();
      render();
    }, 150));

    document.getElementById("view-az").addEventListener("click", function () { setView("az"); });
    document.getElementById("view-grouped").addEventListener("click", function () { setView("grouped"); });
    document.getElementById("clear-btn").addEventListener("click", clearAll);
    document.getElementById("copy-btn").addEventListener("click", copyLink);

    window.addEventListener("resize", debounce(measureIndex, 120));

    window.addEventListener("popstate", function () {
      readStateFromUrl();
      document.getElementById("search-input").value = searchQuery;
      syncFilterControls();
      syncToolbar();
      render();
    });

    var extra = {}, rings = [];

    function start() {
      Papa.parse("data/databases.csv", {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function (results) {
          var seen = {};
          allDatabases = results.data.map(function (row) {
            var name = (row.Name || "").trim();
            var x = extra[name.toLowerCase()] || {};
            return {
              name:     name,
              url:      (row.URL         || "").trim(),
              desc:     (row.Description || "").trim(),
              subjects: pipeList(row.Subjects),
              primary:  (row.Primary     || "").trim(),
              keywords: x.keywords || [],
              vendor:   x.vendor || "",
              aliases:  x.aliases || [],
              level:    x.level || ""
            };
          }).filter(function (d) {
            if (!d.name || !d.url) return false;
            var key = d.name.toLowerCase();
            if (seen[key]) return false;
            seen[key] = true;
            return true;
          });

          allDatabases.sort(function (a, b) { return a.name.localeCompare(b.name); });

          LEVELS = LEVEL_ORDER.filter(function (l) {
            return allDatabases.some(function (d) { return d.level === l; });
          });

          VENDORS = allDatabases.map(function (d) { return d.vendor; })
            .filter(function (v, i, a) { return v && a.indexOf(v) === i; })
            .sort(function (a, b) { return a.localeCompare(b); });

          matcher = window.LyceumMatch.create(allDatabases, [
            { name: "name",     weight: 3 },
            { name: "desc",     weight: 1 },
            { name: "keywords", weight: 1.5 },
            { name: "subjects", weight: 1 },
            { name: "vendor",   weight: 1 },
            { name: "aliases",  weight: 1 }
          ], rings);

          readStateFromUrl();
          document.getElementById("search-input").value = searchQuery;
          buildFilterControls();
          syncFilterControls();
          syncToolbar();
          render();
        },
        error: function () {
          document.getElementById("db-grid").innerHTML =
            '<div class="empty-state"><p>Could not load data/databases.csv.</p></div>';
        }
      });
    }

    fetch("data/search-index.json")
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        rings = data.rings || [];
        (data.records || []).forEach(function (r) {
          if (r.type === "database") extra[r.title.toLowerCase()] = r;
        });
      })
      .catch(function () {})
      .then(start);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
