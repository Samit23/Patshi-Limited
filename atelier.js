const palette={
 ox:['Oxblood','#79232C','#E29D38','#401D22','গাঢ় লাল'],
 nk:['River indigo','#253B59','#D89937','#173043','নীল'],
 te:['Peacock teal','#12545A','#DEA338','#173F43','ময়ূর নীল'],
 ru:['Terracotta','#A5412D','#D9A13D','#702E24','পোড়ামাটি'],
 ol:['Olive leaf','#51603A','#E4B252','#414829','জলপাই'],
 pl:['Mulberry','#653452','#DFAB6C','#492F47','তুঁত'],
 nv:['Midnight','#202C45','#DF9F38','#0E4146','মধ্যরাতের নীল'],
 sa:['Saffron','#B76514','#F1C579','#69391B','গেরুয়া'],
 gr:['Forest','#215447','#E0AC62','#143F33','বনানী'],
 rd:['Brick red','#8B3027','#F1CA8D','#642526','ইটলাল']
}

Object.assign(palette,{
  bal:['Baluchar','#C3A57F','#F8EED9','#795a30','বালুচর'],
  nil:['Nilpar','#F6F1E4','#1B344F','#1B344F','নীলপাড়'],
  pal:['Pallab','#7E937A','#EDEDDC','#43553a','পল্লব'],
  god:['Godhuli','#AE543C','#F8E9D3','#773622','গোধূলি']
});
function atelier(makeCanvas){
const pi=Math.PI,TAU=pi*2,{sin,cos,abs,max,min,floor,sqrt,hypot}=Math;
const plus=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),mix=(a,b,t)=>plus(mul(a,1-t),mul(b,t)),unit=a=>mul(a,1/(hypot(...a)||1)),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i)),clamp=(v,l=0,h=1)=>max(l,min(h,v));
function model(d,c){
let P=palette[d.colors[c]],ink=P[1],och=P[2],dark=P[3],sand='#dab07c',wheat='#e6c18e',shell='#c0935f',linen='#f1dbb8',brass='#d9a653',light='#fff1d6',leather='#985431',deep='#572621',parts=[],tags=[],layer=0;
const paint=(color,kind=0,texture=null)=>({color,kind,texture,r:parseInt(color.substr(1,2),16),g:parseInt(color.substr(3,2),16),b:parseInt(color.substr(5,2),16)});
let J=paint(sand,1),J2=paint(wheat,1),T=paint(ink,2),F=paint(dark,2),L=paint(linen,2),S=paint(shell,1),G=paint(brass,3),Y=paint(och,2),W=paint(light,2),A=paint(leather,2);
function print(w,h,bg,fn,k=1){let tmp=makeCanvas(w,h),b=tmp.getContext('2d');b.fillStyle=bg;b.fillRect(0,0,w,h);b.scale(w/1000,h/1000);fn(b);return paint(bg,k,{w,h,data:b.getImageData(0,0,w,h).data})}
function add(v,n,uv,tr,mat){parts.push({v:Float32Array.from(v),n:Float32Array.from(n),uv:Float32Array.from(uv),tr:Uint32Array.from(tr),mat,layer})}
function grid(n,m,fn,mat,uv=(u,v)=>[u,v],loop=false,loop2=false){
 let pts=[],ns=[],coords=[],tr=[],normals=[],k=n+1;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){let p=fn(i/n,j/m,i,j);pts.push(p);coords.push(...uv(i/n,j/m,p,i,j))}
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 let a=j*k+i,b=j*k+(i?i-1:loop?n-1:0),r=j*k+(i===n?(loop?1:n):i+1),t=(j?j-1:loop2?m-1:0)*k+i,bt=(j===m?(loop2?1:m):j+1)*k+i;
 let no=unit(cross(sub(pts[r],pts[b]),sub(pts[bt],pts[t])));ns.push(...no);
 if(i<n&&j<m)tr.push(a,a+1,a+k,a+k,a+1,a+k+1)
 }
 add(pts.flat(),ns,coords,tr,mat)
}
function rr(w,h,r,N=9){
 r=min(r,w/2-.001,h/2-.001);let arr=[];
 for(let t=0;t<4;t++){let x=(t===0||t===3?1:-1)*(w/2-r),y=(t<2?1:-1)*(h/2-r);
 for(let i=0;i<=N;i++){let a=(t+i/N)*pi*.5;arr.push([x+r*cos(a),y+r*sin(a)])}}
 return arr.concat([arr[0]])
}
function face(points,mat,axis=2,custom){
 let a=points.slice(0,-1),n=a.length,mid=mul(a.reduce(plus),1/n),both=[mid,...a],co=both.map(p=>[p[0],axis===2?-p[1]:p[2]]),bounds=limits(co),no=axis===2?[0,0,1]:[0,1,0];
 let uv=both.flatMap((p,i)=>custom?custom(p):co[i].map((e,j)=>(e-bounds[0][j])/(bounds[1][j]-bounds[0][j]||1)));
 add(both.flat(),both.flatMap(()=>no),uv,a.flatMap((p,i)=>[0,i+1,1+(i+1)%n]),mat)
}
function sides(a,b,mat,uv){const n=a.length-1;let lens=[0];for(let i=1;i<=n;i++)lens.push(lens[i-1]+hypot(...sub(a[i-1],a[i])));grid(n,1,(u,v,i,j)=>(j?b:a)[i],mat,uv||((u,v,p,i)=>[lens[i]/lens[n],1-v]),true)}
function solid(ctr,w,h,dep,r,mat,axis=2,ft=mat,bk=mat,bev=.10){
 let b=min(bev,dep*.43,r*.68),base=rr(w,h,r),inner=rr(w-2*b,h-2*b,r-b),ring=(c,t)=>c.map(([x,y])=>plus(ctr,axis===2?[x,y,t]:[x,t,y]));
 let p=ring(inner,dep/2),q=ring(inner,-dep/2),s=ring(base,dep/2-b),u=ring(base,-dep/2+b);
 face(p,ft,axis);face(q,bk,axis);sides(s,p,mat);sides(q,u,mat);sides(u,s,mat);return p
}
function tube(path,r,mat,n=8,round=false,scale=[1,1,1]){
 let t=[],prev,paths=path.length-1;
 for(let i=0;i<=paths;i++){
 let dir=unit(sub(path[i===paths?round?1:paths:i+1],path[i===0?round?paths-1:0:i-1]));let a=unit(cross(dir,prev||(abs(dir[1])<.85?[0,1,0]:[1,0,0]))),b=cross(a,dir);prev=b;t.push([a,b])
 }
 grid(paths,n,(u,v,i)=>{let a=v*TAU,R=typeof r==='number'?r:r(u);
 return plus(path[i],plus(mul(t[i][0],cos(a)*R),mul(t[i][1],sin(a)*R)).map((q,j)=>q*scale[j]))},mat,undefined,round,true)
}
function cord(path,r,mat,n=8){tube(path,r,mat,n,true)}
function ell(x,y,z,rx,ry,rz,mat,N=24){grid(N,12,(u,v)=>[x+rx*cos(u*TAU)*sin(pi*v),y+ry*cos(v*pi),z+rz*sin(u*TAU)*sin(v*pi)],mat,undefined,true)}
function stitches(path,r,mat,space=.48,ratio=.63){
 let sum=0,next=0;
 for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],dist=hypot(...sub(b,a));if(!dist)continue;
 while(next<sum+dist){let p=mix(a,b,(next-sum)/dist),q=mix(a,b,(next-sum+min(dist,space)*ratio)/dist);tube([p,q],r,mat,5);next+=space}sum+=dist}
}
const arch=(x,y,w,h,z,off=0)=>seq(50,t=>[x-w*.5*cos(t*pi),y+h*sin(t*pi),z+off*sin(pi*t)]);
function strip(line,width,thick,mat,gold=false){
 let a=[],b=[];for(let i=0;i<line.length;i++){let d=unit(sub(line[min(i+1,line.length-1)],line[max(0,i-1)]));let ortho=unit([-d[1],d[0],0]);a.push(plus(line[i],mul(ortho,width/2)));b.push(plus(line[i],mul(ortho,-width/2)))}
 let at=(l,s)=>l.map(p=>plus(p,[0,0,s*thick/2]));for(let s of [-1,1]){let A1=at(a,s),B1=at(b,s);grid(line.length-1,1,(_,v,i)=>v?A1[i]:B1[i],mat);if(gold)tube(at(line,s),width*.038,Y,6)}
 for(let l of [a,b])grid(l.length-1,1,(_,v,i)=>plus(l[i],[0,0,(v-.5)*thick]),mat)
}
function tab(x,y,z,w,h,mat,cr=true){solid([x,y,z],w,h,.16,.14,mat);
 let line=rr(w-.25,h-.25,.1,3).map(([a,b])=>[x+a,y+b,z+.095]);stitches(line,.021,L,.25,.62);
 if(cr)for(let s of [-1,1])stitches([[x-w*.38*s,y-h*.39,z+.095],[x+w*.38*s,y+h*.39,z+.095]],.022,L,.28,.65)}
function snap(x,y,z,r){ell(x,y,z,r,r,.18,G);cord(seq(32,t=>[x+cos(TAU*t)*r*.96,y+sin(TAU*t)*r*.96,z+.04]),.044,G)}
function ring(x,y,z,w,h){cord(rr(w,h,min(w,h)*.29).map(([u,v])=>[x+u,y+v,z]),.099,G)}
function pin(n,pt,delta){layer=n;tags[n]={pt,delta}}
let [lw,lh]=d.label.match(/[0-9]+/g).map(a=>Number(a)/10);
let stamp=print(600,168,d.i===4?deep:linen,b=>{b.scale(1000/1000,1000/1000);b.strokeStyle='#b59669';b.lineWidth=6;b.setLineDash([18,9]);b.strokeRect(13,53,974,894);b.setLineDash([]);b.fillStyle=d.i===4?light:'#702822';
 b.save();b.translate(100,188);b.scale(800/1818.62,624/368.70);b.translate(-140.69,-140.65);
 for(let path of ["M140.700 161.846L140.700 498.742L222.036 498.742L222.036 381.791L257.651 381.791C286.207 381.791 310.111 377.460 329.362 368.797C348.934 359.813 363.693 347.139 373.640 330.775C383.586 314.091 388.560 294.519 388.560 272.059C388.560 248.958 383.586 229.225 373.640 212.862C363.693 196.498 348.934 183.985 329.362 175.322C310.111 166.338 286.207 161.846 257.651 161.846L140.700 161.846ZM222.036 228.744L257.651 228.744C274.015 228.744 286.849 232.434 296.154 239.813C305.458 247.193 310.111 257.942 310.111 272.059C310.111 285.856 305.458 296.444 296.154 303.824C286.849 311.203 274.015 314.893 257.651 314.893L222.036 314.893L222.036 228.744Z", "M587.970 140.669L410.859 498.742L502.783 498.742L534.187 433.769L641.609 433.769L673.157 498.742L765.563 498.742L587.970 140.669ZM587.970 285.535L625.542 371.684L550.613 371.684L587.970 285.535Z", "M773.424 234.519L865.830 234.519L865.830 498.742L947.166 498.742L947.166 234.519L1040.054 234.519L1040.054 161.846L773.424 161.846L773.424 234.519Z", "M1154.278 380.347L1097.487 421.256C1105.187 437.299 1115.936 452.058 1129.733 465.534C1143.529 479.010 1159.733 489.758 1178.342 497.780C1197.272 505.480 1217.647 509.331 1239.465 509.331C1255.187 509.331 1270.427 506.924 1285.186 502.111C1300.267 497.619 1313.582 490.881 1325.133 481.898C1337.004 472.914 1346.309 461.844 1353.047 448.689C1360.106 435.213 1363.635 419.973 1363.635 402.967C1363.635 388.850 1361.389 376.337 1356.897 365.428C1352.405 354.519 1346.149 344.893 1338.127 336.551C1330.427 328.209 1321.443 321.150 1311.176 315.374C1300.908 309.278 1289.839 303.984 1277.967 299.492C1262.245 294.038 1248.770 288.904 1237.540 284.091C1226.631 279.278 1218.128 273.984 1212.032 268.209C1206.256 262.433 1203.369 255.696 1203.369 247.995C1203.369 240.615 1206.417 234.519 1212.513 229.706C1218.609 224.573 1227.433 222.006 1238.984 222.006C1247.646 222.006 1255.668 223.771 1263.047 227.300C1270.748 230.509 1277.646 235.161 1283.743 241.257C1290.160 247.033 1295.775 253.931 1300.587 261.952L1362.673 227.300C1356.897 215.749 1348.555 204.359 1337.646 193.129C1326.737 181.899 1312.940 172.594 1296.256 165.215C1279.892 157.835 1260.481 154.145 1238.021 154.145C1216.203 154.145 1196.310 157.996 1178.342 165.696C1160.695 173.076 1146.578 183.985 1135.989 198.423C1125.722 212.862 1120.588 230.027 1120.588 249.920C1120.588 266.605 1123.636 280.883 1129.733 292.754C1135.829 304.305 1143.529 314.251 1152.834 322.594C1162.139 330.615 1171.925 337.192 1182.192 342.326C1192.781 347.460 1202.085 351.470 1210.107 354.358C1226.470 360.454 1239.625 365.909 1249.572 370.722C1259.518 375.534 1266.737 380.668 1271.229 386.123C1275.721 391.256 1277.967 398.155 1277.967 406.818C1277.967 417.085 1274.117 425.267 1266.417 431.363C1258.716 437.138 1248.930 440.026 1237.058 440.026C1225.828 440.026 1215.080 437.620 1204.812 432.807C1194.866 427.994 1185.561 421.096 1176.898 412.112C1168.556 403.128 1161.016 392.540 1154.278 380.347Z", "M1458.127 161.846L1458.127 498.742L1539.463 498.742L1539.463 357.727L1684.329 357.727L1684.329 498.742L1765.665 498.742L1765.665 161.846L1684.329 161.846L1684.329 284.572L1539.463 284.572L1539.463 161.846L1458.127 161.846Z", "M1876.520 161.846L1876.520 498.742L1959.300 498.742L1959.300 161.846L1876.520 161.846Z"])b.fill(new Path2D(path),'evenodd');
 b.restore()},0)
function label(x,y,z,vertical=false){
 const l=vertical?lh:lw,h=vertical?lw:lh;
 solid([x,y,z],l,h,.046,.025,d.i===4?T:L);
 grid(1,1,(u,v)=>[x+(u-.5)*l,y+(.5-v)*h,z+.026],stamp,vertical?((u,v)=>[1-v,u]):undefined)
}
function well(x,y,z,w,h,dep,r,outer,inner=L,wall=.4,base=.3){
 let rim=(off,up)=>rr(w-off*2,dep-off*2,r-off).map(([a,b])=>[x+a,y+up,z+b]),a=rim(0,0),b=rim(0,h),e=rim(wall,h),f=rim(wall,base);
 sides(a,b,outer);sides(b,e,outer);sides(f,e,inner);face(f,inner,1);face(a,outer,1);return b
}
function endzip(path,r=.14){tube(path,r,T,8);stitches(path,r*1.13,G,r*1.52,.55)}
function patch(path,z,mat){let front=path.map(([x,y])=>[x,y,z]),back=path.map(([x,y])=>[x,y,z-.14]);face(front,mat);face(back,mat);sides(back,front,mat);cord(front,.09,mat)}
let angle=23,pitch=17;

if(d.i===3){
 angle=-23;pitch=17;
 let checked=print(1600,500,linen,b=>{b.fillStyle=ink;for(let i=0;i<40;i++){b.globalAlpha=.69;b.fillRect(i*50,0,25,1000);b.fillRect(0,i*840,1000,420)}},2);
 let lid=print(880,620,linen,b=>{b.fillStyle=ink;b.globalAlpha=.68;for(let i=0;i<14;i++){b.fillRect(i*158,0,79,1000);b.fillRect(0,i*238,1000,119)}},2);
 pin(2,[8,5,8],[0,0,0]);well(0,0,0,24,10,16,3.3,J,L,.42);
 for(let h of [.25,9.94])cord(rr(24,16,3.3).map(([x,z])=>[x,h,z]),.16,T);
 let pocket=solid([4.15,4.74,8.13],8.8,6.24,.24,.78,J);
 cord(pocket,.14,T);stitches([[-.05,7.1,8.27],[8.32,7.1,8.27]],.039,T,.32,.54);
 label(4.15,5.35,8.32);
 pin(3,[-2,14.9,7.2],[0,9.4,0]);well(0,.51,0,22.97,15.15,15,2.94,L,L,.28);
 layer=2;well(0,10,0,24,5.34,16,3.31,checked,L,.4);
 pin(1,[7.5,17.95,5],[0,12.2,0]);
 solid([0,16.78,0],24.06,16.03,2.44,3.35,checked,1,lid,L,.3);
 let contour=rr(24.13,16.1,3.4,16);
 for(let h of [15.34,15.92,17.76])cord(contour.map(([x,z])=>[x,h,z]),.16,T);
 let zip=contour.map(([x,z])=>[x,15.6,z]).filter(p=>p[2]>-7.95);endzip(zip,.175);
 tube([[-9.44,15.6,8],[-9.6,14.69,8.43]],.22,G);
 cord(seq(27,t=>[-9.6+.42*sin(TAU*t),13.01+1.63*cos(TAU*t),8.52]),.15,Y);
 pin(0,[-4,24,5],[0,16,0]);
 for(let s of [-1,1]){
 tube(arch(0,16.33,10.35,9.7,8*s,-3*s),.84,T,14);
 for(let x of [-5.17,5.17])tab(x,14.72,s*8.21,2.26,3.54,T)}
}
if(d.i===4||d.i===5){
 const diamond=d.i===5;angle=22;pitch=16;
 pin(diamond?2:1,[-13,diamond?7:21,diamond?1.85:-1.23],[0,0,0]);
 solid([0,13.2,-1.53],35.2,26.4,.6,1.72,T,2,diamond?T:L,T);
 let loop=(z)=>rr(34.8,26.12,1.5).map(([x,y])=>[x,y+13.2,z]);let band=loop(-1.51);for(let i=1;i<band.length;i++){if(band[i][1]>25.96&&band[i-1][1]>25.96)continue;let pair=[band[i-1],band[i]];grid(1,1,(u,v,j)=>[pair[j][0],pair[j][1],-1.51+3.02*v],T)}
 let mat=diamond?print(1150,660,sand,b=>{
 b.fillStyle=och;b.fillRect(0,391,1000,19);
 for(let i=0;i<5;i++)for(let a=-8;a<=8;a++)for(let t=-8;t<=8;t++){
 let v=abs(a)+abs(t);if(v>8)continue;
 b.fillStyle=v>=8?linen:v>=6?'#8998a0':v>1?ink:linen;b.fillRect(i*250+a*12.8,400+t*22,13.7,23)}
 }):J;
 if(!diamond)pin(2,[6,21,1.81],[0,0,9]);else layer=2;
 solid([0,13.2,1.51],35.2,26.4,.61,1.7,T,2,T,L);
 layer=diamond?2:1;cord(loop(-1.81),.131,T);layer=2;cord(loop(1.81),.131,T);
 if(!diamond){
 pin(0,[-13,26.42,0],[0,4.6,2]);
 let zp=[[-17.55,21,0],[-17.55,24.4,0],...seq(16,t=>[-15.55-2*cos(.5*pi*t),24.4+2*sin(.5*pi*t),0]),[15.55,26.4,0],...seq(16,t=>[15.55+2*sin(pi*t*.5),24.4+2*cos(pi*t*.5),0]),[17.55,21,0]];
 endzip(zp,.236);tube([[-17.42,24.8,0],[-18.18,23.52,.1]],.22,G);strip([[-18.21,23.5,.1],[-18.8,20.17,.63]],.82,.22,A);
 pin(3,[11,10,2.1],[0,0,19]);
 let diag=seq(70,t=>[-17.32+t*34.64,9.43+13.96*t+1.07*sin(Math.PI*t)]),shape=[...diag,[17.32,1.57],...seq(9,t=>[15.85+1.47*cos(t*pi/2),1.57-1.35*sin(t*pi/2)]),...seq(9,t=>[-15.85-1.47*sin(t*pi/2),1.57-1.35*cos(t*pi/2)]),diag[0]];
 patch(shape,2.03,J);for(let i=0;i<3;i++)stitches(diag.map(([x,y])=>[x,y-.33-i*.54,2.115]),.065,W,.79,.73);
 label(13.4,3.25,2.09);
 // Dhaal's detachable handle and its two brass swivel clips.
 layer=1;
 for(let x of [-8.9,8.9]){
  tab(x,25.7,-1.95,1.56,2.34,T);
  ring(x,27.3,-1.94,2.08,1.7)
 }
 pin(4,[0,36,-1.9],[0,14,-1.8]);
 for(let x of [-8.9,8.9]){
  cord(seq(24,t=>[x+.55*sin(t*TAU),28.56+.86*cos(t*TAU),-1.95+.25*cos(t*TAU)]),.155,G);
  tube([[x,29.29,-1.84],[x,30.29,-1.75]],.35,G);
  tube([[x,30,-1.75],[x,30.61,-1.75]],.81,G,16)
 }
 tube(arch(0,30.56,17.8,6.44,-1.75,1.01),.83,T,16);
 stitches(arch(0,30.56,17.8,6.44,-.91,1.01),.035,Y,.34,.64);
 }else{
 label(14.1,2.14,1.88);
 pin(0,[-10,24,2.3],[0,9,7.4]);
 let path=[[-17.4,26.35],[17.4,26.35],[17.4,18.1],...seq(68,t=>[17.4*cos(t*pi),18.1-5.63*sin(t*pi)]),[-17.4,26.35]];
 let front=path.map(([x,y])=>[x,y,2.35]),back=path.map(([x,y])=>[x,y,1.97]);
 face(front,mat);face(back,J);sides(back,front,T);cord(front,.21,T);solid([0,26.26,.16],34.65,4,.46,.35,J,1);
 pin(1,[8.55,20.74,2.5],[0,9,7.4]);
 pin(3,[0,11.6,2.95],[0,9,11.9]);
 tab(0,13.74,2.58,2.29,6.22,A,false);snap(0,11.89,2.77,.69);layer=2;snap(0,11.89,1.87,.58)
 }
}

if(d.i===6){
 pitch=37;angle=-17;
 const lily=print(1320,940,sand,b=>{
 b.lineCap='round';b.strokeStyle=ink;b.lineWidth=11;
 for(let [x,y,u,v] of [[270,386,580,850],[733,693,516,680],[676,468,490,812]]){b.beginPath();b.moveTo(427,1010);b.quadraticCurveTo(u,v,x,y);b.stroke()}
 for(let [x,y,r,a] of [[255,427,192,.45],[786,695,137,2.8]]){
 b.save();b.translate(x,y);b.scale(1,1.15);b.beginPath();b.moveTo(0,0);b.arc(0,0,r,a+.15,a+TAU-.15);b.closePath();b.fillStyle=ink;b.fill();
 for(let i=0;i<170;i++){let q=a+.16+(TAU-.32)*i/169;b.strokeStyle=i%17===0?'#dda969':i%2?'#ffffff1f':'#13060822';b.lineWidth=i%17===0?2.1:1.43;b.beginPath();b.moveTo(0,0);b.lineTo(cos(q)*r*.96,sin(q)*r*.96);b.stroke()} b.restore()}
 function petal(x,y,w,len,a,col){
 b.save();b.translate(x,y);b.scale(1,1.4);b.rotate(a);
 b.beginPath();b.moveTo(0,0);b.bezierCurveTo(-w*.95,-len*.28,-w*.48,-len*.68,0,-len);b.bezierCurveTo(w*.45,-len*.66,w*.84,-len*.27,0,0);
 b.closePath();b.shadowColor='#51251277';b.shadowBlur=13;b.shadowOffsetY=9;b.fillStyle=col;b.fill();b.shadowColor='transparent';b.clip();
 for(let i=-100;i<=100;i++){b.lineWidth=1.5;b.strokeStyle=i%3===0?'#8d4a1b42':i%3===1?'#fffced90':'#fff4cc24';b.beginPath();b.moveTo(i*1.28,0);b.quadraticCurveTo(i*2.6,-.55*len,i*.54,-len);b.stroke()}
 b.restore()}
 for(let i=-3;i<=3;i++)petal(657,505,81,263-abs(i)*8,i*.41,'#efd9ae');
 for(let i=-4;i<=4;i++)petal(657,505,16,115-abs(i)*6,i*.16,och);
 for(let i=-2;i<=2;i++)petal(657,513,73,155+abs(i)*22,(i>0?1:-1)*(.65+abs(i)*.37),'#ffedc6');
 for(let i of [-1,1])petal(657,513,62,140,i*1.97,'#f5dcb3')
 });
 pin(2,[-6,2.33,6.5],[0,0,0]);
 well(0,0,0,18,4.83,13,3.25,J,L,.54);
 cord(rr(17.88,12.9,3.2).map(([x,z])=>[x,4.88,z]),.16,T);
 label(5.05,2.07,6.55);
 pin(3,[-3,4.19,2.7],[0,5.3,0]);
 well(0,.43,0,16.8,4.19,11.8,2.73,T,L,.37,1.03);
 solid([0,1.51,0],16.13,11.13,.5,2.49,L,1);
 pin(0,[-4,7,-1],[0,12.16,0]);
 solid([0,5.99,0],18,13,2.04,3.26,J,1,lily,L,.235);
 cord(rr(17.64,12.65,3.12).map(([x,z])=>[x,6.98,z]),.068,J2);
 pin(1,[0,4.49,6.77],[0,11.72,1.3]);
 solid([0,4.48,6.62],1.57,1.68,.22,.48,G);layer=2;solid([0,4.13,6.555],1.41,1,.1,.15,G);
 solid([0,4.62,-6.57],8.5,1.47,.16,.19,T);
}
// Classic dining pieces. Coordinates are in cm. Artwork is drawn in mm.
if(d.i===9||d.i===10){
 const isMat=d.i===10, trim=c===1?och:ink, tape=paint(trim,2),fabric=paint(ink,2),
 textile=print(isMat?940:2745,isMat?940:450,ink,b=>{
  b.scale(1000/(isMat?360:1830),1000/(isMat?360:300));
  b.fillStyle=b.strokeStyle=och;
  if(c===2) {
    const mx=isMat?180:915,my=isMat?180:150;
    for(let x=mx-40*Math.floor(mx/40);x<mx*2;x+=40)b.fillRect(x-1,0,2,my*2);
    for(let y=my-40*Math.floor(my/40);y<my*2;y+=40)b.fillRect(0,y-1,mx*2,2);
  } else if(isMat){
    function circle(r,w){b.beginPath();b.arc(180,180,r,0,TAU);b.lineWidth=w;w?b.stroke():b.fill()}
    if(c===0){circle(103,0);circle(114,4)}
    if(c===1){circle(156,3);circle(173,14)}
    if(c===3){circle(154,10);circle(168.5,3)}
  } else {
    if(c===0){for(let [y,h] of [[98,104],[86,4],[210,4]])b.fillRect(0,y,1830,h)}
    if(c===1){for(let [u,l] of [[7,14],[24,3]]){b.lineWidth=l;b.strokeRect(u,u,1830-2*u,300-2*u)}}
    if(c===3){for(let s of [35,54]){let u=s===35?10:3;b.fillRect(s,0,u,300);b.fillRect(1830-s-u,0,u,300)}}
  }
 },2);
 if(isMat){
   pitch=54;angle=-12;
   pin(0,[0,0,0],[0,0,0]);
   solid([0,.08,0],35.9,35.9,.16,17.94,L,1,L,L,.03);
   pin(1,[0,.24,0],[0,7,0]);
   solid([0,.24,0],35.94,35.94,.15,17.96,fabric,1,textile,fabric,.03);
   pin(2,[17.85,.24,0],[0,11,0]);
   const orbit=(r,h)=>seq(120,t=>[r*cos(t*TAU),h,r*sin(t*TAU)]);
   sides(orbit(17.4,.36),orbit(17.9,.36),tape);
   sides(orbit(17.4,-.04),orbit(17.9,-.04),tape);
   cord(orbit(17.9,.16),.20,tape);
   pin(3,[0,.4,13.35],[0,9,3]);
   solid([0,.36,13.35],lw,lh,.065,.045,L,1,stamp,L,.01)
 } else {
   angle=-32; pitch=38;
   const curve=t=>{
    let s=t<0?-1:1,h=abs(t),a=min(pi/2,max(0,(h-63)/4));
    return [s*(min(h,63)+4*sin(a)),24-4*(1-cos(a))-max(0,h-63-2*pi),0]
   };
   const pt=(x,z)=>{let p=curve(x);p[2]=z;return p};
   pin(0,[0,24,0],[0,0,0]);
   const piece=(from,to)=>{
    let seg=140,point=(u,v,delta)=>{
      let x=183*(u-.5),z=from+(to-from)*v,p=pt(x,z),a=Math.sign(x)*min(pi/2,max(0,(abs(x)-63)/4));
      return plus(p,[delta*sin(a),delta*cos(a),0])
    };
    grid(seg,1,(u,v)=>point(u,v,.095),textile,(u,v,p)=>[u,(p[2]+15)/30]);
    grid(seg,1,(u,v)=>point(u,v,-.095),fabric);
    for(let side of [0,1])grid(seg,1,(u,v)=>point(u,side,(v-.5)*.19),tape)
   };
   piece(-14.4,14.4);
   pin(1,[0,24,14.8],[0,7,6]);piece(14.4,15);
   pin(2,[0,24,-14.8],[0,7,-6]);piece(-15,-14.4);
   pin(3,[67,2,0],[0,-10,0]);
   for(let side of [-1,1]){
     const [x,y]=curve(side*91.5);
     solid([x,y,0],.26,.24,30,.09,tape);
     if(c===0||c===3)for(let i=0;i<98;i++){
       let z=-14.85+.306*i;
       tube([[x,y,z],[x+.13*sin(i),y-2.6,z],[x+.28*sin(i),y-4.5+.16*cos(i),z+.09*sin(i)]],.148,i%4?tape:fabric,5)
     }
   }
   pin(4,[67,3,0],[13,0,0]);
   grid(1,1,(u,v)=>[67.13,curve(91.5)[1]+1.7+(.5-v)*lh,(.5-u)*lw],stamp)
 }
}

let b=limits(parts.flatMap(s=>{let p=s.v,lo=[1e5,1e5,1e5],hi=[-1e5,-1e5,-1e5];for(let i=0;i<p.length;i++) {let j=i%3;lo[j]=min(lo[j],p[i]);hi[j]=max(hi[j],p[i])}return [lo,hi]}));
return {parts,tags,b,angle,pitch,d,c}
}
function limits(a){let low=[...a[0]],high=[...a[0]];for(let e of a)for(let i=0;i<low.length;i++){low[i]=min(low[i],e[i]);high[i]=max(high[i],e[i])}return [low,high]}

// Orthographic rendering with a depth buffer. A coarser weave is applied to jute than to cotton.
function draw(canvas,M,yaw=22,tilt=15,exp=0,zoom=1,quick=false,margin=.86){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,im=ctx.createImageData(w,h),buf=im.data,depth=new Float32Array(w*h).fill(-1e6);
 let a=yaw*pi/180,b=tilt*pi/180,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
 const trans=(x,y,z)=>[ca*x-sa*z,sb*(sa*x+ca*z)-cb*y,sb*y+cb*(sa*x+ca*z)];
 let open=exp===-1;
 if(open)exp=0;
 let lo=1e5,hi=-1e5,top=1e5,bot=-1e5,shifts=M.tags.map((t,i)=>{
 if(open){
 let k=M.d.i;
 if(k===7&&i===0)return trans(16.2,-7.8,-1);
 if(k===6&&i<2)return trans(0,4.5,-8);
 if(k===1&&(i===1||i===3))return trans(0,11,-7);
 if(k===2&&i===1)return trans(0,2,-5);
 if(k===3&&i===1)return trans(0,12.9,-18.7);
 if(k===4&&i===0)return trans(0,3.5,-1);
 if(k===4&&i===2)return trans(0,0,7);
 if(k===4&&i===3)return trans(0,0,7);
 if(k===5&&(i===0||i===3||i===1))return trans(0,13,-5)
 }
 const f=clamp((exp-(i%4)*.065)/.805);return trans(...mul(t.delta,f*f*(3-2*f)))
 });
 for(let obj of M.parts){let {v,n,layer}=obj;
 let out=obj.out||(obj.out=new Float32Array(v.length)),lit=obj.lit||(obj.lit=new Float32Array(v.length/3)),[dx,dy,dz]=shifts[layer],metal=obj.mat.kind===3;
 for(let i=0,j=0;i<v.length;i+=3,j++){
 let x=v[i],y=v[i+1],z=v[i+2],u=ca*x-sa*z+dx,vv=sb*(sa*x+ca*z)-cb*y+dy;
 out[i]=u;out[i+1]=vv;out[i+2]=sb*y+cb*(sa*x+ca*z)+dz;
 lo=min(lo,u);hi=max(hi,u);top=min(top,vv);bot=max(bot,vv);
 x=n[i];y=n[i+1];z=n[i+2];let nx=ca*x-sa*z,ny=cb*y-sb*(sa*x+ca*z),nz=sb*y+cb*(sa*x+ca*z);
 if(nz<0){nx=-nx;ny=-ny;nz=-nz}
 let diff=-nx*.46+ny*.66+nz*.57;
 let fres=(1-nz)**3;
 let lum=.694+.43*max(-.37,diff)+.075*ny+.10*fres+.044*nz;
 if(metal)lum=.49+.55*max(-.25,diff)+.55*max(0,-nx*.24+ny*.38+nz*.89)**10+.14*sin(ny*8)+.45*fres;
 lit[j]=lum;
 }}
 let [mn,mx]=M.b,full=max(...sub(mx,mn)),sx=(lo+hi)/2,sy=(top+bot)/2;
 let scale=margin*zoom*min(w/max((hi-lo),full*.61),h/max(bot-top,full*.57));
 const ox=w*.5-sx*scale,oy=h*.493-sy*scale;
 let pins=M.tags.map((tag,i)=>{let [x,y]=plus(trans(...tag.pt),shifts[i]);return [ox+x*scale,oy+y*scale]});
 let edge=clamp(1-abs(tilt)/85),baseX=(lo+hi)*.5*scale+ox,baseY=bot*scale+oy;
 if(edge>.02){
 let aw=max((hi-lo)*scale*.53,24),ah=max(8,min(h*.095,(bot-top)*scale*.066));
 for(let y=max(floor(baseY-ah*3),0);y<min(h,baseY+ah*3);y++)for(let x=0;x<w;x++){
 let xx=(x-baseX)/aw,yy=(y-baseY)/ah,k=(y*w+x)*4;
 let op=(34*Math.exp(-1.95*xx*xx-.61*yy*yy)+64*Math.exp(-2.4*xx*xx-4.8*yy*yy))*edge;buf[k]=83;buf[k+1]=46;buf[k+2]=28;buf[k+3]=op*(1-exp*.67)
 }}
 let kinds=new Uint8Array(w*h);
 for(let obj of M.parts){
 let {out:v,tr,uv,lit,mat}=obj,{r,g,b:blue,texture:tx,kind}=mat;
 for(let t=0;t<tr.length;t+=3){
 let p=tr[t],q=tr[t+1],s=tr[t+2],i=p*3,j=q*3,k=s*3;
 let ax=v[i]*scale+ox,ay=v[i+1]*scale+oy,bx=v[j]*scale+ox,by=v[j+1]*scale+oy,cx=v[k]*scale+ox,cy=v[k+1]*scale+oy;
 let st=max(0,Math.ceil(min(ax,bx,cx))),ed=min(w-1,floor(max(ax,bx,cx))),yt=max(0,Math.ceil(min(ay,by,cy))),yb=min(h-1,floor(max(ay,by,cy)));
 if(ed<st||yb<yt)continue;
 let x1=bx-ax,x2=cx-ax,y1=by-ay,y2=cy-ay,det=x1*y2-x2*y1;if(abs(det)<.00001)continue;
 let ux=y2/det,uy=-x2/det,vx=-y1/det,vy=x1/det;
 let z0=v[i+2],z1=v[j+2]-z0,z2=v[k+2]-z0,l0=lit[p],l1=lit[q]-l0,l2=lit[s]-l0;
 let u0=uv[2*p],u1=uv[2*q]-u0,u2=uv[2*s]-u0,v0=uv[2*p+1],v1=uv[2*q+1]-v0,v2=uv[2*s+1]-v0;
 for(let y=yt;y<=yb;y++){
 let f=(st-ax)*ux+(y-ay)*uy,e=(st-ax)*vx+(y-ay)*vy;
 for(let x=st,m=y*w+x;x<=ed;x++,m++,f+=ux,e+=vx){
 if(f<-.00002||e<-.00002||f+e>1.00002)continue;
 let z=z0+z1*f+z2*e;if(z<depth[m])continue;
 depth[m]=z;let n=m*4,lum=l0+l1*f+l2*e;
 if(tx){let U=min(tx.w-1,max(0,floor((u0+u1*f+u2*e)*tx.w))),V=min(tx.h-1,max(0,floor((v0+v1*f+v2*e)*tx.h))),a=(U+V*tx.w)*4;
 r=tx.data[a];g=tx.data[a+1];blue=tx.data[a+2]}
 buf[n]=r*lum;buf[n+1]=g*lum;buf[n+2]=blue*lum;buf[n+3]=255;kinds[m]=kind;
 }
 }
 }}
 // Contact shading and thread grain are screen-space detail, independent of the fabric artwork.
 let ao=quick?[]:[...Array.from({length:14},(_,i)=>{let a=2.4*i,r=(.003+.029*(i/14)**1.75)*min(w,h);return [Math.round(cos(a)*r)+w*Math.round(sin(a)*r),r/scale]})];
 let warp=max(2.53,min(6.5,scale*.13)),noise=new Float32Array(4096);
 for(let t=0;t<4096;t++)noise[t]=sin(t*773.661)*.5;
 let warpX=Float32Array.from({length:w},(_,i)=>cos(TAU*i/warp+noise[i&4095]*.43)),weft=Float32Array.from({length:h},(_,i)=>sin(TAU*i/(warp*1.083)+noise[i&4095]*.52));
 for(let m=0;m<w*h;m++){
 let z=depth[m];if(z< -5e5)continue;
 let n=m*4,k=kinds[m],x=m%w,y=(m/w)|0,shade=0;
 for(let t=0;t<ao.length;t++){let u=ao[t],dz=depth[m+u[0]]-z;if(dz>u[1]*.25)shade+=min(1,(dz/u[1]-.25)*.83)*min(1,full*.16/dz)}
 let grain=noise[(x*181+y*31+x*y*3)&4095],thread=k===1?(.059*warpX[x]+.064*weft[y]+.069*warpX[x]*weft[y]+grain*.20+.048*noise[(x*7)&4095]+.04*noise[y&4095]):k===2?.105*grain+.035*sin(x*2-y*1.96):.021*grain;
 let light=1+thread-.027*shade;
 buf[n]*=light;buf[n+1]*=light;buf[n+2]*=light
 }
 ctx.putImageData(im,0,0);return pins;
}
return {model,draw}
}
