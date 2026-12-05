// Orthographic, rotatable campus miniature. Coordinates are illustrative scene units.
import {places} from './catalog.mjs';
const rgb=(hex,fac)=>'#'+hex.slice(1).match(/../g).map(c=>Math.max(0,Math.min(255,Math.round(parseInt(c,16)*fac))).toString(16).padStart(2,'0')).join('');
export function campusMap(canvas, overlay, choose){
  const ctx=canvas.getContext('2d');
  let angle=.69, selected='meranti', filter='all', zoom=1, w=1,h=1,unit=1,cx=0,cy=0,faces=[];
  const ca=()=>Math.cos(angle),sa=()=>Math.sin(angle);
  const proj=([x,y,z])=>[cx+(x*ca()-y*sa())*unit,cy+(x*sa()+y*ca())*unit*.47-z*unit*.92];
  function poly(points,color,layer=0){
    const depth=points.reduce((sum,[x,y,z])=>sum+x*sa()+y*ca()+z*.51,0)/points.length;
    faces.push({points,color,depth:depth+layer});
  }
  function rect(x,y,z,a,b,c,layer=-15){
    poly([[x-a/2,y-b/2,z],[x+a/2,y-b/2,z],[x+a/2,y+b/2,z],[x-a/2,y+b/2,z]],c,layer);
  }
  function box(x,y,z,a,b,d,c,top=c,layer=0) {
    const u=x-a/2,v=y-b/2,X=x+a/2,Y=y+b/2,Z=z+d;
    const flank=(p,q,t)=>poly([[...p,z],[...q,z],[...q,Z],[...p,Z]],rgb(c,t),layer);
    if(sa()>0)flank([u,Y],[X,Y],.85);else flank([u,v],[X,v],.94);
    if(ca()>0)flank([X,v],[X,Y],.75);else flank([u,v],[u,Y],.85);
    rect(x,y,Z,a,b,top,layer+.025);
  }
  function roof(x,y,z,a,b,d,col){
    const l=x-a/2,r=x+a/2,f=y-b/2,g=y+b/2;
    poly([[l,f,z],[r,f,z],[r,y,z+d],[l,y,z+d]],rgb(col,1.09),.12);
    poly([[l,y,z+d],[r,y,z+d],[r,g,z],[l,g,z]],rgb(col,.94),.13);
    const e=ca()>0?r:l;
    poly([[e,f,z],[e,g,z],[e,y,z+d]],rgb(col,.76),.15);
  }
  function building(x,y,a,b,d,col){
    box(x,y,0,a+.23,b+.22,.10,'#d4cbb7');
    box(x,y,.10,a,b,d,'#f6e7cc','#f9e9ce');
    const floors=d>.72?2:1;
    for(let k=0;k<floors;k++)for(let i=0;i<Math.floor(a/.32);i++){
      const px=x-a/2+.19+i*.32,z=.20+k*.37;
      for(const dir of [-1,1]){
        const py=y+dir*(b/2+.008);
        if(dir*ca()>0) poly([[px-.078,py,z],[px+.078,py,z],[px+.078,py,z+.20],[px-.078,py,z+.20]],'#607b91',.2);
      }
    }
    box(x,y,d+.1,a+.14,b+.14,.085,'#f8ead8','#f5ece0',.14);
    roof(x,y,d+.18,a+.23,b+.26,.30,col);
  }
  function tree(x,y,s=1){
    rect(x+.08,y+.05,.016,.47*s,.33*s,'#99b290',-11);
    box(x,y,.02,.1*s,.11*s,.48*s,'#aa805f');
    const n=7, ring=(z,r)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r*s,y+Math.sin(i*2*Math.PI/n)*r*s,z*s]);
    const bottom=ring(.4,.15),mid=ring(.68,.36),top=ring(.91,.26);
    const colors=['#779f75','#88ad7b','#96b781','#a3bd86','#8aad78','#81a875','#70996d'];
    for(let i=0;i<n;i++){const j=(i+1)%n;poly([bottom[i],bottom[j],mid[j],mid[i]],rgb(colors[i],.92));poly([mid[i],mid[j],top[j],top[i]],colors[i]);poly([top[i],top[j],[x-.04*s,y-.04*s,1.10*s]],rgb(colors[i],1.06));}
  }
  function road(x,y,a,b){
    rect(x,y,.01,a+.19,b+.19,'#eddfcf',-22);rect(x,y,.02,a,b,'#9192a1',-21);
  }
  function parking(x,y){
    rect(x,y,.035,2.1,1.35,'#9b9bab',-18);
    for(let i=0;i<7;i++)rect(x-.92+i*.30,y,.047,.025,.98,'#ede8d7',-17);
    ['#e4a05e','#e2d5c2','#757fbe','#e9947f'].forEach((col,i)=>{const X=x-.78+i*.54,Y=y+(i%2?.15:-.17);box(X,Y,.07,.20,.39,.10,col);box(X,Y,.17,.17,.19,.07,'#6b7890',col,.1);});
  }
  function scene(){
    // Terraced island with a paved loop around a central courtyard.
    box(0,0,-.43,11.1,8.05,.26,'#c0a7a7','#d7bac0',-90);
    box(0,0,-.17,11.14,8.09,.19,'#bdc1a9','#cbd6b3',-75);
    road(.1,-1.85,10.85,.46);road(.10,.82,10.85,.46);
    road(1.84,0,.48,7.85);road(-4.94,0,.37,7.8);
    for(let i=-5;i<5.45;i+=.52){if(Math.abs(i-1.84)>.4){rect(i,-1.85,.045,.23,.032,'#f7e8c9',-19);rect(i,.82,.045,.23,.032,'#f7e8c9',-19);}}
    for(let i=-3.67;i<4;i+=.5)rect(1.84,i,.045,.027,.22,'#f7e8c9',-19);
    for(let i=0;i<5;i++){rect(1.25,-2.03+i*.09,.055,.14,.052,'#f5ecdc',-16);rect(-2.62,.64+i*.09,.055,.15,.054,'#f5ecdc',-16);}
    parking(-3.6,-2.75);
    building(-3.0,-.45,2.15,1.0,.66,'#d77761');building(-2.95,.29,1.86,.40,.36,'#e39471');
    building(-.05,-3.05,2.1,.92,.77,'#728aca');building(.35,-2.42,1.33,.42,.37,'#879bcc');
    building(-1.68,1.91,1.25,.64,.46,'#ad806a');building(.35,2.2,1.20,.76,.51,'#7791c0');
    building(3.47,-.63,1.63,1.08,.72,'#de9b60');
    building(3.56,-2.94,1.90,.77,.47,'#c28e83');
    // Landmark with a dome and a covered entrance.
    box(-.35,-.42,.05,1.8,1.12,.63,'#f4e3c7','#eac6aa');
    box(-.35,-.42,.68,1.94,1.21,.11,'#d3ad8d','#f1d6b2');
    const dome=(x,y,z,r)=>{
      const n=12;
      for(let k=0;k<4;k++){const a=k*Math.PI/8,b=(k+1)*Math.PI/8;
        for(let i=0;i<n;i++){const vertex=(j,u)=>[x+Math.cos(j*2*Math.PI/n)*r*Math.cos(u),y+Math.sin(j*2*Math.PI/n)*r*Math.cos(u),z+r*Math.sin(u)];
          poly([vertex(i,a),vertex(i+1,a),vertex(i+1,b),vertex(i,b)],rgb('#d19b70',.88+.15*Math.cos(i*.52)+k*.035),.06);}}
    };
    dome(-.35,-.42,.79,.48);box(-.35,-.42,1.23,.035,.035,.24,'#947247');
    box(-1.22,-.70,.03,.23,.23,1.25,'#e9d3ad');box(-1.22,-.70,1.27,.31,.31,.12,'#ca956d');dome(-1.22,-.70,1.39,.16);
    rect(3.55,2.42,.04,2.30,1.26,'#eeead0',-17);rect(3.55,2.42,.05,2.20,1.16,'#8ca9b0',-16);
    rect(3.55,2.42,.06,.038,1.16,'#edeecf',-15);
    for(const x of [2.76,4.34]){rect(x,2.42,.06,.035,.52,'#edeecf',-15);for(const y of [2.16,2.68])rect(x+(x<3?-.14:.14),y,.06,.29,.034,'#edeecf',-15);}
    for(const [x,y,s] of [[-5.1,3,.95],[-4.39,2.96,1.14],[-3.69,3.17,.79],[-3.15,2.56,.98],[-2.6,3.45,.85],[-.5,3.45,.84],[1.1,3.26,1.04],[2.38,3.40,.86],[4.66,3.34,.91],[4.85,1.45,.74],[4.84,-1.02,.89],[4.91,-3.41,1.08],[2.72,-3.57,.76],[1.22,-3.67,.74],[-1.78,-3.41,.91],[-2.12,-2.80,.73],[-4.78,-3.46,.86],[-4.37,-.35,.83],[.96,.14,.72],[2.49,.25,.70],[-4.31,1.55,.73]])tree(x,y,s);
  }
  function draw(){
    const bounds=canvas.getBoundingClientRect();w=bounds.width;h=bounds.height;if(!w||!h)return;
    const dpi=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);ctx.setTransform(dpi,0,0,dpi,0,0);
    unit=Math.min(w/14.8,h/7.7)*zoom;cx=w*.50;cy=h*.57;faces=[];scene();
    const glow=ctx.createRadialGradient(cx,cy+unit*.8,0,cx,cy+unit*.8,unit*6.5);glow.addColorStop(0,'#b6a3c969');glow.addColorStop(1,'#cbb7df00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    for(const f of faces.sort((a,b)=>a.depth-b.depth)){
      ctx.beginPath();f.points.map(proj).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.lineWidth=.35;ctx.strokeStyle=f.color;ctx.stroke();
    }
    overlay.replaceChildren();
    const marks=places.filter(p=>(filter==='all'||filter===p.kind)&&(!visibleIds||visibleIds.includes(p.id)));
    for(const p of marks){const [px,py]=proj([p.pin[0],p.pin[1],p.id==='ktf'?.27:1.15]);
      const tone=statusTones[p.id]||'idle';
      const btn=document.createElement('button');btn.type='button';btn.className='pin '+p.kind+' tone-'+tone+(p.id===selected?' on':'');btn.setAttribute('aria-label','View '+p.name);btn.title=p.name;
      btn.innerHTML='<i class="pindot" aria-hidden="true"></i><b>'+(p.kind==='parking'?'P':p.group==='Coffee outlet'?'☕':'♨')+'</b><span>'+p.name+'</span>';
      btn.style.left=px+'px';btn.style.top=py+'px';btn.onclick=()=>choose(p.id);overlay.append(btn);
    }
  }
  let visibleIds=null, statusTones={}, dragId=null, lastX=0;
  canvas.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;dragId=e.pointerId;lastX=e.clientX;canvas.setPointerCapture?.(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(dragId!==e.pointerId)return;const dx=e.clientX-lastX;lastX=e.clientX;if(Math.abs(dx)>.4){angle+=dx*.012;draw()}});
  const endDrag=e=>{if(dragId===e.pointerId){dragId=null;canvas.releasePointerCapture?.(e.pointerId)}};
  canvas.addEventListener('pointerup',endDrag);
  canvas.addEventListener('pointercancel',endDrag);
  new ResizeObserver(draw).observe(canvas);
  return {draw,select(id,cat,ids,tones={}){const toneKey=JSON.stringify(tones);if(selected===id&&filter===cat&&String(visibleIds)===String(ids)&&JSON.stringify(statusTones)===toneKey)return;selected=id;filter=cat;visibleIds=ids;statusTones=tones;draw()},rotate(){angle+=Math.PI/2;draw()},zoom(d){zoom=Math.max(.78,Math.min(1.4,zoom+d));draw()}};
}