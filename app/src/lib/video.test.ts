import { describe, expect, it } from "vitest";

import { youtubeEmbedUrl } from "./video";

const EMBED = "https://www.youtube-nocookie.com/embed/jREubOZPitI?autoplay=1&rel=0&playsinline=1";

describe("youtubeEmbedUrl", () => {
  it("turns every YouTube link form into the same embed address", () => {
    for (const link of [
      "https://www.youtube.com/watch?v=jREubOZPitI",
      "https://youtube.com/watch?v=jREubOZPitI&t=42s",
      "https://m.youtube.com/watch?v=jREubOZPitI",
      "https://youtu.be/jREubOZPitI",
      "https://www.youtube.com/shorts/jREubOZPitI",
      "https://www.youtube.com/embed/jREubOZPitI",
    ]) {
      expect(youtubeEmbedUrl(link)).toBe(EMBED);
    }
  });

  it("gives nothing for other links or a missing id", () => {
    for (const link of ["https://vimeo.com/123456", "https://www.youtube.com/watch", "not a url", "https://youtu.be/"]) {
      expect(youtubeEmbedUrl(link)).toBeUndefined();
    }
  });
});
