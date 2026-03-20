
  let evenStart;
  let evenEnd;
  let evenMove;
  let evenOut;
  let bodyTouch = true;
  const SetTemp = document.querySelector('.setnemp');
if ('ontouchstart' in document.documentElement) {
  evenStart = "touchstart";
  evenEnd = "touchend";
  evenMove = "touchmove";
  evenOut = "touchcancel";
} else {
  evenStart = "mousedown";
  evenEnd = "mouseup";
  evenMove = "mousemove";
  evenOut = "mouseout";
}

//Уставка температуры

const element = document.querySelector('.scrol');
const strips = document.querySelector('.strips');
let dragging = false;
let startX = 0;

// Уставка температуры колесо
element.addEventListener(evenStart, (e) => {
  dragging = true
  startX = e.changedTouches[0].pageX - Number.parseInt(element.style.backgroundPositionX || 0)
});
element.addEventListener(evenMove, (e) => {
  if (!dragging) return
    if(e.changedTouches[0].pageX - startX >= 0 & e.changedTouches[0].pageX - startX <= 490){
      element.style.backgroundPositionX = `${e.changedTouches[0].pageX - startX}px`;
      strips.style.transform = `rotateY(${(e.changedTouches[0].pageX - startX)/6}deg)`;
      SetTemp.innerText = Math.round(28 - (e.changedTouches[0].pageX - startX)/49);
      
    }
    //SetTemp.innerText = `${e.changedTouches[0].pageX - startX}px`;
});
element.addEventListener(evenEnd, (e) => {
  if(dragging){
    dragging = false;
    if (Math.round(28 - (e.changedTouches[0].pageX - startX)/47) < 29 & Math.round(28 - (e.changedTouches[0].pageX - startX)/49) > 17){
      client.publish(`${Topic['SetTemp']}/on`, `${Math.round(28 - (e.changedTouches[0].pageX - startX)/49)}`);
    } else if(Math.round(28 - (e.changedTouches[0].pageX - startX)/49) > 28){
      client.publish(`${Topic['SetTemp']}/on`, `28`);
    } else if(Math.round(28 - (e.changedTouches[0].pageX - startX)/49) < 18){
      client.publish(`${Topic['SetTemp']}/on`, `18`);
    }
    
  }
});
element.addEventListener(evenOut, (e) => {
  if(dragging){
    dragging = false;
    if (Math.round(28 - (e.changedTouches[0].pageX - startX)/49) < 29 & Math.round(28 - (e.changedTouches[0].pageX - startX)/49) > 17){
      client.publish(`${Topic['SetTemp']}/on`, `${Math.round(28 - (e.changedTouches[0].pageX - startX)/49)}`);
    } else if(Math.round(28 - (e.changedTouches[0].pageX - startX)/49) > 28){
      client.publish(`${Topic['SetTemp']}/on`, `28`);
    } else if(Math.round(28 - (e.changedTouches[0].pageX - startX)/49) < 18){
      client.publish(`${Topic['SetTemp']}/on`, `18`);
    }
  }
});

function SentTemp(data){
  //SetTemp.innerText = data;
}

function GetTemp(data){
  //console.log(data);
  strips.style.transform = `rotateY(${((28 - data)*49)/6}deg)`
  // console.log(((28 - data)*49)/6.125);
  SetTemp.innerText = data;
  element.style.backgroundPositionX = `${(28 - data)*49}px`;
}



// // Потеря связи
// errorText = document.querySelector('.error_text'), //  попап потеряна связь текст
// popapOffline = document.querySelector('.popup__offline'); //  попап потеряна связь






// MQTT
const Topic = { 
    'TimeFact' : '/devices/time/controls/fact',
  'Temp' : '/devices/wb-msw-v4_192/controls/Temperature',
  'RH' : '/devices/wb-msw-v4_192/controls/Humidity',
  'CO2' : '/devices/wb-msw-v4_192/controls/CO2',
  'SetMode' : '/devices/climat/controls/SetMode',
  'SetTemp' : '/devices/climat/controls/SetTemp',
  'OnOff' : '/devices/climat/controls/OnOff',
  'SetSpeed' : '/devices/climat/controls/SetSpeed',
  'A-OK-1' : '/devices/A-OK-1/controls/Position',
  'A-OK-2' : '/devices/A-OK-2/controls/Position',
  'A-OK-3' : '/devices/A-OK-3/controls/Position',
  'A-OK-4' : '/devices/A-OK-4/controls/Position',
  'A-OK-5' : '/devices/A-OK-5/controls/Position',
  'A-OK-6' : '/devices/A-OK-6/controls/Position',
  "send" : "/devices/Conect/controls/send",
};
const options = {
  hostname: `${window.location.hostname}`,
  //hostname: `[2a02:6bf:8009:f206:ce03:10da:66a:fb9]`,
  //hostname: `192.168.42.1`,
  protocol: "mqtt",
  path: "/mqtt",
  port: 80
};

 const client  = mqtt.connect(options);

client.on('connect', function () {
  for (let key in Topic) {
    client.subscribe(Topic[key]);  
  }
});

// client.on('offline', function () {
//   popapOffline.classList.add('popap__open');
//   errorText.innerText = "Потеряна связь с контроллером!"
//   client.on('connect', function () {
//     errorText.innerText = "Связь восстановлена!"
//     setTimeout(() => popapOffline.classList.remove('popap__open'), 2000);
//     setTimeout(() => location.reload(), 1000);
//   });
// });

const BtmModeW = ["hoot_w", "cold_w", "auto_w"];
const BtmModeB = ["hoot_b", "cold_b", "auto_b"];
const BtmSpiidW = ["vent1_w", "vent2_w", "vent3_w", "vent4_w", "auto_w"];
const BtmSpiidB = ["vent1_b", "vent2_b", "vent3_b", "vent4_b", "auto_b"];
let IsOnCond = false;
client.on("message", function (topic, payload) {
    if (topic === Topic['TimeFact']){
        document.querySelector('.arrow_S').style.transform = `rotate(${+((payload + "").split(' ')[0].split(':')[2]) * 6}deg)`;
        document.querySelector('.arrow_M').style.transform = `rotate(${+((payload + "").split(' ')[0].split(':')[1]) * 6}deg)`;
        let H = +(payload + "").split(' ')[0].split(':')[0];
        let M = +(payload + "").split(' ')[0].split(':')[1];
        if(H <= 12){
            document.querySelector('.arrow_H').style.transform = `rotate(${(H * 30 + M / 12 * 6).toFixed(1)}deg)`;
        } else 
        {
            document.querySelector('.arrow_H').style.transform = `rotate(${((H - 12) * 30 + M / 12 * 6).toFixed(1)}deg)`;
        }
        document.querySelector('.skrin_date').innerText = (payload + "").split('  ')[1];
    } else if (topic === Topic['SetTemp']){  // Показываем уставку температуры
      GetTemp(+payload);
    } else if (topic === Topic['Temp']){  // Показываем температуру с датчика
      document.querySelector('.temp__html').innerText = (+payload).toFixed(0);
      document.querySelector('.temp_in_room_js').innerText = (+payload).toFixed(0);
    } else if (topic === Topic['CO2']){  // Показываем CO2 с датчика
      document.querySelector('.co2__html').innerText = (+payload).toFixed(0);
    } else if (topic === Topic['RH']){  // Показываем влажность с датчика
      document.querySelector('.rh__html').innerText = (+payload).toFixed(0);
    } else if (topic === Topic['SetMode']){  // Показываем режим работы
      if(+payload >= 0 & +payload <= 3){
        for (let i = 0; i < 3; i++) {
          document.querySelector('.set_mode_js').children[i].classList.remove(`btn-fan_act`);
          document.querySelector('.set_mode_js').children[i].innerText = "";
          document.querySelector('.set_mode_js').children[i].insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmModeW[i]}.svg" style="pointer-events: none" alt="airplane">`);
        }
            document.querySelector('.set_mode_js').children[+payload].classList.add("btn-fan_act");
            document.querySelector('.set_mode_js').children[+payload].innerText = "";
            document.querySelector('.set_mode_js').children[+payload].insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmModeB[+payload]}.svg" style="pointer-events: none" alt="airplane">`);
          if(IsOnCond){
            document.querySelector('.btn-fan_mode').classList.add("btn-fan_act");
            document.querySelector('.btn-fan_mode').innerText = "";
            document.querySelector('.btn-fan_mode').insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmModeB[+payload]}.svg" style="pointer-events: none" alt="airplane">`);
          } else {
            document.querySelector('.btn-fan_mode').classList.remove("btn-fan_act");
            document.querySelector('.btn-fan_mode').innerText = "";
            document.querySelector('.btn-fan_mode').insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmModeW[+payload]}.svg" style="pointer-events: none" alt="airplane">`);
          }
      }
    } else if (topic === Topic['OnOff']){  // Показываем Вкл выкл кондиционер
      if(+payload === 0){
        IsOnCond = false;

        client.subscribe(Topic['SetMode']);
        client.subscribe(Topic['SetSpeed']);

        document.querySelector('.btn-fan_on-off').classList.remove("btn-fan_act");
        document.querySelector('.btn-fan_on-off').innerText = "";
        document.querySelector('.btn-fan_on-off').insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/off.svg" style="pointer-events: none" alt="airplane">`);
        document.querySelector('.btn-fan_on-off').setAttribute("data-set", `1`);
      } else if(+payload === 1) {
        IsOnCond = true;
        client.subscribe(Topic['SetMode']);
        client.subscribe(Topic['SetSpeed']);
        document.querySelector('.btn-fan_on-off').classList.add("btn-fan_act");
        document.querySelector('.btn-fan_on-off').innerText = "";
        document.querySelector('.btn-fan_on-off').insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/on.svg" style="pointer-events: none" alt="airplane">`);
        document.querySelector('.btn-fan_on-off').setAttribute("data-set", `0`);
      }
    } else if (topic === Topic['SetSpeed']){  // Показываем скорость вентилятора
      if(+payload >= 0 & +payload <= 5){
        for (let i = 0; i < 5; i++) {
          document.querySelector('.set_speed_js').children[i].classList.remove(`btn-fan_act`);
          document.querySelector('.set_speed_js').children[i].innerText = "";
          document.querySelector('.set_speed_js').children[i].insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmSpiidW[i]}.svg" style="pointer-events: none" alt="airplane">`);
        }
          document.querySelector('.set_speed_js').children[+payload].classList.add("btn-fan_act");
          document.querySelector('.set_speed_js').children[+payload].innerText = "";
          document.querySelector('.set_speed_js').children[+payload].insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmSpiidB[+payload]}.svg" style="pointer-events: none" alt="airplane">`);
        if(IsOnCond){
          if(+payload === 4){
            document.querySelector('.btn-fan_speed').classList.remove(`cont_off-img`);
          } else {
            document.querySelector('.btn-fan_speed').classList.add(`cont_off-img`);
          }
          document.querySelector('.btn-fan_speed').classList.add("btn-fan_act");
          document.querySelector('.btn-fan_speed').innerText = "";
          document.querySelector('.btn-fan_speed').insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmSpiidB[+payload]}.svg" style="pointer-events: none" alt="airplane">`);
        } else {
          document.querySelector('.btn-fan_speed').classList.remove(`cont_off-img`);
          document.querySelector('.btn-fan_speed').classList.remove(`btn-fan_act`);
          document.querySelector('.btn-fan_speed').innerText = "";
          document.querySelector('.btn-fan_speed').insertAdjacentHTML('beforeend', `<img class="btm_img" src="./sk/images/${BtmSpiidW[+payload]}.svg" style="pointer-events: none" alt="airplane">`);
        }
        
      }
    } else if(topic === Topic['send']){
    if(+payload > 0){
      setTimeout(() => client.publish(`/devices/Conect/controls/response/on`, 1), 500);
    }
  }

});
//Включить выключить кондиционер
document.querySelector('.btn-fan_on-off').addEventListener(evenStart, (e) => {
  if (e.target.getAttribute('data-set')){
    client.publish(`${Topic['OnOff']}/on`, `${e.target.getAttribute('data-set')}`);
  }
});

// Режим работы кондиционер 

document.querySelector('.btn-fan_mode').addEventListener(evenStart, (e) => { //Установить режим работы
  document.querySelector('.pop-up_mode').classList.add("pop-up_on");
});

document.querySelector('.pop-up_mode').addEventListener(evenStart, (e) => { //Установить режим работы
  if (e.target.getAttribute('data-off')){
    document.querySelector('.pop-up_mode').classList.remove("pop-up_on");
  }
  
});

document.querySelector('.set_mode_js').addEventListener(evenStart, (e) => { //Установить режим работы
  if (e.target.getAttribute('data-set')){
    client.publish(`${Topic['SetMode']}/on`, `${e.target.getAttribute('data-set')}`);
  }
  setTimeout(() => {
    document.querySelector('.pop-up_mode').classList.remove("pop-up_on");
  }, 300);
});


// Скорость вентилятора
document.querySelector('.btn-fan_speed').addEventListener(evenStart, (e) => { //Установить Скорость вентилятора
  document.querySelector('.pop-up_speed').classList.add("pop-up_on");
});

document.querySelector('.pop-up_speed').addEventListener(evenStart, (e) => { //Установить Скорость вентилятора
  if (e.target.getAttribute('data-off')){
    document.querySelector('.pop-up_speed').classList.remove("pop-up_on");
  }
  
});

document.querySelector('.set_speed_js').addEventListener(evenStart, (e) => { //Установить Скорость вентилятора
  if (e.target.getAttribute('data-set')){
    client.publish(`${Topic['SetSpeed']}/on`, `${e.target.getAttribute('data-set')}`);
  }
  setTimeout(() => {
    document.querySelector('.pop-up_speed').classList.remove("pop-up_on");
  }, 300);
});




// Шторы

document.querySelector('.btm_qrs').addEventListener(evenStart, (e) => { //Открыть настройки шторы
  document.querySelector('.pop-up_qrs_js').classList.add("pop-up_on");
});

document.querySelector('.btm_cond').addEventListener(evenStart, (e) => { //Закрыть настройки шторы
  document.querySelector('.pop-up_qrs_js').classList.remove("pop-up_on");
});



document.querySelector('.qrs_btm_cont_js').addEventListener(evenStart, (e) => { // Выбор режима управления
  if (e.target.getAttribute('data-set') === "1"){
    document.querySelector('.qrs_btm_cont_js').children[0].classList.add("btn-fan_act");
    document.querySelector('.qrs_btm_cont_js').children[1].classList.remove("btn-fan_act");
    document.querySelector('.qrs_input_cont_oll').classList.add("qrs_input_cont_oll_act");
  } else if (e.target.getAttribute('data-set') === "2"){
    document.querySelector('.qrs_btm_cont_js').children[1].classList.add("btn-fan_act");
    document.querySelector('.qrs_btm_cont_js').children[0].classList.remove("btn-fan_act");
    document.querySelector('.qrs_input_cont_oll').classList.remove("qrs_input_cont_oll_act");
  }
  
});

document.querySelector('.qrs-inputOllJS').addEventListener(evenEnd, (e) => { //Управление всеми шторами
  let n = 100 - +e.target.value;
  client.publish(`${Topic['A-OK-1']}/on`, `${n}`);
  client.publish(`${Topic['A-OK-2']}/on`, `${n}`);
  client.publish(`${Topic['A-OK-3']}/on`, `${n}`);
  client.publish(`${Topic['A-OK-4']}/on`, `${n}`);
  client.publish(`${Topic['A-OK-5']}/on`, `${n}`);
  client.publish(`${Topic['A-OK-6']}/on`, `${n}`);
});

document.querySelector('.qrs-input1JS').addEventListener(evenEnd, (e) => { //Управление шторой 1
  client.publish(`${Topic['A-OK-6']}/on`, `${100 - +e.target.value}`);
});

document.querySelector('.qrs-input2JS').addEventListener(evenEnd, (e) => { //Управление шторой 2
  client.publish(`${Topic['A-OK-5']}/on`, `${100 - +e.target.value}`);
});

document.querySelector('.qrs-input3JS').addEventListener(evenEnd, (e) => { //Управление шторой 3
  client.publish(`${Topic['A-OK-4']}/on`, `${100 - +e.target.value}`);
});

document.querySelector('.qrs-input4JS').addEventListener(evenEnd, (e) => { //Управление шторой 4
  client.publish(`${Topic['A-OK-3']}/on`, `${100 - +e.target.value}`);
});

document.querySelector('.qrs-input5JS').addEventListener(evenEnd, (e) => { //Управление шторой 5
  client.publish(`${Topic['A-OK-2']}/on`, `${100 - +e.target.value}`);
});

document.querySelector('.qrs-input6JS').addEventListener(evenEnd, (e) => { //Управление шторой 6
  client.publish(`${Topic['A-OK-1']}/on`, `${100 - +e.target.value}`);
});

let timer = 20;
let IsSkrinOn = true;
function time() { //Управление шторой 6
  if(timer > 0){
    timer -= 1;
    setTimeout(time, 1000);
  } else {
    
    IsSkrinOn = true;
    document.querySelector('.pop-up_skrin_JS').classList.add("pop-up_on");
    document.querySelector('.pop-up_qrs_js').classList.remove("pop-up_on");
    document.querySelector('.pop-up_speed').classList.remove("pop-up_on");
    document.querySelector('.pop-up_mode').classList.remove("pop-up_on");
  }
  
}

document.querySelector('.page').addEventListener(evenStart, (e) => {
  if(IsSkrinOn){
    document.querySelector('.pop-up_skrin_JS').classList.remove("pop-up_on");
    timer = 20;
    time();
    IsSkrinOn = false;
  } else {
    timer = 20;
  }
  
});