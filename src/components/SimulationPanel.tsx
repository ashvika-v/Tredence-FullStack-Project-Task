import React, { useState, useCallback } from 'react';
import { Play, AlertCircle, ChevronDown, ChevronUp, Terminal, Activity, List, Clock, CheckCircle } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { simulateWorkflow } from '../api/mockApi';
import { validateWorkflow } from '../utils/workflowUtils';
import { generateSummary } from '../utils/summaryUtils';
import { NodeType } from '../types';

const SimulationPanel = React.memo(function SimulationPanel() {
  const { 
    nodes, 
    edges, 
    simulationResult, 
    setSimulationResult, 
    setActiveNodeId, 
    setValidationErrors, 
    validationErrors,
    summary,
    setSummary
  } = useWorkflowStore();
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulate = useCallback(async () => {
    setSummary(null);
    // 1. Validate
    const errors = validateWorkflow(nodes, edges);
    setValidationErrors(errors);
    
    if (errors.length > 0) {
      setIsExpanded(true);
      setSimulationResult({
        success: false,
        steps: [],
        errors: errors.map(e => e.message)
      });
      return;
    }

    setIsExpanded(true);
    setIsSimulating(true);
    setSimulationResult(null);
    setValidationErrors([]);
    
    // 2. Run Simulation
    const result = await simulateWorkflow(nodes, edges);
    
    // 3. Visual Execution (Step by step)
    const executionOrderIds: string[] = [];
    for (const step of result.steps) {
      if (!executionOrderIds.includes(step.nodeId)) {
        executionOrderIds.push(step.nodeId);
      }
      setActiveNodeId(step.nodeId);
      setSimulationResult({
        success: result.success,
        errors: result.errors,
        steps: result.steps.slice(0, result.steps.indexOf(step) + 1)
      });
      await new Promise(r => setTimeout(r, 500));
    }

    setActiveNodeId(null);
    setSimulationResult(result);
    setIsSimulating(false);

    // 4. Check for Summary Report Flag on End Node
    const endNode = nodes.find(n => n.data.type === NodeType.END);
    if (endNode?.data.summaryFlag) {
      const summaryData = generateSummary(nodes, executionOrderIds, result.success);
      setSummary(summaryData);
    }
  }, [nodes, edges, setSimulationResult, setActiveNodeId, setValidationErrors, setSummary]);

  const toggleExpanded = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  return (
    <div className={`absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 transition-all duration-300 ease-in-out z-20 ${isExpanded ? 'h-[400px]' : 'h-14'} flex flex-col shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]`}>
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200 select-none cursor-pointer" onClick={toggleExpanded}>
        <div className="flex items-center font-semibold text-slate-700">
          <Terminal size={18} className="mr-2 text-indigo-600" />
          Simulation Output
          {validationErrors.length > 0 && (
            <span className="ml-3 px-2 py-0.5 bg-rose-100 text-rose-600 text-[10px] rounded-full animate-pulse">
              {validationErrors.length} Errors Found
            </span>
          )}
        </div>
        <div className="flex items-center">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleSimulate();
            }}
            disabled={isSimulating}
            className={`flex items-center text-sm font-medium px-4 py-1.5 rounded-md text-white shadow-sm mr-4 transition-colors ${isSimulating ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            {isSimulating ? (
              <span className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Running...
              </span>
            ) : (
              <>
                <Play size={14} className="mr-2" fill="currentColor" />
                Run Simulation
              </>
            )}
          </button>
          <div className="text-slate-400 hover:text-slate-600">
            {isExpanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
          </div>
        </div>
      </div>
      
      {isExpanded && (
        <div className="flex-1 overflow-hidden flex flex-col bg-slate-900">
          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm">
            {/* Summary Section */}
            {summary && (
              <div className="mb-6 p-5 bg-slate-800/50 rounded-xl border border-slate-700 shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3">
                  <h3 className="text-emerald-400 font-bold text-lg flex items-center">
                    <Activity size={20} className="mr-2" /> Workflow Summary
                  </h3>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${summary.status === 'Success' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                    {summary.status === 'Success' ? '✅ ' : '❌ '}{summary.status}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Total Steps</div>
                    <div className="text-xl font-bold text-white">{summary.totalSteps}</div>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Tasks</div>
                    <div className="text-xl font-bold text-blue-400">{summary.tasks}</div>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Approvals</div>
                    <div className="text-xl font-bold text-amber-400">{summary.approvals}</div>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Automations</div>
                    <div className="text-xl font-bold text-indigo-400">{summary.automations}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start">
                    <List size={14} className="mt-1 mr-3 text-slate-500" />
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-500">Execution Order</div>
                      <div className="text-slate-300 text-xs mt-1 leading-relaxed">
                        {summary.executionOrder.map((label, i) => (
                          <React.Fragment key={i}>
                            <span className={i === 0 ? 'text-emerald-400 font-bold' : i === summary.executionOrder.length - 1 ? 'text-rose-400 font-bold' : ''}>{label}</span>
                            {i < summary.executionOrder.length - 1 && <span className="mx-2 text-slate-600">→</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-slate-700/50 pt-3">
                    <div className="flex items-center text-slate-400 text-xs">
                      <Clock size={14} className="mr-2" />
                      Completed at {summary.timestamp}
                    </div>
                    <div className="text-slate-500 text-xs italic">
                      {summary.startNode} to {summary.endNode}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!simulationResult && !isSimulating && (
              <div className="text-slate-500 italic">Click 'Run Simulation' to execute workflow...</div>
            )}
            
            {simulationResult && (
              <div className="space-y-2 pb-4">
                {simulationResult.errors.length > 0 && (
                  <div className="mb-4 space-y-1">
                    <div className="text-rose-400 font-bold mb-2 flex items-center">
                      <AlertCircle size={16} className="mr-2" /> 
                      {simulationResult.success === false && simulationResult.steps.length === 0 ? 'Validation Failed' : 'Simulation Errors'}
                    </div>
                    {simulationResult.errors.map((err, i) => (
                      <div key={i} className="text-rose-300 ml-6">› {err}</div>
                    ))}
                  </div>
                )}
                
                {simulationResult.steps.map((step) => (
                  <div key={step.id} className="flex animate-in slide-in-from-left-2 duration-300 border-l-2 border-slate-700 pl-4 py-1 hover:bg-slate-800/30 transition-colors">
                    <span className="text-sky-300 whitespace-pre-wrap">{step.message}</span>
                  </div>
                ))}

                {simulationResult.success && !isSimulating && (
                  <div className="mt-4 pt-4 border-t border-slate-800 text-emerald-400 font-bold flex items-center animate-in fade-in duration-700">
                    <CheckCircle size={16} className="mr-2" /> Simulation Finished
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

export default SimulationPanel;
