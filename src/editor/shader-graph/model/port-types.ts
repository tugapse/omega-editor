import { PortType } from './graph-types';

/** Numbers in a value of each type (0 for textures). */
export function portSize(type: PortType): number {
  switch (type) {
    case 'float': return 1;
    case 'vec2': return 2;
    case 'vec3': return 3;
    case 'vec4': return 4;
    case 'texture':
    case 'cubemap': return 0;
  }
}

/** Whether a type is something to read from (a texture or a cubemap) and not numbers. */
export function isSampler(type: PortType | 'dynamic' | 'color'): boolean {
  return type === 'texture' || type === 'cubemap';
}

/** The number type of a size (1 to 4). */
export function typeOfSize(size: number): PortType {
  return (['float', 'vec2', 'vec3', 'vec4'] as const)[Math.min(Math.max(size, 1), 4) - 1]!;
}

/** The GLSL type of a port type. */
export function glslType(type: PortType): string {
  return type === 'texture' ? 'sampler2D' : type === 'cubemap' ? 'samplerCube' : type;
}

/** The wider of number types (float < vec2 < vec3 < vec4). */
export function widest(types: readonly PortType[]): PortType {
  return typeOfSize(Math.max(1, ...types.map(portSize)));
}

/** Whether a link may join an output of one type to an input of another. */
export function canConnect(from: PortType, to: PortType): boolean {
  return isSampler(from) || isSampler(to) ? from === to : true;
}

/**
 * A GLSL expression of one number type as another: a float spreads to every
 * component, a wider vector loses its last ones, a narrower one gets 0 (and
 * 1 for the alpha of a vec4).
 * @param expr The expression.
 * @param from Its type.
 * @param to The type wanted.
 * @returns The expression of type `to`.
 */
export function castExpr(expr: string, from: PortType, to: PortType): string {
  if (from === to || isSampler(to) || isSampler(from)) return expr;
  const a = portSize(from), b = portSize(to);
  if (a === 1) return `${to}(${expr})`;
  if (b === 1) return `(${expr}).x`;
  if (b < a) return `(${expr}).${'xyzw'.slice(0, b)}`;
  const fill = b === 4 ? (a === 3 ? ', 1.0' : a === 2 ? ', 0.0, 1.0' : '') : ', 0.0';
  return `${to}(${expr}${fill})`;
}

/** A GLSL float literal ("1.0", "-0.25"). */
export function floatLiteral(n: number): string {
  if (!Number.isFinite(n)) return '0.0';
  const text = String(n);
  return /[.eE]/.test(text) ? text : `${text}.0`;
}

/**
 * A GLSL literal of a number type, from the numbers kept for it (missing ones are 0).
 * @param type The type.
 * @param numbers Its numbers.
 */
export function literal(type: PortType, numbers: readonly number[]): string {
  const size = portSize(type);
  const parts = Array.from({ length: size }, (_, i) => floatLiteral(numbers[i] ?? 0));
  return size === 1 ? parts[0]! : `${type}(${parts.join(', ')})`;
}
