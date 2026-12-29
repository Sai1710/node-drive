import { NextFunction, Request, Response } from "express";
import { ACCESS_TOKEN_SECRET } from "../../config/env.configuration";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ApiError } from "../../utils/apiError";
import { TUserDocument } from "../../types/user";

class FileMiddleware {
  static validateToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const accessToken = req.headers["authorization"]?.replace("Bearer ", "");
    if (!accessToken) {
      throw new ApiError(401, "Invalid access token");
    }

    if (!ACCESS_TOKEN_SECRET) {
      throw new ApiError(500, "Something went wrong.");
    }

    const decodedUser = jwt.verify(
      accessToken,
      ACCESS_TOKEN_SECRET
    ) as JwtPayload;

    req.auth = decodedUser as TUserDocument;
    next();
  };
}

export default FileMiddleware;
