import { useEffect, useMemo, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

function clamp(n, a, b){return Math.max(a, Math.min(b, n))}

export default function App(){
  const [state, setState] = useState("menu") // menu | playing | over
  const [dur, setDur] = useState(12)
  const [p1, setP1] = useState(0)
  const [p2, setP2] = useState(0)
  const [t, setT] = useState(0)
  const [winner, setWinner] = useState(null)
  const p1tap = useRef(0), p2tap = useRef(0), started = useRef(0), raf = useRef(0)

  const reset = () => { setP1(0); setP2(0); setT(0); setWinner(null) }

  const start = () => {
    reset(); setState("playing"); started.current = performance.now()
    const loop = () => {
      const now = performance.now(), elapsed = now - started.current; setT(elapsed)
      if (elapsed >= dur*1000){
        setState("over"); cancelAnimationFrame(raf.current)
        const diff = p1 - p2
        setWinner(diff===0 ? "REMIS" : diff>0 ? "LEWA STRONA WYGRYWA" : "PRAWA STRONA WYGRYWA"); return
      }
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
  }
  useEffect(()=>()=>cancelAnimationFrame(raf.current),[])

  const timePct = clamp(Math.round((t/(dur*1000))*100),0,100)
  const balance = useMemo(()=>{ const total=p1+p2; if(!total) return 0; return clamp((p1-p2)/total,-1,1)},[p1,p2])
  const posPct = Math.round(((balance+1)/2)*100)
  const p1Cps = useMemo(()=> (t>0 ? (p1/(t/1000)).toFixed(1) : "0.0"), [p1,t])
  const p2Cps = useMemo(()=> (t>0 ? (p2/(t/1000)).toFixed(1) : "0.0"), [p2,t])

  const tap = (side) => {
    if (state!=="playing") return
    const now = performance.now(), minI = 40
    if (side==="left"){ if (now-p1tap.current<minI) return; p1tap.current=now; setP1(v=>v+1) }
    else { if (now-p2tap.current<minI) return; p2tap.current=now; setP2(v=>v+1) }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-3xl border border-zinc-800 bg-zinc-900/70 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold">Tap Battle Duo</h1>
          <div className="text-xs text-zinc-400">Czas: {dur}s</div>
        </div>

        <div className="px-4 pt-4">
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500" style={{width:`${timePct}%`}}/>
          </div>
          <div className="flex justify-between text-xs text-zinc-500 mt-1">
            <span>{Math.floor(t/1000)}s</span><span>{timePct}%</span>
          </div>
        </div>

        <div className="relative mt-4">
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[2px] h-full bg-zinc-700" />
          </div>
          <div className="absolute inset-y-0 left-0 pointer-events-none flex items-center" style={{ transform:`translateX(${posPct}%) translateX(-50%)` }}>
            <div className="h-10 w-10 rounded-full bg-emerald-500/30 border border-emerald-400 backdrop-blur-md" />
          </div>
          <div className="grid grid-cols-2">
            <button className="tap-area h-72 md:h-80 lg:h-96 bg-gradient-to-br from-fuchsia-700/30 to-fuchsia-900/20 hover:from-fuchsia-700/40 active:scale-[0.995] transition border-t border-zinc-800"
              onPointerDown={()=>tap('left')} onClick={()=>tap('left')}>
              <div className="h-full w-full flex flex-col items-center justify-center gap-2">
                <div className="text-sm uppercase tracking-widest text-zinc-400">LEWA</div>
                <div className="text-4xl font-black">{p1}</div>
                <div className="text-xs text-zinc-400">{p1Cps} tap/s</div>
              </div>
            </button>
            <button className="tap-area h-72 md:h-80 lg:h-96 bg-gradient-to-br from-cyan-700/30 to-cyan-900/20 hover:from-cyan-700/40 active:scale-[0.995] transition border-t border-l border-zinc-800"
              onPointerDown={()=>tap('right')} onClick={()=>tap('right')}>
              <div className="h-full w-full flex flex-col items-center justify-center gap-2">
                <div className="text-sm uppercase tracking-widest text-zinc-400">PRAWA</div>
                <div className="text-4xl font-black">{p2}</div>
                <div className="text-xs text-zinc-400">{p2Cps} tap/s</div>
              </div>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-zinc-400">Długość:</span>
            {[10,12,15].map(s=>(
              <button key={s}
                className={`px-3 py-1.5 rounded-xl border ${dur===s?'border-emerald-400 bg-emerald-400/10':'border-zinc-700 hover:border-zinc-500'}`}
                onClick={()=> setDur(s)}>{s}s</button>
            ))}
          </div>
          <div className="flex gap-2">
            {state!=="playing"
              ? <button onClick={start} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold">START</button>
              : <button onClick={()=>setState('over')} className="px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700">Zakończ</button>}
            <button onClick={()=>{setState('menu'); reset();}} className="px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700">Reset</button>
          </div>
        </div>

        <AnimatePresence>
          {state==='over' && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.9,opacity:0}} className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center space-y-3">
                <div className="text-sm text-zinc-400 uppercase tracking-widest">Koniec rundy</div>
                <div className="text-2xl font-extrabold">{winner || "KONIEC"}</div>
                <div className="grid grid-cols-2 gap-3 text-sm mt-2">
                  <div className="rounded-xl border border-zinc-800 p-3">
                    <div className="text-zinc-400">Lewa</div>
                    <div className="text-xl font-bold">{p1} tap</div>
                    <div className="text-xs text-zinc-500">{p1Cps} tap/s</div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 p-3">
                    <div className="text-zinc-400">Prawa</div>
                    <div className="text-xl font-bold">{p2} tap</div>
                    <div className="text-xs text-zinc-500">{p2Cps} tap/s</div>
                  </div>
                </div>
                <div className="flex gap-2 justify-center pt-2">
                  <button onClick={()=>{reset(); start();}} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold">Jeszcze raz</button>
                  <button onClick={()=>{reset(); setState('menu')}} className="px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700">OK</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="text-xs text-zinc-500 mt-3">Tip: dwoje graczy po dwóch stronach ekranu tapuje swoją połowę. Nagraj rundę jako TikTok.</p>
    </div>
  )
}
