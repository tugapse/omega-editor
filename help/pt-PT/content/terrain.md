# Terreno

Um terreno é chão que moldas com pincéis: colinas, vales, caminhos e grutas, com relva e árvores que crescem sozinhas. É feito de peças quadradas, chamadas blocos.

![Um campo de golfe feito de terreno, com as ferramentas de escultura no inspetor](terrain.webp)

## Criar um terreno

1. Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.terrain}} ▸ {{editor.scene_tree.label.terrain}}.
2. Escolhe o {{editor.new_terrain_dialog.label.chunk_size}} e quantos blocos tem em largura e profundidade.
3. Escolhe {{editor.new_terrain_dialog.button.create}} e seleciona o terreno para ver as suas ferramentas no inspetor.

Se tiveres um mapa de alturas, uma imagem em que o branco é alto e o preto é baixo, escolhe antes {{editor.scene_tree.label.terrain_heightmap}}.

## Moldar o chão

1. Abre a aba {{editor.inspectors.terrain_inspector.button.sculpt}} no inspetor.
2. Escolhe uma ferramenta e define o tamanho e a força do pincel.
3. Mantém premido o botão esquerdo do rato e pinta no viewport.

| Ferramenta | O que faz |
| --- | --- |
| {{editor.inspectors.terrain_inspector.tool.raise}} e {{editor.inspectors.terrain_inspector.tool.lower}} | Puxam o chão para cima ou empurram-no para baixo |
| {{editor.inspectors.terrain_inspector.tool.smooth}} | Suaviza as encostas íngremes |
| {{editor.inspectors.terrain_inspector.tool.flatten}} | Faz uma zona plana, para um edifício |
| {{editor.inspectors.terrain_inspector.tool.ramp}} | Arrasta de um ponto ao outro, para uma rampa direita |
| {{editor.inspectors.terrain_inspector.tool.stamp}} | Carrega para pôr uma colina, uma cratera, um planalto ou um vulcão já feitos |
| {{editor.inspectors.terrain_inspector.tool.erode}} | Desgasta o chão, como faz a chuva |

<kbd>Ctrl</kbd> e a roda do rato mudam o tamanho do pincel. O botão direito continua a rodar a câmara.

### Deixar o editor fazer

{{editor.inspectors.terrain_inspector.button.generate_relief}}, na mesma aba, cria uma paisagem inteira. Muda a {{editor.inspectors.terrain_inspector.label.seed}} para teres outra. Para manter parte do teu trabalho, marca {{editor.inspectors.terrain_inspector.label.mask_only_painted}} e pinta as zonas onde pode atuar.

## Dar cor ao chão

O chão é coberto por camadas, como relva, terra e rocha. Na aba {{editor.inspectors.terrain_inspector.button.layers}} cada uma tem uma textura e regras: em que alturas e inclinações aparece. A rocha nas encostas íngremes e a relva no plano aparecem sozinhas. O primeiro terreno de uma cena mostra uma grelha com uma linha a cada metro, como guia para montares a cena à escala. O botão da régua, ao lado da vista da cena, troca entre a grelha e as texturas; o jogo mostra sempre as texturas.

Para retocar à mão, abre a aba {{editor.inspectors.terrain_inspector.button.paint}}, escolhe uma camada e pinta. {{editor.inspectors.terrain_inspector.button.erase}} devolve as regras.

## Relva, árvores e pedras

Na aba {{editor.inspectors.terrain_inspector.button.plants}}, marca o que deve crescer e define a densidade e até que distância é desenhado. {{editor.inspectors.terrain_inspector.label.short_grass}} enche o chão entre os tufos de relva. Cada tipo de relva pode ter camadas próprias, como um relvado baixo numa e um prado noutra. Para escolher onde, pinta com {{editor.inspectors.terrain_inspector.plant.draw}} e {{editor.inspectors.terrain_inspector.plant.erase}}. As tuas próprias plantas vêm dos [detalhes de terreno](terrain-details.md).

## Grutas e mais chão

- **{{editor.inspectors.terrain_inspector.button.caves}}:** escolhe {{editor.inspectors.terrain_inspector.cave.create}}, carrega no chão onde fica a entrada, e outra vez em cada curva.
- **{{editor.inspectors.terrain_inspector.button.chunks}}:** carrega num sinal de mais ao lado do terreno para juntar um bloco, ou num bloco para o apagar.

## Bom saber

- <kbd>Ctrl</kbd>+<kbd>Z</kbd> desfaz tudo o que é feito a um terreno, por ordem: pinceladas, camadas, plantas, grutas, blocos e chão gerado. Os controlos do gerador só fazem parte da cena depois de gerares, e não são desfeitos.
- Terrenos grandes demoram mais a editar e a guardar. Começa pequeno. Podes adicionar blocos a qualquer momento.
