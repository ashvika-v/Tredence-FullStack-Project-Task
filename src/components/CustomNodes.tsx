import { Handle, Position, NodeProps } from 'reactflow';
import { Play, ClipboardList, ShieldCheck, Bot, Flag } from 'lucide-react';
import { NodeType, CustomNodeData } from '../types';

import { useWorkflowStore } from '../store/workflowStore';

const NodeWrapper = ({ id, title, icon: Icon, headerBg, iconColor, children, hasSource = true, hasTarget = true, selected }: any) => {
  const { activeNodeId, validationErrors } = useWorkflowStore();
  const isActive = activeNodeId === id;
  const hasError = validationErrors.some(err => err.nodeId === id);

  return (
    <div className={`bg-white rounded-lg shadow-sm border-2 transition-all min-w-[180px] overflow-hidden ${
      isActive ? 'border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] scale-105' : 
      hasError ? 'border-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]' :
      selected ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'
    }`}>
      {hasTarget && <Handle type="target" position={Position.Left} className="w-3 h-3 -ml-1.5 bg-slate-400 border-2 border-white" />}
      <div className={`flex items-center px-3 py-2 border-b border-slate-100 ${isActive ? 'bg-indigo-50' : headerBg}`}>
        <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-indigo-600' : iconColor}`} />
        <div className="text-sm font-semibold text-slate-700">{title}</div>
      </div>
      <div className="p-3 text-xs text-slate-600 bg-white">
        {children}
      </div>
      {hasSource && <Handle type="source" position={Position.Right} className="w-3 h-3 -mr-1.5 bg-slate-400 border-2 border-white" />}
    </div>
  );
};

export const StartNode = ({ id, data, selected }: NodeProps<CustomNodeData>) => (
  <NodeWrapper id={id} title={data.label} icon={Play} headerBg="bg-emerald-100" iconColor="text-emerald-600" selected={selected} hasTarget={false}>
    <div className="font-medium text-slate-800">{data.label}</div>
    <div className="text-slate-500 mt-1">Trigger: {(data as any).trigger || 'Manual'}</div>
  </NodeWrapper>
);

export const TaskNode = ({ id, data, selected }: NodeProps<CustomNodeData>) => (
  <NodeWrapper id={id} title={data.label} icon={ClipboardList} headerBg="bg-blue-100" iconColor="text-blue-600" selected={selected}>
    <div className="font-medium text-slate-800">{data.label}</div>
    <div className="text-slate-500 mt-1">Assignee: {(data as any).assignee || 'Unassigned'}</div>
  </NodeWrapper>
);

export const ApprovalNode = ({ id, data, selected }: NodeProps<CustomNodeData>) => (
  <NodeWrapper id={id} title={data.label} icon={ShieldCheck} headerBg="bg-amber-100" iconColor="text-amber-600" selected={selected}>
    <div className="font-medium text-slate-800">{data.label}</div>
    <div className="text-slate-500 mt-1">Approver: {(data as any).approver || 'Manager'}</div>
  </NodeWrapper>
);

export const AutomatedNode = ({ id, data, selected }: NodeProps<CustomNodeData>) => (
  <NodeWrapper id={id} title={data.label} icon={Bot} headerBg="bg-indigo-100" iconColor="text-indigo-600" selected={selected}>
    <div className="font-medium text-slate-800">{data.label}</div>
    <div className="text-slate-500 mt-1">Action: {(data as any).action || 'None'}</div>
  </NodeWrapper>
);

export const EndNode = ({ id, data, selected }: NodeProps<CustomNodeData>) => (
  <NodeWrapper id={id} title={data.label} icon={Flag} headerBg="bg-rose-100" iconColor="text-rose-600" selected={selected} hasSource={false}>
    <div className="font-medium text-slate-800">{data.label}</div>
    <div className="text-slate-500 mt-1">Msg: {(data as any).message || 'Done'}</div>
  </NodeWrapper>
);

export const nodeTypesMap = {
  [NodeType.START]: StartNode,
  [NodeType.TASK]: TaskNode,
  [NodeType.APPROVAL]: ApprovalNode,
  [NodeType.AUTOMATED]: AutomatedNode,
  [NodeType.END]: EndNode,
};
