export interface VideoInfo {
  type: 'youtube';
  videoId: string;
  /** Max-res thumbnail — falls back to hqdefault in the renderer if it 404s */
  thumbnailSrc: string;
  embedSrc: string;
  watchUrl: string;
}

const YT_REGEX =
  /(?:youtube\.com\/(?:watch\?(?:[^&]*&)*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

export function detectVideo(url: string): VideoInfo | null {
  const yt = YT_REGEX.exec(url);
  if (yt) {
    const videoId = yt[1];
    return {
      type: 'youtube',
      videoId,
      thumbnailSrc: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      embedSrc: `https://www.youtube.com/embed/${videoId}?rel=0`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }
  return null;
}
