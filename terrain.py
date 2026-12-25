"""Bake the shoreline and tree placements from editable channel control points (X, Z, radius in metres)."""
import numpy as np, scipy.ndimage as nd, contourpy,json,base64,zlib
from scipy.interpolate import CubicSpline
from pathlib import Path
routes=[
[(0,-17,19.6),(-4,-30,22),(-1,-48,24),(4,-60,20),(16,-72,12),(20,-87,7),(32,-106,8),(52,-126,6),(68,-146,4)],
[(-8,-43,15),(-23,-61,12),(-35,-76,13),(-40,-94,8),(-47,-105,5)],
[(-10,-48,13),(-37,-57,7),(-56,-73,8),(-66,-88,6),(-64,-105,7),(-68,-122,10),(-61,-136,11),(-47,-151,8),(-33,-157,5)],
[(-62,-129,8),(-49,-142,6),(-48,-162,6),(-25,-180,6),(-3,-178,7),(10,-187,7),(-6,-208,5),(-10,-229,8),(-3,-248,7),(16,-265,6),(38,-270,5),(55,-277,4),(49,-299,4),(51,-316,4.5),(72,-325,4),(95,-324,4),(111,-329,7)],
[(111,-329,8),(129,-344,13),(149,-356,10),(171,-373,10),(186,-393,11),(201,-406,10),(218,-410,4.8)],
[(111,-331,6),(103,-311,4.5),(104,-288,4.7),(108,-264,6),(99,-242,5),(90,-227,6)],
[(-48,-161,4),(-58,-175,3.5)],
[(4,-53,12),(23,-63,6),(30,-71,4)],
[(-10,-225,6),(-16,-240,4)],
[(131,-343,8),(117,-339,5),(108,-345,3)]
]
step=.32
x=np.arange(-128,275,step);z=np.arange(-465,58,step)
X,Z=np.meshgrid(x,z)
rng=np.random.default_rng(75)
def noise():
 return sum(nd.zoom(rng.standard_normal((a,b)),(len(z)/a,len(x)/b),order=3)*w for a,b,w in [(39,30,1.4),(85,66,.82),(165,132,.43),(335,259,.17)])
mask=np.minimum(1,np.maximum(0,(-Z-2)/17+np.maximum(abs(X)-10,0)/9))
U=X+noise()*mask;V=Z+noise()*mask
water=np.zeros(X.shape,bool)
for route in routes:
 pts=np.array(route);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts[:,:2],axis=0),axis=1))]
 for a,b,r in CubicSpline(d,pts,bc_type='natural')(np.linspace(0,d[-1],int(d[-1]*2))):
  i,j=round((a-x[0])/step),round((b-z[0])/step);h=int((r+9)/step)
  sl=np.s_[j-h:j+h,i-h:i+h]
  water[sl]|=(U[sl]-a)**2+(V[sl]-b)**2<r*r
water=nd.binary_fill_holes(nd.gaussian_filter(water.astype(float),2.1)>.5)
dist=(nd.distance_transform_edt(~water)-nd.distance_transform_edt(water))*step
dist=nd.gaussian_filter(dist,1.4)
# Sample the same height-independent distance field for drawing and navigation.
data=np.clip(np.rint(dist*6),-127,127).astype('int8')
def contour(level):
 return [a[::2].round(2).tolist() for a in contourpy.contour_generator(x=x,y=z,z=dist).lines(level) if len(a)>10]
trees=[];rocks=[];hills=[]
for n,low,high,lst,minr,maxr in [(3400,9.7,35,trees,3,12),(570,9.5,26,rocks,.45,1.55),(185,30,43,hills,6,15)]:
 j,i=np.nonzero((dist>low)&(dist<high))
 for q in rng.choice(len(i),n,replace=False): lst.append([round(x[i[q]],2),round(z[j[q]],2),round(rng.uniform(minr,maxr),2)])
obj=dict(w=len(x),h=len(z),x=x[0],z=z[0],step=step,trees=trees,rocks=rocks,hills=hills)
out=Path(__file__).parent/'docs'
(out/'shore.bin').write_bytes(zlib.compress(data.tobytes(),9))
(out/'shore.js').write_text('export default '+json.dumps(obj,separators=(',',':')))
if __name__=='__main__':
 import sys
 print('water',nd.label(water)[1],'banks',nd.label((dist>.23)&(dist<8))[1],'area',water.sum()*step**2,'extents',X[water].min(),X[water].max(),Z[water].min(),Z[water].max())
 if len(sys.argv)>1: Path(sys.argv[1]).write_text(json.dumps(dict(**obj,shore=contour(0),limit=contour(8),cast=contour(1.8),inner=contour(-2))))
