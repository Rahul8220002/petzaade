import express from "express";
import { mongodbConnection, redisConnection } from "./config/db.js";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import uploadRouter from "./routes/upload.routes.js";
import authRouter from "./routes/auth.routes.js";
import cityRouter from "./routes/city.routes.js";
import { deleteUnregisteredUsers } from "./job/cleanup.job.js";
import locationRouter from "./routes/location.routes.js";
import patCategoryRouter from "./routes/patCategory.routes.js";
import termAndConditionRouter from "./routes/termAndCondition.routes.js";
import petuserRouter from "./routes/petuser.routes.js";
import PackageRouter from "./routes/package.routes.js";
import serviceRouter from "./routes/pkgService.routes.js";
import tshirtRouter from "./routes/tshirt.routes.js";
import cartsRouter from "./routes/carts.routes.js";
import privacyPolicyRouter from "./routes/privacyPolicy.routes.js";
import bookingRouter from "./routes/booking.routes.js";
import kycRouter from "./routes/kyc.routes.js";
import tshirtCartsRouter from "./routes/tshirtCarts.routes.js";
import publicRouter from "./routes/publicOrder.routes.js";
import cmsRouter from "./routes/cms.routes.js";
import blogRouter from "./routes/blog.routes.js";
import hlepRouter from "./routes/groomerHelper.routes.js";
import breedRouter from "./routes/breed.routes.js";

const app = express();
app.use(express.json({ limit: "10mb", strict: false }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

app.get("/", (req, res) => {
  res.send("Petzaada  Backend Is Runing 🚀");
});

app.use(cors());
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBiNoJu6ynpsJawKNbNkQWgd2jyctSl8gY",
  authDomain: "patzaade.firebaseapp.com",
  projectId: "patzaade",
  storageBucket: "patzaade.firebasestorage.app",
  messagingSenderId: "152755549639",
  appId: "1:152755549639:web:30f51593b272585a9f55e2",
  measurementId: "G-3VGQZ4QEN7"
};

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10000,
  message: "Too many requests, please try again later!",
});

app.use("/public", express.static("public"));

app.use("/api/v1", publicRouter)
app.use("/api/v1/", locationRouter);
app.use(limiter);
app.use("/api/v1", uploadRouter)
app.use("/api/v1/", authRouter);
app.use("/api/v1/", cityRouter);

app.use("/api/v1/", patCategoryRouter);
app.use("/api/v1/", termAndConditionRouter);
app.use("/api/v1/", petuserRouter);
app.use("/api/v1/", PackageRouter);
app.use("/api/v1/", serviceRouter);
app.use("/api/v1/", tshirtRouter);
app.use("/api/v1/", cartsRouter);
app.use("/api/v1/", privacyPolicyRouter);
app.use("/api/v1/", bookingRouter);
app.use("/api/v1/", kycRouter);
app.use("/api/v1/", tshirtCartsRouter);
app.use("/api/v1/", cmsRouter);
app.use("/api/v1/", blogRouter);
app.use("/api/v1/", hlepRouter);
app.use("/api/v1/", breedRouter);

//method call here 
await mongodbConnection();
redisConnection();
setTimeout(deleteUnregisteredUsers, 15 * 60 * 1000);

export default app;
