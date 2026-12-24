# A árvore da cena

A árvore da cena, à esquerda, mostra todas as entidades da cena aberta. Usa-a para as selecionar, nomear, agrupar e copiar.

![A árvore da cena de um jogo de plataformas](scene-tree.webp)

## Adicionar uma entidade

Usa o botão de adicionar no topo da árvore, ou o menu {{editor.editor_main_menu.menu.entity}}. Também podes arrastar um prefab, um modelo 3D ou um som do [Explorador de Recursos](../content/asset-explorer.md) para a árvore.

## Selecionar

- Escolhe uma entidade para a selecionar. As suas definições aparecem no inspetor.
- Mantém <kbd>Ctrl</kbd> premido e escolhe para juntar outras, ou <kbd>Shift</kbd> para escolher todas as que estão no meio.
- Com as setas, sobe e desce, e abre ou fecha um grupo.
- <kbd>Ctrl</kbd>+<kbd>F</kbd> pesquisa: a árvore mostra apenas as entidades cujo nome tenha o que escreveste.

## Agrupar entidades

Uma entidade pode estar dentro de outra. Quando moves, rodas ou redimensionas a de fora, tudo o que está dentro vai com ela.

1. Adiciona um {{editor.scene_tree.label.empty_object}}, e nomeia-o.
2. Arrasta as outras entidades para dentro dele.

Para voltar a tirar uma entidade, abre o seu menu e escolhe {{editor.scene_tree.menu.label.move_to_root}}.

## O menu de uma entidade

Carrega numa entidade com o botão direito do rato para o abrir.

| Opção | O que faz |
| --- | --- |
| {{editor.scene_tree.menu.label.add_behaviour}} | Dá à entidade algo para fazer, como física, um som ou o teu script |
| {{editor.scene_tree.menu.label.create_child}} | Adiciona uma nova entidade dentro desta |
| {{editor.scene_tree.menu.label.create_empty_child}} | Adiciona uma vazia dentro, para agrupar outras |
| {{editor.scene_tree.menu.label.duplicate}} | Faz uma cópia ao lado dela |
| {{editor.scene_tree.menu.label.paste_as_child}} | Cola o que copiaste dentro desta |
| {{editor.scene_tree.menu.label.prefab}} | O que podes fazer com uma cópia de um [prefab](prefabs.md) |
| {{editor.scene_tree.menu.label.camera}} | Para câmaras: {{editor.scene_tree.menu.label.align_with_view}} coloca-a onde estás a olhar |

## As definições da cena

O título no topo da árvore é a própria cena. Escolhe-o para ver as suas definições no inspetor: o fundo, o nevoeiro, a sua própria gravidade, e uma ajuda para cenas com milhares de entidades.

## Bom saber

- Uma marca ao lado do título da cena diz que há alterações por guardar. <kbd>Ctrl</kbd>+<kbd>S</kbd> guarda-as.
- Apagar, cortar e mover podem anular-se com <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
