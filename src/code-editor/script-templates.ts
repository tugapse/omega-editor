/** Starting content for new scripts (moved from omega-code-service/templates). */
export type ScriptTemplate = 'game' | 'behaviour' | 'class';

export function scriptTemplate(template: ScriptTemplate, className: string): string {
  switch (template) {
    case 'game':
      return `import { Engine } from "omega-game-engine";

export class Game extends Engine {

    override registerDependencies() {
        super.registerDependencies();
    }

}
`;
    case 'behaviour':
      return `import { EntityBehaviour } from "omega-game-engine";

export class ${className} extends EntityBehaviour {

    override registerDependencies() {
        super.registerDependencies();
    }

}
`;
    case 'class':
      return `import { JsonSerializable, JsonSerializedData } from "omega-game-engine";

export class ${className} extends JsonSerializable {

    constructor() {
        super("${className}");
    }

    override fromJson(jsonObject: JsonSerializedData) {
        super.fromJson(jsonObject);
        this.deserializeAutomatically(jsonObject);
    }

    override toJsonObject() {
        return {
            ...super.getBaseJsonInfo(),
            ...this.serializeAutomatically(),
        };
    }
}
`;
  }
}
