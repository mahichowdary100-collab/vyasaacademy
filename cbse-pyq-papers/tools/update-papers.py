#!/usr/bin/env python3
"""Refresh Class 10 and Class 12 CBSE PYQ source links; optional archive checks.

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
import time
import urllib.error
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
CLASS12_SUBJECTS = {
    "mathematics": ("Mathematics", "041"),
    "applied mathematics": ("Applied Mathematics", "241"),
    "applied maths": ("Applied Mathematics", "241"),
    "physics": ("Physics", "042"),
    "chemistry": ("Chemistry", "043"),
    "biology": ("Biology", "044"),
}


class RepositoryParser(HTMLParser):
    def __init__(self, base_url=PAPERS_URL):
        super().__init__(convert_charrefs=True)
        self.section = ""
        self.capture_heading = False
        self.heading = []
        self.row = None
        self.in_cell = False
        self.records = []
        self.base_url = base_url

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
            self.row["links"].append(urllib.parse.urljoin(self.base_url, attrs["href"]))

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
            is_class12 = bool(re.search(r"class\s*xii\b", title))
            subject_map = CLASS12_SUBJECTS if is_class12 else SUBJECTS
            match = next(((name, code) for k, (name, code) in subject_map.items() if key == k), None)
            year_match = re.search(r"20(?:2[1-9]|3\d)", title)
            is_class10 = bool(re.search(r"class\s*x\b", title))
            if match and year_match and (is_class10 or is_class12) and self.row["links"]:
                year = int(year_match.group())
                exam = "Second Board Examination" if "second board" in title else "Compartment Examination" if "compartment" in title else "Board Examination (Term 1 and Term 2 pandemic format)" if year == 2022 else "Board Examination"
                self.records.append({
                    "class": 12 if is_class12 else 10,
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
    last_error = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=45) as response:
                content = response.read()
                time.sleep(0.35)
                return content
        except (urllib.error.URLError, TimeoutError) as error:
            last_error = error
            if attempt < 2:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to retrieve official CBSE resource after 3 attempts: {url}") from last_error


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
    parser.add_argument("--class12-data", type=Path, default=Path(__file__).parent / "class-12" / "papers.json", help="Class 12 metadata destination")
    args = parser.parse_args()
    current = json.loads(args.data.read_text(encoding="utf-8"))
    source_html = fetch(PAPERS_URL).decode("utf-8", errors="replace")
    reader = RepositoryParser()
    reader.feed(source_html)
    marks_html = fetch(MARKS_URL).decode("utf-8", errors="replace")
    marks_reader = RepositoryParser(MARKS_URL)
    marks_reader.feed(marks_html)
    # Keep manually verified sample-paper PDF links while rebuilding board data.
    samples = [p for p in current.get("papers", []) if p.get("kind") == "Sample paper"]
    board = {}
    for source_record in reader.records:
        if source_record.get("class") != 10:
            continue
        if not 2022 <= source_record["year"] <= 2039:
            continue
        source_record = dict(source_record)
        source_record.pop("class", None)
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

    class12_data = json.loads(args.class12_data.read_text(encoding="utf-8"))
    papers12 = [record for record in reader.records if record.get("class") == 12 and 2022 <= record["year"] <= 2039]
    samples12 = [record for record in class12_data.get("papers", []) if record.get("kind") == "Sample paper"]
    marks12 = [record for record in marks_reader.records if record.get("class") == 12 and 2022 <= record["year"] <= 2039]
    marks_by_key = {(r["year"], r["subject"], r["exam"]): r["url"] for r in marks12}
    for paper in papers12:
        paper.pop("class", None)
        key = (paper["year"], paper["subject"], paper["exam"])
        paper["markingSchemeUrl"] = marks_by_key.get(key)
        paper["markingSchemeStatus"] = "official archive available" if paper["markingSchemeUrl"] else "Official marking scheme not available."
    papers12.extend(samples12)
    if args.download_dir:
        hashes12 = set()
        for paper in papers12:
            if paper.get("format") != "ZIP" or not paper["url"].lower().endswith(".zip"):
                continue
            target_dir = args.download_dir / "class-12" / str(paper["year"]) / re.sub(r"[^a-z0-9]+", "-", paper["subject"].lower()).strip("-")
            target_dir.mkdir(parents=True, exist_ok=True)
            archive_path = target_dir / Path(urllib.parse.urlparse(paper["url"]).path).name
            if not archive_path.exists():
                archive_path.write_bytes(fetch(paper["url"]))
            paper["verifiedPdfs"] = inspect_zip(archive_path, hashes12, target_dir)
            paper["downloadedArchive"] = str(archive_path)
    class12_data["papers"] = sorted(papers12, key=lambda p: (-p["year"], p["subject"], p["exam"]))
    class12_data["refreshedAt"] = current["refreshedAt"]
    tmp12 = args.class12_data.with_suffix(args.class12_data.suffix + ".tmp")
    tmp12.write_text(json.dumps(class12_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp12, args.class12_data)
    print(f"Updated {len(papers12)} Class 12 archive records; individually matched marking-scheme archives: {sum(bool(p.get('markingSchemeUrl')) for p in papers12)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Update failed: {error}", file=sys.stderr)
        raise
