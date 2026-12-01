(function(root,make){
  const data=make();
  if(typeof module==="object"&&module.exports)module.exports=data;
  else root.GrowthLessons=data;
})(globalThis,function(){
  const life=[
    ["Childhood","Growth, learning and increasing independence occur.","Childhood"],
    ["Adolescence","Puberty occurs in this broad stage of changing abilities, emotions and social roles.","Adolescence"],
    ["Adulthood","Development and learning continue throughout adult life.","Adulthood"]
  ];
  const curves=[
    ["Fictional record A",[12,19,27,43,66,82,88]],
    ["Fictional record B",[9,18,32,55,69,76,83]]
  ];
  const phases=[
    ["Menstruation","Part of the uterine lining sheds with blood and tissue.","Shedding"],
    ["Lining rebuilds","Hormonal signals can support growth of the uterine lining.","Rebuilding"],
    ["Possible ovulation","An ovary may release an egg. Ovulation does not occur in every cycle.","Possible release"],
    ["Later changes","Hormone changes can lead to another period if pregnancy does not begin.","Later changes"]
  ];
  const endocrine=[
    ["Pituitary","Below the brain","Releases several hormones, including growth hormone."],
    ["Thyroid","Front of the neck","Makes hormones important for metabolism and growth."],
    ["Adrenal glands","Above the kidneys","Produce hormones that participate in responses including stress."],
    ["Ovaries","Within the lower pelvis","Can release egg cells and make hormones such as oestrogens and progesterone."],
    ["Testes","In the scrotum below the trunk","Can produce sperm and make testosterone."]
  ];
  const physical=[
    ["Height and body proportions","Growth can speed up for a time. The timing and extent vary."],
    ["Voice","The larynx grows. Vocal folds can lengthen or thicken, changing pitch."],
    ["Body hair","Hair can grow under the arms and in the pubic area. Facial hair varies widely."],
    ["Skin","Sweat and oil production can increase. Blocked follicles can contribute to acne."],
    ["Body shape and breasts","Body proportions can change. Breast development commonly occurs in girls, with variation."]
  ];
  const scenes={
    centre:["Human Growth and Development Discovery Centre","timeline","Choose a topic to begin.",[
      ["Growth and development","Growth includes changes in size. Development includes changes in abilities and function.","timeline"],
      ["Puberty","Puberty includes biological maturation. Its timing varies.","physical"],
      ["Hormones","The body uses chemical signals to coordinate many changes.","hormones"],
      ["Habits and support","Varied meals, movement, rest and trusted support can help.","day"]]],
    physical:["Physical Changes Explorer","changes","Explore common changes without rating individuals.",physical],
    skin:["Skin and Gland Explorer","skin","Compare pathways in a simplified skin cross-section.",[
      ["Sweat gland","Sweat passes through a duct. Evaporation can help cool the skin."],
      ["Sebaceous gland","Sebum usually enters a hair follicle. A follicle can become blocked."],
      ["Inflamed follicle","Blocked follicles and inflammation can contribute to pimples. Avoid picking or harsh scrubbing."]]],
    hormones:["Hormone Communication Laboratory","signals","Trace a general messenger signal and a responsive cell.",[
      ["Release","An endocrine gland releases a hormone into the blood."],
      ["Transport","The bloodstream carries a hormone to different tissues."],
      ["Response","A responsive cell has a suitable receptor and response pathway."]]],
    endocrine:["Interactive Endocrine System Explorer","endo","Optional enrichment with simplified anatomical locations.",endocrine.map(([name,position,desc])=>[name,position+". "+desc])],
    periodcare:["Menstrual Hygiene Learning Centre","hygiene","Choose a fictional classroom care topic.",[
      ["Clean products","Use a suitable clean product as instructed. Wash hands before and after a change."],
      ["Disposal","Wrap used disposable products and use the designated bin."],
      ["School support","Private facilities, water, handwashing and products support comfort and participation."],
      ["Asking for help","A trusted adult or health professional can help with pain, bleeding or worries that interfere with daily activities."]]],
    bone:["Bone Health Explorer","bones","Compare contributions to bone health with no personal measurements.",[
      ["Calcium","Calcium is an important mineral for bones and teeth."],
      ["Vitamin D","Vitamin D helps the body absorb calcium."],
      ["Accessible movement","Appropriate movement supports bones and muscles. Choose activities that suit access and comfort."],
      ["Rest and nutrition","Adequate rest and a variety of foods support healthy development."]]]
  };
  const foods=[
    [["Roti","Whole grain and energy"],["Rice","Grain and energy"],["Millet","Grain and energy"]],
    [["Dal","Plant protein and iron"],["Curd","Protein and calcium"],["Tofu","Plant protein"],["Egg","Protein and vitamin B12"]],
    [["Leafy vegetables","Fibre and micronutrients"],["Guava","Fibre and vitamin C"],["Seasonal vegetables","Fibre and varied micronutrients"]],
    [["Water","Hydration"],["Unsweetened chaas","Fluids and some nutrients"]]
  ];
  const routines=[
    [["Pack a varied meal and water","Food variety and hydration."],["Pack only a sweet snack","A snack alone gives fewer food groups in this example."],["Skip the meal","An available varied meal is a better way to include nutrients."]],
    [["Walk, dance or use adapted movement","Accessible activity can support well-being."],["Help with a safe active household task","Everyday activity can be practical and enjoyable."],["Avoid taking any movement break","Adding an accessible movement break can help some routines."]],
    [["Allow time to wind down and sleep","Regular rest helps attention and recovery."],["Stay up long after planned bedtime","Less time for sleep can leave a person tired."],["Plan a quiet reading or resting period","Rest can help; allow time for regular sleep too."]]
  ];
  const quiz={
    match:["Hormone and Function Matching Challenge","signals",[
      ["Which gland releases growth hormone?",["Thyroid","Pituitary","Sweat gland"],1,"The pituitary releases growth hormone as well as other signals."],
      ["Where might a chemical messenger travel after an endocrine gland releases it?",["Only into hair","Through the bloodstream","Only through a sweat duct"],1,"Endocrine hormones travel in the blood."],
      ["Which part of a cell helps it respond to a hormone?",["A suitable receptor","A skin pore","A vocal fold"],0,"The target cell needs a way to receive and act on the signal."]]],
    nutrient:["Nutrient Detective","meal",[
      ["Which nutrient is part of haemoglobin?",["Iron","Water","Vitamin D"],0,"Haemoglobin contains iron and carries oxygen."],
      ["Which vitamin supports calcium absorption?",["Vitamin B12","Vitamin D","Vitamin C only"],1,"Vitamin D helps the body absorb calcium."],
      ["Choose a source of protein for a vegetarian meal.",["Water","Sugar","Dal"],2,"Dal and other pulses contribute protein."]]],
    hygiene:["Personal Hygiene Challenge","hygiene",[
      ["Choose a gentle skin-care practice.",["Pick pimples","Wash gently","Use harsh scrubbing"],1,"Gentle care avoids irritating the skin and picking can make inflammation worse."],
      ["Where should a wrapped disposable pad go?",["Designated bin","On the floor","In the classroom sink"],0,"Follow designated disposal arrangements."]]],
    emotions:["Emotional Intelligence Explorer","emotions",[
      ["A fictional student feels left out. Which action supports a respectful conversation?",["Forward rumours","Ask calmly what happened","Make a public joke"],1,"A calm conversation or trusted help can support the student."],
      ["A friend in a story looks distressed for many days. What can help?",["Tell them to hide it","Ask a trusted adult for support","Post their private information"],1,"A trusted adult or professional can support them."]]],
    peer:["Peer Pressure and Responsible Choices Challenge","choices",[
      ["A fictional peer pushes someone to try tobacco. Which response is safer?",["Say no, leave and ask for help","Accept to fit in","Keep it secret and try it"],0,"A refusal and trusted support can help the person leave a risky situation."],
      ["Someone shares an embarrassing message. Which choice respects privacy?",["Forward it","Publicly guess their private details","Avoid spreading it and seek trusted help"],2,"Do not amplify cyberbullying. Seek help and report or block with support."]]],
    myth:["Adolescence Myth-Busting Arena","changes",[
      ["Which statement is correct?",["Everybody matures at the same rate","Menstruation makes someone unclean","Development timing varies"],2,"People can develop at different times and rates."],
      ["Which statement about acne is accurate?",["A pimple proves poor hygiene","Oil, follicles and inflammation can contribute","Every pimple requires a medicine"],1,"Acne can occur with ordinary hygiene and has several contributing factors."]]],
    escape:["Human Development Science Escape Room","mind",[
      ["The Growth Timeline Chamber · What do two fictional growth curves illustrate?",["Everyone grows identically","Variation in timing","A reliable adult-height predictor"],1,"The graph only illustrates general variation."],
      ["The Biological Changes Laboratory · Which is the voice box?",["Larynx","Thyroid","Ovary"],0,"The larynx contains vocal folds."],
      ["The Hormone Communication Centre · How can a tissue respond?",["Every tissue responds in the same way","The hormone turns into blood","A suitable receptor can receive the message"],2,"Responsive cells have appropriate receivers."],
      ["The Menstrual Health Knowledge Centre · What tissue sheds in a period?",["Uterine lining","Vocal fold","Skin oil gland"],0,"Part of the uterine lining sheds."],
      ["The Nutrition and Healthy Habits Laboratory · Which nutrient is part of haemoglobin?",["Vitamin D","Iron","Fibre"],1,"Iron is part of haemoglobin."],
      ["The Scientific Knowledge Vault · Which response respects private information?",["Forward it to the class","Use it to guess someone’s development","Ask for consent and protect it"],2,"People can decide what is shared about them."]]],
    bot:["Beat the Biology Bot","signals",[
      ["Foundation · Which process describes biological maturation?",["Puberty","Evaporation","Menopause"],0,"Puberty includes external changes and reproductive maturation."],
      ["Application · Which change can affect pitch?",["Changing the colour of a notebook","A change in how rapidly the vocal folds vibrate","Changing daylight alone"],1,"Vibration rate affects pitch."],
      ["Challenge · Why can two people the same age grow at different rates?",["Both must differ in health","One curve predicts their future","Development varies in its timing"],2,"Individual timing can vary."]]],
    mistake:["Find the Scientific Mistake","growth",[
      ["Which claim needs correcting?",["People grow at different rates","Every menstrual cycle lasts exactly 28 days","Sleep supports recovery"],1,"Cycle lengths vary and the diagram is illustrative."],
      ["Which inference should a learner avoid?",["A graph shows an interval","A gland sends a signal","One measurement shows how mature someone is"],2,"A single measurement is insufficient and personal measurements are private."]]],
    knowledge:["Quick Knowledge Check","mind",[
      ["What does development include?",["Changes in abilities and functions","Only height","Only hair colour"],0,"Development includes changes in functioning as well as maturation."],
      ["What makes menstrual care at school easier?",["A ban on participation","Private clean facilities and suitable products","Giving everyone the same calendar"],1,"Privacy, water and affordable products support menstrual health."]]]
  };
  return {life,curves,phases,endocrine,scenes,foods,routines,quiz};
});
