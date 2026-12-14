import express from "express";
import { StatusCodes } from "http-status-codes";

const isAdmin = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    if (!req.user || req.user.isAdmin === undefined || req.user.isAdmin === false) {
      throw new Error("Only admins have access");
    }

    next();
  } catch (error: any) {
    res.status(StatusCodes.UNAUTHORIZED).send({ error: error.message });
  }
};

export default isAdmin;
