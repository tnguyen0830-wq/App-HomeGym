/* Bộ vẽ người bằng SVG — chép nguyên từ trang-mau.html (dòng 109–159). Không sửa tay. */
const G=184;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]);
const unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l]},perp=u=>[u[1],-u[0]],n=v=>v.toFixed(1),P=p=>n(p[0])+' '+n(p[1]);
const pol=(d,r)=>[Math.sin(d*Math.PI/180)*r,-Math.cos(d*Math.PI/180)*r];
const ik=(a,b,l1,l2,s)=>{let d=sub(b,a),D=len(d),u=unit(d);if(D>l1+l2-.3){D=l1+l2-.3;b=add(a,u,D)}const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));return[add(add(a,u,x),perp(u),h*s),b]};
const limb=(a,b,r,q,f)=>{const m=perp(unit(sub(b,a)));return`<path d="M${P(add(a,m,r))}L${P(add(b,m,q))}A${q} ${q} 0 0 1 ${P(add(b,m,-q))}L${P(add(a,m,-r))}A${r} ${r} 0 0 1 ${P(add(a,m,r))}Z" fill="${f}" stroke="var(--panel)" stroke-width="1.2"/>`};
const line=(a,b,w,c='var(--gear)',x='')=>`<path d="M${P(a)}L${P(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${x}/>`;
const dot=(a,r,f,x='')=>`<circle cx="${n(a[0])}" cy="${n(a[1])}" r="${r}" fill="${f}" ${x}/>`;
const SK='var(--skin)',FR='var(--far)',HT='var(--hot)',GR='var(--gear)',RL='var(--line)';
const strip=(a,b,o,s,e,w)=>{const d=sub(b,a),m=perp(unit(d));return line(add(add(a,d,s),m,o),add(add(a,d,e),m,o),w,HT)};
const foot=(a,t,f)=>{const r=t*Math.PI/180,u=[Math.cos(r),Math.sin(r)],v=[-u[1],u[0]];const h=add(add(a,u,-3),v,2.5);return limb(h,add(h,u,15),3.6,2.8,f)};
const mix=(a,b,t)=>a==null?b:b==null?a:Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):typeof a=='number'?a+(b-a)*t:a;
const lerp=(A,B,t)=>{const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))if(k in A&&k in B)o[k]=mix(A[k],B[k],t);else if(t<.5?k in A:k in B)o[k]=(t<.5?A:B)[k];return o};
const legS=(h,f,k,t,c,m)=>{let K=k,F=f;if(!K)[K,F]=ik(h,f,36,36,1);let s=limb(K,F,6,4,c)+foot(F,t||0,GR)+limb(h,K,9,6.2,c);
 if(m.calf)s+=strip(K,F,-2.6,.12,.5,5);if(m.quad)s+=strip(h,K,3.6,.2,.8,6);if(m.ham)s+=strip(h,K,-3.6,.28,.82,6);return s};
const armS=(s,h,e,c,m)=>{let E=e,H=h;if(!E)[E,H]=ik(s,h,25,24,-1);let o=limb(s,E,6.2,4.6,c)+limb(E,H,4.6,3.4,c)+dot(H,4,c);
 if(m.bi)o+=strip(s,E,2.2,.3,.8,4.6);if(m.tri)o+=strip(s,E,-2.2,.2,.8,4.6);if(m.fa)o+=strip(E,H,0,.1,.55,4);if(m.delt)o+=dot(s,6.4,HT);return[o,H]};
const plate=(p,r=15)=>dot(p,r,GR)+dot(p,r-4,'none',`stroke="var(--panel)" stroke-width="1"`)+dot(p,3,'var(--panel)');
function side(p,m){const h=p.h,s=add(h,pol(p.a,44)),hd=add(s,pol(p.a+(p.ha||0),18));
 const c=add(add(h,sub(s,h),.5),perp(unit(sub(h,s))),-(p.c||0)*2),tor=`M${P(h)}Q${P(c)} ${P(s)}`;let o='';
 if(p.h2)o+=armS(s,p.h2,p.e2,FR,{})[0];if(p.f2)o+=legS(h,p.f2,p.k2,p.t2,FR,m.leg2||{});
 o+=limb(s,hd,5,5,SK);o+=`<path d="${tor}" stroke="var(--panel)" stroke-width="21.5" stroke-linecap="round" fill="none"/><path d="${tor}" stroke="${SK}" stroke-width="19.5" stroke-linecap="round" fill="none"/>`;
 const cv=(of,a,b,w)=>{let d='';for(let i=0;i<=8;i++){const t=a+(b-a)*i/8,q=1-t,pt=[0,1].map(j=>q*q*s[j]+2*q*t*c[j]+t*t*h[j]),tg=[0,1].map(j=>2*q*(c[j]-s[j])+2*t*(h[j]-c[j]));d+=(i?'L':'M')+P(add(pt,perp(unit(tg)),of))}return`<path d="${d}" stroke="${HT}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`};
 if(m.chest)o+=cv(5.4,.08,.36,7.5);if(m.abs)o+=cv(6,.5,.88,6);if(m.back)o+=cv(-5.4,.1,.62,7.5);if(m.low)o+=cv(-6,.68,.9,5);
 o+=dot(hd,10.5,SK)+limb(add(hd,pol(p.a+(p.ha||0)+90,8)),add(hd,pol(p.a+(p.ha||0)+90,11)),2.6,1.8,SK);
 o+=legS(h,p.f,p.k,p.t,SK,m);if(m.glute)o+=dot(add(h,perp(unit(sub(h,s))),-4),7,HT);
 let H=p.hd;if(p.hd){const r=armS(s,p.hd,p.e,SK,m);o+=r[0];H=r[1]}return[o,H]}
function front(p,m){const s=p.s,h=p.h,X=v=>v&&[2*h[0]-v[0],v[1]];let o='';
 const leg=(q,f,k)=>{const a=[h[0]+q*8,h[1]];let K=k,F=f;if(!K){const l=Math.min(36,len(sub(f,a))/2+.5);[K,F]=ik(a,f,l,l,q)}return limb(K,F,6,4,SK)+limb(add(F,[0,2]),add(F,[q*4,5]),4,4.5,GR)+limb(a,K,8.5,6,SK)};
 o+=leg(1,p.fr,p.kr)+leg(-1,p.fl||X(p.fr),p.kl||X(p.kr));o+=limb(s,add(s,[0,-18]),5,5,SK);
 o+=`<path d="M${P(add(s,[-16,-3]))}Q${P(add(s,[0,-9]))} ${P(add(s,[16,-3]))}L${P(add(h,[11,0]))}Q${P(add(h,[0,9]))} ${P(add(h,[-11,0]))}Z" fill="${SK}" stroke="${SK}" stroke-width="6" stroke-linejoin="round"/>`;
 for(const q of[1,-1]){if(m.chest)o+=`<ellipse cx="${s[0]+q*8}" cy="${s[1]+9}" rx="7.5" ry="6" fill="${HT}"/>`;if(m.back)o+=`<path d="M${P(add(s,[q*15,6]))}L${P(add(s,[q*3,10]))}L${P(add(s,[q*5,32]))}Z" fill="${HT}" stroke="${HT}" stroke-width="3" stroke-linejoin="round"/>`}
 o+=dot(add(s,[0,-20]),10.5,SK);const arm=(q,hd,e,hot)=>{const a=[s[0]+q*17,s[1]];let E=e,H=hd;if(!E)[E,H]=ik(a,hd,25,24,q);return limb(a,E,6.2,4.6,SK)+limb(E,H,4.6,3.4,SK)+dot(H,4,SK)+(hot&&m.delt?dot(a,6.4,HT):'')+(hot&&m.tri?line(add(a,sub(E,a),.25),add(a,sub(E,a),.8),5,HT):'')+(hot&&m.bi?line(add(a,sub(E,a),.3),add(a,sub(E,a),.8),5,HT):'')};
 o+=arm(-1,p.hl||X(p.hr),p.el||X(p.er),!p.hl)+arm(1,p.hr,p.er,1);return[o,p.hr,p.hl||X(p.hr)]}
function draw(x,t){const p=x.b?lerp(x.a,x.b,t):x.a,[fig,H,H2]=(p.s?front:side)(p,x.m||{});let bk='',ft='';
 for(const[k,...v]of x.g||[]){
  if(k=='rail')bk+=line([v[0],4],[v[0],G],4,RL);
  if(k=='post')bk+=line([v[0],4],[v[0],G],8,GR);
  if(k=='pad')bk+=line([v[0],v[1]],[v[2],v[3]],8,GR);
  if(k=='leg')bk+=line([v[0],v[1]],[v[2],v[3]],4,GR);
  if(k=='box')bk+=`<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${G-v[1]}" rx="2" fill="${GR}"/>`;
  if(k=='top')bk+=line([v[0],v[1]],[v[2],v[1]],5);
  if(k=='cable'){const q=v[2]?H2:H;(v[3]?(s=>bk+=s):(s=>ft+=s))(line(v,q,1.6,GR)+dot(v,6,GR)+dot(v,2.2,'var(--panel)')+dot(q,3.4,GR))}
  if(k=='bar')ft+=plate(p.bar||H,v[0]);
  if(k=='grip')ft+=line(add(H,[-v[0],0]),add(H,[v[0],0]),4);
  if(k=='db'){const z=v[0]+((v[1]??v[0])-v[0])*t;for(const q of H2?[H,H2]:[H])ft+=`<g transform="translate(${P(q)}) rotate(${n(z)})" fill="${GR}" stroke="var(--panel)" stroke-width="1"><rect x="-7" y="-2" width="14" height="4"/><rect x="-16" y="-7" width="10" height="14" rx="2"/><rect x="6" y="-7" width="10" height="14" rx="2"/></g>`}
  if(k=='dbo')ft+=dot(H,9,GR,'stroke="var(--panel)"')+dot(H,2.6,'var(--panel)');
  if(k=='mine'){const e=add(H,unit(sub(H,v)),22);bk+=line(v,e,4)+dot(v,5,GR);ft+=plate(e,13)}}
 return`<path d="M0 ${G+2}H200" stroke="${RL}" stroke-width="3"/>`+bk+fig+ft}
const svg=(x,t,c='')=>`<svg viewBox="${x.v||'0 0 200 194'}" role="img" aria-label="${x.n}${x.b?(t?', tư thế cuối':', tư thế đầu'):''}" class="${c}">${draw(x,t)}</svg>`;
/* ---------- chuyển động (chép từ trang-mau.html dòng 263) ---------- */
const wave=t=>{const c=t/3200%1,x=c<.5?c*2:2-c*2,y=Math.min(1,Math.max(0,x*1.25-.125));return y*y*(3-2*y)};
