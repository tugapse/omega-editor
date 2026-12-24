# Câmaras e luzes

Uma câmara decide o que o jogador vê, e as luzes dão-lhe o ambiente. Ambas são entidades: coloca-as e muda-as como qualquer outra coisa.

## Adicionar uma câmara

Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.camera}}. O jogo é visto através da câmara que tem {{editor.inspectors.entity_settings.label.main_camera}} ativada. Ao ativá-la numa câmara, desliga-se nas outras.

Para colocar uma câmara exatamente onde estás a olhar, abre o seu menu na árvore da cena e escolhe {{editor.scene_tree.menu.label.camera}} ▸ {{editor.scene_tree.menu.label.align_with_view}}.

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.entity_settings.label.projection}} | {{editor.inspectors.entity_settings.option.perspective}} mostra mais pequeno o que está longe. {{editor.inspectors.entity_settings.option.orthographic}} não, como acontece na maioria dos jogos 2D |
| {{editor.inspectors.entity_settings.label.field_of_view}} | A largura do que vê uma câmara de perspetiva |
| {{editor.inspectors.entity_settings.label.view_height}} | Quanto vê uma câmara ortográfica. É metade da altura |
| {{editor.inspectors.entity_settings.label.near}} e {{editor.inspectors.entity_settings.label.far}} | O que está mais perto ou mais longe disto não é desenhado |
| {{editor.inspectors.entity_settings.title.texture}} | Manda a imagem para uma textura: um espelho, um mapa ou um ecrã de segurança |

## Adicionar uma luz

Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.lights}}, e uma destas:

| Luz | Bom para |
| --- | --- |
| {{editor.editor_main_menu.menu.light_directional}} | O sol. Vem de uma só direção, em todo o lado. Roda-a para a apontar |
| {{editor.editor_main_menu.menu.light_point}} | Uma lâmpada ou uma fogueira. Brilha para todos os lados, até ao seu {{editor.inspectors.entity_settings.label.range}} |
| {{editor.editor_main_menu.menu.light_spot}} | Uma lanterna ou um candeeiro. Brilha em cone |
| {{editor.editor_main_menu.menu.light_ambient}} | Um pouco de luz em tudo, para que nada fique totalmente preto |

As cenas 2D têm duas luzes próprias, em {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.group_2d}}. Iluminam os sprites que aceitam luz.

## Sombras

Ativa {{editor.inspectors.entity_settings.label.cast_shadows}} na luz. Só fazem sombra nos outros os objetos que têm as sombras ligadas nas suas próprias definições.

- Se vires riscas nas superfícies iluminadas, aumenta um pouco {{editor.inspectors.entity_settings.label.shadow_depth_bias}}.
- Se as sombras se separarem dos objetos, diminui-o.

## Reflexos de uma sala

Os materiais brilhantes refletem o céu, o que dentro de casa fica estranho. Adiciona {{editor.scene_tree.label.reflection_probe}} do menu {{editor.editor_main_menu.menu.lights}}, ajusta-lhe o tamanho à sala e escolhe {{editor.inspectors.reflection_probe_inspector.button.capture}}. Os materiais com reflexo que estejam dentro da caixa passam a espelhar a sala.

## Bom saber

- Cada luz com sombras dá trabalho. Numa cena grande, deixa-as só nas luzes que importam.
- Com {{editor.inspectors.entity_settings.label.near}} demasiado pequeno, as superfícies distantes tremem.
