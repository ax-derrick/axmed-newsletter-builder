import { Form, Input, Slider, Radio } from 'antd';
import type { ImageBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { PRESET_IMAGES } from '../../data/presetImages';

export function ImageProps({ block }: { block: ImageBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<ImageBlock>) => updateBlock(block.id, u);
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Presets">
        <div className="image-presets">
          {PRESET_IMAGES.map((p) => {
            const active = block.src === p.src;
            return (
              <button
                key={p.id}
                type="button"
                title={p.label}
                aria-label={`Use preset: ${p.label}`}
                aria-pressed={active}
                onClick={() => set({ src: p.src, alt: block.alt || p.label })}
                className={`image-presets__item${active ? ' image-presets__item--active' : ''}`}
              >
                <img src={p.src} alt="" loading="lazy" />
              </button>
            );
          })}
        </div>
      </Form.Item>
      <Form.Item label="Image URL"><Input value={block.src} onChange={(e) => set({ src: e.target.value })} /></Form.Item>
      <Form.Item label="Alt text"><Input value={block.alt} onChange={(e) => set({ alt: e.target.value })} /></Form.Item>
      <Form.Item label={`Width: ${block.width}%`}>
        <Slider min={10} max={100} value={block.width} onChange={(v) => set({ width: v })} />
      </Form.Item>
      <Form.Item label="Alignment">
        <Radio.Group value={block.align} onChange={(e) => set({ align: e.target.value })}>
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item label="Link URL (optional)"><Input value={block.linkUrl ?? ''} onChange={(e) => set({ linkUrl: e.target.value })} /></Form.Item>
    </Form>
  );
}
