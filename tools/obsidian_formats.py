"""Filename and note-shape detection; no private data or external services."""
import datetime
import re

def date_candidate(filename):
    stem=filename.rsplit(".",1)[0]
    m=re.fullmatch(r"(\d{4})[-_](\d{2})[-_](\d{2})(?: \d+)?",stem)
    if m:
        y,mo,d=map(int,m.groups())
    else:
        m=re.fullmatch(r"(\d{2})(\d{2})(\d{2})(?: \d+)?",stem)
        if not m: return None
        y,mo,d=map(int,m.groups())
        y+=2000
    try: return datetime.date(y,mo,d).isoformat()
    except ValueError: return None

def note_shape(body):
    embeds=re.findall(r"!\[\[([^\]\n]+)\]\]",body)
    remaining=re.sub(r"!\[\[[^\]\n]+\]\]","",body).strip()
    return {"embeds":embeds,"attachment_only":bool(embeds and not remaining),"date_requires_confirmation":True}
