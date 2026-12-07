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
const controls=$('#controls')
controls.querySelector('button').insertAdjacentHTML('beforebegin','<label style="flex:2;min-width:180px">Trip style<select id="stylePick" style="font:inherit;padding:10px;border-radius:8px;background:white;color:#153e38">'+Object.keys(themes).map(t=>'<option>'+t+'</option>').join('')+'</select></label>')
let offset=0
controls.addEventListener('input',()=>{offset=0;render()})
$('#status').addEventListener('click',e=>{if(e.target.id==='another'){offset++;render();$('#another')?.focus()}})
function render(){
 if(!controls.checkValidity()){
  $('#status').textContent='Enter a valid group size, night count and budget.'
  $('main').innerHTML=''
  return
 }
 const [p,n,b]=values($('#controls'))
 const rows=cities.map((city,i)=>({city,i,total:cost(prices[i],p,n,b)})).sort((a,b)=>a.total-b.total)
 const order=themes[$('#stylePick').value]
 const matches=order.length?order.map(i=>rows.find(r=>r.i===i)):rows
 const fits=matches.filter(r=>r.total<=b)
 const pick=fits[offset%fits.length]
 const near=matches.slice().sort((x,y)=>x.total-y.total)[0]
 $('#status').innerHTML='<div style="background:#f6e5c9;padding:22px;border-radius:16px;margin-bottom:22px">'+(pick?
 '<small>YOUR PICK · '+fits.length+' MATCHES IN BUDGET</small><h2 style="margin:6px 0">'+pick.city+' · '+money(pick.total)+' each</h2>'+highlights[pick.i]+'. '+money(b-pick.total)+' left per person.'+(fits.length>1?' <button type="button" id="another">Show another trip ↻</button>':''):
 '<strong>No match within budget</strong><p>'+near.city+' is the cheapest match at '+money(near.total)+' each, '+money(near.total-b)+' over budget. Try fewer nights or another style.</p>')+'</div>All 10 destinations · lowest cost first'
 $('main').innerHTML=rows.map(({city,i,total},rank)=>`<article><small>${String(rank+1).padStart(2,'0')}</small><strong>${city}</strong><b>${money(total)}<small>per person</small></b><span>${money(Math.abs(b-total))} ${total>b?'over':'left'}</span>
 <details><summary>Price breakdown</summary><form data-id="${i}"><section>${['Round trip / person','Room / night','Daily spend / person'].map((s,j)=>`<label>${s}<input required type=number min=0 step=.01 value="${prices[i][j]}"></label>`).join('')}<button>Update prices</button></section></form></details><div data-city="${i}" class="source" style="width:100%">${source(i)}</div></article>`).join('')
}
document.addEventListener('submit',e=>{e.preventDefault();offset=0;if(e.target.dataset.id)prices[e.target.dataset.id]=values(e.target);render()})
render()

fetch('./routes.json').then(r=>r.json()).then(data=>{
 routes=data
 document.querySelectorAll('.source').forEach(el=>el.innerHTML=source(el.dataset.city))
}).catch(()=>document.querySelector('footer').prepend('Route sources unavailable. '))
