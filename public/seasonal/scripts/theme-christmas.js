(()=>{const n=(c,f)=>Array.from({length:c},(_,i)=>f(i)).join('');
const g=(id,c,radial)=>{const t=radial?'radialGradient':'linearGradient';return`<${t} id="${id}" ${radial?'cx=".35" cy=".3" r=".8"':'x1="0" y1="0" x2="1" y2="1"'}>${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v}"/>`).join('')}</${t}>`};
// satu ranting: batang melengkung dengan jarum berpasangan
const sprig='M0 0Q-28 0-56-12'+n(9,i=>{const x=-i*6,y=-i*i*.14;return`M${x} ${y}q-7-3-12-${15-i}M${x} ${y}q-9 2-15 ${14-i}`});
const holly=a=>`<g transform="rotate(${a})"><path d="M0 0Q8-11 15-7Q19-18 27-11Q35-15 46-2Q34 3 32 13Q22 7 17 15Q11 5 0 0Z" fill="url(#leaf)"/><path d="M2 0Q22-2 40-2" stroke="#a9c796" stroke-width=".8" fill="none"/></g>`;
const berry=(x,y)=>`<circle cx="${x}" cy="${y}" r="6" fill="url(#red)"/>`;
const cone=`<ellipse rx="13" ry="20" fill="#3c2417"/>${n(6,j=>n(j%2?3:4,i=>`<path transform="translate(${(i-(j%2?1:1.5))*7} ${j*6-16})" d="M-5-2Q0 9 5-2Q0 1-5-2Z" fill="url(#wood)"/>`))}`;
const bauble=(r,f)=>`<circle cy="${r*.12}" r="${r}" fill="#0006"/><circle r="${r}" fill="url(#${f})"/><path d="M${-r*.94} ${-r*.1}l${r*.27} ${r*.24}${n(6,i=>`l${r*.27} ${i%2?r*.24:-r*.24}`)}" stroke="#f6dfa6" fill="none" opacity=".75"/><ellipse cx="${-r*.35}" cy="${-r*.42}" rx="${r*.2}" ry="${r*.13}" fill="#fff" opacity=".7"/><path d="M-5 ${-r-5}H5V${-r+2}H-5Z" fill="url(#gold)"/>`;
const bell=`<path d="M0 0V14" stroke="#d9b56b"/><g transform="translate(0 32)"><circle cy="20" r="5" fill="#8d6a2c"/><path d="M-19 17Q-12 12-12-2Q-11-19 0-19Q11-19 12-2Q12 12 19 17Q0 23-19 17Z" fill="url(#gold)"/><path d="M-13 10Q0 14 13 10M-6-14Q-10-2-8 7" stroke="#fff0c4" fill="none" opacity=".7"/></g>`;
RR_THEMES.christmas.art=(W,H,r)=>{const x=W/2,y=H/2,R=Math.min(W*.39,H*.41),s=Math.min(1,R/155);
const at=(d,q=R)=>[x+Math.cos(d/57.3)*q,y+Math.sin(d/57.3)*q];
const put=(d,body,k=s)=>{const[a,b]=at(d);return`<g transform="translate(${a} ${b}) scale(${k})">${body}</g>`};
const ring=(c,off,col,w)=>n(c,i=>{const d=i/c*360+r()*6,[a,b]=at(d,R+off+r()*14-7);return`<use href="#sp" stroke="${col}" stroke-width="${w}" transform="translate(${a} ${b}) rotate(${d-90+r()*56-28}) scale(${(.75+r()*.35)*s})"/>`});
return`<defs><path id="sp" d="${sprig}"/>${g('bg',['#4a3526','#17271f','#080f0c'],1)}${g('gold',['#fff0bd','#c9974a','#6e4a1c'])}${g('red',['#ff8b86','#a81f35','#4c0b18'],1)}${g('ivory',['#fffaf0','#d8c49c','#8c744c'],1)}${g('leaf',['#6f9a68','#1f4a31'])}${g('wood',['#b98a5c','#5a3720'])}<radialGradient id="warm"><stop stop-color="#ffd58a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb45a" stop-opacity="0"/></radialGradient><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><circle cx="${x}" cy="${y}" r="${R*1.5}" fill="url(#warm)" opacity=".22"/>
<g class="d1">${n(34,i=>`<circle class="bokeh" style="animation-delay:-${i%9}s" cx="${r()*W|0}" cy="${r()*H|0}" r="${5+r()*13|0}" fill="url(#warm)"/>`)}</g>
<g class="d2 enter" fill="none" stroke-linecap="round"><g transform="translate(9 13)" opacity=".45">${ring(30,0,'#000',5)}</g>${ring(46,9,'#173828',2.6)}${ring(44,0,'#2c5a40',2)}${ring(36,-6,'#4d7c58',1.5)}${ring(18,-3,'#93b083',1)}</g>
<g class="d2 enter">${[12,128,232].map(d=>put(d,holly(d+30)+holly(d+165)+holly(d-95)+berry(-3,-2)+berry(8,3)+berry(0,8))).join('')}
${[198,338].map(d=>put(d,`<g transform="rotate(${d>270?-35:35})">${cone}</g>`)).join('')}
${[[38,21,'red'],[152,18,'ivory'],[92,15,'gold']].map(([d,q,f])=>put(d,bauble(q,f))).join('')}
${[25,62,110,170,215,305].map((d,i)=>put(d,`<g class="tw" style="animation-delay:-${i*.9}s"><circle r="20" fill="url(#warm)"/><circle r="3" fill="#fff6d8"/></g>`)).join('')}
${put(270,`<g class="sway"><g transform="rotate(14)">${bell}</g></g><g class="sway" style="animation-delay:-2s"><g transform="rotate(-16) scale(.86)">${bell}</g></g><path d="M0 0C-24-34-66-24-54 0C-44 18-16 8 0 0C16 8 44 18 54 0C66-24 24-34 0 0ZM-5 4L-34 46L-20 42L-15 56L3 6ZM5 4L34 46L20 42L15 56L-3 6Z" fill="url(#red)" stroke="#e8c67c" stroke-width="1.2"/><path d="M-8-2Q-30-14-46-6M8-2Q30-14 46-6M-7 10L-22 40M7 10L22 40" stroke="#5c0f1d" fill="none" opacity=".7"/><ellipse rx="10" ry="8" fill="url(#red)" stroke="#e8c67c"/>`)}</g>
<g filter="url(#blur)" fill="none" stroke="#10261b" stroke-width="7" stroke-linecap="round" opacity=".92">${[[-6,H*.96,-30,2.6],[30,H+8,70,2.2],[W+6,H*.9,200,2.6],[W-30,H+8,110,2.2]].map(([a,b,d,k])=>`<use href="#sp" transform="translate(${a} ${b}) rotate(${d+180}) scale(${k*s})"/>`).join('')}</g>
<g class="d3">${n(36,i=>`<circle class="fall" style="animation-delay:-${(r()*11).toFixed(1)}s" cx="${r()*W|0}" cy="${r()*H|0}" r="${(r()*2+.6).toFixed(1)}" fill="#fff"/>`)}</g>`}})();
