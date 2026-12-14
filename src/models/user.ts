import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import type { IUser, UserCombinedModel, UserCombinedDocument } from "../types/types.ts";

const LOG_IN_ERROR = "Unable to log in";
const PERSONAL_NUMBER_LENGTH = 7;
const MIN_PASSWORD_LENGTH = 7;

export const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    validate(value: string) {
      if (!value.includes("@")) {
        throw new Error("Email should include @.");
      }
    },
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minLength: MIN_PASSWORD_LENGTH,
    trim: true
  },
  personalNumber: {
    type: Number,
    validate(value: number | string) {
      //is this type ok?
      if (value.toString().length !== PERSONAL_NUMBER_LENGTH) {
        throw new Error(`Personal number should be a ${PERSONAL_NUMBER_LENGTH} digit number.`);
      }
    },
    required: true,
    unique: true,
    trim: true
  },
  tokens: [
    {
      token: {
        type: String,
        required: true
      }
    }
  ],
  resetToken: { type: String },
  isAdmin: {
    type: Boolean,
    default: false
  }
});

export class UserClass {
  async generateAuthToken(this: UserCombinedDocument) {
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

  //comment this in!
  // toJSON(this: UserCombinedDocument) {
  //   const user = this;
  //   const userObject = user.toObject();

  //   return {
  //     _id: userObject._id,
  //     name: userObject.name,
  //     email: userObject.email,
  //     personalNumber: userObject.personalNumber,
  //     isAdmin: userObject.isAdmin === true
  //   };
  // }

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

userSchema.loadClass(UserClass);

// userSchema.methods.generateAuthToken = async function () {
//   const user = this;
//   const expirationDate: Date = new Date(new Date().setHours(new Date().getHours() + 15));
//   const token: { token: string; _id: string } = jwt.sign(
//     {
//       _id: user._id.toString(),
//       expirationDate: expirationDate.toISOString()
//     },
//     process.env.JWT_STRING
//   );

//   if (user.tokens.length >= 5) {
//     user.tokens = user.tokens.slice(-4);
//   }

//   user.tokens = user.tokens.concat({ token });
//   await user.save();
//   return { token, expirationDate };
// };

//this works, just remember to comment it in in the end!
// userSchema.methods.toJSON = function () {
//   const user = this;
//   const userObject = user.toObject();
//   delete userObject.password;
//   delete userObject.tokens;

//   return userObject;
// };

// userSchema.statics.findByCredentials = async (email: string, password: string) => {
//   const user: IUserDoc | null = await User.findOne({ email });

//   if (!user) {
//     throw new Error(LOG_IN_ERROR);
//   }

//   const isMatch: boolean = await bcrypt.compare(password, user.password);

//   if (!isMatch) {
//     throw new Error(LOG_IN_ERROR);
//   }

//   return user;
// };

userSchema.pre("save", async function () {
  const user = this;
  if (user.isModified("password")) {
    user.password = await bcrypt.hash(user.password, parseInt(process.env.HASH_ROUNDS || "4")); //is this a good fix?
  }
});

const User = mongoose.model<IUser, UserCombinedModel>("User", userSchema);

export default User;
