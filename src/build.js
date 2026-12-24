// Сборка сайта: node build.js <путь к tgp.txt> <путь к выходному index.html>
const fs = require('fs');
const path = require('path');
const [,, srcPath, outPath] = process.argv;
const L = fs.readFileSync(srcPath, 'utf8').split('\n');

// границы лекций (номер строки начала, 1-based)
const starts = [1,66,145,219,379,433,542,598,686,793,901,946,1134,1259,1351];
const END = L.length;
// дубли и мусор из исходного документа
const skipRanges = [[558,566],[847,900],[1094,1125]];
const skipLines = new Set([1008,1071,1105,1125,1108]);
const inSkip = n => skipLines.has(n) || skipRanges.some(([a,b]) => n>=a && n<=b);

const isFootnote = s => s.length < 120 && /(\bС\. ?\d|^\d+$|^\* \* \*$)/.test(s);
const isBullet = s => /^(•+|·|-\s)/.test(s.trim());
const clean = s => s.replace(/ /g,' ').replace(/\s+/g,' ').trim();
const stripBullet = s => s.trim().replace(/^(•+|·|-)\s*/,'');

const WL = new Set(["Экономические науки и теория государства и права.","Философия и теория государства и права.","Социология и теория государства и права.","Политология и теория государства и права.","Сравнительный метод.","Идеологическая функция теории государства и права.","Демократический режим.","Системность.","Формальная определенность.","Нормативность.","Осознанно-волевой характер права.","Обеспеченность возможностью государственного принуждения.","Регулятивная.","Оценочная.","Трансляционная.","Право и мораль.","Право и обычаи.","Право и корпоративные нормы.","Определенность.","Организованность.","Государственная гарантированность.","Устойчивость.","Единство.","Классификация законов.","Иерархия нормативных правовых актов.","Феодалы.","Крестьяне-шаруа.","Хан.","Совет биев.","Съезды казахской знати.","Султаны.","Бии - старшины родов и аулов.","Организация правосудия.","Обычное право - адат.","Гражданское и семейное право.","Обязательственное право.","Уголовное право.","Виды преступлений.","Виды наказаний.","Процессуальное право.","Индостан.","Право собственности.","Законодательная власть."]);
const lectures = starts.map((st, i) => {
  const en = (starts[i+1] || END+1) - 1;
  const lec = { n:i+1, title:'', goal:'', main:[], paras:[] };
  let seenQ = false, inQ = false;
  let prev = null;
  for (let n = st; n <= en; n++) {
    if (inSkip(n)) continue;
    let raw = L[n-1];
    if (!raw || !raw.trim()) continue;
    let s = clean(raw);
    if (n === st) { // заголовок лекции
      lec.title = clean(s.replace(/^.*?Тема:\s*/,'')).replace(/\.$/,'');
      continue;
    }
    if (/^Цель:/.test(s)) { lec.goal = s.replace(/^Цель:\s*/,''); continue; }
    if (/^Основные вопросы/.test(s)) { inQ = true; seenQ = true; continue; }
    if (inQ) {
      if (isBullet(s) || /^\d\.\s/.test(s) && lec.main.length < 5 && n < st+12) { lec.main.push(stripBullet(s).replace(/^\d\.\s*/,'')); continue; }
      inQ = false;
    }
    if (isFootnote(s)) continue;
    if (isBullet(s) && !(stripBullet(s).length > 140 && /^[А-ЯЁ]/.test(stripBullet(s)))) {
      const item = stripBullet(s);
      if (prev && prev.k === 'ul') { prev.items.push(item); prev.end = n; }
      else { prev = { k:'ul', items:[item], ln:n, end:n }; lec.paras.push(prev); }
      continue;
    }
    if (isBullet(s)) s = stripBullet(s);
    // продолжение абзаца, разорванного переводом страницы
    if (/^[а-яё]/.test(s) && prev && prev.k === 'p') { prev.t += ' ' + s; prev.end = n; continue; }
    if (/^[а-яё]/.test(s) && prev && prev.k === 'ul') { prev.items[prev.items.length-1] += ' ' + s; continue; }
    if (/^[а-яё]/.test(s) && prev && prev.k === 'h') { prev.k = 'p'; prev.lead = ''; prev.t += ' ' + s; prev.end = n; continue; }
    // подзаголовки
    if (s.length < 62 && (!/[.;:,]$/.test(s) || (/ г\.$/.test(s) && s.length < 40)) && /^[А-ЯЁ«"]/.test(s) && !/^\d/.test(s)) {
      prev = { k:'h', t:s, ln:n, end:n }; lec.paras.push(prev); continue;
    }
    // лид-фраза ("Хан.", "Сравнительный метод.") жирным
    let lead = '';
    const m = s.match(/^([А-ЯЁ«][^.!?:,—–]{2,52}\.)\s+(.+)$/);
    if (m && WL.has(m[1])) { lead = m[1]; s = m[2]; }
    prev = { k:'p', lead, t:s, ln:n, end:n };
    lec.paras.push(prev);
  }
  return lec;
});

// вопросы
const qsA = require('./partA.js'), qsB = require('./partB.js'), qsC = require('./partC.js');
const partName = { A:'Теория государства', B:'Теория права', C:'История государства и права' };
const questions = [];
for (const [part, arr] of [['A',qsA],['B',qsB],['C',qsC]]) {
  for (const q of arr) {
    const src = [];
    for (const [a,b] of q.src || []) {
      let li = starts.length-1; while (starts[li] > a) li--;
      const lec = lectures[li];
      const idx = lec.paras.map((p,i)=>[p,i]).filter(([p]) => p.ln <= b && (p.end||p.ln) >= a).map(([,i])=>i);
      if (idx.length) src.push([li, idx[0], idx[idx.length-1]]);
    }
    questions.push({ id:q.id, part, lec:q.lec, title:q.title, a:q.a, ext:q.ext||'', src });
  }
}

// билеты: 24 билета, в каждом по одному вопросу из частей A, B, C (перемешано детерминированно)
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }
function shuffle(a, r){ a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const r = rng(20261210);
const byPart = p => questions.filter(q=>q.part===p).map(q=>q.id);
const N = Math.min(byPart('A').length, byPart('B').length, byPart('C').length);
const sa = shuffle(byPart('A'), r), sb = shuffle(byPart('B'), r), sc = shuffle(byPart('C'), r);
const tickets = Array.from({length:N}, (_,i)=>[sa[i], sb[i], sc[i]]);

// тесты по трём дисциплинам: [лекция, вопрос, верный, неверный×3, пояснение?]; верный вариант всегда o[0] (в браузере варианты перемешиваются)
const subjects = [
  { id:'pol', name:'Политология', short:'Политология', icon:'🏛️', file:'./tests_pol.js' },
  { id:'eco', name:'Основы экономико-правовых знаний', short:'ОЭПЗ', icon:'💼', file:'./tests_eco.js' },
  { id:'ict', name:'Информационно-коммуникационные технологии', short:'ИКТ', icon:'💻', file:'./tests_ict.js' },
  { id:'pol26', name:'Политология: тесты 2026', short:'Политология 2026', icon:'🏛️', file:'./tests_pol26.js', opts:5,
    secs:['Теоретико-методологические основы политологии','Политика и общественная жизнь','Политическое развитие и модернизация','Политическая система общества'] },
  { id:'eco26', name:'ОЭПЗ: тесты 2026–27', short:'ОЭПЗ 2026–27', icon:'💼', file:'./tests_eco26.js', opts:5,
    secs:['Основы экономического мышления и устойчивого развития','Основы предпринимательства в условиях устойчивого развития','Основы финансовой грамотности','Основы правовых знаний','Основы права и антикоррупционной культуры'] },
];
const tests = subjects.map(s => {
  const raw = require(s.file);
  const seen = new Set();
  const k = s.opts || 4;
  const qs = raw.map(([lec, q, ...rest]) => ({ lec, q, o: rest.slice(0,k), e: rest[k] || '' }));
  qs.forEach(x => { if (seen.has(x.q)) throw new Error('дубль вопроса: ' + x.q); seen.add(x.q); if (new Set(x.o).size !== k) throw new Error('повтор вариантов: ' + x.q); });
  console.log('тесты', s.id, qs.length);
  return { id:s.id, name:s.name, short:s.short, icon:s.icon, secs:s.secs||null, qs };
});

// билеты кафедры: перевод на русский + оригинал на казахском + связанные ответы из конспекта
const deptRu = require('./dept.js'), deptKz = require('./tickets_kz.json');
const qids = new Set(questions.map(q=>q.id));
const deptAns = require('./dept_ans.js');
const dept = deptRu.map((t,i) => ({ n:i+1, q:t.map(([ru,ids,kw],j) => {
  const list = ids ? ids.split(' ') : [];
  list.forEach(id => { if(!qids.has(id)) throw new Error('нет вопроса '+id+' в билете '+(i+1)); });
  const ans = deptAns[(i+1)+'.'+(j+1)] || null;
  if(!list.length && !ans) throw new Error('нет ответа: билет '+(i+1)+' вопрос '+(j+1));
  return { ru, ans, kz: deptKz[i].q[j].replace(/^\?\?/,'').trim(), ids:list, kw };
}) }));
console.log('билеты кафедры', dept.length);
const eng = require('./eng_build.js')();
const kaz = require('./kaz_build.js')();
console.log('казахский', kaz.length);
console.log('английский', eng.length);
// экзаменационные вопросы ТиИГП-2026: ссылки на конспект, на ответы к билетам кафедры и собственные ответы
const ex26 = require('./exam26_a.js').concat(require('./exam26_b.js')).map(([n, q, ids, drefs, a], i) => {
  if (n !== i + 1) throw new Error('экз. вопросы: сбит номер ' + n);
  const idl = ids ? ids.split(' ') : [], dl = drefs ? drefs.split(' ') : [];
  idl.forEach(id => { if (!qids.has(id)) throw new Error('экз. вопрос ' + n + ': нет ' + id); });
  const d = dl.map(k => { if (!deptAns[k]) throw new Error('экз. вопрос ' + n + ': нет ответа кафедры ' + k); const [t, j] = k.split('.').map(Number); return { t: deptRu[t-1][j-1][0], a: deptAns[k] }; });
  if (!idl.length && !d.length && !a) throw new Error('экз. вопрос ' + n + ': нет ответа');
  return { n, q, ids: idl, d, a: a || null };
});
console.log('экз. вопросы 2026', ex26.length);
const data = { lectures, questions, tickets, partName, tests, dept, eng, kaz, ex26 };
const tpl = fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
const css = fs.readFileSync(path.join(__dirname,'style.css'),'utf8');
const html = tpl.replace('/*__CSS__*/', () => css).replace('/*__DATA__*/null', () => JSON.stringify(data));
fs.mkdirSync(path.dirname(outPath), { recursive:true });
fs.writeFileSync(outPath, html);
console.log('questions', questions.length, 'tickets', tickets.length, 'size KB', Math.round(html.length/1024));
lectures.forEach(l => console.log(l.n, l.paras.length, l.title.slice(0,60), '| main:', l.main.length));
const noSrc = questions.filter(q=>!q.src.length).map(q=>q.id);
console.log('без исходного текста:', noSrc.join(', '));
