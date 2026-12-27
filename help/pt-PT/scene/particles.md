# Partículas

Fumo, fogo, faíscas, chuva, moedas que saltam de um baú: muitas coisas pequenas que nascem, se movem e morrem. Um sistema de partículas faz tudo isto, e cada partícula pode ser uma imagem ou um modelo 3D.

## Adicionar um efeito

Escolhe um no grupo {{editor.editor_main_menu.menu.particles}} do menu Entidade, como {{editor.scene_tree.label.particles_smoke}}, {{editor.scene_tree.label.particles_fire}} ou {{editor.scene_tree.label.particles_coins}}. Para fazeres o teu desde o início, escolhe {{editor.scene_tree.label.particles}}.

O efeito é reproduzido na vista Cena enquanto a entidade está selecionada. Uma barra em baixo reproduz, pausa ou recomeça o efeito, e mostra quantas partículas há. Arrasta o cursor para veres um momento. Reproduzir ali um efeito não muda nada na cena.

Um efeito com mais de uma parte é feito de entidades dentro umas das outras, com um sistema de partículas em cada. Seleciona qualquer uma e são todas reproduzidas.

## O que é cada partícula

Em {{editor.inspectors.particle_inspector.title.look}}, escolhe o que é:

- **{{editor.inspectors.particle_inspector.option.kind_image}}:** está sempre virada para a câmara. Sem imagem, é um ponto suave. {{editor.inspectors.particle_inspector.label.blending}} diz se cobre o que está atrás dela, como o fumo, ou se lhe soma luz, como as faíscas. Com {{editor.inspectors.particle_inspector.label.brightness}} acima de 1×, brilha à volta, se a cena tiver o efeito de brilho.
- **{{editor.inspectors.particle_inspector.option.kind_model}}:** escolhe uma malha de um dos teus ficheiros de modelo, ou uma {{editor.inspectors.particle_inspector.label.simple_shape}}. Tem material como qualquer outro objeto, recebe a luz e projeta sombras.

## Como nascem, se movem e acabam

| Secção | O que define |
| --- | --- |
| {{editor.inspectors.particle_inspector.title.start}} | Quanto dura cada uma, a velocidade, o tamanho, a cor e a rotação |
| {{editor.inspectors.particle_inspector.title.emission}} | Quantas nascem, por tempo ou por distância, e rajadas de muitas de uma vez |
| {{editor.inspectors.particle_inspector.title.shape}} | A forma de onde saem. O contorno aparece na vista Cena: arrasta os quadrados para o mudar |
| {{editor.inspectors.particle_inspector.title.motion}} | A gravidade, um impulso constante como o vento, e a resistência do ar |
| {{editor.inspectors.particle_inspector.title.over_life}} | Como o tamanho e a cor mudam do nascimento ao fim |

Muitos dos números têm uma lista ao lado:

- **{{editor.shared.value_field.option.constant}}:** igual para todas.
- **{{editor.shared.value_field.option.range}}:** cada partícula recebe um número entre dois.
- **{{editor.shared.value_field.option.curve}}:** muda com o tempo. Faz duplo clique na curva para adicionar um ponto.
- **{{editor.shared.value_field.option.curve_range}}:** ao acaso, entre duas curvas.

## Melhorar o aspeto

- **{{editor.inspectors.particle_inspector.label.softness}}:** sem isto, o fumo tem uma linha dura onde toca no chão. É a distância ao longo da qual se desvanece.
- **{{editor.inspectors.particle_inspector.label.lit}}:** as luzes e as sombras da cena caem sobre ele. Bom para fumo e pó, não para fogo. Sem nenhuma luz na cena, fica preto.
- **{{editor.inspectors.particle_inspector.label.facing}}:** escolhe {{editor.inspectors.particle_inspector.option.facing_motion}} para chuva e faíscas, e {{editor.inspectors.particle_inspector.option.facing_ground}} para anéis no chão.
- **{{editor.inspectors.particle_inspector.label.noise}}:** em {{editor.inspectors.particle_inspector.title.motion}}. O fumo enrola-se e o pó vagueia.
- **{{editor.inspectors.particle_inspector.label.columns}} e {{editor.inspectors.particle_inspector.label.rows}}:** para uma imagem com várias dentro dela, como uma explosão desenhada fotograma a fotograma. Aparecem depois de escolheres uma imagem.
- **{{editor.inspectors.particle_inspector.variant_list.title.variants}}:** com modelos 3D, para as pedras ou as folhas não serem todas iguais.

## Partículas que ressaltam, deixam rasto ou criam outras

- **{{editor.inspectors.particle_inspector.title.collision}}:** liga {{editor.inspectors.particle_inspector.label.collision}}. {{editor.inspectors.particle_inspector.option.ground_floor}} chega para a maioria dos efeitos. {{editor.inspectors.particle_inspector.option.ground_colliders}} é para chão que não é plano, e funciona com o jogo a correr, não na vista Cena.
- **{{editor.inspectors.particle_inspector.title.trails}}:** uma fita atrás de cada partícula, para faíscas, magia ou estrelas cadentes.
- **{{editor.inspectors.particle_inspector.title.others}}:** um foguete que rebenta, ou gotas que salpicam. {{editor.inspectors.particle_inspector.sub_emitter_list.button.add}} cria um sistema novo dentro desta entidade e seleciona-o, para lhe mudares as partículas. Depois seleciona outra vez o primeiro para escolheres quando são criadas, e quantas.

Para veres um exemplo, adiciona {{editor.scene_tree.label.particles_fireworks}}. Se mudares o nome a uma entidade que cria partículas para outra, escolhe-a de novo na lista.

## Um efeito que acontece uma vez

Desliga {{editor.inspectors.particle_inspector.label.loop}} e adiciona uma rajada. {{editor.inspectors.particle_inspector.label.destroy}} tira a entidade da cena quando a última partícula desaparece. Guarda-a como prefab, e um script pode adicioná-la onde alguma coisa se parte.

Para o começar antes a partir de um script, desliga {{editor.inspectors.particle_inspector.label.play_on_start}}.

## Quando algo não está bem

- **Menos partículas do que esperavas:** chegaram a {{editor.inspectors.particle_inspector.label.max}}. Aumenta esse número, ou faz cada uma durar menos.
- **O fumo de uma coisa que se move vai com ela:** põe {{editor.inspectors.particle_inspector.label.space}} em {{editor.inspectors.particle_inspector.option.space_world}}.
- **O jogo está mais lento:** o que mais custa são imagens grandes que se cobrem umas às outras. Usa menos, ou mais pequenas. {{editor.engine_quality_window.group.particles}}, na qualidade do motor, faz menos em dispositivos mais fracos.
