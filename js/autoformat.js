/* ============================================================
   autoformat.js — Formatação estratégica automática
   Normaliza conteúdo, gera resumo e ordena seções por estratégia
   ============================================================ */

const AutoFormat = (function () {
  'use strict';

  const BAD = (typeof CVConstants !== 'undefined')
    ? CVConstants.BAD_SYMBOLS
    : require('./constants.js').BAD_SYMBOLS;

  const MONTHS = {
    jan: '01', janeiro: '01', january: '01',
    fev: '02', fevereiro: '02', feb: '02', february: '02',
    mar: '03', marco: '03', março: '03', march: '03',
    abr: '04', abril: '04', apr: '04', april: '04',
    mai: '05', maio: '05', may: '05',
    jun: '06', junho: '06', june: '06',
    jul: '07', julho: '07', july: '07',
    ago: '08', agosto: '08', aug: '08', august: '08',
    set: '09', setembro: '09', sep: '09', september: '09',
    out: '10', outubro: '10', oct: '10', october: '10',
    nov: '11', novembro: '11', november: '11',
    dez: '12', dezembro: '12', dec: '12', december: '12'
  };

  function pad2(n) {
    return String(n).length === 1 ? '0' + n : String(n);
  }

  function cleanText(s) {
    return String(s == null ? '' : s).replace(BAD, '').replace(/[ \t]{2,}/g, ' ').trim();
  }

  function normalizeDate(s) {
    const v = String(s == null ? '' : s).trim();
    if (!v) return '';
    const low = v.toLowerCase();
    if (low === 'atual' || low === 'presente' || low === 'hoje') return 'Atual';
    let m;
    m = low.match(/^(\d{1,2})[\/\-. ]+(\d{4})$/);
    if (m) return pad2(parseInt(m[1], 10)) + '/' + m[2];
    m = low.match(/^(\d{4})[\/\-. ]+(\d{1,2})$/);
    if (m) return pad2(parseInt(m[2], 10)) + '/' + m[1];
    m = low.match(/^([a-zà-ú]{3,9})(?:\s+de\s+|[\/\-. ]+)(\d{4})$/);
    if (m && MONTHS[m[1]]) return MONTHS[m[1]] + '/' + m[2];
    if (/^\d{4}$/.test(low)) return v;
    return v;
  }

  function cleanLine(l) {
    return cleanText(l)
      .replace(/^[\s\-*•▪◦‣>·]+/, '')
      .replace(/\s+$/, '')
      .replace(/\*+$/, '');
  }

  function normalizeBullets(text) {
    const seen = {};
    const out = [];
    String(text || '').split('\n').forEach(function (raw) {
      let l = cleanLine(raw);
      if (!l) return;
      l = l.charAt(0).toUpperCase() + l.slice(1);
      const k = l.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      out.push(l);
    });
    return out.join('\n');
  }

  function parseDate(str) {
    let m = String(str || '').match(/(\d{1,2})\/(\d{4})/);
    if (m) return new Date(+m[2], +m[1] - 1, 1);
    m = String(str || '').match(/(\d{4})/);
    if (m) return new Date(+m[0], 0, 1);
    return null;
  }

  function computeYears(exp) {
    let total = 0;
    (exp || []).forEach(function (x) {
      const start = parseDate(x.start);
      const end = x.current ? new Date() : parseDate(x.end);
      if (start && end && end >= start) {
        total += (end - start) / (365.25 * 24 * 3600 * 1000);
      }
    });
    return Math.round(total * 10) / 10;
  }

  /* ---------- Ordenação estratégica das seções ---------- */
  function strategicOrder(data) {
    const exp = (data.experience || []).filter(function (x) { return x.company || x.role; });
    const years = computeYears(exp);
    const order = ['summary'];

    if (!exp.length || years < 1.5) {
      order.push('education', 'skills', 'languages');
      if (exp.length) order.push('experience');
      order.push('certifications', 'projects');
    } else if (years >= 8) {
      order.push('experience', 'certifications', 'projects', 'education', 'skills', 'languages');
    } else {
      order.push('experience', 'skills', 'education', 'certifications', 'languages', 'projects');
    }
    return order;
  }

  /* ---------- Normalização completa ---------- */
  function normalizeAll(data) {
    const before = JSON.stringify(data);
    const d = JSON.parse(before);
    const g = d.general;

    g.name = cleanText(g.name);
    g.title = cleanText(g.title);
    g.email = cleanText(g.email);
    g.phone = cleanText(g.phone);
    g.location = cleanText(g.location);
    g.linkedin = cleanText(g.linkedin).replace(/^https?:\/\/(www\.)?/, '');
    g.github = cleanText(g.github).replace(/^https?:\/\/(www\.)?/, '');
    g.website = cleanText(g.website).replace(/^https?:\/\/(www\.)?/, '');

    d.summary = cleanText(d.summary);

    (d.experience || []).forEach(function (x) {
      x.role = cleanText(x.role);
      x.company = cleanText(x.company);
      x.location = cleanText(x.location);
      x.start = normalizeDate(x.start);
      x.end = x.current ? '' : normalizeDate(x.end);
      x.bullets = normalizeBullets(x.bullets);
    });

    (d.education || []).forEach(function (x) {
      x.school = cleanText(x.school);
      x.degree = cleanText(x.degree);
      x.field = cleanText(x.field);
      x.description = cleanText(x.description);
      x.start = normalizeDate(x.start);
      x.end = normalizeDate(x.end);
    });

    (d.languages || []).forEach(function (x) {
      x.name = cleanText(x.name);
      x.level = cleanText(x.level);
    });

    (d.certifications || []).forEach(function (x) {
      x.name = cleanText(x.name);
      x.issuer = cleanText(x.issuer);
      const y = normalizeDate(x.year);
      x.year = /^\d{4}$/.test(y) ? y : cleanText(x.year);
    });

    (d.projects || []).forEach(function (x) {
      x.name = cleanText(x.name);
      x.role = cleanText(x.role);
      x.link = cleanText(x.link).replace(/^https?:\/\/(www\.)?/, '');
      x.bullets = normalizeBullets(x.bullets);
    });

    const seen = {};
    d.skills = (d.skills || []).map(cleanText).filter(function (s) {
      if (!s) return false;
      const k = s.toLowerCase();
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });

    d.experience = dedupeEntries(d.experience).filter(function (x) {
      return x.company || x.role || (x.bullets && x.bullets.trim());
    });
    d.education = dedupeEntries(d.education).filter(function (x) {
      return x.school || x.degree;
    });
    d.languages = dedupeEntries(d.languages).filter(function (x) {
      return x.name;
    });
    d.certifications = dedupeEntries(d.certifications).filter(function (x) {
      return x.name;
    });
    d.projects = dedupeEntries(d.projects).filter(function (x) {
      return x.name || (x.bullets && x.bullets.trim());
    });

    return { data: d, changes: countDiffs(before, JSON.stringify(d)) };
  }

  function dedupeEntries(arr) {
    const seen = {};
    return (arr || []).filter(function (x) {
      if (!x || typeof x !== 'object') return false;
      const c = JSON.parse(JSON.stringify(x));
      delete c.id;
      const k = JSON.stringify(c);
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });
  }

  function countDiffs(aStr, bStr) {
    const a = JSON.parse(aStr);
    const b = JSON.parse(bStr);
    let n = 0;

    function walk(x, y) {
      if (Array.isArray(x)) {
        for (let i = 0; i < Math.max(x.length, y.length); i++) walk(x[i], y[i]);
        return;
      }
      if (x && y && typeof x === 'object') {
        Object.keys(x).forEach(function (k) {
          if (k in y) walk(x[k], y[k]);
        });
        return;
      }
      if (String(x) !== String(y)) n++;
    }
    walk(a, b);
    return n;
  }

  /* ---------- Geração automática de resumo ---------- */
  function lowerFirst(s) {
    return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  }

  function generateSummary(data) {
    const g = data.general || {};
    const exp = (data.experience || []).filter(function (x) { return x.company || x.role; });
    const skills = (data.skills || []).filter(Boolean).slice(0, 4);
    const title = cleanText(g.title) || 'profissional da área';
    const s = [];

    if (exp.length) {
      const years = computeYears(exp);
      let yTxt = 'experiência prática';
      if (years >= 10) yTxt = 'mais de 10 anos de experiência';
      else if (years >= 2) yTxt = 'mais de ' + Math.round(years) + ' anos de experiência';
      else if (years >= 1) yTxt = 'mais de 1 ano de experiência';
      s.push('Profissional com ' + yTxt + ' atuando como ' + lowerFirst(title) + '.');

      const highlights = [];
      exp.forEach(function (x) {
        const lines = String(x.bullets || '').split('\n').map(cleanLine).filter(function (l) { return l.length > 8; });
        lines.forEach(function (l) {
          if (/\d/.test(l) && highlights.length < 2) highlights.push(l.charAt(0).toUpperCase() + l.slice(1));
        });
        if (highlights.length < 2) {
          lines.slice(0, 2 - highlights.length).forEach(function (l) {
            highlights.push(l.charAt(0).toUpperCase() + l.slice(1));
          });
        }
      });
      if (highlights.length) s.push('Destaques: ' + highlights.join('; ') + '.');
    } else {
      const degree = (data.education || []).filter(function (x) { return x.degree; })[0];
      s.push('Profissional em início de carreira' +
        (degree ? ' com formação em ' + lowerFirst(degree.degree) : '') +
        ', com interesse em atuar como ' + lowerFirst(title) + '.');
    }

    if (skills.length) s.push('Especialista em ' + skills.join(', ') + '.');

    s.push('Busco uma oportunidade como ' + lowerFirst(title) + ' para aplicar essa experiência e gerar resultados mensuráveis.');

    return s.join(' ');
  }

  return {
    cleanText: cleanText,
    normalizeDate: normalizeDate,
    normalizeBullets: normalizeBullets,
    normalizeAll: normalizeAll,
    generateSummary: generateSummary,
    strategicOrder: strategicOrder,
    computeYears: computeYears
  };
})();

if (typeof window !== 'undefined') window.AutoFormat = AutoFormat;
if (typeof module !== 'undefined' && module.exports) module.exports = AutoFormat;