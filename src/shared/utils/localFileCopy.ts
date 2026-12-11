/**
 * Make an in-memory copy of a file the user just picked.
 *
 * Why: on Android, a file picked from Google Drive (or another cloud app)
 * is often only a pointer to the cloud file. The browser reads it lazily
 * while uploading; if Drive has not downloaded it yet the read fails and the
 * request dies before reaching the server — axios reports "Network Error".
 * Reading the whole file right after it is picked surfaces that problem
 * immediately (with a clear message) and gives the upload a local copy
 * that can always be sent.
 */

export const CLOUD_FILE_ERROR_MESSAGE =
  "We couldn't read this file. If it's from Google Drive or another cloud app, " +
  'download it to your phone first, then choose it again from your Downloads / Files.';

export class FileReadError extends Error {
  constructor(message: string = CLOUD_FILE_ERROR_MESSAGE) {
    super(message);
    this.name = 'FileReadError';
  }
}

// Cloud files may need to download first; give slow phones some time.
const READ_TIMEOUT_MS = 60_000;

const guessMimeType = (name: string) =>
  /\.pdf$/i.test(name) ? 'application/pdf' : 'application/octet-stream';

export const makeLocalFileCopy = async (
  file: File,
  timeoutMs: number = READ_TIMEOUT_MS
): Promise<File> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const buffer = await Promise.race([
      file.arrayBuffer(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new FileReadError()), timeoutMs);
      }),
    ]);
    if (buffer.byteLength === 0) throw new FileReadError();
    return new File([buffer], file.name, {
      // Cloud pickers sometimes report an empty type
      type: file.type || guessMimeType(file.name),
      lastModified: file.lastModified,
    });
  } catch (error) {
    throw error instanceof FileReadError ? error : new FileReadError();
  } finally {
    if (timer) clearTimeout(timer);
  }
};
