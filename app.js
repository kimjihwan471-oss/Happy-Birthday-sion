/* ---------- ocean (하늘 없이 바다만 전체 화면) ---------- */
const cv=document.getElementById("sea"),ctx=cv.getContext("2d");
let W=0,H=0;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener("resize",size);size();
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const FAR=[24,104,140],MID=[10,150,160],NEAR=[22,196,168];
const N=30,TAU=Math.PI*2;
function frame(ms){
  const t=ms*0.001,hz=0,sx=W*0.72;
  ctx.fillStyle=`rgb(${FAR.join(",")})`;ctx.fillRect(0,0,W,H);
  for(let i=0;i<N;i++){
    const tt=(i+1)/N,base=hz+(H-hz)*Math.pow(tt,1.75);
    const amp=1+30*Math.pow(tt,1.7),wl=70+360*tt,sp=0.55+1.1*tt;
    const col=tt<.5?mix(FAR,MID,tt*2):mix(MID,NEAR,(tt-.5)*2);
    const yAt=x=>base+amp*(.6*Math.sin(x/wl*TAU+t*sp+i*1.7)+.3*Math.sin(x/(wl*.55)*TAU-t*sp*1.3+i*.9)+.1*Math.sin(x/(wl*2.3)*TAU+t*sp*.7+i));
    ctx.beginPath();ctx.moveTo(0,H+2);
    const step=Math.max(5,8*tt+4);
    for(let x=0;x<=W+step;x+=step)ctx.lineTo(x,yAt(x));
    ctx.lineTo(W+step,H+2);ctx.closePath();
    const lg=ctx.createLinearGradient(0,base-amp,0,base+(H-hz)/N*3);
    const c1=`rgb(${col.map(Math.round).join(",")})`;
    const lit=mix(col,[200,245,238],.35);
    lg.addColorStop(0,`rgb(${lit.map(Math.round).join(",")})`);lg.addColorStop(.35,c1);lg.addColorStop(1,c1);
    ctx.fillStyle=lg;ctx.fill();
    ctx.lineWidth=.8+2.2*tt;ctx.strokeStyle=`rgba(255,255,255,${.05+.38*tt*tt})`;
    ctx.beginPath();
    for(let x=0;x<=W+step;x+=step){const y=yAt(x);x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.stroke();
    if(i%2===0){
      ctx.fillStyle="#fffbe6";
      for(let k=0;k<7;k++){
        const f=Math.sin(t*2.6+k*2.1+i*1.3);
        if(f<.25)continue;
        const gx=sx+(Math.sin(k*12.9+i*4.1)*(50+260*tt)),gy=yAt(gx);
        ctx.globalAlpha=.55*f*(1-tt*.4);
        ctx.fillRect(gx,gy-1,6+34*tt,1+1.6*tt);
      }
      ctx.globalAlpha=1;
    }
  }
  for(let k=0;k<5;k++){
    const wt=4+k*6,wb=H*(.18+k*.1);
    const rg=ctx.createLinearGradient(0,hz,0,H);
    rg.addColorStop(0,"rgba(255,246,214,.16)");rg.addColorStop(1,"rgba(255,246,214,.03)");
    ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(sx-wt,hz);ctx.lineTo(sx+wt,hz);ctx.lineTo(sx+wb,H);ctx.lineTo(sx-wb,H);ctx.closePath();ctx.fill();
  }
  const g=ctx.createLinearGradient(0,H*.62,0,H);
  g.addColorStop(0,"rgba(0,50,70,0)");g.addColorStop(1,"rgba(0,50,70,.28)");
  ctx.fillStyle=g;ctx.fillRect(0,H*.62,W,H*.38);
}
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
if(still)frame(3000);else{const loop=ms=>{frame(ms);requestAnimationFrame(loop)};requestAnimationFrame(loop)}

/* ---------- rolling paper ---------- */
const $=id=>document.getElementById(id);
const status=t=>{$("status").textContent=t};
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date());
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const COLORS=["#fbf7ee","#efe6d4","#e3f1ee","#e4ecf4"];
let me={name:"",day:today()};
try{const s=JSON.parse(localStorage.getItem("rp-me")||"null");if(s&&s.name)me.name=String(s.name).slice(0,20)}catch(e){}
$("i-name").value=me.name;$("i-day").value=me.day;
function enter(){
  const n=$("i-name").value.trim(),d=$("i-day").value||today();
  if(!n){$("i-name").focus();$("i-err").textContent="이름을 입력해 주세요";return}
  me={name:n,day:d};
  try{localStorage.setItem("rp-me",JSON.stringify({name:n}))}catch(e){}
  $("who").textContent=n+" · "+d.replace(/-/g,".");
  $("i-err").textContent="";$("intro").hidden=true;$("main").hidden=false;scrollTo(0,0);
}
$("i-form").addEventListener("submit",e=>{e.preventDefault();enter()});
$("edit").onclick=()=>{$("main").hidden=true;$("intro").hidden=false};
function render(list){
  const b=$("board");b.textContent="";
  list.forEach(n=>{
    const d=document.createElement("div");d.className="note";d.style.background=n.color||COLORS[0];
    const p=document.createElement("p");p.textContent=n.text||"";
    const w=document.createElement("b");w.textContent="— "+(n.name||"익명")+(n.day?" · "+String(n.day).replace(/-/g,"."):"");
    d.append(p,w);
    b.appendChild(d);
  });
  status(list.length?"":"첫 번째 축하 메시지를 남겨보세요");
}

/* ---------- Firebase (Firestore) · 설정은 config.js ---------- */
(function(){
  const cfg=window.FIREBASE_CONFIG;
  const ready=window.firebase&&cfg&&cfg.projectId&&cfg.apiKey&&!/내프로젝트|YOUR_|여기/.test(cfg.projectId)&&!String(cfg.apiKey).includes("...");
  if(!ready){status("config.js의 FIREBASE_CONFIG를 먼저 채워주세요.");$("send").disabled=true;return}
  firebase.initializeApp(cfg);
  const col=firebase.firestore().collection("birthdayMessages");
  col.orderBy("createdAt","asc").onSnapshot(snap=>{
    render(snap.docs.map(d=>{
      const v=d.data(),t=v.createdAt&&v.createdAt.toDate?v.createdAt.toDate():new Date();
      return{name:v.name,text:v.content,day:ymd(t),color:COLORS[hue(d.id)%COLORS.length]};
    }));
  },e=>status("불러오지 못했어요 ("+(e.code||"오류")+")"));
  $("f").addEventListener("submit",async e=>{
    e.preventDefault();
    const content=$("msg").value.trim();
    if(!content)return;
    $("send").disabled=true;
    try{
      await col.add({name:me.name,content,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
      $("msg").value="";
    }catch(err){status("저장하지 못했어요 ("+(err.code||"오류")+")")}
    $("send").disabled=false;
  });
})();
