import { Alert, Tag, Button, Empty } from 'antd';
import {
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useMemo } from 'react';
import { useEditor } from '../../context/EditorContext';
import { checkAccessibility, type IssueSeverity } from '../../utils/a11yChecker';

const SEVERITY_CONFIG: Record<
  IssueSeverity,
  { color: string; icon: React.ReactNode; label: string }
> = {
  error: { color: '#ef4444', icon: <CloseCircleOutlined />, label: 'Error' },
  warning: { color: '#f59e0b', icon: <WarningOutlined />, label: 'Warning' },
  info: { color: '#3b82f6', icon: <InfoCircleOutlined />, label: 'Info' },
};

export function AccessibilityPanel() {
  const { newsletter, selectBlock } = useEditor();
  const issues = useMemo(() => checkAccessibility(newsletter), [newsletter]);

  const counts = {
    error: issues.filter((i) => i.severity === 'error').length,
    warning: issues.filter((i) => i.severity === 'warning').length,
    info: issues.filter((i) => i.severity === 'info').length,
  };

  if (issues.length === 0) {
    return (
      <div style={{ padding: 16 }}>
        <Empty
          image={<CheckCircleOutlined style={{ fontSize: 48, color: '#10b981' }} />}
          description={
            <span style={{ color: '#10b981', fontWeight: 600 }}>
              All accessibility checks passed!
            </span>
          }
          styles={{ image: { marginBottom: 12 } }}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {counts.error > 0 && (
          <Tag color="red">
            {counts.error} error{counts.error > 1 ? 's' : ''}
          </Tag>
        )}
        {counts.warning > 0 && (
          <Tag color="orange">
            {counts.warning} warning{counts.warning > 1 ? 's' : ''}
          </Tag>
        )}
        {counts.info > 0 && <Tag color="blue">{counts.info} info</Tag>}
      </div>
      {issues.map((issue) => {
        const cfg = SEVERITY_CONFIG[issue.severity];
        return (
          <Alert
            key={issue.id}
            type={issue.severity}
            showIcon
            icon={cfg.icon}
            message={issue.message}
            action={
              issue.blockId ? (
                <Button
                  size="small"
                  type="link"
                  onClick={() => selectBlock(issue.blockId!)}
                >
                  Jump to block
                </Button>
              ) : null
            }
            style={{ marginBottom: 8, borderColor: cfg.color }}
          />
        );
      })}
    </div>
  );
}
