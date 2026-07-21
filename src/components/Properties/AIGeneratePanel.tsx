import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import {
  buildIntentPrompt,
  buildGeneratePrompt,
  chatComplete,
  extractCodeFromResponse,
  getLLMConfig,
} from '@/utils/llmService';
import { extractMermaidBlocks } from '@/utils/mermaidParser';
import { mermaidToJson } from '@/utils/mermaidToJson';

export function AIGeneratePanel() {
  const { inputText, loadDiagram, setMermaidCode, setStatusMessage } = useAppStore();
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    const config = getLLMConfig();
    if (!config.apiKey) {
      setStatusMessage('请先在 LLM 配置中设置 API Key');
      return;
    }

    const text = inputText.trim();
    if (!text) {
      setStatusMessage('请先在左侧输入框中输入需求描述');
      return;
    }

    setGenerating(true);
    setStatusMessage('正在分析需求意图...');

    try {
      // Step 1: Intent analysis
      const intentMessages = buildIntentPrompt(text);
      const intentRes = await chatComplete(intentMessages);
      const intentText = extractCodeFromResponse(intentRes.choices[0].message.content);
      let diagrams: { type: string; order: number; reason: string }[];
      try {
        diagrams = JSON.parse(intentText);
        if (!Array.isArray(diagrams)) diagrams = [{ type: 'flowchart', order: 1, reason: '自动识别' }];
      } catch {
        diagrams = [{ type: 'flowchart', order: 1, reason: '自动识别' }];
      }

      diagrams.sort((a, b) => a.order - b.order);

      // Step 2: Generate each diagram
      for (const diag of diagrams) {
        setStatusMessage(`正在生成 ${diag.type}... (${diag.reason})`);

        const genMessages = buildGeneratePrompt(diag.type, text);
        const genRes = await chatComplete(genMessages);
        const genContent = genRes.choices[0].message.content;
        const code = extractCodeFromResponse(genContent);

        // Check if it's JSON (C4 types) or Mermaid
        if (diag.type.startsWith('c4-')) {
          try {
            const jsonData = JSON.parse(code);
            const diagramId = crypto.randomUUID?.() || Date.now().toString(36);
            loadDiagram({
              id: diagramId,
              type: diag.type,
              title: `${diag.type} - ${diag.reason}`,
              orientation: 'TB',
              nodes: jsonData.nodes || [],
              edges: jsonData.edges || [],
              metadata: { llmGenerated: true },
            });
            setStatusMessage(`已生成 ${diag.type} (${jsonData.nodes?.length || 0} 节点)`);
          } catch {
            // Fallback: try as mermaid
            const blocks = extractMermaidBlocks(code);
            if (blocks.length > 0) {
              const diagram = mermaidToJson(blocks[0]);
              diagram.title = `${diag.type} - ${diag.reason}`;
              diagram.metadata.llmGenerated = true;
              loadDiagram(diagram);
              setMermaidCode(blocks[0]);
            }
          }
        } else {
          // Standard Mermaid generation
          const blocks = extractMermaidBlocks(code);
          if (blocks.length > 0) {
            const diagram = mermaidToJson(blocks[0]);
            diagram.title = `${diag.type} - ${diag.reason}`;
            diagram.metadata.llmGenerated = true;
            loadDiagram(diagram);
            setMermaidCode(blocks[0]);
            setStatusMessage(
              `已生成 ${diag.type} (${diagram.nodes.length} 节点, ${diagram.edges.length} 边) - Token: ${genRes.usage?.total_tokens || '?'}`
            );
          } else {
            setStatusMessage(`${diag.type} 生成结果格式异常`);
          }
        }
      }

      setStatusMessage(`全部生成完成 (${diagrams.length} 张图)`);
    } catch (err: any) {
      setStatusMessage(`生成失败: ${err?.message || '未知错误'}`);
    }

    setGenerating(false);
  };

  return (
    <div style={{
      padding: '8px 12px',
      borderTop: '1px solid var(--border-color)',
    }}>
      <button
        onClick={handleGenerate}
        disabled={generating}
        style={{
          width: '100%',
          height: 36,
          border: 'none',
          borderRadius: 'var(--radius)',
          background: generating ? 'var(--bg-tertiary)' : 'var(--accent-color)',
          color: generating ? 'var(--text-secondary)' : '#fff',
          cursor: generating ? 'not-allowed' : 'pointer',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        {generating ? '⏳ 生成中...' : '🤖 AI 智能生成'}
      </button>
      <p style={{
        marginTop: 6,
        fontSize: 11,
        color: 'var(--text-secondary)',
        textAlign: 'center',
      }}>
        在左侧输入需求描述，AI 将自动分析并生成多张架构图
      </p>
    </div>
  );
}
