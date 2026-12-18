(function(root,factory){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./beyond-engine.js"));
  else root.VyasaBeyondMissions=factory(root.VyasaBeyond);
})(globalThis,M=>{
  "use strict";
  const worlds={
    market:{title:"Decimal Market Master",model:"factory",names:["Price a fruit order","Fill the weighing tray","Split a delivery","Checkout change","Run the produce stall","Compare unit rates","Stock a bulk order","Build a price code","Calculate the daily profit","Market master delivery"],ways:["multiply","add","divide","change","multiply","divide","add","digits","change","multiply"]},
    textile:{title:"Ribbon Workshop",model:"city",names:["Cut a ribbon","Order bolts of cloth","Set a cutting guide","Divide a fabric roll","Fill a length tray","Cut a lined panel","Calibrate the ruler","Make equal strips","Choose the right code","Finish the workshop order"],ways:["divide","multiply","digits","divide","add","multiply","scale","divide","digits","multiply"]},
    fuel:{title:"Fuel Lab Rally",model:"railway",names:["Measure efficiency","Plan a route","Calibrate the tank","Calculate consumption","Refuel the convoy","Balance the fuel meter","Measure a test lap","Find the precision code","Plan the return trip","Complete the endurance test"],ways:["divide","multiply","scale","divide","add","change","divide","digits","multiply","divide"]},
    loop:{title:"Escape the Decimal Loop",model:"temple",names:["Remainder gate","Place-value lock","Repeat the sequence","Divide the access key","The zero placeholder","Mirror the decimal","Cycle chamber","Split the last clue","The rotating number","Open the final lock"],ways:["cycle","digits","cycle","divide","scale","digits","cycle","divide","cycle","digits"]},
    calendar:{title:"Leap Year Observatory",model:"galaxy",names:["First leap day","A century exception","Calibrate the seasonal clock","The 400-year reset","Add observation batches","Count a long span","Align the year wheel","Set the drift scale","Recover a calendar code","Complete the Gregorian cycle"],ways:["leap","leap","multiply","leap","add","leap","cycle","scale","digits","leap"]},
    bot:{title:"Beat the Decimal Bot",model:"bot",names:["Place-value duel","Product sprint","Divide the sample","Remainder relay","Leap year match","Balance exact change","Measure the rate","Stack the readings","Build the decimal","Grand decimal final"],ways:["digits","multiply","divide","cycle","leap","change","divide","add","digits","scale"]}
  };
  function mission(world,index,seed=0){
    const info=worlds[world],kind=info.ways[index],t=1+Math.abs(seed)%8;
    const a=M.fixed(BigInt(124+17*index+7*t),2),b=M.fixed(BigInt(12+((index+t)%13)*3),1);
    const data={kind,title:info.names[index],a,b};
    if(kind==="multiply")return {...data,target:M.format(M.product(M.dp(a),M.dp(b))),task:"Set the exact total from the measured amount and its multiplier."};
    if(kind==="divide")return {...data,target:M.expansion(M.divide(M.dp(a),M.dp(b)),42).text,ratio:M.divide(M.dp(a),M.dp(b)),task:"Divide the total into equal shares. Give the exact decimal or a fraction."};
    if(kind==="add")return {...data,target:M.format(M.add(M.dp(a),M.dp(b))),task:"Load the two measured deliveries and set their combined amount."};
    if(kind==="change"){
      const payment=M.format(M.add(M.dp(a),M.dp(b)));
      return {...data,a:payment,b:a,target:b,task:"Remove the exact charge from the amount paid to return the remaining balance."};
    }
    if(kind==="scale"){
      const places=index%2===0?2:-2;
      return {...data,places,target:M.format(M.shift(a,places)),task:"Calibrate the digits by the requested power of ten."};
    }
    if(kind==="digits"){
      const digits=[String(2+index%3),String(6+t%3),String((index+t)%2)];
      return {...data,digits,target:digits[0]+"."+digits[1]+digits[2],task:"Place all three digit tiles once. The largest digit goes in the tenths place, the smallest in the hundredths."};
    }
    if(kind==="leap"){
      const years=[4,100,200,400,800,1000,1200,1800,1900,2000][(index+t)%10];
      const calc=M.calendar(years);
      return {...data,years,target:String(calc.days),leaps:calc.leaps,task:"Set the Gregorian leap count and the total elapsed days."};
    }
    const denominators=[3,6,7,9,11,13,17,27],divisor=denominators[(index+t)%denominators.length];
    const expansion=M.expansion(M.fraction(1n,BigInt(divisor)),42);
    const repeat=expansion.text.match(/\((\d+)\)/)[1];
    return {...data,divisor,repeat,target:expansion.text,task:"Generate remainder steps, then program the repeating block. Keep any non-repeating digits before the parentheses."};
  }
  return {worlds,mission};
});
