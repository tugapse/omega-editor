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

## Efeitos sobre a imagem

Brilho à volta das luzes, cores de cinema, cantos escuros: são efeitos sobre a imagem já pronta. Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.effects}} e uma destas:

| Entidade | Onde conta |
| --- | --- |
| {{editor.scene_tree.label.volume_global}} | Na cena inteira |
| {{editor.scene_tree.label.volume_box}} | Só enquanto a câmara está dentro da sua caixa. Ajusta a escala da entidade ao lugar |

No inspetor, começa por um dos aspetos já feitos, como {{editor.inspectors.post_process_inspector.button.look_film}} ou {{editor.inspectors.post_process_inspector.button.look_night}}. Depois liga os efeitos que quiseres e muda-os:

| Efeito | O que faz |
| --- | --- |
| {{editor.inspectors.post_process_inspector.title.occlusion}} | Sombra nos cantos e onde as coisas se tocam, para nada parecer a flutuar |
| {{editor.inspectors.post_process_inspector.title.depth_of_field}} | Nítido a uma distância, desfocado antes e depois dela. O vidro e as partículas desfocam com o que está atrás |
| {{editor.inspectors.post_process_inspector.title.auto_exposure}} | A imagem habitua-se à luz, como os olhos ao sair de uma gruta |
| {{editor.inspectors.post_process_inspector.title.bloom}} | A luz espalha-se à volta do que passa de {{editor.inspectors.post_process_inspector.label.threshold}} |
| {{editor.inspectors.post_process_inspector.title.grading}} | Exposição, contraste, saturação e temperatura, e uma cor para as partes escuras, médias e claras |
| {{editor.inspectors.post_process_inspector.title.color_table}} | Cores feitas num editor de fotografia, a partir de uma imagem |
| {{editor.inspectors.post_process_inspector.title.vignette}} | Escurece a imagem para os cantos |
| {{editor.inspectors.post_process_inspector.title.aberration}} | As cores separam-se para as margens |
| {{editor.inspectors.post_process_inspector.title.grain}} | Um pouco de ruído a mexer |

Para usares {{editor.inspectors.post_process_inspector.title.color_table}}, carrega em {{editor.inspectors.post_process_inspector.button.save_table}}. Num editor de fotografia, muda as cores de uma captura de ecrã até gostares, faz as mesmas mudanças na tabela e guarda-a em PNG. Depois junta-a ao projeto e escolhe-a.

Onde duas se sobrepõem, a que tem mais {{editor.inspectors.post_process_inspector.label.priority}} fica por cima da outra. Uma área aparece aos poucos ao longo da distância em {{editor.inspectors.post_process_inspector.label.blend}}, para nada saltar quando a câmara entra.

O botão dos efeitos, na barra de ferramentas da vista Scene, mostra a cena com ou sem eles. Uma câmara com {{editor.inspectors.entity_settings.label.post_processing}} desligado nunca os tem, o que serve para mapas e espelhos.

{{editor.inspectors.entity_settings.label.anti_aliasing}}, {{editor.inspectors.entity_settings.label.tone_mapping}} e {{editor.inspectors.entity_settings.label.exposure}} estão no inspetor da própria cena, em {{editor.inspectors.entity_settings.title.picture}}. As cenas 3D novas começam com as arestas suaves. Deixa-as desligadas com pixel art.

## Bom saber

- Cada luz com sombras dá trabalho. Numa cena grande, deixa-as só nas luzes que importam.
- Com {{editor.inspectors.entity_settings.label.near}} demasiado pequeno, as superfícies distantes tremem.
