"""Generate the shared spool OBJ used as an editable reference for the WebGL model."""
from pathlib import Path
from math import sin, cos, pi

directory = Path(__file__).resolve().parent
body = [(0,-.76),(.51,-.76),(.545,-.748),(.55,-.73),(.55,-.69),(.535,-.678),(.49,-.675),(.36,-.675),(.36,.675),(.49,.675),(.535,.678),(.55,.69),(.55,.73),(.545,.748),(.51,.76),(0,.76)]
thread = [(0,-.679),(.515,-.679)]
for i in range(261):
    thread.append((.526+.0035*cos(i*pi/2.5)-.003*cos(i*.047), -.675+i*1.35/260))
thread.extend([(.515,.679),(0,.679)])
lines = ["# Shared spool body and replaceable thread winding", "mtllib spool-template.mtl"]
offset = 1
segments = 64
for name, material, profile in [("body","spool_body",body),("winding","thread",thread)]:
    lines.extend([f"o {name}", f"usemtl {material}"])
    for radius, y in profile:
        for j in range(segments):
            angle = 2*pi*j/segments
            lines.append(f"v {radius*cos(angle):.6f} {y:.6f} {radius*sin(angle):.6f}")
    for i in range(len(profile)-1):
        for j in range(segments):
            a=offset+i*segments+j
            b=offset+i*segments+(j+1)%segments
            lines.append(f"f {a} {a+segments} {b+segments} {b}")
    offset += len(profile)*segments
(directory/"spool-template.obj").write_text("\n".join(lines)+"\n", encoding="utf-8")
