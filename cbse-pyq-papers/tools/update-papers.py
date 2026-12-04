#!/usr/bin/env python3
"""Refresh Class 10 CBSE PYQ source links; optional archive download and checks.

Default mode writes source metadata only. Use --download-dir only after verifying
that your intended hosting/distribution use is permitted by CBSE.
"""
import argparse
import hashlib
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
import zipfile
from html.parser import HTMLParser
from pathlib import Path

PAPERS_URL = "https://www.cbse.gov.in/cbsenew/question-paper.html"
MARKS_URL = "https://www.cbse.gov.in/cbsenew/marking-scheme.html"
SQP_URL = "https://cbseacademic.nic.in/sqp_classx_2021-22.html"
SUBJECTS = {
    "mathematics standard": ("Mathematics Standard", "041"),
    "mathematics (standard)": ("Mathematics Standard", "041"),
    "mathematics basic and mathematics standard": ("Mathematics Standard and Basic", "041 / 241"),
    "mathematics basic": ("Mathematics Basic", "241"),
    "mathematics (basic)": ("Mathematics Basic", "241"),
    "science": ("Science", "086"),
    "social science": ("Social Science", "087"),
}


class RepositoryParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.section = ""
        self.capture_heading = False
        self.heading = []
        self.row = None
        self.in_cell = False
        self.records = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("h1", "h2", "h3", "h4"):
            self.capture_heading = True
            self.heading = []
        if tag == "tr":
            self.row = {"text": [], "links": []}
        if tag in ("td", "th") and self.row is not None:
            self.in_cell = True
        if tag == "a" and self.row is not None and attrs.get("href"):
            self.row["links"].append(urllib.parse.urljoin(PAPERS_URL, attrs["href"]))

    def handle_endtag(self, tag):
        if tag in ("h1", "h2", "h3", "h4") and self.capture_heading:
            self.section = " ".join(self.heading)
            self.capture_heading = False
        if tag in ("td", "th"):
            self.in_cell = False
        if tag == "tr" and self.row is not None:
            label = " ".join(self.row["text"]).strip()
            key = re.sub(r"\s+", " ", label).strip().lower()
            title = self.section.lower()
            match = next(((name, code) for k, (name, code) in SUBJECTS.items() if key == k), None)
            year_match = re.search(r"20(?:2[1-9]|3\d)", title)
            is_class10 = bool(re.search(r"class\s*x\b", title))
            if match and year_match and is_class10 and self.row["links"]:
                year = int(year_match.group())
                exam = "Second Board Examination" if "second board" in title else "Compartment Examination" if "compartment" in title else "Board Examination (Term 1 and Term 2 pandemic format)" if year == 2022 else "Board Examination"
                self.records.append({
                    "year": year, "exam": exam, "subject": match[0], "code": match[1],
                    "kind": "Question paper archive", "url": self.row["links"][-1],
                    "size": None, "format": Path(urllib.parse.urlparse(self.row["links"][-1]).path).suffix.lstrip(".").upper() or "FILE",
                    "pages": None, "paperCode": None
                })
            self.row = None

    def handle_data(self, data):
        if self.capture_heading:
            self.heading.append(data.strip())
        # The first table cell is the subject label; later cells contain
        # download link text, format, and size rather than another subject.
        if self.in_cell and self.row is not None and not self.row["links"]:
            self.row["text"].append(data.strip())


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "VyasaAcademy-PYQ-Updater/1.0 (official-source-link-index)"})
    with urllib.request.urlopen(req, timeout=45) as response:
        return response.read()


def inspect_zip(path, hashes, output_dir):
    reports = []
    with zipfile.ZipFile(path) as archive:
        for name in archive.namelist():
            if not name.lower().endswith(".pdf"):
                continue
            with archive.open(name) as member:
                header = member.read(5)
            if header != b"%PDF-":
                raise ValueError(f"Invalid PDF header: {name}")
            content = archive.read(name)
            digest = hashlib.sha256(content).hexdigest()
            duplicate = digest in hashes
            hashes.add(digest)
            extracted = None
            if not duplicate:
                safe_name = Path(name).name
                if not safe_name or safe_name in (".", ".."):
                    continue
                destination = output_dir / safe_name
                if destination.exists():
                    destination = output_dir / f"{digest[:10]}-{safe_name}"
                destination.write_bytes(content)
                extracted = str(destination)
            reports.append({"file": name, "sha256": digest, "duplicate": duplicate, "extracted": extracted})
    return reports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=Path(__file__).with_name("papers.json"))
    parser.add_argument("--download-dir", type=Path, help="Download/extract official archives after verifying redistribution rights")
    args = parser.parse_args()
    current = json.loads(args.data.read_text(encoding="utf-8"))
    source_html = fetch(PAPERS_URL).decode("utf-8", errors="replace")
    reader = RepositoryParser()
    reader.feed(source_html)
    # Keep manually verified sample-paper PDF links while rebuilding board data.
    samples = [p for p in current.get("papers", []) if p.get("kind") == "Sample paper"]
    board = {}
    for source_record in reader.records:
        if not 2022 <= source_record["year"] <= 2039:
            continue
        if source_record["subject"] == "Mathematics Standard and Basic":
            for name, code in (("Mathematics Standard", "041"), ("Mathematics Basic", "241")):
                record = dict(source_record, subject=name, code=code, kind="Question paper archive (same combined CBSE file)")
                board[json.dumps(record, sort_keys=True)] = record
        else:
            board[json.dumps(source_record, sort_keys=True)] = source_record
    for item in samples:
        board[json.dumps(item, sort_keys=True)] = item
    records = list(board.values())
    for record in records:
        record["markingSchemeSource"] = MARKS_URL if record["year"] > 2021 else SQP_URL
    current["papers"] = sorted(records, key=lambda p: (-p["year"], p["subject"], p["exam"]))
    current["refreshedAt"] = __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat()

    if args.download_dir:
        args.download_dir.mkdir(parents=True, exist_ok=True)
        hashes = set()
        for record in current["papers"]:
            if record.get("kind") != "Question paper archive" or not record["url"].lower().endswith(".zip"):
                continue
            target_dir = args.download_dir / str(record["year"]) / re.sub(r"[^a-z0-9]+", "-", record["subject"].lower()).strip("-")
            target_dir.mkdir(parents=True, exist_ok=True)
            archive_path = target_dir / Path(urllib.parse.urlparse(record["url"]).path).name
            if not archive_path.exists():
                archive_path.write_bytes(fetch(record["url"]))
            record["verifiedPdfs"] = inspect_zip(archive_path, hashes, target_dir)
            record["downloadedArchive"] = str(archive_path)

    tmp = args.data.with_suffix(args.data.suffix + ".tmp")
    tmp.write_text(json.dumps(current, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, args.data)
    print(f"Updated {len(current['papers'])} official resources in {args.data}")
    print("No file redistribution or hosting permission is implied by this source-link index.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Update failed: {error}", file=sys.stderr)
        raise
