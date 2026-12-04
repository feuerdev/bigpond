import type { Photo } from "../../pipeline/inat.ts";

export type PhotoSize = "small" | "medium" | "large";
export const photoWidths: Record<PhotoSize, number> = { small: 240, medium: 500, large: 1024 };

export function photoUrl(photo: Photo, size: PhotoSize): string {
  return photo.url.replace(/\/(square|small|medium|large|original)\.(\w+)$/, `/${size}.$2`);
}

export function photoSrcset(photo: Photo, sizes: PhotoSize[]): string {
  return sizes.map((size) => `${photoUrl(photo, size)} ${photoWidths[size]}w`).join(", ");
}
