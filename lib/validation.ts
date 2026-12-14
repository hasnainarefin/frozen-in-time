import { COMPETITION as C } from './config';
export interface Fields {
  name: string; email: string; phone: string; institution: string; department: string; batch: string; roll: string;
  title: string; category: string; description: string; fileName: string; fileType: string; fileSize: number;
}
export function validateFields(i: Partial<Fields>) {
  const e: Record<string, string> = {};
  const s = (k: keyof Fields) => String(i[k] ?? '').trim();
  if (s('name').length < 2) e.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s('email'))) e.email = 'Enter a valid email address.';
  if (!/^\+?[0-9\s-]{7,16}$/.test(s('phone'))) e.phone = 'Enter a valid phone number.';
  if (s('institution').length < 2) e.institution = 'Enter your institution.';
  if (!C.departments.includes(s('department'))) e.department = 'Choose your department.';
  if (!C.batches.includes(s('batch'))) e.batch = 'Choose your batch.';
  if (!s('roll')) e.roll = 'Enter your roll number.';
  if (s('title').length < 2 || s('title').length > 100) e.title = 'Title must be 2 to 100 characters.';
  if (!C.categories.includes(s('category'))) e.category = 'Choose a category.';
  if (s('description').length > 500) e.description = 'Keep the description under 500 characters.';
  const ext = s('fileName').split('.').pop()?.toLowerCase() ?? '';
  if (!s('fileName')) e.file = 'Choose a photograph to upload.';
  else if (!C.allowedTypes.includes(s('fileType')) || !C.allowedExt.includes(ext)) e.file = 'Only JPG, JPEG or PNG files are accepted.';
  else if (!(Number(i.fileSize) > 0) || Number(i.fileSize) > C.maxFileSizeMB * 1024 * 1024) e.file = `File must be ${C.maxFileSizeMB} MB or smaller.`;
  return { ok: Object.keys(e).length === 0, errors: e };
}
/** Identifies a participant: department + batch + roll. */
export const participantKey = (i: { department?: string; batch?: string; roll?: string }) =>
  [i.department, i.batch, i.roll].map((x) => String(x ?? '').toLowerCase().replace(/\s+/g, '')).join('|');
