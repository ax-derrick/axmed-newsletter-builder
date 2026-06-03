import { describe, it, expect } from 'vitest';
import {
  detectVideo,
  detectSharePoint,
  extractUrlFromEmbed,
  detectVideoSource,
} from './videoUtils';

describe('detectVideo', () => {
  it('detects youtube.com/watch', () => {
    const r = detectVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(r?.type).toBe('youtube');
    expect(r?.videoId).toBe('dQw4w9WgXcQ');
    expect(r?.thumbnailSrc).toContain('dQw4w9WgXcQ');
    expect(r?.watchUrl).toContain('dQw4w9WgXcQ');
  });
  it('detects youtu.be short URL', () => {
    const r = detectVideo('https://youtu.be/dQw4w9WgXcQ');
    expect(r?.videoId).toBe('dQw4w9WgXcQ');
  });
  it('detects youtube shorts', () => {
    const r = detectVideo('https://www.youtube.com/shorts/dQw4w9WgXcQ');
    expect(r?.videoId).toBe('dQw4w9WgXcQ');
  });
  it('returns null for non-YouTube URL', () => {
    expect(detectVideo('https://example.com')).toBeNull();
  });
});

describe('detectSharePoint', () => {
  it('detects sharepoint.com URL', () => {
    const url = 'https://axmedrx1-my.sharepoint.com/personal/user/_layouts/15/stream.aspx?id=foo';
    const r = detectSharePoint(url);
    expect(r?.type).toBe('sharepoint');
    expect(r?.videoUrl).toBe(url);
  });
  it('detects microsoftstream.com URL', () => {
    const url = 'https://web.microsoftstream.com/video/abc123';
    const r = detectSharePoint(url);
    expect(r?.type).toBe('sharepoint');
  });
  it('returns null for unrelated URL', () => {
    expect(detectSharePoint('https://example.com')).toBeNull();
  });
});

describe('extractUrlFromEmbed', () => {
  it('extracts src from iframe embed code', () => {
    const embed = `<iframe src="https://axmedrx1-my.sharepoint.com/embed/foo" width="640" height="360" frameborder="0"></iframe>`;
    expect(extractUrlFromEmbed(embed)).toBe('https://axmedrx1-my.sharepoint.com/embed/foo');
  });
  it('returns null for a plain URL string', () => {
    expect(extractUrlFromEmbed('https://example.com')).toBeNull();
  });
  it('handles single-quoted src', () => {
    const embed = `<iframe src='https://example.com/video'></iframe>`;
    expect(extractUrlFromEmbed(embed)).toBe('https://example.com/video');
  });
});

describe('detectVideoSource', () => {
  it('detects YouTube from plain URL', () => {
    const r = detectVideoSource('https://youtu.be/dQw4w9WgXcQ');
    expect(r?.type).toBe('youtube');
  });
  it('detects SharePoint from plain URL', () => {
    const r = detectVideoSource('https://axmedrx1-my.sharepoint.com/embed/foo');
    expect(r?.type).toBe('sharepoint');
  });
  it('extracts URL from embed code then detects SharePoint', () => {
    const embed = `<iframe src="https://axmedrx1-my.sharepoint.com/embed/foo" width="640"></iframe>`;
    const r = detectVideoSource(embed);
    expect(r?.type).toBe('sharepoint');
    expect((r as { videoUrl: string }).videoUrl).toBe('https://axmedrx1-my.sharepoint.com/embed/foo');
  });
  it('returns null for unrecognised input', () => {
    expect(detectVideoSource('https://example.com')).toBeNull();
  });
  it('extracts URL from YouTube iframe embed code then detects YouTube', () => {
    const embed = `<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0" width="560" height="315"></iframe>`;
    const r = detectVideoSource(embed);
    expect(r?.type).toBe('youtube');
    if (r?.type === 'youtube') {
      expect(r.videoId).toBe('dQw4w9WgXcQ');
    }
  });
});
