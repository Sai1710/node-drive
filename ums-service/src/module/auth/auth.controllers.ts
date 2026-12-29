import { Request, Response } from "express";

import { ApiError } from "../../utils/apiError";
import userModel from "../../database/model/user.model";
import { ApiResponse } from "../../utils/apiResponse";
import { TUserDocument } from "../../types/user";
import { StatusCodes } from "http-status-codes";
import sessionModel from "../../database/model/session.model";
import AuthService from "./auth.service";
import { SESSION_AGE } from "../../constants";
import {
  INVALID_ACCESS_TOKEN,
  INVALID_CREDENTIALS,
  INVALID_REFRESH_TOKEN,
  SESSION_NOT_FOUND,
  USER_LOGGED_OUT,
  USER_LOGIN,
  USER_REGISTERED,
} from "../../constants/response";

// Express 5 forwards rejected promises from async handlers to the error
// handler, so controllers just throw.
class AuthControllers {
  static async signup(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    await userModel.create({
      email,
      password,
    });

    res
      .status(StatusCodes.CREATED)
      .json(new ApiResponse(StatusCodes.CREATED, {}, USER_REGISTERED));
  }

  static async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    const existingUser: TUserDocument | null = await userModel.findOne({
      email,
    });
    const doesPasswordMatch = await existingUser?.comparePassword(password);
    if (!existingUser?._id || !doesPasswordMatch) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_CREDENTIALS);
    }

    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];

    const refreshToken = AuthService.generateRefreshToken();
    const refreshTokenHash = AuthService.hashRefreshToken(refreshToken);

    const session = await sessionModel.create({
      user_id: existingUser._id,
      refresh_token_hash: refreshTokenHash,
      ip_address: ipAddress,
      user_agent: userAgent,
      issued_at: new Date(),
      expires_at: new Date(Date.now() + SESSION_AGE),
    });

    const accessToken = session.generateAccessToken();

    res
      .status(StatusCodes.OK)
      .json(
        new ApiResponse(
          StatusCodes.OK,
          { access_token: accessToken, refresh_token: refreshToken },
          USER_LOGIN
        )
      );
  }

  static async refreshSession(req: Request, res: Response): Promise<void> {
    const { refresh_token } = req.body;

    const current = new Date();

    const hashedRefreshToken = AuthService.hashRefreshToken(refresh_token);

    const newRefreshToken = AuthService.generateRefreshToken();
    const hashedNewRefreshToken = AuthService.hashRefreshToken(newRefreshToken);

    const session = await sessionModel.findOneAndUpdate(
      {
        refresh_token_hash: hashedRefreshToken,
        revoked_at: null,
        expires_at: { $gt: new Date() },
      },
      { last_used_at: current, refresh_token_hash: hashedNewRefreshToken }
    );

    if (!session) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_REFRESH_TOKEN);
    }
    const accessToken = session.generateAccessToken();

    res.status(StatusCodes.OK).json(
      new ApiResponse(StatusCodes.OK, {
        access_token: accessToken,
        refresh_token: newRefreshToken,
      })
    );
  }

  static async logout(req: Request, res: Response): Promise<void> {
    if (!req.auth) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_ACCESS_TOKEN);
    }
    const { sub, sid } = req.auth;

    const session = await sessionModel.findOne({
      _id: sid,
      user_id: sub,
      revoked_at: null,
      expires_at: { $gt: new Date() },
    });

    if (!session) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, SESSION_NOT_FOUND);
    }

    session.revoked_at = new Date();
    await session.save();

    res
      .status(StatusCodes.OK)
      .json(new ApiResponse(StatusCodes.OK, {}, USER_LOGGED_OUT));
  }
}

export default AuthControllers;
