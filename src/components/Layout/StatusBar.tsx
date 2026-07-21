import { useAppStore } from '@/store/useAppStore';

export function StatusBar() {
  const { ui, project, mermaidCode } = useAppStore();
  const diagramCount = project.diagrams.length;

  return (
    <div style={{
      height: 28,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 12px',
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      flexShrink: 0,
      fontSize: 12,
      color: 'var(--text-secondary)',
    }}>
      <span>{ui.statusMessage}</span>
      <div style={{ display: 'flex', gap: 16 }}>
        <span>图数量: {diagramCount}</span>
        <span>主题: {ui.theme === 'light' ? '亮色' : '暗色'}</span>
        {mermaidCode && <span>代码长度: {mermaidCode.length} 字符</span>}
      </div>
    </div>
  );
}
