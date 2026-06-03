import { Modal, Button, Segmented, Select, message, Alert, Tooltip } from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { useState, useMemo } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';
import { toHubSpot, toSendGrid, toMailChimp } from '../../utils/exportTransformers';
import { scanExportWarnings, scanMailChimpWarnings } from '../../utils/exportWarnings';
import { buildAgentPrompt, type AgentPlatform } from '../../utils/agentPromptBuilder';

type ExportTab = 'standalone' | 'hubspot' | 'sendgrid' | 'mailchimp' | 'agent';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightHtml(html: string): string {
  let out = escapeHtml(html);

  out = out.replace(
    /(\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\})/g,
    '<span class="tok-var">$1</span>',
  );

  out = out.replace(
    /(&lt;!--[\s\S]*?--&gt;)/g,
    '<span class="tok-comment">$1</span>',
  );

  out = out.replace(
    /(&lt;\/?)([a-zA-Z][\w:-]*)([\s\S]*?)(\/?&gt;)/g,
    (_m, open, tag, attrs, close) => {
      const attrHighlighted = attrs.replace(
        /([a-zA-Z_:][\w:-]*)(=)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g,
        '<span class="tok-attr">$1</span><span class="tok-punct">$2</span><span class="tok-str">$3</span>',
      );
      return `<span class="tok-punct">${open}</span><span class="tok-tag">${tag}</span>${attrHighlighted}<span class="tok-punct">${close}</span>`;
    },
  );

  return out;
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const { newsletter } = useEditor();
  const [tab, setTab] = useState<ExportTab>('standalone');
  const [agentPlatform, setAgentPlatform] = useState<AgentPlatform>('hubspot');

  const standaloneHubl = useMemo(
    () => generateEmailHtml(newsletter, 'hubl'),
    [newsletter],
  );
  const standaloneHb = useMemo(
    () => generateEmailHtml(newsletter, 'handlebars'),
    [newsletter],
  );
  const standaloneMailchimp = useMemo(
    () => generateEmailHtml(newsletter, 'mailchimp'),
    [newsletter],
  );

  const outputs = useMemo(() => {
    const hubspotHtml = toHubSpot(standaloneHubl);
    const sendgridHtml = toSendGrid(standaloneHb);
    const mailchimpHtml = toMailChimp(standaloneMailchimp);
    return {
      standalone: standaloneHubl,
      hubspot: hubspotHtml,
      sendgrid: sendgridHtml,
      mailchimp: mailchimpHtml,
      agent: buildAgentPrompt(
        agentPlatform === 'hubspot' ? hubspotHtml : sendgridHtml,
        agentPlatform,
      ),
    };
  }, [standaloneHubl, standaloneHb, standaloneMailchimp, agentPlatform]);

  const html = outputs[tab];
  const highlighted = useMemo(() => highlightHtml(html), [html]);
  const lines = useMemo(() => html.split('\n').length, [html]);
  const sizeKB = useMemo(() => new Blob([html]).size / 1024, [html]);

  const warnings = useMemo(() => {
    if (tab === 'standalone' || tab === 'agent') return [];
    const meta = { subject: newsletter.subject, preheader: newsletter.preheader };
    if (tab === 'mailchimp') return scanMailChimpWarnings(newsletter.blocks, meta);
    return scanExportWarnings(newsletter.blocks, meta);
  }, [newsletter.blocks, newsletter.subject, newsletter.preheader, tab]);

  async function copy() {
    await navigator.clipboard.writeText(html);
    message.success('HTML copied to clipboard');
  }

  function download() {
    const isAgent = tab === 'agent';
    const mime = isAgent ? 'text/markdown;charset=utf-8' : 'text/html;charset=utf-8';
    const ext = isAgent ? 'md' : 'html';
    const blob = new Blob([html], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${newsletter.name || 'email'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Export HTML"
      width={820}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            {tab === 'agent' && (
              <Select
                size="middle"
                value={agentPlatform}
                onChange={(v) => setAgentPlatform(v as AgentPlatform)}
                style={{ width: 180 }}
                options={[
                  { label: 'Target: HubSpot', value: 'hubspot' },
                  { label: 'Target: SendGrid', value: 'sendgrid' },
                ]}
              />
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={copy}>Copy</Button>
            <Button type="primary" onClick={download}>
              Download .{tab === 'agent' ? 'md' : 'html'}
            </Button>
          </div>
        </div>
      }
    >
      <div style={{ marginBottom: 12 }}>
        <Segmented
          value={tab}
          onChange={(v) => setTab(v as ExportTab)}
          options={[
            { label: 'Standalone', value: 'standalone' },
            { label: 'HubSpot', value: 'hubspot' },
            { label: 'SendGrid', value: 'sendgrid' },
            { label: 'MailChimp', value: 'mailchimp' },
            { label: '🤖 AI Agent', value: 'agent' },
          ]}
        />
      </div>

      {tab === 'hubspot' && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 12, fontSize: 12 }}
          message="Paste this into a HubSpot Module"
          description={
            <span>
              HubSpot → Marketing → Email → Design Manager → <strong>New Custom Module</strong>.
              Don't paste into a full template — module fragments don't include <code>standard_header_includes</code>.
              Custom variables like <code>tender.*</code> and <code>digest.*</code> must be declared as Module fields or pre-rendered server-side.
            </span>
          }
        />
      )}

      {tab === 'mailchimp' && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 12, fontSize: 12 }}
          message="Paste into MailChimp → Campaigns → Email → Code your own"
          description={
            <span>
              Variables are converted to MailChimp merge tags (<code>*|FNAME|*</code>, <code>*|EMAIL|*</code>, etc.).
              Custom merge tags like <code>*|PRODUCT_TYPE|*</code> must be created in your audience first under{' '}
              <strong>Audience → Manage contacts → Settings → Audience fields and *|MERGE|* tags</strong>.
              Repeater and smart table blocks are not supported — check any warnings below.
            </span>
          }
        />
      )}

      {tab === 'standalone' && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 12, fontSize: 12 }}
          message="For browser preview or other platforms"
          description="This is the full HTML document with <head>, fonts, and <style> blocks. Most email clients strip these — use the HubSpot or SendGrid tab for production sends."
        />
      )}

      {tab === 'agent' && (
        <Alert
          type="success"
          showIcon
          style={{ marginBottom: 12, fontSize: 12 }}
          message="Paste into Cursor, Claude Code, or any AI coding agent"
          description="This output includes both a ready-made prompt and the exported HTML. The agent will guide you through creating HubSpot module fields (or SendGrid dynamic template data) for all custom variables."
        />
      )}

      {(newsletter.subject || newsletter.preheader) && (
        <div style={{ marginBottom: 12, padding: '10px 12px', background: '#fafafa', border: '1px solid #eee', borderRadius: 6, fontSize: 13 }}>
          {newsletter.subject && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: newsletter.preheader ? 6 : 0 }}>
              <span style={{ color: '#999', minWidth: 70 }}>Subject:</span>
              <span style={{ flex: 1, color: '#040b22' }}>{newsletter.subject}</span>
              <Tooltip title="Copy subject">
                <Button
                  size="small"
                  type="text"
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(newsletter.subject);
                    message.success('Subject copied');
                  }}
                />
              </Tooltip>
            </div>
          )}
          {newsletter.preheader && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#999', minWidth: 70 }}>Preheader:</span>
              <span style={{ flex: 1, color: '#040b22' }}>{newsletter.preheader}</span>
              <Tooltip title="Copy preheader">
                <Button
                  size="small"
                  type="text"
                  icon={<CopyOutlined />}
                  onClick={() => {
                    navigator.clipboard.writeText(newsletter.preheader);
                    message.success('Preheader copied');
                  }}
                />
              </Tooltip>
            </div>
          )}
        </div>
      )}

      {warnings.length > 0 && (
        <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {warnings.map((w, i) => (
            <Alert key={i} type="warning" showIcon message={w.message} style={{ fontSize: 13 }} />
          ))}
        </div>
      )}

      <div className="export-terminal">
        <div className="export-terminal__titlebar">
          <span className="export-terminal__dot export-terminal__dot--red" />
          <span className="export-terminal__dot export-terminal__dot--yellow" />
          <span className="export-terminal__dot export-terminal__dot--green" />
          <span className="export-terminal__title">
            {newsletter.name || 'email'}.html — {lines} lines
          </span>
        </div>
        <pre className="export-terminal__body">
          <code
            className="export-terminal__code"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12 }}>
          <span style={{ color: sizeKB > 80 ? '#ef4444' : '#999' }}>
            {sizeKB.toFixed(1)} KB {sizeKB > 80 ? '⚠️ Gmail may clip emails over 102KB' : ''}
          </span>
          <span style={{ color: '#999' }}>Target: under 80 KB</span>
        </div>
      </div>
    </Modal>
  );
}

export default ExportModal;
