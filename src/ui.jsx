import React from "react"

export function Button({ className="", variant="default", ...props }) {
  const base = "inline-flex items-center justify-center rounded-2xl px-3 py-2 text-sm font-medium border transition focus:outline-none focus:ring disabled:opacity-50"
  const variants = {
    default:"bg-black text-white border-transparent hover:opacity-90 dark:bg-white dark:text-black",
    secondary:"bg-gray-200 text-gray-900 border-transparent hover:bg-gray-300 dark:bg-zinc-800 dark:text-white",
    outline:"bg-transparent text-gray-900 border-gray-300 hover:bg-gray-100 dark:text-white dark:border-zinc-700 dark:hover:bg-zinc-800",
    destructive:"bg-red-600 text-white border-transparent hover:bg-red-500",
  }
  return <button className={`${base} ${variants[variant]||variants.default} ${className}`} {...props}/>
}

export function Card({ className="", ...p }){return <div className={`rounded-2xl border p-0 shadow-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 ${className}`} {...p}/>}
export function CardHeader({ className="", ...p }){return <div className={`p-4 pb-0 ${className}`} {...p}/>}
export function CardTitle({ className="", ...p }){return <h3 className={`text-lg font-semibold ${className}`} {...p}/>}
export function CardDescription({ className="", ...p }){return <p className={`text-sm text-gray-500 dark:text-zinc-400 ${className}`} {...p}/>}
export function CardContent({ className="", ...p }){return <div className={`p-4 space-y-3 ${className}`} {...p}/>}

export const Input = React.forwardRef(function Input({ className="", ...props }, ref){
  return <input ref={ref} className={`w-full rounded-xl border px-3 py-2 text-sm bg-white dark:bg-zinc-950 border-gray-300 dark:border-zinc-800 focus:outline-none focus:ring ${className}`} {...props}/>
})

export function Badge({ className="", variant="default", ...props }){
  const styles={default:"bg-gray-900 text-white dark:bg-white dark:text-black", outline:"border border-gray-300 text-gray-700 dark:text-zinc-200 dark:border-zinc-700", secondary:"bg-gray-200 text-gray-900 dark:bg-zinc-800 dark:text-white"}
  return <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs ${styles[variant]} ${className}`} {...props}/>
}

export function Switch({ checked, onCheckedChange }){
  return (
    <button role="switch" aria-checked={checked} onClick={()=>onCheckedChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked?"bg-blue-600":"bg-gray-300"}`}>
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked?"translate-x-6":"translate-x-1"}`}/>
    </button>
  )
}

export function Tabs({ value, onValueChange, children, className="" }){return <div className={className} data-value={value}>{children}</div>}
export function TabsList({ className="", children }){return <div className={`inline-grid gap-2 rounded-xl bg-gray-100 p-1 dark:bg-zinc-800 ${className}`}>{children}</div>}
export function TabsTrigger({ value, current, onSelect, children }){
  const active=current===value
  return <button onClick={()=>onSelect?.(value)} className={`px-3 py-1.5 text-sm rounded-lg ${active?"bg-white shadow dark:bg-zinc-900":"opacity-70 hover:opacity-100"}`}>{children}</button>
}
export function TabsContent({ value, current, children, className="" }){return current===value?<div className={className}>{children}</div>:null}

export function Slider({ value, min=0, max=100, step=1, onValueChange }){
  return <input type="range" min={min} max={max} step={step} value={value?.[0]??0} onChange={(e)=>onValueChange?.([Number(e.target.value)])} className="w-full"/>
}
