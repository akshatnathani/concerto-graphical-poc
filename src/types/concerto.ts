export interface TypeRef {
  name: string;
}

export interface PropertyBase {
  $class: string;
  name: string;
  isArray?: boolean;
  isOptional?: boolean;
}

export interface ScalarProperty extends PropertyBase {
  type?: string;
}

export interface RelationshipProperty extends PropertyBase {
  type: TypeRef;
}

export interface EnumValue {
  $class: string;
  name: string;
}

export interface ConceptDeclaration {
  $class: string;
  name: string;
  isAbstract?: boolean;
  superType?: TypeRef;
  properties?: Array<ScalarProperty | RelationshipProperty>;
}

export interface EnumDeclaration {
  $class: string;
  name: string;
  properties: EnumValue[];
}

export type Declaration = ConceptDeclaration | EnumDeclaration;

export interface ModelFile {
  namespace?: string;
  declarations: Declaration[];
}

export interface MetamodelJSON {
  models: ModelFile[];
}

export interface ParsedModel {
  $class?: string;
  namespace?: string;
  declarations: Declaration[];
}

export type ParsedAst = MetamodelJSON | ParsedModel;
