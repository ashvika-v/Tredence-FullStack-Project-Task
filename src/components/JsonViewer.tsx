import { useWorkflowStore } from '../store/workflowStore';
import { X, Copy } from 'lucide-react';

const JsonViewer = () => {
  const { nodes, edges, showJsonModal, setShowJsonModal } = useWorkflowStore();

  if (!showJsonModal) return null;

  const json = JSON.stringify({ nodes, edges }, null, 2);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(json);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[80vh] overflow-hidden animate-in zoom-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center">
            <h2 className="text-lg font-bold text-slate-800">Workflow JSON</h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={copyToClipboard}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Copy to clipboard"
            >
              <Copy size={18} />
            </button>
            <button 
              onClick={() => setShowJsonModal(false)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-6 bg-slate-50">
          <pre className="text-xs font-mono text-slate-700 bg-white p-4 rounded-xl border border-slate-200 shadow-inner">
            {json}
          </pre>
        </div>
        
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-end">
          <button 
            onClick={() => setShowJsonModal(false)}
            className="px-6 py-2 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default JsonViewer;
