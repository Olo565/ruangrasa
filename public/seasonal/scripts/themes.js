(()=>{const n=(c,f)=>Array.from({length:c},(_,i)=>f(i)).join('');
const grad=(id,cols,radial)=>{const t=radial?'radialGradient':'linearGradient';return`<${t} id="${id}" ${radial?'':'x1="0" y1="0" x2="0" y2="1"'}>${cols.map((c,i)=>`<stop offset="${i/(cols.length-1)}" stop-color="${c[0]}" stop-opacity="${c[1]??1}"/>`).join('')}</${t}>`};
const bg=(W,H,g)=>`<rect width="${W}" height="${H}" fill="url(#${g})"/>`;
const dots=(c,W,H,r,size,fill,cls)=>n(c,i=>`<circle class="${cls}" style="animation-delay:-${(r()*9).toFixed(1)}s" cx="${r()*W|0}" cy="${r()*H|0}" r="${(r()*size+.6).toFixed(1)}" fill="${fill}"/>`);
const glow=grad('glow',[['#ffd98a',.85],['#ffd98a',0]],1);
const hang=(x,d,inner)=>`<g transform="translate(${x} 0)"><g class="sway" style="animation-delay:-${d}s">${inner}</g></g>`;
function imlek(W,H,r){const lan=(x,len,s,d)=>hang(x,d,`<path d="M0 0V${len}" stroke="#d8a64c"/><g transform="translate(0 ${len}) scale(${s})"><circle cy="48" r="90" fill="url(#glow)" class="tw"/><ellipse cy="48" rx="52" ry="43" fill="url(#l)"/>${[38,22,6].map(q=>`<ellipse cy="48" rx="${q}" ry="43" fill="none" stroke="#f4c56a" stroke-opacity=".55"/>`).join('')}<path d="M-22 0H22V9H-22ZM-22 87H22V96H-22Z" fill="#d8a64c"/><path d="M0 96V110" stroke="#d8a64c" stroke-width="3"/><circle cy="113" r="5" fill="#d8a64c"/>${n(9,i=>`<path d="M0 116Q${i-4} 136 ${(i-4)*2.6} 156" stroke="#e3453a" stroke-width="1.6" fill="none"/>`)}</g>`);
const cloud=(x,y,s)=>`<g class="drift"><path transform="translate(${x} ${y}) scale(${s})" d="M-70 20H60C92 20 92-22 62-22C46-22 40-4 54 2M30-6C36-48-24-52-28-14C-44-36-78-18-62 2C-50 14-36 0-46-6" fill="none" stroke="#e4b35f" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`;
return`<defs>${grad('a',[['#3d0a12'],['#78161f'],['#9b2a23']])}${glow}${grad('l',[['#ffbd62'],['#dd3b2b'],['#85101a']],1)}</defs>${bg(W,H,'a')}
${cloud(W*.2,H*.55,1)}${cloud(W*.82,H*.78,1.4)}
<g class="d1" opacity=".45">${lan(W*.12,20,.45,2)}${lan(W*.46,44,.4,4)}${lan(W*.93,60,.5,1)}</g>
<g class="d3 enter">${lan(W*.72,70,1.25,0)}${lan(W*.3,30,.78,3)}${W>400?lan(W*.57,110,.7,5):''}</g>${dots(30,W,H,r,2,'#f7cd72','float')}`}
function ramadan(W,H,r){const cx=W>400?W*.66:W/2,b=H*.74;
const fanous=(x,len,s,d)=>hang(x,d,`<path d="M0 0V${len}" stroke="#c8a864" stroke-dasharray="5 3" stroke-width="2"/><g transform="translate(0 ${len}) scale(${s})"><circle cy="55" r="80" fill="url(#glow)" class="tw"/><circle cy="4" r="5" fill="none" stroke="#c8a864" stroke-width="2"/><path d="M-22 30Q-20 10 0 8Q20 10 22 30ZM-28 30H28L22 37H-22ZM-22 82H22L14 94H-14ZM-18 94H18V100H-18Z" fill="#c8a864"/><path d="M-22 37H22L30 59L22 82H-22L-30 59Z" fill="#ffd584" stroke="#8d6c2c" stroke-width="3"/><path d="M-9 37L-12 59L-9 82M9 37L12 59L9 82M-30 59H30" stroke="#8d6c2c" stroke-width="2" fill="none"/></g>`);
return`<defs>${grad('a',[['#061715'],['#0f3a32']])}${grad('s',[['#0b1f3a'],['#35695d']])}${glow}<pattern id="k" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M12 12H36V36H12ZM24 7L41 24L24 41L7 24Z" fill="none" stroke="#d6b56c" stroke-opacity=".13"/></pattern></defs>${bg(W,H,'a')}<g class="d1">${bg(W,H,'k')}</g>
<g class="d2 enter"><path d="M${cx-118} ${b}V${H*.36}C${cx-118} ${H*.2} ${cx-30} ${H*.17} ${cx} ${H*.06}C${cx+30} ${H*.17} ${cx+118} ${H*.2} ${cx+118} ${H*.36}V${b}Z" fill="url(#s)" stroke="#d6b56c" stroke-width="3"/>
<g transform="translate(${cx} 0)">${n(22,i=>`<circle class="tw" style="animation-delay:-${i%7}s" cx="${r()*180-90}" cy="${H*.22+r()*H*.3}" r="${r()+.7}" fill="#fff"/>`)}<path d="M18 ${H*.24}a34 34 0 1 0 30 52a28 28 0 1 1-30-52" fill="#f3e2ae"/>
<path d="M-118 ${b}V${b-46}H-92V${b-96}l6-18l6 18V${b-46}H-58Q-58 ${b-92} 0 ${b-118}Q58 ${b-92} 58 ${b-46}H84V${b-84}l6-16l6 16V${b-46}H118V${b}Z" fill="#061715"/></g></g>
<g class="d3">${fanous(cx-(W>400?190:156),H*.2,.85,1)}${fanous(cx+(W>400?188:158),H*.08,.68,4)}</g>`}
function nyepi(W,H,r){const g=W*.32,y=H*.86,half=s=>`<path transform="translate(${g} ${y}) scale(${s} 1)" d="M10 0V-190L18-168H26V-140H38V-108H52V-74H68V-36H86V0Z" fill="#020409"/>`;
return`<defs>${grad('a',[['#02040a'],['#0b1426'],['#27324a']])}${grad('m',[['#aab9e0',.22],['#aab9e0',0]],1)}</defs>${bg(W,H,'a')}
<ellipse transform="rotate(-28 ${W*.6} ${H*.3})" cx="${W*.6}" cy="${H*.3}" rx="${W*.65}" ry="70" fill="url(#m)"/><g class="d1">${dots(W*.3,W,H*.8,r,1.1,'#dce6ff','slow')}</g>
<rect y="${y}" width="${W}" height="${H-y}" fill="#020409"/><g class="enter">${half(1)}${half(-1)}</g>`}
globalThis.RR_THEMES={
christmas:{art:null,id:['Selamat Natal','Semoga ada hangat yang menemanimu.'],en:['Merry Christmas','May some warmth keep you company.']},
newyear:{art:null,id:['Pagi pertama','Mulai pelan. Satu catatan sudah cukup.'],en:['First morning','Start gently. One note is enough.']},
imlek:{art:imlek,id:['Gong Xi Fa Cai','Semoga tahun baru membawa kelapangan.'],en:['Happy Lunar New Year','May the new year bring ease.']},
ramadan:{art:ramadan,id:['Marhaban ya Ramadan','Waktu untuk hening dan mengenali diri.'],en:['Ramadan Mubarak','A time to be still and look within.']},
nyepi:{art:nyepi,id:['Hari Suci Nyepi','Hening.'],en:['Nyepi, Day of Silence','Stillness.']}};})();
