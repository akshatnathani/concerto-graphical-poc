import { Parser, Printer } from '@accordproject/concerto-cto';
import type { Node } from 'reactflow';
import type { GraphNodeData } from './ctoToGraph';
import type { MetamodelJSON, ParsedAst, ParsedModel } from '../types/concerto';

export function graphToCto(nodes: Node<GraphNodeData>[], ast: ParsedAst): string {
  const declarationById = new Map(nodes.map((node) => [node.id, node.data.declaration] as const));

  const rewriteModel = (model: ParsedModel): ParsedModel => ({
    ...model,
    declarations: (model.declarations ?? []).map((decl) => declarationById.get(decl.name) ?? decl),
  });

  const nextAst: ParsedAst =
    'models' in ast
      ? {
          ...(ast as MetamodelJSON),
          models: (ast.models ?? []).map(rewriteModel),
        }
      : rewriteModel(ast);

  return Printer.toCTO(nextAst as unknown as Record<string, unknown>);
}

function normalizeAstForCompare(ast: unknown): string {
  return JSON.stringify(ast, (key, value) => {
    if (key === '$location') {
      return undefined;
    }
    return value;
  });
}

export function isRoundTripEquivalent(inputCto: string, outputCto: string): boolean {
  const parsedInput = Parser.parse(inputCto);
  const parsedOutput = Parser.parse(outputCto);
  return normalizeAstForCompare(parsedInput) === normalizeAstForCompare(parsedOutput);
}
