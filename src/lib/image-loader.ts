/**
 * next/image loader that serves pre-generated sizes from /public/images/photos
 * (<name>-480.jpg, <name>-960.jpg, <name>.jpg ≈1400px) instead of the built-in
 * optimizer, so sharp/libvips is never loaded. Swap for a CDN loader in production.
 */
const SIZES = [480, 960];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/images/photos/") || !src.endsWith(".jpg")) return src;
  const w = SIZES.find((s) => s >= width);
  return w ? src.replace(/\.jpg$/, `-${w}.jpg`) : src;
}
