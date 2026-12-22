/** Starting content for new scripts (moved from omega-code-service/templates). */
/**
 * @typedef {'game' | 'behaviour' | 'class'} ScriptTemplate
 */
export type ScriptTemplate = "game" | "behaviour" | "class";

/** What new scripts start with. */
export class ScriptTemplates {
  /**
   * Generates the boilerplate code string for a new script template based on the specified type and class name.
   *
   * @param {ScriptTemplate} template - The type of script template to generate ('game', 'behaviour', or 'class').
   * @param {string} className - The desired name for the class within the script.
   * @returns {string} The complete, templated code string.
   */
  static create(
    template: ScriptTemplate,
    className: string,
  ): string {
    switch (template) {
      case "game":
        return `import { Engine } from "omega-game-engine";

export class Game extends Engine {

    override registerDependencies() {
        super.registerDependencies();
    }

}
`;
      case "behaviour":
        return `import { ClassMetadata, ClassType, EntityBehaviour, JsonSerializedData, header, range, tooltip } from "omega-game-engine";

export class ${className} extends EntityBehaviour {

    static metadata: ClassMetadata = {
        name: "${className}",
        type: ClassType.EntityBehaviour,
        path: "Scripts",
        description: "",
    };

    // Inspector attributes shape how the inspector shows a field: type @ to see them all
    // (@hidden, @readOnly, @enumOf, @description...). They change nothing in what is saved.
    @header("Movement")
    @range(0, 10, 0.1)
    @tooltip("Metres per second")
    speed = 1;

    constructor() {
        super();
        this._className = "${className}";
    }

    override initialize(): boolean {
        return super.initialize();
    }

    override update(elapsed: number): void {
        super.update(elapsed);
    }

    // Saves the fields with the scene, and loads them.
    override toJsonObject(): JsonSerializedData {
        return this.serializeAutomatically();
    }

    override fromJson(jsonObject: JsonSerializedData): void {
        super.fromJson(jsonObject);
        this.deserializeAutomatically(jsonObject);
    }

}
`;
      case "class":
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
}

