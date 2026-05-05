import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import { demoProducts } from "./demoProducts.js";

dotenv.config();

const seed = async () => {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(demoProducts);
  console.log("Products seeded successfully");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
