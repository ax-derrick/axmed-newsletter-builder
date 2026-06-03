import { Form, Input, Slider, Radio } from 'antd';
import type { VideoBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { detectVideoSource } from '../../utils/videoUtils';

export function VideoProps({ block }: { block: VideoBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<VideoBlock>) => updateBlock(block.id, u);

  const source = detectVideoSource(block.src);
  const detectionHelp =
    source?.type === 'youtube' ? '▶ YouTube detected — thumbnail auto-fetched for email' :
    source?.type === 'sharepoint' ? '▶ SharePoint detected — branded card in email (add thumbnail for image)' :
    block.src ? 'URL not recognised — paste a YouTube or SharePoint URL, or a SharePoint embed code' :
    undefined;
  const detectionStatus = source ? 'success' : block.src ? 'warning' : undefined;

  return (
    <Form layout="vertical" size="small">
      <Form.Item
        label="Video URL or embed code"
        help={detectionHelp}
        validateStatus={detectionStatus}
      >
        <Input.TextArea
          value={block.src}
          onChange={(e) => set({ src: e.target.value })}
          placeholder="YouTube URL, SharePoint URL, or <iframe> embed code"
          autoSize={{ minRows: 1, maxRows: 5 }}
        />
      </Form.Item>

      <Form.Item label="Title (optional)" help="Shown in the email card and as alt text">
        <Input
          value={block.title ?? ''}
          onChange={(e) => set({ title: e.target.value || undefined })}
          placeholder="e.g. eQMS v0 walkthrough"
        />
      </Form.Item>

      <Form.Item
        label="Thumbnail image URL (optional)"
        help="Overrides auto-fetch. Required for SharePoint to show an image instead of a card."
      >
        <Input
          value={block.thumbnailUrl ?? ''}
          onChange={(e) => set({ thumbnailUrl: e.target.value || undefined })}
          placeholder="https://…"
        />
      </Form.Item>

      <Form.Item label={`Width: ${block.width}%`}>
        <Slider min={10} max={100} value={block.width} onChange={(v) => set({ width: v })} />
      </Form.Item>

      <Form.Item label={`Height: ${block.height ?? 280}px`}>
        <Slider min={100} max={600} step={20} value={block.height ?? 280} onChange={(v) => set({ height: v })} />
      </Form.Item>

      <Form.Item label="Alignment">
        <Radio.Group value={block.align} onChange={(e) => set({ align: e.target.value })}>
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
}
