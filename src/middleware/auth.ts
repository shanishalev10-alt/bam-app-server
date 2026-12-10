import express from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import User from "../models/user.ts";

const auth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const token: string = req.header("Authorization").replace("Bearer ", "");
    const decoded: { _id: string; expirationDate: Date } = jwt.verify(token, process.env.JWT_STRING); //type this//get the date of expiry
    const user = await User.findOne({ _id: decoded._id, "tokens.token": token }); //type this?

    const now = new Date();

    if (!user) {
      throw new Error("Please authenticate.");
    } else if (decoded.expirationDate < now) {
      throw new Error("Authentication time lapsed.");
    }

    req.token = token; //type req better
    req.user = user;
    next();
  } catch (error) {
    //type this error
    console.log(error);
    res.status(StatusCodes.UNAUTHORIZED).send({ error: error.message });
  }
};

export default auth;
