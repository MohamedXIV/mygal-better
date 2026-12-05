"""Export the legacy Gemini room into Babylon-ready, Y-up indexed atlas meshes.
Only the geometry factory runs; the original baked renderer and assets are untouched.
"""
import argparse
import base64
import hashlib
import io
import json
import math
import re
from pathlib import Path
import numpy as np
from PIL import Image


def export_room(source, home_floor=False):
    raw = source.read_text(encoding='utf-8')
    # The original script has generation-time absolute directories. Do not create them.
    safe = re.sub(r'^os\.makedirs\([^\n]*\)\s*$', '', raw, flags=re.M)
    ns = {'__name__': 'mygal_babylon_export', '__file__': str(source)}
    exec(compile(safe, str(source), 'exec'), ns)
    room = ns['build_v4_living_3d']()
    groups = {'room': [], 'window': [], 'occluder': []}
    if home_floor: groups['sky'] = []
    textures = {}
    def texture_id(t):
        a = np.ascontiguousarray(t, dtype=np.uint8)
        key = hashlib.sha256(str(a.shape).encode() + a.tobytes()).hexdigest()
        textures.setdefault(key, a)
        return key
    def quad(group, points, tex, uv=None):
        p = np.asarray(points, dtype=float)
        uv = np.asarray(uv if uv is not None else [[0,0],[1,0],[1,1],[0,1]], dtype=float)
        n = np.cross(p[1]-p[0], p[2]-p[0]); mag = np.linalg.norm(n)
        if mag < 1e-9:
            n = np.cross(p[2]-p[0], p[3]-p[0]); mag = np.linalg.norm(n)
        if mag < 1e-9: return
        groups[group].append((p, n/mag, texture_id(tex), uv))
    x0, x1, y0, y1, h = (ns[k] for k in ('ROOM_X0','ROOM_X1','ROOM_Y0','ROOM_Y1','ROOM_Z1'))
    wx0, wx1, wz0, wz1 = -1.62, .34, 1.08, 2.42
    def back_wall(a,b,c,d,tex):
        pts = [[a,y0,d],[b,y0,d],[b,y0,c],[a,y0,c]]
        uv = [[(x-x0)/(x1-x0),(h-z)/h] for x,y,z in pts]
        quad('room', pts, tex, uv)
    for name, faces in room.objects.items():
        for *points, tex in faces:
            p = np.array(points)
            # Split the original continuous back wall to make a genuine aperture.
            if name == 'shell' and np.allclose(p[:,1],y0) and np.isclose(p[:,0].min(),x0) and np.isclose(p[:,0].max(),x1) and np.isclose(p[:,2].max(),h):
                for a,b,c,d in [(x0,wx0,0,h),(wx1,x1,0,h),(wx0,wx1,0,wz0),(wx0,wx1,wz1,h)]: back_wall(a,b,c,d,tex)
            elif home_floor and name == 'window_frame' and np.allclose(p[:,1],.08):
                quad('sky', points, tex)
            else:
                # The original window pane is drawn for appearance but does not block the sun.
                quad('window' if name == 'window_frame' else 'room', points, tex)
    if home_floor:
        # Model the front threshold as an opening in the shadow-only wall.
        # The two side connectors are existing gameplay transitions.
        door = ns['tex_door']()
        quad('room', [[x1-.018,3.42,0],[x1-.018,4.42,0],
                      [x1-.018,4.42,2.17],[x1-.018,3.42,2.17]], door)
    blocker = ns['tex_solid']((220,220,220))
    quad('occluder', [[x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h]], blocker)
    if home_floor:
        for a,b,c,d in [(x0,-.62,0,h),(.62,x1,0,h),(-.62,.62,2.2,h)]:
            quad('occluder', [[a,y1,d],[b,y1,d],[b,y1,c],[a,y1,c]], blocker)
    else:
        quad('occluder', [[x0,y1,h],[x1,y1,h],[x1,y1,0],[x0,y1,0]], blocker)
    width=1024; x=y=1; row=0; rects={}
    for key,a in sorted(textures.items(), key=lambda kv:(-kv[1].shape[0],-kv[1].shape[1],kv[0])):
        th,tw=a.shape[:2]
        if tw+2 > width: raise ValueError('Texture too wide for atlas')
        if x+tw+1 > width: x=1; y+=row+2; row=0
        rects[key]=(x,y,tw,th); x+=tw+2; row=max(row,th)
    height=1 << (y+row).bit_length()
    atlas=np.zeros((height,width,4),dtype=np.uint8)
    for key,a in textures.items():
        if a.shape[2]==3: a=np.dstack([a,np.full(a.shape[:2],255,dtype=np.uint8)])
        ax,ay,w,ht=rects[key]; atlas[ay-1:ay+ht+1,ax-1:ax+w+1]=np.pad(a,((1,1),(1,1),(0,0)),mode='edge')
    def transform(v): return [float(v[0]),float(v[2]),-float(v[1])]
    meshes={}
    cells=math.ceil(math.sqrt(len(groups['room'])))
    for name,faces in groups.items():
        pos=[]; norm=[]; uvs=[]; uv2=[]; indices=[]
        for face,(p,n,key,uv) in enumerate(faces):
            ax,ay,w,ht=rects[key]; start=len(pos)//3
            for v,(u,t) in zip(p,uv):
                pos.extend(transform(v));norm.extend(transform(n))
                if name == 'sky': uvs.extend([u, 1-t])
                else: uvs.extend([(ax+.5+u*(w-1))/width,1-(ay+.5+t*(ht-1))/height])
            indices.extend(start+i for i in [0,1,2,0,2,3])
            if home_floor and name == 'room':
                col,row=face % cells,face // cells
                uv2.extend(value for u,v in [(.13,.13),(.87,.13),(.87,.87),(.13,.87)]
                           for value in [(col+u)/cells,(row+v)/cells])
        meshes[name]={'positions':pos,'normals':norm,'uvs':uvs,'indices':indices}
        if uv2: meshes[name]['uvs2']=uv2
    def png_uri(pixels):
        image = io.BytesIO()
        Image.fromarray(pixels).save(image, format='PNG', optimize=True)
        return 'data:image/png;base64,' + base64.b64encode(image.getvalue()).decode('ascii')

    result = {'schema':1,'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'meshes':meshes,'atlas':png_uri(atlas),'atlasSize':[width,height], 'camera':{'eye':transform(ns['CAM_POS']),'target':transform(ns['CAM_TARGET']),'fov':ns['FOV_Y_DEG']},'bounds':[x0,x1,y0,y1],'colliders':list(room.colliders_3d.values()),'window':{'center':[-.64,1.75,.10],'aperture':[wx0,wx1,wz0,wz1]},'stats':{'groups':len(room.objects),'triangles':sum(len(m['indices'])//3 for m in meshes.values()),'textures':len(textures)}}
    if home_floor:
        result['sky'] = {'width': 96, 'height': 64, 'samples': [
            {'minute': minute, 'uri': png_uri(ns['tex_window'](period=period))}
            for minute,period in [(0,'night'),(510,'day'),(1080,'dusk')]
        ]}
    return result


if __name__=='__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--home-floor', action='store_true')
    args = parser.parse_args()
    data = export_room(args.source, home_floor=args.home_floor)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(data, separators=(',', ':')), encoding='utf-8')
    print(data['stats'])
