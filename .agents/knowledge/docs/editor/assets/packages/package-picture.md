# PackagePicture (`src/editor/assets/packages/package-picture.ts`)

This file defines the logic for determining and generating a representative visual thumbnail for a software package based on its constituent files.

## Look here to
- determine which file in a package should be used as the package picture source
- implement the logic for resizing and drawing an image onto a fixed-size canvas for the package picture
- find the maximum allowed size for an image file used in package picture selection
- understand the priority order for selecting a package picture source

## Not here
- The definition of `FileEntry` or `AssetTree` used for file inspection ([../explorer/asset-paths.md](/editor/assets/packages/package-picture.md) and [../explorer/asset-tree.md](/editor/assets/packages/package-picture.md)).
- The actual image processing implementation details beyond the canvas drawing logic.

## How it works
### Determining Package Picture Source
1. `PackagePicture.source` receives an array of `FileEntry` objects belonging to a package.
2. It filters these files to find those that are either images under `MAX_IMAGE_BYTES` (and not `.hdr` files) or files that have a `thumbnailAt` property and are recognized by `AssetTree.hasPicture`.
3. It iterates through the predefined `ORDER` array (`['prefab', 'scene', 'shadergraph', 'image']`).
4. The first file found in the filtered list matching the type in `ORDER` is returned; otherwise, `null` is returned.

### Generating the Picture Blob
1. `PackagePicture.draw` accepts a `Blob` representing the source image.
2. It converts the `Blob` to an `ImageBitmap` using `createImageBitmap`.
3. A canvas of fixed dimensions (`WIDTH` x `HEIGHT`) is created.
4. The scaling factor is calculated to fit the bitmap within the canvas while maintaining aspect ratio, centering the result.
5. The `ImageBitmap` is drawn onto the canvas context.
6. The bitmap is closed, and the canvas is converted to a `Blob` using the 'image/webp' format at 85% quality.

## Changing it
### Changing the Picture Selection Priority
1. Modify the `ORDER` array to change the sequence in which file types are checked for the package picture source.
2. If a new file type needs to be considered, add it to `ORDER` and ensure the filtering logic in `PackagePicture.source` supports it.

### Adjusting Image Size Limits
1. Change the `MAX_IMAGE_BYTES` constant to enforce a different maximum file size for images considered for the picture.

## Contracts & pitfalls
- `PackagePicture.source` relies on `AssetTree.hasPicture(f)` being accurate for determining if a file has a thumbnail.
- `PackagePicture.draw` assumes the input `Blob` is a valid image format that `createImageBitmap` can process.
- The output image format is strictly 'image/webp' with a quality of 0.85.
- The canvas drawing logic centers the image, potentially cropping it if the aspect ratios do not match the fixed `WIDTH` (320) and `HEIGHT` (180).

## Configuration
No configuration.
