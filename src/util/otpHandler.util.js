import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

function parseTemplate(template, data = {}) {
  let msg = template;
  Object.keys(data).forEach((key) => {
    const regex = new RegExp(`{{${key}}}`, "g");
    msg = msg.replace(regex, data[key]);
  });

  return msg;
}

export async function sendUserOTP({ templateid, mobile, template, data }) {
  const url = "https://api.amazesms.com/api/sms";
  const message = parseTemplate(template, data);
  const params = {
    key: "9fTNn5m2",
    from: "PTZADE",
    to: `+91${mobile}`,
    body: message,
    entityid: "1001071542405821141",
    templateid: templateid,
  };
  try {
    const response = await axios.get(url, {
      params,
      timeout: 100000
    });

    const data = response.data;

    if (data?.status === 100) {
      return otp;
    }
    return false;
  } catch (err) {
    return false;
  }
}
