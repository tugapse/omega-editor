# Uma plataforma que sobe e desce

Uma plataforma que se move sozinha e leva o que está em cima dela, feita com chaves e sem código.

## Fazer a plataforma

1. Adiciona um cubo, estica-o até parecer uma plataforma, e chama-lhe `Platform`.
2. Adiciona um corpo rígido, e escolhe {{editor.inspectors.physics_inspector.label.body_kinematic}}. Assim só se move como diz a animação, e empurra o que encontra.
3. Se o corpo não tiver colisor, escolhe {{editor.inspectors.physics_inspector.button.add_collider}}.

## Animá-la

1. Com a plataforma selecionada, abre a aba {{editor.footer_panel.label.animation}}, e escolhe {{editor.animation.panel.animation_panel.button.create_clip}}.
2. Põe a {{editor.animation.panel.animation_toolbar.label.duration}} em 4 segundos, e liga a repetição.
3. Escolhe {{editor.animation.panel.animation_toolbar.button.record}}.
4. No início, move um pouco a plataforma e volta a pô-la no sítio, para fazer a primeira chave.
5. Escolhe o meio da linha do tempo, aos 2 segundos, e sobe a plataforma.
6. Seleciona a primeira chave e prime <kbd>Ctrl</kbd>+<kbd>C</kbd>. Vai para o fim, aos 4 segundos, e prime <kbd>Ctrl</kbd>+<kbd>V</kbd>. Assim a repetição não dá um salto.
7. Volta a escolher {{editor.animation.panel.animation_toolbar.button.record}} para parar.

Prime <kbd>Space</kbd> para a veres, e joga a cena para andares nela.

## Mudar o exemplo

- Para arrancar e parar com suavidade, seleciona as chaves e escolhe outro {{editor.animation.panel.animation_toolbar.option.ease}}.
- Para esperar em cima, põe lá duas chaves iguais, com um segundo entre elas.
- Para teres várias, guarda-a como [prefab](../scene/prefabs.md). Movem-se todas ao mesmo tempo. Para uma começar mais tarde, dá-lhe um clip só dela.
