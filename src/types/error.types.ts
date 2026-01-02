import type { ERROR_CODES } from "@/lib/constants";

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export interface AppError {
  code: ErrorCode;
  message: string;
  details?: unknown;
  statusCode?: number;
  timestamp?: string;
}

export class CustomError extends Error {
  readonly code: ErrorCode;
  readonly statusCode?: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, statusCode?: number, details?: unknown) {
    super(message);

    this.name = "CustomError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}
