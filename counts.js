'use strict';
const segments = new Intl.Segmenter('en', {granularity:'grapheme'});
const pictograph = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\p{Regional_Indicator}|\u20E3/u;
function analyze(field, text) {
  if (field !== 'intro' && field !== 'headline') throw new RangeError('Unknown field');
  const [target, max] = field === 'intro' ? [150, 3000] : [70, 200];
  let count = 0, emoji = 0;
  for (const {segment} of segments.segment(text)) {
    count++;
    if (pictograph.test(segment)) emoji++;
  }
  const over = count > max || (field === 'intro' && emoji > 10);
  const state = !text.trim() ? 'empty' : over ? 'stop' : count > target ? 'warn' : 'ok';
  return {count, emoji, target, max, state};
}
if (typeof module !== 'undefined') module.exports = {analyze};
