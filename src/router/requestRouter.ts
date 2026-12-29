import express, { Router } from "express";
import { StatusCodes } from "http-status-codes";
import Request from "../models/request.ts";
import User from "../models/user.ts";
import auth from "../middleware/auth.ts";
import type { AllowedFilters, FiltersAndSort } from "../types/types.ts";
import isAdmin from "../middleware/isAdmin.ts";

const router: Router = express.Router();

const ASC_NUMBER = 1;
const DESC_NUMBER = -1;

const buildFilters: (query: any, allowedFilters: string[]) => AllowedFilters = (query, allowedFilters) => {
  const filters: AllowedFilters = {};

  for (let key of allowedFilters) {
    if ((query as any)[key]) {
      if (key === "endDate") {
        filters.date = filters.date || {};
        filters.date.$lte = new Date((query as any)[key]);
      } else if (key === "startDate") {
        filters.date = filters.date || {};
        filters.date.$gte = new Date((query as any)[key]);
      } else {
        (filters as any)[key] = (query as any)[key];
      }
    }
  }
  return filters;
};

//post a request
router.post("", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  const request = new Request({ ...req.body, owner: req.user!.personalNumber });

  try {
    await request.save();
    return res.status(StatusCodes.CREATED).send(request);
  } catch (error: any) {
    console.log(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//get a user's requests
router.get(
  "/myRequests",
  auth,
  async (req: express.Request<{}, {}, {}, FiltersAndSort>, res: express.Response): Promise<any> => {
    let sort: {} | { $date: number };
    if (req.query.sortBy) {
      sort = { date: req.query.sortBy === "desc" ? DESC_NUMBER : ASC_NUMBER };
    } else {
      sort = {};
    }

    try {
      if (req.query.status === "פתוח" && req.query.approved) {
        return res.status(StatusCodes.BAD_REQUEST).send({ error: "Filters are not valid" });
      }

      let requests;
console.log(req.query)
      const filters = buildFilters(req.query, ["type", "status", "approved", "endDate", "startDate"]);

      if (req.query.limit) {
        requests = await Request.find({ ...filters, owner: req.user!.personalNumber })
          .sort(sort)
          .limit(Number(req.query.limit) || 50)
          .skip(Number(req.query.skip) * Number(req.query.limit) || 0);
      } else {
        requests = await Request.find({ ...filters, owner: req.user!.personalNumber }).sort(sort);
      }

      if (requests.length === 0) {
        return res.send("No requests yet, or none that fit the parameters. add a request first.");
      }

      const numberOfDocs = await Request.countDocuments({ ...filters, owner: req.user!.personalNumber})
      console.log(numberOfDocs, "num")
      res.send({requests, docCount:numberOfDocs});
    } catch (error: any) {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
    }
  }
);

//get all requests by filters
router.get(
  "",
  auth,
  isAdmin,
  async (req: express.Request<{}, {}, {}, FiltersAndSort>, res: express.Response): Promise<any> => {
    let sort: {} | { $date: number };
    if (req.query.sortBy) {
      sort = { date: req.query.sortBy === "desc" ? DESC_NUMBER : ASC_NUMBER };
    } else {
      sort = {};
    }

    try {
      if (req.query.status === "פתוח" && req.query.approved) {
        return res.status(StatusCodes.BAD_REQUEST).send({ error: "Filters are not valid" });
      }

      let requests;

      const filters = buildFilters(req.query, [
        "type",
        "status",
        "approved",
        "endDate",
        "startDate",
        "owner"
      ]);

      if (req.query.limit) {
        requests = await Request.find({...filters})
          .sort(sort)
          .limit(Number(req.query.limit) || 50)
          .skip(Number(req.query.skip) * Number(req.query.limit) || 0);
      } else {
        requests = await Request.find(filters).sort(sort);
      }

      if (requests.length === 0) {
        return res.send("No requests yet, or none that fit the parameters. add a request first.");
      }
      
      const numberOfDocs = await Request.countDocuments(filters)
      console.log(numberOfDocs, "num")

      res.send({requests, docCount:numberOfDocs});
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
      | {
          approved: true;
        }
      | {
          approved: false;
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
      console.log(req.body, "body");
      request.status = "סגור";
      request.approved = req.body.approved

      if (!req.body.approved && req.body.refusalReason) {
        request.refusalReason = req.body.refusalReason;
      }

      await request.save();
      res.send(request);
    } catch (error: any) {
      console.log(error);
      if (error.name === "CastError") {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "Not a valid id!" });
      }
      res.status(StatusCodes.BAD_REQUEST).send({ error: error.message });
    }
  }
);

router.get(
  "/:requestId",
  auth,
  async (req: express.Request<{ requestId: string }>, res: express.Response): Promise<any> => {
    try {
      const request = await Request.findById(req.params.requestId);

      if (!request) {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "No request with this id" });
      }

      const users = await User.find({ personalNumber: request.owner });

      if (!users[0]._id) {
        throw new Error("request owner invalid");
      }

      request.owner = users[0];

      res.send({ ...request._doc, owner: users[0] });
    } catch (error: any) {
      if (error.name === "CastError") {
        return res.status(StatusCodes.NOT_FOUND).send({ error: "Not a valid id!" });
      }

      res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
    }
  }
);

export default router;
