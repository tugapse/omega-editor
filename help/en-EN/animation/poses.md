# Pose a character

A character with a skeleton can be animated right in the editor. You turn its bones into a pose, go to another moment, and make the next pose. The character moves from one to the other.

## Make a pose

1. Select the character, and open the {{editor.footer_panel.label.animation}} tab.
2. Create a clip, or pick one.
3. Choose {{editor.animation.panel.pose_bar.button.pose}}. The bones show over the character.
4. Click a joint, and turn it with the coloured rings.
5. Move along the timeline, and make the next pose.

The poses are recorded as you make them.

## See what each bone moves

Select a character in the scene, and its bones show over it. Rest the mouse on a joint, or click it, to see its name and paint the part of the character that it moves:

- **Red to blue:** follows this bone, from completely to only a little.
- **Purple:** goes along because it follows another bone that hangs from this one, like the hand when you turn the arm.

The bone button in the toolbar of the viewport turns this off.

## Pull hands and feet

Turning each bone to reach a door handle takes time. Turn on {{editor.animation.panel.pose_bar.button.ik}}, and drag the hand itself: the elbow and the shoulder follow. It works in the same way for feet.

## Save time with whole poses

| Option | What it does |
| --- | --- |
| {{editor.animation.panel.pose_bar.button.key_pose}} | Holds the whole pose at this moment, every bone |
| {{editor.animation.panel.pose_bar.button.copy_pose}} and {{editor.animation.panel.pose_bar.button.paste_pose}} | Repeat a pose at another moment |
| {{editor.animation.panel.pose_bar.button.paste_mirrored}} | Pastes it with left and right swapped. Half a walk makes the other half |
| {{editor.animation.panel.pose_bar.button.reset_pose}} | Puts the bones back as the model came |

## Change an animation that came with the model

Clips inside a model file cannot be changed. Choose {{editor.animation.panel.model_clip_picker.option.copy_clip}} in the bar, and pick one. You get a copy that is yours to change.

## Good to know

- For a walk that repeats, make the last pose the same as the first, and turn on the loop.
- Mirroring needs bones that are named left and right, as most characters have.
