import { Graph, Node } from '@antv/x6';
import type { DiagramData, NodeData, EdgeData } from '@/types';

/**
 * Load a DiagramData into an X6 Graph with Dagre auto-layout
 */
export function renderDiagramToX6(graph: Graph, diagram: DiagramData): void {
  graph.clearCells();

  if (!diagram || (!diagram.nodes.length && !diagram.edges.length)) return;

  // Add nodes
  const x6Nodes = diagram.nodes.map((node) => createX6Node(node));
  graph.addNodes(x6Nodes as any);

  // Add edges
  const x6Edges = diagram.edges.map((edge) => createX6Edge(edge));
  graph.addEdges(x6Edges as any);

  // Apply Dagre layout if there are nodes
  if (diagram.nodes.length > 0) {
    applyDagreLayout(graph, diagram.orientation);
  }

  // Fit to view
  setTimeout(() => {
    graph.centerContent({ padding: 60 });
  }, 50);
}

/**
 * Create an X6 node from our NodeData model
 */
function createX6Node(node: NodeData): any {
  return {
    id: node.id,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    shape: 'rect',
    label: node.label,
    attrs: {
      body: {
        fill: node.style.fill || '#1677ff',
        stroke: node.style.stroke || '#1677ff',
        strokeWidth: node.style.strokeWidth || 2,
        rx: node.type === 'diamond' ? 0 : 6,
        ry: node.type === 'diamond' ? 0 : 6,
      },
      label: {
        fill: node.style.color || '#ffffff',
        fontSize: node.style.fontSize || 14,
        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
        textWrap: { width: node.width - 16 },
        textVerticalAnchor: 'middle',
        textAnchor: 'middle',
      },
    },
    data: {
      nodeData: node,
    },
  };
}

/**
 * Create an X6 edge from our EdgeData model
 */
function createX6Edge(edge: EdgeData): any {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label
      ? {
          attrs: {
            text: {
              text: edge.label,
              fontSize: 12,
              fill: '#666',
            },
            rect: {
              fill: '#ffffff',
              stroke: '#d9d9d9',
              rx: 3,
              ry: 3,
            },
          },
        }
      : undefined,
    attrs: {
      line: {
        stroke: edge.style.stroke || '#1677ff',
        strokeWidth: edge.style.strokeWidth || 2,
        strokeDasharray: edge.style.strokeDasharray,
        targetMarker: {
          name: 'block',
          args: { size: 8 },
        },
      },
    },
    data: {
      edgeData: edge,
    },
  };
}

/**
 * Apply Dagre auto-layout to position nodes in the graph
 */
async function applyDagreLayout(graph: Graph, orientation: 'TB' | 'LR'): Promise<void> {
  try {
    const dagre = await import('dagre');

    const g = new dagre.default.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({
      rankdir: orientation === 'LR' ? 'LR' : 'TB',
      nodesep: 40,
      ranksep: 60,
      marginx: 40,
      marginy: 40,
    });

    // Add nodes
    const cells = graph.getNodes();
    cells.forEach((node) => {
      const size = node.getSize();
      g.setNode(node.id, {
        width: size.width,
        height: size.height,
      });
    });

    // Add edges
    graph.getEdges().forEach((edge) => {
      const source = edge.getSourceCellId();
      const target = edge.getTargetCellId();
      if (source && target) {
        g.setEdge(source, target);
      }
    });

    // Run layout
    dagre.default.layout(g);

    // Apply positions
    g.nodes().forEach((nodeId: string) => {
      const node = g.node(nodeId);
      const x6Cell = graph.getCellById(nodeId);
      if (x6Cell && node && x6Cell.isNode()) {
        const x6Node = x6Cell as Node;
        x6Node.setPosition({
          x: node.x - node.width / 2,
          y: node.y - node.height / 2,
        });
      }
    });
  } catch (err) {
    console.warn('Dagre layout failed, using default positions:', err);
  }
}
