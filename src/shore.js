// Aerial surf. The sand stays in world space; the run-up, wash and small ripples
// evolve separately. The renderer uses only generated numeric fields.
(() => {
  const canvas = document.querySelector(".shore-background");
  const context = canvas.getContext("2d", {alpha:false});
  if (!context) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const size = 256, mask = size-1, count = size*size;
  const cell = (x,y) => ((y & mask)<<8) | (x & mask);
  const clamp = x => Math.max(0,Math.min(1,x));
  const smooth = x => { const u=clamp(x); return u*u*(3-2*u); };
  const tau = 2*Math.PI;
  let seed = 69107;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const grain=Float32Array.from({length:count},random);
  const flow=new Float32Array(count), lace=new Float32Array(count);
  const rippleX=new Float32Array(count), rippleY=new Float32Array(count);
  function noise(x,y) {
    const ix=Math.floor(x), iy=Math.floor(y);
    const fx=smooth(x-ix), fy=smooth(y-iy);
    const a=grain[cell(ix,iy)], b=grain[cell(ix,iy+1)];
    return (a+(grain[cell(ix+1,iy)]-a)*fx)*(1-fy) + (b+(grain[cell(ix+1,iy+1)]-b)*fx)*fy;
  }
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const i=cell(x,y);
    const coarse=noise(x/16,y/16), fine=noise(x/4,y/4);
    flow[i]=.60*coarse+.30*fine+.10*grain[i];
    // Warped cells leave irregular pockets of open water in the breaking foam.
    const u=x/16+.95*coarse+.30*fine, v=y/16+.82*noise(x/16+19,y/16+6)+.28*noise(x/4+13,y/4);
    const ix=Math.floor(u),iy=Math.floor(v);
    let closest=9,second=9;
    for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++){
      const c=cell((ix+k)&15,(iy+j)&15);
      const dx=ix+k+.08+.84*grain[c]-u,dy=iy+j+.08+.84*grain[(c+1787)&65535]-v;
      const d=dx*dx+dy*dy;
      if(d<closest){second=closest;closest=d;} else if(d<second)second=d;
    }
    lace[i]=clamp(1-(Math.sqrt(second)-Math.sqrt(closest))*4);
    const ax=tau*x/size, ay=tau*y/size;
    rippleX[i]=.53*Math.cos(3*ax+7*ay)+.28*Math.cos(7*ax-11*ay)+.19*Math.cos(15*ax+5*ay);
    rippleY[i]=.50*Math.sin(4*ax+5*ay)+.32*Math.sin(2*ax-13*ay)+.18*Math.sin(10*ax+19*ay);
  }
  let w=0,h=0,frame,pixels,bed,reefs,sand,front,swash;
  let elapsed=0,last=null,visible=true,request=0;
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(devicePixelRatio||1,1.35,1050/width,850/height,Math.sqrt(700000/(width*height)));
    const nw=Math.round(width*ratio),nh=Math.round(height*ratio);
    if(nw===w&&nh===h)return;
    canvas.width=w=nw;canvas.height=h=nh;
    frame=context.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);
    bed=new Float32Array(w*h);reefs=new Float32Array(w*h);sand=new Float32Array(w*h);
    front=new Float32Array(w);swash=new Float32Array(w);
    for(let x=0;x<w;x++){
      const u=x/w;
      const shoreline=.24+.22*u+.058*Math.sin(u*8.2+.15)+.027*Math.sin(u*18-1.1)+.011*Math.sin(u*37);
      for(let y=0;y<h;y++){
        const k=y*w+x, mx=x/h,my=y/h;
        const contour=noise(mx*8+12,my*9+20)-.5;
        bed[k]=my-shoreline-.028*contour;
        reefs[k]=noise(mx*6.8+20,my*7)*.58+noise(mx*21,my*21)*.30+noise(mx*65,my*65)*.12;
        sand[k]=(noise(mx*4,my*6)-.5)*5+(noise(mx*25,my*30)-.5)*3+(grain[cell(x,y)]-.5)*4;
      }
    }
    paint(elapsed);
  }
  function paint(t){
    if(!frame)return;
    const time=t*.80, scale=720/h;
    for(let x=0;x<w;x++){
      const u=x/w;
      front[x]=.037*Math.sin(time*.72+u*2.8)+.014*Math.sin(time*1.13-u*7.2)+.006*Math.sin(time*.88+u*16.8);
      swash[x]=.5+.5*Math.sin(time*.72+u*2.8);
    }
    for(let y=0;y<h;y++){
      const py=y*scale;
      for(let x=0;x<w;x++){
        const k=y*w+x,px=x*scale;
        const eddy=cell(px*.45+t*2.2,py*.39+t*7.5);
        const warp=flow[eddy]-.5;
        const roll=cell(px*.91+warp*19-t*6,py*.81+warp*18+t*18);
        const waterline=bed[k]-front[x] + .012*warp+.005*(flow[roll]-.5);
        const dry=smooth((-waterline-.005)/.115);
        const sandLight=sand[k]+(1-dry)*(reefs[k]-.5)*8;
        let r=188+54*dry+sandLight, g=183+55*dry+sandLight, b=161+60*dry+sandLight;
        if(waterline>-.003){
          const s=Math.max(0,waterline), depth=smooth(s/.51);
          const detail=cell(px*2.43+warp*14+t*5,py*2.62+warp*18+t*31);
          const broad=cell(px*.62+19*rippleX[eddy]+t*2,py*.82+17*rippleY[eddy]+t*12);
          const relief=.60*rippleY[roll]+.26*rippleX[detail]+.14*rippleY[broad];
          const reef=(reefs[k]-.48)*(34-12*depth);
          const softReflex=12*relief+6*rippleX[eddy];
          let gleam=clamp((relief+.26*rippleX[eddy]-.25)*1.4);
          gleam=gleam*gleam*gleam*(35+35*(1-depth));
          const red=64-50*depth+reef+softReflex*.78+gleam;
          const green=148-94*depth+reef+softReflex+gleam;
          const blue=148-73*depth+reef*.67+softReflex*.92+gleam;
          // Each following swell breaks independently, then its lace thins into backwash.
          const d1=(s-(.075+.029*Math.sin(time*.94+x/w*6.4))+.020*warp)/.038;
          const d2=(s-(.205+.042*Math.sin(time*.77-x/w*5.6))+.030*warp)/.056;
          const wash=1/(1+(s/.083)**2);
          const breakers=1/(1+d1*d1*2)+.45/(1+d2*d2*2);
          const spindrift=lace[broad]*.58+lace[detail]*.27+flow[roll]*.42;
          const nearLip=clamp(1-s/.014);
          const foam=clamp((wash*(.72+.13*swash[x])+breakers*.57)*spindrift*1.72-.27+nearLip*.50);
          const white=222+flow[detail]*25+6*lace[roll];
          const mix=smooth((waterline+.003)/.006);
          r+=(red+(white-red)*foam-r)*mix;
          g+=(green+(white+4-green)*foam-g)*mix;
          b+=(blue+(white+3-blue)*foam-b)*mix;
        }
        pixels[k]=(255<<24)|(Math.min(255,Math.max(0,b))<<16)|(Math.min(255,Math.max(0,g))<<8)|Math.min(255,Math.max(0,r));
      }
    }
    context.putImageData(frame,0,0);
  }
  function tick(now){
    request=0;
    if(!visible||document.hidden||reduce.matches){last=null;return;}
    if(last===null)last=now;
    const delta=now-last;
    if(delta>=48){elapsed+=Math.min(delta,160)/1000;last=now;paint(elapsed);}
    request=requestAnimationFrame(tick);
  }
  function update(){
    if(request)cancelAnimationFrame(request);
    request=0;last=null;
    if(visible&&!document.hidden&&!reduce.matches)request=requestAnimationFrame(tick);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(canvas);
  document.addEventListener("visibilitychange",update);
  reduce.addEventListener("change",update);
})();
