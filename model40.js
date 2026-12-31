// Orthographic 3D ellipsoids, per-fragment depth and normal shading
function kitten(){
 const el=document.createElement('canvas');el.width=el.height=640
 const gl=el.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,antialias:true})
 if(!gl)return null
 const prog=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,`#version 300 es
 uniform vec3 pos,rad;out vec2 uv;
 void main(){uv=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=vec4(pos.xy+uv*rad.xy,0.,1.);}`],[gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec2 uv;uniform vec3 pos,rad,col;out vec4 o;
 void main(){float z=1.-dot(uv,uv);if(z<0.)discard;z=sqrt(z);vec3 n=normalize(vec3(uv,z)/rad);
 gl_FragDepth=.5-.47*(pos.z+z*rad.z);
 float l=dot(n,normalize(vec3(-.62,.9,.72)));o=vec4(col*(.79+.31*l)+vec3(1.,.84,.6)*(.11*pow(max(l,0.),10.)+.2*pow(1.-z,3.)),1.);}`]]){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(prog,sh)}
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
 const [pos,rad,col]=['pos','rad','col'].map(x=>gl.getUniformLocation(prog,x))
 return (t,a,fur,jaw)=>{
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 const yaw=Math.sin(t*2)*(a===1?.61:.24),co=Math.cos(yaw),si=Math.sin(yaw),tilt=.075*Math.sin(t*3),F=fur.slice(1),W='fff0cd',K='271835',P='ff8990'
 function b(x,y,z,u,c,v=u,d=u,head=false){
 if(head){let tx=x;x=x*co+z*si;z=z*co-tx*si;y+=x*tilt+.024*Math.sin(t*4)}
 gl.uniform3f(pos,x,y,z);gl.uniform3f(rad,u,v,d);let n=parseInt(c,16);gl.uniform3f(col,(n>>16)/255,((n>>8)&255)/255,(n&255)/255);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 function h(x,y,z,u,c,v=u,d=u){b(x,y,z,u,c,v,d,true)}
 for(let i=0;i<19;i++){let q=i/18;b(-.2-.51*Math.sin(q*2.1)+.09*q*Math.sin(5*t),-.7+.59*q,-.24,.086,i>15?W:i%7<3?'b75227':F)}
 b(0,-.46,0,.39,F,.43,.34);b(0,-.49,.18,.29,W,.33,.22)
 b(0,-.205,0,.36,'ef3745',.13,.37);b(0,-.292,.409,.086,'ffcc33')
 h(0,.235,0,.627,F,.502,.5)
 let blink=Math.min(1,.08+Math.abs((t+.35)%3-1.5)*11)
 for(let k of [-1,1]){
 b(.265*k,-.824,.15,.174,W,.118,.216)
 let up=a===2&&k===1?.85+.13*Math.sin(t*10):a===3?.95:.13+.1*Math.sin(t*5+k)
 for(let j=0;j<=8;j++){let q=j/8;b(k*(.28+.21*q+.1*q*up),-.37+q*(up*.68-.21),.19+q*.15,.112,j>6?W:F)}
 for(let j=0;j<16;j++){let q=j/16;h(k*(.377+.109*q),.507+.395*q,0,.215-.17*q,F);if(j<14)h(k*(.377+.109*q),.513+.36*q,.104-.056*q,.144-.12*q,P)}
 h(.229*k,.262,.445,.145,'593329',.171*blink,.074)
 h(.229*k,.262,.486,.127,K,.151*blink,.061)
 if(blink>.5){h(.229*k-.036,.317,.544,.04,'ffffff');h(.229*k+.043,.24,.546,.016,W)}
 h(.37*k,.1,.396,.078,P,.04,.044)
 h(.082*k,.107,.493,.112,W,.079,.068)
 for(let j=0;j<3;j++)h(.505*k,.18+.075*j,.288,.073,'b95224',.021,.036)
 b(k*.31,-.84,.327,.04,W)
 }
 for(let i=-1;i<2;i++)h(i*.132,.604,.31,.042,'b95523',.115,.056)
 h(0,.157,.56,.058,'633038',.038,.034);h(0,.028-jaw*.03,.46,.087,K,.028+.066*jaw,.044)
 if(jaw>.35)h(0,-.008-jaw*.036,.496,.053,P,.026,.02)
 return el}
}
