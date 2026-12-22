import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, NavLink, Link, useParams } from 'react-router-dom'
import { Copy, Check, Cpu, Code2, BookOpenCheck, ArrowRight, RotateCcw, CircleCheck, CircleX, Sparkles } from 'lucide-react'
import { labs, type Code } from './data'
import './index.css'

type S = { done: Record<string, boolean>; last?: string }
const KEY = 'os-labs'
const load = (): S => { try { return { done: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { done: {} } } }
const steps = ['قريت الشرح', 'كتبت الكود بإيدي', 'راجعت الفخاخ']
type P = { s: S; set: (f: (s: S) => S) => void }
const Box = ({ s, set, id, children }: P & { id: string; children: ReactNode }) =>
  <label className="flex gap-2 items-center cursor-pointer"><input type="checkbox" checked={!!s.done[id]} onChange={() => set(o => ({ ...o, done: { ...o.done, [id]: !o.done[id] } }))} />{children}</label>

const hl = (src: string) => src.split(/(\/\/.*|[$@]?"(?:\\.|[^"\\])*"|\b(?:using|static|void|class|public|int|string|double|new|for|foreach|in|while|if)\b|\b\d+(?:\.\d+)?\b)/g)
  .map((t, i) => i % 2 ? <span key={i} className={t.startsWith('//') ? 'c' : t.includes('"') ? 's' : /^\d/.test(t) ? 'n' : 'k'}>{t}</span> : t)

function CodeCard({ c }: { c: Code }) {
  const [msg, setMsg] = useState('Copy')
  return <div className="glass my-4">
    <div className="flex justify-between gap-2 flex-wrap items-center mb-2"><b dir="ltr">{c.title}</b>
      <span className="text-sm text-cyan-300">{c.full ? 'برنامج كامل' : 'جزء من برنامج'}</span>
      <button className="btn text-sm" onClick={() => navigator.clipboard.writeText(c.code).then(() => setMsg('Copied'), () => setMsg('انسخ يدوي'))}>{msg === 'Copied' ? <Check size={14} /> : <Copy size={14} />}{msg}</button></div>
    <pre><code>{hl(c.code)}</code></pre>
    <p><b>الهدف:</b> {c.why}</p><p><b>أهم السطور:</b> {c.keys}</p><p><b>المتوقع:</b> {c.expect}</p>
  </div>
}

function Home(p: P) {
  const { s, set } = p
  const count = labs.filter(l => s.done[l.n]).length
  const last = labs.find(l => l.n === s.last)
  return <>
    <header className="home-hero py-8"><span className="eyebrow">OS LABS · PRACTICAL PREP</span><h1 className="text-4xl md:text-6xl font-bold text-right">جاهز للعملي؟</h1>
      <p className="text-cyan-200 text-xl text-right">افهم الفكرة، جرّب الكود، واختبر نفسك</p>
      <div className="flex flex-wrap gap-3 mt-5"><Link className="btn btn-primary" to="/compiler"><Code2 size={17}/> جرّب الكود</Link><Link className="btn" to="/quiz"><BookOpenCheck size={17}/> ابدأ اختبار سريع</Link></div></header>
    <div className="glass mb-6"><div className="flex justify-between"><b>الذاكرة المحجوزة بالمذاكرة</b><span dir="ltr">{count} / 6 · {Math.round(count / 6 * 100)}%</span></div>
      <div className="grid grid-cols-6 gap-1 mt-3" role="progressbar" aria-valuenow={count} aria-valuemax={6}>{labs.map((l, i) => <div key={l.n} className={`h-8 rounded-md transition-all duration-500 ${i < count ? 'bg-cyan-400' : 'bg-white/10'}`} />)}</div>
      {last && <p className="mt-3">آخر لاب فتحته: <Link className="text-cyan-300 underline" to={'/lab/' + last.n}>Lab {last.n} {last.name}</Link></p>}</div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{labs.map(l => {
      const started = steps.some((_, i) => s.done[l.n + i]) || s.last === l.n
      const state = s.done[l.n] ? 'Terminated ✓' : started ? 'Running' : 'Ready'
      return <article key={l.n} className="glass transition hover:-translate-y-1 hover:border-cyan-400">
        <div dir="ltr" className="flex justify-between text-sm"><span>PID {l.n}</span><span className={s.done[l.n] ? 'text-green-300' : started ? 'text-cyan-300' : 'text-slate-400'}>{state}</span></div>
        <h2 dir="ltr" className="text-right my-2">{l.name}</h2><p>{l.desc}</p>
        <div className="my-3"><Box {...p} id={l.n}>خلصت اللاب</Box>{steps.map((t, i) => <Box {...p} key={t} id={l.n + i}>{t}</Box>)}</div>
        <Link className="btn" to={'/lab/' + l.n}>{started ? 'كمّل' : 'ابدأ'}</Link></article>
    })}</div>
    <button className="btn mt-6" onClick={() => confirm('تمسح كل التقدم؟') && set(() => ({ done: {} }))}>Reset Progress</button>
  </>
}

function Paging() {
  const [a, setA] = useState('250'), n = Number(a)
  const ok = a !== '' && Number.isInteger(n) && n >= 0 && n < 400, f = [2, 4, 5, 1][Math.floor(n / 100)]
  return <div className="glass my-4"><h3>حاسبة Paging</h3><input type="number" aria-label="Logical address" value={a} onChange={e => setA(e.target.value)} />
    <p>{ok ? <code>Page {Math.floor(n / 100)} · Offset {n % 100} · Frame {f} · Physical {f * 100 + n % 100}</code> : 'العنوان لازم رقم صحيح من 0 لـ 399'}</p></div>
}
function Fcfs() {
  const [v, setV] = useState('0,5 1,3 2,8 3,6')
  const jobs = v.trim().split(/\s+/).map((x, i) => { const [at, bt] = x.split(',').map(Number); return { id: 'P' + (i + 1), at, bt } })
  const ok = jobs.every(j => Number.isInteger(j.at) && Number.isInteger(j.bt) && j.at >= 0 && j.bt > 0)
  let t = 0
  const rows = ok ? [...jobs].sort((a, b) => a.at - b.at).map(j => { const st = Math.max(t, j.at); t = st + j.bt; return { ...j, st, ct: t, tat: t - j.at, wt: st - j.at } }) : []
  const avg = (k: 'tat' | 'wt') => (rows.reduce((x, r) => x + r[k], 0) / rows.length).toFixed(2)
  return <div className="glass my-4"><h3>حاسبة FCFS (اكتب AT,BT وبينهم مسافة)</h3><input className="f w-full" aria-label="Jobs" value={v} onChange={e => setV(e.target.value)} />
    {ok ? <pre>{['PID AT BT ST CT TAT WT', ...rows.map(r => [r.id, r.at, r.bt, r.st, r.ct, r.tat, r.wt].join('  ')), `Avg TAT ${avg('tat')} | Avg WT ${avg('wt')}`, `Utilization ${(100 * rows.reduce((x, r) => x + r.bt, 0) / t).toFixed(2)}%`].join('\n')}</pre> : <p>الصيغة غلط، مثال: 0,5 4,2</p>}</div>
}

const List = ({ t, items }: { t: string; items: string[] }) => <><h3>{t}</h3><ul>{items.map(x => <li key={x}>{x}</li>)}</ul></>
const Fns = ({ f }: { f: [string, string][] }) => <ul>{f.map(([a, b]) => <li key={a}><code>{a}</code>: {b}</li>)}</ul>

function Explorer(p: P) {
  const l = labs.find(x => x.n === useParams().id) || labs[0]
  useEffect(() => { p.set(s => ({ ...s, last: l.n })); scrollTo(0, 0) }, [l.n])
  return <div className="flex flex-col md:flex-row-reverse gap-4 items-start">
    <aside className="glass flex md:flex-col gap-2 overflow-x-auto w-full md:w-60 md:sticky md:top-4">{labs.map(x => <Link key={x.n} dir="ltr" to={'/lab/' + x.n} className={`btn whitespace-nowrap ${x.n === l.n ? 'on' : ''}`}>{x.n} {x.name}{p.s.done[x.n] && ' ✓'}</Link>)}</aside>
    <main className="flex-1 min-w-0 w-full">
      <div className="glass"><h2>Lab {l.n}: {l.name}</h2><p>{l.sum}</p><List t="هتتعلم" items={l.goals} /><h3>الدوال والأوامر</h3><Fns f={l.fns} />{l.formulas && <List t="القوانين" items={l.formulas} />}</div>
      {l.codes.map(c => <CodeCard key={l.n + c.title} c={c} />)}
      {l.n === '05' && <Fcfs />}{l.n === '07' && <Paging />}
      <div className="glass"><h3>في الشغل الحقيقي</h3><p>{l.use}</p><List t="أخطاء شائعة" items={l.bad} /><List t="ملاحظات الامتحان" items={l.exam} /><h3>افتكرها كدا</h3><p>{l.trick}</p><Box {...p} id={l.n}>خلصت اللاب ده</Box></div>
    </main></div>
}

function Revision() {
  const [q, setQ] = useState('')
  const k = q.trim().toLowerCase()
  const list = labs.map(l => ({ l, f: l.fns.filter(f => (l.name + f.join(' ')).toLowerCase().includes(k)) })).filter(x => x.f.length)
  return <section className="page-stack">
    <header className="page-hero"><span className="eyebrow"><Sparkles size={14}/> مراجعة من غير دوشة</span><h1>لمّ المنهج بسرعة</h1><p>اختار اللاب اللي محتاجه، أو دوّر باسم دالة أو فكرة.</p>
      <label className="search-box"><span>⌕</span><input type="search" aria-label="بحث في المراجعة" placeholder="مثال: Join أو offset أو CPU..." value={q} onChange={e => setQ(e.target.value)} />{q && <button className="clear-search" onClick={() => setQ('')} aria-label="مسح البحث">×</button>}</label>
    </header>
    <div className="revision-grid">{list.map(({ l, f }) => <details key={l.n} className="revision-card" open={!!k}>
      <summary><span className="lab-number">LAB {l.n}</span><span className="revision-title"><b>{l.name}</b><small>{l.sum}</small></span><span className="summary-count">{f.length} نقطة</span><span className="chevron">⌄</span></summary>
      <div className="revision-content"><h3>الأوامر المهمة</h3><div className="function-grid">{f.map(([a,b]) => <article className="function-card" key={a}><code>{a}</code><p>{b}</p></article>)}</div>
        {l.formulas && <><h3>القوانين</h3><div className="formula-list">{l.formulas.map(x => <code key={x}>{x}</code>)}</div></>}
        <div className="revision-columns"><div><h3>خلي بالك من</h3><ul>{l.bad.map(x => <li key={x}>{x}</li>)}</ul></div><div className="memory-tip"><b>افتكرها كده</b><p>{l.trick}</p></div></div>
        <Link className="btn" to={'/lab/' + l.n}>افتح شرح اللاب <ArrowRight size={15}/></Link></div>
    </details>)}</div>
    {!list.length && <div className="empty-state"><span>⌕</span><h2>ملقيناش نتيجة</h2><p>جرّب اسم دالة تاني، أو امسح البحث عشان تشوف كل اللابات.</p><button className="btn" onClick={() => setQ('')}>عرض كل اللابات</button></div>}
  </section>
}

const quizBank = [
  { lab:'02', q:'GetProcessesByName("notepad") بياخد الاسم بإيه؟', options:['notepad.exe','notepad','Notepad Process'], answer:1, why:'الدالة بتاخد اسم العملية من غير امتداد .exe.' },
  { lab:'02', q:'أنهي خاصية بترجع رقم العملية؟', options:['ProcessName','Id','WorkingSet64'], answer:1, why:'Id هو رقم PID للعملية.' },
  { lab:'03', q:'إيه اللي بيخلي البرنامج يستنى Thread لحد ما يخلص؟', options:['Sleep()','Start()','Join()'], answer:2, why:'Join يوقف الـ Thread الحالي لحد انتهاء الـ Thread المستهدف.' },
  { lab:'03', q:'Thread.Sleep(500) بيوقف مين؟', options:['كل البرنامج','الـ Thread الحالي','الـ OS'], answer:1, why:'Sleep بيوقف الـ Thread اللي بينفذ الاستدعاء فقط.' },
  { lab:'04', q:'إيه الفرق الأساسي بين WriteAllText و AppendAllText؟', options:['الأولى تستبدل المحتوى والثانية تزود عليه','الاتنين بيقروا الملف','الثانية تمسح الملف'], answer:0, why:'Write تستبدل المحتوى، وAppend تزود في آخره.' },
  { lab:'04', q:'ReadAllLines بترجع إيه؟', options:['string واحد','string[]','FileStream'], answer:1, why:'كل سطر بيكون عنصر في array من strings.' },
  { lab:'05', q:'في FCFS، العملية التالية بتتحدد بناءً على إيه؟', options:['أقل Burst Time','ترتيب الوصول AT','أعلى PID'], answer:1, why:'FCFS ينفذ العمليات بترتيب وقت الوصول.' },
  { lab:'05', q:'قانون Waiting Time الصحيح هو؟', options:['WT = CT + AT','WT = TAT − BT','WT = BT − AT'], answer:1, why:'وقت الانتظار = وقت الدوران − وقت التنفيذ.' },
  { lab:'06', q:'في اللاب، إمتى بنستدعي Signal؟', options:['بعد ما نخلص الـ critical section','قبل Wait','وقت إنشاء Thread'], answer:0, why:'Signal يحرر المورد بعد انتهاء الجزء الحرج.' },
  { lab:'06', q:'MySemaphore في المثال التعليمي فيها مشكلة أساسية إيه؟', options:['بتحتاج إنترنت','الفحص والتغيير مش atomic','مش بتستخدم int'], answer:1, why:'الفحص والتعديل المنفصلين ممكن يسمحوا بتداخل Threadين.' },
  { lab:'07', q:'لو Logical Address = 250 وحجم الصفحة 100، الـ offset كام؟', options:['0','50','2'], answer:1, why:'250 % 100 = 50.' },
  { lab:'07', q:'العنوان الفعلي بيتحسب إزاي؟', options:['Page + Offset','Frame × PageSize + Offset','Frame + PageSize'], answer:1, why:'نضرب رقم الـ frame في حجم الصفحة ثم نضيف الإزاحة.' },
]

function Quiz() {
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const questions = round ? quizBank : []
  const current = questions[index]
  const finished = round > 0 && index >= questions.length
  const start = () => { setRound(x => x + 1); setIndex(0); setChoice(null); setScore(0); setAnswers([]) }
  const next = () => { if (choice === null || !current) return; if (choice === current.answer) setScore(x => x + 1); setAnswers(x => [...x, choice]); setIndex(x => x + 1); setChoice(null) }
  return <section className="page-stack">
    <header className="page-hero quiz-hero"><span className="eyebrow"><BookOpenCheck size={14}/> تدريب عملي</span><h1>اختبر فهمك</h1><p>12 سؤال من اللابات. اختار إجابة وشوف السبب فوراً.</p></header>
    {!round && <div className="quiz-start glass"><div className="quiz-icon"><BookOpenCheck size={28}/></div><h2>جاهز تبدأ؟</h2><p>الاختبار بيغطي Processes وThreads والملفات والجدولة والـSemaphore والـPaging.</p><button className="btn btn-primary" onClick={start}>ابدأ الاختبار <ArrowRight size={16}/></button></div>}
    {!!round && !finished && current && <div className="quiz-panel glass"><div className="quiz-meta"><span>السؤال {index + 1} من {questions.length}</span><span>LAB {current.lab}</span></div><div className="quiz-progress"><span style={{width:`${(index / questions.length) * 100}%`}}/></div><h2 className="quiz-question">{current.q}</h2><div className="answer-list">{current.options.map((option, i) => <button key={option} className={`answer-option ${choice === i ? 'chosen' : ''} ${choice !== null && i === current.answer ? 'correct' : ''} ${choice === i && i !== current.answer ? 'incorrect' : ''}`} onClick={() => choice === null && setChoice(i)}><span className="answer-letter">{String.fromCharCode(65+i)}</span><span>{option}</span>{choice !== null && i === current.answer && <CircleCheck size={19} />}{choice === i && i !== current.answer && <CircleX size={19} />}</button>)}</div>
      {choice !== null && <div className={`answer-feedback ${choice === current.answer ? 'is-correct' : 'is-wrong'}`}><b>{choice === current.answer ? 'إجابة صحيحة!' : 'قريب، الإجابة الصح اتحددت فوق.'}</b><p>{current.why}</p></div>}
      <button className="btn btn-primary mt-5" disabled={choice === null} onClick={next}>{index === questions.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'} <ArrowRight size={16}/></button></div>}
    {finished && <div className="quiz-result glass"><div className="result-score">{score}<small> / {questions.length}</small></div><span className="eyebrow">خلصت الاختبار</span><h2>{score >= 10 ? 'ممتاز، جاهز للعملي!' : score >= 7 ? 'شغل حلو، راجع كام نقطة.' : 'مفيش مشكلة، المراجعة هتظبطك.'}</h2><p>إجابات صحيحة: {score} من {questions.length}</p><div className="result-actions"><button className="btn btn-primary" onClick={start}><RotateCcw size={16}/> جرّب تاني</button><Link className="btn" to="/revision">راجع اللابات</Link></div></div>}
  </section>
}

const labExamples = labs.flatMap(l => l.codes.map(c => ({lab:l.n, label:`Lab ${l.n} · ${c.title}`, code:c.code, expect:c.expect})))
const starter = `using System;\n\nclass Program\n{\n    static void Main()\n    {\n        Console.WriteLine("Hello, OS Labs!");\n    }\n}`
function Compiler() {
  const frame = useRef<HTMLIFrameElement | null>(null)
  const [selected, setSelected] = useState(-1)
  const [showSimulation, setShowSimulation] = useState(false)
  const sendCode = (code: string) => frame.current?.contentWindow?.postMessage({eventType:'populateCode', language:'csharp', files:[{name:'Program.cs', content:code}], stdin:'', result:{}}, 'https://onecompiler.com')
  const example = selected >= 0 ? labExamples[selected] : null
  return <section className="page-stack">
    <header className="page-hero compiler-hero"><span className="eyebrow"><Code2 size={14}/> مساحة التجربة</span><h1>اكتب وشغّل الكود</h1><p>جرّب أمثلة كل اللابات: شغّل C# فعلياً أو اعرض النتيجة التعليمية المتوقعة.</p><div className="compiler-toolbar"><label>أمثلة اللابات <select value={selected} onChange={e => { setSelected(Number(e.target.value)); setShowSimulation(false) }}><option value={-1}>اختار مثال جاهز</option>{labExamples.map((x,i)=><option key={`${x.label}-${i}`} value={i}>{x.label}</option>)}</select></label><button className="btn" disabled={!example} onClick={() => { if (example) { sendCode(example.code); setShowSimulation(false) } }}>حمّل في المحرر</button><button className="btn btn-primary" disabled={!example} onClick={() => setShowSimulation(true)}>اعرض النتيجة المتوقعة</button></div><p className="compiler-note">المحاكاة بتعرض النتيجة التعليمية المتوقعة حسب المثال، ومش بتشغّل الكود. زر Run بيشغّل الكود فعلياً في OneCompiler؛ بعض أمثلة Windows أو الملفات قد لا تعمل هناك بسبب اختلاف البيئة.</p></header>
    {showSimulation && example && <div className="simulation-panel glass" aria-live="polite"><div className="simulation-heading"><span className="eyebrow"><Sparkles size={14}/> نتيجة تعليمية محاكاة</span><b>Lab {example.lab} · {example.label.split(' · ')[1]}</b></div><pre className="simulation-output">{example.expect}</pre><p>دي النتيجة المتوقعة للمذاكرة، ومش ناتج تشغيل فعلي للكود.</p></div>}
    <div className="compiler-frame"><iframe title="محرر C# وتشغيل الأكواد" src="https://onecompiler.com/embed/csharp?theme=dark&listenToEvents=true&codeChangeEvent=true&hideNew=true" allow="clipboard-read; clipboard-write" loading="lazy" ref={frame} onLoad={() => sendCode(starter)} /></div>
  </section>
}

function App() {
  const [s, set] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage blocked */ } }, [s])
  return <HashRouter><div className="max-w-6xl mx-auto p-4">
    <nav className="glass site-nav !py-2 flex flex-wrap gap-2 items-center mb-4"><Cpu className="text-cyan-300" /><b dir="ltr" className="me-auto">OS LABS</b>
      {[[ '/', 'الرئيسية'], ['/lab/02', 'اللابات'], ['/compiler', 'جرّب الكود'], ['/quiz', 'اختبار'], ['/revision', 'مراجعة']].map(([to, t]) => <NavLink key={to} to={to} end className={({ isActive }) => 'btn ' + (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <Routes><Route path="/lab/:id" element={<Explorer s={s} set={set} />} /><Route path="/compiler" element={<Compiler />} /><Route path="/quiz" element={<Quiz />} /><Route path="/revision" element={<Revision />} /><Route path="*" element={<Home s={s} set={set} />} /></Routes>
    <footer dir="ltr" className="text-center text-sm tracking-widest text-cyan-300 py-8">POWERED BY AYMAN EL-MASRY</footer>
  </div></HashRouter>
}
createRoot(document.getElementById('root')!).render(<App />)
