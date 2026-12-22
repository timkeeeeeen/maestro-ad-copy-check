'use strict';
function check(name) {
  const input = document.getElementById(name);
  const counter = document.getElementById(name + 'Count');
  const output = document.getElementById(name + 'Check');
  const hint = output.textContent;
  function render() {
    const {count:n, emoji:symbols, state, target, max} = analyze(name,input.value);
    const parts = [];
    if (state === 'empty') parts.push(hint);
    else if (n > 10000) parts.push('Over 10,000 characters. Paste a shorter draft.');
    else if (n > max) parts.push('Over the ' + max.toLocaleString('en-US') + ' limit by ' + (n-max) + '.');
    else if (n > target) parts.push('May truncate. Cut ' + (n-target) + (n-target === 1 ? ' character.' : ' characters.'));
    else if (n) parts.push('Within the length target.');
    if (state !== 'empty' && n <= 10000 && name === 'intro') parts.push(symbols > 10 ? 'Over the 10 emoji limit by ' + (symbols-10) + '.' : symbols + '/10 emoji.');
    counter.textContent = (n > 10000 ? '10,000+' : n.toLocaleString('en-US')) + ' / ' + target;
    counter.dataset.state = output.dataset.state = state;
    output.textContent = parts.join(' ') || hint;
  }
  input.addEventListener('input',render);
  render();
  return () => {input.value='';render();};
}
const resetIntro = check('intro');
const resetHeadline = check('headline');
document.getElementById('clear').addEventListener('click', () => {
  resetIntro(); resetHeadline();
  document.getElementById('intro').focus();
});
