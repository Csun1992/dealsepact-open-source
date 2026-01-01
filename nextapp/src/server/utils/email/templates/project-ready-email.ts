import { type Project } from "@prisma/client";
import { env } from "~/env";

export const generateProjectReadyEmailContent = (project: Project) => {
  const linkUrl = `${env.NEXTAUTH_URL}/edit?projectId=${project.id}`;
  const subject = `Your Project is Now Ready - ${project.name}`;
  const plaintext = `
Your project "${project.name}" is ready. Click the link below to create your CIM.

${linkUrl}
`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .button {
      display: inline-block;
      padding: 10px 20px;
      font-size: 16px;
      color: #fff;
      background-color: #000000;
      text-decoration: none;
      border-radius: 5px;
      margin: 20px 0;
    }
    .button:hover {
      background-color: #0056b3;
    }
    .footer {
      margin-top: 20px;
      font-size: 12px;
      color: #777;
    }
  </style>
</head>
<body>
  <p>Your project <i>"${project.name}"</i> is ready. Click the link below to create your CIM.</p>
  <p><a href="${linkUrl}" class="button">Create CIM</a></p>
  <p></p>
  <p>Having trouble? Copy and paste this link into your browser: <a href="${linkUrl}">${linkUrl}</a></p>
</body>
</html>
  `;

  return { subject, plaintext, html };
};
