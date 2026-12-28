# O editor de código

O editor de código tem todos os scripts do projeto, com sugestões enquanto escreves e os erros marcados no sítio. Usa-o em ecrã inteiro, ou ao lado da cena para veres logo o que mudas.

![Um script aberto no editor de código](code-editor.webp)

## Formas de o abrir

| Como | Bom para |
| --- | --- |
| Duplo clique num script no Explorador de Recursos | Um script, numa janela por cima da cena |
| {{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.code_editor}} | Todos os scripts, na página inteira |
| {{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.code_editor_window}} | Um segundo ecrã, sem perder a cena de vista |

A página do projeto também tem um botão para ele, e assim escreves código sem abrir uma cena.

## Trabalhar com scripts

- A lista da esquerda tem todos os scripts. Carrega nela com o botão direito do rato para criar ou apagar um ficheiro.
- Prime <kbd>Ctrl</kbd>+<kbd>S</kbd> para guardar. Os scripts são verificados e compilados, e a cena aberta fica com o código novo.
- Uma marca num ficheiro diz que tem alterações por guardar.

## Ajuda enquanto escreves

- Escreve `this.` para veres o que um script pode usar.
- Começa a escrever um nome, por exemplo `Anim`. A lista tem também o que o script ainda não importou, da engine e dos teus outros scripts, com a origem de cada um. Escolhe um, e o import é escrito por ti.
- Se um nome estiver sublinhado por faltar o import, põe o cursor nele e prime <kbd>Ctrl</kbd>+<kbd>.</kbd>, ou carrega na lâmpada. Depois escolhe o import no menu.
- Põe o rato sobre um nome para leres o que é.
- <kbd>F1</kbd>, dentro do código, abre a lista de tudo o que o editor de código sabe fazer.
- <kbd>Ctrl</kbd>+<kbd>F</kbd> procura no ficheiro.

## Bom saber

- Os scripts podem importar outros scripts do projeto, e a engine. Não se podem usar outros pacotes.
- Se fechares o editor de código com alterações por guardar, ele pergunta primeiro.
