# Identidade visual do Reactions

## Conceito
Reactions transforma uma resposta em gesto mínimo. A marca mostra uma massa derretida que devolve um sinal, uma variação livre do ícone de adicionar reação. O desenho tem estranheza contida e funciona em uma cor só.

## Anatomia do símbolo
O corpo é um blob derretido com um escorrido em barriga e um encaixe em degrau no canto superior direito. O rosto tem dois olhos ovais tortos e um sorriso enviesado, escavados por vazio. O mais de marcador tem pontas arredondadas e mora solto no encaixe, com folga uniforme, derivado do ícone de adicionar reação.

O ícone compacto mantém o rosto mais gordo, um escorrido só e a mesma ideia de encaixe. Ele existe para sobreviver de 16 a 32 px.

## Referência estética
A direção vem do acid house: carinha derretida desenhada à mão, contorno gordo de marcador e olho torto. O amarelo ácido `#F2E33C` foi só referência de prancha e não entra no pacote.

## Paleta
| Nome | Hex | Uso |
|---|---|---|
| Sinal | `#F24E2E` | Cor primária do símbolo. Contraste 3,6:1 sobre branco e 5,9:1 sobre preto. |
| Tinta | `#15171B` | Texto e fundo escuro. A versão preta do arquivo usa `#000000` puro. |
| Papel | `#F4F1EA` | Fundo claro quente. |
| Cobalto | `#2E5BFF` | Foco e link, uso opcional. |

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `logo.svg` | Marca principal em Sinal `#F24E2E`, viewBox 0 0 256 256, fundo transparente. |
| `logo-preto.svg` | Mesma marca em `#000000`, para fundo claro. |
| `logo-branco.svg` | Mesma marca em `#FFFFFF`, para fundo escuro. |
| `icon.svg` | Ícone compacto em Sinal, viewBox 0 0 256 256, fundo transparente. |
| `logo-editavel.svg` | Fonte editável para Inkscape com grupos `corpo` e `mais`, mesmo viewBox e mesmos paths do logo principal. |
| `logo-512.png`, `logo-256.png`, `logo-128.png` | Marca principal em RGBA transparente, no tamanho exato do nome. |
| `logo-128-white.png` | Variante de 128 px em RGB sobre branco sólido, canto 255,255,255. |
| `icon-256.png`, `icon-64.png`, `icon-32.png`, `icon-16.png` | Ícone compacto em RGBA transparente, no tamanho exato do nome. |
| `preview.png` | Prancha de conferência com escada de tamanho, contextos e tratamentos. |
| `auditoria.md` | Scores, medições e verificação do pacote. |

## Regras de uso
- Use a marca principal a partir de 32 px. Abaixo de 32 px, use o ícone compacto.
- Em fundo claro, prefira `logo.svg` ou `logo-preto.svg`. Em fundo escuro, use `logo-branco.svg`.
- Não aplique gradiente, sombra, contorno, rotação ou distorção. Não use Sinal em texto pequeno.
- Não use o símbolo sobre fundo de baixo contraste. Mantenha respiro mínimo de 7% do lado do viewBox ao redor da marca.
- Não adicione wordmark dentro dos SVGs do símbolo. O lockup tipográfico fica para quando o wordmark existir.

## O que ainda não existe
O wordmark com lockup tipográfico em JetBrains Mono Bold caixa baixa e a substituição do ícone do gui ficam para depois. Este pacote cobre apenas o símbolo principal, o ícone compacto e os derivados raster.
