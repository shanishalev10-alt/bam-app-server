import { IUserDoc } from "./src/types/types.ts";

declare module "jsonwebtoken";
declare module "bcrypt";
declare module "cors";


declare global {
  declare namespace Express {
    export interface Request {
      user?: IUserDoc
      token?: string;
    }
  }
}