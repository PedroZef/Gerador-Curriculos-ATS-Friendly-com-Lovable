/* ============================================================
   templates.js — Modelos de currículo (todos ATS friendly)
   ============================================================ */

const AtsTemplates = (function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanBullets(text) {
    return String(text || '')
      .split('\n')
      .map(function (line) { return line.trim(); })
      .filter(Boolean)
      .map(function (line) {
        return line.replace(/^[-*•▪◦‣>]+/g, '').trim();
      })
      .filter(Boolean);
  }

  function fmtDate(d) {
    const v = String(d || '').trim();
    return v ? v : null;
  }

  function contactParts(g) {
    const parts = [];
    if (g.email) parts.push(esc(g.email));
    if (g.phone) parts.push(esc(g.phone));
    if (g.location) parts.push(esc(g.location));
    if (g.linkedin) parts.push(esc(g.linkedin));
    if (g.github) parts.push(esc(g.github));
    if (g.website) parts.push(esc(g.website));
    return parts;
  }

  function header(g, template) {
    const name = g.name || 'Seu Nome Completo';
    const title = g.title || '';
    const contact = contactParts(g).join('  |  ');

    return '<header class="r-header">' +
      '<div class="r-name">' + esc(name) + '</div>' +
      (title ? '<div class="r-title">' + esc(title) + '</div>' : '') +
      (contact ? '<div class="r-contact">' + contact + '</div>' : '') +
      '</header>';
  }

  function summary(data) {
    if (!data.summary || !data.summary.trim()) return '';
    return '<section><h2>Resumo Profissional</h2>' +
      '<p>' + esc(data.summary.trim()) + '</p></section>';
  }

  function experience(data) {
    const rows = (data.experience || []).filter(function (x) {
      return x.company || x.role || (x.bullets && x.bullets.trim());
    });
    if (!rows.length) return '';

    const html = rows.map(function (x) {
      const bullets = cleanBullets(x.bullets);
      const start = fmtDate(x.start);
      const end = x.current ? 'Atual' : fmtDate(x.end);
      let dateStr = '';
      if (start || end) {
        if (end && end === start) dateStr = start;
        else dateStr = [start, end].filter(Boolean).join(' – ');
      }
      const where = [x.role, x.company, x.location].filter(Boolean).join(' · ');

      return '<div class="entry">' +
        '<div class="e-head"><span class="e-role">' + esc(where) + '</span>' +
        (dateStr ? '<span class="e-date">' + esc(dateStr) + '</span>' : '') +
        '</div>' +
        (bullets.length ? '<ul>' + bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }).join('');

    return '<section><h2>Experiência Profissional</h2>' + html + '</section>';
  }

  function education(data) {
    const rows = (data.education || []).filter(function (x) {
      return x.school || x.degree;
    });
    if (!rows.length) return '';

    const html = rows.map(function (x) {
      const dateStr = [fmtDate(x.start), fmtDate(x.end)].filter(Boolean).join(' – ');
      const degree = [x.degree, x.field].filter(Boolean).join(' em ');
      return '<div class="entry"><div class="e-head">' +
        '<span class="e-role">' + esc(degree || x.school) + '</span>' +
        (dateStr ? '<span class="e-date">' + esc(dateStr) + '</span>' : '') +
        '</div>' +
        (x.school && degree ? '<div class="e-org">' + esc(x.school) + '</div>' : '') +
        (x.description ? '<p class="sub">' + esc(x.description) + '</p>' : '') +
        '</div>';
    }).join('');

    return '<section><h2>Formação Acadêmica</h2>' + html + '</section>';
  }

  function skills(data) {
    const list = (data.skills || []).filter(Boolean);
    if (!list.length) return '';
    return '<section><h2>Habilidades</h2>' +
      '<p class="skill-list">' + list.map(esc).join(', ') + '</p></section>';
  }

  function languages(data) {
    const rows = (data.languages || []).filter(function (x) { return x.name; });
    if (!rows.length) return '';
    const html = rows.map(function (x) {
      return '<li><span class="e-role">' + esc(x.name) + '</span>' +
        (x.level ? ' — <span class="sub">' + esc(x.level) + '</span>' : '') +
        '</li>';
    }).join('');
    return '<section><h2>Idiomas</h2><ul>' + html + '</ul></section>';
  }

  function certifications(data) {
    const rows = (data.certifications || []).filter(function (x) { return x.name; });
    if (!rows.length) return '';
    const html = rows.map(function (x) {
      const meta = [x.issuer, x.year].filter(Boolean).join(', ');
      return '<div class="entry"><div class="e-head">' +
        '<span class="e-role">' + esc(x.name) + '</span>' +
        (meta ? '<span class="e-date">' + esc(meta) + '</span>' : '') +
        '</div></div>';
    }).join('');
    return '<section><h2>Certificações</h2>' + html + '</section>';
  }

  function projects(data) {
    const rows = (data.projects || []).filter(function (x) {
      return x.name || (x.bullets && x.bullets.trim());
    });
    if (!rows.length) return '';

    const html = rows.map(function (x) {
      const bullets = cleanBullets(x.bullets);
      let link = '';
      if (x.link) {
        link = '<a href="' + esc(x.link) + '">' + esc(x.link.replace(/^https?:\/\//, '')) + '</a>';
      }
      return '<div class="entry"><div class="e-head">' +
        '<span class="e-role">' + esc(x.name || 'Projeto') + '</span>' +
        (x.role ? '<span class="e-date">' + esc(x.role) + '</span>' : '') +
        '</div>' +
        (link ? '<div class="e-org">' + link + '</div>' : '') +
        (bullets.length ? '<ul>' + bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }).join('');

    return '<section><h2>Projetos</h2>' + html + '</section>';
  }

  const SECTION_RENDERERS = {
    summary: summary,
    experience: experience,
    education: education,
    skills: skills,
    languages: languages,
    certifications: certifications,
    projects: projects
  };

  const DEFAULT_ORDER = ['summary', 'experience', 'education', 'skills', 'languages', 'certifications', 'projects'];

  function bodySections(data, order) {
    const seen = {};
    const out = [];
    (order || DEFAULT_ORDER).forEach(function (k) {
      if (seen[k]) return;
      seen[k] = 1;
      if (SECTION_RENDERERS[k]) out.push(SECTION_RENDERERS[k](data));
    });
    return out.join('');
  }

  /* Cada template é apenas constiação visual (cores/tipografia via CSS) */
  const templates = {
    classic: {
      name: 'Clássico',
      mod: 'tpl-classic',
      render: function (data, options) {
        return header(data.general, 'classic') + bodySections(data, options.order);
      }
    },
    modern: {
      name: 'Moderno',
      mod: 'tpl-modern',
      accent: '#1a5fb4',
      render: function (data, options) {
        return header(data.general, 'modern') + bodySections(data, options.order);
      }
    },
    elegant: {
      name: 'Elegante',
      mod: 'tpl-elegant',
      render: function (data, options) {
        return header(data.general, 'elegant') + bodySections(data, options.order);
      }
    },
    compact: {
      name: 'Compacto',
      mod: 'tpl-compact',
      render: function (data, options) {
        return header(data.general, 'compact') + bodySections(data, options.order);
      }
    }
  };

  function render(data, templateId, options) {
    options = options || {};
    const tpl = templates[templateId] || templates.classic;
    return '<article class="resume ' + tpl.mod + '">' +
      tpl.render(data, options) +
      '</article>';
  }

  function list() {
    return Object.keys(templates).map(function (id) {
      return { id: id, name: templates[id].name, accent: templates[id].accent || '' };
    });
  }

  function plainText(data) {
    const out = [];
    const g = data.general || {};
    out.push(g.name || '');
    out.push(g.title || '');
    out.push('Email: ' + (g.email || '') + ' | Telefone: ' + (g.phone || ''));
    if (g.linkedin) out.push('LinkedIn: ' + g.linkedin);

    if (data.summary) { out.push(''); out.push('RESUMO PROFISSIONAL'); out.push(data.summary.trim()); }
    if ((data.experience || []).some(function (x) { return x.company || x.role; })) {
      out.push(''); out.push('EXPERIÊNCIA PROFISSIONAL');
      (data.experience || []).forEach(function (x) {
        if (!(x.company || x.role)) return;
        out.push('* ' + [x.role, x.company].filter(Boolean).join(' na ') + ' (' + [x.start, x.current ? 'Atual' : x.end].filter(Boolean).join(' a ') + ')');
        cleanBullets(x.bullets).forEach(function (b) { out.push('  - ' + b); });
      });
    }
    if ((data.education || []).some(function (x) { return x.school || x.degree; })) {
      out.push(''); out.push('FORMAÇÃO ACADÊMICA');
      (data.education || []).forEach(function (x) {
        out.push('* ' + [x.degree, x.field, x.school].filter(Boolean).join(' — ') + ' (' + [x.start, x.end].filter(Boolean).join(' a ') + ')');
      });
    }
    if ((data.skills || []).length) {
      out.push(''); out.push('HABILIDADES');
      out.push(data.skills.join(', '));
    }
    if ((data.languages || []).some(function (x) { return x.name; })) {
      out.push(''); out.push('IDIOMAS');
      (data.languages || []).forEach(function (x) {
        out.push('* ' + x.name + (x.level ? ' — ' + x.level : ''));
      });
    }
    if ((data.certifications || []).some(function (x) { return x.name; })) {
      out.push(''); out.push('CERTIFICAÇÕES');
      (data.certifications || []).forEach(function (x) {
        out.push('* ' + x.name + (x.issuer || x.year ? ' (' + [x.issuer, x.year].filter(Boolean).join(', ') + ')' : ''));
      });
    }
    if ((data.projects || []).some(function (x) { return x.name; })) {
      out.push(''); out.push('PROJETOS');
      (data.projects || []).forEach(function (x) {
        if (!x.name) return;
        out.push('* ' + x.name + (x.link ? ' — ' + x.link : ''));
        cleanBullets(x.bullets).forEach(function (b) { out.push('  - ' + b); });
      });
    }
    return out.join('\n');
  }

  /* ---------- PDF vetorial (pdfmake) ---------- */

  const PDF_STYLES = {
    name: { fontSize: 19, bold: true, color: '#1f2430' },
    title: { fontSize: 11.5, color: '#4b5563', margin: [0, 3, 0, 0] },
    contact: { fontSize: 8.8, color: '#374151', margin: [0, 7, 0, 0] },
    h: { fontSize: 10.5, bold: true, color: '#111827', characterSpacing: 1.2, margin: [0, 15, 0, 7], decoration: 'underline' },
    role: { fontSize: 10.2, bold: true, color: '#111827' },
    org: { fontSize: 9.8, color: '#334155' },
    date: { fontSize: 9, color: '#4b5563' },
    body: { fontSize: 9.8, lineHeight: 1.35 },
    bullet: { fontSize: 9.8, lineHeight: 1.35, margin: [0, 1, 0, 1] }
  };

  function pdfContactSpans(g) {
    const items = [];
    function add(value, link) {
      const t = String(value == null ? '' : value).trim();
      if (!t) return;
      const span = { text: t };
      if (link) span.link = link;
      items.push(span);
    }
    function asUrl(v) {
      const s = String(v == null ? '' : v).trim();
      return s ? (/^https?:\/\//i.test(s) ? s : 'https://' + s) : '';
    }
    add(g.email, g.email ? 'mailto:' + String(g.email).trim() : '');
    add(g.phone, '');
    add(g.location, '');
    add(g.linkedin, asUrl(g.linkedin));
    add(g.github, asUrl(g.github));
    add(g.website, asUrl(g.website));
    return items;
  }

  function pdfSection(title, inner) {
    return [{ text: String(title).toUpperCase(), style: 'h' }].concat(inner);
  }

  function pdfHeadRow(left, right) {
    if (!right) return { text: left, style: 'role', margin: [0, 0, 0, 2] };
    return {
      columns: [
        { text: left, style: 'role', width: '*' },
        { text: right, alignment: 'right', style: 'date', width: 'auto' }
      ],
      margin: [0, 0, 0, 2]
    };
  }

  function pdfBullets(bullets) {
    if (!bullets.length) return null;
    return {
      ul: bullets.map(function (b) { return { text: b, style: 'bullet' }; }),
      margin: [12, 2, 0, 6]
    };
  }

  function pdfSpacer() {
    return { text: '', margin: [0, 0, 0, 4] };
  }

  function pdfDefinition(data, order) {
    const g = data.general || {};
    let content = [];

    content.push({ text: g.name || 'Seu Nome Completo', style: 'name' });
    if (g.title) content.push({ text: g.title, style: 'title' });

    const spans = pdfContactSpans(g);
    if (spans.length) {
      const contactLine = [];
      spans.forEach(function (s, i) {
        if (i) contactLine.push({ text: '  |  ', style: 'contact' });
        contactLine.push(s);
      });
      content.push({ text: contactLine, style: 'contact' });
    }

    const orderArr = (order || DEFAULT_ORDER).slice();
    orderArr.forEach(function (k) {
      if (k === 'summary') {
        const sum = String(data.summary || '').trim();
        if (sum) content = content.concat(pdfSection('Resumo Profissional', [{ text: sum, style: 'body' }]));
      } else if (k === 'experience') {
        const expRows = (data.experience || []).filter(function (x) { return x.company || x.role || (x.bullets && x.bullets.trim()); });
        if (!expRows.length) return;
        const expContent = [];
        expRows.forEach(function (x, i) {
          const bullets = cleanBullets(x.bullets);
          const start = fmtDate(x.start);
          const end = x.current ? 'Atual' : fmtDate(x.end);
          const dateStr = start || end ? [start, end].filter(Boolean).join(' – ') : '';
          const where = [x.role, x.company, x.location].filter(Boolean).join(' · ');
          expContent.push(pdfHeadRow(where, dateStr));
          const b = pdfBullets(bullets);
          if (b) expContent.push(b);
          if (i < expRows.length - 1) expContent.push(pdfSpacer());
        });
        content = content.concat(pdfSection('Experiência Profissional', expContent));
      } else if (k === 'education') {
        const eduRows = (data.education || []).filter(function (x) { return x.school || x.degree; });
        if (!eduRows.length) return;
        const eduContent = [];
        eduRows.forEach(function (x, i) {
          const dateStr = [fmtDate(x.start), fmtDate(x.end)].filter(Boolean).join(' – ');
          const degree = [x.degree, x.field].filter(Boolean).join(' em ');
          eduContent.push(pdfHeadRow(degree || x.school, dateStr));
          if (x.school && degree) eduContent.push({ text: x.school, style: 'org', margin: [0, 0, 0, 2] });
          if (x.description) eduContent.push({ text: x.description, style: 'body' });
          if (i < eduRows.length - 1) eduContent.push(pdfSpacer());
        });
        content = content.concat(pdfSection('Formação Acadêmica', eduContent));
      } else if (k === 'skills') {
        const list = (data.skills || []).filter(Boolean);
        if (!list.length) return;
        content = content.concat(pdfSection('Habilidades', [{ text: list.join(', '), style: 'body' }]));
      } else if (k === 'languages') {
        const langRows = (data.languages || []).filter(function (x) { return x.name; });
        if (!langRows.length) return;
        const langContent = langRows.map(function (x) {
          return { text: x.name + (x.level ? ' — ' + x.level : ''), style: 'bullet' };
        });
        content = content.concat(pdfSection('Idiomas', [{ ul: langContent, margin: [12, 0, 0, 0] }]));
      } else if (k === 'certifications') {
        const certRows = (data.certifications || []).filter(function (x) { return x.name; });
        if (!certRows.length) return;
        const certContent = certRows.map(function (x) {
          const meta = [x.issuer, x.year].filter(Boolean).join(', ');
          return pdfHeadRow(x.name, meta);
        });
        content = content.concat(pdfSection('Certificações', certContent));
      } else if (k === 'projects') {
        const projRows = (data.projects || []).filter(function (x) { return x.name || (x.bullets && x.bullets.trim()); });
        if (!projRows.length) return;
        const projContent = [];
        projRows.forEach(function (x, i) {
          const bullets = cleanBullets(x.bullets);
          projContent.push(pdfHeadRow(x.name || 'Projeto', x.role));
          if (x.link) {
            projContent.push({
              text: x.link.replace(/^https?:\/\//, ''),
              style: 'org',
              link: /^https?:\/\//i.test(x.link) ? x.link : 'https://' + x.link,
              margin: [0, 0, 0, 2]
            });
          }
          const b = pdfBullets(bullets);
          if (b) projContent.push(b);
          if (i < projRows.length - 1) projContent.push(pdfSpacer());
        });
        content = content.concat(pdfSection('Projetos', projContent));
      }
    });

    return {
      pageSize: 'A4',
      pageMargins: [42, 40, 42, 40],
      content: content,
      styles: PDF_STYLES,
      defaultStyle: { font: 'Roboto', fontSize: 9.8, color: '#1f2430' }
    };
  }

  return { render: render, list: list, plainText: plainText, pdfDefinition: pdfDefinition, esc: esc, DEFAULT_ORDER: DEFAULT_ORDER.slice() };
})();

if (typeof window !== 'undefined') window.AtsTemplates = AtsTemplates;
if (typeof module !== 'undefined' && module.exports) module.exports = AtsTemplates;