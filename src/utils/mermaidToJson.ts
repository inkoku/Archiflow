import type { DiagramData, NodeData, EdgeData } from '@/types';
import { detectDiagramType } from './mermaidParser';

/**
 * Convert Mermaid code to our JSON DiagramData model
 * Currently supports: flowchart/graph, sequenceDiagram
 */
export function mermaidToJson(code: string): DiagramData {
  const type = detectDiagramType(code);
  const id = crypto.randomUUID?.() || Date.now().toString(36);
  const lines = code.split('\n').filter((l) => l.trim());

  const diagram: DiagramData = {
    id,
    type,
    title: `${type} diagram`,
    orientation: 'TB',
    nodes: [],
    edges: [],
    metadata: {
      originalMermaidCode: code,
      llmGenerated: false,
    },
  };

  if (type === 'flowchart') {
    parseFlowchart(diagram, lines);
  } else if (type === 'sequence') {
    parseSequence(diagram, lines);
  }

  return diagram;
}

/**
 * Extract bare node ID from a token like "A[text]:::class" -> "A"
 * Also handles A[text], A{text}, A((text)), A:::class
 */
function extractNodeId(token: string): string | null {
  // Match the leading identifier (alphanumeric + underscore)
  const idMatch = token.match(/^([\w\d_]+)/);
  return idMatch ? idMatch[1] : null;
}

/**
 * Extract node label and shape from a token part after the ID.
 * E.g. from "[text]" or "{text}" or "((text))" or "([text])"
 * Returns { label, shapeType } or null
 */
function extractNodeShape(token: string): { label: string; shapeType: string } | null {
  // Try to find the first bracket pair anywhere in the token
  // [] rect, {} diamond, (()) circle/stadium, () rounded
  const shapes = [
    { regex: /\[([^\]]*)\]/, type: 'rect' },       // [text]
    { regex: /\{([^}]*)\}/, type: 'diamond' },       // {text}
    { regex: /\(\(([^)]*)\)\)/, type: 'circle' },    // ((text))
    { regex: /\(([^)]*)\)/, type: 'rect' },          // (text) -> rounded rect
  ];

  for (const shape of shapes) {
    const m = token.match(shape.regex);
    if (m) {
      return { label: m[1], shapeType: shape.type };
    }
  }
  return null;
}

/**
 * Parse flowchart/graph mermaid code
 * Handles:
 *   graph TD/LR
 *   A[text] --> B[text]
 *   A:::class --> B:::class
 *   A[text]:::class --> B[text]:::class
 *   A -->|label| B
 *   A --- B
 *   A[text]
 *   A{text} - diamond
 *   A((text)) - circle
 *   A([text]) - stadium
 *   classDef statements
 *   subgraph / end
 */
function parseFlowchart(diagram: DiagramData, lines: string[]): void {
  const nodeMap = new Map<string, NodeData>();
  const edges: EdgeData[] = [];
  let autoIdCounter = 0;

  // Determine orientation from first line
  const firstLine = lines[0]?.trim().toLowerCase() || '';
  if (firstLine.includes('lr')) {
    diagram.orientation = 'LR';
  }

  /** Get or create a node by its ID, ensuring it has a basic entry */
  function ensureNode(id: string, mermaidLine: string): NodeData {
    let node = nodeMap.get(id);
    if (!node) {
      node = createDefaultNode(id, diagram);
      node.mermaidOrigin = mermaidLine;
      nodeMap.set(id, node);
    }
    return node;
  }

  /** Parse a full node token like "A[text]:::class" and register/update the node */
  function parseNodeToken(token: string, mermaidLine: string): string | null {
    const id = extractNodeId(token);
    if (!id) return null;

    const shape = extractNodeShape(token);
    if (shape) {
      let node = nodeMap.get(id);
      if (!node) {
        node = createDefaultNode(id, diagram);
        nodeMap.set(id, node);
      }
      node.label = shape.label;
      node.type = shape.shapeType;
      // Update shape size
      node.width = shape.shapeType === 'circle' ? 80 : 160;
      node.height = shape.shapeType === 'circle' ? 80 : shape.shapeType === 'diamond' ? 100 : 50;
      // Update shape style
      node.style.fill = shape.shapeType === 'diamond' ? '#e6f4ff' : '#1677ff';
      node.style.stroke = '#1677ff';
      node.style.strokeWidth = 2;
      node.style.color = shape.shapeType === 'diamond' ? '#1677ff' : '#ffffff';
      node.mermaidOrigin = mermaidLine;
    } else {
      // Plain node reference - ensure it exists
      ensureNode(id, mermaidLine);
    }
    return id;
  }

  // Process each line after the header
  for (const rawLine of lines.slice(1)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;

    // Skip subgraph / end / classDef / direction lines
    if (/^(subgraph|end|classDef|direction)\b/i.test(line)) continue;

    // --- Try to detect and parse edge lines ---
    // Connector patterns: -->, ===>, --->, ==>, --o, --x, -.->, ==> etc.
    const connectorMatch = line.match(
      /^(.*?)\s*(--+[>=ox]?|={2,}[>=]?|-\.->|==>?)\s*(?:\|([^|]*)\|)?\s*(.*)$/
    );

    if (connectorMatch) {
      const leftToken = connectorMatch[1].trim();
      const connector = connectorMatch[2];
      const label = connectorMatch[3]?.trim();
      const rightToken = connectorMatch[4].trim();

      const sourceId = parseNodeToken(leftToken, line);
      const targetId = parseNodeToken(rightToken, line);

      if (sourceId && targetId) {
        const edgeId = `edge-${autoIdCounter++}`;
        edges.push({
          id: edgeId,
          source: sourceId,
          target: targetId,
          label: label || undefined,
          style: {
            stroke: '#1677ff',
            strokeWidth: connector.startsWith('=') ? 3 : 2,
            strokeDasharray: connector.startsWith('=') ? undefined : undefined,
          },
          mermaidOrigin: line,
        });
      }
      continue;
    }

    // --- Standalone node definition line ---
    // Match lines that contain a node shape but no connector (no --> etc.)
    const standaloneShape = line.match(/([\w\d_]+)\s*(\[([^\]]*)\]|\{([^}]*)\}|\(\(([^)]*)\)\)|\(([^)]*)\))/);
    if (standaloneShape) {
      const id = standaloneShape[1];
      const bracketContent = standaloneShape[3] || standaloneShape[4] || standaloneShape[5] || standaloneShape[6] || id;
      const shapeStr = standaloneShape[2];
      const shapeType = shapeStr.startsWith('[') ? 'rect' :
        shapeStr.startsWith('{') ? 'diamond' :
        shapeStr.startsWith('((') ? 'circle' : 'rect';

      let node = nodeMap.get(id);
      if (!node) {
        node = createDefaultNode(id, diagram);
        nodeMap.set(id, node);
      }
      node.label = bracketContent;
      node.type = shapeType;
      node.width = shapeType === 'circle' ? 80 : 160;
      node.height = shapeType === 'circle' ? 80 : shapeType === 'diamond' ? 100 : 50;
      node.style.fill = shapeType === 'diamond' ? '#e6f4ff' : '#1677ff';
      node.style.stroke = '#1677ff';
      node.style.strokeWidth = 2;
      node.style.color = shapeType === 'diamond' ? '#1677ff' : '#ffffff';
      node.mermaidOrigin = line;
      continue;
    }

    // Plain node reference (just an ID)
    const plainId = line.replace(/:::.+$/, '').trim();
    if (/^[\w\d_]+$/.test(plainId)) {
      ensureNode(plainId, line);
    }
  }

  diagram.nodes = Array.from(nodeMap.values());
  diagram.edges = edges;
}

/**
 * Parse sequenceDiagram mermaid code
 */
function parseSequence(diagram: DiagramData, lines: string[]): void {
  const participants = new Map<string, NodeData>();
  const edges: EdgeData[] = [];
  let autoIdCounter = 0;
  let yPos = 80;

  // Process each line
  for (const rawLine of lines.slice(1)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;

    // participant/actor declarations
    const participantMatch = line.match(/^(participant|actor)\s+(\S+)\s*(?::\s*(.+))?/i);
    if (participantMatch) {
      const id = participantMatch[2];
      const label = participantMatch[3] || id;
      if (!participants.has(id)) {
        participants.set(id, {
          id,
          type: 'rect',
          label,
          x: 80 + participants.size * 200,
          y: yPos,
          width: 120,
          height: 40,
          style: { fill: '#e6f4ff', stroke: '#1677ff', strokeWidth: 2, color: '#1677ff', fontSize: 13 },
          mermaidOrigin: line,
        });
      }
      continue;
    }

    // autonumber
    if (line.toLowerCase().startsWith('autonumber')) continue;

    // Messages: A->>B: label or A-->>B: label
    const msgMatch = line.match(
      /^(\S+)\s*(->>|->|-->>|-->|->>\+|-->>\+|->>x|-->>x)\s*(\S+)\s*:\s*(.+)$/
    );
    if (msgMatch) {
      const [, source, connector, target, label] = msgMatch;

      if (!participants.has(source)) {
        participants.set(source, {
          id: source, type: 'rect', label: source,
          x: 80 + participants.size * 200, y: yPos,
          width: 120, height: 40,
          style: { fill: '#e6f4ff', stroke: '#1677ff', strokeWidth: 2, color: '#1677ff', fontSize: 13 },
          mermaidOrigin: line,
        });
      }
      if (!participants.has(target)) {
        participants.set(target, {
          id: target, type: 'rect', label: target,
          x: 80 + participants.size * 200, y: yPos,
          width: 120, height: 40,
          style: { fill: '#e6f4ff', stroke: '#1677ff', strokeWidth: 2, color: '#1677ff', fontSize: 13 },
          mermaidOrigin: line,
        });
      }

      const isDashed = connector.startsWith('--');
      edges.push({
        id: `edge-${autoIdCounter++}`,
        source,
        target,
        label,
        style: {
          stroke: '#333',
          strokeWidth: 1.5,
          strokeDasharray: isDashed ? '5 5' : undefined,
        },
        mermaidOrigin: line,
      });
      continue;
    }
  }

  diagram.nodes = Array.from(participants.values());
  diagram.edges = edges;
}

function createDefaultNode(id: string, diagram: DiagramData): NodeData {
  const index = diagram.nodes.length;
  return {
    id,
    type: 'rect',
    label: id,
    x: 100 + (index % 5) * 200,
    y: 80 + Math.floor(index / 5) * 120,
    width: 160,
    height: 50,
    style: {
      fill: '#1677ff',
      stroke: '#1677ff',
      strokeWidth: 2,
      color: '#ffffff',
      fontSize: 14,
    },
    mermaidOrigin: id,
  };
}
