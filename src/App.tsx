import { ConfigProvider } from 'antd';
import { EditorProvider } from './context/EditorContext';
import Header from './components/Layout/Header';
import { EditorCanvas } from './components/Canvas';
import './index.css';

function App() {
  return (
    <EditorProvider>
      <ConfigProvider>
        <div className="app">
          <Header />
          <main className="app__main">
            <aside className="app__palette">
              {/* BlockPalette added in Task 16 */}
              <div style={{ padding: 16, color: '#999' }}>Palette (coming next task)</div>
            </aside>
            <section className="app__canvas">
              <EditorCanvas />
            </section>
            <aside className="app__properties">
              {/* PropertiesPanel added in Task 18 */}
              <div style={{ padding: 16, color: '#999' }}>Properties</div>
            </aside>
          </main>
        </div>
      </ConfigProvider>
    </EditorProvider>
  );
}

export default App;
