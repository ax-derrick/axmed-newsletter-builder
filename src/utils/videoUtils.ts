export interface VideoInfo {
  type: 'youtube';
  videoId: string;
  thumbnailSrc: string;
  embedSrc: string;
  watchUrl: string;
}

export interface SharePointInfo {
  type: 'sharepoint';
  videoUrl: string;
  embedSrc: string;
}

export type VideoSource = VideoInfo | SharePointInfo;

const YT_REGEX =
  /(?:youtube\.com\/(?:watch\?(?:[^&]*&)*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

const SP_REGEX = /^https?:\/\/[^/]*(?:sharepoint\.com|microsoftstream\.com|teams\.microsoft\.com)/i;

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

export function detectSharePoint(url: string): SharePointInfo | null {
  if (SP_REGEX.test(url)) {
    return { type: 'sharepoint', videoUrl: url, embedSrc: url };
  }
  return null;
}

export function extractUrlFromEmbed(src: string): string | null {
  if (!src.trim().startsWith('<')) return null;
  const m = /\bsrc=["']([^"']+)["']/.exec(src);
  return m ? m[1] : null;
}

export function detectVideoSource(src: string): VideoSource | null {
  const url = extractUrlFromEmbed(src) ?? src;
  return detectVideo(url) ?? detectSharePoint(url);
}
