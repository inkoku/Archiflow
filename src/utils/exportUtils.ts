import type { DiagramData, NodeData, EdgeData } from '@/types';

/**
 * Export chart to PNG using html-to-image
 */
export async function exportToPNG(
  graphContainer: HTMLElement,
  fileName: string = 'diagram'
): Promise<void> {
  try {
    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(graphContainer, {
      backgroundColor: '#ffffff',
      pixelRatio: 2,
    });
    downloadBlob(dataUrl, `${fileName}.png`);
  } catch (err) {
    console.error('PNG export failed:', err);
    throw new Error('PNG导出失败');
  }
}

/**
 * Export chart to SVG using X6 API
 */
export async function exportToSVG(
  graph: any,
  fileName: string = 'diagram'
): Promise<void> {
  try {
    const svg = await graph.exportSVG({ padding: 20 });
    downloadBlob(svg, `${fileName}.svg`);
  } catch (err) {
    console.error('SVG export failed:', err);
    throw new Error('SVG导出失败');
  }
}

/**
 * Generate Mermaid code from DiagramData (reverse direction)
 */
export function diagramToMermaid(diagram: DiagramData): string {
  if (!diagram || diagram.nodes.length === 0) return '';

  const lines: string[] = [];
  const orientation = diagram.orientation || 'TB';
  const typeMap: Record<string, string> = {
    flowchart: 'graph',
    sequence: 'sequenceDiagram',
    class: 'classDiagram',
    state: 'stateDiagram',
    er: 'erDiagram',
  };

  const header = typeMap[diagram.type] || 'graph';
  if (diagram.type === 'flowchart') {
    lines.push(`${header} ${orientation}`);
  } else {
    lines.push(header);
  }

  // Reconstruct nodes
  for (const node of diagram.nodes) {
    if (node.mermaidOrigin && !node.mermaidOrigin.match(/^[\w\d_]+$/)) {
      lines.push(`  ${node.mermaidOrigin}`);
    } else {
      const shape = node.type === 'diamond' ? `{${node.label}}` :
        node.type === 'circle' ? `((${node.label}))` :
        `[${node.label}]`;
      lines.push(`  ${node.id}${shape}`);
    }
  }

  // Reconstruct edges
  for (const edge of diagram.edges) {
    if (edge.mermaidOrigin) {
      lines.push(`  ${edge.mermaidOrigin}`);
    } else {
      const labelStr = edge.label ? `|${edge.label}|` : '';
      lines.push(`  ${edge.source} -->${labelStr} ${edge.target}`);
    }
  }

  return lines.join('\n');
}

/**
 * Export complete Markdown file with mermaid code block
 */
export async function exportToMarkdown(
  diagram: DiagramData,
  fileName: string = 'diagram'
): Promise<void> {
  const mermaidCode = diagramToMermaid(diagram);
  const md = generateMarkdown(diagram, mermaidCode);
  downloadText(md, `${fileName}.md`);
}

function generateMarkdown(diagram: DiagramData, mermaidCode: string): string {
  const date = new Date().toISOString().split('T')[0];
  return [
    `# ${diagram.title}`,
    ``,
    `> 生成时间: ${date}`,
    `> 图表类型: ${diagram.type}`,
    `> 节点数: ${diagram.nodes.length}, 边数: ${diagram.edges.length}`,
    ``,
    `## Mermaid 代码`,
    ``,
    '```mermaid',
    mermaidCode,
    '```',
    ``,
  ].join('\n');
}

/**
 * Export project as JSON file (full state)
 */
export function exportProjectJSON(data: any, fileName: string = 'project'): void {
  const json = JSON.stringify(data, null, 2);
  downloadText(json, `${fileName}.json`);
}

/**
 * Download helper - blob
 */
function downloadBlob(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Download helper - text content
 */
function downloadText(content: string, fileName: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  downloadBlob(url, fileName);
  URL.revokeObjectURL(url);
}
