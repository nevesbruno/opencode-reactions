# Auditoria do pacote de identidade

Data: 01/01/2027. Ferramentas: `svg_audit.py`, `render_png.py` e `preview_sheet.py` da skill `opencode-logo`, mais Pillow para conferência de PNG.

## Scores de auditoria

Comandos executados em `/home/bruno/lab/opencode-reactions`:

```
python3 /home/bruno/.agents/skills/opencode-logo/scripts/svg_audit.py docs/logo/logo.svg docs/logo/logo-preto.svg docs/logo/icon.svg docs/logo/logo-editavel.svg
python3 /home/bruno/.agents/skills/opencode-logo/scripts/svg_audit.py docs/logo/logo-branco.svg --bg "#15171B"
```

| Arquivo | Score | viewBox | Cor | Âncoras | Score / alertas |
|---|---|---|---|---|---|
| `logo.svg` | 99/100 | 0 0 256 256 | #f24e2e | 134 | 1 INFO (complexity) |
| `logo-preto.svg` | 99/100 | 0 0 256 256 | #000000 | 134 | 1 INFO (complexity) |
| `logo-branco.svg` | 99/100 | 0 0 256 256 | #ffffff | 134 | 1 INFO (complexity); auditado com `--bg "#15171B"` |
| `icon.svg` | 99/100 | 0 0 256 256 | #f24e2e | 134 | 1 INFO (complexity) |
| `logo-editavel.svg` | 98/100 | 0 0 256 256 | #f24e2e | 134 | 2 INFO (complexity e editor-metadata) |

Saída resumida:

```
logo.svg: margins L23.3 R23.3 T18.0 B18.1 · bbox fill 0.703 · score 99/100
logo-preto.svg: margins L23.3 R23.3 T18.0 B18.1 · bbox fill 0.703 · score 99/100
logo-branco.svg: margins L23.3 R23.3 T18.0 B18.1 · bbox fill 0.703 · score 99/100
icon.svg: margins L25.7 R25.8 T18.1 B18.3 · bbox fill 0.685 · score 99/100
logo-editavel.svg: margins L23.3 R23.3 T18.0 B18.1 · bbox fill 0.703 · score 98/100
```

Zero erros e zero avisos em todos os SVGs.

## Explicação de cada alerta

- **INFO complexity (134 âncoras) em todos os SVGs.** A biblioteca tem mediana 53,0, p75 95,5 e p95 274,0 âncoras. O desenho está acima do p75 e abaixo do p95. O excesso vem da curva orgânica do derretimento, escorrido, rosto e mais de marcador. Ponto a ponto foi mantido para preservar a forma aprovada. Aceito, não bloqueia.
- **INFO editor-metadata em `logo-editavel.svg`.** O namespace `inkscape:` e os rótulos de grupo são intencionais nesse arquivo, que é a fonte de edição. Os arquivos de entrega `logo.svg`, `logo-preto.svg`, `logo-branco.svg` e `icon.svg` não contêm metadados de editor. Aceito, não bloqueia.

## Arquivos, bytes, dimensão e modo de cor

| Arquivo | Bytes | Dimensão | Modo | bbox (RGBA) | Pixels visíveis |
|---|---|---|---|---|---|
| `logo.svg` | 5291 | viewBox 256x256 | 1 cor #F24E2E | n/a | n/a |
| `logo-preto.svg` | 5291 | viewBox 256x256 | 1 cor #000000 | n/a | n/a |
| `logo-branco.svg` | 5291 | viewBox 256x256 | 1 cor #FFFFFF | n/a | n/a |
| `icon.svg` | 5266 | viewBox 256x256 | 1 cor #F24E2E | n/a | n/a |
| `logo-editavel.svg` | 5456 | viewBox 256x256 | 1 cor #F24E2E | n/a | n/a |
| `logo-512.png` | 18761 | 512x512 | RGBA | (46, 36, 466, 476) | 80567 |
| `logo-256.png` | 8868 | 256x256 | RGBA | (23, 18, 233, 238) | 20462 |
| `logo-128.png` | 4333 | 128x128 | RGBA | (11, 9, 117, 119) | 5268 |
| `logo-128-white.png` | 4004 | 128x128 | RGB | (0, 0, 128, 128) | 16384 |
| `icon-256.png` | 8894 | 256x256 | RGBA | (25, 18, 231, 238) | 18587 |
| `icon-64.png` | 2172 | 64x64 | RGBA | (6, 4, 58, 60) | 1299 |
| `icon-32.png` | 1083 | 32x32 | RGBA | (3, 2, 29, 30) | 368 |
| `icon-16.png` | 538 | 16x16 | RGBA | (1, 1, 15, 15) | 115 |
| `preview.png` | 506553 | 1400x4830 | RGB | (0, 0, 1400, 4830) | n/a |

`logo-128-white.png`: canto superior esquerdo medido em (255, 255, 255), modo RGB. A composição foi feita com Pillow sobre fundo branco sólido, não com alpha.

`preview.png`: renderizado de `preview.html` gerado em `/tmp/opencode/opencode-reactions/preview.html`, fora do repositório. Altura ajustada para 4830 px, com 49 px de sobra no rodapé e nada cortado.

## Prova de bbox não vazio em 16 px e 32 px

Comando:

```
python3 - <<'PY'
from PIL import Image
for n in ("icon-16.png", "icon-32.png"):
    im = Image.open("docs/logo/" + n).convert("RGBA")
    print(n, im.size, im.getbbox(), sum(1 for p in im.get_flattened_data() if p[3] > 0))
PY
```

Resultado:

```
icon-16.png (16, 16) (1, 1, 15, 15) 115
icon-32.png (32, 32) (3, 2, 29, 30) 368
```

Bbox não vazio e centenas de pixels visíveis nos dois tamanhos.

## Zero em dash

Comando: `grep -rn $'\u2014' docs/logo/`. Resultado: nenhuma ocorrência em SVG, PNG (texto), README, auditoria ou HTML gerado fora do repo. Nenhum SVG contém `<text>`, `<tspan>`, `<image>` ou `<filter>`.

## Verificação pós-commit

- Branch: `docs/logo-identidade`.
- Commit da identidade: `bcce5ca2294ac1e279730811f438612b043509f8`.
- `git show --stat` do commit da identidade:

```
bcce5ca2294ac1e279730811f438612b043509f8 docs(logo): adiciona identidade visual aprovada do Reactions

 docs/logo/README.md          |  44 +++++++++++++++++++
 docs/logo/auditoria.md       |  99 +++++++++++++++++++++++++++++++++++++++++++
 docs/logo/icon-16.png        | Bin 0 -> 538 bytes
 docs/logo/icon-256.png       | Bin 0 -> 8894 bytes
 docs/logo/icon-32.png        | Bin 0 -> 1083 bytes
 docs/logo/icon-64.png        | Bin 0 -> 2172 bytes
 docs/logo/icon.svg           |   5 +++
 docs/logo/logo-128-white.png | Bin 0 -> 4004 bytes
 docs/logo/logo-128.png       | Bin 0 -> 4333 bytes
 docs/logo/logo-256.png       | Bin 0 -> 8868 bytes
 docs/logo/logo-512.png       | Bin 0 -> 18761 bytes
 docs/logo/logo-branco.svg    |   5 +++
 docs/logo/logo-editavel.svg  |   9 ++++
 docs/logo/logo-preto.svg     |   5 +++
 docs/logo/logo.svg           |   5 +++
 docs/logo/preview.png        | Bin 0 -> 506553 bytes
 16 files changed, 172 insertions(+)
```

- `git status --porcelain` após o commit: vazio (árvore limpa).
- Dois commits posteriores só ajustam este arquivo; `git log --oneline -4` mostra a cadeia. Nada fora de `docs/logo/` foi tocado.
