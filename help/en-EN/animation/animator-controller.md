# Switch between animations

A character stands, walks, runs and jumps. An animator controller decides which of those animations plays, and blends from one to the next. You draw it as a map: a box for each animation, and an arrow for each change.

## Get the animations in

1. Select the character. Its animator shows its {{editor.inspectors.animator_clips.title.clips}} in the inspector.
2. Choose {{editor.inspectors.animator_clips.button.add_clips}}, or drop model or animation files there.
3. Use the play button beside a clip to see it in the scene.

## Make the controller

1. In the animator, under {{editor.animator_controller.controller_section.title.controller}}, choose {{editor.animator_controller.controller_section.button.create_controller}}. Each clip becomes a box, called a state.
2. Choose {{editor.animator_controller.controller_section.button.edit_controller}} to open the map.
3. Select the state it should begin with, and choose {{editor.animator_controller.state_panel.button.make_first_state}}.
4. Drag from the dot of a state to another state, to make an arrow, called a transition.

## Say when to change

Transitions look at parameters, which are values that your scripts set, such as the speed.

1. Under {{editor.animator_controller.parameters_panel.title.parameters}}, add one. A {{editor.animator_controller.parameters_panel.option.float}} is for a speed, a {{editor.animator_controller.parameters_panel.option.bool}} is on or off, and a {{editor.animator_controller.parameters_panel.option.trigger}} happens once, as a jump does.
2. Select a transition, and choose {{editor.animator_controller.transition_panel.button.add_condition}}.
3. Pick the parameter and the test, for example speed {{editor.animator_controller.transition_panel.option.greater}} 0.1.

| Option | What it does |
| --- | --- |
| {{editor.animator_controller.transition_panel.label.blend}} | How many seconds the two animations mix. 0.2 looks natural |
| {{editor.animator_controller.transition_panel.label.exit_time}} | Waits until this part of the animation has played. 1 is all of it |
| {{editor.animator_controller.controller_graph.label.any_state}} | Transitions from here can happen at any moment, as when hit |

## Try it

Play the scene with the map open. The current state is marked, and you can change the parameters by hand.

## Good to know

- A transition with no condition and no exit time is never taken.
- When several transitions could happen, the first one in the list wins.
- Without a controller, only a script can choose what plays.
