const C=require('./calc.js');for(const niche of [1650,1600,1700]){const b=C.build({niche});console.log('ниша',niche,'ошибок',b.errs.length,[...new Set(b.errs)].slice(0,25));
if(niche===1650){const sh={};for(const k of C.MK)sh[k]=C.nest(b.rows,k,400);const t=C.totals(b,sh);console.log(t.cuts,t.holes.map(h=>[h.n,h.d,h.t,h.qty].join(' ')),t.j,t.drilled,'скоб',t.staples,'вырезов',t.notches,'деталей',t.pcs);console.log(b.variants.map(v=>v.key+' '+v.name+' '+v.tag+' x'+v.qty+' отв '+v.holes.length).join('\n'));
// раскрой: детали не пересекаются, не выходят, рез не проходит через деталь
let bad=0,n=0;for(const k of C.MK)for(const s of sh[k]){const m=C.MAT[k];s.put.forEach((a,i)=>{n++;if(a.x<10-.01||a.y<10-.01||a.x+a.w>m.L-10+.01||a.y+a.h>m.W-10+.01)bad++;s.put.forEach((c,j)=>{if(j>i&&a.x<c.x+c.w+3.99&&c.x<a.x+a.w+3.99&&a.y<c.y+c.h+3.99&&c.y<a.y+a.h+3.99)bad++});for(const c of s.cuts){const x2=c.x+(c.v?4:c.len),y2=c.y+(c.v?c.len:4);if(!c.trim&&c.x<a.x+a.w-.02&&x2>a.x+.02&&c.y<a.y+a.h-.02&&y2>a.y+.02)bad++}})}console.log('раскрой: деталей',n,'нарушений',bad);
// пересечения деталей в сборе
let ov=[];b.parts.forEach((p,i)=>b.parts.forEach((q,j)=>{if(j<=i)return;const o=[0,1,2].map(a=>Math.min(p.box[a]+p.box[a+3],q.box[a]+q.box[a+3])-Math.max(p.box[a],q.box[a]));if(o.every(v=>v>.05))ov.push(p.name+' / '+q.name+' '+o.map(v=>v.toFixed(1)))}));console.log('пересечения деталей',ov.slice(0,12))}}
// model.json: состав, пересечения, границы, объем
{const b=C.build({}),J=C.json(b);let e=[];const ids=new Set(J.parts.map(p=>p.id));if(ids.size!==J.parts.length)e.push('id повторяются');
const L=J.parts.flatMap((p,i)=>p.boxes.map(x=>({i,p,x})));L.forEach((a,i)=>L.forEach((c,j)=>{if(j<=i||0)return;if([0,1,2].every(k=>Math.min(a.x[k]+a.x[k+3],c.x[k]+c.x[k+3])-Math.max(a.x[k],c.x[k])>.05))e.push(a.p.name+' / '+c.p.name)}));
for(const {p,x} of L){if(x.some(v=>!Number.isFinite(v))||x.slice(3).some(v=>v<=0)||x[1]<0||x[2]<-.01)e.push('граница '+p.name);if(x[2]<C.DEEP&&(x[0]<0||x[0]+x[3]>1650))e.push('шире ниши '+p.name)}
b.parts.forEach(q=>{const v=C.boxes(q).reduce((a,x)=>a+x[3]*x[4]*x[5],0),w=q.box[3]*q.box[4]*q.box[5]-q.cutouts.reduce((a,c)=>a+c.w*c.h*18,0);if(Math.abs(v-w)>1)e.push('объем '+q.name)});
const c={};J.parts.forEach(p=>c[p.material]=(c[p.material]||0)+1);console.log('model.json деталей',J.parts.length,c,'двери',J.parts.filter(p=>p.open&&p.open.type==='hinge').length,'ошибки',e.slice(0,8));
require('fs').writeFileSync('model.json','{"units":"mm","parts":[\n'+J.parts.map(p=>JSON.stringify(p)).join(',\n')+'\n]}\n')}
