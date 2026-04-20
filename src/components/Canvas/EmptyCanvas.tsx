import { Suspense, lazy, useState } from 'react';
import { Button } from 'antd';
import { FileAddOutlined, AppstoreOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { useEditor } from '../../context/EditorContext';

const TemplatePickerModal = lazy(() =>
  import('../Templates').then((m) => ({ default: m.TemplatePickerModal })),
);
const LoadDraftsModal = lazy(() => import('../Export/LoadDraftsModal'));

export function EmptyCanvas() {
  const { newsletter, loadNewsletter } = useEditor();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);

  // "Start from scratch" = just dismiss the start screen, keep the default
  // header + footer scaffold. Flip isFresh off by reloading the current
  // newsletter with the flag cleared.
  const startFromScratch = () => {
    loadNewsletter({ ...newsletter, isFresh: false });
  };

  return (
    <div className="empty-canvas">
      <div className="empty-canvas__inner">
        <h1 className="empty-canvas__title">Let's build an email</h1>
        <p className="empty-canvas__subtitle">Start with a blank canvas or pick a template.</p>

        <div className="empty-canvas__cards">
          <button
            type="button"
            className="empty-canvas__card"
            onClick={startFromScratch}
          >
            <FileAddOutlined className="empty-canvas__icon" />
            <div className="empty-canvas__card-title">Start from scratch</div>
            <div className="empty-canvas__card-desc">
              Header + footer only. Build block by block.
            </div>
          </button>

          <button
            type="button"
            className="empty-canvas__card empty-canvas__card--primary"
            onClick={() => setPickerOpen(true)}
          >
            <AppstoreOutlined className="empty-canvas__icon" />
            <div className="empty-canvas__card-title">Start from a template</div>
            <div className="empty-canvas__card-desc">
              Pick from feedback, tender, digest, announcement & more.
            </div>
          </button>
        </div>

        <div className="empty-canvas__footer">
          <Button
            type="link"
            size="small"
            icon={<FolderOpenOutlined />}
            onClick={() => setLoadOpen(true)}
          >
            Or open a saved draft
          </Button>
        </div>
      </div>

      <Suspense fallback={null}>
        {pickerOpen && (
          <TemplatePickerModal open onClose={() => setPickerOpen(false)} />
        )}
        {loadOpen && (
          <LoadDraftsModal
            open
            onClose={() => setLoadOpen(false)}
            onLoad={(n) => {
              loadNewsletter(n);
              setLoadOpen(false);
            }}
          />
        )}
      </Suspense>
    </div>
  );
}
