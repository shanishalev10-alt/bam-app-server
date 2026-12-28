import { Model, Schema, Document, type HydratedDocument } from "mongoose";
import { UserClass } from "../models/user.ts";
import type { JwtPayload } from "jsonwebtoken";

export interface IUser {
  name: string;
  email: string;
  password: string;
  personalNumber: number;
  tokens: { token: string; _id: string }[];
  resetToken?: string;
  isAdmin?: boolean;
}

// export interface IRequest {
//   name: string;
//   email: string;
//   password: string;
//   personalNumber: number;
//   tokens: { token: string; _id: string }[];
//   resetToken?: string;
//   isAdmin?: boolean;
// }

export type UserCombinedModel = Model<IUser, {}, Pick<UserClass, "generateAuthToken">, {}> &
  Pick<typeof UserClass, "findByCredentials">;

// export type RequestCombinedModel = Model<IRequest, {}, Pick<UserClass, "generateAuthToken">, {}> &
//   Pick<typeof UserClass, "findByCredentials">;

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
  token: string;
  _id: string;
  expirationDate: Date;
}

export interface AllowedFilters {
  date?: {
    $gte?: Date;
    $lte?: Date;
  };
  type?: "השחרה" | "אישור כניסה" | "קידוד חוגר" | "חתימת טופס שוס";
  status?: "פתוח" | "סגור";
  approved?: boolean;
  owner?: number;
}

export interface FiltersAndSort extends AllowedFilters {
  sortBy?: string;
  limit?: number;
  skip?: number;
}
