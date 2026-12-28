# Definições

Uma só janela tem todas as definições: as do editor, as do projeto e a qualidade da imagem. Abre-a em {{editor.editor_main_menu.menu.edit}} ▸ {{editor.editor_main_menu.menu.settings}}. As definições do projeto também estão na página do projeto, antes de abrires o editor.

![A janela de definições na página de um projeto 2D](settings.webp)

## Que definições valem onde

| Página | Para quem muda |
| --- | --- |
| {{editor.settings_window.section.viewport_camera}} | Só para ti, neste navegador |
| {{editor.settings_window.section.mcp_tokens}} | Para a tua conta. Vê [Assistentes de IA](../code/ai-assistants.md) |
| {{editor.settings_window.section.project}} | Para todo o projeto e para o jogo |
| {{editor.settings_window.section.project_sound}} | Para todo o projeto e para o jogo. Vê [Som](../animation/sound.md) |
| {{editor.settings_window.section.engine_quality}} | Para ti, a cena aberta ou o projeto, dependendo da aba |

## A tua vista da cena

{{editor.settings_window.section.viewport_camera}} é sobre a câmara do editor, nunca a do jogo. Muda a velocidade a que se move e roda, até onde vê, e que botões do rato servem para olhar à volta e deslizar. As alterações valem logo, e {{editor.settings_window.button.reset}} repõe os valores de origem.

## Definições do projeto

{{editor.project.project_settings_window.title.kind_of_game}} diz se o projeto é 2D ou 3D. As outras definições da página dependem disso:

- **Em ambos:** {{editor.project.project_settings_window.title.physics}}, com a gravidade e quantos passos por segundo são simulados.
- **2D:** {{editor.project.project_settings_window.label.pixel_art}}, {{editor.project.project_settings_window.label.pixels_per_unit}}, as {{editor.project.project_settings_window.title.sorting_layers}}, e o tamanho e o fundo da câmara em novas cenas.
- **3D:** com o que começam as novas cenas: {{editor.project.project_settings_window.label.sky}}, {{editor.project.project_settings_window.label.sun}}, {{editor.project.project_settings_window.label.ambient_light}} e {{editor.project.project_settings_window.label.camera}}.

Aquilo com que começam as cenas e os sprites novos não muda os que já tens. A gravidade conta para todas as cenas, a partir da próxima vez que jogares.

### O ecrã de carregamento

As cenas grandes demoram a ficar prontas. O ecrã de carregamento é uma cena mostrada entretanto, para ninguém ver um nível a aparecer aos bocados. Os projetos novos já trazem uma, com o Bit e uma barra.

1. Abre a cena **Carregamento** (**Loading**, se criaste o projeto em inglês) e muda-a como quiseres: outra imagem, outras cores, o teu logótipo.
2. Para usar outra cena, escolhe-a em {{editor.project.project_settings_window.label.loading_scene}}. Um projeto que não tenha nenhuma ganha uma com {{editor.project.project_settings_window.button.make_loading_scene}}.
3. Na lista por baixo, desliga-o nas cenas pequenas que não precisam dele.

Uma barra, um texto ou uma imagem preenchida em parte mostra quanto já carregou quando a sua entidade tem o componente {{editor.inspectors.ui_inspector.title.loading_progress_behaviour}}. Joga a cena de carregamento para a veres mexer.

### Uma cena com a sua própria gravidade

1. Escolhe o título no topo da árvore da cena. As definições da cena abrem no inspetor.
2. Em {{editor.inspectors.entity_settings.title.physics}}, marca {{editor.inspectors.entity_settings.label.own_gravity}} ou {{editor.inspectors.entity_settings.label.own_steps}}.
3. Define os valores e guarda a cena.

## Qualidade da imagem

{{editor.settings_window.section.engine_quality}} define sombras, resolução, vegetação, reflexos e nuvens. Escolhe primeiro a aba:

| Aba | O que muda |
| --- | --- |
| {{editor.engine_quality_window.mode.preview_tab_label}} | Só a tua vista no editor. Bom para um computador lento |
| {{editor.engine_quality_window.mode.scene_tab_label}} | A cena aberta, também no jogo |
| {{editor.engine_quality_window.mode.profile_tab_label}} | Níveis como Baixo, Médio e Alto, que vão com o jogo |

Um traço quer dizer que a definição fica como está na cena. Em {{editor.engine_quality_window.mode.profile_tab_label}} escolhes também o nível com que o jogo começa num computador e num telemóvel.

## Bom saber

- Se a cena estiver lenta, tenta primeiro {{editor.engine_quality_window.mode.preview_tab_label}}: baixa a {{editor.engine_quality_window.group.resolution}}, depois as {{editor.engine_quality_window.group.shadows}}.
- {{editor.engine_quality_window.footer.copy_preview_to_scene_button_label}} passa para a cena o que experimentaste na pré-visualização.
