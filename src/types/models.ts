import { Model, Schema } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  password: string;
  personalNumber: number;
  tokens: string[];
  isAdmin?: boolean;
};

export interface UserModelType extends Model<IUser> {
  findByCredentials(email: string, password: string): Promise<any>;
}

export interface UserMethods {
  generateAuthToken(): Promise<any>;
}

export type IRequest = {
  type: string;
  owner: Schema.Types.ObjectId;
  details: string;
  date: Date;
  status: "open" | "closed";
  approved?: boolean;
  refusalReason?: string;
};

export type RequestModelType = Model<IRequest>;
