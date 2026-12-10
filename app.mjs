let routes=[]
function source(i){
 const r=routes[i]
 if(!r)return ''
 return `<p>${r.price==null?'No verified starting fare':'Page advertises from '+money(r.price)+' · check route and restrictions'} ${r.checked?' · retrieved '+new Date(r.checked).toUTCString():''}<br><a href="${r.url}" target="_blank" rel="noopener">Check operator</a> &nbsp; <a href="https://github.com/bkyddlee/madrid-travel-planner/blob/main/${r.notes}" target="_blank" rel="noopener">View archived itinerary</a></p>`
}
import {cost} from './costs.mjs'
const cities=['Valencia','San Sebastián','Bilbao','Santander','Alicante','Cuenca','Segovia','Zaragoza','Málaga','Seville']
const prices=[[48,90,34],[90,140,45],[74,110,38],[68,90,32],[54,88,32],[36,68,26],[24,80,28],[42,78,30],[72,100,36],[64,96,35]]
const $=s=>document.querySelector(s), values=f=>Array.from(f.querySelectorAll('input'),i=>i.valueAsNumber)
const money=n=>'€'+n.toFixed(2)
const themes={
 'All-round getaway':[0,9,8,2,1,4,3,7,5,6],
 'Beaches':[8,0,4,3,1],
 'Food & nightlife':[1,9,2,0,8,7],
 'Hiking & nature':[5,3,1,6],
 'Art & history':[9,2,6,7,5],
 'Lowest price':[]
}
const highlights=['City beaches and the Central Market','Zurriola surf and pintxos in the old town','The Guggenheim and Plaza Nueva','El Sardinero beach and coastal walks','Postiguet beach and Santa Bárbara Castle','Gorge trails and the Hanging Houses','The Roman aqueduct and Alcázar','Plaza del Pilar and tapas in El Tubo','La Malagueta beach and the Picasso Museum','The Alcázar and Triana tapas bars']
const abroad=[
 ['Lisbon','Portugal',82,94,35,'Ride the ferry to Cacilhas and explore Alfama',[1,2,4]],
 ['Porto','Portugal',74,82,32,'Walk the Ribeira waterfront and cross the Luís I Bridge',[2,3,4]],
 ['Paris','France',125,164,57,'Explore the Marais and picnic by the Seine',[2,4]],
 ['Rome','Italy',112,132,46,'Walk the Forum and spend the evening in Trastevere',[2,4]],
 ['Dublin','Ireland',116,156,53,'Take the coastal trail in Howth and catch live music',[2,3]],
 ['Amsterdam','Netherlands',132,170,56,'Cycle through Jordaan and visit Museumplein',[2,4]],
 ['Marrakech','Morocco',96,78,29,'Explore the medina and Bahia Palace',[2,4]],
 ['London','United Kingdom',119,174,62,'Browse Borough Market and walk the South Bank',[2,4]],
 ['Athens','Greece',148,92,36,'Climb Philopappos Hill and visit the Acropolis',[1,3,4]],
 ['Nice','France',108,128,44,'Swim at the Promenade and climb Castle Hill',[1,3]],
 ['Prague','Czechia',126,95,34,'Cross Charles Bridge and explore the castle district',[2,4]],
 ['Budapest','Hungary',140,84,32,'Visit the thermal baths and ruin bars',[2,4]]
]
const countries=cities.map(()=> 'Spain')
for(const [city,country,fare,room,day,tip,tags] of abroad){
 const i=cities.length
 cities.push(city);countries.push(country);prices.push([fare,room,day]);highlights.push(tip)
 for(const tag of [0,...tags]) Object.values(themes)[tag].push(i)
}
document.head.insertAdjacentHTML('beforeend',`<style>
body{max-width:1160px;background:#f8f6ef}h1{margin:28px 0 14px}select{padding:11px;border:0;border-radius:8px;background:white;color:#153e38;font:inherit}
#controls section{margin:16px 0;gap:12px}button:hover,summary:hover{filter:brightness(.94)}
.board{display:grid;grid-template-columns:1fr 1.1fr;background:#ffe4b4;border-radius:22px;overflow:hidden;margin:20px 0}
.ticket{padding:26px;align-self:center}.ticket h2{font-size:clamp(34px,5vw,56px);margin:8px 0;line-height:1}
.ticket button{background:#173e37;color:white;margin-top:16px}
.map{background:radial-gradient(#35685e 1px,transparent 1px) 0 0/16px 16px,#103d37;color:white;padding:20px;display:grid;align-content:center}
.map svg{width:100%;overflow:visible}.map small{color:#d1e7db}
.map button{padding:6px 9px;font-size:13px;margin:3px;background:#24544d;color:white}.map button.active{background:#ffd491;color:#153e38}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:14px;align-items:start}
article{background:white;padding:20px;border:1px solid #dedfd5;border-radius:16px;display:block}
article button{margin-top:10px}article p{margin:10px 0}article section{display:grid;margin:8px 0;padding:12px}
details{margin-top:12px}.source{font-size:13px}.source a{display:inline-block}
@media(max-width:720px){.board{grid-template-columns:1fr}#controls label{min-width:40%}.ticket,.map{padding:18px}}
</style>`)
$('header').innerHTML='OUT OF MADRID <span>22 CITIES · 11 COUNTRIES</span>'
$('h1 + p').textContent='Choose a trip from Madrid. All totals start with fictional sample prices. Replace them with your own quotes. Advertised fares are shown separately.'
const controls=$('#controls')
controls.querySelectorAll("input")[2].value=350
controls.querySelector('button').insertAdjacentHTML('beforebegin',`<label>Where<select id="scope"><option>International</option><option>Spain</option><option>Anywhere</option></select></label><label>Trip style<select id="stylePick">${Object.keys(themes).map(t=>'<option>'+t+'</option>').join('')}</select></label>`)
let chosen
function route(i){
 const city=cities[i]
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 return `<svg viewBox="0 0 320 108" role="img" aria-label="Madrid to ${city}">
 <path d="M28 72 Q155 -34 290 72" fill="none" stroke="#ffdb97" stroke-width="2" stroke-dasharray="5 6"/>
 <g fill="#ffdb97"><circle cx="28" cy="72" r="5"/><circle cx="290" cy="72" r="5"/></g>
 <g fill="white" font-size="14"><text x="6" y="98">Madrid</text><text x="313" text-anchor="end" y="98">${city}</text></g>
 <g fill="#fff6dc" ${reduced?'transform="translate(155 19)"':''}><path d="M15 0L10 -3H3L-5 -14H-9L-5 -3H-12L-16 -7H-18L-16 0L-18 7H-16L-12 3H-5L-9 14H-5L3 3H10Z"/>${reduced?'':'<animateMotion dur="1.6s" path="M28 72 Q155 -34 290 72" rotate="auto" fill="freeze"/>'}</g></svg>`
}
controls.insertAdjacentHTML('afterend', `<details id="class-plan"><summary>Plan around my classes</summary>
<p>Select your last class end and your return deadline in Madrid time. Leave an hour before your next class for the return journey.</p>
<form id="class-window"><section><label>Last class ends<input name="leave" type="datetime-local" required></label>
<label>Back in Madrid by<input name="back" type="datetime-local" required></label><button>Use travel window</button>
<button id="clear-window" type="button">Clear dates</button></section></form><p id="window-summary" aria-live="polite"></p></details>`)
let windowDates
const scheduleForm = $('#class-window')
scheduleForm.addEventListener('submit', event => {
 event.preventDefault()
 event.stopPropagation()
 const leave = scheduleForm.elements.leave.value
 const back = scheduleForm.elements.back.value
 const days = (Date.parse(back.slice(0,10)+'T00:00Z')-Date.parse(leave.slice(0,10)+'T00:00Z'))/86400000
 if(back<=leave || days>30){$('#window-summary').textContent='Choose a return after departure and within 30 nights.';return}
 windowDates={leave,back}
 const nights=controls.querySelectorAll('input')[1]
 nights.value=days
 nights.readOnly=true
 $('#window-summary').textContent='Travel after '+leave.replace('T',' ')+' and return by '+back.replace('T',' ')+' (Madrid time). Compare departure and arrival times when booking.'
 chosen=undefined
 render()
})
$('#clear-window').addEventListener('click',()=>{
 windowDates=undefined
 scheduleForm.reset()
 controls.querySelectorAll('input')[1].readOnly=false
 $('#window-summary').textContent=''
 render()
})
function datedLinks(i){
 const start=windowDates.leave.slice(0,10),end=windowDates.back.slice(0,10)
 const travelers=controls.querySelector('input').value
 const flight=new URL('https://www.google.com/travel/flights')
 flight.searchParams.set('q','Round trip from Madrid to '+cities[i]+' departing '+start+' returning '+end+' for '+travelers+' travelers')
 const stay=new URL('https://www.booking.com/searchresults.html')
 for(const [key,value] of Object.entries({ss:cities[i]+', '+countries[i],checkin:start,checkout:end,group_adults:travelers,no_rooms:1}))stay.searchParams.set(key,value)
 return '<a target="_blank" rel="noopener" href="'+flight+'">Flights for these dates ↗</a>'+(start===end?'':' · <a target="_blank" rel="noopener" href="'+stay+'">Stays for these dates ↗</a>')
}
function links(i){
 if(windowDates)return (i<10?source(i)+' ':'')+datedLinks(i)
 const q=encodeURIComponent('Flights from Madrid to '+cities[i]+' '+countries[i])
 return i<10?source(i):`<a href="https://www.google.com/travel/flights?q=${q}" target="_blank" rel="noopener">Search flights ↗</a> · <a href="https://www.google.com/travel/hotels/${encodeURIComponent(cities[i])}" target="_blank" rel="noopener">Find stays ↗</a>`
}
let eligible=[]
function render(){
 if(!controls.checkValidity()){$('#status').textContent='Check the travelers, nights and budget fields.';$('main').innerHTML='';eligible=[];return}
 const [p,n,b]=values(controls),scope=$('#scope').value,order=themes[$('#stylePick').value]
 const rows=cities.map((city,i)=>({city,i,total:cost(prices[i],p,n,b)})).filter(({i})=>(scope==='Anywhere'||(scope==='Spain')===(i<10))&&(!order.length||order.includes(i))).sort((a,b)=>a.total-b.total)
 const fits=rows.filter(x=>x.total<=b)
 eligible=fits.map(x=>x.i)
 const pick=rows.find(x=>x.i===chosen)||fits[0]||rows[0]
 if(!pick){$('#status').textContent='Try a different trip style.';$('main').innerHTML='';return}
 const {city,i,total}=pick
 chosen=i
 $('#status').innerHTML=`<div class="board"><div class="ticket"><small>${!fits.length?'NO MATCH IN BUDGET · CLOSEST OPTION':total>b?'OVER BUDGET · PREVIEW':'YOUR PICK'} · ${countries[i].toUpperCase()}</small><h2>${city}</h2><p>${highlights[i]}.</p><b>${money(total)} each</b><br>${money(Math.abs(b-total))} ${total>b?'over budget':'left per person'}<br>${fits.some(x=>x.i!==i)?'<button id="another">Show another trip →</button>':''}</div><div class="map"><small>ROUTE PREVIEW · SELECT A CITY</small>${route(i)}<div>${rows.map(x=>`<button data-pick="${x.i}" class="${i===x.i?'active':''}" aria-pressed="${i===x.i}">${x.city}</button>`).join('')}</div></div></div><p>${fits.length} of ${rows.length} within budget · lowest price first</p>`
 $('main').innerHTML=rows.map(({city,i,total})=>`<article><small>${countries[i]} · ${total>b?'Over budget':'Within budget'}</small><strong>${city}</strong><p>${highlights[i]}</p><b>${money(total)}</b> each · ${money(total*p)} group<br><button data-pick="${i}">Preview trip ↗</button><details><summary>Price breakdown</summary><form data-id="${i}"><section>${['Round trip / person','Room / night','Daily spend / person'].map((s,j)=>`<label>${s}<input required type=number min=0 step=.01 value="${prices[i][j]}"></label>`).join('')}<button>Update prices</button></section></form></details><p class="source" data-city="${i}">${links(i)}</p></article>`).join('')
}
controls.addEventListener('input',()=>{chosen=undefined;render()})
document.addEventListener('click',e=>{
 const t=e.target
 if(t.id==='another')chosen=eligible[(eligible.indexOf(chosen)+1)%eligible.length]
 else if(t.dataset.pick!==undefined)chosen=Number(t.dataset.pick)
 else return
 render();$('#status').scrollIntoView({block:'nearest'});$(t.id==='another'?'#another':'#status .active')?.focus({preventScroll:true})
})
document.addEventListener('submit',e=>{e.preventDefault();chosen=undefined;if(e.target.dataset.id)prices[e.target.dataset.id]=values(e.target);render()})
render()
fetch('./routes.json').then(r=>r.json()).then(data=>{
 routes=data
 document.querySelectorAll('.source').forEach(el=>el.innerHTML=links(Number(el.dataset.city)))
}).catch(()=>document.querySelector('footer').prepend('Operator sources unavailable. '))
