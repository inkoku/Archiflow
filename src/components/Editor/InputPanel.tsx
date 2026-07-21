import { useCallback, useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { extractMermaidBlocks, validateMermaid } from '@/utils/mermaidParser';
import { mermaidToJson } from '@/utils/mermaidToJson';

export function InputPanel() {
  const { inputText, setInputText, setMermaidCode, setStatusMessage, loadDiagram } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsing, setParsing] = useState(false);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setInputText(text);
      setStatusMessage(`已加载文件: ${file.name}`);
    } catch {
      setStatusMessage('文件读取失败');
    }
    e.target.value = '';
  }, [setInputText, setStatusMessage]);

  const handleParse = useCallback(async () => {
    if (!inputText.trim()) {
      setStatusMessage('请输入内容');
      return;
    }

    setParsing(true);
    setStatusMessage('解析中...');

    try {
      // Step 1: Extract mermaid code blocks
      const blocks = extractMermaidBlocks(inputText);

      if (blocks.length === 0) {
        setStatusMessage('未找到 Mermaid 代码块');
        setParsing(false);
        return;
      }

      // Step 2: Use the first block
      const code = blocks[0];
      setMermaidCode(code);

      // Step 3: Validate mermaid code
      const errors = await validateMermaid(code);
      if (errors.length > 0) {
        const errMsg = errors.map((e) => `第 ${e.line || '?'} 行: ${e.message}`).join('; ');
        setStatusMessage(`解析错误: ${errMsg}`);
        setParsing(false);
        return;
      }

      // Step 4: Convert to JSON model
      const diagram = mermaidToJson(code);

      // Step 5: Load into store
      loadDiagram(diagram);
      setStatusMessage(
        `已生成图表: ${diagram.type} (${diagram.nodes.length} 节点, ${diagram.edges.length} 边)`
      );
    } catch (err: any) {
      setStatusMessage(`解析失败: ${err?.message || String(err)}`);
    }

    setParsing(false);
  }, [inputText, setMermaidCode, setStatusMessage, loadDiagram]);

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>输入</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => fileInputRef.current?.click()} style={smallBtnStyle} title="上传 .md 文件">
            📂
          </button>
          <button
            onClick={handleParse}
            style={{ ...parseBtnStyle, opacity: parsing ? 0.6 : 1 }}
            disabled={parsing}
            title="解析为 Mermaid"
          >
            {parsing ? '解析中...' : '解析 ▶'}
          </button>
        </div>
      </div>
      <input ref={fileInputRef} type="file" accept=".md,.txt" style={{ display: 'none' }} onChange={handleFileUpload} />
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="在此粘贴文本或 Markdown 内容...&#10;&#10;支持粘贴包含 ```mermaid 代码块的 Markdown&#10;&#10;示例:&#10;&#10;&#96;&#96;&#96;mermaid&#10;graph TD&#10;  A[开始] --> B[结束]&#10;&#96;&#96;&#96;"
        style={textareaStyle}
      />
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '50%',
  borderBottom: '1px solid var(--border-color)',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 12px',
  background: 'var(--bg-tertiary)',
  borderBottom: '1px solid var(--border-color)',
};

const smallBtnStyle: React.CSSProperties = {
  padding: '2px 8px',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--bg-primary)',
  cursor: 'pointer',
  fontSize: 13,
  lineHeight: '22px',
};

const parseBtnStyle: React.CSSProperties = {
  ...smallBtnStyle,
  background: 'var(--accent-color)',
  color: '#fff',
  border: 'none',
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
