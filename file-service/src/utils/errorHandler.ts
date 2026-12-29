import { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { ApiError } from "./apiError";
import { StatusCodes, getReasonPhrase } from "http-status-codes";

// Safe, fixed messages for known body-parser errors (never echo err.message).
const CLIENT_ERROR_MESSAGES: Record<string, string> = {
  "entity.parse.failed": "Invalid JSON body",
  "entity.too.large": "Request body too large",
  "encoding.unsupported": "Unsupported content encoding",
  "charset.unsupported": "Unsupported charset",
};

export const errorHandler: ErrorRequestHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      console.error(`[${req.method}] ${req.originalUrl}`, err);
    }
    res.status(err.statusCode).json({
      statusCode: err.statusCode,
      message: err.message,
      success: false,
      errors: err.errors,
    });
    return;
  } else if (err?.code === 11000) {
    res.status(StatusCodes.CONFLICT).json({
      statusCode: StatusCodes.CONFLICT,
      message: "Email already exists",
      success: false,
      errors: err.errors,
    });
    return;
  }

  // Client errors raised by middleware (body-parser: malformed JSON -> 400,
  // body too large -> 413, ...). They carry a 4xx `status`/`statusCode`.
  const status = err?.status ?? err?.statusCode;
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    res.status(status).json({
      statusCode: status,
      message: CLIENT_ERROR_MESSAGES[err?.type] ?? getReasonPhrase(status),
      success: false,
      errors: [],
    });
    return;
  }

  console.error(`[${req.method}] ${req.originalUrl}`, err);

  res.status(500).json({
    statusCode: 500,
    message: "Internal Server Error",
    success: false,
    errors: [],
  });
};
