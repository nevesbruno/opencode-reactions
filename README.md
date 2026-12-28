# opencode-reactions

Plugin do OpenCode Desktop para reagir com emojis às mensagens do assistente e avisar o agente imediatamente, sem criar uma mensagem visível no chat.

## O que faz

- Adiciona o ícone 🙂+ no rodapé das mensagens do assistente. Ao clicar, abre a barra com 👍 ❤️ 😂 🎉 🚀 🔥 ✅ ❌ 💡.
- Mostra a contagem de reações por mensagem.
- Salva as reações no servidor, em `reactions.json`, e recarrega os dados ao reabrir o app.
- Avisa o agente na hora usando `POST /api/session/{sessionID}/synthetic`. A entrada é do tipo `synthetic`, acorda o agente e não aparece como mensagem de usuário no chat.
- Mostra um toast com o resultado do envio, botão **Copiar** e trace JSON com as tentativas.

Texto recebido pelo agente:

```
[reação] <emoji> na mensagem <messageID>
```

## Requisitos

- OpenCode Desktop 2.4.x com suporte ao endpoint `/api/session/{sessionID}/synthetic`.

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
3. Clique em um emoji para registrar a reação.

O agente recebe o aviso na hora e o toast confirma o envio. Se a notificação falhar, o toast exibe o erro e o trace para cópia.

## Desenvolvimento

```sh
npm install
npm run build
```

Arquivos principais:

- `gui/init.js`: interface, botão, seletor de emojis, hidratação e notificação.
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
