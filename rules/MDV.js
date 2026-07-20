var ArrID = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57];
var num = 1;
//      mdv [1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20] /dev/ttyRS485-1 
defineVirtualDevice("sist-" + num, { 
  title: "Статус опроса кондиционеров " + num,
  cells: {
    "Serial": {
      type: "text",
      value: "",
      readonly: true,
    },
    "Error": {
      type: "text",
      value: "",
      readonly: true,
    },
    "GanGetID": {
      type: "value",
      value: 0,
      max: 500,
      readonly: true,
    }
}});



function Devis(ID) {
  defineVirtualDevice("Fan-" + num + "_" + ID, {
  title: "Кондиционер " + num + "-" + ID,
  cells: {
    "Temp": {
      type: "value",
      value: 0,
      max: 500,
      readonly: true,
    },
    "Alarm": {
      type: "value",
      value: 2,
      max: 500,
      readonly: true,
    },
    "AlarmCode": {
      type: "value",
      value: 2,
      max: 500,
      readonly: true,
    },
    "Blok": {
      type: "value",
      value: 0,
      max: 500,
      readonly: true,
    },
    "Status": { // 0 - выкл, 1 - холод, 2 - тепло, 3 - вент, 4 - сушка, 5 - блок, 6 - авария, 7 - нет связи,
      type: "value",
      value: 0,
      max: 500,
      readonly: true,
    },
    ///////////////////////////////////////////////
    "Power": { // 0 - Off, 1 - On.
      type: "value",
      value: 1,
      max: 500,
      readonly: true,
    },
    "Mode": { // 0 - холод, 1 - тепло, 2 - вент, 3 - сушка, 4 - авто
      type: "value",
      value: 0,
      max: 500,
      readonly: true,
    },
    "Speed": { //Скорость вентилятора 0, 1, 2, 3, 4 - авто
      type: "value",
      value: 4,
      max: 500,
      readonly: true,
    },
    "SetTemp": {
      type: "value",
      value: 21,
      max: 500,
      readonly: true,
    },
	"Blinds": { // 0 - Off, 1 - On.
      type: "value",
      value: 0,
      max: 500,
      readonly: true,
    },
    
  }});
}

ArrID.forEach(function(item, index, array) {
  Devis(item);
});

function setup_port() {
    runShellCommand ('MDV ' + "0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57" + ' /dev/ttyRS485-2 ' + num);
  //runShellCommand ('MDV 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30 /dev/ttyRS485-1 1');
}

setTimeout(setup_port, 1000);