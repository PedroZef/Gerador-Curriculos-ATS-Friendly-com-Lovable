/* ============================================================
   app.js — Lógica principal do gerador
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'ats_cv_data_v1';
  const STORAGE_JD = 'ats_cv_jobdesc_v1';
  const STORAGE_TPL = 'ats_cv_template_v1';
  const STORAGE_CFG = 'ats_cv_config_v1';

  const SECTION_LABELS = {
    summary: 'Resumo',
    experience: 'Experiência',
    education: 'Formação',
    skills: 'Habilidades',
    languages: 'Idiomas',
    certifications: 'Certificações',
    projects: 'Projetos'
  };

  function uid() {
    return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Dados padrão / exemplo ---------- */
  function defaultData() {
    return {
      general: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '' },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      languages: [],
      certifications: [],
      projects: []
    };
  }

  function sampleData() {
    return {
      general: {
        name: 'Mariana Oliveira Santos',
        title: 'Desenvolvedora Front-End Sênior',
        email: 'mariana.oliveira@email.com',
        phone: '(11) 98765-4321',
        location: 'São Paulo - SP',
        linkedin: 'linkedin.com/in/marianaoliveira',
        github: 'github.com/marianaoliveira',
        website: 'marianaoliveira.dev'
      },
      summary: 'Desenvolvedora Front-End Sênior com mais de 7 anos de experiência criando sistemas web de alta performance, seguros e acessíveis (WCAG 2.1). Especialista no ecossistema React, TypeScript, Next.js e Arquitetura Micro Front-End. Histórico comprovado de liderança técnica, otimização de performance com redução de 60% no tempo de carregamento e aumento de 25% na taxa de conversão em plataformas e-commerce e SaaS.',
      experience: [
        {
          company: 'TechSolutions Brasil',
          role: 'Desenvolvedora Front-End Sênior / Liderança Técnica',
          location: 'São Paulo - SP',
          start: '03/2022',
          end: '',
          current: true,
          bullets: 'Liderei a migração de um sistema monolítico legado para React e TypeScript, reduzindo o tempo de resposta em 40%\nImplementei design system escalável com Storybook e CSS customizado utilizado por 6 squads interdisciplinares\nReduzi o LCP (Largest Contentful Paint) de 5.8s para 1.6s aplicando lazy loading, code splitting e otimização de imagens\nMentorei 4 desenvolvedores júniores e plenos, elevando a produtividade da equipe em 30%\nAutomatizei a esteira de testes com Jest e React Testing Library, garantindo 92% de cobertura de código\nEstruturei arquitetura Micro Front-End com Module Federation diminuindo dependências de deploy\nCriei documentação técnica e guias de onboarding, reduzindo o tempo de ambientação de novos devs em 50%'
        },
        {
          company: 'Agência Digital Nova',
          role: 'Desenvolvedora Front-End Pleno',
          location: 'Remoto',
          start: '01/2020',
          end: '02/2022',
          current: false,
          bullets: 'Desenvolvi mais de 35 aplicações web responsivas e acessíveis em conformidade com as diretrizes WCAG 2.1 AA\nIntegrei APIs RESTful e GraphQL consumindo dados em tempo real com React Query e WebSockets\nAumentei a conversão dos funis de checkout em 18% com implementação de testes A/B estratégicos\nOtimizei a infraestrutura de build com Vite e Webpack, reduzindo o tempo de compilação em 50%\nConduzi auditoria contínua de acessibilidade (Lighthouse e axe-core), corrigindo falhas de navegação via teclado\nImplementei integração contínua (CI/CD) com GitHub Actions e Vercel para deploys automáticos em homologação\nRefatorei consultas GraphQL e otimizei caching, reduzindo o tempo de resposta das APIs em 30%'
        },
        {
          company: 'SoftWeb Sistemas',
          role: 'Desenvolvedora Web Front-End Júnior',
          location: 'São Paulo - SP',
          start: '06/2018',
          end: '12/2019',
          current: false,
          bullets: 'Construí dashboards interativos com JavaScript moderno (ES6+), HTML5 e CSS3 responsivo\nParticipei da criação de componentes reutilizáveis e manutenção de estilos globais de interface\nRefatorei requisições HTTP reduzindo o volume de dados trafegados em 25%\nColaborei ativamente em ritos ágeis (Scrum/Kanban) com alinhamentos diários e revisões de código\nImplementei melhorias de acessibilidade (WCAG 2.1) nos dashboards, garantindo navegação completa por teclado\nAtuei no suporte a incidentes e correções rápidas, mantendo 99% de disponibilidade dos sistemas'
        }
      ],
      education: [
        {
          school: 'Universidade de São Paulo (USP)',
          degree: 'Bacharelado',
          field: 'Ciência da Computação',
          start: '02/2014',
          end: '12/2018',
          description: 'Trabalho de Conclusão sobre Otimização de Performance em Aplicações Web SPA.'
        }
      ],
      skills: ['React', 'TypeScript', 'JavaScript (ES6+)', 'Next.js', 'HTML5', 'CSS3', 'Node.js', 'GraphQL', 'REST API', 'Git', 'Jest', 'React Testing Library', 'Storybook', 'Acessibilidade (WCAG 2.1)', 'SEO', 'Vite', 'CI/CD'],
      languages: [
        { name: 'Português', level: 'Nativo' },
        { name: 'Inglês', level: 'Avançado (C1)' },
        { name: 'Espanhol', level: 'Intermediário (B2)' }
      ],
      certifications: [
        { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services (AWS)', year: '2024' },
        { name: 'Meta Front-End Developer Professional Certificate', issuer: 'Meta / Coursera', year: '2023' },
        { name: 'Certificação Avançada em React e TypeScript', issuer: 'Alura', year: '2023' },
        { name: 'Especialista em Acessibilidade Web (WCAG 2.1)', issuer: 'W3C Brasil / WebAIM', year: '2022' },
        { name: 'Google UX Design Professional Certificate', issuer: 'Google / Coursera', year: '2024' }
      ],
      projects: [
        {
          name: 'Dashboard de Análises em Tempo Real',
          role: 'Desenvolvedora Lead Front-End',
          link: 'github.com/marianaoliveira/dashboard',
          bullets: 'Construí dashboard corporativo com Next.js, WebSockets e Recharts consumindo mais de 15 mil eventos/segundo\nMantive 98% de cobertura de testes end-to-end com Playwright e Jest'
        }
      ]
    };
  }

  /* ---------- Estado ---------- */
  const state = {
    data: defaultData(),
    template: 'classic',
    jobDesc: '',
    cfg: { strategicOrder: true }
  };

  function sanitizeData(raw) {
    const base = defaultData();
    const d = Object.assign({}, base, raw || {});
    d.general = Object.assign({}, base.general, (raw && raw.general) || {});
    d.summary = typeof d.summary === 'string' ? d.summary : '';
    ['experience', 'education', 'languages', 'certifications', 'projects', 'skills'].forEach(function (k) {
      if (!Array.isArray(d[k])) d[k] = [];
    });
    return d;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state.data = sanitizeData(JSON.parse(raw));
      } else {
        state.data = sampleData();
      }
      state.jobDesc = localStorage.getItem(STORAGE_JD) || '';
      const savedTpl = localStorage.getItem(STORAGE_TPL);
      state.template = AtsTemplates.list().some(function (t) { return t.id === savedTpl; }) ? savedTpl : 'classic';
      const cfg = JSON.parse(localStorage.getItem(STORAGE_CFG) || '{}');
      state.cfg = { strategicOrder: cfg.strategicOrder !== false, autoFormat: !!cfg.autoFormat };
    } catch (e) {
      state.data = sampleData();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      localStorage.setItem(STORAGE_JD, state.jobDesc);
      localStorage.setItem(STORAGE_TPL, state.template);
      localStorage.setItem(STORAGE_CFG, JSON.stringify(state.cfg));
    } catch (e) {
      saveStatus.textContent = 'Não foi possível salconst localmente (armazenamento cheio ou bloqueado)';
      saveStatus.classList.add('visible');
      clearTimeout(saveState._t);
      saveState._t = setTimeout(function () { saveStatus.classList.remove('visible'); }, 4000);
    }
  }

  /* ---------- Referências ---------- */
  const formRoot = document.getElementById('form-root');
  const paper = document.getElementById('resume-paper');
  const tplSelect = document.getElementById('template-select');
  const tabAts = document.getElementById('tab-ats');
  const atsBadge = document.getElementById('ats-badge');
  const saveStatus = document.getElementById('save-status');

  /* ---------- Helpers de formulário ---------- */
  function field(label, model, placeholder, type) {
    type = type || 'text';
    return '<div class="fld"><label for="' + model.replace(/\./g, '_') + '">' + label + '</label>' +
      '<input type="' + type + '" id="' + model.replace(/\./g, '_') + '" data-model="' + model + '" placeholder="' + (placeholder || '') + '" value="' + esc(state.data, model) + '"></div>';
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function esc(stateObj, model) {
    const v = getByPath(stateObj, model);
    return escHtml(v);
  }

  function getByPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    const key = parts.pop();
    const target = parts.reduce(function (o, k) { return (o[k] = o[k] || {}); }, obj);
    target[key] = value;
  }

  function textarea(label, model, placeholder, extraClass) {
    const val = escHtml(getByPath(state.data, model) || '');
    return '<div class="fld"><label for="' + model.replace(/\./g, '_') + '">' + label + '</label>' +
      '<textarea id="' + model.replace(/\./g, '_') + '" class="' + (extraClass || '') + '" data-model="' + model + '" placeholder="' + (placeholder || '') + '">' + val + '</textarea></div>';
  }

  /* ---------- Renderização do formulário ---------- */
  function expCard(x, i) {
    return '<div class="item-card">' +
      '<div class="item-head"><span class="chip">' + (x.role || 'Experiência') + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove" data-section="experience" data-idx="' + i + '">Remover</button></div>' +
      '<div class="fld"><label>Cargo</label><input type="text" data-section="experience" data-idx="' + i + '" data-attr="role" value="' + escHtml(x.role) + '" placeholder="Ex.: Desenvolvedora Front-End Sênior"></div>' +
      '<div class="fld"><label>Empresa</label><input type="text" data-section="experience" data-idx="' + i + '" data-attr="company" value="' + escHtml(x.company) + '" placeholder="Ex.: TechSolutions Brasil"></div>' +
      '<div class="frm-row">' +
      '<div class="fld"><label>Início</label><input type="text" data-section="experience" data-idx="' + i + '" data-attr="start" value="' + escHtml(x.start) + '" placeholder="MM/AAAA"></div>' +
      '<div class="fld"><label>Fim</label><input type="text" data-section="experience" data-idx="' + i + '" data-attr="end" value="' + escHtml(x.end) + '" placeholder="MM/AAAA"></div>' +
      '</div>' +
      '<div class="fld"><label>Local</label><input type="text" data-section="experience" data-idx="' + i + '" data-attr="location" value="' + escHtml(x.location) + '" placeholder="Ex.: São Paulo - SP"></div>' +
      '<div class="fld"><label class="inline-label"><input type="checkbox" data-section="experience" data-idx="' + i + '" data-attr="current" ' + (x.current ? 'checked' : '') + '> Trabalho atual</label></div>' +
      '<div class="fld"><label>Realizações (uma por linha)</label><textarea class="bullets" data-section="experience" data-idx="' + i + '" data-attr="bullets" placeholder="Ex.: Reduzi o tempo de resposta em 40%&#10;Liderei equipe de 4 pessoas">' + escHtml(x.bullets) + '</textarea>' +
      '<div class="hint">Use verbos de ação e números. Cada linha vira um item.</div></div>' +
      '</div>';
  }

  function eduCard(x, i) {
    return '<div class="item-card">' +
      '<div class="item-head"><span class="chip">' + (x.degree || 'Formação') + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove" data-section="education" data-idx="' + i + '">Remover</button></div>' +
      '<div class="fld"><label>Instituição</label><input type="text" data-section="education" data-idx="' + i + '" data-attr="school" value="' + escHtml(x.school) + '" placeholder="Ex.: USP"></div>' +
      '<div class="frm-row">' +
      '<div class="fld"><label>Grau</label><input type="text" data-section="education" data-idx="' + i + '" data-attr="degree" value="' + escHtml(x.degree) + '" placeholder="Ex.: Bacharelado"></div>' +
      '<div class="fld"><label>Curso</label><input type="text" data-section="education" data-idx="' + i + '" data-attr="field" value="' + escHtml(x.field) + '" placeholder="Ex.: Ciência da Computação"></div>' +
      '</div>' +
      '<div class="frm-row">' +
      '<div class="fld"><label>Início</label><input type="text" data-section="education" data-idx="' + i + '" data-attr="start" value="' + escHtml(x.start) + '" placeholder="MM/AAAA"></div>' +
      '<div class="fld"><label>Fim</label><input type="text" data-section="education" data-idx="' + i + '" data-attr="end" value="' + escHtml(x.end) + '" placeholder="MM/AAAA"></div>' +
      '</div>' +
      '<div class="fld"><label>Detalhes (opcional)</label><input type="text" data-section="education" data-idx="' + i + '" data-attr="description" value="' + escHtml(x.description) + '" placeholder="Ex.: Média 9.0, monitoria"></div>' +
      '</div>';
  }

  function langCard(x, i) {
    return '<div class="item-card">' +
      '<div class="item-head"><span class="chip">' + (x.name || 'Idioma') + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove" data-section="languages" data-idx="' + i + '">Remover</button></div>' +
      '<div class="frm-row">' +
      '<div class="fld"><label>Idioma</label><input type="text" data-section="languages" data-idx="' + i + '" data-attr="name" value="' + escHtml(x.name) + '" placeholder="Ex.: Inglês"></div>' +
      '<div class="fld"><label>Nível</label><input type="text" data-section="languages" data-idx="' + i + '" data-attr="level" value="' + escHtml(x.level) + '" placeholder="Ex.: Avançado (C1)"></div>' +
      '</div></div>';
  }

  function certCard(x, i) {
    return '<div class="item-card">' +
      '<div class="item-head"><span class="chip">' + (x.name || 'Certificação') + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove" data-section="certifications" data-idx="' + i + '">Remover</button></div>' +
      '<div class="fld"><label>Nome da certificação</label><input type="text" data-section="certifications" data-idx="' + i + '" data-attr="name" value="' + escHtml(x.name) + '" placeholder="Ex.: AWS Certified"></div>' +
      '<div class="frm-row">' +
      '<div class="fld"><label>Emissor</label><input type="text" data-section="certifications" data-idx="' + i + '" data-attr="issuer" value="' + escHtml(x.issuer) + '" placeholder="Ex.: Amazon Web Services"></div>' +
      '<div class="fld"><label>Ano</label><input type="text" data-section="certifications" data-idx="' + i + '" data-attr="year" value="' + escHtml(x.year) + '" placeholder="Ex.: 2024"></div>' +
      '</div></div>';
  }

  function projCard(x, i) {
    return '<div class="item-card">' +
      '<div class="item-head"><span class="chip">' + (x.name || 'Projeto') + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove" data-section="projects" data-idx="' + i + '">Remover</button></div>' +
      '<div class="frm-row">' +
      '<div class="fld"><label>Nome</label><input type="text" data-section="projects" data-idx="' + i + '" data-attr="name" value="' + escHtml(x.name) + '" placeholder="Ex.: Dashboard Analytics"></div>' +
      '<div class="fld"><label>Link</label><input type="text" data-section="projects" data-idx="' + i + '" data-attr="link" value="' + escHtml(x.link) + '" placeholder="Ex.: github.com/user/projeto"></div>' +
      '</div>' +
      '<div class="fld"><label>Descrição (uma por linha)</label><textarea class="bullets" data-section="projects" data-idx="' + i + '" data-attr="bullets" placeholder="Ex.: Construí app com Next.js&#10;98% de cobertura de testes">' + escHtml(x.bullets) + '</textarea></div>' +
      '</div>';
  }

  function sectionSettings() {
    return '<details class="frm-section" open><summary>Ajustes inteligentes</summary><div class="frm-body">' +
      '<div class="fld"><label class="inline-label"><input type="checkbox" id="chk-strategic"' + (state.cfg.strategicOrder ? ' checked' : '') + '> Ordenação estratégica automática das seções</label>' +
      '<div class="hint">Reorganiza as seções conforme o seu perfil: iniciante destaca Formação; profissional experiente destaca Experiência e Certificações. Esta é a ordem que as IAs de recrutamento priorizam para cada fase da carreira.</div></div>' +
      '<div class="fld"><label class="inline-label"><input type="checkbox" id="chk-autofmt"' + (state.cfg.autoFormat ? ' checked' : '') + '> Normalizar automaticamente ao carregar dados</label>' +
      '<div class="hint">Converte datas para MM/AAAA, remove símbolos e padroniza bullets assim que os dados são salvos.</div></div>' +
      '</div></details>';
  }

  function sectionPersonal() {
    return '<details class="frm-section" open><summary>Dados pessoais</summary><div class="frm-body">' +
      field('Nome completo', 'general.name', 'Ex.: Maria da Silva') +
      field('Título / cargo alvo', 'general.title', 'Ex.: Desenvolvedora Front-End') +
      '<div class="frm-row">' +
      field('E-mail', 'general.email', 'voce@email.com', 'email') +
      field('Telefone', 'general.phone', '(11) 99999-9999', 'tel') +
      '</div>' +
      field('Cidade / Estado', 'general.location', 'Ex.: São Paulo - SP') +
      '<div class="frm-row">' +
      field('LinkedIn', 'general.linkedin', 'linkedin.com/in/voce') +
      field('GitHub', 'general.github', 'github.com/voce') +
      '</div>' +
      field('Site / Portfólio', 'general.website', 'voce.dev') +
      '</div></details>';
  }

  function sectionSummary() {
    return '<details class="frm-section" open><summary>Resumo profissional</summary><div class="frm-body">' +
      textarea('Resumo (3-5 linhas)', 'summary', 'Descreva sua experiência, especialidades e objetivo...') +
      '<button type="button" class="btn sm" data-action="gen-summary" style="margin-bottom:8px">Gerar resumo automaticamente</button>' +
      '<div class="hint">O botão monta um resumo a partir do seu cargo, habilidades e conquistas. Inclua palavras-chave da vaga — o ATS busca termos no resumo e nas habilidades.</div>' +
      '</div></details>';
  }

  function sectionExperience(d) {
    const expCards = d.experience.map(expCard).join('');
    return '<details class="frm-section" open><summary>Experiência profissional</summary><div class="frm-body">' +
      expCards +
      '<button type="button" class="btn add" data-action="add" data-section="experience">+ Adicionar experiência</button>' +
      '</div></details>';
  }

  function sectionEducation(d) {
    const eduCards = d.education.map(eduCard).join('');
    return '<details class="frm-section"><summary>Formação acadêmica</summary><div class="frm-body">' +
      eduCards +
      '<button type="button" class="btn add" data-action="add" data-section="education">+ Adicionar formação</button>' +
      '</div></details>';
  }

  function sectionSkills(d) {
    const skillsChips = d.skills.map(function (s, i) {
      return '<span class="chip">' + escHtml(s) + '<button type="button" class="x" data-action="remove-skill" data-idx="' + i + '" aria-label="Remover">×</button></span>';
    }).join('');
    return '<details class="frm-section"><summary>Habilidades</summary><div class="frm-body">' +
      '<div class="fld"><label>Habilidades</label>' +
      '<div class="chipbox"><div class="chips">' + skillsChips + '</div>' +
      '<input type="text" class="chip-input" id="skill-input" placeholder="Digite e pressione Enter" autocomplete="off"></div>' +
      '<div class="hint">Tecnologias, ferramentas, metodologias. Use termos exatos do anúncio da vaga.</div></div>' +
      '</div></details>';
  }

  function sectionLanguages(d) {
    const langCards = d.languages.map(langCard).join('');
    return '<details class="frm-section"><summary>Idiomas</summary><div class="frm-body">' +
      langCards +
      '<button type="button" class="btn add" data-action="add" data-section="languages">+ Adicionar idioma</button>' +
      '</div></details>';
  }

  function sectionCertifications(d) {
    const certCards = d.certifications.map(certCard).join('');
    return '<details class="frm-section"><summary>Certificações</summary><div class="frm-body">' +
      certCards +
      '<button type="button" class="btn add" data-action="add" data-section="certifications">+ Adicionar certificação</button>' +
      '</div></details>';
  }

  function sectionProjects(d) {
    const projCards = d.projects.map(projCard).join('');
    return '<details class="frm-section"><summary>Projetos</summary><div class="frm-body">' +
      projCards +
      '<button type="button" class="btn add" data-action="add" data-section="projects">+ Adicionar projeto</button>' +
      '</div></details>';
  }

  function renderForm() {
    formRoot.innerHTML =
      sectionSettings() +
      sectionPersonal() +
      sectionSummary() +
      sectionExperience(state.data) +
      sectionEducation(state.data) +
      sectionSkills(state.data) +
      sectionLanguages(state.data) +
      sectionCertifications(state.data) +
      sectionProjects(state.data);
  }

  /* ---------- Renderização do preview ---------- */
  let renderQueued = false;

  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(function () {
      renderQueued = false;
      renderPreview();
      renderAts();
    });
  }

  function renderPreview() {
    const tpl = state.template;
    const order = state.cfg.strategicOrder ? AutoFormat.strategicOrder(state.data) : null;
    state.lastOrder = order || AtsTemplates.DEFAULT_ORDER;
    paper.innerHTML = AtsTemplates.render(state.data, tpl, { order: order });
    const tplMeta = AtsTemplates.list().filter(function (t) { return t.id === tpl; })[0];
    if (tplMeta && tplMeta.accent) {
      paper.style.setProperty('--tpl-accent', tplMeta.accent);
    }
    const mods = AtsTemplates.list().map(function (t) { return 'tpl-' + t.id; });
    mods.forEach(function (m) { paper.classList.remove(m); });
    state.pageOverflow = paper.scrollHeight > paper.clientHeight + 5;
    state.pages = Math.max(1, Math.ceil(paper.scrollHeight / 1123));
  }

  /* ---------- Painel ATS ---------- */
  function renderAts() {
    const analysis = AtsAnalyzer.analyze(state.data);
    const kw = AtsAnalyzer.keywordMatch(AtsAnalyzer.resumeText(state.data), state.jobDesc);

    atsBadge.textContent = analysis.score + '/100';
    atsBadge.className = 'badge ' + (analysis.score >= 85 ? 'good' : analysis.score >= 60 ? 'mid' : 'bad');
    atsBadge.classList.remove('hidden');

    const ringColor = analysis.score >= 85 ? '#16a34a' : analysis.score >= 60 ? '#d97706' : '#dc2626';

    const checksHtml = analysis.checks.map(function (c) {
      return '<li><span class="chk ' + (c.ok ? 'ok' : 'warn') + '">' + (c.ok ? '✓' : '!') + '</span>' +
        '<div>' + c.label + '</div></li>';
    }).join('');

    let kwHtml;
    if (kw.total === 0) {
      kwHtml = '<p class="empty-state">Cole a descrição da vaga acima para ver a correspondência de palavras-chave.</p>';
    } else {
      kwHtml = '<div class="kw-line"><span>Correspondência com a vaga</span><span class="kw-pct" style="color:' + ringColor + '">' + kw.pct + '%</span></div>' +
        (kw.matched.length ? '<div class="kw-tags">' + kw.matched.map(function (w) { return '<span class="chip hit">' + w + '</span>'; }).join('') + '</div>' : '') +
        (kw.missing.length ? '<div class="kw-tags" style="margin-top:10px">' + kw.missing.map(function (w) { return '<span class="chip miss">' + w + '</span>'; }).join('') + '</div>' : '');
    }

    const recoHtml = analysis.recommendations.length
      ? '<ul class="reco-list">' + analysis.recommendations.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>'
      : '<p class="empty-state">Nenhuma recomendação pendente. Excelente trabalho!</p>';

    const present = presentSections();
    const orderChips = (state.lastOrder || []).filter(function (k) { return present[k]; });
    const orderHtml = orderChips.length
      ? orderChips.map(function (k) {
          return '<span class="chip order-chip">' + (SECTION_LABELS[k] || k) + '</span>';
        }).join('<span class="order-arrow">→</span>')
      : '<p class="empty-state" style="padding:8px 0 0">Preencha o currículo para ver a ordem estratégica das seções.</p>';

    const pageWarn = state.pageOverflow
      ? '<div class="warn-banner">Conteúdo ultrapassa 1 página (~' + state.pages + ' páginas em A4). IAs de recrutamento costumam descartar currículos com 2+ páginas para cargos operacionais. Use o modelo Compacto ou corte descrições.</div>'
      : '';

    tabAts.innerHTML =
      '<div class="ats-wrap">' +
      '<div class="score-card">' +
      '<div class="score-ring" style="--score:' + analysis.score + ';--ring-color:' + ringColor + '"><div class="score-ring-inner">' + analysis.score + '</div></div>' +
      '<div class="score-copy"><h3>Pontuação ATS: ' + analysis.score + '/100</h3>' +
      '<p>' + analysis.verdict + ' (' + analysis.wordCount + ' palavras · ~' + state.pages + ' página(s))</p>' +
      '<p style="margin-top:6px">Coluna única · Formato MM/AAAA · Sem símbolos — o gerador já cuida das regras estruturais.</p>' +
      '</div>' +
      '</div>' +
      pageWarn +
      '<div class="grid-2">' +
      '<div class="card"><h4>Checklist de compatibilidade</h4><ul class="check-list">' + checksHtml + '</ul></div>' +
      '<div class="card"><h4>Palavras-chave da vaga</h4>' +
      '<textarea class="jd-textarea" id="jd-input" placeholder="Cole aqui a descrição da vaga (job description) para comparar com seu currículo...">' + escHtml(state.jobDesc) + '</textarea>' +
      '<div style="margin-top:12px" id="kw-result">' + kwHtml + '</div></div>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="card"><h4>Estratégia de seções</h4>' +
      '<p class="hint" style="margin:0 0 10px">' +
      (state.cfg.strategicOrder
        ? 'Ordem estratégica automática ativa — prioriza o que recrutadores e IAs valorizam no seu nível de carreira.'
        : 'Ordem padrão. Ative a ordenação estratégica nos Ajustes inteligentes.') +
      '</p>' +
      '<div class="order-flow">' + orderHtml + '</div>' +
      (state.cfg.strategicOrder ? '' :
        '<button type="button" class="btn sm" data-action="toggle-strategic" style="margin-top:10px">Aticonst ordenação estratégica</button>') +
      '</div>' +
      '<div class="card"><h4>Recomendações</h4>' + recoHtml + '</div>' +
      '</div>' +
      '<p class="ats-note">Dica: salve o PDF com o nome "Seu_Nome_Sobrenome_CV.pdf" — nomes genéricos como "curriculo(1).pdf" são rejeitados por muitos ATS. O botão "Baixar PDF" gera texto vetorial e selecionável, ideal para extração por ATS. Para fidelidade visual ao modelo escolhido, use "Imprimir" e escolha "Salconst como PDF".</p>' +
      '</div>';

    const jdInput = document.getElementById('jd-input');
    if (jdInput) {
      jdInput.addEventListener('input', function () {
        state.jobDesc = jdInput.value;
        saveState();
        updateKeywords();
      });
    }
  }

  function updateKeywords() {
    const result = document.getElementById('kw-result');
    if (!result) return;
    const kw = AtsAnalyzer.keywordMatch(AtsAnalyzer.resumeText(state.data), state.jobDesc);
    if (kw.total === 0) {
      result.innerHTML = '<p class="empty-state">Cole a descrição da vaga acima para ver a correspondência de palavras-chave.</p>';
      return;
    }
    const color = kw.pct >= 70 ? '#16a34a' : kw.pct >= 40 ? '#d97706' : '#dc2626';
    result.innerHTML =
      '<div class="kw-line"><span>Correspondência com a vaga</span><span class="kw-pct" style="color:' + color + '">' + kw.pct + '%</span></div>' +
      (kw.matched.length ? '<div class="kw-tags">' + kw.matched.map(function (w) { return '<span class="chip hit">' + w + '</span>'; }).join('') + '</div>' : '') +
      (kw.missing.length
        ? '<div class="kw-tags" style="margin-top:10px">' + kw.missing.map(function (w) {
            return '<button type="button" class="chip miss add-kw" data-kw="' + escHtml(w) + '" title="Adicionar às habilidades">+ ' + w + '</button>';
          }).join('') + '</div>' +
          '<div class="hint" style="margin-top:8px">Clique em uma palavra para adicioná-la às suas habilidades.</div>'
        : '');
  }

  /* ---------- Eventos do formulário ---------- */
  function updateModel(el) {
    const section = el.closest('[data-section]');
    if (section) {
      const sname = section.dataset.section;
      const idx = parseInt(el.dataset.idx, 10);
      const attr = el.dataset.attr;
      if (sname === 'general' || sname === 'summary') return;
      if (sname === 'skills') return;
      const item = state.data[sname][idx];
      if (item) {
        item[attr] = el.type === 'checkbox' ? el.checked : el.value;
      }
      return;
    }
    const model = el.dataset.model;
    if (model) {
      setByPath(state.data, model, el.type === 'checkbox' ? el.checked : el.value);
    }
  }

  formRoot.addEventListener('input', function (e) {
    updateModel(e.target);
    saveState();
    scheduleRender();
  });

  formRoot.addEventListener('change', function (e) {
    updateModel(e.target);
    saveState();
    scheduleRender();
  });

  formRoot.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const section = btn.dataset.section;
    const idx = parseInt(btn.dataset.idx, 10);

    if (btn.dataset.action === 'remove') {
      if (section && !isNaN(idx)) {
        state.data[section].splice(idx, 1);
        renderForm();
        saveState();
        scheduleRender();
      }
    } else if (btn.dataset.action === 'remove-skill') {
      if (!isNaN(idx)) {
        state.data.skills.splice(idx, 1);
        renderForm();
        saveState();
        scheduleRender();
      }
    } else if (btn.dataset.action === 'add') {
      if (section === 'experience') {
        state.data.experience.push({ id: uid(), company: '', role: '', location: '', start: '', end: '', current: false, bullets: '' });
      } else if (section === 'education') {
        state.data.education.push({ id: uid(), school: '', degree: '', field: '', start: '', end: '', description: '' });
      } else if (section === 'languages') {
        state.data.languages.push({ id: uid(), name: '', level: '' });
      } else if (section === 'certifications') {
        state.data.certifications.push({ id: uid(), name: '', issuer: '', year: '' });
      } else if (section === 'projects') {
        state.data.projects.push({ id: uid(), name: '', link: '', bullets: '' });
      }
      renderForm();
      saveState();
      scheduleRender();
      const last = formRoot.querySelector('[data-section="' + section + '"] .item-card:last-child input');
      if (last) last.focus();
    }
  });

  /* Skills: chip input */
  formRoot.addEventListener('keydown', function (e) {
    if (e.target.id !== 'skill-input') return;
    const input = e.target;
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(input.value.trim());
      input.value = '';
    } else if (e.key === 'Backspace' && input.value === '' && state.data.skills.length) {
      state.data.skills.pop();
      renderForm();
      saveState();
      scheduleRender();
      const ni = document.getElementById('skill-input');
      if (ni) ni.focus();
    }
  });

  function hasSkill(name) {
    const low = String(name || '').toLowerCase();
    return state.data.skills.some(function (s) { return s.toLowerCase() === low; });
  }

  function addSkill(value) {
    if (!value) return;
    const parts = value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!parts.length) return;
    parts.forEach(function (p) {
      if (!hasSkill(p)) state.data.skills.push(p);
    });
    renderForm();
    saveState();
    scheduleRender();
    const ni = document.getElementById('skill-input');
    if (ni) ni.focus();
  }

  formRoot.addEventListener('paste', function (e) {
    const t = e.target;
    if (t && t.id === 'skill-input') {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text');
      addSkill(text);
      t.value = '';
    }
  });

  /* ---------- Barra superior ---------- */
  function fillTemplateSelect() {
    const opts = AtsTemplates.list().map(function (t) {
      return '<option value="' + t.id + '"' + (t.id === state.template ? ' selected' : '') + '>' + t.name + '</option>';
    }).join('');
    tplSelect.innerHTML = opts;
  }

  tplSelect.addEventListener('change', function () {
    state.template = tplSelect.value;
    saveState();
    renderPreview();
    renderAts();
  });

  document.getElementById('btn-sample').addEventListener('click', function () {
    state.data = sampleData();
    renderForm();
    saveState();
    scheduleRender();
  });

  document.getElementById('btn-clear').addEventListener('click', function () {
    if (!confirm('Limpar todos os dados do currículo?')) return;
    state.data = defaultData();
    state.jobDesc = '';
    renderForm();
    saveState();
    scheduleRender();
    renderAts();
  });

  /* ---------- Ações inteligentes ---------- */
  function formatNow(showMsg) {
    const result = AutoFormat.normalizeAll(state.data);
    state.data = result.data;
    renderForm();
    saveState();
    scheduleRender();
    if (showMsg) {
      saveStatus.textContent = result.changes
        ? result.changes + ' correção(ões) aplicadas automaticamente'
        : 'Nada a corrigir: dados já padronizados';
      saveStatus.classList.add('visible');
      clearTimeout(formatNow._t);
      formatNow._t = setTimeout(function () { saveStatus.classList.remove('visible'); }, 4000);
    }
    return result.changes;
  }

  function generateSummaryNow() {
    state.data.summary = AutoFormat.generateSummary(state.data);
    renderForm();
    saveState();
    scheduleRender();
    const ta = document.querySelector('[data-model="summary"]');
    if (ta && ta.scrollIntoView) {
      ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  function addKeywordToSkills(kw) {
    if (!kw || hasSkill(kw)) return;
    state.data.skills.push(kw);
    renderForm();
    saveState();
    scheduleRender();
  }

  document.getElementById('btn-format').addEventListener('click', function () {
    formatNow(true);
  });

  formRoot.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action="gen-summary"]');
    if (!btn) return;
    e.preventDefault();
    generateSummaryNow();
  });

  formRoot.addEventListener('change', function (e) {
    const t = e.target;
    if (t.id === 'chk-strategic') {
      state.cfg.strategicOrder = t.checked;
      saveState();
      scheduleRender();
    } else if (t.id === 'chk-autofmt') {
      state.cfg.autoFormat = t.checked;
      saveState();
      if (t.checked) formatNow(false);
    }
  });

  tabAts.addEventListener('click', function (e) {
    const kwBtn = e.target.closest('.add-kw');
    if (kwBtn) {
      addKeywordToSkills(kwBtn.dataset.kw);
      updateKeywords();
      return;
    }
    const act = e.target.closest('[data-action="toggle-strategic"]');
    if (act) {
      state.cfg.strategicOrder = true;
      saveState();
      scheduleRender();
    }
  });

  function presentSections() {
    const d = state.data;
    const set = {};
    if (d.summary && d.summary.trim()) set.summary = 1;
    if ((d.experience || []).some(function (x) { return x.company || x.role; })) set.experience = 1;
    if ((d.education || []).some(function (x) { return x.school || x.degree; })) set.education = 1;
    if ((d.skills || []).length) set.skills = 1;
    if ((d.languages || []).some(function (x) { return x.name; })) set.languages = 1;
    if ((d.certifications || []).some(function (x) { return x.name; })) set.certifications = 1;
    if ((d.projects || []).some(function (x) { return x.name; })) set.projects = 1;
    return set;
  }

  /* ---------- Abas ---------- */
  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
      document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });

  /* ---------- Exportações ---------- */
  function safeFileName(base) {
    let name = String(base || '').trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
      .replace(/\s+/g, '_')
      .replace(/[._\s]+$/g, '')
      .slice(0, 60);
    return name || 'Curriculo';
  }

  function fileName() {
    return safeFileName(state.data.general.name) + '_CV.pdf';
  }

  function showSaved() {
    saveStatus.textContent = 'Salvo às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    saveStatus.classList.add('visible');
    clearTimeout(showSaved._t);
    showSaved._t = setTimeout(function () { saveStatus.classList.remove('visible'); }, 2500);
  }

  function exportPdf() {
    if (typeof pdfMake === 'undefined') {
      alert('A biblioteca de PDF não carregou. Verifique sua conexão e recarregue a página, ou use o botão "Imprimir" e escolha "Salconst como PDF".');
      return;
    }
    const btn = document.getElementById('btn-pdf');
    btn.disabled = true;
    btn.textContent = 'Gerando PDF...';

    const dd = AtsTemplates.pdfDefinition(state.data, state.lastOrder || AtsTemplates.DEFAULT_ORDER);
    const pdf = pdfMake.createPdf(dd);

    pdf.getBlob(function (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
      btn.disabled = false;
      btn.textContent = 'Baixar PDF';
    });
  }

  document.getElementById('btn-pdf').addEventListener('click', exportPdf);

  document.getElementById('btn-print').addEventListener('click', function () {
    window.print();
  });

  document.getElementById('btn-txt').addEventListener('click', function () {
    const text = AtsTemplates.plainText(state.data);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = safeFileName(state.data.general.name) + '_CV.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
  });

  /* ---------- Mobile Drawer Controls ---------- */
  const sidebarEl = document.getElementById('app-sidebar');
  const overlayEl = document.getElementById('sidebar-overlay');
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  const btnCloseSidebar = document.getElementById('btn-close-sidebar');

  function openMobileSidebar() {
    if (sidebarEl) sidebarEl.classList.add('open');
    if (overlayEl) overlayEl.classList.add('active');
  }

  function closeMobileSidebar() {
    if (sidebarEl) sidebarEl.classList.remove('open');
    if (overlayEl) overlayEl.classList.remove('active');
  }

  if (btnToggleSidebar) btnToggleSidebar.addEventListener('click', openMobileSidebar);
  if (btnCloseSidebar) btnCloseSidebar.addEventListener('click', closeMobileSidebar);
  if (overlayEl) overlayEl.addEventListener('click', closeMobileSidebar);

  /* ---------- Inicialização ---------- */
  loadState();
  if (state.cfg.autoFormat && JSON.stringify(state.data) !== JSON.stringify(defaultData())) {
    state.data = AutoFormat.normalizeAll(state.data).data;
  }
  fillTemplateSelect();
  renderForm();
  renderPreview();
  renderAts();
  showSaved();
})();