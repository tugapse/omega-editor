# O inspetor

O inspetor, à direita, mostra as definições da entidade selecionada. O que mudas aparece logo na cena, e <kbd>Ctrl</kbd>+<kbd>Z</kbd> anula a alteração.

![O inspetor com as definições de uma luz](inspector.webp)

## O que todas as entidades têm

- **{{editor.inspectors.entity_inspector.label.name}}:** como tu e os teus scripts a encontram, pelo nome.
- **{{editor.inspectors.entity_inspector.label.tag}}:** uma palavra que várias entidades podem partilhar, como "inimigo".
- **{{editor.inspectors.transform_inspector.title.transform}}:** a sua {{editor.inspectors.transform_inspector.title.position}}, {{editor.inspectors.transform_inspector.title.rotation}} e {{editor.inspectors.transform_inspector.title.scale}}. A rotação é em graus. Dentro de outra entidade, contam-se a partir dela.

As luzes e câmaras têm as suas próprias definições aqui também. Vê [Câmaras e luzes](cameras-and-lights.md).

## Comportamentos

Uma entidade não faz nada por si só. Os comportamentos dão-lhe algo para ser ou para fazer: uma forma para desenhar, um corpo para a física, um som ou um script teu.

1. Seleciona uma entidade.
2. Em {{editor.inspectors.entity_inspector.title.behaviours}}, escolhe o botão para adicionar um.
3. Procura-o pelo nome e escolhe-o.

Cada comportamento tem a sua própria secção. Desliga {{editor.inspectors.behaviour_panel.label.active}} para experimentares a cena sem ele, ou remove-o com {{editor.inspectors.behaviour_panel.button.remove}}. As secções começam fechadas. A seta no fim do título abre e fecha a secção, e cada entidade mantém as suas secções como as deixaste.

As duas setas antes do interruptor movem um comportamento para cima ou para baixo. Eles também correm por essa ordem, a partir de cima.

## Ligar a outra entidade

Algumas definições pedem uma entidade ou um prefab, por exemplo o que uma câmara deve seguir.

- Escolhe o campo e procura-a, ou
- arrasta-a para lá, a partir da árvore da cena ou do Explorador de Recursos.

O mesmo acontece com texturas, modelos, materiais e sons.

## Mais espaço para a cena

Transforma o inspetor numa janela flutuante com {{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.inspector_as_window}}.

## Bom saber

- Põe o rato sobre o nome de uma definição para ler o que ela faz.
- Se a entidade for uma cópia de um [prefab](prefabs.md), uma barra no topo diz isso, e quantas coisas tem diferentes.
