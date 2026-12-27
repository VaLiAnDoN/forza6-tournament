/* Pure achievement rules. The adapters below use the actual tournament scorers.
   No requests to Supabase, no mutation of results, no guessed PI or joker effects. */
(function(root){
'use strict';
const XP=Object.freeze({common:10,rare:25,epic:60,legendary:150,mythic:350});
const RARITIES=Object.keys(XP);
function rarityAt(a,level=1){
 const ix=Math.max(0,RARITIES.indexOf(a.r));
 return RARITIES[Math.min(RARITIES.length-1,ix+Math.max(0,Math.min((a.th?.length||1)-1,level-1)))];
}
function xpAt(a,level=1){return XP[rarityAt(a,level)]}
function reward(a,level){let xp=0;for(let i=1;i<=Math.min(level,a.th?.length||1);i++)xp+=xpAt(a,i);return xp}
const RANKS=[
[0,'Относительно здоров'],[10,'Под наблюдением'],[35,'Кашляет бензином'],[75,'Подозрение на гонщика'],[135,'Пациент'],[225,'Палатный гонщик'],[350,'Нарушитель режима'],[520,'Псих за рулём'],[750,'Клинический случай'],[1050,'Особо опасный пациент'],[1450,'Не подлежит выписке'],[1950,'Окончательный диагноз'],[2550,'Неизлечимый'],[3250,'Медицина бессильна'],[4050,'Профессиональный псих'],[4950,'Абсолютный псих'],[5950,'Палата имени себя'],[7050,'Главврач'],[8250,'Легенда Палаты']];
const classes=['D','C','B','A','S1','S2','R'];
const stageIds=[1,3,2,4,5,7,8];
const stageNames={1:'Radiator GP',3:'Hooligans',2:'Crazy 8',4:'NASCAR',5:'Tokyo GP',7:'Tokyo Gran Prix',8:'Escape Radiator'};
const defs=[];
const def=(id,n,d,r,cat,target=1,opts={})=>defs.push({id,n,d,r,cat,target,ico:({champ:'🏆',wheel:'🎡',tachki:'🏁',cars:'🚘',race:'⏱️',joker:'🃏',secret:'❔'})[cat],...opts});
def('absolute_power','Абсолютная власть','Выиграть все гонки одного основного чемпионата.','mythic','champ');
def('wheel_sweep','Хозяин колеса','Выиграть все гонки одного розыгрыша КФ.','legendary','wheel');
def('wheel_crownless','Король без короны','Выиграть КФ, не одержав ни одной победы в дисциплинах.','epic','wheel');
def('ashes','Восставший из пепла','Стать чемпионом, занимая последнее место после первой половины основного чемпионата.','epic','champ');
def('one_point','Вырванное очко','Выиграть основной чемпионат с преимуществом ровно в одно очко.','legendary','champ');
def('again25','Опять 25','Занять второе место в трёх основных чемпионатах.','epic','champ',3);
def('improve3','Пошла родная!','Улучшать финишную позицию в трёх последовательных гонках.','common','race',3);
def('worsen3','Что пошло не так?','Ухудшать финишную позицию в трёх последовательных гонках.','common','race',3);
def('comeback2','Камбэк','Выиграть гонку после двух НФ подряд.','epic','race');
def('thin_win','На тоненького','Выиграть гонку с отрывом менее 0,010 секунды.','legendary','race');
def('clean_champ','Безупречная репутация','Завершить основной чемпионат без НФ и штрафов.','epic','champ');
def('three_types','Палата широкого профиля','Победить в основном чемпионате, КФ и отдельном ивенте.','epic','champ',3);
def('all_places','Эмоциональные качели','Занять каждое возможное финишное место за один основной чемпионат.','common','champ');
def('rain5','Человек дождя','Выиграть пять гонок в дождь.','rare','race',5);
def('night5','Ночной дозор','Выиграть пять ночных гонок.','rare','race',5);
def('meta10','Метазависимый','Провести десять гонок на одной модели автомобиля.','common','cars',10);
def('no_repeat','Гаражная полигамия','Закончить основной чемпионат, ни разу не повторив автомобиль.','rare','cars');
def('diplomat5','Автомобильный дипломат','Выиграть гонки на машинах пяти стран.','common','cars',5);
def('factory5','Заводской пациент','Выиграть гонки на пяти разных моделях одной марки.','common','cars',5);
def('old_win','Деды воевали','Выиграть на автомобиле, выпущенном до 1970 года.','common','cars');
def('electric_win','Заряженный пациент','Выиграть на электромобиле.','common','cars');
def('fe_win','Заводская модель','Выиграть на автомобиле Forza Edition.','common','cars');
def('jurassic','Юрский период','Выиграть на самой старой машине среди всех участников гонки.','common','cars');
def('international10','Международный пациент','Выиграть на машинах десяти разных стран.','rare','cars',10);
def('all_classes','Все стадии заболевания','Выиграть в каждом классе от D до R.','common','cars',7);
const stages={1:'Чтобы повернуть налево, поверни направо',3:'Мак, ты где?!',2:'Мисс Крошка',4:'Новый Кинг',5:'Мамма миа!',7:'Белиссимо!',8:'Разыскивается Молния'};
stageIds.forEach(id=>def('stage_'+id,stages[id],'Выиграть этап '+stageNames[id]+(id===3?' по времени на Unimog.':'.'),'epic','tachki'));
def('tk_title','Я — скорость','Выиграть ивент «Тачки».','legendary','tachki');
def('tk_survivor','К-Чау? КА-БУМ!','Стать единственным финишировавшим в Crazy 8.','legendary','tachki');
def('tk_radiator','Легенда Радиатор-Спрингс','Выиграть Radiator GP и Escape Radiator.','legendary','tachki',2);
def('tk_tokyo','Гонку, кудасай!','Выиграть Tokyo GP и Tokyo Gran Prix.','legendary','tachki',2);
def('tk_all','Кубок Поршня','Выиграть все семь этапов «Тачек».','mythic','tachki',7);
def('tk_no_win','Я просто хотел покататься','Финишировать на всех семи этапах без побед.','epic','tachki');
def('tk_clean','Это не машина, это танк','Финишировать на всех семи этапах.','rare','tachki',7);
def('tk_silver_nowin','Жестянки бесполезные — вот и всё!','Занять второе место в ивенте, не выиграв ни одного этапа.','epic','tachki');
def('tk_doc','Док Хадсон одобряет','Выиграть три этапа подряд.','legendary','tachki',3);
def('tk_dnf','Поворот не туда','Получить НФ на любом этапе «Тачек», кроме Hooligans.','rare','tachki');
def('tk_lastclean','Главное — не заржаветь','Занять последнее место в ивенте, финишировав на всех этапах.','rare','tachki');
def('tk_silver7','Серебряная молния','Занять второе место на всех семи этапах.','legendary','tachki',7);
def('joker_first_legend','Сердце карт','Получить первую легендарную карту.','common','joker');
def('joker_use10','Казино всегда в плюсе','Активировать десять джокеров.','common','joker',10);
def('joker_immunity','А у меня иммунитет','Успешно отразить чужую карту Иммунитетом.','common','joker');
def('joker_annul','Не в этот раз','Аннулировать легендарный джокер.','rare','joker');
def('joker_theft','Угон за 60 секунд','Выиграть гонку на украденной машине.','epic','joker');
def('joker_rent','Кредит доверия','Выиграть гонку на арендованной машине.','rare','joker');
def('joker_allin','Пан или пропал','Выиграть гонку с Ва-банком.','rare','joker');
def('joker_allin_dnf','Пан не пропал, пан проиграл','Получить НФ с Ва-банком.','rare','joker');
def('joker_reverse','UNO Reverse','Успешно применить Контратаку.','rare','joker');
def('joker_no_use','Я сам себе джокер','Выиграть основной чемпионат, имея джокеры, но не используя их.','mythic','joker');
def('joker_received20','Карточный магнат','Получить двадцать джокеров за карьеру.','common','joker',20);
def('joker_useall','Коллекционер хаоса','Активировать все разные виды джокеров.','legendary','joker');
def('joker_target3','Да вы издеваетесь','Стать целью трёх негативных карт в одной гонке.','epic','joker');
def('joker_spite','Назло всем','Выиграть гонку с двумя действующими негативными эффектами.','legendary','joker');
def('joker_lost3','Раздел имущества','Потерять три джокера из-за действий соперников за один чемпионат.','epic','joker',3);
def('joker_unused3','Заначка под матрасом','Завершить основной чемпионат с тремя неиспользованными картами или больше.','epic','joker',3);
def('joker_initial3','Лакерство передаётся дискордно-сетевым путём','Получить три легендарные карты при первоначальной раздаче.','legendary','joker',3);
def('joker_beatowner','Операция «Ы»','Обойти владельца украденной машины на ней самой.','epic','joker');
def('joker_pi','Массаж головного мозга','Выиграть с легендарным техническим бонусом +40 PI.','rare','joker');
const secret=(id,n,d,r,target=1)=>def(id,n,d,r,'secret',target,{secret:true});
secret('secret777','Три семёрки','Финишировать со временем, заканчивающимся на .777.','mythic');
secret('secret666','Дьявол в деталях','Финишировать со временем, заканчивающимся на .666.','mythic');
secret('secret_mirror','Зеркало','Финишировать за 1:23.321.','mythic');
secret('secret_mission','Миссия провалена успешно','Выиграть основной чемпионат с НФ в его последней гонке.','legendary');
secret('secret_planned','Так и было задумано','Финишировать последним в первой и последней гонках основного чемпионата.','rare');
secret('secret_tie','Боевая ничья','Показать абсолютно одинаковое время с соперником.','mythic');
secret('secret_evolution','Эволюция','Выиграть на одной модели в трёх разных гоночных классах.','epic',3);
secret('secret_round','Секунда в секунду','Финишировать со временем, заканчивающимся на .000.','mythic');
secret('secret123','Раз, два, три','Финишировать за 1:23.456.','mythic');
secret('secret_deja','Дежавю','Показать одинаковое время в двух разных гонках одного основного чемпионата.','mythic');
secret('secret_heavy','Стабильно тяжёлый','Финишировать последним в пяти гонках подряд без НФ.','rare',5);
secret('secret_pills','Таблетки не помогли','Получить три НФ подряд.','rare',3);
secret('secret_brick','Кирпич тоже летает','Выиграть на Mercedes-Benz Unimog вне Hooligans.','epic');
def('early_clinch','Досрочная выписка','Математически гарантировать чемпионство за пять или больше гонок до финиша.','legendary','champ');
def('final_lead','Голливудский сценарий','Впервые выйти в лидеры после финальной гонки и стать чемпионом.','legendary','champ');
def('always_lead','Палата строгого режима','Единолично лидировать после каждой гонки и стать чемпионом.','mythic','champ');
def('repeat_champ','Рецидив чемпионства','Выиграть два основных чемпионата подряд.','legendary','champ',2);
def('era_champ','Эпоха правления','Выиграть три основных чемпионата подряд.','mythic','champ',3);
def('podium3','Прописка на пьедестале','Завершить три основных чемпионата подряд в тройке лидеров.','epic','champ',3);
def('main_hero','Синдром главного героя','Выиграть первую гонку основного чемпионата.','epic','champ');
def('consolation','Утешительный приз','Лишиться лидерства основного чемпионата после финальной гонки.','rare','champ');
def('pen_champ5','Победителей не судят','Выиграть основной чемпионат со штрафами в пяти разных гонках или больше.','epic','champ',5);
def('therapy5','Групповая терапия','Завершить пять основных чемпионатов.','rare','champ',5);
def('wheel_first','Крути барабан!','Завершить первый розыгрыш КФ.','common','wheel');
def('wheel_win1','Любимчик фортуны','Выиграть первый розыгрыш КФ.','rare','wheel');
def('wheel_win3','Подкрутил колесо','Выиграть три розыгрыша КФ подряд.','legendary','wheel',3);
def('wheel_last3','Фортуна отвернулась','Занять последнее место в трёх розыгрышах КФ подряд.','rare','wheel',3);
def('wheel_all16','Универсальный пациент','Выиграть во всех дисциплинах КФ за карьеру.','epic','wheel',16);
def('wheel10','Колесо Сансары','Завершить десять розыгрышей КФ.','epic','wheel',10);
def('wheel_win5','Случайности не случайны','Выиграть пять розыгрышей КФ.','legendary','wheel',5);
def('wheel_final','Судьба распорядилась иначе','Занимать последнее место перед финальной дисциплиной КФ и в итоге победить.','epic','wheel');
def('win5','Монополия на подиум','Выиграть пять гонок подряд.','epic','race',5);
def('win10','У него что, читы?','Выиграть десять гонок подряд.','legendary','race',10);
def('win15','Остановите его кто-нибудь!','Выиграть пятнадцать гонок подряд.','mythic','race',15);
def('races100','Терапия не помогает','Принять участие в ста завершённых гонках.','rare','race',100);
def('races500','Хронический гонщик','Принять участие в пятистах завершённых гонках.','epic','race',500);
def('races1000','Палата — мой дом','Принять участие в тысяче завершённых гонок.','legendary','race',1000);
def('close_loss','В шаге от величия','Уступить победителю менее 0,010 секунды.','legendary','race');
def('close5','Дыши в затылок','Пять раз уступить победителю менее 0,1 секунды.','epic','race',5);
def('pen_race_loss','Сам себе враг','Потерять единоличную победу в гонке из-за собственных штрафных очков.','rare','race');
def('pen_title_loss','Скорость есть, дисциплины нет','Потерять чемпионство из-за собственных штрафов.','epic','champ');
def('pen5','Уважаемый рецидивист','Получить штрафы в пяти разных гонках.','common','race',5);
def('pen_most','Штрафы? Какие штрафы?','Выиграть соревнование с наибольшей суммой штрафов среди участников.','epic','race');
def('seven_cars','Семь пятниц на неделе','Выиграть семь гонок подряд на семи разных автомобилях.','rare','cars',7);
def('class_d','Таблетка с мотором','Выиграть гонку в классе D.','common','cars');
def('road_suv','Ты куда собрался?!','Выиграть шоссейную гонку на внедорожнике.','rare','cars');
def('garage_disorder','Гаражное расстройство','Использовать тридцать разных моделей в завершённых гонках.','epic','cars',30);
secret('secret_acceptance','Четыре стадии принятия','В четырёх гонках подряд получить НФ, затем 3-е, 2-е и 1-е места.','epic',4);
def('rehab','Реабилитация','Выиграть основной чемпионат после последнего места в предыдущем.','legendary','champ');
def('team_coup','Круговая порука','Стать чемпионом, хотя бы раз уступив каждому сопернику в гонке этого чемпионата.','rare','champ');
secret('secret_double','Двойная доза','Заработать два легендарных достижения по итогам одной гонки.','legendary',2);
def('orderlies','Санитаров сюда!','Выиграть три основных чемпионата, не получив ни одного НФ в них.','mythic','champ',3);
const max=(arr)=>Math.max(0,...arr);
const uniq=a=>[...new Set(a.filter(x=>x!==undefined&&x!==null&&x!==''))];
const count=(a,f)=>a.filter(f).length;
function rank(names,score,cmp){const pos={};names.forEach(p=>pos[p]=1+count(names,q=>cmp?cmp(q,p)<0:score[q]>score[p]));return pos}
function scoreOf(c,rs=c.rows,kind='net'){let scores=Object.fromEntries(c.players.map(p=>[p,0]));for(const r of rs){if(!r)continue;for(const p of c.players)scores[p]+=Number(r[kind]?.[p]||0)}return scores}
function positions(c,rs=c.rows,kind='net'){const s=scoreOf(c,rs,kind);return rank(c.players,s,c.type==='tachki'?(a,b)=>{let z=s[b]-s[a];if(z)return z;for(let i=1;i<=c.players.length;i++){z=count(rs,r=>r?.place[b]===i)-count(rs,r=>r?.place[a]===i);if(z)return z}return 0}:null)}
const sole=(p,places,names,place=1)=>places[p]===place&&count(names,q=>places[q]===place)===1;
const last=(p,places,names)=>names.length>=2&&names.includes(p)&&names.every(q=>q===p||places[p]>places[q]);
const done=c=>c.players.length>=2&&c.rows.length>0&&c.rows.every(Boolean);
const has=(r,p)=>!!r&&r.players.includes(p);
const win=(r,p)=>has(r,p)&&sole(p,r.place,r.players)&&!r.dnf[p];
const fplace=(r,p)=>has(r,p)&&!r.dnf[p]?r.place[p]:null;
const carKey=c=>c?c[1]+' '+c[2]:'';
const strictTime=x=>Number.isSafeInteger(x)&&x>0;
const consecutive=(rows,p,pred)=>{let s=0,m=0;for(const r of rows){s=has(r,p)&&pred(r)?s+1:0;m=Math.max(m,s)}return m};
const record=(a,c)=>{if(!c)return null;return {label:c.label,rows:a.map(r=>r? r.label:'Результат не внесён')}};
function evaluate(model,p){
 const out={},set=(id,v=0,detail={})=>out[id]={v,...detail},checked=(id,items,got)=>set(id,count(items,x=>got.includes(x)),{items:items.map(x=>({label:String(x),ok:got.includes(x)}))});
 const cs=model.comps.filter(c=>c.players.includes(p)),main=cs.filter(c=>c.type==='champ'),wheel=cs.filter(c=>c.type==='wheel'),tk=cs.find(c=>c.type==='tachki'),mDone=main.filter(c=>done(c)&&c.rows.some(r=>has(r,p))),wDone=wheel.filter(done);
 const rows=cs.flatMap(c=>c.rows.filter(r=>has(r,p))),wins=rows.filter(r=>win(r,p)),fin=rows.filter(r=>!r.dnf[p]),cars=rows.map(r=>r.cars[p]).filter(Boolean),winCars=wins.map(r=>r.cars[p]).filter(Boolean);
 const isChamp=c=>c.players.includes(p)&&done(c)&&sole(p,positions(c),c.players),mWin=mDone.filter(isChamp),wWin=wDone.filter(isChamp),tkWin=tk&&isChamp(tk);
 const ownSchedule=c=>c.rows.filter((r,i)=>r?has(r,p):!Array.isArray(c.schedule?.[i])||c.schedule[i].includes(p));
 const best=(arr,fn)=>max(arr.map(fn)),series=(pred,list=cs)=>best(list,c=>consecutive(ownSchedule(c),p,pred));
 const ownRows=c=>c.rows.filter(r=>has(r,p));
 const completeRun=c=>done(c)&&ownRows(c).length>0&&ownRows(c).every(r=>!r.dnf[p]);
 const clean=(c)=>completeRun(c)&&ownRows(c).every(r=>!(r.pen[p]>0||r.timed?.[p]>0));
 const cleanTitle=c=>isChamp(c)&&completeRun(c);
 const seqComps=(list,pred)=>{let n=0,b=0;for(const c of list){if(done(c)&&pred(c))n++;else n=0;b=Math.max(b,n)}return b};
 const checklist=(id,items,test)=>set(id,count(items,test),{items:items.map(x=>({label:x.label,ok:!!test(x)}))});
 const bestGroup=(id,list,fn)=>{let b=0,detail={};const ratio=x=>(x.progress||0)/Math.max(1,x.goal||1);for(const c of list){const x=fn(c);if(x.v>b||x.v===b&&ratio(x)>=ratio(detail)){b=x.v;detail=x}}set(id,b,detail)};
 const sweep=c=>done(c)&&c.rows.every(r=>win(r,p));
 for(const [id,list] of [['absolute_power',main],['wheel_sweep',wheel]])bestGroup(id,list,c=>({v:sweep(c)?1:0,progress:count(c.rows,r=>win(r,p)),goal:c.rows.length,context:c.label,items:c.rows.map((r,i)=>({label:r?.label||'Гонка '+(i+1),ok:win(r,p)}))}));
 bestGroup('wheel_crownless',wheel,c=>{const noWins=!c.rows.some(r=>win(r,p)),complete=done(c),champ=isChamp(c);return {v:champ&&noWins?1:0,context:c.label,progress:Number(noWins&&complete)+Number(champ),goal:2,items:[{label:'Без побед в дисциплинах',ok:noWins&&complete},{label:'Победа в общем зачёте',ok:champ}]}});
 bestGroup('ashes',main,c=>{
  const half=c.rows.slice(0,Math.floor(c.rows.length/2)),behind=half.length>0&&half.every(Boolean)&&last(p,positions(c,half),c.players),champ=isChamp(c);
  return {v:behind&&champ?1:0,progress:Number(behind)+Number(champ),goal:2,context:c.label,items:[{label:'Последнее место в середине чемпионата',ok:behind},{label:'Чемпионство',ok:champ}]}
 });
 bestGroup('one_point',main,c=>{
 const score=scoreOf(c),rivals=c.players.filter(q=>q!==p),gap=rivals.length?score[p]-Math.max(...rivals.map(q=>score[q])):0,champ=isChamp(c);
 return {v:champ&&gap===1?1:0,context:c.label,items:[{label:'Текущий отрыв: '+gap+' очк.',ok:gap===1},{label:'Единоличная победа в завершённом чемпионате',ok:champ}]}
 });
 set('again25',count(mDone,c=>positions(c)[p]===2));
 for(const [id,dir] of [['improve3',-1],['worsen3',1]])set(id,best(cs,c=>{let n=0,b=0,prev=null;for(const r of ownSchedule(c)){let pos=fplace(r,p);n=pos==null?0:prev!=null&&Math.sign(pos-prev)===dir?n+1:1;prev=pos;b=Math.max(b,n)}return b}));
 {let b=0,items=[];for(const c of cs){let streak=0;for(const r of ownSchedule(c)){if(!r){streak=0;continue}if(r.dnf[p]){streak=Math.min(2,streak+1);b=Math.max(b,streak)}else{if(streak===2&&win(r,p)){b=3;items=[{label:c.label+' · '+r.label,ok:true}]}streak=0}}}set('comeback2',b===3?1:0,{progress:b,goal:3,items})}
 const ownTimed=fin.filter(r=>strictTime(r.time[p])),timed=ownTimed.filter(r=>r.players.some(q=>q!==p&&strictTime(r.time[q])));
 const gap=(r)=>{const other=r.players.filter(q=>q!==p&&strictTime(r.time[q])).map(q=>r.time[q]);return r.time[p]-Math.min(...other)};
 set('thin_win',timed.some(r=>win(r,p)&&gap(r)<0&&gap(r)>-10)?1:0);
 bestGroup('clean_champ',main,c=>{const rs=ownSchedule(c);return {v:clean(c)?1:0,progress:count(rs,r=>has(r,p)&&!r.dnf[p]&&!(r.pen[p]>0||r.timed?.[p]>0)),goal:rs.length,context:c.label,items:rs.map((r,i)=>({label:r?.label||'Ожидается результат '+(i+1),ok:has(r,p)&&!r.dnf[p]&&!(r.pen[p]>0||r.timed?.[p]>0)}))}});
 checked('three_types',['Основной чемпионат','Колесо фортуны','Тематический ивент'],[mWin.length?'Основной чемпионат':'',wWin.length?'Колесо фортуны':'',tkWin?'Тематический ивент':'']);
 bestGroup('all_places',main,c=>{const vals=uniq(c.rows.map(r=>fplace(r,p))),n=Math.max(0,...(c.schedule||c.rows.map(r=>r?.players||[])).filter(ps=>ps.includes(p)).map(ps=>ps.length)),labels=Array.from({length:n},(_,i)=>i+1);return {v:done(c)&&n>=2&&labels.every(x=>vals.includes(x))?1:0,progress:count(labels,x=>vals.includes(x)),goal:n,items:labels.map(x=>({label:x+'-е место',ok:vals.includes(x)})),context:c.label}});
 {const a=wins.filter(r=>/дождь/i.test(r.weather||'')&&!/после/i.test(r.weather||''));set('rain5',a.length,{items:a.map(r=>({label:r.label,ok:true}))})}
 {const a=wins.filter(r=>/ночь/i.test(r.weather||''));set('night5',a.length,{items:a.map(r=>({label:r.label,ok:true}))})}
 const modelCount=new Map(),brandModels=new Map(),modelClasses=new Map();
 cars.forEach(c=>modelCount.set(carKey(c),(modelCount.get(carKey(c))||0)+1));
 wins.forEach(r=>{let c=r.cars[p];if(!c)return;if(!brandModels.has(c[0]))brandModels.set(c[0],new Set());brandModels.get(c[0]).add(carKey(c));if(!modelClasses.has(carKey(c)))modelClasses.set(carKey(c),new Set());if(classes.includes(r.cls[p]))modelClasses.get(carKey(c)).add(r.cls[p])});
 const groupMax=(id,m,target)=>{const a=[...m].map(([label,v])=>({label,n:typeof v==='number'?v:v.size})).sort((a,b)=>b.n-a.n);set(id,a[0]?.n||0,{items:a.slice(0,12).map(x=>({label:x.label+' · '+x.n+'/'+target,ok:x.n>=target}))})};
 groupMax('meta10',modelCount,10);groupMax('factory5',brandModels,5);
 bestGroup('no_repeat',main,c=>{const keys=ownRows(c).map(r=>carKey(r.cars[p]));let n=uniq(keys).length,goal=ownSchedule(c).length;return {v:done(c)&&goal>0&&n===goal?1:0,goal,progress:n,context:c.label,items:uniq(keys).map(x=>({label:x,ok:true}))}});
 const countries=uniq(winCars.map(c=>c[6]));set('diplomat5',countries.length,{items:countries.map(label=>({label,ok:true}))});set('international10',countries.length,{items:countries.map(label=>({label,ok:true}))});
 set('old_win',winCars.some(c=>c[1]<1970)?1:0);
 set('electric_win',winCars.some(c=>model.ev?.includes(carKey(c)))?1:0);
 set('fe_win',winCars.some(c=>/forza edition/i.test(c[2]))?1:0);
 set('jurassic',wins.some(r=>r.cars[p]&&r.players.every(q=>r.cars[q]&&(q===p||r.cars[q][1]>r.cars[p][1])))?1:0);
 const cl=uniq(wins.map(r=>r.cls[p]));checked('all_classes',classes,cl);set('class_d',cl.includes('D')?1:0);
 const tr=id=>tk?.rows[stageIds.indexOf(id)],tw=id=>win(tr(id),p),tkResults=stageIds.map(id=>({label:stageNames[id],ok:tw(id)})),tkw=count(stageIds,tw),tks=count(stageIds,id=>has(tr(id),p)&&!tr(id).dnf[p]),tkSecond=count(stageIds,id=>fplace(tr(id),p)===2);
 stageIds.forEach(id=>set('stage_'+id,tw(id)?1:0));
 set('tk_title',tkWin?1:0,{items:tk?tk.players.slice().sort((a,b)=>positions(tk)[a]-positions(tk)[b]).map(q=>({label:positions(tk)[q]+'. '+q+' · '+scoreOf(tk)[q]+' очк.',ok:q===p&&!!tkWin})):[]});set('tk_survivor',tw(2)&&count(tr(2).players,q=>!tr(2).dnf[q])===1?1:0);
 for(const [id,ids] of [['tk_radiator',[1,8]],['tk_tokyo',[5,7]],['tk_all',stageIds]])set(id,count(ids,tw),{items:ids.map(i=>({label:stageNames[i],ok:tw(i)}))});
 set('tk_clean',tks,{items:stageIds.map(id=>({label:stageNames[id],ok:has(tr(id),p)&&!tr(id).dnf[p]}))});
 set('tk_no_win',tk&&done(tk)&&tks===7&&tkw===0?1:0);
 set('tk_silver_nowin',tk&&done(tk)&&positions(tk)[p]===2&&tkw===0?1:0);
 set('tk_doc',tk?consecutive(tk.rows,p,r=>win(r,p)):0,{items:tkResults,note:'Засчитывается непрерывная серия. Победы через один этап не суммируются.'});
 set('tk_dnf',tk?.rows.some(r=>has(r,p)&&r.dnf[p])?1:0);
 set('tk_lastclean',tk&&done(tk)&&tks===7&&last(p,positions(tk),tk.players)?1:0);
 set('tk_silver7',tkSecond,{items:stageIds.map(id=>({label:stageNames[id],ok:fplace(tr(id),p)===2}))});
 // Only facts recorded by implemented joker operations. Missing telemetry is never inferred.
 const deals=model.deals||[],myDeals=deals.filter(d=>d.official===true&&Array.isArray(d.initial?.[p])&&Array.isArray(d.received?.[p])),received=myDeals.flatMap(d=>d.received?.[p]||[]),used=myDeals.flatMap(d=>d.used?.[p]||[]);
 const isLegend=i=>model.jokers?.[i]?.[1]===3;
 const jf=myDeals.map(d=>window.JX?.facts(d,p,model)||{});
 for(const id of ['joker_immunity','joker_annul','joker_theft','joker_rent','joker_allin','joker_allin_dnf','joker_reverse','joker_target3','joker_spite','joker_lost3','joker_beatowner','joker_pi'])set(id,Math.max(0,...jf.map(o=>o[id]||0)));
 set('joker_first_legend',received.some(isLegend)?1:0,{note:'Учитываются подтверждённые раздачи с журналом карт.'});
 set('joker_received20',received.length,{note:'Точное число получений ведётся с момента обновления; старые раздачи без журнала могут быть неполными.'});
 set('joker_use10',used.length);set('joker_useall',uniq(used).length,{goal:model.jokers?.length||1,items:(model.jokers||[]).map((j,i)=>({label:j[0],ok:used.includes(i)}))});
 set('joker_initial3',best(myDeals,d=>count(d.initial?.[p]||[],isLegend)),{note:'Сохраняется именно первоначальная раздача, а не текущая рука.'});
 const dealsFinished=myDeals.filter(d=>(model.active||model.comps).some(c=>String(c.id)===String(d.comp)&&c.type==='champ')&&mDone.some(c=>String(c.id)===String(d.comp)));
 set('joker_no_use',dealsFinished.some(d=>mWin.some(c=>c.id===d.comp)&&d.initial?.[p]?.length>0&&(d.used?.[p]||[]).length===0)?1:0);
 set('joker_unused3',best(dealsFinished,d=>(d.hands?.[p]||[]).length));
 set('secret777',ownTimed.some(r=>r.time[p]%1000===777)?1:0);set('secret666',ownTimed.some(r=>r.time[p]%1000===666)?1:0);
 set('secret_mirror',ownTimed.some(r=>r.time[p]===83321)?1:0);set('secret_round',ownTimed.some(r=>r.time[p]%1000===0)?1:0);set('secret123',ownTimed.some(r=>r.time[p]===83456)?1:0);
 set('secret_tie',timed.some(r=>r.players.some(q=>q!==p&&r.time[q]===r.time[p]))?1:0);
 set('secret_mission',mWin.some(c=>c.rows.at(-1)?.dnf[p])?1:0);
 set('secret_planned',mDone.some(c=>c.rows.length>=2&&fplace(c.rows[0],p)===c.rows[0].players.length&&fplace(c.rows.at(-1),p)===c.rows.at(-1).players.length)?1:0);
 groupMax('secret_evolution',modelClasses,3);
 set('secret_deja',main.some(c=>{const t=c.rows.filter(r=>has(r,p)&&strictTime(r.time[p])).map(r=>r.time[p]);return new Set(t).size<t.length})?1:0);
 set('secret_heavy',series(r=>fplace(r,p)===r.players.length));set('secret_pills',series(r=>r.dnf[p]));set('secret_brick',wins.some(r=>r.stage!==3&&/unimog/i.test(r.cars[p]?.[2]||''))?1:0);
 const clinchNote='Максимум — 30 очков за каждого соперника и ещё 1 за победу. Учитываются уже назначенные штрафы; новые штрафы могут изменить расчёт.';
 bestGroup('early_clinch',main,c=>{
  const P=c.players,plan=c.schedule||c.rows.map(r=>r?.players),N=plan.length;
  const unavailable={v:0,note:clinchNote};
  if(P.length<2||N<6||N!==c.rows.length||plan.some(ps=>!ps||ps.length<2||ps.some(q=>!P.includes(q))))return unavailable;
  const left=Object.fromEntries(P.map(q=>[q,0])),net={...left};
  const limit=ps=>(typeof GAP_CAP==='number'?GAP_CAP:30)*(ps.length-1)+1;
  for(let i=0;i<N;i++)for(const q of plan[i]){left[q]+=limit(plan[i]);net[q]-=Math.max(0,Number(c.schedulePen?.[i]?.[q]??c.rows[i]?.pen?.[q]??0)||0)}
  let best={v:0,note:clinchNote,context:c.label};
  for(let i=0;i<N-5;i++){
   const r=c.rows[i];if(!r)break;
   for(const q of plan[i]){left[q]-=limit(plan[i]);net[q]+=r.gross[q]||0}
   if(!plan[i].includes(p)&&!(p in net))continue;
   const deal=deals.find(x=>x.official&&String(x.comp)===String(c.id));
   if(window.JX?.uncertain(deal,i,N)){best={v:0,note:'Пока возможны дополнительные очки от карт или довыдачи, титул не гарантирован.',context:c.label};continue}
   const threats=P.filter(q=>q!==p).map(q=>({q,lead:net[p]-net[q],goal:left[q]+1}));
   const closest=threats.reduce((a,b)=>b.lead-b.goal<a.lead-a.goal?b:a);
   const secured=threats.every(x=>x.lead>=x.goal),valid=secured&&(!done(c)||isChamp(c));
   const current={v:Number(valid),progress:Math.max(0,Math.min(closest.lead,closest.goal)),goal:closest.goal,context:c.label+' · осталось '+(N-i-1)+' гонок',note:clinchNote,items:threats.map(x=>({label:x.q+' · отрыв '+x.lead+' / необходимо '+x.goal+' очк.',ok:x.lead>=x.goal}))};
   if(valid)return current;
   if(!best.goal||current.progress/current.goal>=best.progress/best.goal)best=current
  }
  return best
 });
 const leader=(c,n)=>sole(p,positions(c,c.rows.slice(0,n)),c.players);
 set('final_lead',mWin.some(c=>c.rows.length>1&&c.rows.slice(0,-1).every((_,i)=>positions(c,c.rows.slice(0,i+1))[p]!==1))?1:0);
 set('always_lead',mWin.some(c=>c.rows.every((_,i)=>leader(c,i+1)))?1:0);
 set('repeat_champ',seqComps(model.comps.filter(c=>c.type==='champ'),isChamp));set('era_champ',out.repeat_champ.v);
 set('podium3',seqComps(model.comps.filter(c=>c.type==='champ'),c=>c.rows.some(r=>has(r,p))&&positions(c)[p]<=3));
 set('main_hero',main.some(c=>win(c.rows[0],p))?1:0,{items:main.map(c=>({label:c.label+' · первая гонка',ok:win(c.rows[0],p)}))});
 set('consolation',mDone.some(c=>c.rows.length>1&&leader(c,c.rows.length-1)&&!isChamp(c))?1:0);
 set('pen_champ5',best(mWin,c=>count(c.rows,r=>r.pen[p]>0||r.timed?.[p]>0)));set('therapy5',mDone.length);
 set('wheel_first',wDone.length);set('wheel_win1',wWin.length);set('wheel_win3',seqComps(model.comps.filter(c=>c.type==='wheel'),isChamp));set('wheel_last3',seqComps(model.comps.filter(c=>c.type==='wheel'),c=>last(p,positions(c),c.players)));
 const disciplines=uniq(wins.filter(r=>r.wheelDisc).map(r=>r.wheelDisc));
 set('wheel_all16',disciplines.length,{goal:(model.disciplines||[]).filter(Boolean).length||16,items:(model.disciplines||[]).map((label,id)=>({label,ok:disciplines.includes(id)})).slice(1)});
 set('wheel10',wDone.length);set('wheel_win5',wWin.length);
 set('wheel_final',wWin.some(c=>c.rows.length>1&&last(p,positions(c,c.rows.slice(0,-1)),c.players))?1:0);
 const ws=series(r=>win(r,p));for(const id of ['win5','win10','win15'])set(id,ws);
 for(const id of ['races100','races500','races1000'])set(id,rows.length);
 set('close_loss',timed.some(r=>fplace(r,p)===2&&gap(r)>0&&gap(r)<10)?1:0);
 set('close5',count(timed,r=>fplace(r,p)===2&&gap(r)>0&&gap(r)<100));
 set('pen_race_loss',rows.some(r=>win(r,p)&&r.pen[p]>0&&sole(p,rank(r.players,{...r.net,[p]:r.net[p]+r.pen[p]}),r.players)&&!sole(p,rank(r.players,r.net),r.players))?1:0);
 set('pen_title_loss',mDone.some(c=>sole(p,positions(c,c.rows.map(r=>({...r,net:{...r.net,[p]:(r.net[p]||0)+(r.pen[p]||0)}}))),c.players)&&!isChamp(c)&&c.rows.some(r=>r.pen[p]>0))?1:0);
 set('pen5',count(rows,r=>r.pen[p]>0||r.timed?.[p]>0));
 set('pen_most',cs.some(c=>isChamp(c)&&scoreOf(c,c.rows,'pen')[p]>0&&sole(p,rank(c.players,scoreOf(c,c.rows,'pen')),c.players))?1:0);
 set('seven_cars',best(cs,c=>{let a=[],m=0;for(const r of ownSchedule(c)){let k=has(r,p)&&win(r,p)&&carKey(r.cars[p]);if(!k){a=[];continue}if(a.includes(k))a=a.slice(a.indexOf(k)+1);a.push(k);m=Math.max(m,a.length)}return m}));
 set('road_suv',wins.some(r=>/шоссе/i.test(r.discipline||'')&&/offroad|off.road|pickups.*4x4|sports utility/i.test(r.cars[p]?.[3]||''))?1:0);
 set('garage_disorder',modelCount.size,{items:[...modelCount.keys()].map(label=>({label,ok:true}))});
 set('secret_acceptance',best(cs,c=>{let n=0,m=0;for(const r of ownSchedule(c)){if(!has(r,p)){n=0;continue}const z=r.dnf[p]?0:fplace(r,p),a=[0,3,2,1];n=z===a[n]?n+1:z===0?1:0;m=Math.max(m,n);if(n===4)n=0}return m}));
 {const list=model.comps.filter(c=>c.type==='champ');set('rehab',list.some((c,i)=>i>0&&isChamp(c)&&done(list[i-1])&&last(p,positions(list[i-1]),list[i-1].players))?1:0)}
 bestGroup('team_coup',main,c=>{
  const defeated=c.players.filter(q=>q!==p).map(q=>({label:'Уступить '+q,ok:c.rows.some(r=>has(r,p)&&has(r,q)&&!r.dnf[q]&&(r.dnf[p]||r.place[q]<r.place[p]))}));
  const champ=isChamp(c),items=[...defeated,{label:'Стать чемпионом',ok:champ}];
  return {v:champ&&defeated.length>0&&defeated.every(x=>x.ok)?1:0,progress:items.filter(x=>x.ok).length,goal:items.length,context:c.label,items}
 });
 set('secret_double',0,{note:'Награда проверяется при сохранении нового результата, если две легендарные награды зависят именно от одной гонки.'});
 set('orderlies',count(mWin,cleanTitle),{items:mWin.map(c=>({label:c.label,ok:cleanTitle(c)}))});
 const wonCompItems=arr=>arr.map(c=>({label:c.label,ok:isChamp(c)}));
 for(const id of ['repeat_champ','era_champ','rehab','always_lead','final_lead'])if(!out[id].items)out[id].items=wonCompItems(main.filter(done));
 out.always_lead.items=main.filter(done).map(c=>({label:c.label,ok:isChamp(c)&&c.rows.every((_,i)=>leader(c,i+1))}));
 out.final_lead.items=main.filter(done).map(c=>({label:c.label,ok:isChamp(c)&&c.rows.length>1&&c.rows.slice(0,-1).every((_,i)=>positions(c,c.rows.slice(0,i+1))[p]!==1)}));
 out.consolation.items=mDone.map(c=>({label:c.label,ok:c.rows.length>1&&leader(c,c.rows.length-1)&&!isChamp(c)}));
 for(const id of ['wheel_first','wheel_win1','wheel_win3','wheel_last3','wheel10','wheel_win5'])if(!out[id].items)out[id].items=wheel.filter(done).map(c=>({label:c.label,ok:id==='wheel10'||id==='wheel_first'||(id==='wheel_last3'?last(p,positions(c),c.players):isChamp(c))}));
 out.wheel_final.items=wDone.map(c=>({label:c.label,ok:isChamp(c)&&c.rows.length>1&&last(p,positions(c,c.rows.slice(0,-1)),c.players)}));
 out.again25.items=mDone.map(c=>({label:c.label+' · '+positions(c)[p]+'-е место',ok:positions(c)[p]===2}));
 out.podium3.items=mDone.map(c=>({label:c.label+' · '+positions(c)[p]+'-е место',ok:positions(c)[p]<=3}));
 out.therapy5.items=mDone.map(c=>({label:c.label,ok:true}));
 out.pen5.items=rows.filter(r=>r.pen[p]>0||r.timed?.[p]>0).map(r=>({label:r.label+(r.pen[p]?' · −'+r.pen[p]+' очк.':'')+(r.timed?.[p]?' · +'+r.timed[p]/1000+' с':''),ok:true}));
 out.old_win.items=uniq(winCars.filter(c=>c[1]<1970).map(carKey)).map(label=>({label,ok:true}));
 out.electric_win.items=uniq(winCars.filter(c=>model.ev?.includes(carKey(c))).map(carKey)).map(label=>({label,ok:true}));
 out.fe_win.items=uniq(winCars.filter(c=>/forza edition/i.test(c[2])).map(carKey)).map(label=>({label,ok:true}));

 return out;
}
function target(a,x){return x?.goal&&['joker_useall','wheel_all16'].includes(a.id)?x.goal:a.target||1}
function level(a,x){return x&&!x.blocked&&x.v>=target(a,x)?1:0}
function title(x){return RANKS.filter(r=>r[0]<=x).at(-1)||RANKS[0]}
function nextRank(x){return RANKS.find(r=>r[0]>x)||null}
const api={defs,XP,RANKS,rarityAt,xpAt,reward,classes,stageIds,stageNames,evaluate,target,level,title,nextRank,positions,scoreOf,done,win};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.AchievementEngine=api;
})(typeof window!=='undefined'?window:globalThis);
