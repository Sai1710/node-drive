import App from "./config/app.configuration";
import { PORT } from "./config/env.configuration";
import { connectToDB } from "./database/dbConnect";

const startApp = async () => {
  const appConfiguration = new App();
  const app = appConfiguration.app;

  await connectToDB();

  app.listen(PORT, () => {
    console.log(`App is listening on Port ${PORT}`);
  });
};

startApp();
