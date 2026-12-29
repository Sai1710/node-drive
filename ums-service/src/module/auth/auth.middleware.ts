import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import { ApiError } from "../../utils/apiError";
import { StatusCodes } from "http-status-codes";
import sessionModel from "../../database/model/session.model";
import { JWT_PUBLIC_KEY } from "../../config/env.configuration";
import { ZodObject } from "zod";
import { INVALID_ACCESS_TOKEN } from "../../constants/response";

export const validateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let decodedToken;
  try {
    const accessToken = req.headers["authorization"]?.replace("Bearer ", "");
    if (!accessToken) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_ACCESS_TOKEN);
    }

    decodedToken = jwt.verify(accessToken, JWT_PUBLIC_KEY, {
      algorithms: ["RS256"],
      issuer: "ums-service",
      audience: "drive-api",
    }) as JwtPayload;
  } catch (error) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_ACCESS_TOKEN);
  }

  if (!decodedToken.sid) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_ACCESS_TOKEN);
  }

  const { sid } = decodedToken;

  const session = await sessionModel.findOne({
    _id: sid,
    revoked_at: null,
    expires_at: { $gt: new Date() },
  });

  if (!session) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_ACCESS_TOKEN);
  }

  req.auth = {
    sub: session.user_id.toString(),
    sid,
  };
  next();
};

export const validateRequestBody =
  (schema: ZodObject) => (req: Request, res: Response, next: NextFunction) => {
    const resp = schema.safeParse(req.body);
    if (!resp.success) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "Invalid Data",
        resp.error.issues
      );
    }
    next();
  };
