import { Model, Schema, Document, HydratedDocument } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/user.ts";

const LOG_IN_ERROR = "Unable to log in";

class UserClass {
  async generateAuthToken(this:UserCombinedDocument) {
    const user = this;
    const expirationDate: Date = new Date(new Date().setHours(new Date().getHours() + 15));
    const token: { token: string; _id: string } = jwt.sign(
      {
        _id: user._id.toString(),
        expirationDate: expirationDate.toISOString()
      },
      process.env.JWT_STRING
    );

    if (user.tokens.length >= 5) {
      user.tokens = user.tokens.slice(-4);
    }

    user.tokens = user.tokens.concat({ token });
    await user.save();
    return { token, expirationDate };
  }

  static async findByCredentials(email: string, password: string) {
    const user: UserCombinedDocument | null = await User.findOne({ email });

    if (!user) {
      throw new Error(LOG_IN_ERROR);
    }

    const isMatch: boolean = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new Error(LOG_IN_ERROR);
    }

    return user;
  }
}

export interface IUser {
  // _id?:string;//should this be here?
  name: string;
  email: string;
  password: string;
  personalNumber: number;
  tokens: { token: string; _id: string }[];
  resetToken?: { token: string; _id: string };
  isAdmin?: boolean;
}

export type UserCombinedModel = Model<IUser, {}, Pick<UserClass, "generateAuthToken">, {}> &
  Pick<typeof UserClass, "findByCredentials">;

export type UserCombinedDocument = HydratedDocument<IUser, Pick<UserClass, "generateAuthToken">, {}, {}>;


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
