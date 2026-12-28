# Pacotes: usar os teus ficheiros noutros projetos

Um pacote é um conjunto de ficheiros de um projeto: scripts, materiais, imagens, prefabs, ou tudo junto. Fica na tua biblioteca, e podes adicioná-lo a qualquer projeto teu. Só tu vês a tua biblioteca.

## Criar um pacote

1. No [Explorador de Recursos](asset-explorer.md), abre o menu de uma pasta e escolhe {{editor.asset_explorer.assets_explorer.menu.create_package}} Também podes selecionar vários ficheiros.
2. Dá-lhe um nome e uma descrição.
3. Vê a lista de ficheiros.
4. Escolhe {{editor.packages.package_dialog.button.create}}.

O editor encontra o que os teus ficheiros precisam de outras pastas. Um prefab, por exemplo, traz o modelo, as texturas e os scripts. Deixa essa opção marcada, ou o pacote pode não funcionar noutros projetos.

## Adicionar a um projeto

1. Abre o projeto e escolhe {{editor.asset_explorer.assets_explorer.button.packages}} na barra do Explorador de Recursos.
2. Escolhe {{editor.packages.package_card.button.add}} no pacote.

Os ficheiros vão para uma pasta com o nome do pacote, dentro de **Packages**. Os scripts vão para **Scripts/Packages**. O editor compila-os, e podes usá-los logo. Nenhum ficheiro do teu projeto é substituído.

Os scripts também funcionam em **Packages**, por isso podes tê-los ao lado dos outros ficheiros do pacote. Os teus scripts podem importá-los, e podes abri-los e mudá-los como os teus.

## Alterar um pacote

Um pacote não muda quando mudas o projeto de onde veio. Para guardar as alterações, cria o pacote outra vez com o mesmo nome: passa a ser a versão seguinte.

Os projetos que têm o pacote ficam com a versão que têm. Em cada um, abre a biblioteca e escolhe {{editor.packages.package_card.button.update}} quando quiseres a versão nova.

## Bom saber

- Uma atualização substitui os ficheiros do pacote nesse projeto, e as alterações que lhes fizeste aí perdem-se. Os ficheiros que mudaste de sítio ou de nome são atualizados onde estão agora.
- Um jogo só leva o que usa de um pacote: os scripts de que uma cena, um prefab ou outro script precisam, e os ficheiros deles.
- Se o teu projeto e um pacote tiverem um comportamento com o mesmo nome, é usado o teu.
- As definições do projeto, os perfis de qualidade e o **main.ts** nunca vão num pacote: cada projeto tem os seus.
- Se apagares um pacote da biblioteca, os projetos que o têm ficam com os ficheiros. Não é possível anular.
