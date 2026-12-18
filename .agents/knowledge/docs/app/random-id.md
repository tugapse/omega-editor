# RandomId (`app/random-id.ts`)

This file provides a static utility class, `RandomId`, responsible for generating cryptographically secure, random RFC 4122 version 4 UUIDs.

## Look here to
- Generate a UUID when `crypto.randomUUID()` is unavailable in the execution environment.
- Ensure UUID generation works correctly in non-secure HTTP contexts.
- Implement a fallback mechanism for UUID creation using `crypto.getRandomValues()`.

## Not here
No related concepts are referenced in other files.

## How it works
### Generating a UUID
1. The `RandomId.create()` method first checks if `crypto.randomUUID` is a function.
2. If present, it calls `crypto.randomUUID()` directly and returns the result.
3. If `crypto.randomUUID` is not present, it initializes a 16-byte `Uint8Array` using `crypto.getRandomValues()`.
4. It then manually sets the version (bits 6 and 8) according to RFC 4122 requirements: `bytes[6]` is OR'd with `0x40` and `bytes[8]` is OR'd with `0x80`.
5. The byte array is converted to a hexadecimal string.
6. The string is formatted into the standard UUID structure (8-4-4-4-12) and returned.

## Changing it
### Changing the UUID format
1. Modify the slicing and formatting logic within `RandomId.create()` to alter the standard UUID structure.
2. Ensure the resulting string still adheres to the expected UUID length and character set if downstream consumers rely on that structure.

## Contracts & pitfalls
- The fallback mechanism relies on `crypto.getRandomValues` being available in the environment.
- The manual bit manipulation (`bytes[6] = ...` and `bytes[8] = ...`) strictly enforces RFC 4122 version 4 UUID requirements; altering these constants breaks the UUID standard.
- The output format is strictly `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`.

## Configuration
No configuration.
