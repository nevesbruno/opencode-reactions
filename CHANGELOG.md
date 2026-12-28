# Changelog

All notable changes to this project will be documented in this file.

## [0.4.1] - 2026-12-28

### Changed
- Prompt do aviso synthetic enxuto e com orientação contra loop de respostas a reações (silêncio quando reações em sequência)
- README atualizado com o novo texto do aviso de reação

## [0.4.0] - 2026-12-28

### Added
- Ícone de reação com variantes clara e escura no rodapé das mensagens
- Popover com picker completo de emojis (1.923 emojis únicos, 9 categorias), linha "Mais usadas", grade virtualizada e busca ao vivo em português e inglês (sem exigir acento, em todos os emojis)
- Instrução no aviso synthetic para o agente reagir de forma natural, conforme o tom do emoji

### Fixed
- Âncora do popover posicionada no botão gatilho
- Props do popover corrigidas (padding, contagem e foco)
- Prompt da reação suavizado para orientar resposta natural

### Changed
- README atualizado com o estado atual do plugin
- Layout do picker polido (6 colunas, emojis 1,5x maiores, hierarquia de sugestões e categorias)
- Versão do plugin.toml alinhada ao .version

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
