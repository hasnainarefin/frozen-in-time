'use client';
import { useState } from 'react';
import { COMPETITION as C } from '@/lib/config';
import { validateFields } from '@/lib/validation';

type Status = 'pending' | 'uploading' | 'saving' | 'done' | 'error';
interface Photo { id: number; file: File | null; title: string; category: string; description: string; status: Status; pct: number; error: string }
const person: Record<string, string> = { name: '', email: '', phone: '', department: '', batch: '', roll: '' };
let uid = 1;
const blank = (): Photo => ({ id: uid++, file: null, title: '', category: C.categories[0], description: '', status: 'pending', pct: 0, error: '' });
const PHOTO_KEYS = ['title', 'category', 'description', 'file'];

function ErrorMessage({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-sm text-red-300">{message}</p> : null;
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  disabled: boolean;
  className: string;
  error?: string;
  type?: string;
}

function Field({ id, label, value, onChange, disabled, className, error, type = 'text' }: FieldProps) {
  return (
    <div><label htmlFor={id} className="text-sm text-mist">{label}</label>
      <input id={id} type={type} value={value} onChange={onChange} disabled={disabled} className={className} aria-invalid={!!error} />
      {error && <p className="mt-1 text-sm text-red-300">{error}</p>}</div>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  disabled: boolean;
  className: string;
  error?: string;
}

function SelectField({ id, label, value, options, onChange, disabled, className, error }: SelectFieldProps) {
  return (
    <div><label htmlFor={id} className="text-sm text-mist">{label}</label>
      <select id={id} value={value} onChange={onChange} disabled={disabled} className={className} aria-invalid={!!error}>
        <option value="">Select {label.toLowerCase()}</option>{options.map((option) => (<option key={option}>{option}</option>))}
      </select>
      {error && <p className="mt-1 text-sm text-red-300">{error}</p>}</div>
  );
}

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed.');
  return j;
}
function upload(url: string, file: File, onPct: (n: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('PUT', url);
    x.setRequestHeader('Content-Type', file.type);
    x.upload.onprogress = (e) => e.lengthComputable && onPct(Math.round((e.loaded / e.total) * 100));
    x.onload = () => { try { const id = JSON.parse(x.responseText).id; x.status < 300 && id ? resolve(id) : reject(new Error('Upload failed.')); } catch { reject(new Error('Upload failed.')); } };
    x.onerror = () => reject(new Error('Network error during upload. Check your connection and try again.'));
    x.send(file);
  });
}

export default function SubmissionForm() {
  const [p, setP] = useState(person);
  const [photos, setPhotos] = useState<Photo[]>([blank()]);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [photoErrs, setPhotoErrs] = useState<Record<number, Record<string, string>>>({});
  const [busy, setBusy] = useState(false);
  const patch = (id: number, ch: Partial<Photo>) => setPhotos((a) => a.map((x) => (x.id === id ? { ...x, ...ch } : x)));
  const meta = (x: Photo) => ({ ...p, title: x.title, category: x.category, description: x.description, fileName: x.file?.name ?? '', fileType: x.file?.type ?? '', fileSize: x.file?.size ?? 0 });
  const setField = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setP({ ...p, [k]: e.target.value });
  const failed = photos.some((x) => x.status === 'error');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const pe: Record<string, string> = {}; const fe: Record<number, Record<string, string>> = {};
    let ok = true;
    for (const x of photos) {
      if (x.status === 'done') continue;
      const v = validateFields(meta(x));
      if (!v.ok) ok = false;
      for (const k in v.errors) { if (PHOTO_KEYS.includes(k)) fe[x.id] = { ...fe[x.id], [k]: v.errors[k] }; else pe[k] = v.errors[k]; }
    }
    setErrs(pe); setPhotoErrs(fe);
    if (!ok) return;
    setBusy(true);
    for (const x of photos) { // one photograph at a time, so the 10-photo limit is checked accurately
      if (x.status === 'done' || !x.file) continue;
      try {
        patch(x.id, { status: 'uploading', pct: 0, error: '' });
        const m = meta(x);
        const r = await post('/api/submissions/prepare', m);
        const fileId = await upload(r.uploadUrl, x.file, (n) => patch(x.id, { pct: n }));
        patch(x.id, { status: 'saving' });
        await post('/api/submissions/complete', { ...m, submissionId: r.submissionId, fileId });
        patch(x.id, { status: 'done', pct: 100 });
      } catch (err) { patch(x.id, { status: 'error', error: (err as Error).message }); }
    }
    setBusy(false);
  }

  if (photos.length > 0 && photos.every((x) => x.status === 'done')) return (
    <div className="border border-ice/50 p-10 text-center" role="status">
      <h2 className="font-display text-5xl font-normal tracking-wide">{photos.length === 1 ? 'Photograph received' : `${photos.length} photographs received`}</h2>
      <p className="mx-auto mt-4 max-w-md text-mist">Thank you, {p.name}. We sent a confirmation to {p.email} for each photograph. The limit is {C.maxPhotosPerParticipant} photographs per participant.</p>
      <button onClick={() => setPhotos([blank()])} className="mt-8 bg-ice px-7 py-3 font-semibold text-ink hover:bg-bone">Submit more photographs</button>
    </div>
  );

  const input = 'mt-2 w-full border border-line bg-panel px-4 py-3 text-bone placeholder:text-mist/60 disabled:opacity-50';

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      <div>
        <h2 className="font-display text-5xl font-normal tracking-wide md:text-6xl">Submit your photographs</h2>
        <p className="mt-3 text-mist">Tell us about yourself once, then add up to {C.maxPhotosPerParticipant} photographs. Each photograph needs its own title. JPG or PNG, up to {C.maxFileSizeMB} MB each.</p>
      </div>
      <div>
        <h3 className="font-display text-3xl font-normal tracking-wide">Photographer information</h3>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <Field id="name" label="Full name" value={p.name} onChange={setField('name')} disabled={busy} className={input} error={errs.name} />
          <Field id="email" label="Email address" type="email" value={p.email} onChange={setField('email')} disabled={busy} className={input} error={errs.email} />
          <Field id="phone" label="Phone number" type="tel" value={p.phone} onChange={setField('phone')} disabled={busy} className={input} error={errs.phone} />
          <SelectField id="department" label="Department" value={p.department} options={C.departments} onChange={setField('department')} disabled={busy} className={input} error={errs.department} />
          <SelectField id="batch" label="Batch" value={p.batch} options={C.batches} onChange={setField('batch')} disabled={busy} className={input} error={errs.batch} />
          <Field id="roll" label="Roll number" value={p.roll} onChange={setField('roll')} disabled={busy} className={input} error={errs.roll} />
        </div>
      </div>
      <div className="space-y-6">
        {photos.map((x, i) => {
          const fe = photoErrs[x.id] ?? {};
          const locked = busy || x.status === 'done';
          return (
            <div key={x.id}>
              <fieldset disabled={locked} className="space-y-4 border border-line p-5">
                <legend className="px-2 font-display text-2xl font-normal tracking-wide">Photograph {i + 1}</legend>
                <div>
                  <label htmlFor={`f${x.id}`} className="text-sm text-mist">Photograph file</label>
                  <input id={`f${x.id}`} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={(e) => patch(x.id, { file: e.target.files?.[0] ?? null })}
                    className={`${input} file:mr-4 file:border-0 file:bg-ice file:px-4 file:py-2 file:text-ink`} />
                  {x.file && <p className="mt-1 text-sm text-mist">{x.file.name} ({(x.file.size / 1048576).toFixed(1)} MB)</p>}<ErrorMessage message={fe.file} />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div><label htmlFor={`t${x.id}`} className="text-sm text-mist">Photograph title</label>
                    <input id={`t${x.id}`} value={x.title} onChange={(e) => patch(x.id, { title: e.target.value })} className={input} /><ErrorMessage message={fe.title} /></div>
                  <div><label htmlFor={`c${x.id}`} className="text-sm text-mist">Category</label>
                    <select id={`c${x.id}`} value={x.category} onChange={(e) => patch(x.id, { category: e.target.value })} className={input}>{C.categories.map((c) => (<option key={c}>{c}</option>))}</select></div>
                </div>
                <div><label htmlFor={`d${x.id}`} className="text-sm text-mist">Description (optional)</label>
                  <input id={`d${x.id}`} value={x.description} onChange={(e) => patch(x.id, { description: e.target.value })} className={input} /><ErrorMessage message={fe.description} /></div>
              </fieldset>
              {x.status === 'uploading' && (
                <div className="mt-2" role="progressbar" aria-valuenow={x.pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-2 bg-line"><div className="h-2 bg-ice transition-all" style={{ width: `${x.pct}%` }} /></div>
                  <p className="mt-1 text-sm text-mist">Uploading {x.pct}%</p>
                </div>
              )}
              {x.status === 'saving' && <p className="mt-2 text-sm text-mist">Saving...</p>}
              {x.status === 'done' && <p className="mt-2 text-sm text-ice">Uploaded</p>}
              {x.status === 'error' && <p role="alert" className="mt-2 border border-red-400/50 p-3 text-red-200">{x.error}</p>}
              {photos.length > 1 && x.status !== 'done' && !busy && (
                <button type="button" onClick={() => setPhotos(photos.filter((y) => y.id !== x.id))} className="mt-2 text-sm text-mist underline hover:text-bone">Remove photograph {i + 1}</button>
              )}
            </div>
          );
        })}
        {photos.length < C.maxPhotosPerParticipant && (
          <button type="button" disabled={busy} onClick={() => setPhotos([...photos, blank()])} className="border border-line px-5 py-3 text-bone hover:border-ice disabled:opacity-50">+ Add another photograph</button>
        )}
      </div>
      <button disabled={busy} className="bg-ice px-8 py-3.5 font-semibold text-ink transition hover:bg-bone disabled:opacity-60">
        {busy ? 'Uploading...' : failed ? 'Retry failed uploads' : `Submit ${photos.length} photograph${photos.length > 1 ? 's' : ''}`}
      </button>
    </form>
  );
}
