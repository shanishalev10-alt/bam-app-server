import { Model, Schema, Document, type HydratedDocument } from "mongoose";
import { UserClass } from "../models/user.ts";
import type { JwtPayload } from "jsonwebtoken";


export interface IUser {
  // _id?:string;//should this be here?
  name: string;
  email: string;
  password: string;
  personalNumber: number;
  tokens: { token: string; _id: string }[];
  resetToken?: string;
  isAdmin?: boolean;
}

export type UserCombinedModel = Model<IUser, {}, Pick<UserClass, "generateAuthToken">, {}> &
  Pick<typeof UserClass, "findByCredentials">;

export type UserCombinedDocument = HydratedDocument<IUser, Pick<UserClass, "generateAuthToken">, {}, {}>;

export interface OptionalUserProperties extends Omit<UserCombinedDocument, "password" | "tokens"> {}

export interface IUserDoc extends IUser, Document {}
// export interface IUserModel extends Model<IUserDoc> {}

export interface UserModelType extends Model<IUser> {
  findByCredentials(email: string, password: string): Promise<any>;
}

export interface UserMethods {
  generateAuthToken: () => Promise<any>;
}

export type IRequest = {
  type: string;
  owner: Schema.Types.ObjectId;
  details: string;
  date: Date;
  status: "פתוח" | "סגור";
  approved?: boolean;
  refusalReason?: string;
};

export type RequestModelType = Model<IRequest>;


export interface DecodedType extends JwtPayload {
  token:string,
  _id:string,
  expirationDate: Date
}