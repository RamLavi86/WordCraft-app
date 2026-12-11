import json, sys, wave, numpy as np, onnxruntime as ort
class Voice:
    def __init__(self, onnx, cfg):
        self.s = ort.InferenceSession(onnx); c = json.load(open(cfg))
        self.map = c['phoneme_id_map']; self.sr = c['audio']['sample_rate']
        inf = c.get('inference', {}); self.scales = [inf.get('noise_scale', .667), inf.get('length_scale', 1), inf.get('noise_w', .8)]
    def ids(self, ph):
        g = lambda k: self.map[k] if isinstance(self.map[k], int) else self.map[k][0]
        out = [g('^'), g('_')]
        for ch in ph:
            if ch not in self.map: print('MISSING', repr(ch), file=sys.stderr); continue
            out += [g(ch), g('_')]
        return out + [g('$')]
    def synth(self, ph, path, length=1.0):
        ids = np.array([self.ids(ph)], dtype=np.int64)
        sc = np.array([self.scales[0], self.scales[1]*length, self.scales[2]], dtype=np.float32)
        a = self.s.run(None, {'input': ids, 'input_lengths': np.array([ids.shape[1]], dtype=np.int64), 'scales': sc})[0].squeeze()
        a = (a / max(0.01, np.abs(a).max()) * 0.9 * 32767).astype(np.int16)
        with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(self.sr); w.writeframes(a.tobytes())
