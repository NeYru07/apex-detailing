import "server-only";
import nodemailer from "nodemailer";

let transport: nodemailer.Transporter | null | undefined;

function getTransport(): nodemailer.Transporter | null {
  if (transport !== undefined) return transport;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const port = Number(SMTP_PORT ?? 465);
  transport =
    SMTP_HOST && SMTP_USER && SMTP_PASS
      ? nodemailer.createTransport({
          host: SMTP_HOST,
          port,
          secure: port === 465,
          auth: { user: SMTP_USER, pass: SMTP_PASS },
        })
      : null;
  return transport;
}

export async function sendMail(msg: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<void> {
  const t = getTransport();

  if (!t) {
    if (process.env.NODE_ENV !== "production") {
      // режим разработки без SMTP: письмо печатается в терминал
      console.info(
        `\n[mail:dev] кому: ${msg.to}\n${msg.subject}\n${msg.text}\n`,
      );
      return;
    }
    throw new Error("SMTP не настроен");
  }

  await t.sendMail({
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
    ...msg,
  });
}

/** Письмо с кодом. В HTML попадают только цифры кода и статичный текст: пользовательские данные не подставляются */
export function codeMail(code: string, reason: string) {
  return {
    subject: `Ваш код: ${code}`,
    text: `${reason}\n\nКод: ${code}\n\nКод действует 10 минут. Если вы его не запрашивали, просто проигнорируйте письмо.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:420px;line-height:1.5">
      <p>${reason}</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:700;margin:16px 0">${code}</p>
      <p style="color:#666">Код действует 10 минут. Если вы его не запрашивали, просто проигнорируйте письмо.</p>
    </div>`,
  };
}
