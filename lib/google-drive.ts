import { google } from 'googleapis';
import { getAuth } from './google-auth';

/** Starts a resumable upload session; the browser then uploads straight to Google (avoids Vercel's 4.5 MB body limit). */
export async function createUploadSession(o: { name: string; mime: string; size: number; submissionId: string; origin: string }) {
  const token = (await getAuth().getAccessToken()).token;
  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': o.mime, 'X-Upload-Content-Length': String(o.size), Origin: o.origin,
    },
    body: JSON.stringify({ name: o.name, parents: [process.env.GOOGLE_DRIVE_FOLDER_ID], appProperties: { submissionId: o.submissionId } }),
  });
  const url = res.headers.get('location');
  if (!res.ok || !url) throw new Error(`Drive upload session failed (${res.status}).`);
  return url;
}
export async function verifyFile(fileId: string, submissionId: string) {
  const drive = google.drive({ version: 'v3', auth: getAuth() });
  const { data } = await drive.files.get({ fileId, fields: 'id,size,mimeType,parents,appProperties,webViewLink', supportsAllDrives: true });
  const ok = data.appProperties?.submissionId === submissionId && data.parents?.includes(process.env.GOOGLE_DRIVE_FOLDER_ID!);
  if (!ok) throw new Error('Uploaded file could not be verified.');
  return data;
}
export async function deleteFile(fileId: string) {
  await google.drive({ version: 'v3', auth: getAuth() }).files.delete({ fileId, supportsAllDrives: true }).catch(() => {});
}
