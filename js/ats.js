/* ============================================================
   ats.js — Análise de compatibilidade com ATS
   ============================================================ */

const AtsAnalyzer = (function () {
  'use strict';

  const STOPWORDS = new Set([
    'a', 'o', 'e', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
    'para', 'por', 'com', 'sem', 'como', 'sobre', 'entre', 'que', 'se', 'um', 'uma',
    'uns', 'umas', 'ao', 'aos', 'às', 'é', 'são', 'foi', 'foram', 'ser', 'ter', 'tem',
    'têm', 'não', 'sim', 'mais', 'menos', 'muito', 'muita', 'muitos', 'muitas', 'pouco',
    'pouca', 'poucos', 'poucas', 'seu', 'sua', 'seus', 'suas', 'meu', 'minha', 'meus',
    'minhas', 'este', 'esta', 'estes', 'estas', 'esse', 'essa', 'esses', 'essas',
    'aquele', 'aquela', 'aqueles', 'aquelas', 'ou', 'per', 'os', 'mas', 'pois',
    'portanto', 'quando', 'onde', 'porque', 'também', 'então', 'já', 'tudo', 'nada',
    'algo', 'alguém', 'cada', 'outro', 'outra', 'outros', 'outras', 'mesmo', 'mesma',
    'assim', 'ainda', 'somente', 'apenas', 'através', 'desde', 'até', 'sob', 'durante',
    'antes', 'depois', 'enquanto', 'caso', 'seja', 'sejam', 'fazer', 'feito', 'faz',
    'sendo', 'estar', 'estava', 'estão', 'estarão', 'isso', 'isto', 'aquilo',
    'ir', 'vem', 'vai', 'pode', 'podem', 'deve', 'devem', 'havia', 'tinha', 'teve',
    'www', 'http', 'https', 'br', 'linkedin', 'github'
  ]);

  const BAD_SYMBOLS = (typeof CVConstants !== 'undefined')
    ? CVConstants.BAD_SYMBOLS
    : require('./constants.js').BAD_SYMBOLS;

  const DATE_OK = /^(\d{2}\/\d{4}|\d{4}|[a-zA-Z]{3,}\/\d{4})$/;

  function words(text) {
    const m = String(text || '').toLowerCase().match(/[a-zà-ú0-9#+.\-]{3,}/g);
    return m || [];
  }

  /* ---------- Matching por token (exato + flexões) ---------- */

  function normalizeWord(w) {
    return String(w == null ? '' : w)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function jdTokens(text) {
    const m = normalizeWord(text).match(/[a-z0-9#+.]+/g) || [];
    return m.filter(function (w) {
      return w.length >= 2 && !STOPWORDS.has(w);
    });
  }

  function resumeTokens(text) {
    return normalizeWord(text).match(/[a-z0-9#+.]+/g) || [];
  }

  function singularize(w) {
    if (w.length <= 3) return w;
    if (w.endsWith('as')) return w.slice(0, -2) + 'a';
    if (w.endsWith('os') && w.length > 4) return w.slice(0, -2) + 'o';
    if (w.endsWith('es') && w.length > 5) return w.slice(0, -2);
    if (w.endsWith('s') && w.length > 4) return w.slice(0, -1);
    return w;
  }

  function genderVariants(w) {
    const out = [w];
    if (w.length > 4 && w.charAt(w.length - 1) === 'a') {
      out.push(w.slice(0, -1));
      out.push(w.slice(0, -1) + 'o');
    }
    return out;
  }

  function matches(jdWord, rset) {
    const jdForms = [jdWord].concat(genderVariants(jdWord));
    jdForms.push(singularize(jdWord));
    for (let i = 0; i < rset.length; i++) {
      const rForms = [rset[i]].concat(genderVariants(rset[i]));
      rForms.push(singularize(rset[i]));
      for (let j = 0; j < jdForms.length; j++) {
        for (let k = 0; k < rForms.length; k++) {
          if (jdForms[j] === rForms[k]) return true;
        }
      }
    }
    return false;
  }

  function uniqueSorted(arr) {
    const seen = {};
    const out = [];
    arr.forEach(function (w) {
      if (!seen[w]) { seen[w] = 1; out.push(w); }
    });
    out.sort(function (a, b) { return b.length - a.length; });
    return out;
  }

  function resumeText(data) {
    const g = data.general || {};
    let parts = [
      g.name, g.title, g.email, g.phone, g.location, g.linkedin, g.github, g.website,
      data.summary
    ];
    (data.experience || []).forEach(function (x) {
      parts.push(x.role, x.company, x.location, x.start, x.end, x.bullets);
    });
    (data.education || []).forEach(function (x) {
      parts.push(x.school, x.degree, x.field, x.start, x.end, x.description);
    });
    parts = parts.concat(data.skills || []);
    (data.languages || []).forEach(function (x) { parts.push(x.name, x.level); });
    (data.certifications || []).forEach(function (x) { parts.push(x.name, x.issuer, x.year); });
    (data.projects || []).forEach(function (x) {
      parts.push(x.name, x.role, x.link, x.bullets);
    });
    return parts.filter(Boolean).join('\n');
  }

  function keywordMatch(resumeText, jdText) {
    const jdWords = uniqueSorted(jdTokens(jdText)).slice(0, 40);
    const rset = resumeTokens(resumeText);

    const matched = [], missing = [];
    jdWords.forEach(function (w) {
      if (matches(w, rset)) matched.push(w); else missing.push(w);
    });
    const total = jdWords.length;
    const pct = total ? Math.round(matched.length / total * 100) : 0;
    return { total: total, matched: matched, missing: missing, pct: pct };
  }

  function analyze(data) {
    const g = data.general || {};
    const text = resumeText(data);
    const wordCount = words(text).length;
    const checks = [];
    const recommendations = [];
    const recoSeen = {};
    let earned = 0;
    let totalW = 0;

    function reco(text) {
      if (!text) return;
      const k = text.toLowerCase().replace(/\s+/g, ' ');
      if (recoSeen[k]) return;
      recoSeen[k] = 1;
      recommendations.push(text);
    }

    function add(weight, ok, label, hint) {
      totalW += weight;
      if (ok) earned += weight;
      checks.push({ ok: ok, label: label });
      if (!ok) reco(hint);
    }

    add(5, !!(g.name && g.name.trim()), 'Nome completo preenchido', 'Adicione seu nome completo no topo do currículo.');
    add(5, !!(g.email && g.phone), 'Contato completo (e-mail e telefone)', 'Informe e-mail e telefone com DDD. Isso é obrigatório para o ATS e para o recrutador.');
    add(5, !!g.location, 'Cidade / localização', 'Informe sua cidade e estado (ex.: São Paulo - SP).');
    add(5, !!(g.title && g.title.trim()), 'Título / cargo alvo', 'Adicione o cargo que você busca (ex.: Desenvolvedor Front-end).');

    const hasSummary = !!(data.summary && data.summary.trim());
    const summaryWords = words(data.summary || '').length;
    add(8, hasSummary, 'Resumo profissional', 'Escreva um resumo de 3-5 linhas com sua experiência, especialidades e objetivo.');
    add(4, summaryWords >= 40, 'Resumo com profundidade (40+ palavras)', 'O resumo deve ter pelo menos 40 palavras para ter relevância no ATS.');

    const exp = (data.experience || []).filter(function (x) { return x.company || x.role; });
    const expBullets = (data.experience || []).reduce(function (n, x) {
      return n + (x.bullets || '').split('\n').filter(function (l) { return l.trim(); }).length;
    }, 0);
    add(6, exp.length > 0, 'Seção "Experiência Profissional" presente', 'Inclua pelo menos uma experiência profissional com cargo e empresa.');
    add(4, expBullets >= 6, 'Experiências descritas em bullets (6+)', 'Transforme as descrições em bullets com verbos de ação e resultados mensuráveis (ex.: "Reduzi o tempo de carregamento em 30%").');

    const edu = (data.education || []).filter(function (x) { return x.school || x.degree; });
    add(6, edu.length > 0, 'Formação acadêmica presente', 'Informe curso, instituição e período.');

    const skills = (data.skills || []).filter(Boolean);
    add(8, skills.length >= 5, 'Habilidades listadas (5+)', 'Liste pelo menos 5 habilidades técnicas relevantes para a vaga (ideal 8-15), mirando as palavras-chave do anúncio.');
    add(4, skills.length >= 1, 'Habilidades presentes', 'A seção de habilidades é essencial para os ATS (keyword matching).');

    const langs = (data.languages || []).filter(function (x) { return x.name; });
    add(3, langs.length > 0, 'Idiomas informados (bônus)', 'Informe idiomas e nível de proficiência.');

    const certs = (data.certifications || []).filter(function (x) { return x.name; });
    add(2, certs.length > 0, 'Certificações informadas (bônus)', 'Certificações aumentam a pontuação em muitos ATS.');

    add(5, !!(g.linkedin || g.github || g.website), 'Perfil online (LinkedIn/GitHub/site)', 'Adicione LinkedIn, GitHub ou portfólio — recrutadores verificam o perfil e o ATS extrai essas URLs.');

    const numericBullets = (data.experience || []).concat(data.projects || []).some(function (x) {
      return /\d/.test(String(x.bullets || ''));
    });
    add(5, numericBullets, 'Conquistas com números', 'Use números e métricas nos bullets (ex.: "reduzi o tempo em 30%") — resultados mensuráveis destacam seu currículo para recrutadores e IAs.');

    const allDates = [];
    (data.experience || []).forEach(function (x) { allDates.push(x.start, x.end); });
    (data.education || []).forEach(function (x) { allDates.push(x.start, x.end); });
    const nonEmptyDates = allDates.filter(Boolean);
    const datesOk = nonEmptyDates.every(function (d) { return DATE_OK.test(String(d).trim()); });
    add(8, nonEmptyDates.length === 0 || datesOk, 'Datas padronizadas (MM/AAAA)', 'Padronize todas as datas no formato MM/AAAA (ex.: 03/2021 – 12/2023); outros formatos confundem o parser do ATS.');

    add(8, wordCount >= 300 && wordCount <= 700, 'Tamanho ideal (300 a 700 palavras)', 'Currículos muito curtos ou longos demais têm pior desempenho. Ideal: 1 página para até 10 anos de experiência.');
    if (wordCount < 300) reco('Seu currículo está curto (' + wordCount + ' palavras). Adicione mais conquistas e detalhes.');
    if (wordCount > 700) reco('Seu currículo está longo (' + wordCount + ' palavras). Corte informações irrelevantes para caber em 1-2 páginas.');

    const clean = text.replace(BAD_SYMBOLS, '');
    add(5, clean === text, 'Sem símbolos/emojis no conteúdo', 'Evite emojis e símbolos decorativos (•, ★, → etc.): vários ATS não leem esses caracteres.');

    add(4, true, 'Estrutura de coluna única', 'Este gerador produz currículos em coluna única, o formato mais compatível com ATS.');

    const score = Math.round(earned / totalW * 100);
    const verdict = score >= 85 ? 'Excelente! Seu currículo está bem preparado para ATS.' :
      score >= 60 ? 'Bom, mas pode melhorar. Revise as recomendações abaixo.' :
        'Precisa de ajustes. Siga as recomendações para não ser descartado pelos ATS.';

    return {
      score: score,
      verdict: verdict,
      wordCount: wordCount,
      checks: checks,
      recommendations: recommendations.slice(0, 8)
    };
  }

  return { analyze: analyze, keywordMatch: keywordMatch, resumeText: resumeText };
})();

if (typeof window !== 'undefined') window.AtsAnalyzer = AtsAnalyzer;
if (typeof module !== 'undefined' && module.exports) module.exports = AtsAnalyzer;