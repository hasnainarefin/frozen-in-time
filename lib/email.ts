import { Resend } from 'resend';
import { COMPETITION as C } from './config';
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export async function sendConfirmation(to: string, name: string, title: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!, to, subject: `Submission received: ${C.name}`,
    html: `<div style="background:#0a0b0d;padding:32px;font-family:Georgia,serif;color:#f1efe9">
      <div style="max-width:520px;margin:auto;border:1px solid #262a31;padding:32px">
      <h1 style="font-weight:normal;margin:0 0 16px">${esc(C.name)}</h1>
      <p>Dear ${esc(name)},</p>
      <p>We have received your photograph <strong>&ldquo;${esc(title)}&rdquo;</strong>. Your submission is confirmed.</p>
      <p>Thank you for taking part in ${esc(C.name)}. We look forward to seeing more of your work.</p>
      <p style="color:#a7adb7;margin-top:32px">${esc(C.organizer)}<br>${esc(C.contact.email)}</p></div></div>`,
  });
  if (error) throw new Error(error.message);
}
