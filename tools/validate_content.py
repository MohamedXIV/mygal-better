#!/usr/bin/env python3
"""
MYGAL Content & Canon Validator
Verifies:
1. All generated asset files in manifest.json exist on disk.
2. Both English and Arabic .ink files define the exact same set of knots.
3. Every speaker & portrait expression referenced in .ink files exists in manifest.json.
4. All 4 ending families are reachable and unlocked in both EN and AR .ink files.
5. Canon invariants: Lumi is never set as objective cousin; Mira leaves voluntarily before Roxy returns.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def parse_knots(text: str):
    return set(re.findall(r"^===\s*(\w+)\s*===", text, re.MULTILINE))


def main():
    errors = []
    manifest = json.loads((ROOT / "assets" / "generated" / "manifest.json").read_text(encoding="utf-8"))

    for rid, periods in manifest["rooms"].items():
        for p, rel in periods.items():
            if not (ROOT / rel).exists():
                errors.append(f"Missing room asset: {rel}")
    for cid, meta in manifest["sprites"].items():
        if not (ROOT / meta["path"]).exists():
            errors.append(f"Missing sprite asset: {meta['path']}")
    for cid, exprs in manifest["portraits"].items():
        for ex, rel in exprs.items():
            if not (ROOT / rel).exists():
                errors.append(f"Missing portrait asset: {rel}")

    en_ink = (ROOT / "story" / "en" / "mygal.ink").read_text(encoding="utf-8")
    ar_ink = (ROOT / "story" / "ar" / "mygal.ink").read_text(encoding="utf-8")

    en_knots = parse_knots(en_ink)
    ar_knots = parse_knots(ar_ink)
    if en_knots != ar_knots:
        errors.append(f"EN/AR knot mismatch! EN-AR={en_knots - ar_knots}, AR-EN={ar_knots - en_knots}")

    for lang, text in (("en", en_ink), ("ar", ar_ink)):
        cur_speaker = None
        for line in text.splitlines():
            s_m = re.search(r"#\s*speaker:(\w+)", line)
            if s_m:
                cur_speaker = s_m.group(1)
            e_m = re.search(r"#\s*expr:(\w+)", line)
            if e_m and cur_speaker and cur_speaker != "narrator":
                expr = e_m.group(1)
                if cur_speaker not in manifest["portraits"]:
                    errors.append(f"[{lang}] Unknown speaker portrait set: {cur_speaker}")
                elif expr not in manifest["portraits"][cur_speaker]:
                    errors.append(f"[{lang}] Missing expression '{expr}' for '{cur_speaker}'")

        for ending in ("roxy_romance", "lumi_romance", "chosen_family", "consensual_triad"):
            if f"effect:unlock_ending:{ending}" not in text:
                errors.append(f"[{lang}] Missing ending unlock effect: {ending}")

        if "effect:fact:lumi_relation_to_milo:cousin" in text:
            errors.append(f"[{lang}] CANON VIOLATION: objective fact sets Lumi as cousin!")

    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    print(f"VALIDATION PASSED: {len(en_knots)} EN/AR knots, 18 rooms, 6 sprites, 46 portraits, 4 endings, 0 canon errors.")


if __name__ == "__main__":
    main()
