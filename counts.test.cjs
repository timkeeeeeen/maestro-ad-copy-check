const test = require('node:test');
const assert = require('node:assert/strict');
const {analyze} = require('./counts.js');
for (const [name, target, max] of [['intro',150,3000],['headline',70,200]]) {
  test(name + ' handles both thresholds', () => {
    for (const [length, expected] of [[0,'empty'],[1,'ok'],[target,'ok'],[target+1,'warn'],[max,'warn'],[max+1,'stop']]) {
      const r = analyze(name, 'A'.repeat(length));
      assert.equal(r.state, expected);
      assert.equal(r.count, length);
    }
    assert.equal(analyze(name, ' \n ').state, 'empty');
  });
}
test('emoji clusters and combining characters', () => {
  const r = analyze('intro', '👍🏾🇺🇸👨‍👩‍👧‍👦e\u0301');
  assert.equal(r.count, 4);
  assert.equal(r.emoji, 3);
  assert.equal(analyze('intro','🌵'.repeat(10)).state,'ok');
  assert.equal(analyze('intro','🌵'.repeat(11)).state,'stop');
});
