"""Crop the GLO-30 source tile on its native WGS84 grid. Elevations in metres."""
from pathlib import Path
import sys,json
from PIL import Image
import numpy as np
dem=Image.open(sys.argv[1])
assert dem.size==(3600,3600) and dem.tag_v2[33922][3:5]==(126,44)
crop=np.array(dem.crop((2070,2052,2380,2184)))
Path(__file__).with_name("elevation.json").write_text(json.dumps(dict(col=2070,row=2052,heights=np.rint(crop).astype(int).tolist()),separators=(',',':')))
