import type { PhotoSlot } from "./TripInspection";

/** A photo on screen: the inspection's photo (URLs once processed) or the local preview of a photo just taken. */
export type AttachedPhoto = {
  slot: PhotoSlot;
  imageId: string;
  /** Best URL to show: Media's medium variant, else the local preview, else null (processing). */
  url: string | null;
};
