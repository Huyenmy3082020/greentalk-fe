import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

export type DataType = {
  dataTypeNumber: number;
  dataTypeName: string;
};

export interface DataTypeOption extends ASelectOption<DataType> {
  value: string;
  label: string;
}
