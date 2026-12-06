import "dotenv/config";
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { register } from "./routes/register";
import { login } from "./routes/login";
import { privacyPage } from "./routes/privacy";
import { adminLogin, adminVerifyCode } from "./routes/admin-login";
import { me } from "./routes/me";
import { auth } from "./middleware/auth";
import { initDb } from "./db";
import { updateUser } from "./routes/update-user";
import {
  adminCreateUser,
  adminDeleteUser,
  adminListUsers,
  adminAuthLog,
  adminPage,
  adminSections,
  adminSetAccess,
  adminSetParts,
  superAdminOnly,
  adminNewPassword,
} from "./routes/admin";
import {
  accessRequestChallenge,
  adminDeleteAccessRequest,
  adminListAccessRequests,
  adminSetAccessRequestStatus,
  createAccessRequest,
} from "./routes/access-request";
import { 
  createPayment,
  servePaymentForm,
  checkPaymentStatus, 
  paymentCallback,
  handlePaymentSuccess,
  handlePaymentCancel,
} from "./routes/payment";

const app = express();

const allowedOrigins = process.env.NODE_ENV === "production"
  ? ['*']
  : ['http://localhost:3000', 'http://10.0.2.2:54322', 'http://127.0.0.1:54322'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(bodyParser.json());

// Accounts are issued manually (npm run create-user); self-registration is off unless ALLOW_REGISTRATION=true.
if (process.env.ALLOW_REGISTRATION === "true") {
  app.post("/register", register);
}
app.post("/login", login);
// «Политика обработки персональных данных», public, ru + en (?lang=en)
app.get("/privacy", privacyPage);
// admin page sign-in: password, then the code from the e-mail (src/routes/admin-login.ts)
app.post("/admin/login", adminLogin);
app.post("/admin/verify", adminVerifyCode);
app.get("/me", auth, me);
app.patch("/me", auth, updateUser);

// admin page: which app sections are open for each user (super admins only)
app.get("/admin", adminPage);
app.get("/admin/api/sections", auth, superAdminOnly, adminSections);
app.get("/admin/api/users", auth, superAdminOnly, adminListUsers);
app.get("/admin/api/auth-log", auth, superAdminOnly, adminAuthLog);
app.post("/admin/api/users", auth, superAdminOnly, adminCreateUser);
app.delete("/admin/api/users/:id", auth, superAdminOnly, adminDeleteUser);
app.post("/admin/api/users/:id/new-password", auth, superAdminOnly, adminNewPassword);
app.patch("/admin/api/users/:id/access", auth, superAdminOnly, adminSetAccess);
app.patch("/admin/api/users/:id/parts", auth, superAdminOnly, adminSetParts);

// «ПОЛУЧИТЬ ДОСТУП» form in the app (no account needed) and the requests on the admin page
app.get("/access-requests/challenge", accessRequestChallenge);
app.post("/access-requests", createAccessRequest);
app.get("/admin/api/access-requests", auth, superAdminOnly, adminListAccessRequests);
app.patch("/admin/api/access-requests/:id", auth, superAdminOnly, adminSetAccessRequestStatus);
app.delete("/admin/api/access-requests/:id", auth, superAdminOnly, adminDeleteAccessRequest);

// PAYMENTS (WebPay) ARE TEMPORARILY TURNED OFF: every signed-in user has full access.
// To turn them back on set ENABLE_PAYMENTS=true (+ WEBPAY_STORE_ID, WEBPAY_SECRET_KEY,
// WEBPAY_API_URL, PRODUCTION_URL) on Render and SHOW_PURCHASE_UI = true in
// child-app/src/config/featureFlags.ts (full checklist there).
if (process.env.ENABLE_PAYMENTS === "true") {
  app.post("/api/payment/create", auth, createPayment);
  app.get("/api/payment/form/:paymentId", servePaymentForm);
  app.get("/api/payment/status/:paymentId", auth, checkPaymentStatus);
  app.post("/api/payment/callback", paymentCallback);
  app.get("/api/payment/success", handlePaymentSuccess);
  app.get("/api/payment/cancel", handlePaymentCancel);
}

const port = Number(process.env.PORT ?? 4000);

initDb()
  .then(() => {
    app.listen(port, "0.0.0.0", () => console.log(`Server running on http://0.0.0.0:${port}`));
  })
  .catch(err => {
    console.error("Failed to connect to Postgres", err);
    process.exit(1);
  });
