import type { SmartTableBlock } from '../../types/blocks';

export function SmartTableBlockEditor({ block }: { block: SmartTableBlock }) {
  return (
    <div className="block-smart-table">
      <div className="block-smart-table__meta">
        📊 Dynamic table · data: <code>{block.dataSource}</code> · alias: <code>{block.itemAlias}</code>
      </div>
      <table className="block-smart-table__preview">
        <thead>
          <tr>
            {block.columns.map((c) => (
              <th key={c.id} style={{ background: block.headerBg, color: block.headerText }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {block.columns.map((c) => (
              <td key={c.id} className="block-smart-table__cell">
                <code>{c.variable}</code>
              </td>
            ))}
          </tr>
          <tr>
            <td colSpan={block.columns.length} className="block-smart-table__repeat">
              ↻ repeats once per item
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
