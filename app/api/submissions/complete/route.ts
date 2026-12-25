import { NextRequest, NextResponse } from 'next/server';
import { COMPETITION as C } from '@/lib/config';
import { validateFields } from '@/lib/validation';
import { appendSubmission, countForParticipant, submissionExists } from '@/lib/google-sheets';
import { deleteFile, verifyFile } from '@/lib/google-drive';
import { sendConfirmation } from '@/lib/email';
import { fail, guard } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guard(req); if (blocked) return blocked;
  let fileId = '';
  try {
    const b = await req.json();
    fileId = String(b.fileId ?? '');
    const v = validateFields(b);
    if (!v.ok || !fileId || !b.submissionId) return fail('Incomplete submission.', 400);
    const file = await verifyFile(fileId, b.submissionId, {
      department: b.department,
      batch: b.batch,
      roll: b.roll,
    });
    if (Number(file.size) > C.maxFileSizeMB * 1024 * 1024 || !C.allowedTypes.includes(file.mimeType ?? '')) {
      await deleteFile(fileId); return fail('Uploaded file is not an accepted image.', 400);
    }
    if (await submissionExists(b.submissionId)) return NextResponse.json({ ok: true }); // idempotent retry
    if ((await countForParticipant(b)) >= C.maxPhotosPerParticipant) {
      await deleteFile(fileId); return fail('Photograph limit reached.', 409);
    }
    try {
      await appendSubmission({ ...b, fileId, link: file.webViewLink ?? '' });
    } catch (e) {
      await deleteFile(fileId); // keep Drive and Sheet consistent
      throw e;
    }
    try { await sendConfirmation(b.email, b.name, b.title); } catch (e) { console.error('email failed', e); }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('complete', e);
    return fail('Could not save your submission. Please try again.', 500);
  }
}
