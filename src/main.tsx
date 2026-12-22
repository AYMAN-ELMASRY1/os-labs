import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, NavLink, Link, useParams } from 'react-router-dom'
import { Copy, Check, Cpu, BookOpenCheck, ArrowRight, RotateCcw, CircleCheck, CircleX, Sparkles } from 'lucide-react'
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
  return <div className="glass my-4 lab-code-card">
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
      <p className="text-cyan-200 text-xl text-right">افهم الفكرة، راجع الأمثلة، واختبر نفسك</p>
      <div className="flex flex-wrap gap-3 mt-5"><Link className="btn btn-primary" to="/quiz"><BookOpenCheck size={17}/> ابدأ اختبار سريع</Link></div></header>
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
  return <div className="lab-explorer">
    <aside className="lab-sidebar glass"><span className="eyebrow">اختار موضوع المذاكرة</span>{labs.map(x => <Link key={x.n} dir="ltr" to={'/lab/' + x.n} className={`lab-tab ${x.n === l.n ? 'on' : ''}`}><span className="lab-tab-number">{x.n}</span><span>{x.name}</span>{p.s.done[x.n] && <Check size={16}/>}</Link>)}</aside>
    <main className="lab-main">
      <header className="lab-hero glass"><div className="lab-hero-top"><span className="eyebrow">OS LAB · {l.n}</span><span className="lab-chip">{l.codes.length} أمثلة</span></div><h1>{l.name}</h1><p>{l.sum}</p><div className="lab-goals"><b>هتطلع من اللاب عارف:</b><div>{l.goals.map((goal,i)=><span key={goal}><i>{String(i+1).padStart(2,'0')}</i>{goal}</span>)}</div></div></header>
      {l.n === '05' && <div className="practical-note"><b>تنبيه مهم للعملي</b><p>لاب 5 مش جاي في العملي. ركّز على محاضرة CPU Scheduling في صفحة الشفوي لو داخلة معاكم في الشفوي.</p></div>}
      <section className="lab-section glass"><div className="lab-section-title"><span>01</span><div><h2>الدوال والأوامر</h2><p>أهم الأدوات اللي هتحتاجها في اللاب</p></div></div><div className="lab-function-list">{l.fns.map(([a,b])=><article className="lab-function" key={a}><code>{a}</code><p>{b}</p></article>)}</div>{l.formulas && <><h3 className="lab-subheading">القوانين</h3><List t="" items={l.formulas} /></>}</section>
      <section className="lab-examples"><div className="lab-section-title"><span>02</span><div><h2>أمثلة الكود</h2><p>اقرأ الفكرة والسطور المهمة والنتيجة المتوقعة</p></div></div>{l.codes.map(c => <CodeCard key={l.n + c.title} c={c} />)}</section>
      {l.codes.map(c => <CodeCard key={l.n + c.title} c={c} />)}
      {l.n === '05' && <Fcfs />}{l.n === '07' && <Paging />}
      <div className="lab-wrapup glass"><span className="eyebrow">03 · تثبيت المعلومة</span><h2>الفكرة في الشغل الحقيقي</h2><p>{l.use}</p><div className="lab-wrap-grid"><div><h3>خلي بالك من</h3><List t="" items={l.bad} /></div><div><h3>ملاحظات الامتحان</h3><List t="" items={l.exam} /></div></div><div className="lab-memory"><b>افتكرها كده</b><p>{l.trick}</p></div><Box {...p} id={l.n}>خلصت اللاب ده</Box></div>
    </main></div>
}

type VivaQuestion = { type: 'اختيار من متعدد' | 'صح أو غلط'; q: string; options: string[]; answer: number; why: string }
type VivaLecture = { id: string; title: string; subtitle: string; explain: [string, string, string][]; summary: string[]; focus: string[]; questions: VivaQuestion[] }
const vivaLectures: VivaLecture[] = [
  { id:'threads', title:'Threads', subtitle:'محاضرة 5 · خيوط التنفيذ', explain:[
    ['يعني إيه Thread؟','الـThread هو أصغر وحدة بيجدولها المعالج. الـProcess ممكن يحتوي Thread واحد أو أكتر؛ كلهم يشاركوا كود وبيانات وموارد العملية، لكن لكل Thread عدّاد تعليمات وسجلات وStack خاصين به.','تخيل الـProcess ورشة واحدة، والـThreads عمال جوه الورشة: الأدوات مشتركة، لكن كل عامل له خطواته وملاحظاته الخاصة.'],
    ['ليه نستخدم Threads؟','إنشاء Process جديد مكلف لأنه يحتاج مساحة ذاكرة وموارد منفصلة. الـThread أخف وأسرع في الإنشاء والتبديل، والتواصل بين Threads سهل لأنهم يقرؤون ويكتبون في الذاكرة المشتركة.','في المتصفح، ممكن Thread يحمل الصفحة، وآخر يشغل الفيديو، وثالث يستقبل ضغطاتك؛ فتفضل الواجهة مستجيبة.'],
    ['Concurrency وParallelism','Concurrency يعني مهام متعددة تتقدم بالتناوب، حتى على نواة واحدة. Parallelism يعني تنفيذ مهام في نفس اللحظة فعلياً على أنوية متعددة.','عامل واحد يبدل بين مهمتين بسرعة = Concurrency. عاملان ينفذان المهمتين في نفس الوقت = Parallelism.'],
    ['Data وTask Parallelism','Data Parallelism: نفس العملية على أجزاء مختلفة من البيانات، مثل تقسيم مصفوفة بين الأنوية. Task Parallelism: مهام مختلفة تعمل على بيانات واحدة أو مختلفة، مثل Thread للحساب وآخر للرسم.','أصعب تحديات تعدد الأنوية: تقسيم الشغل بعدل، توزيع البيانات، التعامل مع الاعتماد بين المهام، واختبار أخطاء التوقيت.'],
    ['نماذج ربط Threads','Many-to-One: Threads مستخدم كثيرة على Kernel Thread واحد؛ لو واحدة حُجبت يتوقف الجميع ولا يوجد توازٍ حقيقي. One-to-One: لكل Thread مستخدم Kernel Thread؛ يسمح بالتوازي واستمرار الباقين عند الحجب، لكن تكلفته أعلى. Many-to-Many: Threads مستخدم كثيرة توزع على عدد أقل أو مساوٍ من Kernel Threads؛ مرن لكن تنفيذه أعقد.','احفظ المقارنة: واحد-لواحد = توازي أكبر وتكلفة أعلى؛ كثير-لواحد = خفيف لكن الحجب يعطل الكل؛ كثير-لكثير = توازن ومرونة مع تعقيد.'],
    ['مكاسب وتكلفة','فوائد Threads: استجابة أفضل، مشاركة موارد العملية، تكلفة أقل من Processes، واستفادة من الأنوية. لكن مشاركة البيانات تجعل التنسيق ضرورياً، وقد تظهر Race Conditions أو أخطاء يصعب تكرارها.','الـThread الخفيف لا يعني أنه بلا مخاطر: الذاكرة المشتركة أسرع، لكنها تحتاج مزامنة عند الكتابة المشتركة.']
  ], summary:['Thread أصغر وحدة جدولة؛ يشارك موارد العملية وله PC وRegisters وStack خاص.','Concurrency تقدم متداخل للمهام، وParallelism تشغيل متزامن على أنوية متعددة.','Data parallelism يوزع البيانات؛ Task parallelism يوزع أنواع المهام.','Many-to-One قليل التكلفة لكن الحجب والتوازي مشكلة؛ One-to-One متوازٍ وأعلى تكلفة؛ Many-to-Many مرن وأعقد.','الفوائد: responsiveness, sharing, economy, scalability.'], focus:['الفرق بين Process وThread في الذاكرة والإنشاء والتواصل.','تمييز Concurrency عن Parallelism بمثال.','مقارنة نماذج الربط الثلاثة، خصوصاً ماذا يحدث عند حجب Thread.','الفرق بين Data Parallelism وTask Parallelism.'], questions:[
    {type:'اختيار من متعدد',q:'أي عناصر يمتلكها كل Thread بشكل خاص؟',options:['مساحة العناوين كاملة','Program Counter وRegisters وStack','كل ملفات العملية فقط','جدول صفحات مستقل دائماً'],answer:1,why:'الـThreads تشارك موارد العملية، ولكل واحد منها حالة تنفيذ وStack خاص.'},
    {type:'اختيار من متعدد',q:'في أي نموذج قد يؤدي حجب User Thread إلى حجب كل Threads المستخدم؟',options:['One-to-One','Many-to-Many','Many-to-One','Multicore'],answer:2,why:'كلها تعتمد على Kernel Thread واحد، فحجبه يمنع تقدمها.'},
    {type:'صح أو غلط',q:'Concurrency معناها أن المهام تنفذ في اللحظة نفسها على أنوية متعددة.',options:['صح','غلط'],answer:1,why:'هذا تعريف Parallelism؛ Concurrency تعني أن أكثر من مهمة تحرز تقدماً، وقد يكون بالتناوب.'},
    {type:'صح أو غلط',q:'Data Parallelism يطبق نفس العملية على أجزاء مختلفة من البيانات.',options:['صح','غلط'],answer:0,why:'هذا هو الفرق الأساسي عن Task Parallelism الذي يوزع مهاماً مختلفة.'}
  ]},
  { id:'cpu', title:'CPU Scheduling', subtitle:'محاضرة 5 · جدولة المعالج', explain:[
    ['لماذا نحتاج الجدولة؟','عدة Processes تكون جاهزة، لكن كل نواة تنفذ واحدة في اللحظة. Scheduler يختار التالية من Ready Queue ليقلل خمول المعالج. تتناوب العملية بين CPU Burst وI/O Burst؛ عمليات I/O لها غالباً دفعات CPU قصيرة، وعمليات CPU-bound لها دفعات طويلة.','Scheduler يقرر مين التالي، أما Dispatcher فيسلّم المعالج: يحفظ/يسترجع السياق، يبدل لوضع المستخدم، ويقفز لموضع التنفيذ. زمن التسليم يسمى Dispatch Latency.'],
    ['معايير القياس والقوانين','نريد تعظيم CPU Utilization وThroughput، وتقليل Turnaround وWaiting وResponse Time. CT هو وقت الإكمال، TAT = CT − AT، WT = TAT − BT، وRT = أول وقت تشغيل − AT.','احفظها كسلسلة: يكتمل عند CT؛ من الوصول حتى الإكمال TAT؛ من TAT اطرح وقت التنفيذ BT لتحصل على WT. Response يسأل: متى بدأ أول مرة؟'],
    ['FCFS وSJF وSRTF','FCFS ينفذ حسب الوصول، غير استباقي وبسيط، لكنه قد يسبب Convoy Effect: القصير ينتظر عملية طويلة. SJF يختار أقصر Burst وهو غير استباقي؛ SRTF هو نسخته الاستباقية التي قد تقاطع الجاري إذا وصلت عملية أقصر. كلاهما يقلل متوسط WT نظرياً، لكن الطويل قد يتعرض للجوع.','مثال: عملية طويلة أمام طابور عمليات قصيرة في FCFS تسبب انتظاراً كبيراً للجميع. SJF/SRTF يحسنان المتوسط لكن يحتاجان تقدير Burst وقد يجوع الطويل.'],
    ['Priority وRound Robin','Priority ينفذ الأعلى أولوية؛ في هذه المحاضرة الرقم الأصغر يعني أولوية أعلى. قد يكون استباقياً أو لا، ومشكلته جوع الأولوية المنخفضة؛ Aging يرفع أولوية المنتظر تدريجياً. RR يعطي كل عملية Quantum ضمن طابور دائري وهو مناسب للتفاعلي.','Quantum كبير جداً يجعل RR قريباً من FCFS. Quantum صغير جداً يزيد Context Switch Overhead. الكفاءة التقريبية مع زمن تبديل s هي q/(q+s).'],
    ['MLQ وMLFQ','MLQ يقسم الجاهزين لطوابير ثابتة، مثل Foreground RR وBackground FCFS، والعملية تبقى في تصنيفها. MLFQ يسمح للعمليات بالانتقال بين الطوابير حسب سلوكها؛ استهلاك الشريحة كاملة قد ينزلها لمستوى أدنى.','قاعدة سهلة: MLQ = طابور ثابت؛ MLFQ = Feedback يعني انتقال وتكيف. المحاضرة تعلم MLFQ كخوارزمية تكيفية.']
  ], summary:['Scheduler يختار من Ready Queue؛ Dispatcher يبدل السياق ويسلم CPU.','TAT = CT − AT، WT = TAT − BT، RT = أول تشغيل − AT.','FCFS بسيط وغير استباقي وقد يسبب Convoy Effect.','SJF غير استباقي وSRTF استباقي؛ يقللان متوسط WT وقد يجوع الطويل.','Priority قد يسبب جوعاً؛ Aging يعالجه. RR مناسب للتفاعلي وQuantum يوازن الاستجابة وكلفة التبديل.','MLQ تعيين ثابت؛ MLFQ يسمح بالانتقال بين مستويات.'], focus:['إتقان CT/TAT/WT/RT ومكان أول تشغيل على Gantt chart.','الفرق بين SJF وSRTF، وبين MLQ وMLFQ.','Convoy Effect وStarvation وAging.','تأثير Quantum إذا كبر جداً أو صغر جداً، ومتى يناسب RR.','ما الذي يزيد أو يقل في معايير الجدولة.'], questions:[
    {type:'اختيار من متعدد',q:'عملية وصلت عند AT=2، اكتملت عند CT=11، وكان BT=5. ما WT؟',options:['4','7','9','16'],answer:0,why:'TAT = 11−2 = 9، ثم WT = 9−5 = 4.'},
    {type:'اختيار من متعدد',q:'ما أثر Quantum كبير جداً في Round Robin؟',options:['يتحول تقريباً إلى FCFS','يتحول إلى SRTF','يزيد عدد التبديلات بلا حد','يمنع starvation دائماً'],answer:0,why:'إذا اقتربت الشريحة من اللانهاية، كل عملية تحتفظ بالمعالج حتى تنتهي أو تحجب.'},
    {type:'صح أو غلط',q:'Aging يعالج مشكلة starvation في Priority Scheduling.',options:['صح','غلط'],answer:0,why:'يرفع أولوية العملية التي طال انتظارها تدريجياً حتى تحصل على CPU.'},
    {type:'صح أو غلط',q:'MLQ يسمح للعملية بتغيير طابورها تلقائياً حسب سلوكها.',options:['صح','غلط'],answer:1,why:'التعيين ثابت في MLQ. الانتقال التكيفي سمة MLFQ.'}
  ]},
  { id:'sync', title:'Process Synchronization', subtitle:'محاضرة 6 · مزامنة العمليات', explain:[
    ['متى نحتاج المزامنة؟','العمليات/Threads المتعاونة قد تتشارك بيانات عبر Shared Memory أو رسائل. إذا قرأ أكثر من منفذ وكتبوا بتداخل غير منضبط، تصبح النتيجة غير متوقعة أو غير صحيحة.','Producer يضيف عناصر إلى Buffer وConsumer يزيلها؛ لو عدّل الاثنان count معاً، قد تضيع زيادة أو نقصان.'],
    ['Race Condition وAtomicity','Race Condition تحدث عندما تتشارك جهات بيانات، وتتداخل عمليات الوصول، فتتغير النتيجة حسب ترتيب التنفيذ. حتى count++ ليس خطوة واحدة: Load ثم Add ثم Store؛ قد يكتب Thread قيمة قديمة فوق تحديث الآخر.','لو القيمة 5: المنتج يقرأ 5 ويحسب 6، والمستهلك يقرأ 5 ويحسب 4؛ آخر Store قد يجعل القيمة 4 بدلاً من المفترض 5. العملية الذرية لا تنقسم بهذا الشكل.'],
    ['Critical Section وشروط الحل','Critical Section هو الجزء الذي يلمس البيانات المشتركة. الحل الصحيح يحقق Mutual Exclusion: واحد فقط بالجزء الحرج؛ Progress: لا يؤخر قرار الدخول بلا داعٍ إذا كان المكان متاحاً؛ Bounded Waiting: يوجد حد لمرات تجاوز المنتظر.','احفظ الثلاثة بالحروف M-P-B: منع التداخل، تقدم عند خلو المكان، وحد انتظار يمنع التجويع.'],
    ['Mutex وSpinlock','Mutex يكتسب القفل قبل القسم الحرج ويحرره بعده. تنفيذ acquire/release يجب أن يكون ذرياً. Spinlock يظل يفحص القفل ويستهلك CPU (busy waiting)، وقد يناسب قسماً قصيراً جداً؛ الانتظار الطويل يهدر دورات المعالج.','في C# استخدم lock للقسم الحرج؛ وSemaphoreSlim.Wait/Release إذا احتجت انتظاراً منظماً أو تزامناً. حرر القفل حتى عند الاستثناء، مثل finally.'],
    ['Semaphore: wait وsignal','Semaphore عداد تعدل قيمته عمليتان ذريتان: wait/P يحجز وحدة أو ينتظر إذا لا توجد؛ signal/V يحرر/يزيد العداد ويوقظ منتظراً. Binary قيمته 0 أو 1؛ Counting يمثل عدة موارد مثل خمس طابعات.','للحماية ابدأ binary semaphore بقيمة 1. للترتيب بين حدثين ابدأه 0: الثاني ينتظر حتى ينفذ الأول signal. Blocking ينتظر بلا دوران مستمر، بينما busy waiting يستهلك CPU.']
  ], summary:['Race Condition = بيانات مشتركة + وصول متزامن + النتيجة تتأثر بترتيب التنفيذ.','count++ عدة تعليمات، لذلك ليست Atomic وقد تضيع تحديثات.','القسم الحرج يحتاج Mutual Exclusion وProgress وBounded Waiting.','Mutex لقفل واحد؛ Spinlock يعمل Busy Waiting ويناسب الانتظار القصير جداً.','Semaphore: wait/P يحجز أو ينتظر، signal/V يحرر ويوقظ. Binary للحماية/الترتيب؛ Counting لعدة موارد.','قيمة البداية 1 للحماية الحصرية، و0 لفرض ترتيب يبدأ بعد إشارة.'], focus:['شروط Race Condition الثلاثة ومثال count++ المتداخل.','تعريف Critical Section ومتطلبات الحل الثلاثة.','مقارنة Spinlock بالانتظار الحاجب.','معنى wait/P وsignal/V وقيمة Semaphore الابتدائية حسب الغرض.','Binary مقابل Counting Semaphore، وMutex مقابل Semaphore.'], questions:[
    {type:'اختيار من متعدد',q:'ما التسلسل المفاهيمي الذي يوضح لماذا count++ قد لا يكون Atomic؟',options:['Load ثم Add ثم Store','Lock ثم Sleep ثم Start','Read ثم Wait فقط','Signal ثم Load ثم Exit'],answer:0,why:'يمكن أن تتداخل خطوات القراءة والحساب والكتابة بين Threadين فتضيع إحدى الزيادات.'},
    {type:'اختيار من متعدد',q:'قيمة Semaphore الابتدائية المناسبة للسماح لعملية واحدة بدخول Critical Section هي؟',options:['0','1','عدد العمليات دائماً','-1'],answer:1,why:'القيمة 1 تعني أن المورد متاح؛ أول Wait يحجزه.'},
    {type:'صح أو غلط',q:'Bounded Waiting يعني أن العملية المنتظرة لن يتم تجاوزها إلى ما لا نهاية.',options:['صح','غلط'],answer:0,why:'يشترط وجود حد لعدد مرات دخول الآخرين قبل حصول المنتظر على دوره.'},
    {type:'صح أو غلط',q:'Spinlock يوفر CPU أثناء الانتظار الطويل لأنه يوقف الـThread.',options:['صح','غلط'],answer:1,why:'Spinlock يدور ويفحص القفل باستمرار، فيستهلك دورات CPU؛ الانتظار الحاجب أنسب غالباً للمدة الطويلة.'}
  ]}
]

function Viva() {
  const [lectureId, setLectureId] = useState(vivaLectures[0].id)
  const [section, setSection] = useState<'explain' | 'summary' | 'questions'>('explain')
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const lecture = vivaLectures.find(x => x.id === lectureId) || vivaLectures[0]
  const selectLecture = (id: string) => { setLectureId(id); setSection('explain') }
  return <section className="page-stack viva-page">
    <header className="page-hero viva-hero"><span className="eyebrow"><BookOpenCheck size={14}/> شفوي · فهم قبل الحفظ</span><h1>محطة الشفوي</h1><p>ثلاث محاضرات، شرح بصري مختصر، زبدة مركزة، وأسئلة تدريبية بإجاباتها.</p><div className="viva-lecture-picks">{vivaLectures.map(x=><button key={x.id} className={`viva-lecture-pick ${x.id===lecture.id?'active':''}`} onClick={()=>selectLecture(x.id)}><small>{x.subtitle}</small><b>{x.title}</b></button>)}</div></header>
    <div className="viva-current glass"><span className="eyebrow">{lecture.subtitle}</span><h2>{lecture.title}</h2><p>ابدأ بالشرح، لمّ النقاط المهمة، وبعدها اختبر نفسك.</p></div>
    <nav className="viva-tabs" aria-label="أقسام الشفوي">{[['explain','الشرح والفهم'],['summary','الخلاصة والتركيز'],['questions','بنك الأسئلة']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id as typeof section)}>{label}</button>)}</nav>
    {section==='explain' && <div className="viva-explain-list">{lecture.explain.map(([title,body,analogy],i)=><article className="viva-topic glass" key={title}><div className="viva-topic-num">{String(i+1).padStart(2,'0')}</div><div><h3>{title}</h3><p>{body}</p><aside><b>تخيلها كده</b><span>{analogy}</span></aside></div></article>)}</div>}
    {section==='summary' && <div className="viva-summary-grid"><article className="viva-summary-card glass"><span className="eyebrow">زبدة المحاضرة</span><h3>النقاط اللي لازم تفضل في دماغك</h3><ol>{lecture.summary.map((x,i)=><li key={x}><span>{String(i+1).padStart(2,'0')}</span>{x}</li>)}</ol></article><article className="viva-focus-card glass"><span className="eyebrow">ركز هنا</span><h3>دي أسئلة شفوي محتملة</h3><ul>{lecture.focus.map(x=><li key={x}>{x}</li>)}</ul></article></div>}
    {section==='questions' && <div className="viva-question-list">{lecture.questions.map((q,i)=>{const key=`${lecture.id}-${i}`, chosen=answers[key];return <article className="viva-question glass" key={key}><div className="viva-q-head"><span>سؤال {i+1}</span><b>{q.type}</b></div><h3>{q.q}</h3><div className="viva-options">{q.options.map((o,j)=><button key={o} disabled={chosen!==undefined} className={`${chosen!==undefined&&j===q.answer?'correct':''} ${chosen===j&&j!==q.answer?'incorrect':''}`} onClick={()=>setAnswers(a=>({...a,[key]:j}))}><span>{q.type==='صح أو غلط'?'◉':String.fromCharCode(65+j)}</span>{o}{chosen!==undefined&&j===q.answer&&<Check size={17}/>}</button>)}</div>{chosen!==undefined&&<p className={`viva-feedback ${chosen===q.answer?'good':'bad'}`}><b>{chosen===q.answer?'إجابة صحيحة':'راجعها مرة كمان'}</b> — {q.why}</p>}</article>})}</div>}
  </section>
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

function App() {
  const [s, set] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage blocked */ } }, [s])
  return <HashRouter><div className="max-w-6xl mx-auto p-4">
    <nav className="glass site-nav !py-2 flex flex-wrap gap-2 items-center mb-4"><Cpu className="text-cyan-300" /><b dir="ltr" className="me-auto">OS LABS</b>
      {[[ '/', 'الرئيسية'], ['/lab/02', 'اللابات'], ['/viva', 'الشفوي'], ['/quiz', 'اختبار'], ['/revision', 'مراجعة']].map(([to, t]) => <NavLink key={to} to={to} end className={({ isActive }) => 'btn ' + (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <Routes><Route path="/lab/:id" element={<Explorer s={s} set={set} />} /><Route path="/viva" element={<Viva />} /><Route path="/quiz" element={<Quiz />} /><Route path="/revision" element={<Revision />} /><Route path="*" element={<Home s={s} set={set} />} /></Routes>
    <footer dir="ltr" className="text-center text-sm tracking-widest text-cyan-300 py-8">POWERED BY AYMAN EL-MASRY</footer>
  </div></HashRouter>
}
createRoot(document.getElementById('root')!).render(<App />)
