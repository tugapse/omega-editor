# Os ficheiros e o Explorador de Recursos

O Explorador de Recursos tem todos os ficheiros do projeto: cenas, prefabs, modelos, imagens, sons, scripts e materiais. É a aba {{editor.footer_panel.label.assets}} do painel inferior. Também o podes abrir numa janela, com o botão da sua barra.

![O Explorador de Recursos na pasta das texturas](assets.webp)

## Importar ficheiros

1. Arrasta ficheiros ou pastas inteiras para o Explorador de Recursos, ou escolhe {{editor.asset_explorer.assets_explorer.button.upload_label}}.
2. Escolhe para onde vão. {{editor.asset_explorer.upload_dialog.asset_upload_dialog.label.put_files_in_folders}} mantém o projeto organizado.
3. Para modelos 3D, mantém {{editor.asset_explorer.upload_dialog.asset_upload_dialog.label.create_prefab_for_models}} marcado, para os poderes pôr logo numa cena.
4. Começa o envio. Se um ficheiro com o mesmo nome já existir, escolhe entre {{editor.asset_explorer.upload_dialog.asset_upload_dialog.button.keep_both}}, {{editor.asset_explorer.upload_dialog.asset_upload_dialog.button.replace}} e {{editor.asset_explorer.upload_dialog.asset_upload_dialog.button.skip}}.

Depois de importares um modelo, o editor mostra a sua escala e colisor, e avisa se uma textura está em falta. Envia aí as imagens que faltam, ou escolhe outras.

## Criar ficheiros novos

{{editor.asset_explorer.assets_explorer.button.new_menu_label}} cria pastas, cenas, scripts, materiais, [shader graphs](shader-graph.md) e [detalhes de terreno](terrain-details.md).

## Usar um ficheiro

- **Arrasta** um prefab, um modelo, um som ou uma imagem para a cena.
- **Arrasta** uma textura ou um material para um campo do inspetor.
- **Duplo clique** num ficheiro para o abrir: uma cena no viewport, um script no editor de código, uma imagem numa pré-visualização.

## Encontrar um ficheiro

<kbd>Ctrl</kbd>+<kbd>F</kbd> procura no projeto. <kbd>Backspace</kbd> sobe uma pasta. Os botões da barra alternam entre mosaicos e lista.

## O menu de um ficheiro

| Opção | O que faz |
| --- | --- |
| {{editor.asset_explorer.assets_explorer.menu.rename}} | Muda o nome. O que usa o ficheiro continua a encontrá-lo |
| {{editor.asset_explorer.assets_explorer.menu.duplicate}} | Faz uma cópia |
| {{editor.asset_explorer.assets_explorer.menu.download}} | Guarda-o no teu computador |
| {{editor.asset_explorer.assets_explorer.menu.where_is_it_used}} | Lista as cenas e os ficheiros que precisam dele |
| {{editor.asset_explorer.assets_explorer.menu.create_package}} | Guarda-o na tua biblioteca, para usar [noutros projetos](packages.md) |
| {{editor.asset_explorer.assets_explorer.menu.move_to_trash}} | Tira-o do projeto, mas guarda-o no caixote do lixo |

## Recuperar um ficheiro

1. Escolhe {{editor.asset_explorer.assets_explorer.button.trash_view}} na barra.
2. Abre o menu do ficheiro e escolhe {{editor.asset_explorer.assets_explorer.menu.restore}}.

## Bom saber

- Antes de um ficheiro ir para o caixote do lixo, o editor avisa se uma cena ainda o utiliza.
- {{editor.asset_explorer.assets_explorer.menu.delete_for_good}} e {{editor.asset_explorer.assets_explorer.button.empty_trash}} não se podem anular.
