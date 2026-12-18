import nodemailer from 'nodemailer'

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env

// Email is optional: without SMTP_HOST in .env nothing is ever sent.
export const isMailConfigured = Boolean(SMTP_HOST)

const port = Number(SMTP_PORT) || 587
const transport = isMailConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    })
  : null

export function sendMail(message) {
  return transport.sendMail({ from: MAIL_FROM || SMTP_USER, ...message })
}
