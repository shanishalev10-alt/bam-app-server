import express, { Router } from "express";
import { StatusCodes } from "http-status-codes";
import sendMail from "../mail.ts";
import jwt from "jsonwebtoken";
import User from "../models/user.ts";
import auth from "../middleware/auth.ts";

const TOKEN_EXPIRATION_HOURS = 1

const router: Router = express.Router();

//post a new user
router.post("", async (req: express.Request, res: express.Response): Promise<any> => {
  const user = new User({ ...req.body, isAdmin: false }); //so that only i can decide admins

  try {
    const { token, expirationDate } = await user.generateAuthToken();
    await user.save();

    res.status(StatusCodes.CREATED).send({ user, token, expirationDate });
  } catch (error: any) {
    console.log(error.message);
    res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
  }
});

//log in user
router.post(
  "/login",
  async (req: express.Request<{ email: string; password: string }>, res: express.Response): Promise<any> => {
    try {
      const user = await User.findByCredentials(req.body.email, req.body.password);
      const { token, expirationDate } = await user.generateAuthToken();

      res.send({ user, token, expirationDate });
    } catch (error: any) {
      console.log(error.message);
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
      const expirationDate: Date = new Date(new Date().setHours(new Date().getHours() + TOKEN_EXPIRATION_HOURS));

      const jwtString = process.env.JWT_STRING ?? "123";
      const resetToken: string = jwt.sign(
        { _id: user._id.toString(), expirationDate: expirationDate.toISOString() },
        jwtString
      );
      user.resetToken = resetToken;
      await user.save();

      sendMail(
        `Press this link to reset your password. It is only valid for 60 minutes.${process.env.BASE_CLIENT_URL}/changePassword?resetToken=${resetToken}`,
        req.params.email
      );
      res.send({ resetToken, expirationDate });
    } catch (error: any) {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
    }
  }
);

router.patch(
  "/changePassword/:resetToken",
  async (
    req: express.Request<{ resetToken: string }, {}, { newPassword: string }, {}>,
    res: express.Response
  ): Promise<any> => {
    try {
      if (!req.params.resetToken) {
        throw new Error("Please authenticate.");
      }

      const [user] = await User.find({ resetToken: req.params.resetToken });

      if (!user) {
        throw new Error("Token not found");
      }

      user.password = req.body.newPassword;

      await user.save();
      res.send(user);
    } catch (error: any) {
      console.log(error);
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
    const updates = Object.keys(req.body || {});
    const isValid = updates.every((update) => allowedUpdates.includes(update as allowedUpdateField));

    if (!isValid) {
      return res.status(StatusCodes.BAD_REQUEST).send({ error: "Invalid updates" });
    }

    try {
      if (!req.user) {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "No req.user with this id" });
      }

      updates.forEach((update) => ((req.user as any)[update] = (req.body as any)[update]));

      await req.user.save();
      res.send(req.user);
    } catch (error: any) {
      if (error.name === "CastError") {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "Not a valid id!" });
      }

      res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
    }
  }
);

export default router;
