import { Node, Edge } from 'reactflow';
import { NodeType, CustomNodeData } from '../types';

export interface WorkflowValidationError {
  nodeId?: string;
  message: string;
}

export const validateWorkflow = (nodes: Node[], edges: Edge[]): WorkflowValidationError[] => {
  const errors: WorkflowValidationError[] = [];
  
  // 1. Exactly one Start node
  const startNodes = nodes.filter(n => n.data.type === NodeType.START);
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must contain exactly one Start node.' });
  } else if (startNodes.length > 1) {
    startNodes.forEach(n => errors.push({ nodeId: n.id, message: 'Multiple Start nodes found.' }));
  }

  // 2. All nodes must be connected (except if only 1 node exists)
  if (nodes.length > 1) {
    nodes.forEach(node => {
      const isConnected = edges.some(e => e.source === node.id || e.target === node.id);
      if (!isConnected) {
        errors.push({ nodeId: node.id, message: `Node '${node.data.label}' is isolated.` });
      }
    });
  }

  // 3. Specific node field checks
  nodes.forEach(node => {
    const data = node.data as CustomNodeData;
    if (data.type === NodeType.TASK && !data.label.trim()) {
      errors.push({ nodeId: node.id, message: 'Task node must have a title.' });
    }
    if (data.type === NodeType.APPROVAL && !data.approver) {
      errors.push({ nodeId: node.id, message: 'Approval node must have an approver role.' });
    }
    if (data.type === NodeType.AUTOMATED && !data.action) {
      errors.push({ nodeId: node.id, message: 'Automated node must have a selected action.' });
    }
  });

  return errors;
};
