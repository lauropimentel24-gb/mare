# Maré

App de apoio para quem vive com **ansiedade, depressão ou vícios** (apostas, álcool, outras substâncias), e para quem caminha junto.
Mascote: **Oto, a lontra**. Lontras dormem de mãos dadas para não se separarem na correnteza.

> Dias pesados passam. Você não precisa atravessar sozinho.

A estrutura segue a do protótipo **Cuidô** (Início, Diário, Jornada, Remédios, Perfil e ajuda rápida), adaptada para saúde mental e dependência.

## Telas

| Tela | O que tem |
|---|---|
| **Início** | Registro de humor em 1 toque (estados do mar, sem palavras), lembretes do dia numa lista só, "O básico já conta" (feito / mais tarde / não deu hoje), dias de cuidado no mês (cumulativo, sem sequência que zera), padrão percebido e atalhos de crise |
| **Hoje tá difícil** | Modo **Só boiar**: tela mínima com o Oto boiando e 3 ou 4 opções (respirar, pedir companhia, marcar remédio, ler uma frase sua) |
| **Farol** (botão "Ajuda agora") | Fissura com 15 minutos guiados e seus motivos, pedir ajuda sem falar (WhatsApp ou outro app), respiração, ancoragem 5-4-3-2-1, plano de crise, recaída acolhida. CVV 188 e SAMU 192 sempre visíveis |
| **Diário** | Check-in de 30 segundos (humor, ansiedade, sono, energia, vontade, o que pesou), escrita com perguntas guiadas, áudio, **Cofre** cifrado com PIN e **Padrões** (sono x ansiedade, vontade por dia da semana) |
| **Jornada** | 12 semanas como pedras num rio, agenda de terapia, psiquiatra, grupos e CAPS com preparo, e o **resumo para consulta** de 7, 14 ou 30 dias |
| **Remédios** | "Já tomei?" com a hora exata (evita dose dupla), estoque e aviso de reposição, efeitos colaterais para levar ao médico |
| **Perfil** | Rede de apoio com **permissões por categoria**, frequência de alertas, prévia exata do que o responsável recebe, pausa e remoção. Também a mensagem de ajuda pronta, o plano de crise, os motivos, as proteções contra apostas, o bloqueio com PIN, o modo discreto e o contador opcional (desligado por padrão) |

## Rodar

```
node tools/serve.mjs
```

Abra http://localhost:5175. Não tem dependências nem build.

## Privacidade nesta versão

- Tudo fica no aparelho (localStorage e IndexedDB). Nada vai para servidor.
- O cofre e o bloqueio usam PIN com PBKDF2 e AES-GCM (Web Crypto).
- O "responsável" é uma simulação: a prévia mostra o que ele receberia. Enviar resumos de verdade exige backend, autenticação e adequação à LGPD (dados de saúde são sensíveis).

## Estrutura

```
index.html            casca, navegação
css/app.css           identidade e telas
js/app.js             telas, folhas, ações, bloqueio
js/farol.js           ajuda imediata (fissura, recaída, respiração…)
js/calc.js            resumo, padrões, dias de cuidado
js/oto.js             mascote em SVG
js/store.js           estado e dados de demonstração
js/vault.js           PIN, cofre cifrado, áudios
sw.js                 funciona sem internet
DESIGN.md             nome, mascote, tom, cores, princípios
```

## Aviso

O Maré apoia o tratamento e não substitui psicólogo nem psiquiatra. Em risco, ligue 188 (CVV) ou 192 (SAMU).

Inspirado no protótipo Cuidô (https://yasneves.github.io/cuido_prototipo/).
