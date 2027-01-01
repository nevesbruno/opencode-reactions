<div align="center">
  <img src="docs/logo/logo.svg" alt="Reactions logo" width="112" />
  <h1>Reactions</h1>
  <p>Emoji reactions under every message in OpenCode Desktop.</p>
  <p>
    <a href="https://github.com/nevesbruno/opencode-reactions/actions/workflows/ci.yml"><img src="https://github.com/nevesbruno/opencode-reactions/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT" /></a>
    <a href="plugin.toml"><img src="https://img.shields.io/badge/version-0.5.0-F24E2E.svg" alt="Version 0.5.0" /></a>
    <img src="https://img.shields.io/badge/OpenCode%20contract-1.22-2E5BFF.svg" alt="OpenCode contract 1.22" />
    <img src="https://img.shields.io/badge/platform-OpenCode%20Desktop-15171B.svg" alt="Platform: OpenCode Desktop" />
    <a href="#contributing"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs welcome" /></a>
  </p>
  <p>
    <a href="https://github.com/nevesbruno/opencode-reactions/stargazers"><img src="https://img.shields.io/github/stars/nevesbruno/opencode-reactions.svg" alt="GitHub stars" /></a>
    <a href="https://github.com/nevesbruno/opencode-reactions/issues"><img src="https://img.shields.io/github/issues/nevesbruno/opencode-reactions.svg" alt="Open issues" /></a>
    <img src="https://img.shields.io/github/last-commit/nevesbruno/opencode-reactions.svg" alt="Last commit" />
  </p>
</div>

## Features

- **Full emoji picker:** 1,923 unique emojis in 9 categories, a "Most used" row (👍 ❤️ 😂 🎉 🔥 👀 🚀 ✅), a virtualized grid, and scrolling.
- **Accent-insensitive search:** live search in Portuguese and English across all emojis.
- **Per-message counts:** reaction pills under each message, restored from saved data when the app reopens.
- **Instant agent notice:** sent through the server RPC endpoint, without adding a visible chat message.
- **Transparent result:** toast with a **Copy** button and a JSON trace of the attempts.
- **Local persistence:** reactions saved on the server in `reactions.json`.

## Preview

The header shows the primary symbol. See the [brand preview board](docs/logo/preview.png) for the size ladder, contexts, and treatments, and [`docs/logo/README.md`](docs/logo/README.md) for usage rules and palette.

## How it works

The plugin adds a custom 🙂+ icon to the footer of assistant messages, with light and dark variants. On click, it opens a popover with the full picker. Clicking an emoji records the reaction and closes the popover.

Reactions are saved on the server in `reactions.json` and reloaded when the app reopens. The plugin notifies the agent right away using `POST /api/session/{sessionID}/synthetic`. The entry is of type `synthetic`, wakes the agent, and does not appear as a user message in the chat. A toast shows the send result, with a **Copy** button and a JSON trace of the attempts.

## What the agent receives

```
Reaction 🔥 to the current message (<messageID>)
The user reacted with 🔥. Interpret the reaction in context:
- If your last message asked a question or proposed an action, the reaction may be the answer; 👍 or ✅ usually mean "yes, go ahead". In that case, execute the action and report the result.
- If there is no pending action, react briefly and naturally when it fits, including with just an emoji or a short reply.
- Reply only if the message adds something to the user (an action, a result, information, or a genuine reaction). Otherwise, end the turn without generating a message, without filler text and without commenting on your own lack of reply.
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

## Data and privacy

Reactions are stored locally in `reactions.json` and plugin events are written to `debug.log`. Both files live in the plugin directory and are gitignored. The plugin has no telemetry or analytics, and makes no network requests other than the local notification to OpenCode Desktop.

Do not commit `reactions.json`, `debug.log`, `node_modules/`, or `dist/`.

## Development

```sh
npm install
npm run build
```

Use `npm run watch` for a rebuild-on-change loop. CI (`.github/workflows/ci.yml`) runs `npm ci` and `npm run build`.

Main files:

| File | Purpose |
| --- | --- |
| `gui/init.js` | UI, button, popover, emoji picker, hydration, and notification. |
| `gui/icon.js` | 🙂+ icon with light and dark variants. |
| `gui/assets/` | Icon SVGs (light and dark). |
| `gui/emoji-data.js` | Vendored emoji dataset generated from emojibase-data v18 (MIT and Unicode licenses). |
| `gui/emoji-search.js` | Emoji search and filtering. |
| `gui/package.json` | Marks the GUI package as CommonJS. |
| `src/index.ts` | Server plugin, RPC, and persistence in `reactions.json`. |
| `src/rpc.ts` | RPC contract (`report`, `reactions`, `list`). |
| `plugin.toml` | Manifest, entrypoint, and capabilities (`server-rpc`, `server-write`). |

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first.

- **Bugs and ideas:** open an issue using the [bug report](.github/ISSUE_TEMPLATE/bug_report.yml) or [feature request](.github/ISSUE_TEMPLATE/feature_request.yml) template.
- **Security:** do not open a public issue for vulnerabilities. Use the GitHub private vulnerability report described in [SECURITY.md](SECURITY.md).
- **Pull requests:** fork the repository, create a branch from `main`, use Conventional Commits (`feat:`, `fix:`, `docs:`), and fill in the [PR template](.github/PULL_REQUEST_TEMPLATE.md).
- **Before submitting:** run `npm run build` (what CI runs), test in OpenCode Desktop, and keep `reactions.json`, `debug.log`, `node_modules/`, and `dist/` out of the branch.

Every pull request needs at least 1 approval from the maintainer (@nevesbruno), green CI checks, and a linear history with resolved conversations. Merges use squash or rebase; merge commits are disabled.

By contributing, you agree that your contribution will be released under the MIT license.

## Credits

- **Emoji data:** generated from [emojibase-data](https://github.com/milesj/emojibase) v18.0.0 (en + pt labels, tags, shortcodes, and emoticons; groups mapped to 9 categories). emojibase and emojibase-data are MIT licensed, and the Unicode Emoji data is used under the Unicode License.
- **Visual identity:** symbol, icon, and brand board in [`docs/logo/`](docs/logo/README.md).

## License

MIT. Copyright (c) 2026 nevesbruno. See [LICENSE](LICENSE).
