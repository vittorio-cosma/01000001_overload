#!/usr/bin/env python3
"""Rebuild research/all-papers.md, the list of every paper cited in this folder.

Run it from anywhere after you add, move or remove a paper:

    python3 research/build-index.py

It reads social-physics.md and the files in papers/, and writes all-papers.md.
With --check it writes nothing and fails if all-papers.md is out of date.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "all-papers.md"


def slug(heading):
    text = re.sub(r"[^\w\- ]", "", heading.strip().lower())
    return text.replace(" ", "-")


def clean(text):
    return text.strip().replace("|", "\\|")


def split_reference(ref):
    """Split 'Authors, *Journal*, 2020' or 'Authors. *Journal*, 2020.' into its parts."""
    match = re.match(r"\s*(.+?)[.,]\s*\*(.+?)\*,\s*(\d{4})", ref)
    if not match:
        raise SystemExit(f"Cannot read this reference: {ref[:120]!r}")
    return match.group(1), match.group(2), match.group(3)


papers = {}  # lowercased link -> details


def add(title, url, ref, place, read_in_full):
    authors, journal, year = split_reference(ref)
    if authors.endswith("et al"):
        authors += "."
    entry = papers.setdefault((url or title).lower(), {
        "title": title, "url": url, "authors": authors, "journal": journal,
        "year": year, "places": [], "read": False,
    })
    if place not in entry["places"]:
        entry["places"].append(place)
    entry["read"] = entry["read"] or read_in_full


# Sources that social-physics.md lists without a link, because the text has no page of
# its own on the web. The script must know them, or the index would leave them out.
WITHOUT_A_LINK = {
    "Effects of group pressure upon the modification and distortion of judgments": (
        "Asch, *Groups, Leadership and Men, a book edited by Guetzkow*, 1951"),
}

# Papers listed under the principles in social-physics.md. Every one was read in full.
principle = None
for line in (HERE / "social-physics.md").read_text().splitlines():
    heading = re.match(r"### (\d+)\. (.+)", line)
    if heading:
        number = heading.group(1)
        anchor = slug(f"{number}. {heading.group(2)}")
        principle = f"[Principle {number}](social-physics.md#{anchor})"
        continue
    cited = re.match(r"- \[(.+?)\]\((https?://.+?)\) \((.+)", line)
    if cited:
        if principle is None:
            raise SystemExit(f"Paper outside a principle: {line[:80]}")
        add(cited.group(1), cited.group(2), cited.group(3), principle, True)
    for title, ref in WITHOUT_A_LINK.items():
        if line.startswith(f"- {title} ("):
            add(title, None, ref, principle, True)

# Papers that social-physics.md cites inside a sentence. There the link text is a
# description and not the title, so the details are written here. They come from Crossref.
CITED_IN_A_SENTENCE = {
    "https://doi.org/10.1090/noti1163": (
        "Does Diversity Trump Ability?",
        "Thompson, *Notices of the American Mathematical Society*, 2014"),
    "https://doi.org/10.1086/701074": (
        "Diversity, Not Randomness, Trumps Ability",
        "Singer, *Philosophy of Science*, 2019"),
    "https://doi.org/10.1038/s41562-021-01133-5": (
        "Reconsidering evidence of moral contagion in online social networks",
        "Burton, Cruz and Hahn, *Nature Human Behaviour*, 2021"),
    "https://doi.org/10.1093/pnasnexus/pgaf327": (
        "Estimating the effect size of moral contagion in online networks: "
        "A pre-registered replication and meta-analysis",
        "Brady, Rathje, Globig, Van Bavel and Rand, *PNAS Nexus*, 2025"),
}
principle = None
for line in (HERE / "social-physics.md").read_text().splitlines():
    heading = re.match(r"### (\d+)\. (.+)", line)
    if heading:
        number = heading.group(1)
        anchor = slug(f"{number}. {heading.group(2)}")
        principle = f"[Principle {number}](social-physics.md#{anchor})"
        continue
    for url in re.findall(r"\]\((https?://\S+?)\)(?=[\s,.;]|$)", line):
        if url.lower() in papers:
            continue
        if url not in CITED_IN_A_SENTENCE:
            raise SystemExit(
                f"social-physics.md cites {url} inside a sentence. "
                "Add its title and reference to CITED_IN_A_SENTENCE in this script.")
        title, ref = CITED_IN_A_SENTENCE[url]
        add(title, url, ref, principle, True)

# Papers stored as notes in papers/. Every one was read in full.
for path in sorted((HERE / "papers").glob("0*.md")):
    lines = path.read_text().splitlines()
    subject = re.match(r"# (.+)", lines[0]).group(1)
    place = f"[Subject {int(path.name[:2])}: {subject}](papers/{path.name})"
    for i, line in enumerate(lines):
        heading = re.match(r"### \[(.+?)\]\((https?://.+?)\)\s*$", line)
        if heading:
            ref = next(text for text in lines[i + 1:] if text.strip())
            add(heading.group(1), heading.group(2), ref, place, True)
            continue
        inline = re.match(r"- (?:\*\*See also:\*\* )?\[(.+?)\]\((https?://.+?)\)\. (.+)", line)
        if inline:
            add(inline.group(1), inline.group(2), inline.group(3), place, True)


def sort_key(entry):
    return (entry["authors"].lower(), entry["year"], entry["title"].lower())


rows = sorted(papers.values(), key=sort_key)
unread = [entry["title"] for entry in rows if not entry["read"]]
if unread:
    raise SystemExit(f"These papers are not marked as read in full: {unread}")

text = f"""# Every paper in the research folder

<!-- This page is generated. Do not edit it by hand. After you add, move or remove a
     paper, run: python3 research/build-index.py -->

This page lists every paper that the [research folder](README.md) cites, in one place.
There are {len(rows)} papers, in alphabetical order of the first author. Use it to find
out whether we already have a paper before you search for a new one.

A paper is kept in one of two places, and this page covers both:

- A paper about how people, groups or institutions behave is kept under the principle
  that it supports, in [`social-physics.md`](social-physics.md).
- A paper about technology, the mind or philosophy is kept as a note in
  the file for its subject, in [`papers/`](papers/).

We have read every paper on this page in full, and we checked every statement that we
make about it against its text. A paper that we could not obtain in full is not kept.
Some papers were read in a version that the authors posted before the printed one, and
the note on the paper says so.

| Paper | Authors | Year | Published in | Where we use it |
|-------|---------|------|--------------|-----------------|
"""
for entry in rows:
    name = clean(entry["title"])
    if entry["url"]:
        name = f"[{name}]({entry['url']})"
    text += "| {} | {} | {} | *{}* | {} |\n".format(
        name, clean(entry["authors"]), entry["year"],
        clean(entry["journal"]), ", ".join(entry["places"]),
    )

if "--check" in sys.argv:
    if not OUT.exists() or OUT.read_text() != text:
        raise SystemExit("all-papers.md is out of date. Run: python3 research/build-index.py")
    print("all-papers.md is up to date.")
else:
    OUT.write_text(text)
    print(f"Wrote {OUT.name}: {len(rows)} papers, all read in full.")
