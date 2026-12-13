import { IUser } from "./src/types/types.ts";

declare module "jsonwebtoken";
declare module "bcrypt";
declare module "cors";


declare global {
  declare namespace Express {
    export interface Request {
      user?: IUser extends {_id?:string}; //change this to the one that has .save on it
      token?: string;
    }
  }
}