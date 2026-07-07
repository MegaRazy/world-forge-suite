# Changelog — World Forge Suite

Todas as mudanças notáveis serão documentadas aqui.

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/).
Este projeto segue [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [1.0.0] — 2026-07-08

### ✨ Adicionado
- Lançamento inicial da extensão standalone
- **Scene Tracker**: rastreamento de cena com calendário narrativo via `[[WORLD CALENDAR]]`
  - Suporte a data fixa (mês/ano/dia/semana)
  - Suporte a calendário open-ended (sem data fixa)
  - Parse automático de blocos de lorebook

- **NPC Tracker**: sistema completo de memória de NPCs
  - Escaneamento automático do lorebook
  - Criação de eventos de memória estruturados
  - Compressão inteligente com orçamento de tokens configurável
  - Preservação de Key Moments (eventos carregados emocionalmente)
  - Deduplicação por cena (NPCs off-scene não geram memórias duplicadas)
  - Persistência via localStorage

- **Dice Oracle**: sistema de rolls d20
  - Interface visual com chips empilhados
  - Ações: manter/rerolar/remover cada roll
  - Preview do prompt que será injetado no LLM
  - Modo World-Authored Framing (texto puro, sem matemática)
  - Auto-Merge: todos os rolls mantidos em um único bloco de prompt

- **WI LLM Filter toggle**: controle da shortlist de candidatos
  - Toggle on/off para exibição de candidatos no WorldInfo
  - Reduz tokens gastos com candidatos irrelevantes

- **Contracts Guard**: validação de schema antes de injeção
  - Valida dados recebidos do World-Forge antes de enviar ao LLM
  - Evita que dados malformados quebrem a narrativa

- **Generate Interceptor** (`WorldForgeInterceptor`)
  - Injeta contexto de cena, memórias NPC e resultados de dado no prompt
  - Modular: cada feature injeta apenas se estiver ativada
  - Timeout de 4s por módulo (não bloqueia a geração)

- **UI Moderna** (CSS exclusivo, não horrível)
  - Dark theme alinhado com SillyTavern
  - Cards por módulo com toggle switches
  - Tostas (toasts) nativas da extensão
  - Responsivo (mobile-friendly)

- **Internacionalização**
  - Traduções em Português (pt-br) e Inglês (en)
  - Fallback automático

- **Samples**
  - Exemplos de bloco `[[WORLD CALENDAR]]`
  - Exemplos de formato de NPC para lorebook
  - Exemplos de Dice Oracle (roll simples e composto)
  - Exemplos de Key Moment flags

### Baseado em
- Fork: `AndreiNicu/SillyTavern` (branch `release`)
- Autores originais das features: Danut Niculae (AndreiNicu)
- SillyTavern upstream: branch `release` (commit `51ad27f`)
