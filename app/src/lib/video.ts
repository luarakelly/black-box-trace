/**
 * The embeddable player address for a YouTube link (watch, youtu.be, shorts or embed), or undefined for
 * anything else. Uses youtube-nocookie.com, so nothing is stored until the visitor presses play, and
 * starts playing at once, because it is only loaded after that press.
 */
export function youtubeEmbedUrl(link: string): string | undefined {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^www\.|^m\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1);
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const match = url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/);
      id = match ? match[1] : null;
    }
  }
  if (!id || !/^[\w-]{6,}$/.test(id)) return undefined;
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
}
