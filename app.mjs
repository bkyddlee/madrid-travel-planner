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
function render(){
 const [p,n,b]=values($('#controls'))
 const rows=cities.map((city,i)=>({city,i,total:cost(prices[i],p,n,b)})).sort((a,b)=>a.total-b.total)
 $('#status').textContent=rows.filter(r=>r.total<=b).length+' of 10 within budget · lowest cost first'
 $('main').innerHTML=rows.map(({city,i,total},rank)=>`<article><small>${String(rank+1).padStart(2,'0')}</small><strong>${city}</strong><b>${money(total)}<small>per person</small></b><span>${money(Math.abs(b-total))} ${total>b?'over':'left'}</span>
 <details><summary>Price breakdown</summary><form data-id="${i}"><section>${['Round trip / person','Room / night','Daily spend / person'].map((s,j)=>`<label>${s}<input required type=number min=0 step=.01 value="${prices[i][j]}"></label>`).join('')}<button>Update prices</button></section></form></details><div data-city="${i}" class="source" style="width:100%">${source(i)}</div></article>`).join('')
}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.id)prices[e.target.dataset.id]=values(e.target);render()})
render()

fetch('./routes.json').then(r=>r.json()).then(data=>{
 routes=data
 document.querySelectorAll('.source').forEach(el=>el.innerHTML=source(el.dataset.city))
}).catch(()=>document.querySelector('footer').prepend('Route sources unavailable. '))
