import express from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import User from "../models/user.ts";
import type { DecodedType } from "../types/types.ts";

const auth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const jwtString = process.env.JWT_STRING ?? "123";
    const token: string|undefined = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new Error("No token")
    }

    const decoded= jwt.verify(token, jwtString) as DecodedType; //type this//get the date of expiry

    const user = await User.findOne({ _id: decoded._id, "tokens.token": token });

    const now = new Date();

    if (!user) {
      throw new Error("Please authenticate.");
    } else if (decoded.expirationDate < now) {
      throw new Error("Authentication time lapsed.");
    }

    req.token = token;
    req.user = user;
    next();
  } catch (error: any) {
    // if ()
    console.log(error);
    res.status(StatusCodes.UNAUTHORIZED).send({ error: error.message });
  }
};

export default auth;
