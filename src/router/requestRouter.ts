import express, { Router } from "express";
import { StatusCodes } from "http-status-codes";
import Request from "../models/request.ts";
import User from "../models/user.ts";
import auth from "../middleware/auth.ts";
import type {IRequest, IUser} from "../types/models.ts"

const router: Router = express.Router();

//post a request
router.post("", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  const request = new Request(req.body);//type this?

  try {
    const owner:IUser | null = await User.findById(request.owner); //type this, either undefined or user
    if (!owner) {
      return res.status(StatusCodes.NOT_FOUND).send({ error: "No user with this id" });
    }

    await request.save();
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//get a user's requests
router.get("/:userId", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const requests: IRequest[] | null = await Request.find({ owner: req.params._id });

    if (requests.length === 0) {
      return res.send("No requests for this user yet, add a request first.");
    }

    res.send(requests);
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

//get all requests
router.get("", auth, async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const requests: Request[] = await Request.find({});

    if (requests.length === 0) {
      return res.send("No requests yet, add a request first.");
    }

    res.send(requests);
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send({ error: error.message });
  }
});

export default router;
