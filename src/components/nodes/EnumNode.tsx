import { Handle, Position, type NodeProps } from 'reactflow';
import type { GraphNodeData } from '../../core/ctoToGraph';

export default function EnumNode({ data }: NodeProps<GraphNodeData>) {
  return (
    <div className="node enum-node">
      <Handle type="target" position={Position.Top} />
      <div className="node-title">{data.name}</div>
      <ul className="field-list">
        {(data.values ?? []).map((value) => (
          <li key={value}>
            <span className="field-name">{value}</span>
          </li>
        ))}
      </ul>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
