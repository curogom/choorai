import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questions, topics, parseScores, grade, total, recommendation } from '../src/lib/skill-check.ts';

const correct = questions.map(q => q.correct);
test('ten bilingual questions cover five topics equally', () => {
  assert.equal(questions.length, 10);
  assert.equal(topics.length, 5);
  for (const [i, topic] of topics.entries()) {
    assert.equal(questions.filter(q => q.topic === i).length, 2);
    assert.match(topic.href, /^\/[a-z]/);
    assert.ok([...topic.title, ...topic.practice].every(Boolean));
  }
  for (const q of questions) {
    assert.ok([...q.prompt, ...q.why, ...q.choices.flat()].every(Boolean));
    for (const i of [0,1]) assert.equal(new Set(q.choices.map(pair => pair[i])).size, 3);
    assert.ok(q.choices[q.correct]);
  }
});
test('grading requires ten valid choices and handles unanswered slots', () => {
  for (const a of [[], Array(10), [...correct,0], correct.slice(1), ...[undefined,-1,3,1.5,'1'].map(x => [x,...correct.slice(1)])]) {
    assert.equal(grade(a), null);
  }
});
test('each partial result suggests its weakest topic and ties use topic order', () => {
  const full = grade(correct);
  assert.equal(total(full),10);
  assert.equal(recommendation(full),null);
  const wrong = correct.map(n => (n+1)%3);
  assert.equal(total(grade(wrong)),0);
  assert.equal(recommendation(grade(wrong)),topics[0]);
  for (const [i,q] of questions.entries()) {
    const answers = [...correct];
    answers[i] = wrong[i];
    const result = grade(answers);
    assert.equal(total(result),9);
    assert.equal(recommendation(result),topics[q.topic]);
  }
});
test('only five bounded integer scores can be restored', () => {
  assert.deepEqual(parseScores('[2,0,1,0,2]'),[2,0,1,0,2]);
  for (const value of [null,'{','[]','[1,1,1,1,3]','[0,0,-1,0,0]','[1,1,1,1,1.5]','["2",1,1,1,1]','{}']) {
    assert.equal(parseScores(value),null);
  }
});
