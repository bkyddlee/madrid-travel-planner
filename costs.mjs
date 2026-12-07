export function cost(prices,people,nights,budget){
 if(!Number.isInteger(people)||people<1||!Number.isInteger(nights)||nights<0||![...prices,budget].every(x=>Number.isFinite(x)&&x>=0))throw Error('Check your numbers')
 const [fare,room,day]=prices.map(x=>Math.round(x*100))
 return (fare+Math.ceil(room*nights/people)+day*(nights+1))/100
}
