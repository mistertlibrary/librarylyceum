(function () {
  "use strict";

  var STOP = ["and", "the", "for", "with", "of", "in", "on", "to", "a", "an", "or",
              "at", "by", "is", "it", "my", "i", "about", "what", "should", "how"];

  var GUARD = "(?<!(?:latin|african|native|mexican|asian|arab|anglo|central|south|north|pan) )";

  function fold(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[‘’'`]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9.+]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function finish(s) {
    return s.replace(/\./g, "").replace(/\s+/g, " ").trim();
  }

  function escRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function compile(rings, querySide) {
    var map = {}, members = [];
    (rings || []).forEach(function (ring) {
      var all = (ring.m || []).map(fold).filter(Boolean);
      if (!all.length) return;
      var canon = finish(all[0]);
      var use = querySide ? all.concat((ring.q || []).map(fold)) : all;
      use.forEach(function (m) {
        if (map[m] === undefined) { map[m] = canon; members.push(m); }
      });
    });
    if (!members.length) return null;
    members.sort(function (a, b) { return b.length - a.length; });
    var alts = members.map(function (m) {
      return (/^american /.test(m) ? GUARD : "") + escRe(m);
    });
    return {
      re: new RegExp("(?<![a-z0-9])(?:" + alts.join("|") + ")(?![a-z0-9])", "g"),
      map: map
    };
  }

  function canon(s, table) {
    var f = fold(s);
    if (table) f = f.replace(table.re, function (m) { return table.map[m]; });
    return finish(f);
  }

  function tokens(s) {
    return s ? s.split(" ") : [];
  }

  function within(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var low = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
                          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < low) low = cur[j];
      }
      if (low > max) return false;
      prev = cur;
    }
    return prev[b.length] <= max;
  }

  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function wordScore(word, tok) {
    if (tok === word) return 1;
    var n = word.length;
    if (n <= 3) return 0;
    if (stem(tok) === stem(word)) return 0.95;
    if (tok.indexOf(word) === 0) return 0.8;
    if (n >= 6 && within(word, tok, Math.max(1, Math.floor(n / 10)))) return 0.6;
    return 0;
  }

  function bestIn(word, toks) {
    var best = 0;
    for (var i = 0; i < toks.length && best < 1; i++) {
      var s = wordScore(word, toks[i]);
      if (s > best) best = s;
    }
    return best;
  }

  function phraseIn(words, toks) {
    var n = words.length, best = 0;
    for (var i = 0; i + n <= toks.length; i++) {
      var sum = 0, ok = true;
      for (var k = 0; k < n; k++) {
        var s = k === n - 1 ? wordScore(words[k], toks[i + k])
                            : (words[k] === toks[i + k] ? 1 : 0);
        if (!s) { ok = false; break; }
        sum += s;
      }
      if (ok && sum / n > best) best = sum / n;
    }
    return best;
  }

  function blend(scores) {
    var max = 0, sum = 0;
    scores.forEach(function (x) { sum += x; if (x > max) max = x; });
    return max + 0.25 * (sum - max);
  }

  function create(records, fields, rings) {
    var recTable = compile(rings, false);
    var qTable = compile(rings, true);

    var prepared = records.map(function (r) {
      return fields.map(function (f) {
        var v = r[f.name];
        if (Array.isArray(v)) v = v.join(" ; ");
        return tokens(canon(v, recTable));
      });
    });

    function query(q) {
      var c = canon(q, qTable);
      var all = tokens(c);
      var words = all.filter(function (w) { return w.length > 1 && STOP.indexOf(w) === -1; });
      return { text: c, all: all, words: words };
    }

    function search(q) {
      var p = query(q);
      if (!p.all.length) return [];

      var phrase = [], loose = [];
      prepared.forEach(function (toks, at) {
        var ps = blend(fields.map(function (f, i) { return f.weight * phraseIn(p.all, toks[i]); }));
        if (ps > 0) { phrase.push({ at: at, s: ps }); return; }

        if (!p.words.length || (p.words.length === 1 && p.all.length === 1)) return;
        var total = 0;
        for (var w = 0; w < p.words.length; w++) {
          var best = 0;
          fields.forEach(function (f, i) {
            var s = f.weight * bestIn(p.words[w], toks[i]);
            if (s > best) best = s;
          });
          if (!best) return;
          total += best;
        }
        loose.push({ at: at, s: total });
      });

      function order(a, b) { return (b.s - a.s) || (a.at - b.at); }
      phrase.sort(order);
      loose.sort(order);
      return phrase.concat(loose).map(function (x) { return records[x.at]; });
    }

    function matchesAny(q, text) {
      var p = query(q);
      if (!p.words.length) return false;
      var toks = tokens(canon(text, recTable));
      return p.words.some(function (w) { return bestIn(w, toks) > 0; });
    }

    return {
      search: search,
      matchesAny: matchesAny,
      canonQuery: function (q) { return query(q).text; },
      expands: function (q) {
        if (!qTable) return false;
        qTable.re.lastIndex = 0;
        var hit = qTable.re.test(fold(q));
        qTable.re.lastIndex = 0;
        return hit;
      },
      canonText: function (t) { return canon(t, recTable); }
    };
  }

  window.LyceumMatch = { create: create, fold: fold };
})();
