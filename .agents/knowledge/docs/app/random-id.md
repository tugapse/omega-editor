# Random ID Generator (`app/random-id.ts`)

This file provides a function to generate a random RFC 4122 version 4 UUID, ensuring compatibility across different execution environments.

## Look here to
- How to generate a UUID when `crypto.randomUUID()` is unavailable?
- Change the UUID version or variant bits in the generated ID.
- Ensure the UUID generation is robust across HTTP/HTTPS contexts.

## Not here
- Logic for consuming or storing the generated ID is not present in this file.

## How it works
### Generating a UUID
1. Check if `crypto.randomUUID` is a function. If true, call `crypto.randomUUID()` and return the result.
2. If `crypto.randomUUID` is not available, generate 16 random bytes using `crypto.getRandomValues(new Uint8Array(16))`.
3. Manually set the version bits: `bytes[6]` is modified to enforce version 4 (`0x40`).
4. Manually set the variant bits: `bytes[8]` is modified to enforce RFC 4122 variant (`0x80`).
5. Convert the 16 bytes into a hexadecimal string.
6. Format the hex string into the standard UUID structure (8-4-4-4-12).

## Changing it
### Changing the UUID Version/Variant
1. Modify the bitwise operations on `bytes[6]` and `bytes[8]` within `randomId()` to enforce a different UUID version or variant.

## Contracts & pitfalls
- The function assumes `crypto` object is available in the execution environment.
- If `crypto.randomUUID` is present, it is relied upon for standard UUID generation.
- If falling back to `crypto.getRandomValues`, the specific bit manipulations (`0x40` and `0x80`) must be maintained to guarantee RFC 4122 compliance.

## Configuration
No configuration.
