import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

async function dropIndexIfExists(indexName) {
  const indexes = await User.collection.indexes();
  if (indexes.some((index) => index.name === indexName)) {
    await User.collection.dropIndex(indexName);
    console.log(`Dropped old index: ${indexName}`);
  }
}

async function migrateRoleIndexes() {
  await connectDB();

  await dropIndexIfExists("email_1");
  await dropIndexIfExists("phone_1");
  await dropIndexIfExists("email_role_unique");
  await dropIndexIfExists("phone_role_unique");

  await User.collection.createIndex(
    { email: 1, role: 1 },
    {
      unique: true,
      name: "email_role_unique",
      partialFilterExpression: { email: { $type: "string" } }
    }
  );
  await User.collection.createIndex(
    { phone: 1, role: 1 },
    {
      unique: true,
      name: "phone_role_unique",
      partialFilterExpression: { phone: { $type: "string" } }
    }
  );

  console.log("Role-based user indexes are ready.");
  process.exit(0);
}

migrateRoleIndexes().catch((error) => {
  console.error(error);
  process.exit(1);
});
