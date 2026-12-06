import "fake-indexeddb/auto";
import { File } from "node:buffer";
import { describe, expect, it } from "vitest";
import { deleteGalleryVideo, importGalleryVideo, listGalleryVideos, validateGalleryFile } from "./gallery-videos";

describe("Vidéos personnelles de la galerie", () => {
  it("refuses non-video files and empty videos", () => {
    expect(validateGalleryFile({ name: "photo.jpg", type: "image/jpeg", size: 100 })).not.toBeNull();
    expect(validateGalleryFile({ name: "vide.mp4", type: "video/mp4", size: 0 })).not.toBeNull();
    expect(validateGalleryFile({ name: "episode.mp4", type: "", size: 100 })).toBeNull();
  });
  it("persists the actual video and reads it back for its anime, then deletes it", async () => {
    const file = new File(["video-bytes"], "episode.mp4", { type: "video/mp4" });
    const imported = await importGalleryVideo(file as globalThis.File, 21);
    const stored = (await listGalleryVideos(21)).find((v) => v.id === imported.id);
    expect(stored?.title).toBe("episode.mp4");
    expect(await stored?.file.text()).toBe("video-bytes");
    expect((await listGalleryVideos(552)).some((v) => v.id === imported.id)).toBe(false);
    expect((await listGalleryVideos(null)).some((v) => v.id === imported.id)).toBe(true);
    await deleteGalleryVideo(imported.id);
    expect((await listGalleryVideos(null)).some((v) => v.id === imported.id)).toBe(false);
  });
});