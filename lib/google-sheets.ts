import { google } from 'googleapis';
import { getAuth } from './google-auth';
import { participantKey } from './validation';

const HEADER = ['Submission ID', 'Name', 'Email', 'Phone', 'Institution', 'Department', 'Batch', 'Roll', 'Title', 'Category', 'Description', 'Drive file ID', 'Drive link', 'Submitted at (Dhaka)'];
const tab = () => process.env.GOOGLE_SHEET_TAB || 'Submissions';
const sheets = () => google.sheets({ version: 'v4', auth: getAuth() });
// Stops user text from being run as a spreadsheet formula.
const safe = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v);

async function rows() {
  const id = process.env.GOOGLE_SHEET_ID!;
  const api = sheets();
  const { data } = await api.spreadsheets.values.get({ spreadsheetId: id, range: `${tab()}!A:N`, valueRenderOption: 'UNFORMATTED_VALUE' });
  if (!data.values?.length) {
    await api.spreadsheets.values.update({ spreadsheetId: id, range: `${tab()}!A1:N1`, valueInputOption: 'RAW', requestBody: { values: [HEADER] } });
    return [] as string[][];
  }
  return data.values.slice(1).map((r) => r.map(String));
}
export async function countForParticipant(f: { department: string; batch: string; roll: string }) {
  const key = participantKey(f);
  return (await rows()).filter((r) => participantKey({ department: r[5], batch: r[6], roll: r[7] }) === key).length;
}
export async function submissionExists(submissionId: string) {
  return (await rows()).some((r) => r[0] === submissionId);
}
export async function appendSubmission(v: Record<string, string>) {
  const stamp = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'medium' }).format(new Date());
  const row = [v.submissionId, v.name, v.email, v.phone, v.institution, v.department, v.batch, v.roll, v.title, v.category, v.description, v.fileId, v.link, stamp].map((x) => safe(String(x ?? '')));
  await sheets().spreadsheets.values.append({ spreadsheetId: process.env.GOOGLE_SHEET_ID!, range: `${tab()}!A:N`, valueInputOption: 'RAW', insertDataOption: 'INSERT_ROWS', requestBody: { values: [row] } });
}
