 

# Gerador de Currículos ATS Friendly

Gerador de currículos pronto para **ATS (Applicant Tracking System)** e recrutadores: coluna única, texto vetorial selecionável, análise de compatibilidade em tempo real e correspondência de palavras-chave com a vaga.

App 100% estático — HTML, CSS e JavaScript puros, sem build, sem backend, sem instalação de dependências.

## Funcionalidades

- **4 modelos** (Clássico, Moderno, Elegante, Compacto) — todos em coluna única, o formato mais compatível com ATS
- **Análise ATS em tempo real** com pontuação de 0 a 100, checklist e recomendações
- **Correspondência de palavras-chave**: cole a descrição da vaga e veja o que casa e o que falta; clique em uma palavra ausente para adicioná-la às habilidades
- **Ordenação estratégica automática** das seções conforme o nível de carreira (iniciante destaca Formação; sênior destaca Experiência)
- **Formatação automática**: padroniza datas (MM/AAAA), remove símbolos/emojis, deduplica bullets e habilidades, gera resumo profissional
- **Exportação**:
  - `Baixar PDF` — PDF com texto vetorial e selecionável (pdfmake), ideal para extração por ATS
  - `Imprimir` — fidelidade visual ao modelo escolhido (Salvar como PDF no diálogo de impressão)
  - `Baixar .txt` — versão em texto puro
- **Salvamento automático** no navegador (localStorage) — seus dados ficam salvos entre sessões
- **Dados de exemplo completos**: currículo modelo com 5 projetos, 2 formações, 2 certificações e 16 habilidades
- Validação de nome de arquivo (remove caracteres inválidos), aviso de conteúdo com mais de 1 página, detecção de símbolos e emojis

## Estrutura do projeto

```
├── AGENTS.md              # Instruções para agentes (português)
├── CLAUDE.md              # Symlink para AGENTS.md
├── index.html             # Página única (UI + carregamento dos scripts)
├── css/
│   └── style.css          # Estilos da interface e dos 4 modelos
├── js/
│   ├── constants.js       # Constantes compartilhadas (símbolos bloqueados)
│   ├── templates.js       # Renderização HTML + geração do PDF vetorial (pdfmake)
│   ├── ats.js             # Análise ATS, keywords, pontuação
│   ├── autoformat.js      # Normalização, datas, resumo, ordem estratégica
│   └── app.js             # Lógica principal, estado, eventos, exportações
├── tests/
│   └── run.js             # Suite de testes (sem dependências externas)
├── docs/
│   └── nodejs-best-practices.md  # Guia de práticas Node.js
└── package.json           # Script de teste: npm test
```

## Clonando o projeto

```bash
# 1. Clone o repositório
git clone https://github.com/SEU_USUARIO/gerador-curriculos-ats.git

# 2. Entre na pasta
cd gerador-curriculos-ats
```

### Executando

O app é estático — basta abrir o `index.html` no navegador:

```bash
start index.html        # Windows
open index.html         # macOS/Linux
```

Ou sirva com um servidor estático simples (recomendado):

```bash
# Com Python
python -m http.server 8000
# Depois acesse http://localhost:8000

# Ou com Node.js
npx serve .
```

> **Nota**: os scripts do pdfmake são carregados via CDN (cdnjs). Sem internet, o botão "Baixar PDF" usa o fallback de "Imprimir → Salvar como PDF".

### Rodando os testes

```bash
npm test
```

Executa a suite de validação dos módulos de análise ATS, formatação e templates (Node.js ≥ 12, sem dependências). **29 testes** cobrindo pontuação, keywords (acentos, flexões, stopwords), XSS, datas e ordem estratégica.

## Como preencher o currículo — passo a passo

### 1. Dados pessoais

No painel lateral, abra **Dados pessoais** e preencha:

| Campo                    | Dica                                                                    |
| ------------------------ | ----------------------------------------------------------------------- |
| Nome completo            | Ex.:`Maria da Silva`                                                  |
| Título / cargo alvo     | O cargo que você busca —**exatamente** como no anúncio da vaga |
| E-mail e telefone        | Com DDD. Obrigatórios para o ATS                                       |
| Cidade / Estado          | Ex.:`São Paulo - SP`                                                 |
| LinkedIn / GitHub / Site | Perfis verificáveis aumentam a pontuação                             |

> Use o botão **Carregar exemplo** para ver um currículo modelo preenchido.

### 2. Resumo profissional

Em **Resumo profissional**, escreva 3–5 linhas (40+ palavras) com experiência, especialidades e objetivo. Inclua **palavras-chave do anúncio da vaga** — o ATS busca termos no resumo.

Dica: o botão **Gerar resumo automaticamente** monta um rascunho a partir do seu cargo, habilidades e conquistas.

### 3. Experiência profissional

Clique em **+ Adicionar experiência** para cada vaga. Preencha cargo, empresa, local, período (formato `MM/AAAA`) e marque **Trabalho atual** quando aplicável.

Nas **Realizações**, escreva uma conquista por linha, com **verbos de ação e números**:

```
Liderei a migração para React, reduzindo o tempo de resposta em 40%
Implementei design system usado por 4 squads
Mentorei 3 desenvolvedores júnior
```

> Resultados mensuráveis contam pontos na análise e destacam seu currículo para recrutadores.

### 4. Formação, habilidades, idiomas, certificações e projetos

- **Habilidades**: digite e pressione Enter para adicionar chips. Use os **termos exatos do anúncio** (ideal 8–15).
- **Formação**: instituição, grau, curso e período.
- **Idiomas**: idioma + nível (ex.: `Avançado (C1)`).
- **Certificações**: nome, emissor e ano.
- **Projetos**: nome, link e descrições em bullets (mínimo 2 bullets por projeto).

### 5. Use a análise ATS

Abra a aba **Análise ATS** (o badge na aba mostra sua pontuação):

1. Veja a **pontuação** e o **checklist** — corrija o que estiver marcado com `!`.
2. **Cole a descrição da vaga** no campo de palavras-chave para ver o % de correspondência.
3. Chips **verdes** = palavras presentes no currículo; chips **vermelhos** = ausentes — clique neles para adicionar às habilidades.
4. Confira a **ordem estratégica** das seções e as **recomendações**.

### 6. Formatar e exportar

1. Clique em **Formatar automaticamente** para padronizar datas, remover símbolos e deduplicar conteúdo.
2. Escolha o **modelo** no seletor do topo.
3. **Baixar PDF** — gera PDF com texto vetorial selecionável (recomendado para ATS).
4. **Imprimir** → "Salvar como PDF" — para manter o visual exato do modelo.
5. **Baixar .txt** — versão em texto puro (formato mais universal).

> Nomeie o arquivo como `Seu_Nome_Sobrenome_CV.pdf` — nomes genéricos como `curriculo(1).pdf` são rejeitados por muitos ATS.

### 7. Dados salvos

Tudo é salvo automaticamente no navegador (localStorage). Para começar do zero, use **Limpar**. O botão **Carregar exemplo** substitui os dados pelo modelo de exemplo.

## Tecnologias

- HTML5 + CSS3 (grid, variáveis CSS, media queries)
- JavaScript ES6+ puro (IIFEs, `const`/`let`, sem frameworks)
- [pdfmake](https://pdfmake.org/) via CDN — geração de PDF vetorial
- Node.js apenas para a suite de testes

## Histórico de versões

### v1.3.0 — Dados reais e documentação

- **Dados de exemplo atualizados**: substituídos pelos dados reais do desenvolvedor (Pedro Zeferino da Silva)
- **Novos projetos na seção de exemplos**: 5 projetos com bullets detalhados
  - Site de Portfólio (HTML5, CSS3, JavaScript puro)
  - Portfólio Pessoal (React 19, Vite, TypeScript)
  - Podcast Manager (Node.js, TypeScript)
  - E-Commerce Platform (Java, POO)
  - Credit Card Validator (.NET, C#)
- **Formação acadêmica expandida**: 2 entradas (FAT + IFSP)
- **Certificações atualizadas**: Oracle Next Education e Certificação Avançada em React
- **Habilidades refinadas**: 16 tecnologias incluindo HTML, CSS, JavaScript, React, Git, GitHub, Figma, APIs REST
- **Idiomas simplificados**: Português (Nativo) e Inglês (Básico)
- **AGENTS.md traduzido**: documentação do agente agora em português
- **Guia de práticas Node.js**: criado em `docs/nodejs-best-practices.md` com passo a passo

### v1.2.0 — Qualidade e robustez

- **Novo módulo `js/constants.js`**: regex de símbolos bloqueados unificado (antes duplicado entre `ats.js` e `autoformat.js`, com risco de divergência)
- **`defer` em todos os scripts** do `index.html` — carregamento não bloqueia o primeiro paint
- **Sanitização do localStorage**: dados salvos corrompidos (arrays/objetos inválidos) não quebram mais o app; template inválido volta para o padrão
- **`renderForm` refatorado** em funções dedicadas por seção (`expCard`, `eduCard`, `sectionSkills`, etc.) — HTML idêntico ao original, manutenção muito mais fácil
- **Migração completa de `var` → `const`/`let`** em todos os módulos
- **Dados de exemplo enriquecidos**: 6+ bullets por experiência e 5 certificações — o exemplo pontua **100/100** na análise ATS
- Correção de typo no comando de servidor (`npx serve .`)

## Licença

MIT — uso livre, pessoal ou comercial.
