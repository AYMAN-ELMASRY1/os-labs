import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, NavLink, Link, useParams } from 'react-router-dom'
import { Copy, Check, Cpu } from 'lucide-react'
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
    <header className="py-8"><h1 dir="ltr" className="text-4xl md:text-6xl font-bold text-right">Welcome Back, Ayman</h1>
      <p dir="ltr" className="text-cyan-300 text-xl text-right">Master Your OS Practical Exam</p></header>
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
  return <><h1 className="text-3xl font-bold mb-3">مراجعة سريعة</h1><input type="search" className="w-full mb-4" placeholder="Search: Join, Kill, offset..." value={q} onChange={e => setQ(e.target.value)} />
    {!list.length && <p>مفيش نتيجة، جرّب اسم دالة تاني.</p>}
    {list.map(({ l, f }) => <details key={l.n + !!k} className="glass mb-3" open={!!k}><summary className="cursor-pointer font-bold">Lab {l.n}: {l.name}</summary>
      <p>{l.sum}</p><Fns f={f} />{l.formulas && <List t="القوانين" items={l.formulas} />}<List t="البرامج" items={l.codes.map(c => `${c.title}: ${c.why}`)} /><List t="فخاخ" items={l.bad} /><p><b>{l.trick}</b></p><Link className="btn" to={'/lab/' + l.n}>افتح الأكواد</Link></details>)}</>
}

function App() {
  const [s, set] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage blocked */ } }, [s])
  return <HashRouter><div className="max-w-6xl mx-auto p-4">
    <nav className="glass !py-2 flex flex-wrap gap-2 items-center mb-4"><Cpu className="text-cyan-300" /><b dir="ltr" className="me-auto">OS LABS | AYMAN EDITION</b>
      {[['/', 'الرئيسية'], ['/lab/02', 'اللابات'], ['/revision', 'مراجعة']].map(([to, t]) => <NavLink key={to} to={to} end className={({ isActive }) => 'btn ' + (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <Routes><Route path="/lab/:id" element={<Explorer s={s} set={set} />} /><Route path="/revision" element={<Revision />} /><Route path="*" element={<Home s={s} set={set} />} /></Routes>
    <footer dir="ltr" className="text-center text-sm tracking-widest text-cyan-300 py-8">POWERED BY AYMAN EL-MASRY</footer>
  </div></HashRouter>
}
createRoot(document.getElementById('root')!).render(<App />)
