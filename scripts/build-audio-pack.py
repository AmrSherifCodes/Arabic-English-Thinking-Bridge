#!/usr/bin/env python3
"""
Thinking Bridge — Offline Dual-Voice Neural Audio Pack Builder (100% Keyless edge-tts)
Generates compact pre-baked neural MP3 clips using `edge-tts` ONLY (zero paid/keyed APIs):
  - Egyptian Arabic (female, default): `ar-EG-SalmaNeural`  (rate="-10%") -> public/audio/ar/female/
  - Egyptian Arabic (male):            `ar-EG-ShakirNeural` (rate="-10%") -> public/audio/ar/male/
  - English (preserved intact):        `en-US-AndrewMultilingualNeural`   -> public/audio/en/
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
AR_FEMALE_DIR = AUDIO_DIR / "ar" / "female"
AR_MALE_DIR = AUDIO_DIR / "ar" / "male"
EN_DIR = AUDIO_DIR / "en"
CUSTOM_DIR = AUDIO_DIR / "custom"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"

AR_VOICES: Dict[str, Tuple[str, Path]] = {
    "female": ("ar-EG-SalmaNeural", AR_FEMALE_DIR),
    "male": ("ar-EG-ShakirNeural", AR_MALE_DIR),
}
AR_SPEECH_RATE = "-10%"
EN_VOICE = "en-US-AndrewMultilingualNeural"

LITERACY_DIR = ROOT / "src" / "features" / "literacy"
LANGUAGES_DIR = ROOT / "src" / "features" / "languages"

AR_CHAR_RE = re.compile(r"[\u0600-\u06FF]")
AR_DIACRITICS_RE = re.compile(r"[\u064B-\u065F\u0670]")
PUNCT_RE = re.compile(r"""[.,!?;:،؛؟"'()\[\]{}]+""")

# Diacritized Pronunciation Map for all 28 bare Arabic letters (أ–ي)
# Ensures neither SalmaNeural nor ShakirNeural clips or stutters on single-character inputs.
ARABIC_LETTER_PRONUNCIATION: Dict[str, str] = {
    "أ": "أَلِفْ",
    "ا": "أَلِفْ",
    "ب": "بَاءْ",
    "ت": "تَاءْ",
    "ث": "ثَاءْ",
    "ج": "جِيمْ",
    "ح": "حَاءْ",
    "خ": "خَاءْ",
    "د": "دَالْ",
    "ذ": "ذَالْ",
    "ر": "رَاءْ",
    "ز": "زَايْ",
    "س": "سِينْ",
    "ش": "شِينْ",
    "ص": "صَادْ",
    "ض": "ضَادْ",
    "ط": "طَاءْ",
    "ظ": "ظَاءْ",
    "ع": "عَيْنْ",
    "غ": "غَيْنْ",
    "ف": "فَاءْ",
    "ق": "قَافْ",
    "ك": "كَافْ",
    "ل": "لَامْ",
    "م": "مِيمْ",
    "ن": "نُونْ",
    "ه": "هَاءْ",
    "و": "وَاوْ",
    "ي": "يَاءْ",
}

# Diacritized Pronunciation Map for short KG & Literacy words (keyed by normalize_key)
SHORT_WORD_PRONUNCIATION: Dict[str, str] = {
    "أسد": "أَسَدْ",
    "بطة": "بَطَّةْ",
    "تفاح": "تُفَّاحْ",
    "ثعلب": "ثَعْلَبْ",
    "جمل": "جَمَلْ",
    "حصان": "حِصَانْ",
    "خروف": "خَرُوفْ",
    "دب": "دُبّ",
    "ذرة": "ذُرَةْ",
    "رمان": "رُمَّانْ",
    "زرافة": "زَرَافَةْ",
    "سمكة": "سَمَكَةْ",
    "شمس": "شَمْسْ",
    "صقر": "صَقْرْ",
    "ضفدع": "ضِفْدَعْ",
    "طائرة": "طَائِرَةْ",
    "ظرف": "ظَرْفْ",
    "عصفور": "عُصْفُورْ",
    "غزال": "غَزَالْ",
    "فيل": "فِيلْ",
    "قمر": "قَمَرْ",
    "كتاب": "كِتَابْ",
    "ليمون": "لَيْمُونْ",
    "موز": "مَوْزْ",
    "نحلة": "نَحْلَةْ",
    "هلال": "هِلَالْ",
    "وردة": "وَرْدَةْ",
    "يد": "يَدْ",
    "أكل": "أَكْلْ",
    "باب": "بَابْ",
    "تمر": "تَمْرْ",
    "ثوب": "ثَوْبْ",
    "حليب": "حَلِيبْ",
    "خبز": "خُبْزْ",
    "دواء": "دَوَاءْ",
    "ذهب": "ذَهَبْ",
    "رغيف": "رَغِيفْ",
    "زيت": "زَيْتْ",
    "سمك": "سَمَكْ",
    "شاي": "شَايْ",
    "صباح": "صَبَاحْ",
    "ضوء": "ضَوْءْ",
    "طريق": "طَرِيقْ",
    "ظل": "ظِلّ",
    "عين": "عَيْنْ",
    "غرفة": "غُرْفَةْ",
    "فول": "فُولْ",
    "قلب": "قَلْبْ",
    "كوب": "كُوبْ",
    "لبن": "لَبَنْ",
    "ماء": "مَاءْ",
    "نور": "نُورْ",
    "هواء": "هَوَاءْ",
    "وقت": "وَقْتْ",
    "يوم": "يَوْمْ",
}

CORE_AR_PHRASES: List[str] = [
    # Settings voice preview sample
    "أهلاً بيك في فكّر إنجليزي! الصوت شغال بوضوح وبدون إنترنت",
    # Core Egyptian Arabic hype & coaching lines
    "شاطر يا بطل! كسبت نجمة جديدة",
    "ممتاز! إجابة صح مية في المية",
    "جرب تاني، اسمع الحرف كويس",
    "عاش يا بطل! كمل بنفس الحماس",
    # KindergartenStudio UI spoken lines
    "حروف العربي الجميلة",
    "بطاقات الأصوات والصور",
    "لعبة التوصيل، اسمع الصوت واختار الصورة",
    "جرب تاني، اسمع الحرف",
    # Stage5DailyLife spoken prompts
    "دوس على حروف اسمك بالترتيب، وبعدين اسمع اسمك وارسمه بإيدك!",
    "عاش يا بطل! اسمك مكتوب زي الفل!",
]


def normalize_key(text: str) -> str:
    cleaned = AR_DIACRITICS_RE.sub("", text.strip().lower())
    cleaned = PUNCT_RE.sub(" ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def clip_filename(prefix: str, key: str) -> str:
    digest = hashlib.sha1(f"{prefix}:{key}".encode("utf-8")).hexdigest()[:12]
    return f"{prefix}-{digest}.mp3"


def to_arabic_tts_text(key: str, raw_phrase: str) -> str:
    """Returns diacritized spoken text for bare letters & short words to avoid TTS clipping."""
    if key in ARABIC_LETTER_PRONUNCIATION:
        return ARABIC_LETTER_PRONUNCIATION[key]
    if key in SHORT_WORD_PRONUNCIATION:
        return SHORT_WORD_PRONUNCIATION[key]
    return raw_phrase.strip()


def iter_source_files(directory: Path) -> List[Path]:
    if not directory.exists():
        return []
    files: List[Path] = []
    for path in sorted(directory.rglob("*")):
        if not path.is_file():
            continue
        if path.suffix not in {".ts", ".tsx"}:
            continue
        if path.name.endswith(".test.ts") or path.name.endswith(".test.tsx"):
            continue
        files.append(path)
    return files


def extract_phrases() -> Tuple[Dict[str, str], Dict[str, str]]:
    """
    Scans `src/features/literacy/` and `src/features/languages/` for:
      - Arabic spoken strings (KG letters, words, hype lines, literacy stages, language targets)
      - English target sentences
    Returns `(ar_map, en_map)` where keys are `normalize_key(phrase)` and values are TTS text.
    """
    ar_phrases: Dict[str, str] = {}
    en_phrases: Dict[str, str] = {}

    def add_ar(raw: str) -> None:
        phrase = raw.strip()
        if not phrase or not AR_CHAR_RE.search(phrase):
            return
        if "${" in phrase:
            return
        key = normalize_key(phrase)
        if not key:
            return
        ar_phrases.setdefault(key, to_arabic_tts_text(key, phrase))

    def add_en(raw: str) -> None:
        phrase = raw.strip()
        if not phrase or AR_CHAR_RE.search(phrase):
            return
        if "${" in phrase:
            return
        key = normalize_key(phrase)
        if key:
            en_phrases.setdefault(key, phrase)

    # 1. All 28 bare Arabic letters (أ–ي) + alif without hamza
    for letter, spoken in ARABIC_LETTER_PRONUNCIATION.items():
        key = normalize_key(letter)
        if key:
            ar_phrases[key] = spoken

    # 2. Core hype, coaching & Settings preview phrases
    for phrase in CORE_AR_PHRASES:
        add_ar(phrase)

    # Field patterns for spoken strings in literacy & languages
    en_field_re = re.compile(
        r"""(?:nativeTarget|frontTarget|exampleTarget|targetSentence|targetText|targetAnswer)\s*:\s*['"`]([^'"`\n]{2,180})['"`]"""
    )
    spoken_field_re = re.compile(
        r"""(?:spokenName|anchorWord|targetWord|word|spoken|fullText|coachHint|coachIntro|coachTip|gentleRetry)\s*:\s*['"`]([^'"`\n]{1,260})['"`]"""
    )
    speak_call_re = re.compile(
        r"""(?:speakCoach|speakTashkeel|speakKg)\(\s*['"`]([^'"`\n]{1,220})['"`]"""
    )
    # Multi-line string values in LITERACY_COACH_LINES (e.g. hubWelcome:\n '...')
    coach_line_re = re.compile(
        r"""(?:hubWelcome|stage\dIntro|gentleRetry)\s*:\s*\n?\s*['"`]([^'"`\n]{4,260})['"`]"""
    )
    # Praise array entries
    praise_block_re = re.compile(r"""praise\s*:\s*\[([^\]]+)\]""", re.DOTALL)
    quoted_str_re = re.compile(r"""['"`]([^'"`\n]{1,220})['"`]""")

    # Stage 1 Letter objects: { name: '...', vowelized: '...', anchorWord: '...' }
    letter_obj_re = re.compile(
        r"""vowelized\s*:\s*['"]([^'"]+)['"]\s*,\s*name\s*:\s*['"]([^'"]+)['"].*?anchorWord\s*:\s*['"]([^'"]+)['"]""",
        re.DOTALL,
    )

    # KG Arabic anchor words for "برافو! {anchorWord}" match celebration
    kg_ar_anchor_re = re.compile(
        r"""lang\s*:\s*['"]ar['"][^}]*anchorWord\s*:\s*['"]([^'"]+)['"]"""
    )

    for src in iter_source_files(LITERACY_DIR):
        content = src.read_text(encoding="utf-8")

        for match in spoken_field_re.finditer(content):
            val = match.group(1).strip()
            if AR_CHAR_RE.search(val):
                add_ar(val)
            else:
                add_en(val)

        for match in speak_call_re.finditer(content):
            val = match.group(1).strip()
            if AR_CHAR_RE.search(val):
                add_ar(val)

        for match in coach_line_re.finditer(content):
            add_ar(match.group(1))

        for block in praise_block_re.finditer(content):
            for q in quoted_str_re.finditer(block.group(1)):
                add_ar(q.group(1))

        for match in letter_obj_re.finditer(content):
            vowelized, name, anchor = match.group(1), match.group(2), match.group(3)
            add_ar(f"{name}، {vowelized}")
            add_ar(f"{name}، {vowelized}، {anchor}")

        for match in kg_ar_anchor_re.finditer(content):
            anchor = match.group(1).strip()
            add_ar(anchor)
            add_ar(f"برافو! {anchor}")

    for src in iter_source_files(LANGUAGES_DIR):
        content = src.read_text(encoding="utf-8")
        is_english_curriculum = src.name == "englishCurriculum.ts"

        for match in en_field_re.finditer(content):
            val = match.group(1).strip()
            if AR_CHAR_RE.search(val):
                add_ar(val)
            elif is_english_curriculum:
                add_en(val)

        for match in spoken_field_re.finditer(content):
            val = match.group(1).strip()
            if AR_CHAR_RE.search(val):
                add_ar(val)

    # Also ensure every short word in SHORT_WORD_PRONUNCIATION is present
    for key, spoken in SHORT_WORD_PRONUNCIATION.items():
        ar_phrases.setdefault(key, spoken)

    return ar_phrases, en_phrases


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


def load_existing_en_manifest() -> Dict[str, str]:
    """Preserves existing valid English clips from manifest.json."""
    existing: Dict[str, str] = {}
    if MANIFEST_PATH.exists():
        try:
            prev = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            prev_en = prev.get("en")
            if isinstance(prev_en, dict):
                for key, rel_url in prev_en.items():
                    if isinstance(rel_url, str) and rel_url.startswith("/audio/en/"):
                        fname = rel_url.split("/")[-1]
                        fpath = EN_DIR / fname
                        if fpath.exists() and fpath.stat().st_size > 0:
                            existing[key] = rel_url
        except Exception:
            pass
    return existing


async def synthesize_clip(
    text: str,
    voice: str,
    out_path: Path,
    sem: asyncio.Semaphore,
    rate: str = "+0%",
) -> bool:
    import edge_tts  # type: ignore

    tmp_path = out_path.with_suffix(".mp3.tmp")
    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
                await asyncio.wait_for(communicate.save(str(tmp_path)), timeout=25)
                if tmp_path.exists() and tmp_path.stat().st_size > 0:
                    tmp_path.replace(out_path)
                    return True
            except Exception as exc:
                if attempt == 2:
                    print(f"[audio-pack] WARN failed ({voice}) '{text[:40]}': {exc}")
                await asyncio.sleep(0.6 * (attempt + 1))
            finally:
                if tmp_path.exists():
                    try:
                        tmp_path.unlink()
                    except OSError:
                        pass
    return False


async def build_pack(dry_run: bool = False) -> None:
    ar_map, en_map = extract_phrases()
    custom_map = scan_custom_overrides()
    en_manifest = load_existing_en_manifest()

    print(
        f"[audio-pack] Found {len(ar_map)} Arabic phrases (x2 voices = {len(ar_map) * 2} clips), "
        f"{len(en_map)} English phrases ({len(en_manifest)} existing preserved), "
        f"{len(custom_map)} custom overrides."
    )

    if dry_run:
        print("[audio-pack] Dry run complete — no files written.")
        return

    AR_FEMALE_DIR.mkdir(parents=True, exist_ok=True)
    AR_MALE_DIR.mkdir(parents=True, exist_ok=True)
    EN_DIR.mkdir(parents=True, exist_ok=True)
    CUSTOM_DIR.mkdir(parents=True, exist_ok=True)

    ar_manifests: Dict[str, Dict[str, str]] = {"female": {}, "male": {}}
    sem = asyncio.Semaphore(6)

    async def process_ar_item(
        key: str,
        spoken_text: str,
        voice_key: str,
        voice_name: str,
        target_dir: Path,
    ) -> None:
        fname = clip_filename(f"ar-{voice_key}", key)
        out_file = target_dir / fname
        ok = True
        if not out_file.exists() or out_file.stat().st_size == 0:
            ok = await synthesize_clip(
                spoken_text, voice_name, out_file, sem, rate=AR_SPEECH_RATE
            )
        if ok and out_file.exists() and out_file.stat().st_size > 0:
            ar_manifests[voice_key][key] = f"/audio/ar/{voice_key}/{fname}"

    async def process_en_item(key: str, phrase: str) -> None:
        if key in en_manifest:
            return
        fname = clip_filename("en", key)
        out_file = EN_DIR / fname
        ok = True
        if not out_file.exists() or out_file.stat().st_size == 0:
            ok = await synthesize_clip(phrase, EN_VOICE, out_file, sem)
        if ok and out_file.exists() and out_file.stat().st_size > 0:
            en_manifest[key] = f"/audio/en/{fname}"

    tasks = []
    for voice_key, (voice_name, target_dir) in AR_VOICES.items():
        for key, spoken_text in ar_map.items():
            tasks.append(process_ar_item(key, spoken_text, voice_key, voice_name, target_dir))

    for key, phrase in en_map.items():
        tasks.append(process_en_item(key, phrase))

    await asyncio.gather(*tasks)

    manifest = {
        "version": 2,
        "custom": custom_map,
        "ar": {
            "female": ar_manifests["female"],
            "male": ar_manifests["male"],
        },
        "en": en_manifest,
    }
    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"[audio-pack] Manifest written to {MANIFEST_PATH} "
        f"(ar.female={len(ar_manifests['female'])}, ar.male={len(ar_manifests['male'])}, "
        f"en={len(en_manifest)}, custom={len(custom_map)})"
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Build Thinking Bridge dual-voice keyless edge-tts audio pack."
    )
    parser.add_argument(
        "--dry-run", action="store_true", help="Scan phrases without synthesizing audio."
    )
    args = parser.parse_args()
    asyncio.run(build_pack(dry_run=args.dry_run))


if __name__ == "__main__":
    main()
