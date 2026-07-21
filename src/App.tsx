import { useEffect, useRef, useState, useCallback } from 'react';
import { TopBar } from '@/components/Layout/TopBar';
import { StatusBar } from '@/components/Layout/StatusBar';
import { InputPanel } from '@/components/Editor/InputPanel';
import { MermaidCodeDisplay } from '@/components/Editor/MermaidCodeDisplay';
import { GraphCanvas } from '@/components/Canvas/GraphCanvas';
import { DirectoryTree } from '@/components/Properties/DirectoryTree';
import { PropertyPanel } from '@/components/Properties/PropertyPanel';
import { useAppStore } from '@/store/useAppStore';
import './App.css';

function App() {
  const { ui, setLeftPanelWidth, setRightPanelWidth } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', ui.theme);
    document.body.style.background = 'var(--bg-primary)';
  }, [ui.theme]);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      useAppStore.getState().toggleFullscreen();
    };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const rightWidth = ui.rightPanelOpen ? ui.rightPanelWidth : 0;
  const leftWidth = ui.leftPanelOpen ? ui.leftPanelWidth : 0;

  return (
    <div className="app-container">
      <TopBar />
      <div ref={containerRef} className="app-body">
        {/* Left Panel */}
        <div
          className={`panel-left ${!ui.leftPanelOpen ? 'collapsed' : ''}`}
          style={{ width: leftWidth }}
        >
          <InputPanel />
          <MermaidCodeDisplay />
        </div>

        {/* Left Resizer */}
        {ui.leftPanelOpen && (
          <div
            className="resizer"
            onMouseDown={(e) => {
              e.preventDefault();
              const startX = e.clientX;
              const startW = ui.leftPanelWidth;
              const bodyRect = containerRef.current?.getBoundingClientRect();
              const maxW = (bodyRect?.width ?? 1200) * 0.5;

              const onMove = (ev: MouseEvent) => {
                const delta = ev.clientX - startX;
                const newW = Math.max(200, Math.min(maxW, startW + delta));
                setLeftPanelWidth(Math.round(newW));
              };
              const onUp = () => {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
              };
              document.addEventListener('mousemove', onMove);
              document.addEventListener('mouseup', onUp);
              document.body.style.cursor = 'col-resize';
              document.body.style.userSelect = 'none';
            }}
          />
        )}

        {/* Center Panel */}
        <div className="panel-center">
          <GraphCanvas />
        </div>

        {/* Right Resizer */}
        {ui.rightPanelOpen && (
          <div
            className="resizer"
            onMouseDown={(e) => {
              e.preventDefault();
              const startX = e.clientX;
              const startW = ui.rightPanelWidth;
              const bodyRect = containerRef.current?.getBoundingClientRect();
              const maxW = (bodyRect?.width ?? 1200) * 0.5;

              const onMove = (ev: MouseEvent) => {
                const delta = startX - ev.clientX;
                const newW = Math.max(200, Math.min(maxW, startW + delta));
                setRightPanelWidth(Math.round(newW));
              };
              const onUp = () => {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
              };
              document.addEventListener('mousemove', onMove);
              document.addEventListener('mouseup', onUp);
              document.body.style.cursor = 'col-resize';
              document.body.style.userSelect = 'none';
            }}
          />
        )}

        {/* Right Panel */}
        <div
          className={`panel-right ${!ui.rightPanelOpen ? 'collapsed' : ''}`}
          style={{ width: rightWidth }}
        >
          <DirectoryTree />
          <PropertyPanel />
        </div>
      </div>
      <StatusBar />
    </div>
  );
}

export default App;
