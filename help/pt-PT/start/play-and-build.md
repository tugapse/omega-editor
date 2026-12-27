# Jogar e exportar o teu jogo

Podes jogar uma cena dentro do editor a qualquer momento, para testar o que acabaste de fazer. Quando estiver pronto para os outros, constróis o jogo: ficas com um ficheiro que podes pôr em qualquer sítio da web.

![A janela de construção, com a lista de cenas que entram no jogo](build.webp)

## Jogar no editor

1. Prime <kbd>Ctrl</kbd>+<kbd>P</kbd>, ou escolhe o botão de jogar no topo do editor ou {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.play}}.
2. A cena corre com os scripts, a física e o som.
3. Os dois botões ao lado pausam o jogo e param-no. <kbd>Ctrl</kbd>+<kbd>P</kbd> também pausa, e <kbd>Ctrl</kbd>+<kbd>O</kbd> para.

Para jogar o jogo todo a partir da página do projeto, escolhe {{app.home.project_page.button.play}}. A cena principal abre e corre, só com o jogo no ecrã. Quando paras, os painéis do editor voltam.

Quando paras, a cena volta ao estado em que estava antes. O que mudares enquanto jogas não fica guardado, e só podes guardar depois de parar.

Para jogar sem som, ativa {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.mute}}.

Para ver o jogo num tipo de ecrã diferente, como um telemóvel, escolhe uma forma em {{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.game_shape}}.

## Construir o jogo

1. Guarda as tuas cenas. O jogo é feito a partir do projeto tal como está guardado.
2. Escolhe {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.build_game}}. A página do projeto tem a mesma ação, no menu **…**.
3. Marca as cenas que entram no jogo e assinala a que diz {{app.home.project_dialogs.build_dialog.build_options.label.starts_here}}.
4. Verifica a {{app.home.project_dialogs.build_dialog.build_options.label.version}}, que tem três números, como 1.0.0.
5. Escolhe {{app.home.project_dialogs.build_dialog.button.build}}. O teu navegador descarrega um ficheiro .zip com o jogo.

| Opção | O que faz |
| --- | --- |
| {{app.home.project_dialogs.build_dialog.build_options.label.scenes}} | Só as cenas que marcares entram no jogo |
| {{app.home.project_dialogs.build_dialog.build_options.label.version}} | O número que distingue uma versão de outra |
| {{app.home.project_dialogs.build_dialog.build_options.label.background}} | A cor atrás da cena |
| {{app.home.project_dialogs.build_dialog.build_options.label.always_include}} | Ficheiros que um script procura pelo nome. Os outros entram quando alguma coisa do jogo os usa |

Depois de construir, a janela lista o que vale a pena verificar e os ficheiros que foram deixados de fora porque nada no jogo os usa.

## Pôr o jogo online

- **No teu próprio site:** extrai o ficheiro .zip para uma pasta de um servidor web.
- **No itch.io:** carrega o ficheiro .zip como um jogo HTML.

## Bom saber

- O jogo não começa com um duplo clique em `index.html` no teu computador. Tem de vir de um servidor web.
- Se algo estiver em falta no jogo construído, vê os ficheiros que ficaram de fora e marca aqueles de que precisas na lista dos que se incluem sempre.
