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
        return `import { ClassMetadata, ClassType, ScriptBehaviour, header, range, tooltip } from "omega-game-engine";

export class ${className} extends ScriptBehaviour {

    static metadata: ClassMetadata = {
        name: "${className}",
        type: ClassType.EntityBehaviour,
        path: "Scripts",
        description: "",
    };

    // Public fields show in the inspector and are saved with the scene (fields starting with _ are not).
    // Inspector attributes shape how a field is shown: type @ to see them all (@hidden, @readOnly, @enumOf...).
    @header("Movement")
    @range(0, 10, 0.1)
    @tooltip("Metres per second")
    speed = 1;

    // The game starts: find what this script needs (this.need(OtherScript)) and listen to it (this.own(...)).
    protected override onStart(): void {
    }

    // Every frame of the game, after onStart.
    override update(elapsed: number): void {
    }

    // The game is over for this script (Stop, or its entity was removed).
    protected override onStop(): void {
    }

    // To draw helpers in the Scene view, write onDrawGizmos(gizmos: GizmoHelper) or onDrawGizmosSelected: games leave them out.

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

