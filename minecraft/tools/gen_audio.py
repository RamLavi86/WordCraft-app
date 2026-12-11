"""Generate every spoken clip for the add-on as OGG files plus sound_definitions.json.

English: Piper "amy" (en_US-amy-medium, MIT). Hebrew: phonikud "shaul" VITS (MIT), fed hand-written IPA.
Run from minecraft/: python3 tools/gen_audio.py /path/to/voice/models
"""
import json, os, subprocess, sys, wave, io, tempfile
sys.path.insert(0, sys.argv[1])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import Voice  # Hebrew IPA synthesiser
from piper import PiperVoice
from piper.config import SynthesisConfig

MODELS = sys.argv[1]
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/..'
RP = f'{ROOT}/packs/WordCraft_RP'
C = f'{ROOT}/content'
os.makedirs(f'{RP}/sounds/wordcraft', exist_ok=True)

en_voice = PiperVoice.load(f'{MODELS}/en_US-amy-medium.onnx')
he_voice = Voice(f'{MODELS}/shaul.onnx', f'{MODELS}/shaul.json')

def to_ogg(wav_path, name):
    out = f'{RP}/sounds/wordcraft/{name}.ogg'
    # short lead-in so the first syllable is never clipped, loudness normalised
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav_path, '-af', 'adelay=120,loudnorm=I=-16:TP=-1.5,aresample=22050',
                    '-ac', '1', '-c:a', 'libvorbis', '-q:a', '4', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    return d

def en(text, name, slow=1.12):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        with wave.open(t.name, 'wb') as w:
            en_voice.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=slow))
        return to_ogg(t.name, name)

def he(ipa, name):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        he_voice.synth(ipa, t.name, length=1.05)
        return to_ogg(t.name, name)

clips = {}  # sound id -> seconds
words = json.load(open(f'{C}/words.json'))
lines = json.load(open(f'{C}/lines.json'))
tasks = json.load(open(f'{C}/tasks.json'))
for w in words:
    clips[f'wc.en.{w["en"]}'] = en(w['en'], f'en_{w["en"]}', slow=1.2)
    clips[f'wc.he.{w["en"]}'] = he(w['heIpa'], f'he_{w["en"]}')
for l in lines:
    clips[f'wc.l.{l["key"]}.en'] = en(l['en'], f'l_{l["key"]}_en')
    if l.get('heIpa'):
        clips[f'wc.l.{l["key"]}.he'] = he(l['heIpa'], f'l_{l["key"]}_he')
for t in tasks:
    clips[f'wc.t.{t["id"]}.en'] = en(t['en'], f't_{t["id"]}_en', slow=1.18)
    clips[f'wc.t.{t["id"]}.he'] = he(t['heIpa'], f't_{t["id"]}_he')

def file_for(sid):
    p = sid.split('.')
    if p[1] in ('en', 'he'):
        return f'{p[1]}_{p[2]}'
    if p[1] == 'l':
        return f'l_{p[2]}_{p[3]}'
    return f't_{p[2]}_{p[3]}'

defs = {'format_version': '1.20.20', 'sound_definitions': {}}
for sid in clips:
    defs['sound_definitions'][sid] = {'category': 'ui', 'sounds': [{'name': f'sounds/wordcraft/{file_for(sid)}', 'volume': 1.0, 'load_on_low_memory': True}]}
json.dump(defs, open(f'{RP}/sounds/sound_definitions.json', 'w'), indent=1)
json.dump({k: round(v, 2) for k, v in clips.items()}, open(f'{ROOT}/content/audio.json', 'w'), indent=0)
print(len(clips), 'clips,', round(sum(clips.values()) / 60, 1), 'minutes of audio')
