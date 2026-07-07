# World Forge Suite — Claude Code Contract

Este arquivo define o contrato para sessões Claude Code que trabalham
nesta extensão.

## Regras Obrigatórias

1. **TODAS as alterações em módulos devem ser feitas em `index.js` ou `modules/*.js`**
2. **NÃO modificar o `manifest.json` sem discutir primeiro**
3. **Seguir o padrão do SillyTavern Extension API** — ver `manifest.json` para a estrutura
4. **Eventos do ST**: usar `eventSource.on(event_types.X, callback)` para comunicação
5. **Contexto**: sempre usar `const ctx = SillyTavern.getContext()` para dados do ST
6. **Settings**: usar `extension_settings[EXT_NAME]` para persistência

## Schema de Contrato (dados injetados no prompt)

Saiba que este módulo injeta blocos assim no chat:

```
[WORLD-FORGE: RECENT NPC MEMORIES]
[NPC: NomeDoNPC]
  · Trecho da memória recente... (até 100 chars)
```

```
[WORLD-FORGE: DICE ORACLE]
Os dados foram lançados: 17, 12
Instrução para o LLM: ... (se worldFraming ativo)
```

```
[CENA ATUAL]
Data: Terça-feira, 15 de 3 de 1278
```

## Estrutura dos Módulos

Cada módulo segue este padrão:
```javascript
function init<NomeModulo>(options) {
    // 1. Inicializar estado
    // 2. Registrar listeners de eventos
    // 3. Carregar dados do localStorage
    // 4. Atualizar UI
}
```

## Versionamento

- `version` no manifest.json
- Changelog em `CHANGELOG.md`
- Sempre documentar breaking changes

## Caminho da Extensão no ST

```
SillyTavern/
└── public/
    └── scripts/
        └── extensions/
            └── third-party/
                └── world-forge/           ← ESTA PASTA
                    ├── manifest.json
                    ├── index.js
                    ├── style.css
                    ├── i18n/
                    │   ├── pt-br.json
                    │   └── en.json
                    └── CLAUDE.md
```

## Referências

- Fork original: `AndreiNicu/SillyTavern` branch `release`
- Extensão origem: `public/scripts/extensions/world-forge/index.js` (fork)
- Docs ST Extensions: https://docs.sillytavern.app/for-contributors/writing-extensions/
