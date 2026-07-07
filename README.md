# World Forge Suite — Extension para SillyTavern

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![SillyTavern](https://img.shields.io/badge/SillyTavern-1.12%2B-orange)

**Todos os módulos do ecossistema World-Forge em uma única extensão para o SillyTavern.**

Baseado no fork [AndreiNicu/SillyTavern](https://github.com/AndreiNicu/SillyTavern) (Danut Niculae) e desenvolvido por **Megarazy (Douglas)** para a comunidade brasileira/portuguesa.

## ✨ Módulos Incluídos

| Módulo | O que faz | Status |
|--------|-----------|--------|
| 📅 **Scene Tracker** | Rastreia cena atual com calendário narrativo (`[[WORLD_CALENDAR]]`) | ✅ Ativo |
| 👤 **NPC Tracker** | Memória de NPCs, compressão inteligente, key moments, deduplicação por cena | ✅ Ativo |
| 🎲 **Dice Oracle** | Sistema de rolls d20 empilhados com preview de prompt, world-authored framing | ✅ Ativo |
| 🔍 **WI LLM Filter** | Toggle da shortlist de candidatos no WorldInfo | ✅ Ativo |
| 🛡️ **Contracts Guard** | Validação de schema de dados recebidos do World-Forge | ✅ Ativo |

## 🚀 Instalação

### Via Git URL (recomendado no SillyTavern)
```
https://github.com/MegaRazy/world-forge-suite.git
```

### Instalação Manual
1. Baixe este repositório como ZIP
2. Extraia para `SillyTavern/public/scripts/extensions/third-party/world-forge-suite/`
3. Reinicie o SillyTavern
4. Vá em **Extensions** → habilite **World Forge Suite**

> **Requisito:** SillyTavern v1.12.0 ou superior

## 📖 Uso

### Scene Tracker
Adicione uma entrada no topo do seu lorebook com o bloco `[[WORLD CALENDAR]]`:

```
[[WORLD_CALENDAR]]
Mês: 3
Ano: 1278
Dia da semana: Terça-feira
Dia: 15
Estação: Outono
Clima: Chuvoso
```

Para calendário open-ended (sem data fixa):
```
[[WORLD CALENDAR]]
Mês: 1
Ano: 1
open-ended: true
```

### NPC Tracker
O sistema escaneia automaticamente o lorebook e detecta NPCs. Para controlar o comportamento:

- **Compressão Inteligente**: mantém apenas memórias dentro do orçamento de tokens
- **Key Moments**: eventos marcados com `key_moment` no lorebook NUNCA são comprimidos
- **Escanear**: clique no botão para escanear o lorebook atual
- **Comprimir**: executa compressão manual (também automática quando necessário)

### Dice Oracle
- **Rolar d20**: gera um resultado de dado
- **Manter (○)**: mantém o roll para injetar no prompt
- **Rolar novamente (🔄)**: rerola aquele dado específico
- **Remover (✕)**: remove o roll
- **World-Authored Framing**: quando ativado, o World-Forge controla como o resultado é enquadrado no prompt (texto puro, sem matemática injetada)

### WI LLM Filter
Controla se o WorldInfo exibe a shortlist de candidatos:
- **Com shortlist**: LLM recebe lista de candidatos possíveis (mais contexto)
- **Sem shortlist**: filtro mais direto (menos tokens)

### Contracts Guard
Valida que os dados recebidos do World-Forge estão em conformidade com o schema esperado antes de injetar no prompt.

## ⚙️ Dependências

Este módulo **não requer** outras extensões. Funciona standalone.

## 🔧 Contrato World-Forge

A extensão segue o contrato sincronizado com o World-Forge. O schema dos dados injetados no prompt segue:

```
[WORLD-FORGE: RECENT NPC MEMORIES]
[NPC: NomeDoNPC]
  · Trecho da memória recente...

[WORLD-FORGE: DICE ORACLE]
Os dados foram lançados: 17, 12, 8
```

## 📁 Estrutura do Projeto

```
world-forge-suite/
├── public/
│   └── scripts/
│       └── extensions/
│           └── world-forge/
│               ├── manifest.json      ← Registro da extensão
│               ├── index.js           ← Entry point + módulos
│               ├── style.css          ← CSS moderno (dark/light)
│               ├── CLAUDE.md          ← Contrato para Claude Code
│               ├── i18n/
│               │   ├── pt-br.json     ← Traduções Português
│               │   └── en.json         ← Traduções Inglês
│               └── samples/
│                   └── README.md       ← Exemplos de uso
└── README.md                          ← Este arquivo
```

## 🔗 Links

- **Repo**: [github.com/MegaRazy/world-forge-suite](https://github.com/MegaRazy/world-forge-suite)
- **Fork Base**: [github.com/AndreiNicu/SillyTavern](https://github.com/AndreiNicu/SillyTavern)
- **SillyTavern**: [github.com/SillyTavern/SillyTavern](https://github.com/SillyTavern/SillyTavern)
- **World-Forge**: [github.com/AndreiNicu/World-Forge](https://github.com/AndreiNicu/World-Forge)

## 📝 Changelog

### v1.0.0 (2026-07-08)
- ✨ Lançamento inicial
- 📅 Scene Tracker com `[[WORLD_CALENDAR]]`
- 🧠 NPC Memory com compressão e key moments
- 🎲 Dice Oracle com rolls empilhados
- 🔍 WI Filter toggle
- 🛡️ Contracts Guard

## 📄 Licença

MIT License — veja `LICENSE` para detalhes.

## 🤝 Créditos

- **AndreiNicu (Danut Niculae)** — autor do fork SillyTavern com features World-Forge
- **SillyTavern Team** — plataforma base
- **Douglas (Megarazy)** — empacotamento e adaptação em extensão standalone
