"use strict";

const even = 'pointerdown';
const evenEnd   = 'pointerup';

const clos1 = document.querySelector('.view_off1'); //Закрыть уставки
const clos2 = document.querySelector('.view_off2'); //Закрыть уставки
const clos3 = document.querySelector('.view_off_time'); //Закрыть уставки расписания
const FanSet = document.querySelector('.fan_set'); //Контейнер настроек
const BTMFANOLL = document.querySelector('.BTM_FANOLL'); //Контейнер настроек
const BTMFANTIME = document.querySelector('.BTM_FANTIME'); //Контейнер настроек расписание
const setContOll = document.querySelector('.fan_set_oll'); //Контейнер настроек
const setContTime = document.querySelector('.fan_set_time'); //Контейнер настроек
const timeStatus = document.querySelector('.time_status'); //Показываем время на контроллере.
let numFan;
const cont = document.querySelector('.cont');
const item = document.querySelector('.map');
let dragging = false;
let startX = 0;
let startY = 0;
let factX = 0;
let factY = 0;
let timeH = false;
let timeM = false;
let zoomOff = true;
let r = 1.5;
const canter = 42;
let arrFanNum = [];
let subscribeTopics = [];

for (let keyID in fanSet) {
  for (let FanNum in fanSet[keyID]) {
    item.insertAdjacentHTML('beforeend', `<div class="BTM_FAN" style=" top: ${fanSet[keyID][FanNum].top}px; left: ${fanSet[keyID][FanNum].left}px;" data-fan="${FanNum}" id="/devices/Fan-${keyID}_${fanSet[keyID][FanNum].idFanTopic}/controls/Status"><span class="BTM_FAN_title" style="pointer-events: none">${FanNum}</span></div>`);
    arrFanNum.push(FanNum);
    subscribeTopics.push(`/devices/Fan-${keyID}_${fanSet[keyID][FanNum].idFanTopic}/controls/Status`);
  }
}

let conf = {
  btm: new Array(arrFanNum.length),
  mode: [0,4],
  speed: [0,4],
  temp:[0,25],
  time: [8,44,23,33],
  daysOn: [0,0,0,0,0,0,0],
  daysOff: [0,0,0,0,0,0,0],
};

let confOll = {
  btm: new Array(arrFanNum.length),
  power:[0,1],
  mode: [0,4],
  speed: [0,4],
  temp:[0,25],
};

for (let i = 0; i < arrFanNum.length; i++) { //Кнопки включить выключить управление по времени
    setContTime.children[1].insertAdjacentHTML('beforeend', `<div class="btm btm3" data-name="OnOff" data-set="1" data-item="${arrFanNum[i]}"><span class="btm3_title" style="pointer-events: none">${arrFanNum[i]}</span></div>`);
    
    setContOll.children[0].insertAdjacentHTML('beforeend', `<div class="btm btm3" data-name="OnOff" data-set="1" data-item="${arrFanNum[i]}"><span class="btm3_title" style="pointer-events: none">${arrFanNum[i]}</span></div>`);
}
setContTime.children[1].insertAdjacentHTML('beforeend', `<div class="btm btm4" data-name="OnOffOll" data-set="1"><span class="btm3_title" style="pointer-events: none">Выбрать все</span></div>`);

setContOll.children[0].insertAdjacentHTML('beforeend', `<div class="btm btm4" data-name="OnOffOll" data-set="1" data-topic="/devices/FanOll2/controls/selest/on"><span class="btm3_title" style="pointer-events: none">Выбрать все</span></div>`);


cont.addEventListener('mousedown', (e) => {
  
  dragging = true;
  factX = Number.parseInt(item.style.translate.split(' ')[0] || 0);
  factY = Number.parseInt(item.style.translate.split(' ')[1] || 0);
  startX = +e.pageX;
  startY = +e.pageY;
});

cont.addEventListener('mouseup', (e) => {
  dragging = false;
});

cont.addEventListener('mouseout', (e) => {
  dragging = false;
  });


function onWheel(e) {
  e.preventDefault();

  const up = (-e.deltaY) > 0;

  if (up) {
    if (timeH) {
      const v = +e.target.innerText;
      if (v < 23) e.target.innerText = (v < 9) ? `0${v + 1}` : String(v + 1);
    } else if (timeM) {
      const v = +e.target.innerText;
      if (v < 59) e.target.innerText = (v < 9) ? `0${v + 1}` : String(v + 1);
    } else if (zoomOff) {
      if (r < 5) r += 0.3;
    }
  } else {
    if (timeH) {
      const v = +e.target.innerText;
      if (v > 0) e.target.innerText = (v < 11) ? `0${v - 1}` : String(v - 1);
    } else if (timeM) {
      const v = +e.target.innerText;
      if (v > 0) e.target.innerText = (v < 11) ? `0${v - 1}` : String(v - 1);
    } else if (zoomOff) {
      if (r > 0.7) r -= 0.3;
    }
  }

  item.style.transform = `scale(${r})`;
}

document.addEventListener('wheel', onWheel, { passive: false });







document.addEventListener('mousemove', (e) => {
  
  if(e.target.getAttribute('data-name') === "timeH"){
    timeH = true;
  } else {
    timeH = false;
  }
  if(e.target.getAttribute('data-name') === "timeM"){
    timeM = true;
  } else {
    timeM = false;
  }
  if(dragging){
    item.style.translate = `${e.pageX - startX + factX}px ${e.pageY - startY +factY}px`;
  }
});

const client  = mqtt.connect(options);

client.on('connect', function () {
  for (let i = 0; i < subscribeTopics.length; i++) {
    client.subscribe(subscribeTopics[i]);
  }
  client.subscribe(`/devices/FanSeting-${idWeb}/controls/factTime`);
});

client.on("message", function (topic, payload) {
  if (topic.split('/')[4] === 'Alarm'){
    if(document.getElementById(topic.split('/')[2])){
      if(+payload === 0){
        document.getElementById(topic.split('/')[2]).innerText = 'Норма';
        FanSet.style.background = '#04d6bc';
      } else if(+payload === 1){
        document.getElementById(topic.split('/')[2]).innerText = 'Авария';
        FanSet.style.background = '#e00000';
      } else if(+payload === 2){
        document.getElementById(topic.split('/')[2]).innerText = 'Нет связи';
        FanSet.style.background = '#e00000';
      }
    }
    
  } else if (topic.split('/')[4] === 'AlarmCode'){
    if(document.getElementById(topic)){
      if(+payload === 0){
        document.getElementById(topic).innerText = '';
      } else {
        document.getElementById(topic).innerText = `-${+payload}`;
        FanSet.style.background = '#e00000';
      }
    }
    
  } else if (topic.split('/')[4] === 'Status'){
    if(document.getElementById(topic)){
      if(+payload === 0){
        document.getElementById(topic).style.background = 'rgb(188, 188, 188)'; //Выкл
      } else if(+payload === 1){
        document.getElementById(topic).style.background = '#93a5fd'; // Охлаждение
      } else if(+payload === 2){
        document.getElementById(topic).style.background = 'orange';//нагрев
      } else if(+payload === 3){
        document.getElementById(topic).style.background = '#04d6bc';// Осушение
      } else if(+payload === 4){
        document.getElementById(topic).style.background = 'rgb(80, 205, 80)';// Вентилятор
      } else if(+payload === 5){
        document.getElementById(topic).style.background = '#738bfe'; // Авто
      } else if(+payload === 6){
        document.getElementById(topic).style.background = '#ff5c5c'; // 
      } else if(+payload === 7){
        document.getElementById(topic).style.background = '#ff5c5c';
      }
    }
  } else if (topic.split('/')[4] === 'Temp'){
    if(document.getElementById(topic)){
      document.getElementById(topic).innerText = +payload;
    }
  } else if (topic.split('/')[4] === 'SetTemp'){
    if(document.getElementById(topic)){
      document.getElementById(topic).innerText = +payload;
    }
  } else if(topic.split('/')[4] === `Power`) {
    if(document.getElementById(topic)){
      document.getElementById(topic).children[+payload].classList.remove(`${document.getElementById(topic).children[+payload].getAttribute('data-class')}`);
      document.getElementById(topic).children[+!+payload].classList.add(`${document.getElementById(topic).children[+!+payload].getAttribute('data-class')}`);
    }
  } else if(topic.split('/')[4] === `Mode`) { // Режим работы фанкойлов
    if(document.getElementById(topic)){
    for (let i = 0; i < 5; i++) {
      document.getElementById(topic).children[i].classList.remove(`btm_act`);
    }
      // 0 - охл, 1 обогр, 2 - вент, 3 - осуш, 4 - авто,
      if(+payload >= 0 && +payload < 5){
        document.getElementById(topic).children[+payload].classList.add(`btm_act`);
      }
    }
  } else if(topic.split('/')[4] === `Speed`) { // Скорость вентилятора 
      if(document.getElementById(topic)){
      for (let i = 0; i < 4; i++) {
        document.getElementById(topic).children[i].classList.remove(`btm_act`);
      }
      if(+payload > 0 && +payload < 5){ // 0 - 0,  1 - 1,  2 - 2, 3 - 3,  4 - 0-авто, 
        document.getElementById(topic).children[+payload - 1].classList.add(`btm_act`);
      }
    }
  } else if(topic.split('/')[4].indexOf('OnOff') === 0) { // Выбор фанкойлов
    if(document.getElementById(topic)){
      if(+payload === 1){
        document.getElementById(topic).classList.add(`btm_act`);
      } else {
        document.getElementById(topic).classList.remove(`btm_act`);
      }
      document.getElementById(topic).setAttribute("data-set", `${+!+payload}`);
    }
  } else if(topic === `/devices/FanOll2/controls/PowerOll`) {
    if(document.getElementById(topic)){
      document.getElementById(topic).children[+payload].classList.remove(`${document.getElementById(topic).children[+payload].getAttribute('data-class')}`);
      document.getElementById(topic).children[+!+payload].classList.add(`${document.getElementById(topic).children[+!+payload].getAttribute('data-class')}`);
    }
  } else if (topic === '/devices/FanOll2/controls/SetTempOll'){
    if(document.getElementById(topic)){
      document.getElementById(topic).innerText = +payload;
    }
  } else if(topic === `/devices/FanOll2/controls/ModeOll`) { // Режим работы фанкойлов
    if(document.getElementById(topic)){
      for (let i = 0; i < 5; i++) {
        document.getElementById(topic).children[i].classList.remove(`btm_act`);
      }
      // 0 - охл, 1 обогр, 2 - вент, 3 - осуш, 4 - авто,
      if(+payload >= 0 && +payload < 5){
        document.getElementById(topic).children[+payload].classList.add(`btm_act`);
      }
    }
  } else if(topic === `/devices/FanOll2/controls/SpeedOll`) { // Скорость вентилятора 
    if(document.getElementById(topic)){
      for (let i = 0; i < 4; i++) {
        document.getElementById(topic).children[i].classList.remove(`btm_act`);
      }
      if(+payload > 0 && +payload < 5){ // 0 - 0,  1 - 1,  2 - 2, 3 - 3,  4 - 0-авто, 
        document.getElementById(topic).children[+payload - 1].classList.add(`btm_act`);
      }
    }
    
  } else if(topic.split('/')[4].indexOf('Check') > 0) { // 
    if(document.getElementById(topic)){
      if(+payload === 0){
        document.getElementById(topic).classList.add(`btm_chekN`);
        document.getElementById(topic).parentNode.children[1].classList.add(`btm_none`);
      } else {
        document.getElementById(topic).classList.remove(`btm_chekN`);
        document.getElementById(topic).parentNode.children[1].classList.remove(`btm_none`);
      }
      document.getElementById(topic).setAttribute("data-set", `${+!+payload}`);
    }
  } else if(topic === `/devices/FanSeting-${idWeb}/controls/inputTime`) { // 
    conf = JSON.parse(payload + '');
    timef(conf);
  } else if (topic === `/devices/FanSeting-${idWeb}/controls/factTime`){
    timeStatus.innerText = payload + '';
  } else if(topic === `/devices/FanSeting-${idWeb}/controls/inputOll`) { // 
    confOll = JSON.parse(payload + '');
    Ollf(confOll);
  }
});

cont.addEventListener(even, (e) => { // Открыть настройки
  if(e.target.getAttribute('data-fan')){
    numFan = +e.target.getAttribute('data-fan');
    clos1.classList.add("view_on");
    FanSet.insertAdjacentHTML('beforeend', `<span class="fan_name">Фанкойл ${+e.target.getAttribute('data-fan')}</span>
    <div class="fan_status_cont">
      <span class="fan_status_title">Статус -</span>
      <div>
      <span class="fan_status_data" id="Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}">Соединение...</span>
      <span class="fan_status_data" id="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/AlarmCode"></span>
      </div>
    </div>
    <div class="fan_status_cont">
      <span class="fan_status_title">Температура -</span>
      <span class="fan_status_data" id="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Temp">ХХ</span>
    </div>
    <div class="fan_set_cont">
      <span class="fan_set_title">Вкл/Выкл</span>
      <div class="btm_cont" id="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Power" data-topic="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Power/on1">
        <div class="btm" data-class="btm_act" data-set="1"><img class="btm_img" src="./sk/images/ON.svg" style="pointer-events: none"></div>
        <div class="btm" data-class="btm_act_red" data-set="0"><img class="btm_img" src="./sk/images/OFF.svg" style="pointer-events: none"></div>
      </div>
    </div>
    <div class="fan_set_cont">
      <span class="fan_set_title">Уставка темп.</span>
      <div class="btm_cont" data-topic="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/SetTemp/on1">
        <div class="btm" data-temp="0"><img class="btm_img" src="./sk/images/minus.svg" style="pointer-events: none"></div>
        <div class="btm btm2" ><span class="set_temp" id="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/SetTemp">XX</span></div>
        <div class="btm" data-temp="1"><img class="btm_img" src="./sk/images/plus.svg" style="pointer-events: none"></div>
      </div>
    </div>
    <div class="fan_set_cont">
      <span class="fan_set_title">Режим работы</span>
      <div class="btm_cont" id="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Mode" data-topic="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Mode/on1">
        <div class="btm" data-set="0"><img class="btm_img" src="./sk/images/COLD.svg" style="pointer-events: none"></div>
        <div class="btm" data-set="1"><img class="btm_img" src="./sk/images/HOT.svg" style="pointer-events: none"></div>
        <div class="btm" data-set="2"><img class="btm_img" src="./sk/images/dry.svg" style="pointer-events: none"></div>
        <div class="btm" data-set="3"><img class="btm_img" src="./sk/images/vent-mid.svg" style="pointer-events: none"></div>
        <div class="btm" data-set="4"><img class="btm_img" src="./sk/images/AUT.svg" style="pointer-events: none"></div>
      </div>
    </div>
    <div class="fan_set_cont">
      <span class="fan_set_title">Скорость вент.</span>
      <div class="btm_cont" id="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Speed" data-topic="/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Speed/on1">
        <div class="btm" data-set="1"><img class="btm_img" src="./sk/images/vent-low.svg" style="pointer-events: none" alt="airplane"></div>
        <div class="btm" data-set="2"><img class="btm_img" src="./sk/images/vent-mid.svg" style="pointer-events: none" alt="airplane"></div>
        <div class="btm" data-set="3"><img class="btm_img" src="./sk/images/vent-max.svg" style="pointer-events: none" alt="airplane"></div>
        <div class="btm" data-set="4"><img class="btm_img" src="./sk/images/AUT.svg" style="pointer-events: none" alt="airplane"></div>
      </div>
    </div>`);

    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Temp`);
    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/SetTemp`);
    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Alarm`);
    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Power`);
    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Mode`);
    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/Speed`);
    client.subscribe(`/devices/Fan-${e.target.getAttribute('id').split('-')[1].split('/')[0]}/controls/AlarmCode`);
    zoomOff = false;
  }
  
});

BTMFANOLL.addEventListener(even, (e) => { // Открыть настройки управление всеми
  clos2.classList.add("view_on");
  client.subscribe(`/devices/FanSeting-${idWeb}/controls/inputOll`);
  zoomOff = false;
});


// BTMFANOLL.addEventListener(even, (e) => { // Открыть настройки
//   clos2.classList.add("view_on");
//   client.subscribe(`/devices/FanOll2/controls/PowerOll`);
//   client.subscribe(`/devices/FanOll2/controls/ModeOll`);
//   client.subscribe(`/devices/FanOll2/controls/SpeedOll`);
//   client.subscribe(`/devices/FanOll2/controls/SetTempOll`);
//   client.subscribe(`/devices/FanOll2/controls/PowerCheck`);
//   client.subscribe(`/devices/FanOll2/controls/SetTempCheck`);
//   client.subscribe(`/devices/FanOll2/controls/ModeCheck`);
//   client.subscribe(`/devices/FanOll2/controls/SpeedCheck`);
//   for (let i = 1; i < canter; i++) {
//     if(i != 5 && i != 6){
//       client.subscribe(`/devices/FanOll2/controls/OnOff${i}`);
//     }
//   }
//   zoomOff = false;
// }); 


function Ollf(data){ //Функция настройки веба управления всеми
  for (let i = 0; i < arrFanNum.length; i++) {
      if(data.btm[i] === 1){ // Отображение включения выключения одного фанкойла
        setContOll.children[0].children[i].classList.add(`btm_act`)
      } else {
        setContOll.children[0].children[i].classList.remove(`btm_act`)
      }
      setContOll.children[0].children[i].setAttribute("data-set", `${+!+data.btm[i]}`);
  }

  if(data.power[1] === 1){
    setContOll.children[1].children[3].children[1].classList.remove(`btm_act_red`);
    setContOll.children[1].children[3].children[0].classList.add(`btm_act`);
  } else {
    setContOll.children[1].children[3].children[0].classList.remove(`btm_act`);
    setContOll.children[1].children[3].children[1].classList.add(`btm_act_red`);
  }

  setContOll.children[1].children[3].setAttribute("data-set", `${data.power[1]}`);

  if(data.power[0] === 0){
    setContOll.children[1].children[0].classList.add(`btm_chekN`);
    setContOll.children[1].children[1].classList.add(`btm_none`);
    setContOll.children[1].children[0].setAttribute("data-set", `1`);
  } else {
    setContOll.children[1].children[0].classList.remove(`btm_chekN`);
    setContOll.children[1].children[1].classList.remove(`btm_none`);
    setContOll.children[1].children[0].setAttribute("data-set", `0`);
  }


  setContOll.children[2].children[3].children[1].children[0].innerText = data.temp[1]; //Отображение уствки температуры
  if(data.temp[0] === 0){ //Включение и отключение уставки температуры
    setContOll.children[2].children[0].classList.add(`btm_chekN`);
    setContOll.children[2].children[1].classList.add(`btm_none`);
    setContOll.children[2].children[0].setAttribute("data-set", `1`);
  } else {
    setContOll.children[2].children[0].classList.remove(`btm_chekN`);
    setContOll.children[2].children[1].classList.remove(`btm_none`);
    setContOll.children[2].children[0].setAttribute("data-set", `0`);
  }
  for (let i = 0; i < 5; i++) {
    setContOll.children[3].children[3].children[i].classList.remove(`btm_act`);
  }

  setContOll.children[3].children[3].children[data.mode[1]].classList.add(`btm_act`);
  setContOll.children[3].children[3].setAttribute("data-set", `${data.mode[1]}`);
  if(data.mode[0] === 0){
    setContOll.children[3].children[0].classList.add(`btm_chekN`);
    setContOll.children[3].children[1].classList.add(`btm_none`);
    setContOll.children[3].children[0].setAttribute("data-set", `1`);
  } else {
    setContOll.children[3].children[0].classList.remove(`btm_chekN`);
    setContOll.children[3].children[1].classList.remove(`btm_none`);
    setContOll.children[3].children[0].setAttribute("data-set", `0`);
  }
  for (let i = 0; i < 4; i++) {
    setContOll.children[4].children[3].children[i].classList.remove(`btm_act`);
  }
  setContOll.children[4].children[3].children[data.speed[1] - 1].classList.add(`btm_act`)
  setContOll.children[4].children[3].setAttribute("data-set", `${data.speed[1]}`);
  if(data.speed[0] === 0){
    setContOll.children[4].children[0].classList.add(`btm_chekN`);
    setContOll.children[4].children[1].classList.add(`btm_none`);
    setContOll.children[4].children[0].setAttribute("data-set", `1`);
  } else {
    setContOll.children[4].children[0].classList.remove(`btm_chekN`);
    setContOll.children[4].children[1].classList.remove(`btm_none`);
    setContOll.children[4].children[0].setAttribute("data-set", `0`);
  }
}

setContOll.addEventListener(even, (e) => { // Обработка нажатий.
    if(e.target.getAttribute('data-name') === "OnOff"){
        if(e.target.getAttribute('data-set') === "1"){
            e.target.classList.add(`btm_act`);
            e.target.setAttribute("data-set", `0`);
        } else {
            e.target.classList.remove(`btm_act`);
            e.target.setAttribute("data-set", `1`);
        }

    } else if(e.target.getAttribute('data-name') === "OnOffOll"){
        if(e.target.getAttribute('data-set') === "1"){
            setContOll.children[0].lastChild.setAttribute("data-set", `0`);
            for (let i = 0; i < arrFanNum.length; i++) {
                setContOll.children[0].children[i].classList.add(`btm_act`)
                setContOll.children[0].children[i].setAttribute("data-set", `0`);
            }
            setContOll.children[0].lastChild.lastChild.innerText = "Очистить все"
        } else {
            for (let i = 0; i < arrFanNum.length; i++) {
                setContOll.children[0].children[i].classList.remove(`btm_act`)
                setContOll.children[0].children[i].setAttribute("data-set", `1`);
            }
            e.target.setAttribute("data-set", `1`);
            e.target.children[0].innerText = "Выбрать все"
        }
    } else if(e.target.getAttribute('data-name') === "PowerChek"){  // вкл/выкл
        if(e.target.getAttribute('data-set') === "1"){
            setContOll.children[1].children[1].classList.remove(`btm_none`);
            e.target.classList.remove(`btm_chekN`)
            e.target.setAttribute("data-set", `0`);
        } else {
            setContOll.children[1].children[1].classList.add(`btm_none`);
            e.target.classList.add(`btm_chekN`)
            e.target.setAttribute("data-set", `1`);
        }
    } else if(e.target.getAttribute('data-name') === "PowerBTM"){

        if(e.target.getAttribute('data-set') === "1"){
            e.target.parentNode.children[0].classList.add(`btm_act`);
            e.target.parentNode.children[1].classList.remove(`btm_act_red`);
        } else {
            e.target.parentNode.children[0].classList.remove(`btm_act`);
            e.target.parentNode.children[1].classList.add(`btm_act_red`);
        }
        e.target.parentNode.setAttribute("data-set", `${e.target.getAttribute('data-set')}`);
    } else if(e.target.getAttribute('data-name') === "tempChek"){
        if(e.target.getAttribute('data-set') === "1"){
            setContOll.children[2].children[1].classList.remove(`btm_none`);
            e.target.classList.remove(`btm_chekN`)
            e.target.setAttribute("data-set", `0`);
        } else {
            setContOll.children[2].children[1].classList.add(`btm_none`);
            e.target.classList.add(`btm_chekN`)
            e.target.setAttribute("data-set", `1`);
        }
    } else if(e.target.getAttribute('data-name') === "tempBTM"){
        if(e.target.getAttribute('data-temp') === "0"){
            if (+e.target.parentNode.children[1].firstChild.innerText > 18){
                e.target.parentNode.children[1].firstChild.innerText = +e.target.parentNode.children[1].firstChild.innerText - 1;
            } 
        } else if(e.target.getAttribute('data-temp') === "1"){
            if(+e.target.parentNode.children[1].firstChild.innerText < 28){
                e.target.parentNode.children[1].firstChild.innerText = +e.target.parentNode.children[1].firstChild.innerText + 1;
            } 
        }
    } else if(e.target.getAttribute('data-name') === "modeChek"){
        if(e.target.getAttribute('data-set') === "1"){
            setContOll.children[3].children[1].classList.remove(`btm_none`);
            e.target.classList.remove(`btm_chekN`)
            e.target.setAttribute("data-set", `0`);
        } else {
            setContOll.children[3].children[1].classList.add(`btm_none`);
            e.target.classList.add(`btm_chekN`)
            e.target.setAttribute("data-set", `1`);
        }
    } else if(e.target.getAttribute('data-name') === "modeBTM"){
        for (let i = 0; i < 5; i++) {
            e.target.parentNode.children[i].classList.remove(`btm_act`);
        }
        // 0 - охл, 1 обогр, 2 - вент, 3 - осуш, 4 - авто
        e.target.classList.add(`btm_act`);
        e.target.parentNode.setAttribute("data-set", `${e.target.getAttribute('data-set')}`);
    } else if(e.target.getAttribute('data-name') === "speedChek"){
        if(e.target.getAttribute('data-set') === "1"){
            setContOll.children[4].children[1].classList.remove(`btm_none`);
            e.target.classList.remove(`btm_chekN`)
            e.target.setAttribute("data-set", `0`);
        } else {
            setContOll.children[4].children[1].classList.add(`btm_none`);
            e.target.classList.add(`btm_chekN`)
            e.target.setAttribute("data-set", `1`);
        }
    } else if(e.target.getAttribute('data-name') === "speedBTM"){
        for (let i = 0; i < 4; i++) {
            e.target.parentNode.children[i].classList.remove(`btm_act`);
        }
        e.target.classList.add(`btm_act`);
        e.target.parentNode.setAttribute("data-set", `${e.target.getAttribute('data-set')}`);
    } else if(e.target.getAttribute('data-name') === "enter"){
        for (let i = 0; i < arrFanNum.length; i++) {
            confOll.btm[i] = +!+setContOll.children[0].children[i].getAttribute("data-set");
        }
        confOll.power[0] = +!+setContOll.children[1].children[0].getAttribute("data-set");
        confOll.power[1] = +setContOll.children[1].children[3].getAttribute("data-set");
        confOll.temp[0] = +!+setContOll.children[2].children[0].getAttribute("data-set");
        confOll.temp[1] = +setContOll.children[2].children[3].children[1].firstChild.innerText;
        confOll.mode[0] = +!+setContOll.children[3].children[0].getAttribute("data-set");
        confOll.mode[1] = +setContOll.children[3].children[3].getAttribute("data-set");
        confOll.speed[0] = +!+setContOll.children[4].children[0].getAttribute("data-set");
        confOll.speed[1] = +setContOll.children[4].children[3].getAttribute("data-set");
        
        clos2.classList.remove("view_on");
        client.unsubscribe(`/devices/FanSeting-${idWeb}/controls/inputOll`);
        client.publish(`/devices/FanSeting-${idWeb}/controls/inputOll/on`, JSON.stringify(confOll));
        client.publish(`/devices/FanSeting-${idWeb}/controls/setOll/on`, true);
        
        zoomOff = true;
    }

});

clos1.addEventListener(even, (e) => { // Закрыть настройки
  if(e.target.getAttribute('data-off')){
    clos1.classList.remove("view_on");
    FanSet.innerText = '';
    FanSet.style.background = '#ececec';
    client.unsubscribe(`/devices/Fan_${numFan}/controls/Temp`);
    client.unsubscribe(`/devices/Fan_${numFan}/controls/SetTemp`);
    client.unsubscribe(`/devices/Fan_${numFan}/controls/Power`);
    client.unsubscribe(`/devices/Fan_${numFan}/controls/Mode`);
    client.unsubscribe(`/devices/Fan_${numFan}/controls/Speed`);
    client.unsubscribe(`/devices/Fan_${numFan}/controls/Alarm`);
    client.unsubscribe(`/devices/Fan_${numFan}/controls/AlarmCode`);
    zoomOff = true;
  }
  
});

clos2.addEventListener(even, (e) => { // Закрыть настройки
  if(e.target.getAttribute('data-off2')){
    clos2.classList.remove("view_on");
    client.unsubscribe(`/devices/FanSeting-${idWeb}/controls/inputOll`);
    zoomOff = true;
  }
});

clos3.addEventListener(even, (e) => { // Закрыть настройки
  if(e.target.getAttribute('data-off3')){
    clos3.classList.remove("view_on");
    client.unsubscribe(`/devices/FanSeting-${idWeb}/controls/inputTime`);
    zoomOff = true;
  }
});

FanSet.addEventListener(even, (e) => { // Обработка нажатий.
  
  if(e.target.getAttribute('data-set')){
    client.publish(e.target.parentNode.getAttribute('data-topic'), e.target.getAttribute('data-set'));
  } else if(e.target.getAttribute('data-temp')){
    if(+e.target.getAttribute('data-temp') === 0){
      if(+e.target.parentNode.children[1].firstChild.innerText > 18){
        client.publish(e.target.parentNode.getAttribute('data-topic'), `${+e.target.parentNode.children[1].firstChild.innerText - 1}`);
      } 
    } else if(+e.target.getAttribute('data-temp') === 1){
      if (+e.target.parentNode.children[1].firstChild.innerText < 28){
        client.publish(e.target.parentNode.getAttribute('data-topic'), `${+e.target.parentNode.children[1].firstChild.innerText + 1}`);
      }
    }
  }
});

setContTime.addEventListener(even, (e) => { // Обработка нажатий.
  if(e.target.getAttribute('data-name') === "OnOff"){
    if(e.target.getAttribute('data-set') === "1"){
      e.target.classList.add(`btm_act`);
      e.target.setAttribute("data-set", `0`);
    } else {
      e.target.classList.remove(`btm_act`);
      e.target.setAttribute("data-set", `1`);
    }

  } else if(e.target.getAttribute('data-name') === "OnOffOll"){
    if(e.target.getAttribute('data-set') === "1"){
      setContTime.children[1].lastChild.setAttribute("data-set", `0`);
      for (let i = 0; i < arrFanNum.length; i++) {
        setContTime.children[1].children[i].classList.add(`btm_act`)
        setContTime.children[1].children[i].setAttribute("data-set", `0`);
      }
      setContTime.children[1].lastChild.lastChild.innerText = "Очистить все"
    } else {
      for (let i = 0; i < arrFanNum.length; i++) {
        setContTime.children[1].children[i].classList.remove(`btm_act`)
        setContTime.children[1].children[i].setAttribute("data-set", `1`);
      }
      e.target.setAttribute("data-set", `1`);
      e.target.children[0].innerText = "Выбрать все"
    }

  } else if(e.target.getAttribute('data-name') === "OnOffDayOn"){
    if(e.target.getAttribute('data-set') === "1"){
      e.target.classList.add(`btm_act`)
      e.target.setAttribute("data-set", `0`);
    } else {
      e.target.classList.remove(`btm_act`)
      e.target.setAttribute("data-set", `1`);
    }

  } else if(e.target.getAttribute('data-name') === "OnOffDayOff"){
    if(e.target.getAttribute('data-set') === "1"){
      e.target.classList.add(`btm_act`)
      e.target.setAttribute("data-set", `0`);
    } else {
      e.target.classList.remove(`btm_act`)
      e.target.setAttribute("data-set", `1`);
    }

  } else if(e.target.getAttribute('data-name') === "tempChek"){
    if(e.target.getAttribute('data-set') === "1"){
      setContTime.children[4].children[1].classList.remove(`btm_none`);
      e.target.classList.remove(`btm_chekN`)
      e.target.setAttribute("data-set", `0`);
    } else {
      setContTime.children[4].children[1].classList.add(`btm_none`);
      e.target.classList.add(`btm_chekN`)
      e.target.setAttribute("data-set", `1`);
    }

  } else if(e.target.getAttribute('data-name') === "tempBTM"){
    if(e.target.getAttribute('data-temp') === "0"){
      if (+e.target.parentNode.children[1].firstChild.innerText > 18){
        e.target.parentNode.children[1].firstChild.innerText = +e.target.parentNode.children[1].firstChild.innerText - 1;
      } 
    } else if(e.target.getAttribute('data-temp') === "1"){
      if(+e.target.parentNode.children[1].firstChild.innerText < 28){
        e.target.parentNode.children[1].firstChild.innerText = +e.target.parentNode.children[1].firstChild.innerText + 1;
      } 
    }

  }  else if(e.target.getAttribute('data-name') === "modeChek"){
    if(e.target.getAttribute('data-set') === "1"){
      setContTime.children[5].children[1].classList.remove(`btm_none`);
      e.target.classList.remove(`btm_chekN`)
      e.target.setAttribute("data-set", `0`);
    } else {
      setContTime.children[5].children[1].classList.add(`btm_none`);
      e.target.classList.add(`btm_chekN`)
      e.target.setAttribute("data-set", `1`);
    }
  } else if(e.target.getAttribute('data-name') === "modeBTM"){
    for (let i = 0; i < 5; i++) {
      e.target.parentNode.children[i].classList.remove(`btm_act`);
    }
      // 0 - охл, 1 обогр, 2 - вент, 3 - осуш, 4 - авто
    e.target.classList.add(`btm_act`);
    e.target.parentNode.setAttribute("data-set", `${e.target.getAttribute('data-set')}`);
  } else if(e.target.getAttribute('data-name') === "speedChek"){
    if(e.target.getAttribute('data-set') === "1"){
      setContTime.children[6].children[1].classList.remove(`btm_none`);
      e.target.classList.remove(`btm_chekN`)
      e.target.setAttribute("data-set", `0`);
    } else {
      setContTime.children[6].children[1].classList.add(`btm_none`);
      e.target.classList.add(`btm_chekN`)
      e.target.setAttribute("data-set", `1`);
    }

  } else if(e.target.getAttribute('data-name') === "speedBTM"){
    for (let i = 0; i < 4; i++) {
      e.target.parentNode.children[i].classList.remove(`btm_act`);
    }
    e.target.classList.add(`btm_act`);
    e.target.parentNode.setAttribute("data-set", `${e.target.getAttribute('data-set')}`);

  } else if(e.target.getAttribute('data-name') === "enter"){
    for (let i = 0; i < arrFanNum.length; i++) {
      conf.btm[i] = +!+setContTime.children[1].children[i].getAttribute("data-set");
    }
    for (let i = 1; i < 8; i++) {//  дни недели включения
      conf.daysOn[i - 1] = +!+setContTime.children[2].children[1].children[i - 1].getAttribute("data-set");
    }
    conf.time[0] = +setContTime.children[2].children[2].children[0].innerText;
    conf.time[1] = +setContTime.children[2].children[2].children[1].innerText;
    for (let i = 1; i < 8; i++) {//  дни недели выключения
      conf.daysOff[i - 1] = +!+setContTime.children[3].children[1].children[i - 1].getAttribute("data-set");
    }
    conf.time[2] = +setContTime.children[3].children[2].children[0].innerText;
    conf.time[3] = +setContTime.children[3].children[2].children[1].innerText;
    conf.temp[0] = +!+setContTime.children[4].children[0].getAttribute("data-set");
    conf.temp[1] = +setContTime.children[4].children[3].children[1].firstChild.innerText;
    conf.mode[0] = +!+setContTime.children[5].children[0].getAttribute("data-set");
    conf.mode[1] = +setContTime.children[5].children[3].getAttribute("data-set");
    conf.speed[0] = +!+setContTime.children[6].children[0].getAttribute("data-set");
    conf.speed[1] = +setContTime.children[6].children[3].getAttribute("data-set");
    clos3.classList.remove("view_on");
    client.unsubscribe(`/devices/FanSeting-${idWeb}/controls/inputTime`);
    client.publish(`/devices/FanSeting-${idWeb}/controls/inputTime/on`, JSON.stringify(conf));
    zoomOff = true;
  } else if(e.target.getAttribute('data-name') === "timecancel"){
    clos3.classList.remove("view_on");
    client.unsubscribe(`/devices/FanSeting-${idWeb}/controls/inputTime`);
    zoomOff = true;
  }

});

BTMFANTIME.addEventListener(even, (e) => { // Открыть настройки управление по таймеру
  clos3.classList.add("view_on");
  client.subscribe(`/devices/FanSeting-${idWeb}/controls/inputTime`);
  zoomOff = false;
});

function timef(data){ //Функция настройки веба управления по времени
  for (let i = 0; i < arrFanNum.length; i++) {
      if(data.btm[i] === 1){ // Отображение включения выключения одного фанкойла
        setContTime.children[1].children[i].classList.add(`btm_act`)
      } else {
        setContTime.children[1].children[i].classList.remove(`btm_act`)
      }
      setContTime.children[1].children[i].setAttribute("data-set", `${+!+data.btm[i]}`);
  }

  for (let i = 1; i < 8; i++) {// Отображения дней недели включения
    if(data.daysOn[i - 1] === 1){
      setContTime.children[2].children[1].children[i - 1].classList.add(`btm_act`)
    } else {
      setContTime.children[2].children[1].children[i - 1].classList.remove(`btm_act`)
    }
    setContTime.children[2].children[1].children[i - 1].setAttribute("data-set", `${+!+data.daysOn[i - 1]}`);
  }

  for (let i = 1; i < 8; i++) { // Отображения дней недели выключения
    if(data.daysOff[i - 1] === 1){
      setContTime.children[3].children[1].children[i - 1].classList.add(`btm_act`)
    } else {
      setContTime.children[3].children[1].children[i - 1].classList.remove(`btm_act`)
    }
    setContTime.children[3].children[1].children[i - 1].setAttribute("data-set", `${+!+data.daysOff[i - 1]}`);
  }
  setContTime.children[4].children[3].children[1].children[0].innerText = data.temp[1]; //Отображение уствки температуры
  if(data.temp[0] === 0){ //Включение и отключение уставки температуры
    setContTime.children[4].children[0].classList.add(`btm_chekN`);
    setContTime.children[4].children[1].classList.add(`btm_none`);
    setContTime.children[4].children[0].setAttribute("data-set", `1`);
  } else {
    setContTime.children[4].children[0].classList.remove(`btm_chekN`);
    setContTime.children[4].children[1].classList.remove(`btm_none`);
    setContTime.children[4].children[0].setAttribute("data-set", `0`);
  }
  for (let i = 0; i < 5; i++) {
    setContTime.children[5].children[3].children[i].classList.remove(`btm_act`);
  }

  setContTime.children[5].children[3].children[data.mode[1]].classList.add(`btm_act`);
  setContTime.children[5].children[3].setAttribute("data-set", `${data.mode[1]}`);
  if(data.mode[0] === 0){
    setContTime.children[5].children[0].classList.add(`btm_chekN`);
    setContTime.children[5].children[1].classList.add(`btm_none`);
    setContTime.children[5].children[0].setAttribute("data-set", `1`);
  } else {
    setContTime.children[5].children[0].classList.remove(`btm_chekN`);
    setContTime.children[5].children[1].classList.remove(`btm_none`);
    setContTime.children[5].children[0].setAttribute("data-set", `0`);
  }
  for (let i = 0; i < 4; i++) {
    setContTime.children[6].children[3].children[i].classList.remove(`btm_act`);
  }
  setContTime.children[6].children[3].children[data.speed[1] - 1].classList.add(`btm_act`)
  setContTime.children[6].children[3].setAttribute("data-set", `${data.speed[1]}`);
  if(data.speed[0] === 0){
    setContTime.children[6].children[0].classList.add(`btm_chekN`);
    setContTime.children[6].children[1].classList.add(`btm_none`);
    setContTime.children[6].children[0].setAttribute("data-set", `1`);
  } else {
    setContTime.children[6].children[0].classList.remove(`btm_chekN`);
    setContTime.children[6].children[1].classList.remove(`btm_none`);
    setContTime.children[6].children[0].setAttribute("data-set", `0`);
  }
  setContTime.children[2].children[2].children[0].innerText = (data.time[0] < 9) ? `0${data.time[0]}` : data.time[0];
  setContTime.children[2].children[2].children[1].innerText = (data.time[1] < 9) ? `0${data.time[1]}` : data.time[1];
  setContTime.children[3].children[2].children[0].innerText = (data.time[2] < 9) ? `0${data.time[2]}` : data.time[2];
  setContTime.children[3].children[2].children[1].innerText = (data.time[3] < 9) ? `0${data.time[3]}` : data.time[3];
}