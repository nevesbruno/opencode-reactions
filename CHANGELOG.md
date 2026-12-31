# Changelog

All notable changes to this project will be documented in this file.

## [0.5.0] - 2026-12-31

### Added
- Reaction pills (emoji and count) under each message, clickable to react again and hydrated from saved reactions.
- Reaction notifications identify whether the target is the current message or an earlier message.

### Fixed
- Reaction prompt guidance now treats a reaction to a pending question/action as a possible answer, allows emoji-only replies, avoids literal silence text, and keeps loop prevention.
- Failed reaction toast keeps the error detail.

### Changed
- Whole plugin translated to English (UI labels, comments, README, CHANGELOG).

## [0.4.1] - 2026-12-28

### Changed
- Trimmed the synthetic notification prompt and added guidance against reply loops on reactions (silence on repeated reactions)
- Updated README with the new reaction notification text

## [0.4.0] - 2026-12-28

### Added
- Reaction icon with light and dark variants in the message footer
- Popover with a full emoji picker (1,923 unique emojis, 9 categories), "Most used" row, virtualized grid, and live search in Portuguese and English (accent-insensitive, across all emojis)
- Instruction in the synthetic notification for the agent to react naturally, matching the emoji tone

### Fixed
- Popover anchor positioned on the trigger button
- Popover props fixed (padding, count, and focus)
- Reaction prompt softened to guide a natural reply

### Changed
- README updated to reflect the current plugin state
- Picker layout polished (6 columns, 1.5x larger emojis, suggestions and categories hierarchy)
- plugin.toml version aligned with .version

## [0.3.0] - 2026-12-27

### Added
- Immediate agent notification via the synthetic endpoint, without a visible chat message
- Status toast with Copy button and JSON trace of the notification
- Hydration of saved reactions when the app reopens

### Fixed
- Reaction persistence and loading through the server RPC
- server-write capability declared in plugin.toml
- Notification sent to the correct API 2.4.x endpoint

### Changed
- README rewritten with installation, usage, architecture, and contributing
- Full MIT license
- plugin.toml version aligned with .version

## [0.2.0] - 2026-12-27

### Added
- OpenCode emoji reaction plugin under messages
- Server-side persistence in reactions.json
- Modal with host icons

### Changed
- Migration to declarative GUI (session.message.footer)
- Renamed from react to reactions

## [Unreleased]
