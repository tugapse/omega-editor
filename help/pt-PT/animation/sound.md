# Som e música

Os sons vêm de entidades da cena. Um rádio ouve-se mais alto quando estás perto, e a música é igual em todo o lado. O editor também tem um misturador, para fazeres sons e músicas teus.

![O misturador de som com uma das músicas de demonstração](sound-mixer.webp)

## Adicionar um som

1. Envia o ficheiro de som para o [Explorador de Recursos](../content/asset-explorer.md).
2. Arrasta-o para a cena. Ficas com uma entidade que o toca.
3. No inspetor, escolhe {{editor.inspectors.audio_inspector.button.listen}} para o ouvires.

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.audio_inspector.label.volume}} e {{editor.inspectors.audio_inspector.label.pitch}} | Se é mais alto ou baixo, e mais agudo ou grave |
| {{editor.inspectors.audio_inspector.label.pitch_variation}} | Sai um pouco diferente de cada vez, para os passos não soarem todos iguais |
| {{editor.inspectors.audio_inspector.label.loop}} | Recomeça quando acaba |
| {{editor.inspectors.audio_inspector.label.play_on_start}} | Toca assim que o jogo começa |
| {{editor.inspectors.audio_inspector.label.bus}} | A que volume obedece: efeitos, música ou sintetizador |
| {{editor.inspectors.audio_inspector.label.spatial}} | 0% é igual em todo o lado, para música. 100% vem do sítio onde está |
| {{editor.inspectors.audio_inspector.label.min_distance}} e {{editor.inspectors.audio_inspector.label.max_distance}} | Até onde se ouve mais alto, e a partir de onde não se ouve |

Com vários sons no mesmo emissor, toca de cada vez um ao acaso.

## Efeitos

Em {{editor.inspectors.audio_inspector.title.filters}}, junta {{editor.inspectors.audio_inspector.filter.echo}}, {{editor.inspectors.audio_inspector.filter.reverb}} e outros, ou escolhe uma predefinição como {{editor.inspectors.audio_inspector.preset.telephone}} ou {{editor.inspectors.audio_inspector.preset.underwater}}. {{editor.inspectors.audio_inspector.button.save_preset}} guarda a tua mistura para outros sons.

## Os volumes do jogo

Nas [definições](../workspace/settings.md), {{editor.settings_window.section.project_sound}} tem os volumes com que o jogo começa, e quantos sons podem tocar ao mesmo tempo. Menos sons são mais leves num telemóvel.

## Fazer os teus sons

{{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.sound_mixer}} abre o misturador.

1. Arrasta sons da lista da esquerda para a linha do tempo.
2. Dá um duplo clique num som para o mudares, ou cria outro com o botão de adicionar.
3. Prime <kbd>Space</kbd> para ouvir.
4. Escolhe {{editor.sound_mixer.button.save_wav_to_project}} para ficares com ele como som do projeto.

Abre uma das músicas de demonstração para veres como se faz uma música inteira.

## Bom saber

- Quem ouve o jogo é a câmara principal, a não ser que uma entidade tenha um ouvinte de áudio.
- Para calar só o editor enquanto testas, usa {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.mute}}.
