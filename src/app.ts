import express, { type Application } from "express";
import { corsMiddleware } from "./cors.ts";
import "./db/mongoose.ts";
import userRouter from "./router/userRouter.ts";
import requestRouter from "./router/requestRouter.ts";

const app: Application = express();
const port = process.env.PORT || 3000;

app.use(corsMiddleware);
app.use(express.json());

app.get("/", (req: express.Request, res: express.Response) => {
  res.send("Hello World!");
});

app.use("/users", userRouter);
app.use("/requests", requestRouter);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

export default app;
