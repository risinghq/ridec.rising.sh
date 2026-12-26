import type { ImageMetadata } from "astro";
import type { Talk } from "./talks";

const files = import.meta.glob<{ default: ImageMetadata }>("/src/assets/posters/*.webp", {
  eager: true,
});

export function posterOf(talk: Talk): ImageMetadata {
  return files[`/src/assets/posters/${talk.id}.webp`].default;
}
