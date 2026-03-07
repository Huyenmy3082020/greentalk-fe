/** History record for database construction file reflection */
export interface DatabaseConstructionHistory {
  /** Unique identifier */
  id: string;
  /** Upload datetime string */
  uploadedAt: string;
  /** Processing datetime string */
  processedAt: string;
  /** Processing result label */
  result: string;
}
