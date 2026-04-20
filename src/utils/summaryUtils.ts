import { Node } from 'reactflow';
import { NodeType } from '../types';

export interface WorkflowSummary {
  totalSteps: number;
  tasks: number;
  approvals: number;
  automations: number;
  startNode: string;
  endNode: string;
  executionOrder: string[];
  status: 'Success' | 'Failed';
  timestamp: string;
}

export const generateSummary = (nodes: Node[], executionOrderIds: string[], success: boolean): WorkflowSummary => {
  const executedNodes = executionOrderIds.map(id => nodes.find(n => n.id === id)).filter(Boolean) as Node[];
  
  const tasks = executedNodes.filter(n => n.data.type === NodeType.TASK).length;
  const approvals = executedNodes.filter(n => n.data.type === NodeType.APPROVAL).length;
  const automations = executedNodes.filter(n => n.data.type === NodeType.AUTOMATED).length;
  
  const startNode = executedNodes[0]?.data.label || 'Unknown';
  const endNode = executedNodes[executedNodes.length - 1]?.data.label || 'Unknown';
  
  const now = new Date();
  const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  return {
    totalSteps: executedNodes.length,
    tasks,
    approvals,
    automations,
    startNode,
    endNode,
    executionOrder: executedNodes.map(n => n.data.label),
    status: success ? 'Success' : 'Failed',
    timestamp
  };
};
