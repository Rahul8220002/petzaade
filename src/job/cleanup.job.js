import cron from "node-cron";
import Auth from "../models/auth.model.js";
import AuthToken from "../models/authToken.model.js";

export const deleteUnregisteredUsers = async () => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  const cutoff2 = Date.now() - 3 * 60 * 1000;
  const result = await Auth.deleteMany({
    isRegistered: false,
    role: { $ne: "admin" },
    createdAt: { $lt: cutoff }
  });
  const result2 = await AuthToken.deleteMany({
    blacklist: true,
    loggedOutAt: { $lt: cutoff2 }
  });

};
cron.schedule("*/10 * * * *", deleteUnregisteredUsers);