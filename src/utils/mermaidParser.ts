/**
 * Extract mermaid code blocks from markdown text
 */
export function extractMermaidBlocks(text: string): string[] {
  const blocks: string[] = [];

  // Match ```mermaid ... ``` blocks
  const fencedRegex = /```mermaid\s*\n?([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  while ((match = fencedRegex.exec(text)) !== null) {
    const code = match[1].trim();
    if (code) blocks.push(code);
  }

  // If no fenced blocks found, try to use the whole text as mermaid code
  if (blocks.length === 0) {
    const trimmed = text.trim();
    if (trimmed && isLikelyMermaid(trimmed)) {
      blocks.push(trimmed);
    }
  }

  return blocks;
}

/**
 * Guess if text looks like mermaid code
 */
function isLikelyMermaid(text: string): boolean {
  const mermaidKeywords = [
    'graph ', 'flowchart ', 'sequenceDiagram', 'classDiagram',
    'stateDiagram', 'erDiagram', 'gantt', 'pie ', 'journey',
    'gitgraph', 'mindmap', 'timeline', 'zenuml', 'sankey-beta',
    'xychart-beta', 'block-beta', 'quadrantChart', 'requirementDiagram',
    'c4context', 'c4container', 'c4component',
  ];
  const firstLine = text.split('\n')[0].trim().toLowerCase();
  return mermaidKeywords.some((kw) => firstLine.startsWith(kw));
}

/**
 * Mermaid parse error info
 */
export interface MermaidParseError {
  message: string;
  line?: number;
  column?: number;
}

/**
 * Validate mermaid code using mermaid.parse()
 * If invalid, returns parse errors
 */
export async function validateMermaid(code: string): Promise<MermaidParseError[]> {
  try {
    const mermaid = await import('mermaid');
    // Initialize mermaid if needed
    mermaid.default.initialize({
      startOnLoad: false,
      theme: 'default',
    });

    const result = await mermaid.default.parse(code, { suppressErrors: true });
    if (!result) {
      return [{ message: 'Unknown parse error' }];
    }
    return [];
  } catch (err: any) {
    const errors: MermaidParseError[] = [];
    const msg = err?.message || err?.str || String(err);

    // Try to extract line number from error message
    const lineMatch = msg.match(/line\s+(\d+)/i) || msg.match(/on\s+line\s+(\d+)/i);
    const colMatch = msg.match(/column\s+(\d+)/i);

    errors.push({
      message: msg,
      line: lineMatch ? parseInt(lineMatch[1], 10) : undefined,
      column: colMatch ? parseInt(colMatch[1], 10) : undefined,
    });

    return errors;
  }
}

/**
 * Extract mermaid diagram type from code
 */
export function detectDiagramType(code: string): string {
  const firstLine = code.trim().split('\n')[0].trim().toLowerCase();

  if (firstLine.startsWith('graph ') || firstLine.startsWith('flowchart ')) return 'flowchart';
  if (firstLine.startsWith('sequencediagram')) return 'sequence';
  if (firstLine.startsWith('classdiagram')) return 'class';
  if (firstLine.startsWith('statediagram') || firstLine.startsWith('stateDiagram')) return 'state';
  if (firstLine.startsWith('erdiagram')) return 'er';
  if (firstLine.startsWith('gantt')) return 'gantt';
  if (firstLine.startsWith('pie ')) return 'pie';
  if (firstLine.startsWith('journey')) return 'journey';
  if (firstLine.startsWith('gitgraph')) return 'gitgraph';
  if (firstLine.startsWith('mindmap')) return 'mindmap';
  if (firstLine.startsWith('timeline')) return 'timeline';
  if (firstLine.startsWith('requirement')) return 'requirement';

  return 'unknown';
}
