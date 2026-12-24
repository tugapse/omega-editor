# Física

Com a física, as coisas caem, colidem e empurram-se mutuamente. Uma entidade precisa de dois comportamentos: um colisor, que é a sua forma, e um corpo rígido, que a faz mexer-se.

## Fazer uma coisa cair

1. Escolhe a entidade e adiciona um corpo rígido no inspetor.
2. Se disser que o corpo não tem colisor, escolhe {{editor.inspectors.physics_inspector.button.add_collider}}.
3. Em {{editor.inspectors.physics_inspector.label.shape}}, escolhe a forma simples mais parecida. {{editor.inspectors.physics_inspector.button.fit_to_mesh}} dá-lhe o tamanho do modelo.
4. Dá também um colisor ao chão, sem corpo rígido. Assim fica parado, e as coisas pousam nele.
5. Joga a cena.

A forma é desenhada em verde no viewport.

## Tipos de corpo

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.physics_inspector.label.body_dynamic}} | Cai, colide e é empurrado. Para caixas, bolas e personagens |
| {{editor.inspectors.physics_inspector.label.body_kinematic}} | É movido por um script ou uma animação, e empurra outros. Para elevadores e portas |
| {{editor.inspectors.physics_inspector.label.body_fixed}} | Nunca se move. Para chãos e paredes |

## Definições que vais usar

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.physics_inspector.label.friction}} | Quanto agarra. 0 desliza como gelo |
| {{editor.inspectors.physics_inspector.label.bounciness}} | Quanto ressalta |
| {{editor.inspectors.physics_inspector.label.damping}} | Trava-o, como um ar espesso |
| {{editor.inspectors.physics_inspector.label.freeze_rotation}} | Impede-o de rodar num eixo. Marca X e Z para manter uma personagem de pé |
| {{editor.inspectors.physics_inspector.label.gravity_multiplier}} | Mais ou menos gravidade apenas para este corpo |
| {{editor.inspectors.physics_inspector.label.sensor}} | Dá pelo que entra nele, mas não o trava. Para pontos de controlo e moedas |
| {{editor.inspectors.physics_inspector.label.contact_events}} | Avisa os scripts quando algo toca nele |

## Gravidade

A gravidade de todo o projeto está nas [definições](../workspace/settings.md), em {{editor.project.project_settings_window.title.physics}}. Um jogo visto de cima precisa de 0. Uma cena pode ter a sua própria gravidade, para um nível na Lua: vê [Uma cena com a sua própria gravidade](../workspace/settings.md#a-scene-with-its-own-gravity).

## Bom saber

- A física só corre enquanto jogas.
- Se um objeto rápido atravessar paredes, ativa {{editor.inspectors.physics_inspector.label.ccd_description}} no seu corpo.
- Prefere formas simples. Umas quantas caixas funcionam melhor do que uma forma complexa.
