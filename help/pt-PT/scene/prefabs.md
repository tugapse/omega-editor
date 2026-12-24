# Prefabs

Um prefab é uma entidade guardada como um ficheiro, com tudo o que está dentro. Usa um para tudo aquilo de que precisas de muitas cópias, como uma árvore, um inimigo ou um candeeiro. Se mudares o prefab, todas as cópias dele mudam também.

## Obter um prefab

Qualquer modelo 3D que importes pode tornar-se um. Quando carregas um modelo, marca {{editor.asset_explorer.upload_dialog.asset_upload_dialog.label.create_prefab_for_models}}. Para um modelo que já está no projeto, abre o seu menu no Explorador de Recursos e escolhe {{editor.asset_explorer.assets_explorer.menu.import_as_prefab}}.

## Colocar cópias na cena

Arrasta o prefab do [Explorador de Recursos](../content/asset-explorer.md) para o viewport ou para a árvore da cena. Arrasta outra vez para teres outra cópia.

## Mudar todas as cópias

1. No Explorador de Recursos, abre o menu do prefab e escolhe {{editor.asset_explorer.assets_explorer.menu.open_prefab_edit}}. Uma barra acima do viewport mostra que o estás a editar.
2. Faz as tuas alterações.
3. Escolhe {{editor.button.save}}, ou prime <kbd>Ctrl</kbd>+<kbd>S</kbd>.
4. Escolhe {{editor.button.back_to_scene}}.

## Mudar uma cópia

Seleciona-a na cena e muda-a como a qualquer outra entidade. Guarda as diferenças, e em tudo o resto continua a seguir o prefab. A barra no topo do inspetor mostra o que podes fazer a seguir:

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.entity_inspector.button.apply_to_prefab}} | Escreve as alterações desta cópia no prefab, para todas as cópias |
| {{editor.inspectors.entity_inspector.button.revert}} | Descarta as alterações desta cópia. Ela fica onde está |
| {{editor.inspectors.entity_inspector.button.unlink}} | Transforma-a numa entidade comum que já não segue o prefab |

As mesmas ações estão na árvore da cena, no menu {{editor.scene_tree.menu.label.prefab}} da entidade.

## Bom saber

- O sítio onde está uma cópia não conta como uma alteração. Podes colocá-las livremente.
- Quando voltas a importar um modelo, o seu prefab continua ligado às tuas cenas.
- Se saíres de um prefab sem guardar, as alterações perdem-se. O editor pergunta primeiro.
