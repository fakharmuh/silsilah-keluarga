import dagre from 'dagre';
import { Node, Edge } from 'reactflow';

const nodeWidth = 260;
const nodeHeight = 220;

export const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({ 
    rankdir: 'TB', 
    nodesep: 60, 
    ranksep: 100, 
    align: 'UL' 
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    const weight = edge.data?.isSpouse ? 0 : 1; 
    dagreGraph.setEdge(edge.source, edge.target, { weight });
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (!nodeWithPosition) return { ...node, position: { x: 0, y: 0 } };
    
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  for (let i = 0; i < 2; i++) {
    edges.forEach((edge) => {
      if (edge.data?.isSpouse) {
        const sourceNode = layoutedNodes.find(n => n.id === edge.source);
        const targetNode = layoutedNodes.find(n => n.id === edge.target);

        if (sourceNode && targetNode) {
          // A. Samakan Y (Biar sejajar horizontal)
          const commonY = Math.max(sourceNode.position.y, targetNode.position.y);
          sourceNode.position.y = commonY;
          targetNode.position.y = commonY;

          // B. Cek Tabrakan (Anti-Collision)
          const centerSource = sourceNode.position.x + (nodeWidth / 2);
          const centerTarget = targetNode.position.x + (nodeWidth / 2);
          
          const deltaX = centerTarget - centerSource;
          const minGap = nodeWidth + 80; 

          if (Math.abs(deltaX) < minGap) {
             const direction = deltaX >= 0 ? 1 : -1;
             const newX = sourceNode.position.x + (minGap * direction);
             targetNode.position.x = newX;
          }
        }
      }
    });
  }

  return { nodes: layoutedNodes, edges };
};