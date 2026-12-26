# Pôr uma personagem em pose

Uma personagem com esqueleto pode animar-se aqui mesmo, no editor. Rodas os ossos até à pose que queres, vais para outro momento e fazes a pose seguinte. A personagem passa de uma para a outra.

## Fazer uma pose

1. Seleciona a personagem, e abre a aba {{editor.footer_panel.label.animation}}.
2. Cria um clip, ou escolhe um.
3. Escolhe {{editor.animation.panel.pose_bar.button.pose}}. Os ossos aparecem por cima da personagem.
4. Escolhe uma articulação, e roda-a com os anéis coloridos.
5. Avança na linha do tempo, e faz a pose seguinte.

As poses ficam gravadas à medida que as fazes.

## Ver o que cada osso mexe

Seleciona uma personagem na cena, e os ossos aparecem por cima dela. Pára o rato numa articulação, ou clica nela, para veres o nome e pintares a parte da personagem que ela mexe:

- **De vermelho a azul:** segue este osso, desde por completo até só um pouco.
- **Roxo:** vai atrás porque segue outro osso que depende deste, como a mão quando rodas o braço.

O botão do osso, na barra de ferramentas da vista, desliga isto.

## Puxar mãos e pés

Rodar osso a osso até a mão chegar a um puxador demora. Ativa {{editor.animation.panel.pose_bar.button.ik}} e arrasta a própria mão: o cotovelo e o ombro acompanham-na. Com os pés é igual.

## Poupar tempo com poses inteiras

| Opção | O que faz |
| --- | --- |
| {{editor.animation.panel.pose_bar.button.key_pose}} | Fixa a pose inteira neste momento, com todos os ossos |
| {{editor.animation.panel.pose_bar.button.copy_pose}} e {{editor.animation.panel.pose_bar.button.paste_pose}} | Repetem uma pose noutro momento |
| {{editor.animation.panel.pose_bar.button.paste_mirrored}} | Cola-a com a esquerda e a direita trocadas. Meio passo dá a outra metade |
| {{editor.animation.panel.pose_bar.button.reset_pose}} | Põe os ossos como vieram no modelo |

## Mudar uma animação que veio com o modelo

Os clips que estão dentro de um modelo não se podem mudar. Escolhe {{editor.animation.panel.model_clip_picker.option.copy_clip}} na barra, e um dos clips. Ficas com uma cópia tua, para mudares à vontade.

## Bom saber

- Para andar sem parar, faz a última pose igual à primeira e liga a repetição.
- Para trocar os lados, os ossos têm de ter esquerda e direita no nome, como na maioria das personagens.
