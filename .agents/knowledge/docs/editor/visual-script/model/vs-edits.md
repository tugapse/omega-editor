# VsEdits (`src/editor/visual-script/model/vs-edits.ts`)

This file provides pure, immutable functions for performing structural edits on a `VisualScriptGraph`, covering node manipulation, link connections, and variable management.

## Look here to
- How to add a new node to the `VisualScriptGraph` while respecting node type constraints?
- What is the correct flow for connecting two ports, considering data vs. execution link rules?
- How do I remove nodes and ensure all associated links and groups are cleaned up?
- Where is the logic to prevent link cycles when connecting ports?
- How should I modify an existing variable's type or default value?
- What is the process for copying and pasting a selection of nodes and their connections?

## Not here
- The definition of a `VisualScriptGraph` or its constituent types (e.g., `GraphLink`, `PortRef`): defined in `./vs-types`.
- The registry for available node types: accessed via `VsNodeRegistry`.
- The logic for determining valid connections between types: handled by `canConnectTypes`.

## How it works
### Adding a Node
1. Call `addVsNode` with the `graph`, `type`, and coordinates.
2. Check `VsNodeRegistry.get(type)` for existence and if the type is marked as single and already present in `graph.nodes`. If so, return `null`.
3. Generate a fresh ID using `freshId`.
4. Initialize node values, defaulting the 'variable' key if the type is 'var.get' or 'var.set' and variables exist.
5. Return a new graph containing the added node.

### Connecting Ports
1. Call `connectVsPorts` with the `from` and `to` `PortRef`s.
2. Locate the corresponding nodes and ports using `VsNodeRegistry.forNode`. If ports are missing, return refusal 'unknown'.
3. Check for self-connection (`from.node === to.node`) or type incompatibility (`!canConnectTypes`).
4. Determine if the connection is execution (`exec`) or data based on `isExecType(fromPort.type)`.
5. Filter existing links (`remaining`) based on the connection type to handle replacement logic (1 input <- at most 1 output for data; 1 output -> at most 1 input for exec).
6. Check for duplicate links.
7. Check for cycles using `wouldCycleInLinks` on the relevant domain (exec or data). If a cycle is detected, return refusal 'cycle'.
8. Create a new `GraphLink` with a fresh ID and return the updated graph.

### Removing Nodes
1. Call `removeVsNodes` with the `graph` and a `ReadonlySet` of node IDs.
2. Identify nodes to remove (`gone`).
3. Filter `graph.nodes` to exclude nodes in `gone`.
4. Filter `graph.links` to exclude links where either the `from.node` or `to.node` is in `gone`.
5. Filter `graph.groups` using `groupsWithout` to remove groups containing any removed nodes.

### Pasting a Clip
1. Call `pasteVsClip` with the `graph` and `clip`.
2. Determine all existing node IDs in the target graph (`taken`).
3. Iterate over `clip.nodes`, generating fresh IDs using `freshId` while tracking renames in a `rename` map.
4. Create new nodes, applying coordinate offsets (`dx`, `dy`).
5. Iterate over `clip.links`, generating fresh link IDs and mapping old node IDs to new IDs using the `rename` map.
6. Iterate over `clip.groups`, generating fresh group IDs and mapping node IDs within the group.
7. Return a new graph containing the appended nodes, links, and groups, along with the list of new node IDs.

## Changing it
### Modifying Node Values
1. Call `setVsNodeValue` with the `graph`, `nodeId`, `key`, and new `value`.
2. This function creates a new graph instance with the updated node values.

### Adding or Updating Variables
1. To add a variable, call `addVsVariable`, providing the desired `type` and `exposed` status.
2. To modify an existing variable, call `updateVsVariable`, passing the ID and a `patch` object. Be aware that changing the `type` in the patch will reset `defaultValue` using `defaultValueFor`.
3. To remove a variable, call `removeVsVariable` with the ID.

### Implementing Custom Link Logic
1. To change how links are handled upon connection, modify the logic inside `connectVsPorts` concerning `remaining` filtering or the cycle detection using `wouldCycleInLinks`.
2. Ensure that any changes to link domain logic are consistent with the rules enforced by `canConnectTypes` in `./vs-types`.

## Contracts & pitfalls
- `addVsNode`: If a node type is marked as single and already exists, `addVsNode` returns `null`, not an error.
- `connectVsPorts`: The function strictly enforces data flow (1 out -> N in) vs. execution flow (1 out -> 1 in) rules; violating these results in a refusal.
- `connectVsPorts`: Cycle detection (`wouldCycleInLinks`) is performed only on links within the same domain (exec or data) as the proposed link.
- `pasteVsClip`: Node and link IDs are guaranteed to be unique within the resulting graph because `freshId` is used against the existing ID set plus the newly created IDs.
- `updateVsVariable`: Changing the `type` of a variable automatically triggers a reset of `defaultValue` using `defaultValueFor`.

## Configuration
No configuration.
