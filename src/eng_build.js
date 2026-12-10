const raw = require('./fl_tickets.json'), D = require('./eng_tickets.js'), RU = require('./eng_theory.js').theory, EN = require('./eng_en_theory.js'), TALK = require('./eng_talk.js');
const clean = s => s.replace(/^[•\s]*\d{1,2}(?=\.\.\.)/,'').replace(/^[•\s]*(\d{1,2}(?:[.)](?!\.)\s*|\s))?/,'').trim();
for (const id of Object.keys(RU)) {
  if (!EN[id]) throw new Error('нет английской теории: ' + id);
  if (EN[id].length !== RU[id].length) throw new Error('теория ' + id + ': ' + EN[id].length + ' и ' + RU[id].length);
}
module.exports = function(){
  if (raw.length !== D.length) throw new Error('число билетов: '+raw.length+' и '+D.length);
  return D.map((d,i) => {
    const t = raw[i], r = d.r, eAt = r.indexOf('E');
    let en = [], instr, items;
    if (eAt === 1){ en = [t[0], null, t[t.length-1]]; instr = t[1]; items = t.slice(2,-1); }
    else { en = [t[0], t[1], null]; instr = t[2]; items = t.slice(3); }
    en[eAt] = instr;
    if (items.length === 1) items = items[0].replace(/\.$/,'').split(/,\s*/);
    items = items.map(clean);
    const key = d.key;
    if (key.length !== items.length) throw new Error('билет '+(i+1)+': пунктов '+items.length+', ответов '+key.length);
    const tasks = [...r].map((c,j) => {
      const base = { en: clean(en[j]), ru: d.ru[j] };
      if (c === 'E') return { ...base, k:'ex', items, key, chk: d.chk === 0 ? 0 : 1 };
      if (c === 'T'){ const x = TALK[d.id[j]]; if(!x) throw new Error('нет темы '+d.id[j]); return { ...base, k:'talk', text:x }; }
      const id = d.id[j]; if(!RU[id]) throw new Error('нет теории '+id);
      return { ...base, k:'theory', ans: RU[id].map((ru,m) => ({ en: EN[id][m], ru })) };
    });
    return { n:i+1, tasks };
  });
};
