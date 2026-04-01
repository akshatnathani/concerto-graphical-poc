import { Parser } from '@accordproject/concerto-cto';
import { MarkerType, type Edge, type Node } from 'reactflow';
import {
  type ConceptDeclaration,
  type EnumDeclaration,
  type ParsedAst,
  type ParsedModel,
  type PropertyBase,
  type RelationshipProperty,
} from '../types/concerto';

export interface GraphNodeData {
  name: string;
  declaration: ConceptDeclaration | EnumDeclaration;
  fields?: PropertyBase[];
  values?: string[];
}

export interface GraphBundle {
  ast: ParsedAst;
  nodes: Node<GraphNodeData>[];
  edges: Edge[];
}

const H_SPACING = 360;
const V_SPACING = 220;

function autoLayout(index: number) {
  return {
    x: (index % 3) * H_SPACING,
    y: Math.floor(index / 3) * V_SPACING,
  };
}

function isConcept(decl: { $class: string }) {
  return decl.$class.endsWith('ConceptDeclaration');
}

function isEnum(decl: { $class: string }) {
  return decl.$class.endsWith('EnumDeclaration');
}

function isRelationshipProperty(prop: PropertyBase): prop is RelationshipProperty {
  return prop.$class.endsWith('RelationshipProperty');
}

export function ctoToGraph(ctoText: string): GraphBundle {
  const ast = Parser.parse(ctoText) as ParsedAst;
  const nodes: Node<GraphNodeData>[] = [];
  const edges: Edge[] = [];

  const models: ParsedModel[] = 'models' in ast ? (ast.models ?? []) : [ast];

  let index = 0;
  for (const model of models) {
    for (const decl of model.declarations ?? []) {
      if (isConcept(decl)) {
        const concept = decl as ConceptDeclaration;
        nodes.push({
          id: concept.name,
          type: concept.isAbstract ? 'abstractConcept' : 'concept',
          data: {
            name: concept.name,
            declaration: concept,
            fields: concept.properties ?? [],
          },
          position: autoLayout(index++),
        });

        if (concept.superType?.name) {
          edges.push({
            id: `inh-${concept.name}-${concept.superType.name}`,
            source: concept.name,
            target: concept.superType.name,
            type: 'smoothstep',
            label: 'extends',
            markerEnd: { type: MarkerType.ArrowClosed },
          });
        }

        for (const prop of concept.properties ?? []) {
          if (isRelationshipProperty(prop) && prop.type?.name) {
            edges.push({
              id: `rel-${concept.name}-${prop.name}`,
              source: concept.name,
              target: prop.type.name,
              type: 'default',
              label: prop.name,
              markerEnd: { type: MarkerType.ArrowClosed },
              animated: true,
            });
          }
        }
      } else if (isEnum(decl)) {
        const enumDecl = decl as EnumDeclaration;
        nodes.push({
          id: enumDecl.name,
          type: 'enum',
          data: {
            name: enumDecl.name,
            declaration: enumDecl,
            values: (enumDecl.properties ?? []).map((item) => item.name),
          },
          position: autoLayout(index++),
        });
      }
    }
  }

  return { ast, nodes, edges };
}
