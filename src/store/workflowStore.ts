import { create } from 'zustand';
import { Node, Edge, Connection, addEdge, applyNodeChanges, applyEdgeChanges, NodeChange, EdgeChange } from 'reactflow';
import { SimulationResult } from '../api/mockApi';
import { WorkflowSummary } from '../utils/summaryUtils';

interface WorkflowState {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  activeNodeId: string | null;
  validationErrors: { nodeId?: string; message: string }[];
  simulationResult: SimulationResult | null;
  summary: WorkflowSummary | null;
  showJsonModal: boolean;
  
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  
  addNode: (node: Node) => void;
  updateNodeData: (id: string, data: any) => void;
  removeNode: (id: string) => void;
  
  setSelectedNodeId: (id: string | null) => void;
  setActiveNodeId: (id: string | null) => void;
  setValidationErrors: (errors: { nodeId?: string; message: string }[]) => void;
  setSimulationResult: (result: SimulationResult | null) => void;
  setSummary: (summary: WorkflowSummary | null) => void;
  setShowJsonModal: (show: boolean) => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  activeNodeId: null,
  validationErrors: [],
  simulationResult: null,
  summary: null,
  showJsonModal: false,

  onNodesChange: (changes: NodeChange[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection: Connection) => {
    set({
      edges: addEdge(connection, get().edges),
    });
  },

  addNode: (node: Node) => {
    set({ nodes: [...get().nodes, node] });
  },

  updateNodeData: (id: string, data: any) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, ...data } };
        }
        return node;
      }),
    });
  },

  removeNode: (id: string) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== id),
      edges: get().edges.filter((edge) => edge.source !== id && edge.target !== id),
      selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
      activeNodeId: get().activeNodeId === id ? null : get().activeNodeId,
    });
  },

  setSelectedNodeId: (id: string | null) => {
    set({ selectedNodeId: id });
  },

  setActiveNodeId: (id: string | null) => {
    set({ activeNodeId: id });
  },

  setValidationErrors: (errors: { nodeId?: string; message: string }[]) => {
    set({ validationErrors: errors });
  },

  setSimulationResult: (result: SimulationResult | null) => {
    set({ simulationResult: result });
  },

  setSummary: (summary: WorkflowSummary | null) => {
    set({ summary });
  },

  setShowJsonModal: (show: boolean) => {
    set({ showJsonModal: show });
  },
}));
