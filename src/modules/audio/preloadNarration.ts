// Downloads narration clips in the background so they play instantly when a
// page is reached. Each clip is kept in memory as a blob URL; until (or unless)
// a download finishes, playback falls back to the original URL.

const preloaded = new Map<string, string>();
const pending = new Set<string>();

const preloadOne = async (src: string): Promise<void> => {
  if (preloaded.has(src) || pending.has(src)) return;
  pending.add(src);
  try {
    const res = await fetch(src);
    if (!res.ok) return;
    const blob = await res.blob();
    preloaded.set(src, URL.createObjectURL(blob));
  } catch {
    // Network or CORS failure (e.g. custom external URL): use the original URL
  } finally {
    pending.delete(src);
  }
};

export const preloadNarration = (srcs: (string | undefined)[]): void => {
  const unique = [...new Set(srcs.filter((s): s is string => !!s))];
  unique.forEach((src) => {
    preloadOne(src);
  });
};

export const resolveNarrationSrc = (src: string): string =>
  preloaded.get(src) ?? src;
