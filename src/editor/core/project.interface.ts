/**
 * @description Defines the structure for a project object used within the editor.
 * This interface ensures that any project object conforms to a standard set of properties
 * required for editor operations, such as identification, scene context, and configuration.
 */
export interface IProject {
  /** Unique identifier for the project. */
  id: string;
  /** The name of the scene associated with this project. */
  scene: string;
  /** Optional human-readable name for the project. */
  name?:string;
  /** Configuration settings for the project. */
  config: any;
}