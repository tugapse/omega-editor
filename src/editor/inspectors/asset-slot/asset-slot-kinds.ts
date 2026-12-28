/** @fileoverview What an asset slot takes: which files, and the texts and icon it shows. */

/** A slot of images, of cubemaps, or of pictures of a whole sky (an .hdr, an image or a cubemap). */
export type AssetSlotKind = 'image' | 'cubemap' | 'sky';

interface SlotKind {
  files: RegExp;
  icon: string;
  titleKey: string;
  emptyKey: string;
  wrongKey: string;
}

export const ASSET_SLOT_KINDS: Readonly<Record<AssetSlotKind, SlotKind>> = {
  image: { files: /\.(png|jpe?g|webp)$/i, icon: 'fa-image', titleKey: 'title.image_slot', emptyKey: 'info.no_images', wrongKey: 'error.not_image' },
  cubemap: { files: /\.cubemap$/i, icon: 'fa-dice-d6', titleKey: 'title.cubemap_slot', emptyKey: 'info.no_cubemaps', wrongKey: 'error.not_cubemap' },
  sky: { files: /\.(hdr|png|jpe?g|webp|cubemap)$/i, icon: 'fa-panorama', titleKey: 'title.slot', emptyKey: 'info.no_pictures', wrongKey: 'error.not_picture' },
};

/** Whether a slot of a kind takes a file. */
export function slotTakes(kind: AssetSlotKind, file: { name: string }): boolean {
  return ASSET_SLOT_KINDS[kind].files.test(file.name);
}
