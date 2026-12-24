# Criar um projeto

Um projeto contém tudo aquilo de que um jogo é feito: cenas, modelos, imagens, sons e scripts. Cria-se na página de projetos, a primeira coisa que vês depois de iniciares sessão.

![A janela para um novo projeto, com um nome, um tipo de jogo e exemplos para começar](new-project.webp)

## Criar um novo projeto

1. Na página de projetos, escolhe {{app.home.projects_page.button.new_project}}.
2. Dá-lhe um {{app.home.project_dialogs.new_project_dialog.label.name}}. A descrição é opcional.
3. Em {{app.home.project_dialogs.new_project_dialog.label.kind_of_game}}, escolhe 2D ou 3D. As novas cenas, a vista e a física seguem esta escolha, e podes mudá-la mais tarde.
4. Em {{app.home.project_dialogs.new_project_dialog.label.start_from}}, escolhe um modelo de projeto, ou o vazio. Um duplo clique num modelo cria logo o projeto.
5. Escolhe {{app.home.project_dialogs.new_project_dialog.button.create_project}}.

Com {{app.home.project_dialogs.new_project_dialog.label.open_in_editor}} marcado, o novo projeto abre no editor. Caso contrário, ficas na página de projetos.

## Encontrar um projeto novamente

Os últimos projetos que usaste estão no topo, em {{app.home.projects_page.header.continue}}. Podes pesquisar por nome, ordenar a lista e mudar entre mosaicos e lista.

O menu de cada projeto tem as ações para o projeto inteiro:

| Opção | O que faz |
| --- | --- |
| {{app.home.projects_page.menu.open_in_editor}} | Abre a última cena que tiveste aberta |
| {{app.home.projects_page.menu.project_page}} | Mostra as cenas e os detalhes do projeto |
| {{app.home.projects_page.menu.duplicate}} | Faz uma cópia do projeto |
| {{app.home.projects_page.menu.export}} | Descarrega o projeto, para o guardar ou para o mover para outro sítio |
| {{app.home.projects_page.menu.build}} | Faz um jogo que qualquer pessoa possa jogar. Vê [Jogar e exportar](play-and-build.md) |
| {{app.home.projects_page.menu.archive}} | Esconde o projeto da lista. Nada é apagado |
| {{app.home.projects_page.menu.delete}} | Apaga o projeto |

Para trazer de volta um projeto que exportaste, escolhe {{app.home.projects_page.title.import}}, ou arrasta o seu ficheiro .zip para a página.

## A página do projeto

Escolhe o nome de um projeto para ver a sua página. A partir daqui podes:

- abrir qualquer uma das suas cenas, ou criar uma com {{app.home.project_page.button.new_scene}};
- escolher a cena com que o jogo começa: abre o menu da cena e escolhe {{app.home.project_page.menu.set_as_start_scene}};
- renomear o projeto, com um duplo clique no nome, e escrever a sua descrição;
- mudar as suas [definições](../workspace/settings.md) com {{app.home.project_page.button.settings}}, sem abrir o editor.

## Bom saber

- Exportar um projeto e construir um jogo são coisas diferentes. A primeira dá-te uma cópia para trabalhar, a segunda um jogo para jogar.
- Uma cena que moves para o caixote do lixo não se perde. Está no caixote do lixo do [Explorador de Recursos](../content/asset-explorer.md).
