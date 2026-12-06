import { openDB, type DBSchema } from "idb";

export interface GalleryVideo {
  id: string;
  animeId: number | null;
  title: string;
  file: Blob;
  createdAt: number;
}

interface GalleryDatabase extends DBSchema {
  videos: { key: string; value: GalleryVideo };
}

function database() {
  return openDB<GalleryDatabase>("anime-vf-gallery", 1, {
    upgrade(db) {
      db.createObjectStore("videos", { keyPath: "id" });
    },
  });
}

export function validateGalleryFile(file: Pick<File, "name" | "type" | "size">): string | null {
  if (file.size === 0) return "Cette vidéo est vide.";
  if (!file.type.startsWith("video/") && !(file.type === "" && /\.(mp4|m4v|mov|webm|ogv)$/i.test(file.name))) {
    return "Choisissez un fichier vidéo depuis votre galerie.";
  }
  return null;
}

export async function importGalleryVideo(file: File, animeId: number | null): Promise<GalleryVideo> {
  const error = validateGalleryFile(file);
  if (error) throw new Error(error);
  const video: GalleryVideo = {
    id: crypto.randomUUID(),
    animeId,
    title: file.name,
    file,
    createdAt: Date.now(),
  };
  const db = await database();
  try {
    await db.put("videos", video);
    return video;
  } finally {
    db.close();
  }
}

export async function listGalleryVideos(animeId: number | null): Promise<GalleryVideo[]> {
  const db = await database();
  try {
    const videos = await db.getAll("videos");
    return videos.filter((v) => animeId === null || v.animeId === animeId)
      .sort((a, b) => b.createdAt - a.createdAt);
  } finally {
    db.close();
  }
}

export async function deleteGalleryVideo(id: string): Promise<void> {
  const db = await database();
  try {
    await db.delete("videos", id);
  } finally {
    db.close();
  }
}