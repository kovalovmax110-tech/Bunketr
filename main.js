const state = {
  integrity: 100,
  humanity: 50,
  coins: 0,
  current: null,
  idCounter: 1
};

const sampleNames = ["Анна Коваль","Иван Петров","Мария Смирнова","Сергей Волков","Ольга Лебедева","Дмитрий Орлов","Николай Попов"];

function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min}

function todayISO(){ // yyyy-mm-dd
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
}

function createPerson(specific){ // specific optional override
  const id = state.idCounter++;
  const name = specific?.name || sampleNames[rand(0,sampleNames.length-1)];
  const passport = {
    name,
    idCode: `${1000+id}`,
    expiryDaysOffset: rand(-400,400)
  };
  const passOffset = rand(-1,1);
  const passDate = new Date();
  passDate.setDate(passDate.getDate()+passOffset);
  const pass = { name, validDate: passDate.toISOString().slice(0,10) };
  const med = { name, validUntilOffset: rand(-10,30) };
  return { uid:id, passport, pass, med, passOffset };
}

function renderCalendar(){
  document.getElementById('calendar').innerHTML = `<strong>Календарь</strong><div style="margin-top:8px">${todayISO()}</div>`;
}

function renderPersonWindow(){
  const elName = document.getElementById('person-name');
  if(!state.current){
    elName.textContent = '';
    document.getElementById('person-face').textContent = '—';
    return;
  }
  elName.textContent = state.current.passport.name + ' — ' + state.current.passport.idCode;
  document.getElementById('person-face').textContent = 'ЛИЦО';
}

function renderDocs(){
  const p = state.current;
  const pc = document.getElementById('passport-content');
  const pac = document.getElementById('pass-content');
  const mc = document.getElementById('med-content');
  if(!p){ pc.innerHTML=''; pac.innerHTML=''; mc.innerHTML=''; return; }
  const passportExpiryDate = new Date();
  passportExpiryDate.setDate(passportExpiryDate.getDate()+p.passport.expiryDaysOffset);
  pc.innerHTML = `<div><b>Имя:</b> ${p.passport.name}</div>
  <div><b>ID:</b> ${p.passport.idCode}</div>
  <div><b>Срок действия:</b> ${passportExpiryDate.toISOString().slice(0,10)}</div>`;
  pac.innerHTML = `<div><b>Имя:</b> ${p.pass.name}</div>
  <div><b>День допуска:</b> ${p.pass.validDate} ${p.passOffset===0? '(сегодня)': (p.passOffset<0? '(раньше)': '(позже)')}</div>`;
  const medDate = new Date(); medDate.setDate(medDate.getDate()+p.med.validUntilOffset);
  mc.innerHTML = `<div><b>Имя:</b> ${p.med.name}</div>
  <div><b>Годна до:</b> ${medDate.toISOString().slice(0,10)}</div>`;
}

function log(msg){
  const ul = document.getElementById('log-list');
  const li = document.createElement('li');
  li.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  ul.prepend(li);
}

function updateHUD(){ document.getElementById('integrity').textContent = state.integrity; document.getElementById('humanity').textContent = state.humanity; document.getElementById('coins').textContent = state.coins; }

function nextPerson(){
  state.current = createPerson();
  renderPersonWindow();
  renderDocs();
}

function checkMatch(){
  const p = state.current;
  if(!p) return {ok:false, reason:'Нет посетителя'};
  if(p.passport.name !== p.pass.name || p.passport.name !== p.med.name){
    return {ok:false, reason:'Имена в документах не совпадают'};
  }
  const today = new Date();
  const passportExpiry = new Date(); passportExpiry.setDate(passportExpiry.getDate()+p.passport.expiryDaysOffset);
  if(passportExpiry < new Date(today.toDateString())){
    return {ok:false, reason:'Паспорт просрочен'};
  }
  const medDate = new Date(); medDate.setDate(medDate.getDate()+p.med.validUntilOffset);
  if(medDate < new Date(today.toDateString())){
    return {ok:false, reason:'Медсправка просрочена'};
  }
  if(p.pass.validDate !== today.toISOString().slice(0,10)){
    return {ok:false, reason:'Пропуск не на сегодняшний день'};
  }
  return {ok:true};
}

document.getElementById('btn-accept').onclick = ()=>{
  const res = checkMatch();
  if(res.ok){
    state.integrity += 2; state.humanity +=1; state.coins +=1;
    log(`Пропущен ${state.current.passport.name} — всё в порядке.`);
  } else {
    state.integrity -=5; state.humanity +=1;
    log(`Ошибка: ${res.reason}. Тем не менее пропущен ${state.current.passport.name} — риск.`);
  }
  updateHUD();
  nextPerson();
};
document.getElementById('btn-deny').onclick = ()=>{
  const res = checkMatch();
  if(res.ok){
    state.integrity -=3; state.humanity -=1;
    log(`Отказан вход ${state.current.passport.name} — документы в порядке, но отказ.`);
  } else {
    state.integrity +=2;
    log(`Отказан вход ${state.current.passport.name} — причина: проверка выдала ${res.reason}.`);
  }
  updateHUD();
  nextPerson();
};
document.getElementById('btn-quarantine').onclick = ()=>{
  log(`Отправлен в карантин ${state.current?.passport?.name || 'никто'}.`);
  state.humanity -=2; state.integrity +=2;
  updateHUD();
  nextPerson();
};
document.getElementById('btn-instruction').onclick = ()=>{
  alert('Проверьте: 1) совпадение имени во всех документах; 2) срок действия паспорта; 3) срок годности медсправки; 4) пропуск должен быть именно на сегодняшнюю дату; 5) фото должно совпадать с человеком.');
};

renderCalendar();
nextPerson();
updateHUD();