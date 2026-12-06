import express, { Router } from "express";
import { StatusCodes } from "http-status-codes";
import User from "../models/user.ts";
import auth from "../middleware/auth.ts";
import type { IUser } from "../types/models.ts";

const router: Router = express.Router();

router.get("", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const users: IUser[] = await User.find({});

    res.send(users);
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//post a new user
router.post("", async (req: express.Request, res: express.Response): Promise<any> => {
  const user = new User({ ...req.body, isAdmin: false }); //so that only i can decide admins

  try {
    const {token}: string = await user.generateAuthToken();
    await user.save();

    res.status(StatusCodes.CREATED).send({ user, token, });
  } catch (error: any) {
    console.log(error);
    res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
  }
});

//log in user
router.post("/login", async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const user = await User.findByCredentials(req.body.email, req.body.password); //type this
    const token: string = await user.generateAuthToken();

    res.send({ user, token });
  } catch (error: any) {
    console.log(error);
    res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
  }
});

//log out user
router.post("/logout", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    req.user.tokens = req.user.tokens.filter((token) => token.token !== req.token);
    await req.user.save();
    res.send();
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//log out all devices for user
router.post("/logoutAll", auth, async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    req.user.tokens = []; //type req better
    await req.user.save();
    res.send();
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

export default router;
