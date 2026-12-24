# Céu, hora do dia e água

O céu preenche o fundo e ilumina toda a cena. Adiciona água para um lago ou mar. Ambos mudam com a luz e mexem-se sozinhos.

## Configurar o céu

As novas cenas 3D vêm com um céu. Escolhe-o na árvore da cena para ver as suas definições.

{{editor.inspectors.sky_inspector.label.mode}} é a escolha que mais importa:

| Opção | O que obténs |
| --- | --- |
| {{editor.inspectors.sky_inspector.option.atmosphere}} | Um céu real. As suas cores seguem a altura do sol |
| {{editor.inspectors.sky_inspector.option.colors}} | Cores que escolhes para o topo, o horizonte e o chão |
| {{editor.inspectors.sky_inspector.option.picture}} | Uma imagem a toda a volta, com o dobro da largura em relação à altura. Um ficheiro .hdr também guarda a força da luz |

Para começar depressa, escolhe um dos céus prontos: {{editor.inspectors.sky_inspector.option.clear}}, {{editor.inspectors.sky_inspector.option.cloudy}}, {{editor.inspectors.sky_inspector.option.storm}}, {{editor.inspectors.sky_inspector.option.sunset}} ou {{editor.inspectors.sky_inspector.option.night}}.

Depois, ajusta cada parte na sua secção: {{editor.inspectors.sky_inspector.title.sun}}, {{editor.inspectors.sky_inspector.title.moon}}, {{editor.inspectors.sky_inspector.title.clouds}} e {{editor.inspectors.sky_inspector.title.stars}}. {{editor.inspectors.sky_inspector.label.volumetric}} dá volume às nuvens, e {{editor.inspectors.sky_inspector.label.shadows}} deixa que façam sombra no chão.

## Mover o sol

O sol está de onde vem a luz direcional da cena. Roda essa luz, e o céu acompanha-a.

Para fazer o dia passar, adiciona a essa luz um comportamento de sol. Tem estas definições:

- **{{editor.inspectors.day_cycle_inspector.label.time}}:** a hora do dia atual.
- **{{editor.inspectors.day_cycle_inspector.label.day_speed}}:** a velocidade a que o dia passa no jogo. Com 0, para.
- **{{editor.inspectors.day_cycle_inspector.label.noon_height}}:** a altura a que o sol chega.
- **{{editor.inspectors.day_cycle_inspector.label.moon_light}}:** uma luz suave da lua, à noite.

## Adicionar água

1. Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.scene_tree.label.water}}.
2. Dá-lhe o tamanho do teu lago ou mar. A altura a que está é o nível da água.
3. Define as ondas: {{editor.inspectors.water_inspector.label.wave_height}}, {{editor.inspectors.water_inspector.label.wave_length}} e {{editor.inspectors.water_inspector.label.wave_speed}}.
4. Escolhe as cores para {{editor.inspectors.water_inspector.label.shallow_color}} e {{editor.inspectors.water_inspector.label.deep_color}}.

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.water_inspector.label.clarity}} | Até onde se vê dentro da água |
| {{editor.inspectors.water_inspector.label.foam_depth}} | A largura da espuma na margem |
| {{editor.inspectors.water_inspector.label.reflection_source}} | O que espelha: o céu, o céu e a cena, ou uma cor |
| {{editor.inspectors.water_inspector.title.underwater}} | Como se vê com a câmara debaixo da superfície |

## Bom saber

- Para ver as ondas sem jogar, marca {{editor.inspectors.water_inspector.label.play_in_editor}}.
- As nuvens com volume e os reflexos da cena dão mais trabalho. Podes baixá-los para máquinas mais fracas em {{editor.settings_window.section.engine_quality}}, nas [definições](../workspace/settings.md).
