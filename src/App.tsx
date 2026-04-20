import { Suspense, lazy } from 'react';
import { ReactFlowProvider } from 'reactflow';
import Sidebar from './components/Sidebar.tsx';
import NodeEditPanel from './components/NodeEditPanel.tsx';
import SimulationPanel from './components/SimulationPanel.tsx';
import JsonViewer from './components/JsonViewer';
import { Layers, Code } from 'lucide-react';
import { useWorkflowStore } from './store/workflowStore';

const WorkflowCanvas = lazy(() => import('./components/WorkflowCanvas.tsx'));

function App() {
  const { setShowJsonModal } = useWorkflowStore();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shadow-sm z-10">
        <div className="flex items-center">
          <Layers className="w-6 h-6 text-indigo-600 mr-3" />
          <h1 className="text-xl font-semibold text-slate-800">HR Workflow Designer</h1>
        </div>
        <button
          onClick={() => setShowJsonModal(true)}
          className="flex items-center px-4 py-2 bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium transition-all shadow-sm active:scale-95"
        >
          <Code size={16} className="mr-2" />
          View Workflow JSON
        </button>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden relative">
        <ReactFlowProvider>
          {/* Left Sidebar */}
          <Sidebar />

          {/* Canvas Area */}
          <div className="flex-1 relative flex flex-col h-full">
            <div className="flex-1 relative h-full">
              <Suspense fallback={<div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400">Loading Canvas...</div>}>
                <WorkflowCanvas />
              </Suspense>
            </div>

            {/* Bottom Simulation Panel */}
            <SimulationPanel />
          </div>

          {/* Right Edit Panel */}
          <NodeEditPanel />
        </ReactFlowProvider>
      </div>

      <JsonViewer />
    </div>
  );
}

export default App;
