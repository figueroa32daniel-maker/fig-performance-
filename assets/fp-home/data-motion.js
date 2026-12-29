// Original, responsive microchart drawing; no live or client data is used.
window.motionChart=function(c,values,opts={}){
 if(!c)return; const d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);const lo=Math.min(...values),hi=Math.max(...values),span=hi-lo||1,pad=8;const coords=values.map((v,i)=>[pad+i*(w-2*pad)/(values.length-1||1),h-pad-(v-lo)/span*(h-2*pad)]);
 x.strokeStyle='#8397aa29';x.lineWidth=1;for(let i=1;i<=3;i++){let y=h*i/4;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}
 let grad=x.createLinearGradient(0,0,0,h);grad.addColorStop(0,opts.fill||'#ffad4136');grad.addColorStop(1,'#ffad4100');x.beginPath();coords.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.lineTo(coords.at(-1)[0],h);x.lineTo(coords[0][0],h);x.closePath();x.fillStyle=grad;x.fill();x.beginPath();coords.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle=opts.color||'#ffad41';x.lineWidth=2;x.lineJoin='round';x.stroke();if(!opts.wave){for(const [a,b] of coords){x.beginPath();x.arc(a,b,2.6,0,Math.PI*2);x.fillStyle='#e8e7df';x.fill()}}
 return coords;
};
