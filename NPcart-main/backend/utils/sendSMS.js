import axios from "axios";

export async function sendSMS(phone, message) {
  if (!process.env.MSG91_API_KEY) {
    console.log(`[SMS skipped] ${phone}: ${message}`);
    return { skipped: true };
  }

  // MSG91 DLT templates are production-specific. Keep template id in env.
  const response = await axios.post(
    "https://control.msg91.com/api/v5/flow/",
    {
      template_id: process.env.MSG91_TEMPLATE_ID,
      sender: process.env.MSG91_SENDER_ID,
      mobiles: phone,
      message
    },
    {
      headers: {
        authkey: process.env.MSG91_API_KEY,
        "content-type": "application/json"
      }
    }
  );

  return response.data;
}
