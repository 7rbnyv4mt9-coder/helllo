(()=>{
"use strict";
const $=id=>document.getElementById(id);
const roster=[
 {id:"guard",name:"Vệ Binh",cost:1,role:"tank",trait:"Guardian",atk:2,hp:12},
 {id:"blade",name:"Kiếm Sĩ",cost:1,role:"ad",trait:"Warrior",atk:5,hp:6},
 {id:"archer",name:"Cung Thủ",cost:2,role:"ad",trait:"Ranger",atk:5,hp:5},
 {id:"mage",name:"Pháp Sư",cost:2,role:"ap",trait:"Mystic",atk:6,hp:4},
 {id:"medic",name:"Trị Liệu",cost:2,role:"support",trait:"Mystic",atk:2,hp:7},
 {id:"brute",name:"Đấu Sĩ",cost:3,role:"tank",trait:"Guardian",atk:3,hp:16},
 {id:"duelist",name:"Song Đấu",cost:3,role:"ad",trait:"Warrior",atk:7,hp:7},
 {id:"sorcerer",name:"Đại Pháp Sư",cost:4,role:"ap",trait:"Mystic",atk:10,hp:6},
 {id:"sniper",name:"Thiện Xạ",cost:4,role:"ad",trait:"Ranger",atk:11,hp:5},
 {id:"colossus",name:"Khổng Lồ",cost:4,role:"tank",trait:"Guardian",atk:4,hp:24}
];
let state,logs=[],training={games:0,wins:0,avgRounds:0};
function rand(a){return a[Math.floor(Math.random()*a.length)]}
function log(s){logs.unshift(s);logs=logs.slice(0,45);$("log").innerHTML=logs.map(x=>`<p>${x}</p>`).join("")}
function makeShop(){let max=Math.min(4,Math.floor((state.level+1)/2));state.shop=Array.from({length:5},()=>rand(roster.filter(c=>c.cost<=max)))}
function newGame(){state={round:1,hp:100,gold:10,level:3,xp:0,board:[],bench:[],shop:[],ended:false};logs=[];makeShop();log("Bắt đầu trận mô phỏng. AI có 10 vàng, cấp 3.");render()}
function countTrait(team){let m={};team.forEach(c=>m[c.trait]=(m[c.trait]||0)+1);return m}
function teamPower(team){if(!team.length)return 0;let traits=countTrait(team);let synergy=Object.values(traits).reduce((s,n)=>s+(n>=3?8:n>=2?3:0),0);return team.reduce((s,c)=>s+c.atk+c.hp*.25,0)+synergy}
function buy(index,byAI=false){if(state.ended)return false;let c=state.shop[index];if(!c||state.gold<c.cost||state.board.length+state.bench.length>=state.level+3)return false;state.gold-=c.cost;let copy={...c,uid:Math.random().toString(36).slice(2),star:1};let same=[...state.board,...state.bench].filter(x=>x.id===c.id);if(same.length>=2){let rem=same.slice(0,2);[state.board,state.bench].forEach(arr=>{rem.forEach(r=>{let i=arr.findIndex(x=>x.uid===r.uid);if(i>=0)arr.splice(i,1)})});copy.star=2;copy.atk*=1.7;copy.hp*=1.7;log("Nâng cấp "+c.name+" lên 2 sao!")}if(state.board.length<state.level)state.board.push(copy);else state.bench.push(copy);state.shop[index]=null;if(byAI)log("AI mua "+c.name+" ("+c.cost+" vàng).");render();return true}
function roll(){if(state.gold<2||state.ended)return;state.gold-=2;makeShop();log("Làm mới cửa hàng, tốn 2 vàng.");render()}
function buyXP(){if(state.gold<4||state.level>=10||state.ended)return;state.gold-=4;state.xp+=4;if(state.xp>=4){state.xp-=4;state.level++;log("Lên cấp "+state.level+".")}else log("Mua 4 kinh nghiệm.");render()}
function evaluateShop(){let best=-1,idx=-1;state.shop.forEach((c,i)=>{if(!c||state.gold<c.cost)return;let copies=[...state.board,...state.bench].filter(x=>x.id===c.id).length;let roleNeed=state.board.length<state.level?(c.role==="tank"&&!state.board.some(x=>x.role==="tank")?5: c.role==="ad"||c.role==="ap"?4:1):0;let score=c.cost<=state.gold?copies*5+roleNeed+c.atk*.25+c.hp*.1:0;if(score>best){best=score;idx=i}});return idx}
function aiAction(){if(state.ended)return;let team=[...state.board,...state.bench];let tanks=team.filter(c=>c.role==="tank").length,carry=team.filter(c=>c.role==="ad"||c.role==="ap").length;
 if(state.hp<=35&&state.gold>=2){let i=evaluateShop();if(i>=0&&buy(i,true))return; if(state.gold>=2){roll();return}}
 if(state.level<7&&state.gold>=50){buyXP();return}
 if(state.board.length<state.level){let i=evaluateShop();if(i>=0&&buy(i,true))return}
 if(state.gold>=50&&state.level<8){buyXP();return}
 if(state.gold>=2&&state.board.length>=state.level&&state.round%2===0){roll();let i=evaluateShop();if(i>=0)buy(i,true);return}
 if(state.gold>=4&&state.level<8&&state.board.length>=state.level){buyXP();return}
 log("AI giữ vàng và giữ đội hình ở vòng này.");}
function combat(){let ours=teamPower(state.board);let enemy=18+state.round*4+Math.random()*12;let diff=ours-enemy;let won=diff>=0;let damage=won?0:Math.min(18,Math.ceil(Math.abs(diff)/3)+2);state.hp-=damage;log((won?"Thắng vòng ":"Thua vòng ")+state.round+" · sức mạnh đội "+ours.toFixed(1)+" / đối thủ "+enemy.toFixed(1)+(damage?" · mất "+damage+" máu":""));state.gold+=5+Math.min(5,Math.floor(state.gold/10));state.round++;if(state.hp<=0){state.hp=0;state.ended=true;log("Trận kết thúc. Hãy bắt đầu trận mới.")}makeShop()}
function nextRound(){if(state.ended)return;aiAction();combat();render()}
function render(){ $("round").textContent=state.round;$("hp").textContent=state.hp;$("gold").textContent=state.gold;$("level").textContent=state.level;let t=countTrait([...state.board,...state.bench]);$("traits").innerHTML="Tộc/hệ mô phỏng: "+Object.entries(t).map(([k,v])=>`<span class="tag">${k} ${v}</span>`).join("");$("board").innerHTML=state.board.map(c=>`<div class="unit"><b>${c.name}</b><small>${c.role} · ${c.star}★</small></div>`).join("")||'<div class="muted">Bàn đấu đang trống</div>';let all=[...state.shop];$("shop").innerHTML=all.map((c,i)=>c?`<button data-i="${i}">${c.name}<span>${c.cost} vàng</span></button>`:`<button disabled>Đã mua</button>`).join("");$("shop").querySelectorAll("button[data-i]").forEach(b=>b.addEventListener("click",()=>buy(Number(b.dataset.i))));$("refresh").disabled=state.gold<2||state.ended;$("xp").disabled=state.gold<4||state.ended||state.level>=10;$("ai").disabled=state.ended;$("auto").disabled=state.ended}
$("refresh").onclick=roll;$("xp").onclick=buyXP;$("ai").onclick=nextRound;$("auto").onclick=()=>{for(let i=0;i<10&&!state.ended;i++)nextRound()};$("new").onclick=newGame;
$("train").onclick=()=>{let wins=0,totalRounds=0,games=100;for(let g=0;g<games;g++){newGame();let guard=0;while(!state.ended&&guard++<30)nextRound();if(state.hp>0)wins++;totalRounds+=state.round}training={games,wins,avgRounds:(totalRounds/games).toFixed(1)};$("summary").innerHTML=`Đã mô phỏng ${games} trận · ${wins} trận còn sống sau 30 vòng · số vòng trung bình ${training.avgRounds}. <span class="warn">Chỉ là chỉ số trong game giả lập, không phải tỷ lệ thắng TFT thật.</span>`;log("Hoàn thành đợt mô phỏng 100 trận.");};
newGame();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();