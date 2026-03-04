
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.NODEMAILER_USER,
    pass: process.env.NODEMAILER_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

export const sendWelcomeEmail = async (email, name, role) => {
  try {
    const appName = "PetZaade Style";

    const roleKey = role === "groomer" ? "groomer" : "user";
    const roleTitleMap = {
      user: "Welcome to PetZaade Style 🐾",
      groomer: "Welcome to PetZaade Groomer Community ✂️"
    };
    const roleLineMap = {
      user: "Your PetZaade Style account has been successfully created!",
      groomer: "Your Groomer Partner account has been successfully created!"
    };
    const buttonTextMap = {
      user: "Go to My Account →",
      groomer: "Go to Groomer Dashboard →"
    };
    const dashboardLinkMap = {
      user: "https://petzaade.com/account",
      groomer: "https://petzaade.com/groomer/dashboard"
    };
    const mailOptions = {
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: email,
      subject: `🎉 Welcome to ${appName}!`,
      html: `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr><td align="center">

            <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

              <tr>
                <td style="background:#4f46e5;padding:25px;text-align:center;color:#fff;">
                  <h2 style="margin:0;">
                    ${roleTitleMap[roleKey]}
                  </h2>
                </td>
              </tr>

              <tr>
                <td style="padding:30px;color:#333;">

                  <p style="font-size:16px;">
                    Hello <strong>${name || email}</strong>,
                  </p>

                  <p style="font-size:15px;line-height:1.6;">
                    ${roleLineMap[roleKey]}
                  </p>

                  <div style="text-align:center;margin:22px 0;">
                    <a href="${dashboardLinkMap[roleKey]}"
                      style="background:#4f46e5;color:#fff;padding:12px 28px;
                      border-radius:6px;text-decoration:none;display:inline-block;">
                      ${buttonTextMap[roleKey]}
                    </a>
                  </div>

                  <p style="font-size:13px;color:#777;">
                    Regards,<br>
                    <strong>${appName} Team</strong>
                  </p>
                </td>
              </tr>

              <tr>
                <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                  This is an automated email — please do not reply.
                </td>
              </tr>

            </table>

          </td></tr>
        </table>
      </body>
      </html>
      `
    };

    return await transporter.sendMail(mailOptions);

  } catch (err) {
    console.error("Error sending welcome email:", err);
  }
};

export const sendStatusUpdateEmail = async (email, name, status, reason) => {
  try {
    const appName = "PetZaade Style";
    const isActive = String(status) === "1";
    const subject = isActive
      ? `🎉 Your Account is Activated — ${appName}`
      : `⚠️ Account Status Update — ${appName}`;

    const heading = isActive
      ? "Account Activated Successfully 🎉"
      : "Your Account Has Been Restricted ⚠️";

    const message = isActive
      ? "Good news! Your account has been successfully activated. You now have full access to your dashboard and services."
      : `Your account has been restricted by the admin.<br/><br/><strong>Reason:</strong> ${reason || "No reason provided"}`;
    const buttonText = isActive ? "Open Dashboard →" : "Contact Support →";
    const buttonLink = isActive
      ? "https://petzaade.com/account"
      : "mailto:support@petzaade.com";

    const html = `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr><td align="center">

            <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

              <tr>
                <td style="background:${isActive ? "#16a34a" : "#e11d48"};padding:25px;text-align:center;color:#fff;">
                  <h2 style="margin:0;">${heading}</h2>
                </td>
              </tr>

              <tr>
                <td style="padding:30px;color:#333;">
                  <p style="font-size:16px;">
                    Hello <strong>${name || email}</strong>,
                  </p>

                  <p style="font-size:15px;line-height:1.6;">
                    ${message}
                  </p>

                  <div style="text-align:center;margin:22px 0;">
                    <a href="${buttonLink}"
                      style="background:${isActive ? "#16a34a" : "#e11d48"};
                      color:#fff;padding:12px 28px;border-radius:6px;
                      text-decoration:none;display:inline-block;">
                      ${buttonText}
                    </a>
                  </div>

                  <p style="font-size:13px;color:#777;">
                    Regards,<br>
                    <strong>${appName} Team</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                  This is an automated email — please do not reply.
                </td>
              </tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `;

    return await transporter.sendMail({
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: email,
      subject,
      html,
    });

  } catch (err) {

    console.error("❌ Error sending status email:", err);
  }
};

export const sendKycRejectedEmail = async (email, name, reason) => {

  try {
    const appName = "PetZaade Style";

    const subject = `KYC Verification Rejected — ${appName}`;
    const heading = "KYC Verification Rejected";

    const message = `
      Unfortunately, your KYC verification has been rejected after careful review.<br/><br/>
      <strong>Reason:</strong> ${reason || "Submitted documents did not meet our verification requirements."}<br/><br/>
      Please open the <strong>${appName}</strong> app and update your KYC details to continue using all services.
    `;

    const html = `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr>
            <td align="center">
              <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

                <tr>
                  <td style="background:#e11d48;padding:25px;text-align:center;color:#fff;">
                    <h2 style="margin:0;">${heading}</h2>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px;color:#333;">
                    <p style="font-size:16px;">
                      Hello <strong>${name || email}</strong>,
                    </p>

                    <p style="font-size:15px;line-height:1.6;">
                      ${message}
                    </p>

                    <p style="font-size:13px;color:#777;margin-top:25px;">
                      If you believe this is a mistake, please contact our support team from within the app.
                    </p>

                    <p style="font-size:13px;color:#777;">
                      Regards,<br>
                      <strong>${appName} Team</strong>
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                    This is an automated email — please do not reply.
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return await transporter.sendMail({
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: email,
      subject,
      html,
    });

  } catch (err) {
    console.error("❌ Error sending KYC rejected email:", err);
  }
};

export const sendKycVerifiedEmail = async (email, name) => {

  try {
    const appName = "PetZaade Style";

    const subject = `KYC Verified — ${appName}`;
    const heading = "KYC Verification Completed";

    const message = `
      We’re happy to inform you that your KYC verification has been successfully completed.<br/><br/>
      <span style="color:#16a34a;font-size:13px;">
        ✔ Your account has been verified and is now fully active.
      </span><br/><br/>
      You can continue using all features and services without any interruption.
    `;

    const html = `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr>
            <td align="center">
              <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

                <tr>
                  <td style="background:#16a34a;padding:22px;text-align:center;color:#fff;">
                    <h2 style="margin:0;">${heading}</h2>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px;color:#333;">
                    <p style="font-size:16px;">
                      Hello <strong>${name || email}</strong>,
                    </p>

                    <p style="font-size:15px;line-height:1.6;">
                      ${message}
                    </p>

                    <p style="font-size:13px;color:#777;margin-top:25px;">
                      Thank you for completing the verification process.
                    </p>

                    <p style="font-size:13px;color:#777;">
                      Regards,<br>
                      <strong>${appName} Team</strong>
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                    This is an automated email — please do not reply.
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return await transporter.sendMail({
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: email,
      subject,
      html,
    });

  } catch (err) {
    console.error("❌ Error sending KYC verified email:", err);
  }
};

export const sendAccountRemovedEmail = async (email, name, reason = "") => {
  try {
    const appName = "PetZaade Style";

    const subject = `Account Removed — ${appName}`;
    const heading = "Account Removal Confirmation";

    const message = `
      We would like to inform you that your account has been <strong>permanently removed</strong> from our system.<br/><br/>

      <span style="color:#dc2626;font-size:13px;">
        ✖ Your account is no longer active and access has been disabled.
      </span><br/><br/>

      ${reason ? `
        <strong>Reason:</strong><br/>
        <span style="font-size:14px;color:#444;">
          ${reason}
        </span><br/><br/>
      ` : ""}

      If you believe this was done in error or need further clarification, please contact our support team.
    `;

    const html = `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr>
            <td align="center">
              <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

                <tr>
                  <td style="background:#dc2626;padding:22px;text-align:center;color:#fff;">
                    <h2 style="margin:0;">${heading}</h2>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px;color:#333;">
                    <p style="font-size:16px;">
                      Hello <strong>${name || email}</strong>,
                    </p>

                    <p style="font-size:15px;line-height:1.6;">
                      ${message}
                    </p>

                    <p style="font-size:13px;color:#777;margin-top:25px;">
                      Thank you for being with us.
                    </p>

                    <p style="font-size:13px;color:#777;">
                      Regards,<br/>
                      <strong>${appName} Team</strong>
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                    This is an automated email — please do not reply.
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return await transporter.sendMail({
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: email,
      subject,
      html,
    });

  } catch (err) {
    console.error("❌ Error sending account removed email:", err);
  }
};

export const sendContactUsEmail = async ({
  userEmail,
  name,
  userSubject,
  message,
}) => {
  try {
    const appName = "PetZaade Style";

    const subject = `New Contact Us Message — ${appName}`;

    const html = `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr>
            <td align="center">
              <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

                <!-- Header -->
                <tr>
                  <td style="background:#2563eb;padding:22px;text-align:center;color:#fff;">
                    <h2 style="margin:0;">Contact Us Message</h2>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:30px;color:#333;">
                    <p style="font-size:16px;">
                      <strong>New inquiry received</strong>
                    </p>

                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:15px;">
                      <tr>
                        <td style="padding:6px 0;font-size:14px;">
                          <strong>Name:</strong> ${name || "N/A"}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;font-size:14px;">
                          <strong>Email:</strong> ${userEmail}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;font-size:14px;">
                          <strong>Subject:</strong> ${userSubject || "Contact Request"}
                        </td>
                      </tr>
                    </table>

                    <div style="margin-top:20px;">
                      <p style="font-size:14px;margin-bottom:8px;">
                        <strong>Message:</strong>
                      </p>
                      <div style="background:#f3f4f6;padding:15px;border-radius:6px;font-size:14px;line-height:1.6;color:#444;">
                        ${message}
                      </div>
                    </div>

                    <p style="font-size:13px;color:#777;margin-top:25px;">
                      Please respond to the user at <strong>${userEmail}</strong>.
                    </p>

                    <p style="font-size:13px;color:#777;">
                      — ${appName} System
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                    This is an automated email generated from the Contact Us form.
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
    console.log(process.env.SUPPORT_EMAIL, "process.env.SUPPORT_EMAIL ")
    return await transporter.sendMail({
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: process.env.SUPPORT_EMAIL && process.env.NODEMAILER_USER,
      subject,
      html,
      replyTo: userEmail,
    });
  } catch (err) {
    console.error("❌ Error sending contact us email:", err);
  }
};

export const sendForgotPasswordEmail = async ({
  userEmail,
  name,
  resetLink,
}) => {
  try {
    const appName = "PetZaade Style";
    const subject = `Reset Your Password — ${appName}`;

    const html = `
      <html>
      <body style="margin:0;background:#f7f7f7;font-family:Arial;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0;">
          <tr>
            <td align="center">
              <table width="600" style="background:#fff;border-radius:10px;overflow:hidden;">

                <!-- Header -->
                <tr>
                  <td style="background:#2563eb;padding:22px;text-align:center;color:#fff;">
                    <h2 style="margin:0;">Password Reset Request</h2>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:30px;color:#333;">

                    <p style="font-size:16px;">
                      Hello <strong>${name || "User"}</strong>,
                    </p>

                    <p style="font-size:14px;line-height:1.6;">
                      We received a request to reset your password for your 
                      <strong>${appName}</strong> account.
                    </p>

                    <p style="font-size:14px;line-height:1.6;">
                      Click the button below to set a new password:
                    </p>

                    <!-- Button -->
                    <div style="text-align:center;margin:30px 0;">
                      <a href="${resetLink}" 
                         style="
                           background:#2563eb;
                           color:#fff;
                           padding:12px 24px;
                           text-decoration:none;
                           border-radius:6px;
                           font-size:14px;
                           font-weight:bold;
                           display:inline-block;
                         ">
                        Reset Password
                      </a>
                    </div>

                    <p style="font-size:13px;color:#555;line-height:1.6;">
                      This link will expire in <strong>15 minutes</strong>.
                    </p>

                    <p style="font-size:13px;color:#555;line-height:1.6;">
                      If the button doesn’t work, copy and paste this link into your browser:
                    </p>

                    <p style="font-size:13px;color:#777;margin-top:25px;">
                      If you didn’t request a password reset, you can safely ignore this email.
                    </p>

                    <p style="font-size:13px;color:#777;">
                      — ${appName} Security Team
                    </p>

                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#eee;padding:12px;text-align:center;font-size:12px;color:#666;">
                    This is an automated security email.
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return await transporter.sendMail({
      from: `"${appName}" <${process.env.NODEMAILER_USER}>`,
      to: userEmail,
      subject,
      html,
    });
  } catch (err) {
    console.error("❌ Error sending forgot password email:", err);
  }
};