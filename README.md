# opencode-reactions

Plugin do OpenCode Desktop para reagir com emojis às mensagens do assistente e avisar o agente imediatamente, sem criar uma mensagem visível no chat.

## O que faz

- Adiciona o ícone próprio 🙂+ no rodapé das mensagens do assistente, com variantes clara e escura.
- Ao clicar, abre um popover com o picker completo: 1.923 emojis únicos em 9 categorias, linha "Mais usadas" (👍 ❤️ 😂 🎉 🔥 👀 🚀 ✅), busca ao vivo em português e inglês (sem exigir acento, em todos os emojis), grade virtualizada e rolagem.
- Mostra a contagem de reações por mensagem.
- Salva as reações no servidor, em `reactions.json`, e recarrega os dados ao reabrir o app.
- Avisa o agente na hora usando `POST /api/session/{sessionID}/synthetic`. A entrada é do tipo `synthetic`, acorda o agente e não aparece como mensagem de usuário no chat.
- Mostra um toast com o resultado do envio, botão **Copiar** e trace JSON com as tentativas.

## Texto recebido pelo agente

```
Reaction 🔥 to the current message (<messageID>)
The user reacted with 🔥. Interpret the reaction in context:
- If your last message asked a question or proposed an action, the reaction may be the answer; 👍 or ✅ usually mean "yes, go ahead". In that case, execute the action and report the result.
- If there is no pending action, react briefly and naturally when it fits, including with just an emoji or a short reply.
- Reply only if the message adds something to the user (an action, a result, information, or a genuine reaction). Otherwise, end the turn without generating a message, without filler text and without commenting on your own lack of reply.
- Reacting in a row after a reply that already received a reaction tends to turn into a loop; in that case, don't reply.
```

## Requisitos

- OpenCode Desktop com suporte a plugins Psychoscript (`plugin.toml`) e ao endpoint `/api/session/{sessionID}/synthetic`.

## Instalação

Clone o repositório dentro da pasta de plugins do OpenCode:

```sh
git clone https://github.com/nevesbruno/opencode-reactions.git ~/.config/opencode/plugins/opencode-reactions
```

Registre o caminho em `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "plugins": [
    "/home/<usuario>/.config/opencode/plugins/opencode-reactions"
  ]
}
```

Feche e abra o OpenCode Desktop por completo para carregar o plugin.

## Uso

1. Envie uma mensagem e aguarde a resposta do assistente.
2. Clique no ícone 🙂+ abaixo da mensagem.
3. Escolha um emoji nas sugestões, navegue pelas categorias ou use a busca. Clicar no emoji registra a reação e fecha o popover.

O agente recebe o aviso na hora e o toast confirma o envio. Se a notificação falhar, o toast exibe o erro e o trace para cópia.

## Desenvolvimento

```sh
npm install
npm run build
```

Arquivos principais:

- `gui/init.js`: interface, botão, popover, picker de emojis, hidratação e notificação.
- `gui/icon.js`: ícone 🙂+ com variantes clara e escura.
- `gui/assets/`: SVGs do ícone (claro e escuro).
- `gui/emoji-data.js`: dataset vendorizado de emojis (gerado a partir de emojibase-data v18, licenças MIT e Unicode).
- `gui/emoji-search.js`: busca e filtragem de emojis.
- `gui/package.json`: marca o pacote da GUI como CommonJS.
- `src/index.ts`: plugin de servidor, RPC e persistência em `reactions.json`.
- `src/rpc.ts`: contrato RPC (`report`, `reactions`, `list`).
- `plugin.toml`: manifesto, entrypoint e capabilities (`server-rpc`, `server-write`).

## Colaboração

Contribuições são bem-vindas.

- **Bugs e ideias:** abra uma issue com passos para reproduzir, comportamento esperado e versão do OpenCode Desktop.
- **Pull requests:** crie uma branch a partir de `main`, use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`) e descreva o que mudou e como testou.
- **Antes de enviar:** rode `npm run build` e teste no OpenCode Desktop.
- **Dados locais:** não envie `reactions.json`, `debug.log`, `node_modules/` nem `dist/`.

Ao contribuir, você concorda que sua contribuição seja publicada sob a licença MIT.

## Licença

MIT. Veja [LICENSE](LICENSE).
