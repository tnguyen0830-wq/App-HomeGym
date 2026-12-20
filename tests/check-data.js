// So khớp dữ liệu và hình vẽ của app với trang-mau.html
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const tpl=fs.readFileSync(path.join(root,'trang-mau.html'),'utf8');
const script=tpl.slice(tpl.indexOf('<script>{')+9,tpl.indexOf('/* ---------- dựng trang'));
const a=vm.createContext({document:{querySelector:()=>null}});vm.runInContext(script+';this.R={E,D,W,C,draw};',a);
const b=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'js/figure.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'js/data.js'),'utf8').replace(/if\(typeof module[^\n]*/,'')+';this.R={E,D,W,C,draw,META};',b);
const A=a.R,B=b.R;let bad=0;const eq=(x,y,m)=>{if(x!==y){bad++;console.log('KHÁC:',m)}};
eq(JSON.stringify(A.E),JSON.stringify(B.E),'E');eq(JSON.stringify(A.D),JSON.stringify(B.D),'D');
eq(JSON.stringify(A.W),JSON.stringify(B.W),'W');eq(JSON.stringify(A.C),JSON.stringify(B.C),'C');
const keys=Object.keys(B.E);eq(keys.length,30,'số bài = '+keys.length);
for(const k of keys){if(!B.META[k]){bad++;console.log('thiếu META',k)}
 for(const t of [0,.37,1])eq(A.draw(A.E[k],t),B.draw(B.E[k],t),'hình '+k+' t='+t)}
for(const x of [...A.W,...A.C].map((x,i)=>[x,[...B.W,...B.C][i]]))for(const t of[0,1])eq(A.draw(x[0],t),B.draw(x[1],t),'hình '+x[0].n);
console.log(bad?`${bad} chỗ khác`:`Khớp: ${keys.length} bài, ${B.W.length} khởi động, ${B.C.length} giãn cơ, hình giống hệt file mẫu.`);process.exit(bad?1:0);
