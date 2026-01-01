import { env } from "~/env";

export default async function sendEmail(
  emailAddressTo: string,
  {
    subject,
    plaintext,
    html,
  }: { subject: string; plaintext: string; html: string },
) {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.SENDGRID_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: emailAddressTo }] }],
      from: { email: "noreply@dealspect.com" },
      subject,
      content: [
        {
          type: "text/plain",
          value: plaintext,
        },
        { type: "text/html", value: html },
      ],
    }),
  });
  return res;
}
