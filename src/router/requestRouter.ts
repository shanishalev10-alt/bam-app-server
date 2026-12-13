import express, { Router } from "express";
import { StatusCodes } from "http-status-codes";
import Request from "../models/request.ts";
import User from "../models/user.ts";
import auth from "../middleware/auth.ts";
import type { IRequest, IUser } from "../types/types.ts";
import isAdmin from "../middleware/isAdmin.ts";

const router: Router = express.Router();

const ASC_NUMBER = 1;
const DESC_NUMBER = -1;

//post a request
router.post("", auth, async (req:express.Request, res: express.Response): Promise<any> => {
  const request = new Request({ ...req.body, owner: req.user!._id });                      

  try {
    const owner: IUser | null = await User.findById(request.owner); //type this, either undefined or user
    if (!owner) {
      return res.status(StatusCodes.NOT_FOUND).send({ error: "No user with this id" });
    }

    await request.save();
    return res.status(StatusCodes.CREATED).send(request);
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//get a user's requests
router.get("/myRequests", auth, async (req:express.Request, res: express.Response): Promise<any> => {
  try {
    const requests: IRequest[] | [] = await Request.find({ owner: req.user!._id });

    if (requests.length === 0) {
      return res.send("No requests for this user yet, add a request first.");
    }

    res.send(requests);
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//get all requests by filters
//add sort
router.get(
  "",
  auth,
  isAdmin,
  async (
    req: express.Request<
      { sort?: string; limit?: string; skip?: string },
      {},
      {
        date?: {
          $gte: Date;
          $lte: Date;
        };
        type?: "השחרה" | "אישור כניסה" | "קידוד חוגר" | "חתימת טופס שוס";
        status?: "פתוח" | "סגור";
        approved?: boolean;
      }
    >,
    res: express.Response
  ): Promise<any> => {
    let sort: {} | { $date: number };
    if (req.query.sortBy) {
      sort = { date: req.query.sortBy === "desc" ? DESC_NUMBER : ASC_NUMBER };
    } else {
      sort = {};
    }
    // const filterObjectTag: unique symbol = Symbol("Filtered object Tag")
    // type FilterObject = {
    //   __brand__: typeof filterObjectTag;
    //   date?: {
    //     $gte: Date;
    //     $lte: Date;
    //   };
    //   type?: "השחרה" | "אישור כניסה" | "קידוד חוגר" | "חתימת טופס שוס";
    //   status?: "פתוח" | "סגור";
    //   approved?: boolean;
    // };

    try {
      // if (req.body.dates) {
      //   const startDate = new Date(req.body.dates.start);
      //   const endDate = new Date(req.body.dates.end);
      //   filterObject.date = { $gte: startDate, $lte: endDate };
      // }

      if (req.body.status === "פתוח" && req.body.approved) {
        return res.status(StatusCodes.BAD_REQUEST).send({ error: "Filters are not valid" });
      }

      let requests;

      if (req.query.limit) {
        requests = await Request.find(req.body || {})
          .sort(sort)
          .limit(Number(req.query.limit) || 50)
          .skip(Number(req.query.skip) * Number(req.query.limit) || 0);
        console.log("limit");
      } else {
        requests = await Request.find(req.body || {}).sort(sort);
      }

      if (requests.length === 0) {
        return res.send("No requests yet, or none that fit the parameters. add a request first.");
      }

      res.send(requests);
    } catch (error: any) {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
    }
  }
);

router.patch(
  "/reply/:requestId",
  auth,
  isAdmin,
  async (
    req: express.Request<
      { requestId: string },
      {},
      {
        approved: string;
        refusalReason?: string;
      }
    >,
    res: express.Response
  ): Promise<any> => {
    try {
      const request = await Request.findById(req.params.requestId);

      if (!request) {
        return res.status(StatusCodes.BAD_REQUEST).send({ error: "No request with this id" });
      }

      if (request.status === "סגור") {
        return res.status(StatusCodes.BAD_REQUEST).send({ error: "Cannot reply to a closed request." });
      }

      request.status = "סגור";
      request.approved = req.body.approved === "true";

      if (req.body.approved === "false" && req.body.refusalReason) {
        request.refusalReason = req.body.refusalReason;
      }

      await request.save();
      res.send(request);
    } catch (error: any) {
      if (error.name === "CastError") {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "Not a valid id!" });
      }
      res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
    }
  }
);

export default router;
