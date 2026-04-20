export enum NodeType {
  START = 'START',
  TASK = 'TASK',
  APPROVAL = 'APPROVAL',
  AUTOMATED = 'AUTOMATED',
  END = 'END',
}

export interface BaseNodeData {
  label: string;
  description?: string;
  type: NodeType;
}

export interface StartNodeData extends BaseNodeData {
  type: NodeType.START;
  trigger: string;
}

export interface TaskNodeData extends BaseNodeData {
  type: NodeType.TASK;
  assignee: string;
  priority: 'low' | 'medium' | 'high';
}

export interface ApprovalNodeData extends BaseNodeData {
  type: NodeType.APPROVAL;
  approver: string;
  autoApproveThreshold?: number;
}

export interface AutomatedNodeData extends BaseNodeData {
  type: NodeType.AUTOMATED;
  action: string;
  params?: Record<string, string>;
}

export interface EndNodeData extends BaseNodeData {
  type: NodeType.END;
  message: string;
  summaryFlag?: boolean;
}

export type CustomNodeData = 
  | StartNodeData 
  | TaskNodeData 
  | ApprovalNodeData 
  | AutomatedNodeData 
  | EndNodeData;

export interface Automation {
  id: string;
  name: string;
}
