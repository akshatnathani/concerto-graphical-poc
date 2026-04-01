import { Handle, Position, type NodeProps } from 'reactflow';
import type { GraphNodeData } from '../../core/ctoToGraph';

export default function AbstractConceptNode(props: NodeProps<GraphNodeData>) {
  const { data } = props;
  return (
    <div className="node concept-node abstract-node">
      <Handle type="target" position={Position.Top} />
      <div className="node-title">{data.name} (abstract)</div>
      <ul className="field-list">
        {(data.fields ?? []).map((field) => {
          const typeValue = (field as { type?: unknown }).type;
          const typeLabel =
            typeof typeValue === 'string'
              ? typeValue
              : typeValue && typeof typeValue === 'object' && 'name' in typeValue
                ? String((typeValue as { name?: unknown }).name ?? 'unknown')
                : 'unknown';
          const suffix = field.isArray ? '[]' : '';
          return (
            <li key={field.name}>
              <span className="field-name">{field.name}</span>
              <span className="field-type">{`${typeLabel}${suffix}`}</span>
            </li>
          );
        })}
      </ul>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
