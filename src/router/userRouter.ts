import express, { Router } from "express";
import { StatusCodes } from "http-status-codes";
import sendMail from "../mail.ts";
import jwt from "jsonwebtoken";
import User from "../models/user.ts";
import auth from "../middleware/auth.ts";
import type { IUser, IUserDoc } from "../types/types.ts";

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
    const { token, expirationDate } = await user.generateAuthToken();
    await user.save();

    res.status(StatusCodes.CREATED).send({ user, token, expirationDate });
  } catch (error: any) {
    console.log(error);
    res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
  }
});

//log in user
router.post(
  "/login",
  async (req: express.Request<{ email: string; password: string }>, res: express.Response): Promise<any> => {
    //add token removal if 5 or more tokens
    try {
      const user = await User.findByCredentials(req.body.email, req.body.password); //type this
      const { token, expirationDate } = await user.generateAuthToken();

      res.send({ user, token, expirationDate });
    } catch (error: any) {
      console.log(error);
      res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
    }
  }
);

//log out user
router.post("/logout", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    req.user!.tokens = req.user!.tokens.filter((token) => token.token !== req.token);
    await req.user!.save();
    res.send();
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

router.post(
  "/resetPasswordLink/:email",
  async (req: express.Request<{ email: string }>, res: express.Response): Promise<any> => {
    try {
      const [user] = await User.find({ email: req.params.email });

      if (!user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .send({ error: "There is no user registrated on this email." });
      }
      console.log(user);
      const expirationDate: Date = new Date(new Date().setHours(new Date().getHours() + 15));

      const jwtString = process.env.JWT_STRING ?? "123";
      const resetToken: string = jwt.sign(
        { _id: user._id.toString(), expirationDate: expirationDate.toISOString() },
        jwtString
      );
      console.log(resetToken);
      user.resetToken = resetToken;
      await user.save();

      sendMail(`${process.env.BASE_CLIENT_URL}/resetPassword?resetToken=${resetToken}`, req.params.email); //add"resetToken=${resetToken}""
      res.send({ resetToken, expirationDate });
    } catch (error: any) {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
    }
  }
);

router.patch(
  "/changePassword",
  async (
    req: express.Request<{}, {}, { newPassword: string }, { resetToken: string }>,
    res: express.Response
  ): Promise<any> => {
    try {
      if (!req.query.resetToken) {
        return res.status(StatusCodes.UNAUTHORIZED).send({ error: "Please authenticate." });
      }

      const [user] = await User.find({ resetToken: req.query.resetToken });

      if (!user) {
        return res.status(StatusCodes.UNAUTHORIZED).send({ error: "Token not found" });
      }

      user.password = req.body.newPassword;

      console.log(user);
      await user.save();
      res.send("password has been successfully changed.");
    } catch (error: any) {
      res.status(StatusCodes.UNAUTHORIZED).send({ error: error.message });
    }
  }
);


router.patch(
  "/:userId",
  auth,
  async (
    req: express.Request<{ userId: string }, {}, { name?: string; email?: string; personalNumber?: string }>,
    res: express.Response
  ): Promise<any> => {
    const allowedUpdates = ["name", "email", "personalNumber"] as const;
    type allowedUpdateField = (typeof allowedUpdates)[number];
    const updates = Object.keys(req.body  || {});
    const isValid = updates.every((update) => allowedUpdates.includes(update as allowedUpdateField));

    if (!isValid) {
      return res.status(StatusCodes.BAD_REQUEST).send({ error: "Invalid updates" });
    }

    try {
      const user: IUserDoc | null = await User.findById(req.params.userId); //type user

      if (!user) {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "No user with this id" });
      }
      
      updates.forEach((update) => ((user as any)[update] = (req.body as any)[update]));

      await user.save();
      res.send(user);
    } catch (error: any) {
      if (error.name === "CastError") {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "Not a valid id!" });
      }

      res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
    }
  }
);

export default router;
