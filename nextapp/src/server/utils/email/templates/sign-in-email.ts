export const generateSignInMagicLinkEmailContent = (magicLink: string) => {
  const plaintext = `
You recently requested to sign into your Dealspect account. To keep things secure, we use magic links – no passwords required. Simply click the link below to sign in:

${magicLink}

For your security:
- This link is unique to you and will expire in 1 hour.
- If you didn’t request this, no action is needed. Your account is safe.

Having trouble? Copy and paste this link into your browser: ${magicLink}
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
  <p>You recently requested to sign into your Dealspect account. To keep things secure, we use magic links – no passwords required. Simply click the link below to sign in:</p>
  <p><a href="${magicLink}" class="button">Sign In Securely</a></p>
  <p>For your security:</p>
  <ul>
    <li>This link is unique to you and will expire in 1 hour.</li>
    <li>If you didn’t request this, no action is needed. Your account is safe.</li>
  </ul>
  <p>Having trouble? Copy and paste this link into your browser: <a href="${magicLink}">${magicLink}</a></p>
</body>
</html>
  `;

  return { plaintext, html };
};
