import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import { NodeType, CustomNodeData, Automation } from '../types';
import { fetchAutomations } from '../api/mockApi';
import { Trash2, X } from 'lucide-react';

const NodeEditPanel = React.memo(function NodeEditPanel() {
  const { nodes, selectedNodeId, updateNodeData, removeNode, setSelectedNodeId } = useWorkflowStore();
  const [automations, setAutomations] = useState<Automation[]>([]);

  useEffect(() => {
    fetchAutomations().then(setAutomations);
  }, []);

  const selectedNode = useMemo(() => 
    nodes.find(n => n.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  const handleChange = useCallback((field: string, value: any) => {
    if (selectedNodeId) {
      updateNodeData(selectedNodeId, { [field]: value });
    }
  }, [selectedNodeId, updateNodeData]);

  if (!selectedNode) {
    return (
      <aside className="w-72 bg-white border-l border-slate-200 flex flex-col shadow-sm z-10">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Properties</h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-slate-400 p-6 text-center text-sm">
          Select a node to edit its properties
        </div>
      </aside>
    );
  }

  const data = selectedNode.data as CustomNodeData;

  const renderFields = () => {
    switch (data.type) {
      case NodeType.START:
        return (
          <>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Trigger Event</label>
              <input
                type="text"
                value={(data as any).trigger || ''}
                onChange={(e) => handleChange('trigger', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Employee Hired"
              />
            </div>
          </>
        );
      case NodeType.TASK:
        return (
          <>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Assignee</label>
              <input
                type="text"
                value={(data as any).assignee || ''}
                onChange={(e) => handleChange('assignee', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
              <select
                value={(data as any).priority || 'medium'}
                onChange={(e) => handleChange('priority', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </>
        );
      case NodeType.APPROVAL:
        return (
          <>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Approver Role</label>
              <select
                value={(data as any).approver || 'Manager'}
                onChange={(e) => handleChange('approver', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Manager">Manager</option>
                <option value="HRBP">HRBP</option>
                <option value="Director">Director</option>
              </select>
            </div>
          </>
        );
      case NodeType.AUTOMATED:
        return (
          <>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Action</label>
              <select
                value={data.action || ''}
                onChange={(e) => handleChange('action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select an action...</option>
                {automations.map(auto => (
                  <option key={auto.id} value={auto.id}>{auto.name}</option>
                ))}
              </select>
            </div>
            {data.action === 'send_email' && (
              <div className="space-y-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">To</label>
                  <input
                    type="text"
                    value={data.params?.to || ''}
                    onChange={(e) => handleChange('params', { ...data.params, to: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded text-sm"
                    placeholder="email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    value={data.params?.subject || ''}
                    onChange={(e) => handleChange('params', { ...data.params, subject: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded text-sm"
                    placeholder="Enter subject"
                  />
                </div>
              </div>
            )}
            {data.action === 'create_ticket' && (
              <div className="space-y-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Queue</label>
                  <select
                    value={data.params?.queue || ''}
                    onChange={(e) => handleChange('params', { ...data.params, queue: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded text-sm"
                  >
                    <option value="hr">HR Support</option>
                    <option value="it">IT Helpdesk</option>
                    <option value="finance">Finance</option>
                  </select>
                </div>
              </div>
            )}
          </>
        );
      case NodeType.END:
        return (
          <>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Completion Message</label>
              <textarea
                value={(data as any).message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-24"
              />
            </div>
            <div className="mb-4 flex items-center">
              <input
                type="checkbox"
                id="summaryFlag"
                checked={(data as any).summaryFlag || false}
                onChange={(e) => handleChange('summaryFlag', e.target.checked)}
                className="mr-2 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="summaryFlag" className="text-sm text-slate-700">Generate Summary Report</label>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="w-72 bg-white border-l border-slate-200 flex flex-col shadow-sm z-10">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Properties</h2>
        <button onClick={() => setSelectedNodeId(null)} className="text-slate-400 hover:text-slate-600">
          <X size={16} />
        </button>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Node Label</label>
          <input
            type="text"
            value={data.label || ''}
            onChange={(e) => handleChange('label', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        {renderFields()}
      </div>

      <div className="p-4 border-t border-slate-100">
        <button
          onClick={() => removeNode(selectedNode.id)}
          className="w-full flex items-center justify-center py-2 px-4 border border-rose-200 text-rose-600 rounded-md hover:bg-rose-50 transition-colors text-sm font-medium"
        >
          <Trash2 size={16} className="mr-2" />
          Delete Node
        </button>
      </div>
    </aside>
  );
});

export default NodeEditPanel;
