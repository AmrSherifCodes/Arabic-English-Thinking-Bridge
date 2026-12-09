import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyAudioBytes,
  downloadAndVerifyServerVoice,
  subscribeVoiceDownloadPrompt,
  requestVoiceDownloadPrompt,
  type VoiceDownloadProgress,
} from './voicePackDownloader';

describe('voicePackDownloader verification & progress', () => {
  test('verifyAudioBytes accepts valid MP3 (ID3 and MPEG sync) and rejects HTML/JSON/empty', () => {
    const validId3 = new Uint8Array(512);
    validId3[0] = 0x49; // I
    validId3[1] = 0x44; // D
    validId3[2] = 0x33; // 3
    assert.equal(verifyAudioBytes(validId3, 'audio/mpeg').valid, true);

    const validMpeg = new Uint8Array(512);
    validMpeg[0] = 0xff;
    validMpeg[1] = 0xfb;
    assert.equal(verifyAudioBytes(validMpeg, 'audio/mpeg').valid, true);

    const htmlPayload = new TextEncoder().encode('<!doctype html><html><body>Error 502</body></html>'.repeat(10));
    assert.equal(verifyAudioBytes(htmlPayload, 'text/html').valid, false);
    assert.equal(verifyAudioBytes(htmlPayload, 'audio/mpeg').valid, false);

    const tooSmall = new Uint8Array(10);
    assert.equal(verifyAudioBytes(tooSmall, 'audio/mpeg').valid, false);
  });

  test('downloadAndVerifyServerVoice reports streaming progress and rejects HTTP errors', async () => {
    const validChunk = new Uint8Array(512);
    validChunk[0] = 0x49;
    validChunk[1] = 0x44;
    validChunk[2] = 0x33;

    const progressEvents: VoiceDownloadProgress[] = [];
    const origCreateObjectUrl = URL.createObjectURL;
    (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:mock-voice-1';

    try {
      const mockFetch = (async () =>
        new Response(validChunk, {
          status: 200,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Length': String(validChunk.byteLength),
          },
        })) as unknown as typeof fetch;

      const res = await downloadAndVerifyServerVoice('Hello world', 'en-US', {
        fetchImpl: mockFetch,
        onProgress: (p) => progressEvents.push(p),
      });

      assert.equal(res.bytes, 512);
      assert.ok(progressEvents.some((p) => p.stage === 'verifying'));
      assert.ok(progressEvents.some((p) => p.stage === 'ready' && p.percent === 100));

      const failingFetch = (async () => new Response('Server error', { status: 502 })) as unknown as typeof fetch;
      await assert.rejects(
        () => downloadAndVerifyServerVoice('Hello world', 'en-US', { fetchImpl: failingFetch }),
        /HTTP 502/
      );
    } finally {
      (URL as unknown as { createObjectURL: typeof origCreateObjectUrl }).createObjectURL = origCreateObjectUrl;
    }
  });

  test('missing-voice prompt bus notifies active subscribers', () => {
    let receivedLang = '';
    let receivedRate = 0;
    const unsub = subscribeVoiceDownloadPrompt((req) => {
      receivedLang = req.lang;
      receivedRate = req.rate;
    });
    const delivered = requestVoiceDownloadPrompt({
      text: 'Good morning',
      lang: 'en-US',
      rate: 0.75,
    });
    unsub();
    assert.equal(delivered, true);
    assert.equal(receivedLang, 'en-US');
    assert.equal(receivedRate, 0.75);
  });
});
