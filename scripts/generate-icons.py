"""Generate the raster app icons without external packages."""
import struct, zlib, math
from pathlib import Path

def png(path, size):
    # The knight emblem follows the same geometry and palette as logo.svg.
    n=size*2
    knight=[(52,136),(53,123),(58,109),(68,95),(90,77),(70,78),(58,65),(83,33),(102,44),(124,40),(142,67),(133,80),(123,93),(117,106),(115,121),(116,136)]
    def inside(x,y,poly):
        hit=False
        for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]):
            if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:hit=not hit
        return hit
    def rgb(x,y):
        if inside(x,y,knight): color=(255,253,243)
        else: color=(24,59,52)
        if 52<=x<116 and 136<=y<145 or 37<=x<155 and 145<=y<159:color=(229,201,152)
        if (x-105)**2+(y-58)**2<25:color=(24,59,52)
        # Border inside the rounded-square silhouette.
        dx=max(36-x,0,x-156);dy=max(36-y,0,y-156)
        rr=dx*dx+dy*dy
        if rr>32**2:return (24,59,52,0)
        if rr>26**2 or min(x,y,192-x,192-y)<10:color=(188,158,99)
        return (*color,255)
    rows=[]
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            samples=[rgb((x+(a+.5)/2)*192/size,(y+(b+.5)/2)*192/size) for a,b in [(0,0),(0,1),(1,0),(1,1)]]
            row.extend(round(sum(p[k] for p in samples)/4) for k in range(4))
        rows.append(row)
    def chunk(t,data):
        return struct.pack('>I',len(data))+t+data+struct.pack('>I',zlib.crc32(t+data)&0xffffffff)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b''))
for size in (192,512):
    png(Path('dist')/f'icon-{size}.png',size)
