const FONT = "font-family:'Segoe UI',Inter,Arial,Helvetica,sans-serif;";
const SITE = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "https://gamzkit.com";

const img = (name: string, width: number, alt = "", style = "") =>
  `<img src="cid:${name}" width="${width}" alt="${alt}" style="display:inline-block;border:0;max-width:100%;vertical-align:middle;${style}">`;

const rule = `<div style="height:1px;background:#d5d8de;font-size:0;line-height:0;">&nbsp;</div>`;

export function otpEmailHtml(otp: string, minutes: number) {
  const digits = otp
    .split("")
    .map(
      (d) =>
        `<td style="padding:0 4px;"><div style="width:46px;height:54px;line-height:54px;border:1px solid #c3c6d1;border-radius:10px;background:#f7f8fa;text-align:center;font-size:28px;font-weight:700;color:#16171f;${FONT}">${d}</div></td>`,
    )
    .join("");

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9fafc;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafc;"><tr><td align="center" style="padding:20px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
  <tr><td style="padding:0 10px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="35%">${rule}</td><td align="center">${img("logo", 140, "GAMZKIT")}</td><td width="35%">${rule}</td>
    </tr></table>
  </td></tr>
  <tr><td style="background:#ffffff;border:1px solid #dadce3;border-radius:14px;overflow:hidden;${FONT}">
    <div style="line-height:0;text-align:left;">${img("cornertl", 92)}</div>
    <div style="text-align:center;margin-top:-30px;">${img("lock", 76)}</div>
    <h1 style="margin:8px 0 14px;text-align:center;font-size:34px;line-height:1.2;color:#0b0c14;${FONT}">Forgot Password?</h1>
    <div style="padding:0 9% ;font-size:16px;line-height:1.5;color:#1b1c26;">
      <p style="margin:0 0 10px;">Hello,</p>
      <p style="margin:0;">We received a request to reset your password for <strong>GAMZKIT.</strong> Use the OTP below to continue the password reset process.</p>
    </div>
    <table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:20px auto 14px;"><tr>${digits}</tr></table>
    <p style="margin:0 0 18px;text-align:center;font-size:15px;color:#1b1c26;">${img("clock", 22, "", "margin-right:8px;")}This OTP will expire in <strong style="color:#0b5cd8;">${minutes} minutes.</strong></p>
    <div style="padding:0 5%;">${rule}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="22%" align="center" style="padding:14px 0;">${img("shield", 32)}</td>
      <td style="border-left:1px solid #c3c6d1;padding:4px 16px;font-size:13px;line-height:1.5;color:#2b2d38;">If you didn&rsquo;t request this, you can safely ignore this email or contact our <a href="${SITE}/contact" style="color:#0b5cd8;text-decoration:none;">support team</a>.</td>
    </tr></table>
    <div style="line-height:0;text-align:right;">${img("cornerbr", 68)}</div>
    <div style="padding:0 3%;">${rule}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td align="center" style="padding:14px 6px;">${img("footlogo", 150, "GAMZKIT")}</td>
      <td align="center" style="padding:14px 6px;font-size:10px;letter-spacing:3px;color:#4a4d5a;white-space:nowrap;">PLAY &bull; SHOP &bull; ENJOY</td>
    </tr><tr>
      <td colspan="2" align="center" style="padding:0 6px 16px;font-size:12px;">
        <a href="https://www.facebook.com/gamzkit">${img("facebook", 28, "Facebook")}</a>&nbsp;
        <a href="${SITE}">${img("website", 28, "Website")}</a>&nbsp;
        <a href="https://wa.me/8801581909709" style="color:#0b5cd8;text-decoration:none;vertical-align:middle;">WhatsApp</a>
      </td>
    </tr></table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}
