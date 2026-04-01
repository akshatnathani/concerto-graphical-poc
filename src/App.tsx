import { useMemo, useState } from 'react';
import ReactFlow, { Background, Controls, type Edge, type Node, type NodeTypes } from 'reactflow';
import { ctoToGraph, type GraphNodeData } from './core/ctoToGraph';
import { graphToCto, isRoundTripEquivalent } from './core/graphToCto';
import ConceptNode from './components/nodes/ConceptNode';
import AbstractConceptNode from './components/nodes/AbstractConceptNode';
import EnumNode from './components/nodes/EnumNode';
import 'reactflow/dist/style.css';

const SAMPLE_CTO = `namespace org.example

concept Person identified by personId {
  o String personId
  o String firstName
  o String lastName
  --> Company employer optional
}

concept Company {
  o String legalName
}

abstract concept Agreement {
  o String templateName
}

concept SalesAgreement extends Agreement {
  o String region
  o Double amount
  o String[] tags optional
}

enum AgreementStatus {
  o DRAFT
  o EXECUTED
  o TERMINATED
}
`;

const nodeTypes: NodeTypes = {
  concept: ConceptNode,
  abstractConcept: AbstractConceptNode,
  enum: EnumNode,
};

function App() {
  const [ctoInput, setCtoInput] = useState(SAMPLE_CTO);
  const [nodes, setNodes] = useState<Node<GraphNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [serializedCto, setSerializedCto] = useState('');
  const [lastAst, setLastAst] = useState<unknown>(null);
  const [status, setStatus] = useState('Not validated');
  const [error, setError] = useState<string | null>(null);

  const nodeCount = useMemo(() => `${nodes.length} nodes`, [nodes.length]);

  function onParse() {
    try {
      setError(null);
      const graph = ctoToGraph(ctoInput);
      setNodes(graph.nodes);
      setEdges(graph.edges);
      setLastAst(graph.ast);
      setStatus('Parsed CTO to graph');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function onSerializeAndValidate() {
    if (!lastAst) {
      setError('Parse CTO first.');
      return;
    }

    try {
      setError(null);
      const output = graphToCto(nodes, lastAst as never);
      setSerializedCto(output);
      const ok = isRoundTripEquivalent(ctoInput, output);
      setStatus(ok ? 'PASS: parse(serialize(parse(input))) equivalence confirmed' : 'FAIL: round-trip AST mismatch');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="app-shell">
      <header>
        <h1>Concerto Graphical Editor POC</h1>
        <p>Prototype: parse() to AST mapping to React Flow graph to print() with round-trip validation.</p>
      </header>

      <main className="layout-grid">
        <section className="panel">
          <h2>1) CTO Input</h2>
          <textarea className="cto-editor" value={ctoInput} onChange={(e) => setCtoInput(e.target.value)} />
          <div className="actions">
            <button onClick={onParse}>Parse to Graph</button>
            <button onClick={onSerializeAndValidate} disabled={!nodes.length}>
              Serialize + Validate
            </button>
          </div>
          <div className="status-row">
            <span>{nodeCount}</span>
            <span>{status}</span>
          </div>
          {error ? <p className="error">Error: {error}</p> : null}
        </section>

        <section className="panel graph-panel">
          <h2>2) Graph View</h2>
          <div className="graph-canvas">
            <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView>
              <Controls />
              <Background gap={16} size={1} />
            </ReactFlow>
          </div>
        </section>

        <section className="panel full-width">
          <h2>3) Serialized CTO Output</h2>
          <textarea className="cto-editor" value={serializedCto} readOnly />
        </section>
      </main>
    </div>
  );
}

export default App;
