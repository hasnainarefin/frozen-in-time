
import { google } from 'googleapis';
import { getAuth } from './google-auth';

type Participant = {
  department: string;
  batch: string;
  roll: string;
};

const DRIVE_FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder';
const escapeDriveQueryValue = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

async function getPhotographerFolderId(participant: Participant, createIfMissing: boolean): Promise<string> {
  const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!rootFolderId) throw new Error('GOOGLE_DRIVE_FOLDER_ID is not configured.');

  const folderName = `${participant.department}_${participant.batch}_${participant.roll}`.replace(/[^\w.-]+/g, '_');
  const drive = google.drive({ version: 'v3', auth: getAuth() });
  const { data } = await drive.files.list({
    q: `'${escapeDriveQueryValue(rootFolderId)}' in parents and name = '${escapeDriveQueryValue(folderName)}' and mimeType = '${DRIVE_FOLDER_MIME_TYPE}' and trashed = false`,
    fields: 'files(id)',
    pageSize: 1,
    corpora: 'allDrives',
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });
  const existingId = data.files?.[0]?.id;
  if (existingId) return existingId;
  if (!createIfMissing) throw new Error('Photographer folder was not found.');

  const { data: created } = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: DRIVE_FOLDER_MIME_TYPE,
      parents: [rootFolderId],
    },
    fields: 'id',
    supportsAllDrives: true,
  });
  if (!created.id) throw new Error('Google Drive did not return the photographer folder ID.');
  return created.id;
}

/**
 * Creates a resumable Google Drive upload session.
 *
 * The browser uploads the photograph directly to Google Drive.
 * This avoids Vercel's request body size limitations.
 */
export async function createUploadSession(o: {
  name: string;
  mime: string;
  size: number;
  submissionId: string;
  origin: string;
  participant: Participant;
}): Promise<string> {
  try {
    const folderId = await getPhotographerFolderId(o.participant, true);

    // Obtain Google OAuth access token.
    const auth = getAuth();
    const tokenResponse = await auth.getAccessToken();
    const token = tokenResponse.token;

    if (!token) {
      throw new Error('Google access token could not be obtained.');
    }

    // Request a resumable upload session from Google Drive.
    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id',
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': o.mime,
          'X-Upload-Content-Length': String(o.size),
          Origin: o.origin,
        },

        body: JSON.stringify({
          name: o.name,
          parents: [folderId],
          appProperties: {
            submissionId: o.submissionId,
          },
        }),
      }
    );

    // Google returns the resumable upload URL in the Location header.
    const uploadUrl = response.headers.get('location');

    if (!response.ok || !uploadUrl) {
      const errorDetails = await response.text();

      // Detailed information stays in server-side logs.
      console.error('GOOGLE DRIVE UPLOAD SESSION ERROR:', {
        status: response.status,
        statusText: response.statusText,
        details: errorDetails,
        folderConfigured: Boolean(folderId),
        mimeType: o.mime,
        fileSize: o.size,
      });

      throw new Error(
        `Google Drive upload session failed with status ${response.status}.`
      );
    }

    console.log('Google Drive upload session created successfully.');

    return uploadUrl;

  } catch (error) {
    console.error('CREATE UPLOAD SESSION ERROR:', error);

    throw error;
  }
}

/**
 * Verifies that an uploaded file:
 * 1. Exists in Google Drive.
 * 2. Has the expected submission ID.
 * 3. Is stored in the expected photographer folder.
 */
export async function verifyFile(
  fileId: string,
  submissionId: string,
  participant: Participant
) {
  try {
    const folderId = await getPhotographerFolderId(participant, false);

    const drive = google.drive({
      version: 'v3',
      auth: getAuth(),
    });

    const { data } = await drive.files.get({
      fileId,
      fields: 'id,name,size,mimeType,parents,appProperties,webViewLink',
      supportsAllDrives: true,
    });

    const correctSubmission =
      data.appProperties?.submissionId === submissionId;

    const correctFolder = data.parents?.includes(folderId);

    if (!correctSubmission || !correctFolder) {
      console.error('GOOGLE DRIVE FILE VERIFICATION FAILED:', {
        fileId,
        submissionId,
        correctSubmission,
        correctFolder,
      });

      throw new Error('Uploaded file could not be verified.');
    }

    console.log('Google Drive file verified successfully:', fileId);

    return data;

  } catch (error) {
    console.error('GOOGLE DRIVE VERIFICATION ERROR:', error);

    throw error;
  }
}

/**
 * Deletes a file from Google Drive.
 */
export async function deleteFile(fileId: string): Promise<void> {
  try {
    const drive = google.drive({
      version: 'v3',
      auth: getAuth(),
    });

    await drive.files.delete({
      fileId,
      supportsAllDrives: true,
    });

    console.log('Google Drive file deleted:', fileId);

  } catch (error) {
    console.error('GOOGLE DRIVE FILE DELETION ERROR:', error);

    // Preserve the existing behavior: cleanup errors are ignored.
  }
}
