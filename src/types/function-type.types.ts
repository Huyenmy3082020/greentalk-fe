export type FunctionType = {
  functionType: number;
  dataTypeNumber: number;
  functionName: string;
  functionExplanation: string;
  functionVariableCount: number;
  notes: string;
};

export type FunctionVariables = {
  functionType: number;
  functionVariableNumber: number;
  dataTypeNumber: number;
  functionVariableName: string;
  notes: string;
  registTime: string;
  updateTime: string;
};

export type FunctionVariablesParams = {
  functionType: number;
};

export type FunctionTypeParams = {
  dataTypeNumber: number;
};
