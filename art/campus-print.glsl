// Campus arcade. Shadertoy mainImage; draw once for the printed campus guide.
// Adapted from the layered silhouettes and edge-mask diagnostic of sdf-2d-poster.
// Coordinates below are in illustration units with the origin at the upper left.
#define DEBUG_MODE 0

// Library code below is bundled from shader-skills (MIT): https://github.com/gokayfem/shader-skills
// ---- shader-skills library: sdf2d ----
// Circle of radius r.
float sdCircle(vec2 p, float r) { return length(p) - r; }
// Unsigned distance to segment a-b. Subtract a width to get a stroke.
float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
}
// Arbitrary triangle p0, p1, p2 (any winding).
float sdTriangle(vec2 p, vec2 p0, vec2 p1, vec2 p2) {
    vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2;
    vec2 v0 = p - p0, v1 = p - p1, v2 = p - p2;
    vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
    vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
    vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
    float s = sign(e0.x * e2.y - e0.y * e2.x);
    vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
                     vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
                     vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
    return -sqrt(d.x) * sign(d.y);
}

// ---- shader-skills library: post ----
// Antialiased fill of a 2D SDF: 1 inside, 0 outside, box-filtered across one pixel. Uses screen derivatives, so call it outside non-uniform branches and loops. For a fixed pixel size use fillAA(d, px).
float fillAA(float d) {
    float w = length(vec2(dFdx(d), dFdy(d)));
    return clamp(0.5 - d / max(w, 1e-6), 0.0, 1.0);
}
// Antialiased fill with an explicit pixel size px (e.g. 2.0 / iResolution.y for the standard uv). Safe in loops and branches.
float fillAA(float d, float px) { return clamp(0.5 - d / px, 0.0, 1.0); }

// ---- shader ----
const vec3 PAPER = vec3(0.966,0.917,0.798);
const vec3 INK = vec3(0.233,0.150,0.139);
const vec3 CLAY = vec3(0.73,0.286,0.133);
const vec3 SUN = vec3(0.965,0.636,0.290);
const vec3 WASH = vec3(0.857,0.735,0.574);
float poly4(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d){
    vec2 edges[4]=vec2[4](a,b,c,d);
    float nearest=1e5; bool positive=true; bool negative=true;
    for(int i=0;i<4;i++){
        vec2 u=edges[i],v=edges[(i+1)%4],s=v-u,r=p-u;
        float side=s.x*r.y-s.y*r.x;
        positive=positive && side>=0.;negative=negative && side<=0.;
        nearest=min(nearest,sdSegment(p,u,v));
    }
    return (positive || negative) ? -nearest : nearest;
}
float stroke(vec2 p,vec2 a,vec2 b,float radius){return sdSegment(p,a,b)-radius;}
float palm(vec2 p){
    float d=stroke(p,vec2(-4.,3.),vec2(-10.,60.),1.8);
    d=min(d,stroke(p,vec2(-10.,60.),vec2(-8.,86.),2.6));
    for(int j=0;j<9;j++){
        float a=-2.97+float(j)*0.42;
        float span=28.+5.*sin(float(j)*2.1);
        vec2 dir=vec2(cos(a),sin(a)), tip=dir*span+vec2(0.,12.);
        vec2 bend=dir*span*0.54+vec2(0.,-4.);
        d=min(d,sdTriangle(p,vec2(-1.),bend+vec2(0.,-2.),tip));
        for(int k=1;k<8;k++){
            float t=float(k)/8.;
            vec2 root=mix(mix(vec2(0.),bend,t),mix(bend,tip,t),t);
            vec2 end=root+vec2(dir.x*(4.+4.*t),7.+4.*sin(t*3.14));
            d=min(d,sdTriangle(p,root-dir*1.7,root+dir*2.3,end));
        }
    }
    return d;
}
void mainImage(out vec4 fragColor,in vec2 fragCoord){
    vec2 p=vec2(fragCoord.x,iResolution.y-fragCoord.y)*vec2(400.,200.)/iResolution.xy;
    float px=400./iResolution.x;
    vec3 color=PAPER;
    float sun=sdCircle(p-vec2(281.,54.),37.);
    color=mix(color,SUN,fillAA(sun,px));
    vec2 hillPoint=p*vec2(1.,1.);
    float ridge=127.-10.*sin(hillPoint.x*.022)-5.*sin(hillPoint.x*.045+1.6)-3.*cos(hillPoint.x*.095);
    color=mix(color,WASH*.97, smoothstep(-px,px,p.y-ridge)*.68*(1.-smoothstep(.65,1.,length((p-vec2(200.,130.))/vec2(211.,65.)))));
    // Offset ground shadow and the two steps of the raised arcade.
    float ground=poly4(p,vec2(57.,153.),vec2(212.,170.),vec2(355.,137.),vec2(173.,121.));
    color=mix(color,WASH,fillAA(ground,px));
    float plinth=poly4(p,vec2(61.,149.),vec2(169.,156.),vec2(318.,124.),vec2(191.,116.));
    color=mix(color,INK,fillAA(plinth,px));
    float top=poly4(p,vec2(61.,146.),vec2(169.,153.),vec2(318.,121.),vec2(191.,114.));
    color=mix(color,CLAY,fillAA(top,px));
    // Under the gallery roof, nine slanted bays recede towards the right.
    float wall=poly4(p,vec2(157.,104.),vec2(310.,80.),vec2(310.,121.),vec2(157.,151.));
    color=mix(color,INK,fillAA(wall,px));
    for(int i=0;i<9;i++){
        float u=float(i)/9.;
        vec2 base=mix(vec2(162.,149.),vec2(311.,119.),u);
        vec2 head=mix(vec2(162.,107.),vec2(311.,82.),u);
        vec2 q=p-base;
        float ht=base.y-head.y;
        float arch=min(max(max(abs(q.x-7.)-5.,q.y),-q.y-ht+10.),length(q-vec2(7.,-ht+10.))-5.);
        color=mix(color,mix(WASH,PAPER,.25),fillAA(arch,px));
        color=mix(color,CLAY,fillAA(stroke(p,base+vec2(0.,-2.),head,1.15),px));
    }
    float face=poly4(p,vec2(72.,111.),vec2(158.,112.),vec2(158.,149.),vec2(72.,144.));
    color=mix(color,CLAY,fillAA(face,px));
    for(int j=0;j<5;j++){
        float x=79.+float(j)*16.;
        float y=145.+float(j)*.87;
        color=mix(color,INK,fillAA(poly4(p,vec2(x,116.),vec2(x+10.,116.),vec2(x+10.,y),vec2(x,y)),px));
        color=mix(color,WASH,fillAA(stroke(p,vec2(x-3.,117.),vec2(x-3.,y),1.),px));
    }
    vec2 a=vec2(51.,112.),b=vec2(107.,65.),c=vec2(177.,112.),d=vec2(331.,81.),e=vec2(260.,47.);
    color=mix(color,INK,fillAA(sdTriangle(p,a,b,c),px));
    color=mix(color,PAPER,fillAA(sdTriangle(p,vec2(70.,106.),vec2(107.,75.),vec2(153.,106.)),px));
    for(int j=0;j<9;j++){
       float x=81.+float(j)*6.;float h=clamp(21.-abs(107.-x)*.63,1.,20.);
       color=mix(color,CLAY,fillAA(stroke(p,vec2(x,102.),vec2(x,102.-h),.84),px));
    }
    float roof=poly4(p,b,e,d,c);
    color=mix(color,CLAY,fillAA(roof,px));
    for(int j=1;j<29;j++){
        float u=float(j)/29.;
        color=mix(color,INK,fillAA(stroke(p,mix(b,e,u),mix(c,d,u),.47),px)*.78);
    }
    color=mix(color,INK,fillAA(min(stroke(p,c,d,2.4),stroke(p,b,e,1.45)),px));
    color=mix(color,SUN,fillAA(stroke(p,b,c,.95),px));
    float trees=min(palm((p-vec2(350.,77.))/.76)*.76,palm((p-vec2(38.,93.))/.78)*.78);
    color=mix(color,INK,fillAA(trees,px));
    for(int j=0;j<7;j++){
       vec2 start=vec2(185.+float(j)*17.,176.-float(j)*3.);
       color=mix(color,CLAY,fillAA(stroke(p,start,start+vec2(18.,-4.),.53),px)*.72);
    }
#if DEBUG_MODE == 1
    color=vec3(fillAA(roof,px),fillAA(wall,px),fillAA(trees,px));
#endif
    fragColor=vec4(color,1.);
}

/* License for the bundled shader-skills functions
MIT License

Copyright (c) 2026 gokayfem

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
