import { getToken, postForm } from "./client";

/**
 * Upload a file to the server.
 * The token is sent as the FIRST multipart field so the server can
 * authenticate before it starts streaming the file to disk.
 *
 * `bond` groups related uploads (all files for one assignment save
 * share the same bond). Pass an empty string if you don't need grouping.
 *
 * Returns the server's plain-text response:
 *   "OK:<stored-name>,<bytes>"  → success
 *   "FAIL:<reason>"             → failure
 */
export async function uploadBlob(
  file: File | Blob,
  bond: string,
  filename?: string
): Promise<string> {
  const token = getToken();
  if (!token) return "FAIL:Not logged in";

  const fd = new FormData();
  fd.append("token", token);
  fd.append("bond", bond);
  fd.append(
    "file",
    file,
    filename ?? (file as File).name ?? "upload.bin"
  );

  return postForm("/upload", fd);
}