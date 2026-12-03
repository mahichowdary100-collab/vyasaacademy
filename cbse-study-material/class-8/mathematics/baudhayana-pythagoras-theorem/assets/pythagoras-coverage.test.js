"use strict";
const {readFileSync}=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const test=require("node:test");
const read=(name)=>readFileSync(path.join(__dirname,name),"utf8");
const data=(name)=>JSON.parse(read(name).split(/=\s*(.*)/s)[1].trim().replace(/;$/,""));
const map=JSON.parse(read("pythagoras-coverage.json"));
const topics=map.topics;
const bank=data("pythagoras-bank.js").questions;
const objectives=topics.flatMap(t=>Object.keys(t.subtopics)).sort();
const covered=list=>[...new Set(list.flatMap(q=>q.subtopicIds))].sort();
const choices=q=>q.options?.length===4&&new Set(q.options).size===4&&Number.isInteger(q.correct??q.answer)&&(q.correct??q.answer)>=0&&(q.correct??q.answer)<4;
test("bank meets topic quotas, metadata and assessment diversity",()=>{
  assert.equal(bank.length,150);
  assert.equal(new Set(bank.map(q=>q.prompt)).size,150);
  assert.equal(new Set(bank.map(q=>q.id)).size,150);
  assert.deepEqual(covered(bank),objectives);
  assert.ok(bank.filter(q=>q.options).every(choices));
  assert.ok(bank.filter(q=>q.image).length>=50);
  assert.ok(bank.filter(q=>q.skill==="reason").length>=20);
  assert.ok(bank.filter(q=>q.skill==="application").length>=20);
  for(const t of topics)assert.equal(bank.filter(q=>q.topicId===t.id).length,t.bank);
});
for(let i=1;i<=3;i++){
  test("quiz "+i+" has 30 items, 30 minutes and full topic coverage",()=>{
    const quiz=data("pythagoras-quiz-"+i+".js");
    assert.equal(quiz.seconds,1800);
    assert.equal(quiz.questions.length,30);
    assert.equal(Object.keys(quiz.explanations).length,30);
    assert.deepEqual(covered(quiz.questions),objectives);
    assert.ok(quiz.questions.every(q=>/^[abcd]$/.test(q.correct)));
    for(const t of topics)assert.equal(quiz.questions.filter(q=>q.topicId===t.id).length,t.quiz);
  });
  test("test "+i+" has 40 marks, 90 minutes and full topic coverage",()=>{
    const exam=data("pythagoras-test-"+i+".js");
    assert.equal(exam.seconds,5400);
    assert.equal(exam.questions.length,19);
    assert.deepEqual(covered(exam.questions),objectives);
    for(const [id,count,marks] of [["A",8,1],["B",4,2],["C",4,3],["D",2,4],["E",1,4]]){
      const group=exam.questions.filter(q=>q.section===id);
      assert.equal(group.length,count);
      assert.ok(group.every(q=>q.marks===marks));
    }
    assert.ok(exam.questions.filter(q=>q.type==="mcq").every(choices));
    for(const t of topics)assert.equal(exam.questions.reduce((sum,q)=>sum+(q.topicMarks[t.id]||0),0),t.test);
    assert.equal(exam.questions.reduce((sum,q)=>sum+q.marks,0),40);
  });
}
