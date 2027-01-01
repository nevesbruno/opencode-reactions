# opencode-reactions

OpenCode Desktop plugin to react to assistant messages with emojis and notify the agent immediately, without creating a visible chat message.

## What it does

- Adds a custom 🙂+ icon to the footer of assistant messages, with light and dark variants.
- On click, opens a popover with the full picker: 1,923 unique emojis in 9 categories, a "Most used" row (👍 ❤️ 😂 🎉 🔥 👀 🚀 ✅), live search in Portuguese and English (accent-insensitive, across all emojis), a virtualized grid, and scrolling.
- Shows reaction counts per message, with separate pills for `You` and `Model` reactions to the same emoji.
- Lets the model add reactions with the `reaction` tool, passing `emoji` and an optional `messageID` (defaults to the current message).
- Saves reactions per origin (`user` and `model`) on the server in `reactions.json` and reloads them when the app reopens. Numeric entries from older files load as user reactions.
- Notifies the agent right away using `POST /api/session/{sessionID}/synthetic`. The entry is of type `synthetic`, wakes the agent, and does not appear as a user message in the chat.
- Shows a toast with the send result, a **Copy** button, and a JSON trace with the attempts.

## Text received by the agent

```
Reaction 🔥 to the current message (<messageID>)
The user reacted with 🔥. Interpret the reaction in context:
- If your last message asked a question or proposed an action, the reaction may be the answer; 👍 or ✅ usually mean "yes, go ahead". In that case, execute the action and report the result.
- If there is no pending action, react briefly and naturally when it fits, including with just an emoji or a short reply.
- Reply only if the message adds something to the user (an action, a result, information, or a genuine reaction). Otherwise, end the turn without generating a message, without filler text and without commenting on your own lack of reply.
- To leave a reaction pill in the message footer instead of, or alongside, a short text reply, call the reaction tool with the emoji. It targets the current message by default; pass messageID to react to another message.
- Reacting in a row after a reply that already received a reaction tends to turn into a loop; in that case, don't reply.
```

## Requirements

- OpenCode Desktop with support for Psychoscript plugins (`plugin.toml`) and the `/api/session/{sessionID}/synthetic` endpoint.

## Installation

Clone the repository inside the OpenCode plugins folder:

```sh
git clone https://github.com/nevesbruno/opencode-reactions.git ~/.config/opencode/plugins/opencode-reactions
```

Register the path in `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "plugins": [
    "/home/<user>/.config/opencode/plugins/opencode-reactions"
  ]
}
```

Close and reopen OpenCode Desktop completely to load the plugin.

## Usage

1. Send a message and wait for the assistant reply.
2. Click the 🙂+ icon below the message.
3. Pick an emoji from the suggestions, browse the categories, or use search. Clicking an emoji records the reaction and closes the popover.

The agent receives the notice immediately and the toast confirms the send. If the notification fails, the toast shows the error and the trace for copying.

## Development

```sh
npm install
npm run build
```

Main files:

- `gui/init.js`: UI, button, popover, emoji picker, hydration, and notification.
- `gui/icon.js`: 🙂+ icon with light and dark variants.
- `gui/assets/`: icon SVGs (light and dark).
- `gui/emoji-data.js`: vendored emoji dataset (generated from emojibase-data v18, MIT and Unicode licenses).
- `gui/emoji-search.js`: emoji search and filtering.
- `gui/package.json`: marks the GUI package as CommonJS.
- `src/index.ts`: server plugin, RPC, model `reaction` tool, and persistence in `reactions.json`.
- `src/rpc.ts`: RPC contract (`report`, `reactions`, `list`).
- `plugin.toml`: manifest, entrypoint, and capabilities (`server-rpc`, `server-write`).

## Contributing

Contributions are welcome.

- **Bugs and ideas:** open an issue with steps to reproduce, expected behavior, and your OpenCode Desktop version.
- **Pull requests:** create a branch from `main`, use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`), and describe what changed and how you tested it.
- **Before submitting:** run `npm run build` and test it in OpenCode Desktop.
- **Local data:** do not commit `reactions.json`, `debug.log`, `node_modules/`, or `dist/`.

By contributing, you agree that your contribution will be released under the MIT license.

## License

MIT. See [LICENSE](LICENSE).
