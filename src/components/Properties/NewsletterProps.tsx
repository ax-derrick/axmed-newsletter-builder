import { Form, Input, Button, Dropdown, Tag } from 'antd';
import type { MenuProps, InputRef } from 'antd';
import { ThunderboltOutlined } from '@ant-design/icons';
import { useRef } from 'react';
import { useEditor } from '../../context/EditorContext';
import { DEFAULT_VARIABLES } from '../../data/variableCatalog';
import { resolveTemplateString, resolveVariablesInHtml } from '../../utils/blockRenderers/variablePills';

const MOBILE_SUBJECT_LIMIT = 41;
const DESKTOP_SUBJECT_LIMIT = 70;

function formatToken(key: string, defaultValue?: string): string {
  return defaultValue ? `{{ ${key} | default:"${defaultValue}" }}` : `{{ ${key} }}`;
}

function stripHtml(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent ?? '';
}

function renderInboxText(raw: string, data: Record<string, unknown>): string {
  const withPills = resolveVariablesInHtml(raw, data);
  const withRaw = resolveTemplateString(withPills, data);
  return stripHtml(withRaw);
}

function buildVariableMenu(onPick: (token: string) => void): MenuProps {
  const byCat: Record<string, typeof DEFAULT_VARIABLES> = {};
  DEFAULT_VARIABLES.forEach((v) => {
    (byCat[v.category] ||= []).push(v);
  });
  const items: MenuProps['items'] = Object.entries(byCat).map(([cat, vars]) => ({
    key: cat,
    label: cat,
    type: 'group',
    children: vars.map((v) => ({
      key: v.key,
      label: (
        <span>
          <span style={{ fontWeight: 'var(--font-weight-semibold)' }}>{v.label}</span>
          <span style={{ color: 'var(--color-text-tertiary)', marginLeft: 8, fontSize: 'var(--font-size-11)' }}>
            {v.key}
          </span>
        </span>
      ),
    })),
  }));
  return {
    items,
    onClick: ({ key }) => {
      const v = DEFAULT_VARIABLES.find((x) => x.key === key);
      if (v) onPick(formatToken(v.key, v.defaultValue));
    },
  };
}

function SubjectLengthHint({ len }: { len: number }) {
  if (len === 0) return null;
  if (len > DESKTOP_SUBJECT_LIMIT) {
    return <Tag color="error">Desktop cuts at {DESKTOP_SUBJECT_LIMIT}</Tag>;
  }
  if (len > MOBILE_SUBJECT_LIMIT) {
    return <Tag color="warning">Mobile cuts at {MOBILE_SUBJECT_LIMIT}</Tag>;
  }
  return <Tag color="success">Fits mobile (≤{MOBILE_SUBJECT_LIMIT})</Tag>;
}

type TextAreaNative = {
  resizableTextArea?: { textArea: HTMLTextAreaElement };
};

function insertAtCursor<T extends InputRef | TextAreaNative>(
  ref: React.RefObject<T | null>,
  currentValue: string,
  update: (v: string) => void,
  kind: 'input' | 'textarea',
) {
  return (token: string) => {
    const native =
      kind === 'input'
        ? ((ref.current as InputRef | null)?.input as HTMLInputElement | null)
        : ((ref.current as TextAreaNative | null)?.resizableTextArea?.textArea ?? null);
    if (!native) {
      update(currentValue + token);
      return;
    }
    const start = native.selectionStart ?? currentValue.length;
    const end = native.selectionEnd ?? currentValue.length;
    const next = currentValue.slice(0, start) + token + currentValue.slice(end);
    update(next);
    requestAnimationFrame(() => {
      native.focus();
      const pos = start + token.length;
      native.setSelectionRange(pos, pos);
    });
  };
}

export function NewsletterProps() {
  const { newsletter, setName, setSubject, setPreheader } = useEditor();
  const subjectRef = useRef<InputRef | null>(null);
  const preheaderRef = useRef<TextAreaNative | null>(null);

  const insertInSubject = insertAtCursor(subjectRef, newsletter.subject, setSubject, 'input');
  const insertInPreheader = insertAtCursor(preheaderRef, newsletter.preheader, setPreheader, 'textarea');

  const subjectPreview = renderInboxText(newsletter.subject, newsletter.sampleData);
  const preheaderPreview = renderInboxText(newsletter.preheader, newsletter.sampleData);

  return (
    <Form layout="vertical" size="small" style={{ padding: 16 }}>
      <div className="inbox-preview">
        <div className="inbox-preview__label">Inbox preview</div>
        <div className="inbox-preview__card">
          <div className="inbox-preview__avatar">A</div>
          <div className="inbox-preview__meta">
            <div className="inbox-preview__row">
              <span className="inbox-preview__sender">Axmed</span>
              <span className="inbox-preview__time">Now</span>
            </div>
            <div className="inbox-preview__subject">
              {subjectPreview || <span className="inbox-preview__placeholder">(no subject)</span>}
            </div>
            <div className="inbox-preview__preheader">
              {preheaderPreview || <span className="inbox-preview__placeholder">Preheader will appear here…</span>}
            </div>
          </div>
        </div>
      </div>

      <Form.Item label="Email name" help="Internal label — not sent to recipients">
        <Input value={newsletter.name} onChange={(e) => setName(e.target.value)} />
      </Form.Item>

      <Form.Item
        label={
          <div className="field-label-row">
            <span>Subject line</span>
            <Dropdown menu={buildVariableMenu(insertInSubject)} trigger={['click']}>
              <Button size="small" type="text" icon={<ThunderboltOutlined />}>
                Variable
              </Button>
            </Dropdown>
          </div>
        }
      >
        <Input
          ref={subjectRef}
          value={newsletter.subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={100}
          showCount
          placeholder="e.g. Your weekly Axmed digest"
        />
        <div style={{ marginTop: 6 }}>
          <SubjectLengthHint len={newsletter.subject.length} />
        </div>
      </Form.Item>

      <Form.Item
        label={
          <div className="field-label-row">
            <span>Preheader (inbox preview)</span>
            <Dropdown menu={buildVariableMenu(insertInPreheader)} trigger={['click']}>
              <Button size="small" type="text" icon={<ThunderboltOutlined />}>
                Variable
              </Button>
            </Dropdown>
          </div>
        }
      >
        <Input.TextArea
          ref={preheaderRef as never}
          value={newsletter.preheader}
          onChange={(e) => setPreheader(e.target.value)}
          maxLength={100}
          showCount
          rows={2}
        />
      </Form.Item>
    </Form>
  );
}
