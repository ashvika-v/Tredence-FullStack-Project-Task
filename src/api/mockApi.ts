import { Node, Edge } from 'reactflow';
import { Automation, NodeType } from '../types';

export const fetchAutomations = async (): Promise<Automation[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 'send_email', name: 'Send Email' },
        { id: 'generate_doc', name: 'Generate Document' },
        { id: 'create_ticket', name: 'Create Ticket' },
        { id: 'send_slack', name: 'Send Slack Message' },
      ]);
    }, 300);
  });
};

export interface SimulationStep {
  id: string;
  nodeId: string;
  timestamp: number;
  message: string;
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  errors: string[];
}

const formatTimestamp = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const ms = String(now.getMilliseconds()).padStart(3, '0');
  return `[${h}:${m}:${s}.${ms}]`;
};

export const simulateWorkflow = async (nodes: Node[], edges: Edge[]): Promise<SimulationResult> => {
  return new Promise((resolve) => {
    // Performance: reduce delay to near zero
    setTimeout(() => {
      const errors: string[] = [];
      const steps: SimulationStep[] = [];
      
      const startNodes = nodes.filter(n => n.data?.type === NodeType.START);
      if (startNodes.length === 0) {
        errors.push('Validation Error: Start node is missing.');
      } else if (startNodes.length > 1) {
        errors.push('Validation Error: Multiple Start nodes found.');
      }

      // Check for misconfigured nodes
      nodes.forEach(node => {
        const data = node.data;
        if (data.type === NodeType.TASK && !data.assignee) errors.push(`Config Error: Task '${data.label}' has no assignee.`);
        if (data.type === NodeType.APPROVAL && !data.approver) errors.push(`Config Error: Approval '${data.label}' has no approver.`);
        if (data.type === NodeType.AUTOMATED && !data.action) errors.push(`Config Error: Automation '${data.label}' has no action selected.`);
      });

      // Check cycles (DFS)
      const graph = new Map<string, string[]>();
      nodes.forEach(n => graph.set(n.id, []));
      edges.forEach(e => {
        if (graph.has(e.source)) {
          graph.get(e.source)!.push(e.target);
        }
      });

      const visited = new Set<string>();
      const recStack = new Set<string>();

      const isCyclic = (nodeId: string): boolean => {
        if (!visited.has(nodeId)) {
          visited.add(nodeId);
          recStack.add(nodeId);

          const neighbors = graph.get(nodeId) || [];
          for (let neighbor of neighbors) {
            if (!visited.has(neighbor) && isCyclic(neighbor)) {
              return true;
            } else if (recStack.has(neighbor)) {
              return true;
            }
          }
        }
        recStack.delete(nodeId);
        return false;
      };

      for (let node of nodes) {
        if (isCyclic(node.id)) {
          errors.push('Validation Error: Cycle detected in workflow.');
          break;
        }
      }

      if (errors.length > 0) {
        resolve({ success: false, steps: [], errors });
        return;
      }

      // Proper Traversal
      let currentQueue = startNodes.map(n => n.id);
      const processed = new Set<string>();
      let stepCount = 0;

      while (currentQueue.length > 0 && stepCount < 100) {
        const nextQueue: string[] = [];
        for (const nodeId of currentQueue) {
          if (processed.has(nodeId)) continue;
          processed.add(nodeId);

          const node = nodes.find(n => n.id === nodeId);
          if (!node) continue;

          let msg = '';
          const data = node.data;
          const ts = formatTimestamp();

          switch (data.type) {
            case NodeType.START:
              msg = `${ts} 🚀 Started workflow execution`;
              break;
            case NodeType.TASK:
              msg = `${ts} 📋 Task '${data.label}' → Assigned to: ${data.assignee || 'Unassigned'} | Priority: ${data.priority || 'Medium'}`;
              break;
            case NodeType.APPROVAL:
              msg = `${ts} ✓ Approval '${data.label}' → Approver: ${data.approver || 'N/A'}`;
              break;
            case NodeType.AUTOMATED:
              msg = `${ts} 🤖 Automation '${data.label}' → Action: ${data.action || 'None'}`;
              break;
            case NodeType.END:
              msg = `${ts} 🏁 Completed workflow`;
              if (data.summaryFlag) {
                steps.push({ id: `step-${Date.now()}-${stepCount++}`, nodeId: node.id, timestamp: Date.now(), message: msg });
                msg = `${ts} 📝 Generated Summary Report for workflow execution.`;
              }
              break;
          }

          steps.push({
            id: `step-${Date.now()}-${stepCount++}`,
            nodeId: node.id,
            timestamp: Date.now(),
            message: msg
          });

          // Follow edges
          const outgoing = edges.filter(e => e.source === nodeId);
          outgoing.forEach(e => nextQueue.push(e.target));
        }
        currentQueue = nextQueue;
      }

      resolve({ success: true, steps, errors: [] });
    }, 20); // Fast execution
  });
};
