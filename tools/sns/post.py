import sys,numpy as np
from PIL import Image,ImageFilter
src,dst=sys.argv[1:3];b=float(sys.argv[3]) if len(sys.argv)>3 else 1
im=Image.open(src).convert('RGB');W,H=im.size
a=np.asarray(im).astype(np.float32)/255
l=a.max(2);warm=np.clip((a[...,0]-a[...,2])*2.2,0,1)
mask=np.clip((l-.72)/.28,0,1)*warm
hi=Image.fromarray((np.clip(a*mask[...,None],0,1)*255).astype('uint8'))
out=a
for r,k in((W/220,.5),(W/60,.45),(W/18,.4)):
    g=np.asarray(hi.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
    out=1-(1-out)*(1-np.clip(g*k*b*np.array([1.15,.9,.65]),0,1))
y,x=np.mgrid[0:H,0:W];v=((x/W-.5)**2*.9+(y/H-.5)**2*.9);out*=(1-.55*v)[...,None]
out=out+(np.random.default_rng(3).normal(0,.006,(H,W,1)))
out=np.clip(out,0,1);out=np.clip((out-.5)*1.05+.5,0,1)
Image.fromarray((out*255).astype('uint8')).resize((W*1,H*1)).save(dst)
