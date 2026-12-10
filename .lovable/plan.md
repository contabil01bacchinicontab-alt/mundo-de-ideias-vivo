# Plano: Meu Mundo de Ideias como caderno físico digital

## 1. O que já existe (verificado no código)
- Rotas: início (`/`), caderno (`/caderno/$id`), página (`/pagina/$id`), adesivos, modelos, configurações.
- Dados locais no IndexedDB (`idb-keyval`), chave `meu-mundo-de-ideias:v1`, com `normalize()` que completa campos ausentes sem descartar nada.
- Página A4 794×1123 com fundo SVG (`PaperBg`): lisa, pautada, quadriculada, pontilhada, Cornell, checklist, musical, planner.
- Elementos editáveis por cima (texto, post-it, checklist, moldura, imagem, adesivo) e traços vetoriais separados (caneta, marca-texto, borracha, desfazer traço). Nada é achatado em imagem.
- Pointer Events com captura de ponteiro e opção "só stylus".
- Cadernos, divisórias e páginas: criar, duplicar, reordenar (setas), excluir com confirmação. Backup JSON por mesclagem e PDF.
- Ainda não testado no navegador (pendente da etapa anterior).

## 2. Reaproveitar
Store, persistência, normalize, PageEditor (ferramentas, seleção, mover/girar/redimensionar), ElementView, StrokesSvg, export PDF, backup, adesivos originais, tema lilás.

## 3. Modelo de dados (local, compatível)
Novo arquivo `src/lib/sheets.ts` com catálogo em código (não salvo por página):

```text
SheetCollection { id, name, category: "fofuras"|"natureza"|"animais"|"doces"|"sazonal"|"personalizado"|"franquia-pessoal", palette, description }
SheetDesign {
  id, collectionId, name,
  ruling: "lisa"|"pautada"|"quadriculada"|"pontilhada"|"fichario"|... (PaperType atual),
  paperTone: "branco"|"offwhite"|"creme",
  binding: "nenhuma"|"espiral"|"furos-fichario"|"costura",
  marginColor, lineColor, lineSpacing,
  decor: DecorSlot[]   // só em header/footer/cantos/borda lateral
}
DecorSlot { area: "header"|"footer"|"canto-se"|"canto-sd"|"canto-ie"|"canto-id"|"borda", art: stickerId | "user-image:<id>" | pattern }
```
Mudanças em `Page` (todas opcionais):
- `sheetId?: string` — referência ao design da biblioteca.
- `decorOverrides?: Record<slot, art>` — imagem própria por slot.
Novo em `AppState`: `userArt: { id, name, data }[]` (imagens enviadas pela usuária) e `customSheets: SheetDesign[]` (folhas que ela monta).

Compatibilidade: páginas antigas sem `sheetId` continuam renderizando por `paper/paperColor/lineColor` exatamente como hoje. `version` continua 1; `normalize` ganha defaults para os campos novos. Nenhum dado é removido ou reescrito.

Área segura: a folha define um retângulo de escrita (ex.: x 90–754, y 120–1060). Decorações só fora dele; o render da decoração fica abaixo dos elementos e traços.

## 4. Visual da folha (novo `SheetBg`, substitui internamente `PaperBg`)
- Proporção mantida A4 (próxima do caderno escolar universitário); tom off-white, textura de ruído SVG muito sutil, sombra dupla realista e leve curvatura de luz.
- Pautas a cada ~32px, margem vertical rosa/vermelha, cabeçalho com linha de data.
- Encadernação desenhada na lateral esquerda: espiral (aros), furos de fichário (3 ou 4 furos) ou nenhuma.
- Variações: lisa, pautada, quadriculada, pontilhada, fichário (pautada + furos + margem dupla).

## 5. Biblioteca de folhas
- Coleções originais com 4–6 variações cada: Borboletas, Flores, Ursinhos, Gatinhos, Doces, Unicórnios, Kawaii, Sazonais (Natal, Páscoa, Primavera, Halloween). Novos desenhos SVG originais adicionados a `stickers.tsx`.
- Temas de franquia (Disney, Marvel, Harry Potter, Moranguinho, Hello Kitty): coleção "Meus temas" com folhas na paleta inspirada (ex.: vermelho/morango, rosa/laço), com slots vazios "Toque para colocar sua figurinha". Nenhuma arte oficial embutida; a usuária envia as imagens que tem direito de usar, e elas ficam em `userArt` para reuso.
- Também: "Montar minha folha" (escolher pauta, tom, encadernação, cor da margem, decoração por slot).

## 6. Telas
- Início (alterar `index.tsx`): dois destaques grandes "Meus cadernos" e "Biblioteca de folhas"; busca existente mantida.
- Nova rota `/biblioteca`: chips de categoria, filtro por tipo de papel e encadernação, busca por nome; grade de miniaturas grandes (PageThumb); toque abre pré-visualização em tela cheia com "Adicionar ao caderno…".
- Novo componente `SheetPicker` (diálogo): usado ao criar página no caderno e no editor ("Nova página"); abas por coleção, últimas usadas no topo.
- Caderno (alterar `caderno.$id.tsx`): botão "Adicionar folha" abre SheetPicker; reordenação também por arrastar (além das setas); duplicar/excluir mantidos.
- Editor (alterar `PageEditor.tsx`): categoria "Folha" passa a mostrar a biblioteca + ajustes da folha atual; slots de decoração clicáveis para trocar/enviar imagem; botões "página anterior/próxima" para folhear.
- Modelos: passam a usar folhas da biblioteca como fundo.
- Configurações: gestão de "Minhas imagens" (userArt).

## 7. Escrita: existe x a fazer
Já existe: digitação em elementos de texto, caneta, marca-texto, borracha por traço, cores/espessuras, só-stylus.
A desenvolver: escrever direto nas linhas da pauta (caixa de texto que encaixa no espaçamento da pauta), borracha parcial (cortar traço), espessura por pressão, suavização de traço, desfazer/refazer geral, zoom com pinça.

## 8. Limitações da caneta no Android (navegador)
- Pressão/inclinação só chegam se a caneta e o Chrome repassarem (`pressure`/`tiltX`); S Pen costuma funcionar, canetas capacitivas comuns são vistas como toque (sem pressão nem rejeição de palma).
- Rejeição de palma real não existe na web; o "só stylus" ignora toque, mas só funciona com caneta ativa.
- Latência maior que apps nativos; mitigada com eventos coalescidos e desenho em canvas temporário durante o traço.
- Botão lateral da S Pen e gestos do sistema podem interferir; pinça para zoom precisa de `touch-action` controlado.
- Armazenamento local: o navegador pode limpar dados se o espaço acabar; vamos pedir armazenamento persistente (`navigator.storage.persist`) e lembrar do backup. Imagens grandes serão reduzidas antes de salvar.

## 9. Testes
- Unitários (vitest): `normalize` com dados antigos sem `sheetId` (nada perdido); adicionar folhas de coleções diferentes ao mesmo caderno; mover/duplicar/excluir mantém ordem contínua; mesclagem de backup com campos novos.
- Navegador (Playwright): criar caderno → adicionar 3 folhas de temas diferentes → reordenar → duplicar → escrever texto e traço → recarregar e conferir tudo; trocar folha preserva anotações; enviar imagem num slot; PDF gera.
- Visual: capturas em largura de tablet (1280×800 e 800×1280) e desktop.

## Ordem de execução
1. Modelo + normalize + testes de compatibilidade.
2. SheetBg realista (pautas, margem, encadernação, textura).
3. Catálogo de coleções e novos desenhos originais.
4. Rota Biblioteca + SheetPicker + início.
5. Integração no caderno e editor (slots, folhear, arrastar).
6. Melhorias de escrita (suavização, pressão, borracha parcial, zoom).
7. Testes no navegador.

## Fora desta etapa
Login, nuvem e sincronização (mantido modo local).
