"""Round-trip check: transcribe every clip with Whisper and compare with the intended text."""
import json, subprocess, sys, re, difflib, numpy as np
from faster_whisper import WhisperModel
C = 'content'; S = 'packs/WordCraft_RP/sounds/wordcraft'
m = WhisperModel('small', device='cpu', compute_type='int8')
def load(f):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
def norm(s): return re.sub(r'[^\w֐-׿ ]', '', s.lower()).replace('  ', ' ').strip()
items = []
for w in json.load(open(f'{C}/words.json')):
    items += [(f'{S}/en_{w["en"]}.ogg', 'en', w['en']), (f'{S}/he_{w["en"]}.ogg', 'he', w['he'])]
for l in json.load(open(f'{C}/lines.json')):
    items.append((f'{S}/l_{l["key"]}_en.ogg', 'en', l['en']))
    if l.get('heIpa'): items.append((f'{S}/l_{l["key"]}_he.ogg', 'he', l['he']))
for t in json.load(open(f'{C}/tasks.json')):
    items += [(f'{S}/t_{t["id"]}_en.ogg', 'en', t['en']), (f'{S}/t_{t["id"]}_he.ogg', 'he', t['he'])]
res = []
for f, lang, want in items:
    segs, _ = m.transcribe(load(f), language=lang, beam_size=5, initial_prompt=None)
    got = ''.join(s.text for s in segs).strip()
    r = difflib.SequenceMatcher(None, norm(want), norm(got)).ratio()
    res.append((r, f.split('/')[-1], want, got))
res.sort()
json.dump(res, open('/home/claude/tts/asr_report.json', 'w'), ensure_ascii=False, indent=0)
for lang in ('en', 'he'):
    rs = [r for r in res if ('/he_' in r[1] or '_he.' in r[1] or r[1].startswith('he_')) == (lang == 'he')]
    print(lang, 'clips', len(rs), 'mean similarity', round(sum(x[0] for x in rs) / len(rs), 3))
for r in res[:40]: print(round(r[0], 2), r[1], '|', r[2], '|', r[3])
