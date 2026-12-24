# Animar com chaves

No painel de animação moves, rodas e mudas coisas ao longo do tempo: uma porta que abre, uma plataforma que sobe e desce, uma luz a piscar. Dizes como as coisas estão em certos momentos, chamados chaves, e o editor preenche o que fica no meio.

![O painel de animação por baixo da cena, com as chaves de um golfista](animation.webp)

## Animar uma coisa

1. Seleciona a entidade na cena.
2. Abre a aba {{editor.footer_panel.label.animation}} do painel inferior.
3. Escolhe {{editor.animation.panel.animation_panel.button.create_clip}}. Um clip é uma animação, e é um ficheiro do projeto.
4. Escolhe {{editor.animation.panel.animation_toolbar.button.record}}.
5. Escolhe um momento na linha do tempo, e depois move ou roda a entidade, ou muda um valor no inspetor. Cada mudança passa a ser uma chave.
6. Vai para outro momento, e muda-a outra vez.
7. Volta a escolher {{editor.animation.panel.animation_toolbar.button.record}} para parar, e prime <kbd>Space</kbd> para ver.

## Trabalhar com as chaves

| Faz isto | Para |
| --- | --- |
| Arrastar uma chave | Mudar o momento em que acontece |
| <kbd>K</kbd> | Pôr uma chave em todas as propriedades, no cursor |
| <kbd>Shift</kbd>+<kbd>←</kbd> e <kbd>Shift</kbd>+<kbd>→</kbd> | Ir para a chave anterior ou seguinte |
| <kbd>Delete</kbd> | Apagar as chaves selecionadas |
| {{editor.animation.panel.animation_toolbar.option.ease}} | Escolher como se passa de uma chave à seguinte: sempre igual, suave ou de repente |

A linha {{editor.animation.panel.animation_timeline.label.all_keys}} move juntas todas as chaves de um momento.

Para animar o que não se move à mão, como uma cor, escolhe {{editor.animation.panel.property_picker.button.add_property}} e procura-o. O que está dentro da entidade pode animar-se no mesmo clip.

## O clip

Na barra do painel escolhes a {{editor.animation.panel.animation_toolbar.label.duration}}, quantos fotogramas tem por segundo, e se repete. Os botões da barra mostram o clip na cena. Essa pré-visualização nunca muda a cena que guardas.

## Usar no jogo

A entidade fica com um animador que tem o clip. Para escolher entre vários enquanto o jogo corre, como estar parado, andar e saltar, usa um [controlador de animação](animator-controller.md).

## Bom saber

- Se mudares o nome ou o lugar do que um clip anima, a linha dele diz que não o encontrou. Devolve-lhe o nome antigo, e volta a funcionar.
- Para animar uma personagem com ossos, vê [Pôr uma personagem em pose](poses.md).
