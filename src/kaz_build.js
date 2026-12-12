// Сборка билетов «Қазақ тілі І»: казахский оригинал из data/kaz.txt + переводы и ответы.
const fs = require('fs'), path = require('path');
module.exports = function(){
  const L = fs.readFileSync(path.join(__dirname, '..', 'data', 'kaz.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const T = require('./kaz_theory.js');
  const A = require('./kaz_tickets_a.js').concat(require('./kaz_tickets_b.js'));
  const raw = [];
  for (let i = 0; i < L.length; i++){
    const m = L[i].match(/^Емтихан билеті №(\d+)/); if (!m) continue;
    const q1 = L[i+1], q2 = L[i+2], title = L[i+4].replace(/^Мәтін:\s*/, '').replace(/^«|»$/g, ''), text = L[i+5];
    if (!/Тапсырма/.test(L[i+3]) || !/^Мәтін:/.test(L[i+4]) || !/^Мәтінге/.test(L[i+6])) throw new Error('формат билета ' + m[1]);
    raw.push({ n:+m[1], q1, q2, title, text, tasks:[L[i+7], L[i+8], L[i+9]] });
  }
  if (raw.length !== A.length) throw new Error(`казахский: билетов ${raw.length}, ответов ${A.length}`);
  const strip = s => s.replace(/^\d+\.\s*/, '').replace(/\s+/g, ' ').trim();
  return raw.map((r, k) => {
    const a = A[k];
    const th = key => { if (!T[key]) throw new Error('нет теории ' + key); return T[key].map(([kz, ru]) => ({ kz, ru })); };
    return {
      n: r.n,
      q: [ { kz: strip(r.q1), ru: a.qru[0], ans: th(a.th[0]) }, { kz: strip(r.q2), ru: a.qru[1], ans: th(a.th[1]) } ],
      text: { title: r.title, titleRu: a.title, kz: r.text, ru: a.text },
      tasks: [
        { kz: strip(r.tasks[0]), ru: 'Определите основную тему текста.', ans: { kz: a.topic[0], ru: a.topic[1] } },
        { kz: strip(r.tasks[1]), ru: a.t2, ans: { kz: a.words[0], ru: a.words[1] } },
        { kz: strip(r.tasks[2]), ru: a.t3, ans: { kz: a.essay[0], ru: a.essay[1] } },
      ],
    };
  });
};
