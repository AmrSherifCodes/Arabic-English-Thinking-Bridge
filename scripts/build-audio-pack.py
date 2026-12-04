#!/usr/bin/env python3
"""
Thinking Bridge — Studio Neural Audio Pack Builder
Generates compact neural MP3 clips using `edge-tts`:
  - Egyptian Arabic: `ar-EG-ShakirNeural` -> public/audio/ar/
  - English:         `en-US-AndrewMultilingualNeural` -> public/audio/en/
  - Preserves any real-voice recordings placed in public/audio/custom/
  - Emits public/audio/manifest.json consumed by src/utils/speechEngine.ts

Usage:
  pip install edge-tts
  python scripts/build-audio-pack.py
  python scripts/build-audio-pack.py --dry-run
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import re
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
AR_DIR = AUDIO_DIR / "ar"
EN_DIR = AUDIO_DIR / "en"
CUSTOM_DIR = AUDIO_DIR / "custom"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"

AR_VOICE = "ar-EG-ShakirNeural"
EN_VOICE = "en-US-AndrewMultilingualNeural"

CURRICULUM_SOURCES = [
    ROOT / "src" / "features" / "languages" / "engine" / "englishCurriculum.ts",
    ROOT / "src" / "features" / "literacy" / "data" / "kindergartenCurriculum.ts",
    ROOT / "src" / "features" / "literacy" / "data" / "literacyCurriculum.ts",
]

AR_DIACRITICS_RE = re.compile(r"[\u064B-\u065F\u0670]")
PUNCT_RE = re.compile(r"""[.,!?;:،؛؟"'()\[\]{}]+""")


def normalize_key(text: str) -> str:
    cleaned = AR_DIACRITICS_RE.sub("", text.strip().lower())
    cleaned = PUNCT_RE.sub(" ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def clip_filename(lang: str, key: str) -> str:
    digest = hashlib.sha1(f"{lang}:{key}".encode("utf-8")).hexdigest()[:12]
    return f"{lang}-{digest}.mp3"


def extract_phrases() -> Tuple[List[str], List[str]]:
    """Scans curriculum TypeScript files for English target sentences & Arabic KG/hype phrases."""
    ar_phrases: Dict[str, str] = {}
    en_phrases: Dict[str, str] = {}

    en_field_re = re.compile(
        r"""(?:nativeTarget|frontTarget|exampleTarget|targetSentence|targetText|targetAnswer)\s*:\s*['"`]([^'"`\n]{2,180})['"`]"""
    )
    kg_spoken_re = re.compile(
        r"""spokenName\s*:\s*['"`]([^'"`\n]{1,120})['"`]"""
    )

    for src in CURRICULUM_SOURCES:
        if not src.exists():
            continue
        content = src.read_text(encoding="utf-8")

        for match in en_field_re.finditer(content):
            phrase = match.group(1).strip()
            key = normalize_key(phrase)
            if key and not re.search(r"[\u0600-\u06FF]", phrase):
                en_phrases.setdefault(key, phrase)

        for match in kg_spoken_re.finditer(content):
            phrase = match.group(1).strip()
            key = normalize_key(phrase)
            if not key:
                continue
            if re.search(r"[\u0600-\u06FF]", phrase):
                ar_phrases.setdefault(key, phrase)
            else:
                en_phrases.setdefault(key, phrase)

    # Core Egyptian Arabic hype & coaching lines
    for hype in [
        "شاطر يا بطل! كسبت نجمة جديدة",
        "ممتاز! إجابة صح مية في المية",
        "جرب تاني، اسمع الحرف كويس",
        "عاش يا بطل! كمل بنفس الحماس",
    ]:
        ar_phrases.setdefault(normalize_key(hype), hype)

    return list(ar_phrases.values()), list(en_phrases.values())


def scan_custom_overrides() -> Dict[str, str]:
    """Preserves all custom human recordings placed in public/audio/custom/."""
    custom_map: Dict[str, str] = {}
    if MANIFEST_PATH.exists():
        try:
            prev = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            if isinstance(prev.get("custom"), dict):
                custom_map.update(prev["custom"])
        except Exception:
            pass

    if CUSTOM_DIR.exists():
        for file_path in sorted(CUSTOM_DIR.iterdir()):
            if file_path.is_file() and file_path.suffix.lower() in {".mp3", ".ogg", ".wav", ".m4a"}:
                key = normalize_key(file_path.stem)
                if key:
                    custom_map[key] = f"/audio/custom/{file_path.name}"

    return custom_map


async def synthesize_clip(text: str, voice: str, out_path: Path, sem: asyncio.Semaphore) -> bool:
    import edge_tts  # type: ignore

    tmp_path = out_path.with_suffix(".mp3.tmp")
    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice)
                await asyncio.wait_for(communicate.save(str(tmp_path)), timeout=25)
                if tmp_path.exists() and tmp_path.stat().st_size > 0:
                    tmp_path.replace(out_path)
                    return True
            except Exception as exc:
                if attempt == 2:
                    print(f"[audio-pack] WARN failed '{text[:40]}': {exc}")
                await asyncio.sleep(0.6 * (attempt + 1))
            finally:
                if tmp_path.exists():
                    try:
                        tmp_path.unlink()
                    except OSError:
                        pass
    return False


async def build_pack(dry_run: bool = False) -> None:
    ar_list, en_list = extract_phrases()
    custom_map = scan_custom_overrides()

    print(f"[audio-pack] Found {len(ar_list)} Arabic phrases, {len(en_list)} English phrases, {len(custom_map)} custom overrides.")

    if dry_run:
        print("[audio-pack] Dry run complete — no files written.")
        return

    AR_DIR.mkdir(parents=True, exist_ok=True)
    EN_DIR.mkdir(parents=True, exist_ok=True)
    CUSTOM_DIR.mkdir(parents=True, exist_ok=True)

    ar_manifest: Dict[str, str] = {}
    en_manifest: Dict[str, str] = {}
    sem = asyncio.Semaphore(6)

    async def process_item(phrase: str, lang: str, voice: str, target_dir: Path, manifest_bucket: Dict[str, str]) -> None:
        key = normalize_key(phrase)
        fname = clip_filename(lang, key)
        out_file = target_dir / fname
        ok = True
        if not out_file.exists() or out_file.stat().st_size == 0:
            ok = await synthesize_clip(phrase, voice, out_file, sem)
        if ok and out_file.exists() and out_file.stat().st_size > 0:
            manifest_bucket[key] = f"/audio/{lang}/{fname}"

    tasks = [process_item(p, "ar", AR_VOICE, AR_DIR, ar_manifest) for p in ar_list]
    tasks += [process_item(p, "en", EN_VOICE, EN_DIR, en_manifest) for p in en_list]
    await asyncio.gather(*tasks)

    manifest = {
        "version": 1,
        "custom": custom_map,
        "ar": ar_manifest,
        "en": en_manifest,
    }
    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[audio-pack] Manifest written to {MANIFEST_PATH}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Thinking Bridge neural audio pack.")
    parser.add_argument("--dry-run", action="store_true", help="Scan phrases without downloading audio.")
    args = parser.parse_args()
    asyncio.run(build_pack(dry_run=args.dry_run))


if __name__ == "__main__":
    main()
