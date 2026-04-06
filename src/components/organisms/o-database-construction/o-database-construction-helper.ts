import { EMPTY_DATA } from "@/lib/constants";
import { PROCESS_RESULT, type ProcessResult } from "@/types";

export const getProcessResultLabel = (
  processResult: string,
  t: (key: string) => string,
): string => {
  if (!processResult) return EMPTY_DATA;

  const matchedKey = (Object.values(PROCESS_RESULT) as ProcessResult[]).find((key) =>
    processResult.includes(key),
  );

  if (!matchedKey) return processResult;

  let label = EMPTY_DATA;

  switch (matchedKey) {
    case PROCESS_RESULT.BEFORE_PROCESSING:
      label = t("databaseConstruction.processResult.beforeProcessing");
      break;
    case PROCESS_RESULT.PROCESSING:
      label = t("databaseConstruction.processResult.processing");
      break;
    case PROCESS_RESULT.SUCCESS:
      label = t("databaseConstruction.processResult.success");
      break;
    case PROCESS_RESULT.FAILURE:
      label = t("databaseConstruction.processResult.failure");
      break;
    case PROCESS_RESULT.NONE:
      label = t("databaseConstruction.processResult.none");
      break;
    default:
      return processResult;
  }

  return processResult.replace(matchedKey, label);
};
