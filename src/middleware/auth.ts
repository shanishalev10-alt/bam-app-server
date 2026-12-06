import express from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import User from "../models/user.ts";

const auth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const token: string = req.header("Authorization").replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_STRING); //type this
    const user = await User.findOne({ _id: decoded._id, "tokens.token": token }); //type this

    if (!user) {
      throw new Error();
    }

    req.token = token;//type req better
    req.user = user;
    next();
  } catch (error) {//type this error
    console.log(error)
    res.status(StatusCodes.UNAUTHORIZED).send({ error: "Please authenticate." });
  }
};

export default auth;
