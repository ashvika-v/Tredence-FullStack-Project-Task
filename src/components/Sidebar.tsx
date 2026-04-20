import React from 'react';
import { Play, ClipboardList, ShieldCheck, Bot, Flag } from 'lucide-react';
import { NodeType } from '../types';

const nodeTypes = [
  { type: NodeType.START, label: 'Start', icon: Play, color: 'bg-emerald-500', defaultData: { label: 'Start', type: NodeType.START, trigger: 'Manual' } },
  { type: NodeType.TASK, label: 'Task', icon: ClipboardList, color: 'bg-blue-500', defaultData: { label: 'New Task', type: NodeType.TASK, assignee: 'Unassigned', priority: 'medium' } },
  { type: NodeType.APPROVAL, label: 'Approval', icon: ShieldCheck, color: 'bg-amber-500', defaultData: { label: 'Approval Step', type: NodeType.APPROVAL, approver: 'Manager' } },
  { type: NodeType.AUTOMATED, label: 'Automated', icon: Bot, color: 'bg-indigo-500', defaultData: { label: 'Automated Action', type: NodeType.AUTOMATED, action: 'send_email', params: {} } },
  { type: NodeType.END, label: 'End', icon: Flag, color: 'bg-rose-500', defaultData: { label: 'End', type: NodeType.END, message: 'Process Completed' } },
];

const Sidebar = React.memo(function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType, defaultData: any) => {
    event.dataTransfer.setData('application/reactflow/type', nodeType);
    event.dataTransfer.setData('application/reactflow/data', JSON.stringify(defaultData));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10">
      <div className="p-4 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Node Palette</h2>
        <p className="text-xs text-slate-400 mt-1">Drag nodes to the canvas</p>
      </div>
      <div className="p-4 flex flex-col gap-3 overflow-y-auto">
        {nodeTypes.map((node) => (
          <div
            key={node.type}
            onDragStart={(event) => onDragStart(event, node.type, node.defaultData)}
            draggable
            className="flex items-center p-3 rounded-lg border border-slate-200 cursor-grab hover:shadow-md hover:border-slate-300 transition-all bg-slate-50 active:cursor-grabbing group"
          >
            <div className={`p-2 rounded-md text-white mr-3 shadow-sm ${node.color} group-hover:scale-105 transition-transform`}>
              <node.icon size={18} />
            </div>
            <span className="font-medium text-slate-700">{node.label}</span>
          </div>
        ))}
      </div>
    </aside>
  );
});

export default Sidebar;
