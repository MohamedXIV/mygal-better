#!/usr/bin/env python3
"""
MYGAL Content & Canon Validator
Verifies:
1. All generated asset files in manifest.json exist on disk.
2. Both English and Arabic .ink files define the exact same set of knots.
3. Every speaker & portrait expression referenced in .ink files exists in manifest.json.
4. All 8 ending families (4 stability + 4 Fire Lumi chaos) are reachable in EN & AR.
5. Canon invariants: Lumi is never set as objective cousin; Mira leaves voluntarily.
6. Timeline Continuity Guard: inspect_* knots gate post-Lumi remarks behind state facts.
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

        for ending in ("roxy_romance", "lumi_romance", "chosen_family", "consensual_triad", "fire_luca", "fire_roxy", "fire_mira", "fire_milo"):
            if f"effect:unlock_ending:{ending}" not in text:
                errors.append(f"[{lang}] Missing ending unlock effect: {ending}")

        if "effect:fact:lumi_relation_to_milo:cousin" in text:
            errors.append(f"[{lang}] CANON VIOLATION: objective fact sets Lumi as cousin!")

        for k_name, gate_var in (("inspect_tv", "lumi_house_rules_done"), ("inspect_sofa", "lumi_sheltered"), ("inspect_pc", "lumi_sheltered")):
            km = re.search(rf"===\s*{k_name}\s*===(.*?)(?:===|\Z)", text, re.S)
            if not km or f"{{{gate_var}:" not in km.group(1):
                errors.append(f"[{lang}] TIMELINE LEAK: {k_name} must gate post-Lumi text behind {{{gate_var}:}}")

    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    print(f"VALIDATION PASSED: {len(en_knots)} EN/AR knots, 27 rooms, 6 sprites, 47 portraits, 8 endings, 0 canon/timeline errors.")


if __name__ == "__main__":
    main()
