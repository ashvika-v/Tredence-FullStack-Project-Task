import React, { useCallback, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowInstance,
} from 'reactflow';
import { useWorkflowStore } from '../store/workflowStore';
import { nodeTypesMap } from './CustomNodes';
import { NodeType } from '../types';
import { Play } from 'lucide-react';

const WorkflowCanvas = React.memo(function WorkflowCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNodeId,
  } = useWorkflowStore();

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow/type') as NodeType;
      const dataStr = event.dataTransfer.getData('application/reactflow/data');

      if (!type || !dataStr) {
        return;
      }

      const data = JSON.parse(dataStr);

      if (!reactFlowInstance || !reactFlowWrapper.current) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: `node-${Date.now()}`,
        type,
        position,
        data,
      };

      addNode(newNode);
    },
    [reactFlowInstance, addNode]
  );

  const onSelectionChange = useCallback(
    ({ nodes }: any) => {
      if (nodes.length > 0) {
        setSelectedNodeId(nodes[0].id);
      } else {
        setSelectedNodeId(null);
      }
    },
    [setSelectedNodeId]
  );

  return (
    <div className="w-full h-full bg-slate-50 relative" ref={reactFlowWrapper}>
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="bg-white px-8 py-6 rounded-xl shadow-xl border border-slate-200 text-center">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play size={24} fill="currentColor" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Start building your workflow</h3>
            <p className="text-slate-500 text-sm">Drag a Start node from the palette to begin</p>
          </div>
        </div>
      )}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onSelectionChange={onSelectionChange}
        nodeTypes={nodeTypesMap}
        fitView
      >
        <Background color="#cbd5e1" gap={16} />
        <Controls className="bg-white shadow-md border border-slate-200 rounded-md" />
        <MiniMap 
          className="bg-white border border-slate-200 rounded-lg shadow-lg"
          nodeColor={(node) => {
            switch (node.data.type) {
              case NodeType.START: return '#10b981';
              case NodeType.TASK: return '#3b82f6';
              case NodeType.APPROVAL: return '#f59e0b';
              case NodeType.AUTOMATED: return '#6366f1';
              case NodeType.END: return '#f43f5e';
              default: return '#cbd5e1';
            }
          }}
        />

      </ReactFlow>
    </div>
  );
});

export default WorkflowCanvas;
