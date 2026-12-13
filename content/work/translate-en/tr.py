#!/usr/bin/env python3
"""English translation workflow for content/translations/en. Run from the repository root.

  python3 content/work/translate-en/tr.py prep              # (re)generate in/ and rev-in/ from content/curated
  python3 content/work/translate-en/tr.py check NAME...     # check a translation file against its input
  python3 content/work/translate-en/tr.py check-rev NAME... # check a gloss revision in rev-out/
  python3 content/work/translate-en/tr.py merge-rev         # merge passing revisions into content/translations/en
  python3 content/work/translate-en/tr.py status            # what is done and what is left

NAME is a curated file name such as batch-001.json.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
WORK = os.path.join(ROOT, 'content/work/translate-en')
CURATED = os.path.join(ROOT, 'content/curated')
OUT = os.path.join(ROOT, 'content/translations/en')
IN, REV_IN, REV_OUT = (os.path.join(WORK, d) for d in ('in', 'rev-in', 'rev-out'))
REVISE_LIST = os.path.join(WORK, 'revise-list.json')  # files whose glosses must be redone from the Dutch
REVISED = os.path.join(WORK, 'revised.json')          # files whose revision has been merged
CJK = re.compile(r'[　-〿㐀-鿿＀-￯]')


def load(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def dump(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')


def curated_names():
    return sorted(f for f in os.listdir(CURATED) if f.endswith('.json'))


def prep():
    lexemes = {}
    for name in curated_names():
        for lx in load(os.path.join(CURATED, name))['lexemes']:
            lexemes[lx['id']] = lx
    os.makedirs(IN, exist_ok=True)
    os.makedirs(REV_IN, exist_ok=True)
    for name in curated_names():
        items = []
        for s in load(os.path.join(CURATED, name))['senses']:
            lx = lexemes[s['lexemeId']]
            item = {'id': s['id'], 'word': f"{lx.get('article', '')} {lx['lemma']}".strip(), 'pos': lx['pos'], 'zh': s['zh'],
                    'examples': [{'nl': e['nl'], 'zh': e['zh']} for e in s['examples']]}
            if s.get('collocations'):
                item['collocations'] = s['collocations']
            items.append(item)
        dump(os.path.join(IN, name), items)
        rev = [{k: v for k, v in {'id': i['id'], 'word': i['word'], 'pos': i['pos'], 'zh': i['zh'],
                                   'examples': [e['nl'] for e in i['examples']], 'collocations': i.get('collocations')}.items() if v}
               for i in items]
        dump(os.path.join(REV_IN, name), rev)
    print(f'prepared {len(curated_names())} files in {IN} and {REV_IN}')


def check_translation(name):
    """Problems of content/translations/en/NAME against in/NAME ([] means OK)."""
    src = load(os.path.join(IN, name))
    try:
        out = load(os.path.join(OUT, name))
    except Exception as e:  # noqa: BLE001 - report any parse error
        return [f'cannot read output: {e}']
    if out is None:
        return ['missing output file']
    problems = [f'unexpected id {i}' for i in set(out) - {s['id'] for s in src}]
    for s in src:
        t = out.get(s['id'])
        if t is None:
            problems.append(f"{s['id']}: missing")
            continue
        if not isinstance(t.get('gloss'), str) or not t['gloss'].strip():
            problems.append(f"{s['id']}: empty gloss")
        ex = t.get('examples')
        if not isinstance(ex, list) or len(ex) != len(s['examples']):
            problems.append(f"{s['id']}: examples must have {len(s['examples'])} items")
        elif any(not isinstance(e, str) or not e.strip() for e in ex):
            problems.append(f"{s['id']}: empty example")
        else:
            problems += [f"{s['id']}: example left in Dutch: {e}" for e, se in zip(ex, s['examples']) if e.strip() == se['nl'].strip()]
        n = len(s.get('collocations', []))
        col = t.get('collocations')
        if n and (not isinstance(col, list) or len(col) != n):
            problems.append(f"{s['id']}: collocations must have {n} items")
        if not n and col:
            problems.append(f"{s['id']}: has collocations but input has none")
        if CJK.search(json.dumps(t, ensure_ascii=False)):
            problems.append(f"{s['id']}: contains Chinese characters")
    return problems


def check_revision(name):
    """Problems of rev-out/NAME against rev-in/NAME ([] means OK)."""
    src = load(os.path.join(REV_IN, name))
    try:
        out = load(os.path.join(REV_OUT, name))
    except Exception as e:  # noqa: BLE001
        return [f'cannot read output: {e}']
    if out is None:
        return ['missing output file']
    problems = [f'unexpected id {i}' for i in set(out) - {s['id'] for s in src}]
    for s in src:
        t = out.get(s['id'])
        if t is None:
            problems.append(f"{s['id']}: missing")
            continue
        if not isinstance(t.get('gloss'), str) or not t['gloss'].strip():
            problems.append(f"{s['id']}: empty gloss")
        n = len(s.get('collocations', []))
        col = t.get('collocations')
        if n and (not isinstance(col, list) or len(col) != n or any(not isinstance(c, str) or not c.strip() for c in col)):
            problems.append(f"{s['id']}: collocations must have {n} non-empty items")
        if not n and col:
            problems.append(f"{s['id']}: has collocations but input has none")
        if 'examples' in t:
            problems.append(f"{s['id']}: do not include examples")
        if CJK.search(json.dumps(t, ensure_ascii=False)):
            problems.append(f"{s['id']}: contains Chinese characters")
    return problems


def report(names, fn):
    bad = 0
    for name in names:
        problems = fn(name)
        if problems:
            bad += 1
            print(f'{name}: {len(problems)} problem(s)')
            for p in problems[:30]:
                print('  ' + p)
        else:
            print(f'{name}: OK')
    return 1 if bad else 0


def merge_rev():
    revised = set(load(REVISED, []))
    merged = []
    for name in sorted(os.listdir(REV_OUT)) if os.path.isdir(REV_OUT) else []:
        if name in revised:
            continue
        if check_revision(name):
            print(f'skip {name}: revision check fails')
            continue
        if check_translation(name):
            print(f'skip {name}: translation check fails; fix the translation first')
            continue
        cur = load(os.path.join(OUT, name))
        for sid, r in load(os.path.join(REV_OUT, name)).items():
            cur[sid]['gloss'] = r['gloss']
            if 'collocations' in r:
                cur[sid]['collocations'] = r['collocations']
        dump(os.path.join(OUT, name), cur)
        merged.append(name)
    dump(REVISED, sorted(revised | set(merged)))
    print(f'merged {len(merged)} file(s): {" ".join(merged)}')


def status():
    names = curated_names()
    if not os.path.isdir(IN):
        print('in/ is missing; run `prep` first')
        return 1
    missing = [n for n in names if not os.path.exists(os.path.join(OUT, n))]
    failing = [n for n in names if n not in missing and check_translation(n)]
    revise = load(REVISE_LIST, [])
    revised = set(load(REVISED, []))
    rev_pending = [n for n in revise if n not in revised]
    rev_ready = [n for n in rev_pending if os.path.exists(os.path.join(REV_OUT, n)) and not check_revision(n)]
    senses = sum(len(load(os.path.join(IN, n))) for n in names)
    print(f'curated files: {len(names)} ({senses} senses)')
    print(f'translation missing: {len(missing)} {" ".join(missing)}')
    print(f'translation failing check: {len(failing)} {" ".join(failing)}')
    print(f'gloss revision: {len(revised & set(revise))}/{len(revise)} merged; '
          f'{len(rev_ready)} ready to merge; {len(rev_pending) - len(rev_ready)} still to do')
    todo = [n for n in rev_pending if n not in rev_ready]
    if todo:
        print(f'  revision still to do: {" ".join(todo)}')
    done = not (missing or failing or rev_pending)
    print('ALL DONE: run `npm run content:validate` and `npm run content:build`' if done else 'NOT DONE')
    return 0 if done else 1


if __name__ == '__main__':
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 1 else ('status', [])
    if cmd == 'prep':
        prep()
    elif cmd == 'check':
        sys.exit(report(args, check_translation))
    elif cmd == 'check-rev':
        sys.exit(report(args, check_revision))
    elif cmd == 'merge-rev':
        merge_rev()
    elif cmd == 'status':
        sys.exit(status())
    else:
        sys.exit(__doc__)
