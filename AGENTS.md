# Instruções para Agentes

## Projeto

Gerador de currículos ATS-friendly — HTML/CSS/JS estático, sem build, sem framework. Abra `index.html` no navegador ou sirva com qualquer servidor estático.

## Testes

```bash
npm test
```

Executa `tests/run.js` (Node ≥ 12, zero dependências). 29 testes cobrindo pontuação ATS, keywords, XSS, formatação de datas, ordenação estratégica.

## Estrutura

- `index.html` — página única, carrega todos os scripts via `defer`
- `js/constants.js` — constantes compartilhadas (regex de símbolos bloqueados)
- `js/templates.js` — renderização HTML + geração de PDF (pdfmake via CDN)
- `js/ats.js` — análise ATS, correspondência de palavras-chave, pontuação
- `js/autoformat.js` — normalização, datas, ordenação estratégica de seções
- `js/app.js` — lógica principal, estado, eventos, exportações
- `css/style.css` — estilos incluindo 4 modelos de currículo
- `tests/run.js` — suite de testes

## Convenções

- Todo JS é vanilla ES6+ — IIFEs, `const`/`let`, sem frameworks
- Sem `var` — projeto migrado para `const`/`let` na v1.2.0
- Sem linter/formatter configurado; manter estilo consistente com código existente
- Todos os scripts usam `defer` no HTML — manter para carregamento não bloqueante
- pdfmake carregado via CDN; sem bundling local
- Todas as strings visíveis ao usuário em português (brasileiro)
