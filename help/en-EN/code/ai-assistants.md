# Work with an AI assistant

An AI assistant that speaks MCP, such as Claude Code, can work on your Omega projects: read your scenes and scripts, and change them when you ask. You connect it once, with an address and your permission.

## Connect an assistant

1. Open {{editor.editor_main_menu.menu.edit}} ▸ {{editor.editor_main_menu.menu.settings}}, and choose {{editor.settings_window.section.mcp_tokens}}.
2. Copy the {{editor.shell.settings_window.mcp_tokens_section.label.mcp_endpoint}}.
3. Add it to your assistant as an MCP server.
4. If your assistant can log in by itself, it opens a page that asks for your permission. Accept it, and you are done.

## If it asks for a token

1. On the same page, write a name for the token, such as the name of the assistant.
2. Choose how long it lasts.
3. Choose {{editor.shell.settings_window.mcp_tokens_section.button.create}}, and copy the token right away. It is shown only once.
4. Paste it into the assistant's settings.

## Take the permission back

Every assistant that can reach your projects is under {{editor.shell.settings_window.mcp_tokens_section.label.active_tokens}}. Choose {{editor.shell.settings_window.mcp_tokens_section.button.revoke}} beside one to stop it.

## Good to know

- A token opens your projects to whoever has it. Never share it, and never put it in a script.
- Save your scene before the assistant changes it, so that you do not write over each other's work.
