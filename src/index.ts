// import { Schema, model, connect } from 'mongoose';

// // 1. Create a Schema corresponding to the document interface.
// const userSchema = new Schema({
//   name: { type: String, required: true },
//   email: { type: String, required: true },
//   avatar: String
// });

// // 2. Create a Model.
// const User = model('User', userSchema);

// run().catch(err => console.log(err));

// async function run() {
//   // 3. Connect to MongoDB
//   await connect('mongodb+srv://shanishalev10_db_user:zZk5Sqh0Hizow1nN@cluster0.acay5m1.mongodb.net/bam-app');

//   const user = new User({
//     name: 'Bill',
//     email: 'bill@initech.com',
//     avatar: 'https://i.imgur.com/dM7Thhn.png'
//   });
//   await user.save();

//   const email: string = user.email;
//   console.log(email); // 'bill@initech.com'
// }

// utils/connectToDb.ts
// console.log("index");
// import mongoose from "mongoose";
// import { GridFSBucket } from "mongodb";

// let client: mongoose.Connection | null = null;
// let bucket: GridFSBucket | null = null;

// const MONGODB_URI = process.env["MONGOOSE_API_STRING"] as string;

// interface DbConnection {
//   client: mongoose.Connection;
//   bucket: GridFSBucket;
// }

// async function connectToDb(): Promise<DbConnection> {
//   if (client) {
//     return { client, bucket: bucket as GridFSBucket };
//   }

//   await mongoose.connect(MONGODB_URI);

//   client = mongoose.connection;
//   console.log(client);
//   bucket = new mongoose.mongo.GridFSBucket(client.db, {
//     bucketName: "images"
//   });

//   console.log("Connected to the Database");
//   return { client, bucket };
// }
// connectToDb();
// export default connectToDb;

import "./app.ts"