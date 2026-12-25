import { google } from 'googleapis';
import { getAuth } from './google-auth';
import { participantKey } from './validation';

const HEADER = ['Submission ID', 'Name', 'Email', 'Phone', 'Institution', 'Department', 'Batch', 'Roll', 'Title', 'Category', 'Description', 'Drive file ID', 'Drive link', 'Submitted at (Dhaka)', 'Total Photos Submitted'];
const COUNT_COLUMN_INDEX = HEADER.length - 1;
const tab = () => process.env.GOOGLE_SHEET_TAB || 'Submissions';
const sheets = () => google.sheets({ version: 'v4', auth: getAuth() });
// Stops user text from being run as a spreadsheet formula.
const safe = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v);

async function rows() {
  const id = process.env.GOOGLE_SHEET_ID!;
  const api = sheets();
  const { data } = await api.spreadsheets.values.get({ spreadsheetId: id, range: `${tab()}!A:O`, valueRenderOption: 'UNFORMATTED_VALUE' });
  if (!data.values?.length) {
    await api.spreadsheets.values.update({ spreadsheetId: id, range: `${tab()}!A1:O1`, valueInputOption: 'RAW', requestBody: { values: [HEADER] } });
    return [] as string[][];
  }

  const entries = data.values.slice(1).map((row) => row.map(String));
  const countHeader = data.values[0][COUNT_COLUMN_INDEX];
  if (String(countHeader ?? '') !== HEADER[COUNT_COLUMN_INDEX]) {
    if (countHeader || data.values.slice(1).some((row) => row[COUNT_COLUMN_INDEX])) {
      throw new Error('Google Sheet column O is already in use; expected "Total Photos Submitted".');
    }

    const totals = new Map<string, number>();
    for (const row of entries) {
      if (!row[5] || !row[6] || !row[7]) continue;
      const key = participantKey({ department: row[5], batch: row[6], roll: row[7] });
      totals.set(key, (totals.get(key) ?? 0) + 1);
    }
    const updates = [
      { range: `${tab()}!O1`, values: [[HEADER[COUNT_COLUMN_INDEX]]] },
      ...(entries.length ? [{
        range: `${tab()}!O2:O${entries.length + 1}`,
        values: entries.map((row) => {
          if (!row[5] || !row[6] || !row[7]) return [''];
          const key = participantKey({ department: row[5], batch: row[6], roll: row[7] });
          return [totals.get(key) ?? 0];
        }),
      }] : []),
    ];
    await api.spreadsheets.values.batchUpdate({
      spreadsheetId: id,
      requestBody: { valueInputOption: 'RAW', data: updates },
    });
  }
  return entries;
}
export async function countForParticipant(f: { department: string; batch: string; roll: string }) {
  const key = participantKey(f);
  return (await rows()).filter((r) => participantKey({ department: r[5], batch: r[6], roll: r[7] }) === key).length;
}
export async function submissionExists(submissionId: string) {
  return (await rows()).some((r) => r[0] === submissionId);
}
export async function appendSubmission(v: Record<string, string>) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID!;
  const existingRows = await rows();
  const key = participantKey(v);
  const participantRowIndexes = existingRows.flatMap((row, index) =>
    participantKey({ department: row[5], batch: row[6], roll: row[7] }) === key ? [index + 1] : []
  );
  const totalPhotos = participantRowIndexes.length + 1;
  const stamp = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'medium' }).format(new Date());
  const row = [v.submissionId, v.name, v.email, v.phone, v.institution, v.department, v.batch, v.roll, v.title, v.category, v.description, v.fileId, v.link, stamp].map((value) => safe(String(value ?? '')));
  const metadata = await sheets().spreadsheets.get({
    spreadsheetId,
    fields: 'sheets(properties(sheetId,title))',
  });
  const sheetId = metadata.data.sheets?.find((sheet) => sheet.properties?.title === tab())?.properties?.sheetId;
  if (sheetId === undefined) throw new Error(`Google Sheet tab "${tab()}" was not found.`);

  const requests = [
    ...participantRowIndexes.map((rowIndex) => ({
      updateCells: {
        range: {
          sheetId,
          startRowIndex: rowIndex,
          endRowIndex: rowIndex + 1,
          startColumnIndex: COUNT_COLUMN_INDEX,
          endColumnIndex: COUNT_COLUMN_INDEX + 1,
        },
        rows: [{ values: [{ userEnteredValue: { numberValue: totalPhotos } }] }],
        fields: 'userEnteredValue',
      },
    })),
    {
      appendCells: {
        sheetId,
        rows: [{
          values: [
            ...row.map((value) => ({ userEnteredValue: { stringValue: value } })),
            { userEnteredValue: { numberValue: totalPhotos } },
          ],
        }],
        fields: 'userEnteredValue',
      },
    },
  ];
  await sheets().spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
}
