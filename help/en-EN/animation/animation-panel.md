# Animate with keys

In the animation panel you move, turn and change things over time: a door that opens, a platform that goes up and down, a light that flickers. You set how things are at some moments, called keys, and the editor fills in what is between them.

![The animation panel under the scene, with the keys of a golfer](animation.webp)

## Animate something

1. Select the entity in the scene.
2. Open the {{editor.footer_panel.label.animation}} tab in the bottom panel.
3. Choose {{editor.animation.panel.animation_panel.button.create_clip}}. A clip is one animation, and is a file of the project.
4. Choose {{editor.animation.panel.animation_toolbar.button.record}}.
5. Click a moment on the timeline, then move or turn the entity, or change a value in the inspector. Each change becomes a key.
6. Go to another moment, and change it again.
7. Choose {{editor.animation.panel.animation_toolbar.button.record}} again to stop, and press <kbd>Space</kbd> to watch it.

## Work with keys

| Do this | To |
| --- | --- |
| Drag a key | Change when it happens |
| <kbd>K</kbd> | Add a key to every property at the cursor |
| <kbd>Shift</kbd>+<kbd>←</kbd> and <kbd>Shift</kbd>+<kbd>→</kbd> | Go to the previous or next key |
| <kbd>Delete</kbd> | Delete the selected keys |
| {{editor.animation.panel.animation_toolbar.option.ease}} | Choose how the change goes from a key to the next: steady, smooth, or all at once |

The row {{editor.animation.panel.animation_timeline.label.all_keys}} moves all the keys of a moment together.

To animate something that you cannot move by hand, such as a colour, choose {{editor.animation.panel.property_picker.button.add_property}} and search for it. What is inside the entity can be animated in the same clip.

## The clip

In the bar of the panel, set the {{editor.animation.panel.animation_toolbar.label.duration}}, the frames a second, and whether it repeats. The buttons in the bar preview the clip in the scene. The preview never changes the scene you save.

## Play it in the game

The entity gets an animator that has the clip. To choose between several clips while the game runs, such as standing, walking and jumping, use an [animator controller](animator-controller.md).

## Good to know

- If you rename or move what a clip animates, its row says that it was not found. Give it the old name back, and it works again.
- To animate a character with bones, see [Pose a character](poses.md).
