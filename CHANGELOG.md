# Changelog

All notable changes to this project will be documented in this file.

## [0.3.0] - 2026-12-27

### Added
- Notificação imediata do agente via endpoint synthetic, sem mensagem visível no chat
- Toast de status com botão Copiar e trace JSON da notificação
- Hidratação das reações salvas ao reabrir o app

### Fixed
- Persistência e carregamento das reações via RPC do servidor
- Capability server-write declarada no plugin.toml
- Envio da notificação para o endpoint correto da API 2.4.x

### Changed
- README reescrito com instalação, uso, arquitetura e colaboração
- Licença MIT completa
- Versão do plugin.toml alinhada ao .version

## [0.2.0] - 2026-12-27

### Added
- Plugin OpenCode de reações com emoji sob mensagens
- Persistência server-side em reactions.json
- Modal com ícones do host

### Changed
- Migração para GUI declarativa (session.message.footer)
- Renomeação de react para reactions

## [Unreleased]
