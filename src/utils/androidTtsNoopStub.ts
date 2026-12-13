// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
// Android build stub for piper-tts-web / onnxruntime-web so ~14.8 MB of ort-wasm is never
// bundled in Android APK/AAB. Speech on Android routes natively via @capacitor-community/text-to-speech.

export async function stored(): Promise<string[]> {
  return [];
}

export async function predict(): Promise<Blob> {
  throw new Error('Piper WASM TTS is disabled on Android; using native TTS.');
}

export async function download(): Promise<void> {
  // No-op on Android
}

export async function remove(): Promise<void> {
  // No-op on Android
}

export default {
  stored,
  predict,
  download,
  remove,
};
