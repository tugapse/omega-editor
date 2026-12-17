/**
 * @class InspectorMapData
 * @description Holds configuration data related to how an inspector panel should behave for a specific element.
 */
export class InspectorMapData {
  /**
   * @type {string[]}
   * @description A list of keys that should be blocked or ignored during inspection.
   */
  blckedKeys = [];
  /**
   * @type {string}
   * @description The target class name this data applies to.
   */
  targetClassName = "";
  /**
   * @type {{ key: string, inpectorType: string }[]}
   * @description An array defining the properties to be displayed in the inspector, mapping a key to its display type.
   */
  properties: { key: string, inpectorType: string }[] = [];
}