"""Build the two opt-in Babylon experiments after installing the isolated package."""
import base64
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parent.parent
DIST=ROOT/'dist'
def run(args):
    subprocess.run(args,cwd=ROOT,check=True)
def main():
    run([sys.executable,'tools/generate_assets.py'])
    run([sys.executable,'tools/validate_content.py'])
    run([sys.executable,'tools/build_canvas_html.py','--babylon-experiment'])
    geometry=DIST/'babylon-room.json'
    run([sys.executable,'tools/export_babylon_room.py','tools/modular_3d/build_3d_pixel_modular_room.py',str(geometry)])
    data=json.loads(geometry.read_text())
    manifest=json.loads((ROOT/'assets/generated/manifest.json').read_text())
    sprite=ROOT/'assets/modular_3d/aseprite_chars/milo_sheet.png'
    if not sprite.is_file(): sprite=ROOT/manifest['sprites']['milo']['path']
    data['sprite']='data:image/png;base64,'+base64.b64encode(sprite.read_bytes()).decode()
    with Image.open(sprite) as image:
        if image.size != (128, 256):
            raise ValueError('The room demo needs four directions of four 32×64 Milo frames')
        alpha=image.convert('RGBA').getchannel('A').point(lambda v: 255 if v >= 128 else 0)
        feet=[]
        for y in range(0, image.height, 64):
            for x in range(0, image.width, 32):
                box=alpha.crop((x,y,x+32,y+64)).getbbox()
                if box is None:
                    raise ValueError('Milo has an empty frame')
                feet.append(box[3] / 64)
        data['spriteFeet']=feet
    js=subprocess.run(['node','tools/bundle_babylon.mjs','lab'],cwd=ROOT,check=True,capture_output=True,text=True).stdout.replace('</script','<\\/script')
    html='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MYGAL — Babylon live room</title>
<style>body{margin:auto;max-width:1000px;padding:12px;background:#1c1917;color:#f5ecda;font:15px system-ui}h1{font-size:20px}canvas{width:100%;height:auto;aspect-ratio:16/9;image-rendering:pixelated;border:1px solid #66594c}label{display:inline-flex;gap:6px;align-items:center;margin:8px}button,select{font:inherit;background:#3b3128;color:inherit;border:1px solid #8c7863;border-radius:7px;padding:12px}button{touch-action:none;min-width:50px;min-height:48px}#pad{display:grid;grid-template-columns:repeat(3,54px);gap:5px;width:max-content}#pad button:first-child{grid-column:2}#pad button:nth-child(2){grid-column:1}#error{color:#ffb7a9}p{line-height:1.5}</style>
<h1>MYGAL · Babylon live room experiment</h1><canvas id="stage" width="480" height="270"></canvas><p id="stats" role="status">Measuring this device…</p><p id="error" role="alert"></p><label>Quality <select id="quality"><option value="low">Low</option><option value="balanced" selected>Balanced</option><option value="high">High</option></select></label><label><input id="night" type="checkbox">Night</label><label><input id="lamp" type="checkbox" checked>Warm lamp</label><label><input id="roof" type="checkbox" checked>Hidden roof and front wall shadows</label><p id="mode"></p><div id="pad"><button data-dir="up" aria-label="Up">↑</button><button data-dir="left" aria-label="Left">←</button><button data-dir="down" aria-label="Down">↓</button><button data-dir="right" aria-label="Right">→</button></div><p>Original Gemini geometry; proposed indoor lighting, lit Milo plane and contact shadow. Low uses a window spotlight approximation; Balanced and High use directional shadow maps. The roof switch applies only to shadow-map presets. This is a rendering lab, not the new house or the full game. Use touch or WASD/arrow keys.</p><script>window.MYGAL_BABYLON_ROOM=DATA;</script><script>RUNTIME</script></html>'''
    html=html.replace('DATA',json.dumps(data,separators=(',',':')).replace('</','<\\/')).replace('RUNTIME',js)
    out=DIST/'mygal-babylon-room.html';out.write_text(html,encoding='utf-8');print(out,out.stat().st_size)
if __name__=='__main__':main()
