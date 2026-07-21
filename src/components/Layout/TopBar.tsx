import { useAppStore } from '@/store/useAppStore';

export function TopBar() {
  const { project, ui, toggleTheme, toggleFullscreen, toggleLeftPanel, toggleRightPanel } = useAppStore();

  return (
    <div style={{
      height: 48,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{
          fontSize: 16,
          fontWeight: 700,
          color: 'var(--accent-color)',
          fontFamily: 'var(--font-mono)',
        }}>
          Memaid
        </span>
        <span style={{
          fontSize: 12,
          color: 'var(--text-secondary)',
          padding: '2px 8px',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius)',
        }}>
          {project.name}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={toggleLeftPanel} title="切换左侧面板" style={btnStyle}>
          {ui.leftPanelOpen ? '◀' : '▶'}
        </button>
        <button onClick={toggleRightPanel} title="切换右侧面板" style={btnStyle}>
          {ui.rightPanelOpen ? '▶' : '◀'}
        </button>
        <button onClick={toggleTheme} title="切换主题" style={btnStyle}>
          {ui.theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button onClick={toggleFullscreen} title="全屏切换" style={btnStyle}>
          {ui.isFullscreen ? '⛶' : '⛶'}
        </button>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 14,
};
