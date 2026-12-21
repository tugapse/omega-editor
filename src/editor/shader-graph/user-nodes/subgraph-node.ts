/**
 * @fileoverview A user node made of a graph (a subgraph): a `.shadernode`
 * file whose `graph` holds Input and Output nodes. It becomes a NodeDef whose
 * ports are its Inputs and Outputs, compiled inline where it is used.
 */
import { NodeDef } from '../nodes/node-definition';
import { ShaderGraph } from '../model/graph-types';
import { inlineSubgraph, subgraphNeeds, subgraphPorts } from '../compiler/subgraph-compiler';

/**
 * A subgraph as a kind of node.
 * @param type Its type (from its file's id).
 * @param name Its name; the type when it has none.
 * @param description What it does.
 * @param graph The graph it is made of.
 */
export function subgraphNodeDef(type: string, name: string, description: string, graph: ShaderGraph): NodeDef {
  const ports = subgraphPorts(graph);
  return {
    type,
    category: 'user',
    labelKey: 'node.user',
    label: name || type,
    description,
    subgraph: graph,
    // What its nodes need, asked when it is used: the nodes it holds may be read later.
    get readsScene() { return subgraphNeeds(graph).readsScene; },
    get litOnly() { return subgraphNeeds(graph).litOnly; },
    get pixelOnly() { return subgraphNeeds(graph).pixelOnly; },
    inputs: ports.inputs,
    outputs: ports.outputs,
    emit: (ctx) => {
      for (const port of ports.inputs) if (port.type === 'texture' && !ctx.linked(port.id)) ctx.problem({ code: 'texture_not_linked' });
      return inlineSubgraph(type, graph, ctx);
    },
  };
}
