// MediaRecorder wrapper. No React.

let recorder: MediaRecorder | null = null;
let stream: MediaStream | null = null;
let chunks: Blob[] = [];
let resolveStop: ((b: Blob) => void) | null = null;

export async function startRecording(): Promise<void> {
  if (recorder) return;

  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  recorder = new MediaRecorder(stream);
  chunks = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: recorder?.mimeType || "audio/webm" });
    resolveStop?.(blob);
    resolveStop = null;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    recorder = null;
  };

  recorder.start();
}

export function finishRecording(): Promise<Blob> {
  if (!recorder || recorder.state === "inactive") {
    return Promise.reject(new Error("Not recording"));
  }
  const p = new Promise<Blob>((resolve) => {
    resolveStop = resolve;
  });
  recorder.stop();
  return p;
}

export function cancelRecording(): void {
  if (!recorder || recorder.state === "inactive") return;
  resolveStop = null;
  chunks = [];
  recorder.stop();
}

export function isRecording(): boolean {
  return !!recorder && recorder.state === "recording";
}