// Detector de cara (MediaPipe Face Landmarker, Google, Apache 2.0). Todo corre en el dispositivo.
const HERE = new URL('.', import.meta.url).href;
// En GitHub Pages comparte los archivos pesados con Cara a cara; en la versión de Claude van al lado.
const VISION = location.hostname.endsWith('github.io') ? new URL('../vision/', HERE).href : HERE + 'vision/';
const TOTAL = 14.6e6;
let got = 0, pending;
export const progress = { fn: null };

async function grab(name) {
  const r = await fetch(VISION + name); if (!r.ok) throw Error(name + ' ' + r.status);
  const parts = [], rd = r.body.getReader();
  for (let c; !(c = await rd.read()).done;) { parts.push(c.value); got += c.value.length; progress.fn?.(Math.min(1, got / TOTAL)); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
// MediaPipe espera el modelo en un zip sin comprimir (.task). Acá se arma con las partes del JSON.
function bundle(bytes) {
  const files = JSON.parse(new TextDecoder().decode(bytes)).map(f => ({ ...f, data: Uint8Array.from(atob(f.base64), c => c.charCodeAt(0)), id: new TextEncoder().encode(f.name) }));
  const out = [], dir = []; let at = 0;
  const head = (sig, f, size, extra, more = []) => {
    const v = new DataView(new ArrayBuffer(size)), o = sig === 0x02014b50 ? 2 : 0; v.setUint32(0, sig, true); if (o) v.setUint16(4, 20, true);
    v.setUint16(4 + o, 20, true); v.setUint16(12 + o, 33, true); v.setUint32(14 + o, f.crc32, true);
    v.setUint32(18 + o, f.data.length, true); v.setUint32(22 + o, f.data.length, true); v.setUint16(26 + o, f.id.length, true); v.setUint16(28 + o, extra, true);
    for (const [pos, val] of more) v.setUint32(pos, val, true); return v;
  };
  for (const f of files) {
    const pad = 4 + (-(at + 34 + f.id.length) & 63), fill = new Uint8Array(pad);
    new DataView(fill.buffer).setUint32(0, 0xffff | (pad - 4) << 16, true);
    dir.push(head(0x02014b50, f, 46, 0, [[42, at]]), f.id); out.push(head(0x04034b50, f, 30, pad), f.id, fill, f.data); at += 30 + f.id.length + pad + f.data.length;
  }
  const size = dir.reduce((a, d) => a + d.byteLength, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...out, ...dir, end]).arrayBuffer().then(b => new Uint8Array(b));
}
async function load() {
  got = 0;
  const [{ FaceLandmarker }, wasm, model] = await Promise.all([import(VISION + 'vision_bundle.js'), grab('vision_wasm_internal.wasm'), grab('face_landmarker.json').then(bundle)]);
  self.Module = { wasmBinary: wasm };
  return FaceLandmarker.createFromOptions({ wasmLoaderPath: VISION + 'vision_wasm_internal.js', wasmBinaryPath: VISION + 'vision_wasm_internal.wasm' },
    { baseOptions: { modelAssetBuffer: model, delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true });
}
export const detector = () => pending ??= load().catch(e => { pending = null; throw e; });
