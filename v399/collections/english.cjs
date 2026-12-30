
'use strict';
const en=require('./en.json');
function card(i){
 const [name,text,gate]=en.cards[i];
 return {name,text,gate}
}
function order(i){
 const [name,goal]=en.orders[i];
 return [name,goal]
}
function voice(q){
 const lines=en.voices[q.key];
 if(lines&&(lines.length!==q.lines.length||lines.some(x=>!x)))throw Error('Incorrect line count '+q.key);
 return lines
}
module.exports={card,order,voice};

