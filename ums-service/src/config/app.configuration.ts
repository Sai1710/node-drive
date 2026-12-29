import express from "express";
import cors from "cors";
import indexRouter from "../module/index.router";
import { StatusCodes } from "http-status-codes";
import { ApiError } from "../utils/apiError";
import { errorHandler } from "../utils/errorHandler";

class App {
  app: express.Express;

  constructor() {
    this.app = express();
    this.configureApplication();
  }

  private configureApplication() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: false }));

    this.app.use(indexRouter);

    this.app.use((req, _res, next) => {
      next(
        new ApiError(StatusCodes.NOT_FOUND, `Cannot ${req.method} ${req.path}`)
      );
    });

    this.app.use(errorHandler);
  }
}

export default App;
