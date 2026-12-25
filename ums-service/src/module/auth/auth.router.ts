import { Router } from "express";
import {
  LOGIN_ROUTE,
  LOGOUT_ROUTE,
  REFRESH_SESSION_ROUTE,
  SIGNUP_ROUTE,
} from "./auth.endpoints";
import { validateRequestBody, validateToken } from "./auth.middleware";
import AuthControllers from "./auth.controllers";
import { loginSchema, refreshSessionSchema, signupSchema } from "./auth.schema";

class AuthRouter {
  router: Router;

  constructor() {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes() {
    this.router.post(
      SIGNUP_ROUTE,
      validateRequestBody(signupSchema),
      AuthControllers.signup
    );
    this.router.post(
      LOGIN_ROUTE,
      validateRequestBody(loginSchema),
      AuthControllers.login
    );
    this.router.post(
      REFRESH_SESSION_ROUTE,
      validateRequestBody(refreshSessionSchema),
      AuthControllers.refreshSession
    );
    this.router.post(LOGOUT_ROUTE, [validateToken], AuthControllers.logout);
  }
}

export default new AuthRouter().router;
