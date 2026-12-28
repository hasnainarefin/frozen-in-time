import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { COMPETITION as C } from '@/lib/config';
import { validateFields } from '@/lib/validation';
import { countForParticipant } from '@/lib/google-sheets';
import { createUploadSession } from '@/lib/google-drive';
import { fail, guard } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guard(req); if (blocked) return blocked;
  try {
    const b = await req.json();
    const v = validateFields(b);
    if (!v.ok) return fail(Object.values(v.errors)[0], 400);
    if ((await countForParticipant(b)) >= C.maxPhotosPerParticipant)
      return fail(`You have already submitted the maximum of ${C.maxPhotosPerParticipant} photographs.`, 409);
    const submissionId = randomUUID();
    const ext = b.fileName.split('.').pop().toLowerCase();
    const name = `${b.category}_${b.name}_${b.roll}_${b.department}_${b.phone}_${b.title}_${submissionId.slice(0, 8)}.${ext}`.replace(/[^\w.-]+/g, '_');
    const uploadUrl = await createUploadSession({
      name,
      mime: b.fileType,
      size: b.fileSize,
      submissionId,
      origin: req.headers.get('origin')!,
      participant: { department: b.department, batch: b.batch, roll: b.roll },
    });
    return NextResponse.json({ submissionId, uploadUrl });
  } catch (e) {
    console.error('prepare', e);
    return fail('Could not start the upload. Please try again.', 500);
  }
}
