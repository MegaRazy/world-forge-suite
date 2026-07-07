# World Forge Suite — Samples

## Dice Oracle Samples

### Pre-formatted roll: d20
```json
{
  "type": "d20",
  "difficulty": "medium",
  "narration": "O personagem tenta escalar a muralha sob chuva forte."
}
```

### Multi-roll (composite)
```json
{
  "type": "composite",
  "rolls": [
    { "type": "d20", "label": "Perícia: Escalar" },
    { "type": "d20", "label": "Perícia: Furtividade" }
  ]
}
```

---

## World Calendar Block Sample

Adicione no topo do seu lorebook como uma entrada fixa (pinned):

```
[[WORLD CALENDAR]]
Mês: 3
Ano: 1278
Dia da semana: Terça-feira
Dia: 15
Estação: Outono
Clima: Chuvoso
Notas: O festival anual começa em 3 dias.
```

```
[[WORLD CALENDAR]]
Mês: 1
Ano: 1
Dia da semana: Segunda-feira
Dia: 1
open-ended: true
Estação: Primavera
Clima: Ensolarado
Notas: Primeiro dia do mundo. Nenhuma data anterior registrada.
```

---

## NPC Lorebook Entry Format

```
Nome: Thorne Blackwood
Keywords: ferreiro, vila, cicatriz, braço esquerdo, aliança
Descrição: Ferreiro da vila de Pedraferro, possui um braço esquerdo
marcado por uma cicatriz de dragão. É membro secreto da Aliança do Ferro.
Temperamento: Reservado, justo, leal à palavra dada.
```

```
Nome: Elara Moonwhisper
Keywords: druida, clareira, lobo, cajado, círculo
Descrição: Druida do Círculo da Lua, reside na Clareira Antiga.
Acompanhada por um lobo branco chamado Espectro.
```

---

## Key Moment Flagging (manual)

No lorebook, adicione a keyword `key_moment` para marcar eventos que NUNCA devem ser comprimidos:

```
Nome: O Juramento
Keywords: key_moment, juramento, aliança, personagem
Descrição: O momento em que o personagem fez o juramento sagrado
perante os deuses antigos. Este evento nunca deve ser esquecido.
```

---

## Dice Oracle — World-Authored Framing Example

Quando `worldFraming` está ativado, o resultado do dado é injetado no prompt assim:

```
[DICE ORACLE - World-Forged Result]
A narrativa diz: "Thorne tenta forjar a espada sagrada..."
Resultado dos dados: 17 (Sucesso!)
Instrução para o LLM: Continue a narrativa considerando
o resultado do dado como canônico.
```
