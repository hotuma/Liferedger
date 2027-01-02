"""Read-only Markdown inventory. Outputs JSON to stdout; never modifies vault."""
import argparse, datetime, hashlib, json, re
from pathlib import Path
from obsidian_formats import date_candidate, note_shape

def inspect(root):
    for p in sorted(root.rglob("*.md")):
        rel=p.relative_to(root)
        if any(x.startswith(".") for x in rel.parts) or p.is_symlink():
            continue
        try:
            raw=p.read_bytes()
            body=raw.decode("utf-8-sig")
        except (OSError, UnicodeError) as e:
            yield {"path":rel.as_posix(),"error":type(e).__name__}
            continue
        date=date_candidate(p.name)
        shape=note_shape(body)
        tasks=[]
        for n,line in enumerate(body.splitlines(),1):
            m=re.match(r"^\s*[-*+]\s+\[([ xX])\]\s+(.*)$",line)
            if m: tasks.append({"line":n,"completed":m[1].lower()=="x"})
        yield {"path":rel.as_posix(),"sha256":hashlib.sha256(raw).hexdigest(),"date_candidate":date,"lines":len(body.splitlines()),"tasks":tasks, **shape}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("vault",type=Path)
    args=parser.parse_args()
    if not args.vault.is_dir(): parser.error("vault must be a directory")
    print(json.dumps(list(inspect(args.vault)),ensure_ascii=True,indent=2))
