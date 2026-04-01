import { Handle, Position, type NodeProps } from 'reactflow';
import type { GraphNodeData } from '../../core/ctoToGraph';

function getFieldTypeLabel(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }
  if (value && typeof value === 'object' && 'name' in value) {
    const typedValue = value as { name?: unknown };
    if (typeof typedValue.name === 'string') {
      return typedValue.name;
    }
  }
  return 'unknown';
}

export default function ConceptNode({ data }: NodeProps<GraphNodeData>) {
  return (
    <div className="node concept-node">
      <Handle type="target" position={Position.Top} />
      <div className="node-title">{data.name}</div>
      <ul className="field-list">
        {(data.fields ?? []).map((field) => {
          const typeValue = (field as { type?: unknown }).type;
          const suffix = field.isArray ? '[]' : '';
          return (
            <li key={field.name}>
              <span className="field-name">{field.name}</span>
              <span className="field-type">{`${getFieldTypeLabel(typeValue)}${suffix}`}</span>
            </li>
          );
        })}
      </ul>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
