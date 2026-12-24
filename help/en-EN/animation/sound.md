# Sound and music

Sounds come from entities in the scene. A radio is louder when you are near it, and music is the same everywhere. The editor also has a mixer, to make sounds and songs of your own.

![The sound mixer with one of the demo songs](sound-mixer.webp)

## Add a sound

1. Upload the sound file to the [Asset Explorer](../content/asset-explorer.md).
2. Drag it to the scene. You get an entity that plays it.
3. In the inspector, choose {{editor.inspectors.audio_inspector.button.listen}} to hear it.

| Option | What it does |
| --- | --- |
| {{editor.inspectors.audio_inspector.label.volume}} and {{editor.inspectors.audio_inspector.label.pitch}} | How loud, and how high |
| {{editor.inspectors.audio_inspector.label.pitch_variation}} | A little different each time, so that steps do not sound alike |
| {{editor.inspectors.audio_inspector.label.loop}} | Starts again when it ends |
| {{editor.inspectors.audio_inspector.label.play_on_start}} | Plays as soon as the game starts |
| {{editor.inspectors.audio_inspector.label.bus}} | Which volume it obeys: effects, music or synthesizer |
| {{editor.inspectors.audio_inspector.label.spatial}} | 0% is the same everywhere, for music. 100% comes from its place |
| {{editor.inspectors.audio_inspector.label.min_distance}} and {{editor.inspectors.audio_inspector.label.max_distance}} | Where it is loudest, and from where it is not heard |

With several sounds in one emitter, a random one plays each time.

## Effects

Under {{editor.inspectors.audio_inspector.title.filters}}, add an {{editor.inspectors.audio_inspector.filter.echo}}, a {{editor.inspectors.audio_inspector.filter.reverb}} and others, or pick a preset such as {{editor.inspectors.audio_inspector.preset.telephone}} or {{editor.inspectors.audio_inspector.preset.underwater}}. {{editor.inspectors.audio_inspector.button.save_preset}} keeps your own mix for other sounds.

## Volumes of the game

In the [settings](../workspace/settings.md), {{editor.settings_window.section.project_sound}} has the volumes the game starts with, and how many sounds can play at once. Fewer are lighter on phones.

## Make your own sounds

{{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.sound_mixer}} opens the mixer.

1. Drag sounds from the list on the left to the timeline.
2. Double-click a sound to change it, or make a new one with the add button.
3. Press <kbd>Space</kbd> to listen.
4. Choose {{editor.sound_mixer.button.save_wav_to_project}} to get it as a sound of the project.

Load one of the demo songs to see how a whole song is made.

## Good to know

- The main camera is what hears the game, unless an entity has an audio listener.
- To silence only the editor while you test, use {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.mute}}.
