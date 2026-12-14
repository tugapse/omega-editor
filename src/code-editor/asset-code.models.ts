// --- Request Schemas ---

/**
 * Represents the payload for creating a new code file.
 * @property {string} path - The desired path for the new file.
 * @property {string} template - The template to use for the new file content.
 */
export interface CreateFileRequest {
  path: string;
  template: string;
}

/**
 * Represents the payload for updating the content of an existing code file.
 * @property {string} path - The path of the file to update.
 * @property {string} content - The new content to set for the file.
 */
export interface UpdateFileContentRequest {
  path:string;
  content: string;
}

// --- Response & Utility Schemas ---

/**
 * Represents a node within the workspace structure (file or directory).
 * @property {string} name - The name of the node (file or directory).
 * @property {string} relativePath - The path of the node relative to the workspace root.
 * @property {boolean} isDirectory - Indicates whether this node represents a directory.
 * @property {WorkspaceNode[]} [children] - An optional array of child nodes if the node is a directory.
 */
export interface WorkspaceNode {
  name: string;
  relativePath: string;
  isDirectory: boolean;
  children?: WorkspaceNode[];
}

/**
 * Represents the result of reading the content of a file.
 * @property {string} path - The path of the file that was read.
 * @property {string} content - The content read from the file.
 * @property {string} language - The detected language of the file content.
 */
export interface FileContentResult {
  path: string;
  content: string;
  language: string;
}

/**
 * Represents a single compilation error.
 * @property {string} text - A descriptive message detailing the error.
 */
export interface CompileError {
  text: string;
}

/**
 * Represents the overall result of a compilation process.
 * @property {boolean} success - True if the compilation succeeded, false otherwise.
 * @property {string} message - A summary message regarding the compilation outcome.
 * @property {string | null} code - The compiled code output, or null if compilation failed.
 * @property {CompileError[] | null} [errors] - An array of specific compilation errors, or null if successful.
 */
export interface CompileResult {
  success: boolean;
  message: string;
  code: string | null;
  errors: CompileError[] | null;
}