'use strict';

/* ============================================================
   Suite de testes — AtsAnalyzer, AutoFormat e AtsTemplates
   Execução: npm test  (ou: node tests/run.js)
   ============================================================ */

var AtsAnalyzer = require('../js/ats.js');
var AutoFormat = require('../js/autoformat.js');
var AtsTemplates = require('../js/templates.js');

var pass = 0;
var fail = 0;

function test(name, fn) {
  try {
    fn();
    pass++;
    console.log('  ok  - ' + name);
  } catch (e) {
    fail++;
    console.log('  FAIL- ' + name);
    console.log('        ' + (e && e.message));
  }
}

function eq(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error((msg ? msg + ': ' : '') +
      'esperado ' + JSON.stringify(expected) + ', obtido ' + JSON.stringify(actual));
  }
}

function ok(cond, msg) {
  if (!cond) throw new Error(msg || 'condição falhou');
}

function includes(arr, item) {
  return arr.indexOf(item) !== -1;
}

/* ---------- Dados de exemplo (todos os checks aprovam) ---------- */
function fullData() {
  var summary = [];
  for (var i = 0; i < 250; i++) summary.push('conquista');
  summary.push('resultado mensurável');
  return {
    general: {
      name: 'Maria Oliveira Santos',
      title: 'Desenvolvedora Front-End',
      email: 'maria@email.com',
      phone: '(11) 98765-4321',
      location: 'São Paulo - SP',
      linkedin: 'linkedin.com/in/maria',
      github: 'github.com/maria',
      website: ''
    },
    summary: summary.join(' '),
    experience: [
      {
        company: 'TechSolutions',
        role: 'Desenvolvedora Sênior',
        location: 'SP',
        start: '01/2019',
        end: '',
        current: true,
        bullets: 'Liderei a migração para React reduzindo o tempo em 40%\n' +
          'Implementei design system usado por 4 squads\n' +
          'Reduzi o carregamento de 6s para 2s\n' +
          'Mentorei 3 desenvolvedores júnior\n' +
          'Aumentei a conversão em 15%\n' +
          'Automatizei testes com CI/CD'
      }
    ],
    education: [
      { school: 'USP', degree: 'Bacharelado', field: 'Ciência da Computação', start: '02/2013', end: '12/2017', description: 'Média 9.0' }
    ],
    skills: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'Git', 'Jest'],
    languages: [{ name: 'Português', level: 'Nativo' }, { name: 'Inglês', level: 'Avançado' }],
    certifications: [{ name: 'AWS Certified Cloud Practitioner', issuer: 'AWS', year: '2024' }],
    projects: []
  };
}

/* ============================================================
   AtsAnalyzer
   ============================================================ */
console.log('AtsAnalyzer:');

test('dados completos pontuam 100/100', function () {
  var r = AtsAnalyzer.analyze(fullData());
  eq(r.score, 100, 'score máximo');
  ok(r.verdict.indexOf('Excelente') !== -1, 'verdict');
  eq(r.checks.length, 19, 'quantidade de checks');
});

test('dados vazios pontuam o mínimo (17 pontos)', function () {
  var r = AtsAnalyzer.analyze({
    general: {}, summary: '',
    experience: [], education: [], skills: [],
    languages: [], certifications: [], projects: []
  });
  eq(r.score, 17, 'datas vazias e ausência de símbolos passam por vacuidade (8+5) + coluna única (4)');
});

test('tolerância a dados incompletos (undefined)', function () {
  var r = AtsAnalyzer.analyze({});
  ok(typeof r.score === 'number');
  ok(Array.isArray(r.checks));
});

test('símbolos/emojis são sinalizados como falha', function () {
  var d = fullData();
  d.summary = 'Currículo com símbolo ★ no texto';
  var r = AtsAnalyzer.analyze(d);
  var c = r.checks.filter(function (x) { return x.label.indexOf('ímbolos') !== -1; })[0];
  ok(c && c.ok === false, 'check de símbolos deve falhar');
});

test('datas fora do padrão MM/AAAA são sinalizadas', function () {
  var d = fullData();
  d.experience[0].start = 'Janeiro 2021';
  var r = AtsAnalyzer.analyze(d);
  var c = r.checks.filter(function (x) { return x.label.indexOf('Datas padronizadas') !== -1; })[0];
  ok(c && c.ok === false, 'check de datas deve falhar');
});

test('curto demais gera recomendação', function () {
  var d = fullData();
  d.summary = '';
  var r = AtsAnalyzer.analyze(d);
  ok(r.recommendations.some(function (rec) { return rec.indexOf('curto') !== -1; }), 'recomendação de tamanho');
});

test('keyword: correspondência exata e com acento', function () {
  var r = AtsAnalyzer.keywordMatch('Desenvolvedor JavaScript React experiencia tecnica', 'React técnico e JavaScript');
  ok(includes(r.matched, 'react'));
  ok(includes(r.matched, 'javascript'));
  ok(includes(r.matched, 'tecnico'));
  ok(!includes(r.missing, 'react'));
});

test('keyword: sem falso positivo java x javascript', function () {
  var r = AtsAnalyzer.keywordMatch('Especialista em JavaScript e React', 'Vaga para desenvolvedor Java');
  ok(includes(r.missing, 'java'), 'java deve estar em missing');
  ok(!includes(r.matched, 'java'), 'java não deve ser considerado casado');
});

test('keyword: flexão de gênero e número', function () {
  var r = AtsAnalyzer.keywordMatch('Atuo como desenvolvedora backend', 'desenvolvedor backend');
  ok(includes(r.matched, 'desenvolvedor'));
  var r2 = AtsAnalyzer.keywordMatch('sistemas web', 'sistema web');
  ok(includes(r2.matched, 'sistema'));
  var r3 = AtsAnalyzer.keywordMatch('Analista de dados', 'analistas de dados');
  ok(includes(r3.matched, 'analistas'), 'plural do JD casa com singular do currículo');
});

test('keyword: termos compostos e curtos (QA, C++, front-end)', function () {
  var r = AtsAnalyzer.keywordMatch('Front end com C++ e QA', 'front-end c++ qa');
  ok(includes(r.matched, 'front'));
  ok(includes(r.matched, 'end'));
  ok(includes(r.matched, 'c++'));
  ok(includes(r.matched, 'qa'));
});

test('keyword: stopwords são ignoradas', function () {
  var r = AtsAnalyzer.keywordMatch('desenvolvedor', 'o desenvolvimento de sistemas em');
  ok(!includes(r.matched, 'o'));
  ok(!includes(r.matched, 'de'));
  ok(!includes(r.matched, 'em'));
  eq(r.total, 2, 'só termos relevantes');
});

test('keyword: porcentagem correta', function () {
  var r = AtsAnalyzer.keywordMatch('Python Go', 'Python Go Rust');
  eq(r.pct, 67, '2 de 3 = 67%');
});

test('keyword: limita a comparação aos 40 termos mais longos', function () {
  var long = [];
  for (var i = 0; i < 60; i++) long.push('palavra' + i);
  var r = AtsAnalyzer.keywordMatch('', long.join(' '));
  eq(r.total, 40, 'máximo de 40 termos');
});

/* ============================================================
   AutoFormat
   ============================================================ */
console.log('AutoFormat:');

test('normaliza datas para MM/AAAA', function () {
  eq(AutoFormat.normalizeDate('janeiro de 2020'), '01/2020');
  eq(AutoFormat.normalizeDate('Março 2021'), '03/2021');
  eq(AutoFormat.normalizeDate('1/2020'), '01/2020');
  eq(AutoFormat.normalizeDate('2020-5'), '05/2020');
  eq(AutoFormat.normalizeDate('atual'), 'Atual');
  eq(AutoFormat.normalizeDate('2020'), '2020');
  eq(AutoFormat.normalizeDate(''), '');
});

test('limpa e deduplica bullets', function () {
  var b = AutoFormat.normalizeBullets('  - lidei com o projeto  \n• lidei com o projeto\n★ outro ponto\n');
  eq(b, 'Lidei com o projeto\nOutro ponto');
});

test('limpa símbolos e espaços duplos', function () {
  eq(AutoFormat.cleanText('  React   → Node.js  '), 'React Node.js');
});

test('ordem estratégica para iniciante', function () {
  var o = AutoFormat.strategicOrder({ experience: [], education: [{}], skills: ['a'], languages: [], certifications: [], projects: [] });
  eq(o[0], 'summary');
  eq(o[1], 'education');
});

test('ordem estratégica para sênior (10+ anos)', function () {
  var d = { experience: [{ company: 'X', role: 'Y', start: '01/2010', current: true }], education: [], skills: [], languages: [], certifications: [], projects: [] };
  var o = AutoFormat.strategicOrder(d);
  eq(o[1], 'experience');
  ok(o.indexOf('education') > o.indexOf('experience'), 'formação deve vir depois da experiência');
});

test('ordem estratégica para pleno (3 anos)', function () {
  var d = { experience: [{ company: 'X', role: 'Y', start: '01/2023', current: true }], education: [], skills: [], languages: [], certifications: [], projects: [] };
  var o = AutoFormat.strategicOrder(d);
  eq(o[1], 'experience');
  eq(o[2], 'skills');
});

test('gera resumo com experiência', function () {
  var s = AutoFormat.generateSummary(fullData());
  ok(s.toLowerCase().indexOf('desenvolvedora front-end') !== -1, 'título no resumo');
  ok(s.indexOf('React') !== -1, 'habilidades no resumo');
});

test('gera resumo para iniciante', function () {
  var d = { general: { title: 'Analista' }, experience: [], education: [{ degree: 'Bacharelado', field: 'TI', school: 'X' }], skills: [], languages: [], certifications: [], projects: [] };
  var s = AutoFormat.generateSummary(d);
  ok(s.indexOf('início de carreira') !== -1);
  ok(s.toLowerCase().indexOf('analista') !== -1);
});

test('normalizeAll padroniza, deduplica e conta mudanças', function () {
  var d = {
    general: { name: '  Maria   Silva ', title: '', email: '', phone: '', location: '', linkedin: 'https://linkedin.com/in/maria', github: '', website: '' },
    summary: '',
    experience: [
      { company: ' X ', role: '', location: '', start: 'janeiro de 2020', end: '', current: true, bullets: '' },
      { company: 'X', role: '', location: '', start: 'jan/2020', end: '', current: true, bullets: '' }
    ],
    education: [],
    skills: ['React', 'react ', '', 'Git'],
    languages: [], certifications: [], projects: []
  };
  var r = AutoFormat.normalizeAll(d);
  eq(r.data.general.name, 'Maria Silva');
  eq(r.data.general.linkedin, 'linkedin.com/in/maria');
  eq(r.data.experience[0].start, '01/2020');
  eq(r.data.skills.join(','), 'React,Git');
  ok(r.changes > 0, 'deve reportar mudanças');
});

/* ============================================================
   AtsTemplates
   ============================================================ */
console.log('AtsTemplates:');

test('escapa HTML no preview (XSS)', function () {
  var d = fullData();
  d.general.name = '<script>alert(1)</script>';
  var html = AtsTemplates.render(d, 'classic');
  ok(html.indexOf('<script>') === -1, 'não deve conter tag script crua');
  ok(html.indexOf('&lt;script&gt;') !== -1, 'deve escapar os caracteres');
});

test('render clássico contém seções', function () {
  var html = AtsTemplates.render(fullData(), 'classic');
  ok(html.indexOf('Experiência Profissional') !== -1);
  ok(html.indexOf('Formação Acadêmica') !== -1);
  ok(html.indexOf('Resumo Profissional') !== -1);
});

test('pdfDefinition gera documento pdfmake válido', function () {
  var dd = AtsTemplates.pdfDefinition(fullData());
  ok(Array.isArray(dd.content) && dd.content.length > 0, 'content preenchido');
  eq(dd.pageSize, 'A4');
  eq(dd.content[0].text, 'Maria Oliveira Santos');
  ok(dd.content.some(function (c) { return c.text === 'EXPERIÊNCIA PROFISSIONAL'; }), 'heading experiência');
  ok(dd.styles && dd.styles.name && dd.styles.h, 'estilos definidos');
});

test('pdfDefinition marca experiência atual com "Atual"', function () {
  var dd = AtsTemplates.pdfDefinition(fullData());
  ok(JSON.stringify(dd).indexOf('Atual') !== -1);
});

test('pdfDefinition respeita ordem estratégica', function () {
  var dd = AtsTemplates.pdfDefinition(fullData(), ['summary', 'education', 'experience']);
  var text = JSON.stringify(dd.content);
  ok(text.indexOf('FORMAÇÃO ACADÊMICA') < text.indexOf('EXPERIÊNCIA PROFISSIONAL'), 'formação antes da experiência');
});

test('pdfDefinition cria links para perfil online', function () {
  var dd = AtsTemplates.pdfDefinition(fullData());
  ok(JSON.stringify(dd).indexOf('linkedin.com') !== -1);
  ok(JSON.stringify(dd).indexOf('https://linkedin.com/in/maria') !== -1, 'link absoluto gerado');
});

test('plainText contém seções e bullets', function () {
  var txt = AtsTemplates.plainText(fullData());
  ok(txt.indexOf('EXPERIÊNCIA PROFISSIONAL') !== -1);
  ok(txt.indexOf('HABILIDADES') !== -1);
  ok(txt.indexOf('- Liderei') !== -1);
});

/* ============================================================
   Resumo
   ============================================================ */
console.log('');
console.log(pass + fail + ' testes executados: ' + pass + ' ok, ' + fail + ' falha(s)');
process.exitCode = fail ? 1 : 0;
