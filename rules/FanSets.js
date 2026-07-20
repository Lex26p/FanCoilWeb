var id = 1
//            0      1    2     3     4     5     6     7     8     9     10     11     12     13     14     15     16     17     18     19     20     21     22
var devs = ["1_0","1_1","1_2","1_3","1_4","1_5","1_6","1_7","1_8","1_9","1_10","1_11","1_12","1_13","1_14","1_15","1_16","1_17","1_18","1_19","1_20","1_21","1_22",
           // 23     24     25     26     27     28     29     30     31     32     33
            "1_23","1_24","1_25","1_26","1_27","1_28","1_29","1_30","1_31","1_32","1_33","1_34","1_35","1_36","1_37","1_38","1_39","1_40","1_41","1_42","1_43","1_44","1_45","1_46","1_47","1_48","1_49","1_50","1_51","1_52","1_53","1_54","1_55","1_56","1_57"];






defineVirtualDevice("FanSeting-" + id, { 
  title: "Управление фанкойлами " + id,
  cells: {
    "setOll": {
      type: "pushbutton",
      order: 1
    },
    "inputTime": {
      type: "text",
      value: '',
      readonly: false,
    },
    "inputOll": {
      type: "text",
      value: '',
      readonly: false,
    },
    "factTime": {
      type: "text",
      value: '',
      readonly: false,
    },
}});

//Управление всеми фанкойлами
defineRule("eafsefs", {
  whenChanged: ["FanSeting-" + id + "/setOll"],
  then: function (newValue, devName, cellName) {

    var obg = JSON.parse(dev["FanSeting-" + id]["inputOll"]);
    for (var i = 0; i < devs.length; i++) {
      if(obg.btm[i] === 1){
        
        if(obg.power[0] === 1){
          publish("/devices/Fan-" + devs[i] + "/controls/Power/on1", obg.power[1]);
        }
        
        if(obg.mode[0] === 1){
          publish("/devices/Fan-" + devs[i] + "/controls/Mode/on1", obg.mode[1]);
        }
        
        if(obg.speed[0] === 1){
          publish("/devices/Fan-" + devs[i] + "/controls/Speed/on1", obg.speed[1]);
        }
        
        if(obg.temp[0] === 1){
          publish("/devices/Fan-" + devs[i] + "/controls/SetTemp/on1", obg.temp[1]);
        }
      }
    }

}});




// Управление по времени
defineRule("ПонедельникВКЛ", {
  when: cron('00 * * * * *'),
  then: function () {
    var date = new Date() + "";
    var obg = JSON.parse(dev["FanSeting-" + id]["inputTime"]);
    var d;
    if(new Date().getDay() === 0){
      d = 6;
    } else {
      d = new Date().getDay() - 1;
    }
    
    dev["FanSeting-" + id]["factTime"] = date.split(' ')[1].split(':')[0] + ":" + date.split(' ')[1].split(':')[1] + "  " + date.split(' ')[0].split('-')[2] + "." + date.split(' ')[0].split('-')[1] + "." + date.split(' ')[0].split('-')[0];
    
    if(obg.daysOn[d] === 1 & new Date().getHours() === obg.time[0] & new Date().getMinutes() === obg.time[1]){
      for (var i = 0; i < devs.length; i++) {
        if(obg.btm[i] === 1){
          publish("/devices/Fan-" + devs[i] + "/controls/Power/on1", 1);
          if(obg.mode[0] === 1){
            publish("/devices/Fan-" + devs[i] + "/controls/Mode/on1", obg.mode[1]);
          }
          if(obg.speed[0] === 1){
            publish("/devices/Fan-" + devs[i] + "/controls/Speed/on1", obg.speed[1]);
          }
          if(obg.temp[0] === 1){
            publish("/devices/Fan-" + devs[i] + "/controls/SetTemp/on1", obg.temp[1]);
          }
        }
      }
    } else if (obg.daysOff[d] === 1 & new Date().getHours() === obg.time[2] & new Date().getMinutes() === obg.time[3]){
      for (var i = 0; i < devs.length; i++) {
        if(obg.btm[i] === 1){
          publish("/devices/Fan-" + devs[i] + "/controls/Power/on1", 0);
        }
      }
    }

}});
