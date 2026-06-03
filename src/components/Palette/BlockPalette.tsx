import { Collapse } from 'antd';
import {
  FontSizeOutlined,
  PictureOutlined,
  LinkOutlined,
  ColumnWidthOutlined,
  LineOutlined,
  ColumnHeightOutlined,
  BranchesOutlined,
  TableOutlined,
  RetweetOutlined,
  CodeOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import { PaletteItem } from './PaletteItem';

export function BlockPalette() {
  return (
    <div className="palette">
      <Collapse
        defaultActiveKey={['content', 'layout']}
        ghost
        items={[
          {
            key: 'content',
            label: 'Content',
            children: (
              <div className="palette__grid">
                <PaletteItem blockType="text" icon={<FontSizeOutlined />} label="Text" />
                <PaletteItem blockType="image" icon={<PictureOutlined />} label="Image" />
                <PaletteItem blockType="video" icon={<PlayCircleOutlined />} label="Video" />
                <PaletteItem blockType="button" icon={<LinkOutlined />} label="Button" />
              </div>
            ),
          },
          {
            key: 'layout',
            label: 'Layout',
            children: (
              <div className="palette__grid">
                <PaletteItem blockType="columns" icon={<ColumnWidthOutlined />} label="Columns" />
                <PaletteItem blockType="divider" icon={<LineOutlined />} label="Divider" />
                <PaletteItem blockType="spacer" icon={<ColumnHeightOutlined />} label="Spacer" />
              </div>
            ),
          },
          {
            key: 'dynamic',
            label: 'Dynamic',
            children: (
              <div className="palette__grid">
                <PaletteItem blockType="conditional" icon={<BranchesOutlined />} label="If/Else" />
                <PaletteItem blockType="smart-table" icon={<TableOutlined />} label="Smart Table" />
                <PaletteItem blockType="repeater" icon={<RetweetOutlined />} label="Repeater" />
                <PaletteItem blockType="html" icon={<CodeOutlined />} label="HTML" />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
