"""Check the two A4 worksheets, their physical marks and the bilingual answer key.

Run python -B -I -S -X utf8 check_sheets.py. No browser or third-party package.
The paper check reads the drawing from left to right, including the five
extra cells, without importing the simulation or rebuilding the population.
"""
import csv
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "donnees"
PRINTED = {"I": (0, 2, 3), "II": (0, 2, 3, 5), "III": (0, 1, 2, 3)}
EXTRA = (0, 2, 4, 5)
ROWS = {1: (288, 343), 13: (530, 585)}


def paper(row, holes):
    """Only the first 24 columns are valid starts. The grey cells may be read."""
    return [i for i in range(24) if all(row[i + h] == "1" for h in holes)]


def read_key(guide, pairs):
    transcribed = {}
    answers = {}
    folded = list(re.finditer(r"<details>(.*?)</details>", guide, re.S))
    blocks = {}
    for line in guide.splitlines():
        m = re.fullmatch(r"(\d\d) ([AB]) +([X. ]+) \| ([X.]{5})", line)
        if m:
            num, letter, left, right = m.groups()
            key = int(num), letter
            assert key not in transcribed
            bits = (left.replace(" ", "") + right).translate(str.maketrans("X.", "10"))
            word = pairs[key[0] - 1]["AB".index(letter)]
            assert bits == word + word[:5], ("Text row", key)
            transcribed[key] = bits
        if not re.match(r"^\| (01|13|11) \|", line):
            continue
        num, label, offs, a, b, totals = (s.strip() for s in line.strip("|").split("|"))
        containing = [part for part in folded if line in part[1].splitlines()]
        assert len(containing) == 1 and len(transcribed) == 6, ("Unfolded or early answer", num, label)
        section = containing[0].start()
        assert blocks.setdefault(num == "11", section) == section
        key = int(num), label
        assert key not in answers
        holes = tuple(map(int, offs.split(", ")))
        assert holes == {**PRINTED, "+": EXTRA}[label]
        starts = [[] if s == "—" else list(map(int, s.split(", "))) for s in (a, b)]
        assert totals == " / ".join(str(len(s)) for s in starts), ("Total", key)
        answers[key] = starts
    assert set(transcribed) == {(p, l) for p in (1, 13, 11) for l in "AB"}
    assert len(answers) == 9
    assert blocks[False] < blocks[True], "Keep pair 11 in a separate, later answer key"
    found = [paper(transcribed[11, l], EXTRA) for l in "AB"]
    assert answers[11, "+"] == found, ("Pair 11", found)
    a, b = map(set, found)
    assert len(a) == len(b) == 3 and a & b == {5}
    assert 6 in a - b and 0 in b - a
    assert transcribed[11, "A"][4] == "0"
    assert all(5 in [d + h for h in EXTRA] for d in b)
    print("Pair 11 from the guide: 48 placements, both lists, overlap and common start OK.")
    return answers, transcribed


def read_sheet(name, language, answers, words):
    doc = ET.parse(ROOT / name).getroot()
    assert (doc.get("width"), doc.get("height"), doc.get("viewBox")) == ("210mm", "297mm", "0 0 840 1188")
    assert doc.get("lang") == doc.get("{http://www.w3.org/XML/1998/namespace}lang") == language
    assert not any(e.tag.endswith(("script", "image", "foreignObject")) or "transform" in e.attrib for e in doc.iter())
    text = {(int(e.get("x")), int(e.get("y"))): e.text for e in doc.findall("{*}text")}
    assert len(text) == len(doc.findall("{*}text"))
    paths = {e.get("d"): e.get("stroke-width") for e in doc.findall("{*}path")}
    dots = {}
    for e in doc.findall("{*}circle"):
        key = int(e.get("cx")), int(e.get("cy"))
        assert key not in dots
        dots[key] = {("#10232b", "6.6"): "1", ("white", "4.5"): "0"}[e.get("fill"), e.get("r")]
    assert len(dots) == 127
    suffix = "Pattern " if language == "en" else "Motif "
    offset = "Offsets " if language == "en" else "Écarts "
    pair_name = "Pair " if language == "en" else "Paire "
    grid = {}
    for pair, yy in ROWS.items():
        top = yy[0] - 56
        assert text[48, top] == pair_name + f"{pair:02d}"
        for i in range(29):
            x = 92 + 24 * i
            assert text[x, top + 29] == str(i % 24)
            for y in yy:
                assert f"M{x} {y+12}L{x} {y+17}" in paths
        for label, y in zip("AB", yy):
            assert text[52, y+7] == label
            bits = "".join(dots.pop((92 + 24*i, y)) for i in range(29))
            assert bits == words[pair, label], ("Mismatch in worksheet row", name, pair, label)
            grid[pair, label] = bits
        for j, label in enumerate(PRINTED):
            x, y = 49 + 253*j, top + 175
            assert text[x, y] == suffix + label
            for shift, letter in [(91, "A"), (153, "B")]:
                assert text[x+shift, y] == letter
            for shift in (108, 168):
                assert f"M{x+shift} {y+1}L{x+shift+31} {y+1}" in paths
    assert len(dots) == 11
    marks = {}
    for i, (label, expected) in enumerate(PRINTED.items()):
        first = 62 + i*250
        holes = []
        for j in range(6):
            x = first + j*24 + 12
            black = dots.pop((x, 983), None)
            mark = paths.get(f"M{x} 991L{x} 1010") == "3.5"
            assert mark == (black == "1"), ("Unpaired dot or mark", name, label, j)
            if mark:
                holes.append(j)
            else:
                assert f"M{x} 980L{x} 986" in paths
        assert text[first, 928] == suffix + label
        assert text[first, 953] == offset + ", ".join(map(str, holes))
        assert tuple(holes) == expected
        marks[label] = tuple(holes)
    assert not dots and list(paths.values()).count("3.5") == 11
    assert ("I, II and III" if language == "en" else "I, II et III") in text[48, 1081]
    assert "0, 2, 4, 5" in text[48, 1110]
    assert ("01 and 13" if language == "en" else "01 et 13") in text[48, 1110]
    for i, pair in enumerate(ROWS):
        assert text[48 + 250*i, 1140] == pair_name + f"{pair:02d}"
        for j, letter in enumerate("AB"):
            x = 126 + 250*i + 73*j
            assert text[x, 1140] == letter
            assert f"M{x+18} 1141L{x+55} 1141" in paths
    for pair in ROWS:
        for label, holes in {**marks, "+": EXTRA}.items():
            found = [paper(grid[pair, l], holes) for l in "AB"]
            assert found == answers[pair, label], (name, pair, label, found)
    print(name, "116 cells, 11 marks, 288 printed and 96 extra placements, 16 start lists and counts OK.")
    return grid, marks


def verify():
    if not __debug__:
        raise SystemExit("Run without -O to enable the checks.")
    raw = (DATA / "paires.js").read_text("utf8").strip()
    pairs = json.loads(raw.split("=", 1)[1].strip().rstrip(";"))
    assert len(pairs) == 24 and all(len(p) == 2 for p in pairs)
    assert all(re.fullmatch("[01]{24}", s) for p in pairs for s in p)
    answers, words = read_key((ROOT / "README.md").read_text("utf8"), pairs)
    fr = read_sheet("feuille.svg", "fr", answers, words)
    en = read_sheet("sheet.svg", "en", answers, words)
    assert fr == en
    masks = {}
    for label, holes in {**PRINTED, "+": EXTRA}.items():
        masks[label] = {i for i, (a, b) in enumerate(pairs, 1)
                        if len(paper(a+a[:5], holes)) != len(paper(b+b[:5], holes))}
        print(label, holes, "distinguishes", len(masks[label]), "of 24")
    assert all(not set(ROWS) <= masks[label] for label in PRINTED)
    assert set(ROWS) <= masks["+"] and len(masks["+"]) == 12
    assert 11 not in masks["+"]
    assert len(masks["II"] | masks["III"]) == 24
    assert not masks["I"]
    with (DATA / "pochoirs.csv").open(encoding="utf8", newline="") as file:
        stored = {tuple(int(x) for x in row[1:5] if x): list(map(int, row[5:]))
                  for row in list(csv.reader(file))[1:]}
    assert len(stored) == 2047
    assert max(row[2] for h, row in stored.items() if len(h) == 4) == 16
    for label, h in {**PRINTED, "+": EXTRA}.items():
        assert stored[h] == [*map(len, answers[1, label]), len(masks[label])]
    print("The extra strip distinguishes both examples. II and III together cover all 24 pairs.")


if __name__ == "__main__":
    verify()
