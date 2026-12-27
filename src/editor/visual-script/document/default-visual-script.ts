import { VisualScriptGraph } from '../model/vs-types';

/** Default starter graph for a new Visual Script: OnStart and OnUpdate events. */
export function defaultVisualScript(className?: string): VisualScriptGraph {
  return {
    ...(className ? { className } : {}),
    description: '',
    variables: [],
    nodes: [
      { id: 'n1', type: 'event.start', x: 80, y: 80, values: {} },
      { id: 'n2', type: 'event.update', x: 80, y: 230, values: {} },
    ],
    links: [],
  };
}
