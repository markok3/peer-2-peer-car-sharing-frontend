/** Backend `MessagePhotoResponse`: a photo in a message (a public Media image the sender uploaded). */
export type MessagePhoto = {
  imageId: string;
  /** PROCESSING until Media's answer reaches Messaging; REJECTED if Media could not use the file. */
  status: "PROCESSING" | "READY" | "REJECTED";
  /** Full image size in pixels; 0 until it is ready. */
  width: number;
  height: number;
  thumbnailUrl: string | null;
  smallUrl: string | null;
  mediumUrl: string | null;
  largeUrl: string | null;
};

/** A photo attached in the composer and uploaded: what a pending message shows until the API answers. */
export type AttachedPhoto = { imageId: string; previewUrl: string };

/**
 * A photo only moves forward (processing → ready or rejected). Answers can overtake each other (the push about my own
 * message may arrive before the API's answer to sending it), so an older "processing" never replaces what is known.
 */
export function keepKnownPhotos(known: MessagePhoto[] | undefined, incoming: MessagePhoto[]): MessagePhoto[] {
  if (!known?.length) {
    return incoming;
  }
  return incoming.map((photo) => {
    const before = known.find((each) => each.imageId === photo.imageId);
    return photo.status === "PROCESSING" && before && before.status !== "PROCESSING" ? before : photo;
  });
}
