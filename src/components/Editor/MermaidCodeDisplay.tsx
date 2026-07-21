import { useAppStore } from '@/store/useAppStore';

export function MermaidCodeDisplay() {
  const { mermaidCode } = useAppStore();

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Mermaid 代码</span>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
          {mermaidCode ? `${mermaidCode.split('\n').length} 行` : '无'}
        </span>
      </div>
      <textarea
        readOnly
        value={mermaidCode || '// 解析输入后将在此显示 Mermaid 代码'}
        style={textareaStyle}
      />
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '50%',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 12px',
  background: 'var(--bg-tertiary)',
  borderBottom: '1px solid var(--border-color)',
};

const textareaStyle: React.CSSProperties = {
  flex: 1,
  padding: 12,
  border: 'none',
  outline: 'none',
  resize: 'none',
  fontFamily: 'var(--font-mono)',
  fontSize: 13,
  lineHeight: 1.5,
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
};
