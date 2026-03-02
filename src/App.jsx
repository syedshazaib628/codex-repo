import { useCallback, useMemo, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Panel,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  useReactFlow
} from 'reactflow';

const NODE_LIBRARY = [
  { type: 'sendMessage', label: 'Send Message', color: 'from-emerald-500 to-teal-500', description: 'Deliver a message through chat, email, or SMS.' },
  { type: 'apiCall', label: 'API Call', color: 'from-sky-500 to-blue-600', description: 'Fetch or send data to an external API endpoint.' },
  { type: 'conditional', label: 'Conditional', color: 'from-amber-500 to-orange-600', description: 'Branch the workflow by logical conditions.' },
  { type: 'aiNode', label: 'AI Node', color: 'from-fuchsia-500 to-violet-600', description: 'Run a prompt against a configured AI model.' },
  { type: 'knowledge', label: 'Knowledge', color: 'from-cyan-500 to-indigo-600', description: 'Retrieve context from a knowledge base.' }
];

const createNode = (kind, position, id) => ({
  id,
  type: 'default',
  position,
  data: {
    kind: kind.type,
    label: kind.label,
    description: kind.description,
    config: {
      prompt: '',
      endpoint: '',
      condition: '',
      model: 'gpt-4.1-mini',
      knowledgeSource: ''
    }
  },
  style: {
    borderRadius: 16,
    border: '1px solid rgba(148, 163, 184, 0.35)',
    background: '#0f172a',
    color: '#e2e8f0',
    padding: '10px 12px',
    width: 240,
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.35)'
  }
});

function Sidebar({ onAddNode }) {
  return (
    <aside className="h-full w-72 shrink-0 border-r border-slate-800 bg-slate-900/80 p-4 backdrop-blur">
      <div className="mb-4">
        <h1 className="text-lg font-semibold text-white">Flow Components</h1>
        <p className="mt-1 text-sm text-slate-400">Drag into canvas or click to add configurable production nodes.</p>
      </div>
      <div className="space-y-3">
        {NODE_LIBRARY.map((node) => (
          <button
            key={node.type}
            type="button"
            className="w-full rounded-xl border border-slate-700 bg-slate-800/80 p-3 text-left transition hover:border-slate-500 hover:bg-slate-800"
            draggable
            onDragStart={(event) => event.dataTransfer.setData('application/reactflow', node.type)}
            onClick={() => onAddNode(node.type)}
          >
            <div className={`mb-1 inline-flex rounded-md bg-gradient-to-r px-2 py-1 text-xs font-medium text-white ${node.color}`}>
              {node.label}
            </div>
            <p className="text-xs text-slate-400">{node.description}</p>
          </button>
        ))}
      </div>
    </aside>
  );
}

function Inspector({ selectedNode, onUpdateNode, onDeleteNode }) {
  if (!selectedNode) {
    return (
      <aside className="h-full w-80 border-l border-slate-800 bg-slate-900/80 p-4 text-sm text-slate-400">
        Select a node to edit its settings.
      </aside>
    );
  }

  const update = (key, value) => {
    onUpdateNode(selectedNode.id, key, value);
  };

  return (
    <aside className="h-full w-80 border-l border-slate-800 bg-slate-900/80 p-4">
      <h2 className="text-base font-semibold text-white">{selectedNode.data.label}</h2>
      <p className="mb-4 text-xs text-slate-400">{selectedNode.data.description}</p>
      <div className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-300">Node Label</span>
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-500 focus:ring"
            value={selectedNode.data.label}
            onChange={(event) => update('label', event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-300">Prompt / Message</span>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-500 focus:ring"
            value={selectedNode.data.config.prompt}
            onChange={(event) => update('prompt', event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-300">API Endpoint</span>
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-500 focus:ring"
            value={selectedNode.data.config.endpoint}
            onChange={(event) => update('endpoint', event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-300">Condition</span>
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-500 focus:ring"
            value={selectedNode.data.config.condition}
            onChange={(event) => update('condition', event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-300">AI Model</span>
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-500 focus:ring"
            value={selectedNode.data.config.model}
            onChange={(event) => update('model', event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-300">Knowledge Source</span>
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-sky-500 focus:ring"
            value={selectedNode.data.config.knowledgeSource}
            onChange={(event) => update('knowledgeSource', event.target.value)}
          />
        </label>
      </div>
      <button
        type="button"
        className="mt-4 w-full rounded-lg border border-rose-700 bg-rose-900/50 px-3 py-2 text-sm font-medium text-rose-200 hover:bg-rose-800/50"
        onClick={() => onDeleteNode(selectedNode.id)}
      >
        Delete Node
      </button>
    </aside>
  );
}

function AppCanvas() {
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [counter, setCounter] = useState(1);

  const selectedNode = useMemo(() => nodes.find((node) => node.id === selectedNodeId) ?? null, [nodes, selectedNodeId]);

  const onNodesChange = useCallback((changes) => {
    setNodes((currentNodes) => applyNodeChanges(changes, currentNodes));
  }, []);

  const onEdgesChange = useCallback((changes) => {
    setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges));
  }, []);

  const onConnect = useCallback((params) => {
    setEdges((currentEdges) => addEdge({ ...params, animated: true, style: { stroke: '#38bdf8' } }, currentEdges));
  }, []);

  const addNodeByType = useCallback(
    (nodeType, dropPosition) => {
      const kind = NODE_LIBRARY.find((node) => node.type === nodeType);
      if (!kind) return;
      const id = `node_${counter}`;
      setCounter((value) => value + 1);
      const position = dropPosition ?? { x: 220 + Math.random() * 180, y: 80 + Math.random() * 280 };
      const node = createNode(kind, position, id);
      setNodes((currentNodes) => [...currentNodes, node]);
      setSelectedNodeId(id);
    },
    [counter]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNodeByType(type, position);
    },
    [addNodeByType, screenToFlowPosition]
  );

  const updateNode = useCallback((nodeId, field, value) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) => {
        if (node.id !== nodeId) return node;
        if (field === 'label') {
          return { ...node, data: { ...node.data, label: value } };
        }
        return {
          ...node,
          data: {
            ...node.data,
            config: {
              ...node.data.config,
              [field]: value
            }
          }
        };
      })
    );
  }, []);

  const deleteNode = useCallback((nodeId) => {
    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== nodeId));
    setEdges((currentEdges) => currentEdges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNodeId(null);
  }, []);

  const saveFlow = useCallback(() => {
    localStorage.setItem('ai-flow-builder', JSON.stringify({ nodes, edges, counter }));
  }, [nodes, edges, counter]);

  const loadFlow = useCallback(() => {
    const raw = localStorage.getItem('ai-flow-builder');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    setNodes(parsed.nodes ?? []);
    setEdges(parsed.edges ?? []);
    setCounter(parsed.counter ?? 1);
    setSelectedNodeId(null);
    requestAnimationFrame(() => fitView({ padding: 0.2 }));
  }, [fitView]);

  const clearFlow = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setCounter(1);
    setSelectedNodeId(null);
    localStorage.removeItem('ai-flow-builder');
  }, []);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      <Sidebar onAddNode={addNodeByType} />
      <div className="relative flex-1" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          onDrop={onDrop}
          onDragOver={onDragOver}
          fitView
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        >
          <Panel position="top-left" className="m-3 flex gap-2 rounded-xl border border-slate-700 bg-slate-900/85 p-2 backdrop-blur">
            <button type="button" className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium hover:bg-sky-500" onClick={saveFlow}>
              Save
            </button>
            <button type="button" className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-600" onClick={loadFlow}>
              Load
            </button>
            <button type="button" className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium hover:bg-rose-600" onClick={clearFlow}>
              Clear
            </button>
          </Panel>
          <MiniMap pannable zoomable className="!bg-slate-900" nodeColor="#334155" />
          <Controls className="!bg-slate-800 !border-slate-700" />
          <Background color="#334155" gap={24} />
        </ReactFlow>
      </div>
      <Inspector selectedNode={selectedNode} onUpdateNode={updateNode} onDeleteNode={deleteNode} />
    </div>
  );
}

export default function App() {
  return <AppCanvas />;
}
