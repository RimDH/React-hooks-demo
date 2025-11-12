// src/App.jsx
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useReducer,
  useContext,
  createContext,
  useLayoutEffect,
  useId,
  useImperativeHandle,
  forwardRef,
  useTransition,
  useDeferredValue,
  memo,
  useSyncExternalStore,
} from "react";
import {
  Button, Card, CardContent, CardHeader, CardTitle, CardDescription,
  Input, Badge, Tabs, TabsList, TabsTrigger, TabsContent, Switch, Slider
} from "./ui";
import { Sun, Moon, RefreshCw, Rocket, Search, Fingerprint, Timer, Zap, ChevronRight, Settings2, Info } from "lucide-react";
import { motion } from "framer-motion";

/* ------------------------------------------------------------------ */
/* Polyfill for very old browsers (rare)                              */
/* ------------------------------------------------------------------ */
if (!globalThis.crypto?.randomUUID) {
  globalThis.crypto = {
    ...(globalThis.crypto || {}),
    randomUUID: () => "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36),
  };
}

/* ------------------------------------------------------------------ */
/* Utilities & Mock Data                                              */
/* ------------------------------------------------------------------ */
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}

const BIG_LIST = Array.from({ length: 5000 }, (_, i) => `Item ${i + 1}`);

/* ------------------------------------------------------------------ */
/* Custom Hook: useLocalStorage                                       */
/* ------------------------------------------------------------------ */
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);
  return [value, setValue];
}

/* ------------------------------------------------------------------ */
/* Theme Context                                                      */
/* ------------------------------------------------------------------ */
const ThemeContext = createContext({ theme: "light", toggle: () => {} });
function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage("demo-theme", "light");
  const toggle = useCallback(() => setTheme(t => (t === "light" ? "dark" : "light")), [setTheme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
function useTheme() { return useContext(ThemeContext); }

/* ------------------------------------------------------------------ */
/* useReducer: Tiny Todo                                              */
/* ------------------------------------------------------------------ */
function todoReducer(state, action) {
  switch (action.type) {
    case "add":
      return [...state, { id: crypto.randomUUID(), text: action.text, done: false }];
    case "toggle":
      return state.map(t => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "clear":
      return state.filter(t => !t.done);
    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* useSyncExternalStore: window size (stable snapshot)                */
/* ------------------------------------------------------------------ */
const subscribeToResize = (cb) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
// return a primitive so React can compare by value and avoid loops
const getSnapshotSize = () => `${window.innerWidth}x${window.innerHeight}`;
const getServerSnapshotSize = () => `1024x768`;

/* ------------------------------------------------------------------ */
/* forwardRef + useImperativeHandle                                   */
/* ------------------------------------------------------------------ */
const FocusInput = forwardRef(function FocusInput({ label, placeholder }, ref) {
  const inner = useRef(null);
  useImperativeHandle(ref, () => ({
    focus: () => inner.current?.focus(),
    value: () => inner.current?.value ?? "",
    clear: () => { if (inner.current) inner.current.value = ""; }
  }), []);
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm text-gray-500 dark:text-zinc-400">{label}</label>
      <Input id={id} ref={inner} placeholder={placeholder} />
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Memoized Child (useCallback partner)                               */
/* ------------------------------------------------------------------ */
const ChildButton = memo(function ChildButton({ onAction }) {
  return (
    <Button onClick={onAction} className="gap-2">
      <Zap size={16} /> Child Action
    </Button>
  );
});

/* ------------------------------------------------------------------ */
/* Main App                                                           */
/* ------------------------------------------------------------------ */
export default function App() {
  // Wrap the real playground with the ThemeProvider so useTheme works
  return (
    <ThemeProvider>
      <HooksPlayground />
    </ThemeProvider>
  );
}

function HooksPlayground() {
  // Tabs state (matches our local ./ui Tabs API)
  const [tab, setTab] = useState("state");

  // useState & custom hook
  const [count, setCount] = useState(0);
  const increment = () => setCount(c => c + 1);
  const [name, setName] = useLocalStorage("student-name", "");

  // useEffect: fake data load
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState("Press Load to fetch a motivational quote…");
  const loadQuote = async () => {
    setLoading(true);
    await sleep(800);
    const samples = [
      "Learning by doing beats perfection.",
      "Small steps compound into mastery.",
      "Hooks click when you play with them.",
    ];
    setQuote(samples[Math.floor(Math.random() * samples.length)]);
    setLoading(false);
  };

  // useMemo: expensive calc cache
  const [n, setN] = useState(10);
  const fibN = useMemo(() => fib(n), [n]);

  // useCallback with memo child
  const [childClicks, setChildClicks] = useState(0);
  const onChildAction = useCallback(() => setChildClicks(x => x + 1), []);

  // useRef
  const inputRef = useRef(null);
  const customRef = useRef(null);

  // useReducer
  const [todos, dispatch] = useReducer(todoReducer, [
    { id: crypto.randomUUID(), text: "Explore this demo", done: false },
  ]);

  // useLayoutEffect measurement (no infinite loop)
  const boxRef = useRef(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  const measure = useCallback(() => {
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const next = { width: Math.round(rect.width), height: Math.round(rect.height) };
    setBox(prev => (prev.width === next.width && prev.height === next.height ? prev : next));
  }, []);

  useLayoutEffect(() => {
    measure(); // measure once on mount
  }, [measure]);

  useEffect(() => {
    if (!boxRef.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // useTransition + useDeferredValue for large filtering
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const filtered = useMemo(
    () => BIG_LIST.filter(item => item.toLowerCase().includes(deferredQuery.toLowerCase())).slice(0, 150),
    [deferredQuery]
  );

  // useContext (now inside provider)
  const { theme, toggle } = useTheme();

  // useSyncExternalStore (stable)
  const sizeSnap = useSyncExternalStore(subscribeToResize, getSnapshotSize, getServerSnapshotSize);
  const [winW, winH] = sizeSnap.split("x").map(Number);

  return (
    <>
    {/* 🔧 Inline CSS fallback (works without Tailwind) */}
    <style>{`
      :root {
        --background: #f7f8fb;
        --foreground: #0f172a;
        --card: #ffffff;
        --muted-fg: #6b7280;
        --muted-fg-2: #4b5563;
        --border: #e5e7eb;
        --surface: #f1f5f9;
      }
      .dark {
        --background: #0b1020;
        --foreground: #e6eaf5;
        --card: #0f152b;
        --muted-fg: #a1a1aa;
        --muted-fg-2: #94a3b8;
        --border: #1f2937;
        --surface: #101936;
      }

      html, body, #root { height: 100%; }
      body {
        margin: 0;
        font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
        background: var(--background);
        color: var(--foreground);
      }

      /* ---- tiny utility subset (Tailwind-like) ---- */
      .min-h-screen { min-height: 100vh; }
      .w-full { width: 100%; }
      .p-6 { padding: 1.5rem; }
      .p-4 { padding: 1rem; }
      .p-3 { padding: .75rem; }
      .p-2 { padding: .5rem; }
      .mb-6 { margin-bottom: 1.5rem; }
      .mt-8 { margin-top: 2rem; }
      .ml-1 { margin-left: .25rem; }

      .flex { display: flex; }
      .items-center { align-items: center; }
      .justify-between { justify-content: space-between; }
      .flex-wrap { flex-wrap: wrap; }
      .gap-2 { gap: .5rem; }
      .gap-3 { gap: .75rem; }
      .gap-6 { gap: 1.5rem; }

      .grid { display: grid; }
      .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

      .rounded-lg { border-radius: .5rem; }
      .rounded-xl { border-radius: .75rem; }
      .rounded-2xl { border-radius: 1rem; }
      .rounded-full { border-radius: 9999px; }

      .border { border: 1px solid var(--border); }
      .border-l-4 { border-left: 4px solid var(--border); }
      .shadow-sm { box-shadow: 0 1px 2px rgba(0,0,0,.06); }

      .text-2xl { font-size: 1.5rem; line-height: 2rem; }
      .text-sm { font-size: .875rem; line-height: 1.25rem; }
      .text-xs { font-size: .75rem; line-height: 1rem; }
      .font-bold { font-weight: 700; }
      .font-medium { font-weight: 500; }
      .italic { font-style: italic; }
      .opacity-50 { opacity: .5; }

      .hidden { display: none; }
      .dark .dark\\:block { display: block !important; }
      .dark .dark\\:hidden { display: none !important; }

      /* Arbitrary value classes used in JSX (escaped) */
      .bg-\\[var\\(--background\\)\\] { background: var(--background); }
      .text-\\[var\\(--foreground\\)\\] { color: var(--foreground); }

      /* Surfaces & subtle backgrounds */
      .bg-gray-100 { background: var(--surface); }
      .dark .dark\\:bg-zinc-800 { background: #111827; } /* deep slate */
      .bg-muted\\/50 { background: rgba(148, 163, 184, .15); } /* soft panel */

      /* Text colors */
      .text-gray-500 { color: var(--muted-fg); }
      .text-gray-600 { color: var(--muted-fg-2); }
      .dark .dark\\:text-zinc-400 { color: #a1a1aa; }

      /* Spacing between children */
      .space-y-2 > * + * { margin-top: .5rem; }
      .space-y-3 > * + * { margin-top: .75rem; }
      .space-y-4 > * + * { margin-top: 1rem; }
      .space-y-6 > * + * { margin-top: 1.5rem; }

      /* Lists/panels */
      .max-h-60 { max-height: 15rem; }
      .overflow-auto { overflow: auto; }

      /* Buttons (generic baseline so your local <Button/> looks good) */
      button {
        display: inline-flex; align-items: center; justify-content: center;
        padding: .6rem 1rem; border-radius: .75rem; border: 1px solid var(--border);
        background: #0f172a; color: #fff; cursor: pointer; transition: transform .05s ease, opacity .15s ease;
      }
      button:hover { opacity: .95; }
      button:disabled { opacity: .6; cursor: not-allowed; }
      .dark button { background: #e6eaf5; color: #0b1020; }

      /* Inputs */
      input[type="text"], input[type="search"], input:not([type]), .input {
        width: 100%; padding: .55rem .75rem; border-radius: .75rem;
        border: 1px solid var(--border); background: var(--card); color: var(--foreground);
        outline: none;
      }
      input:focus { box-shadow: 0 0 0 3px rgba(59,130,246,.2); }

      /* Cards */
      .card, .rounded-2xl.border.shadow-sm {
        background: var(--card); border: 1px solid var(--border);
        border-radius: 1rem; box-shadow: 0 1px 2px rgba(0,0,0,.06);
      }

      /* Badges */
      .inline-flex { display: inline-flex; }
      .badge, .rounded-full.px-2.py-1.text-xs {
        background: #111827; color: #fff; border-radius: 9999px; padding: .25rem .5rem; border: 1px solid transparent;
      }
      .dark .badge, .dark .rounded-full.px-2.py-1.text-xs { background: #e6eaf5; color: #0b1020; }
      .border-gray-300 { border-color: #d1d5db; }
      .text-gray-700 { color: #374151; }

      /* Tabs wrapper looks like segmented control */
      .TabsList, .inline-grid.gap-2.rounded-xl.bg-gray-100.p-1 {
        display: grid; gap: .5rem; background: var(--surface); padding: .5rem; border-radius: .75rem; border: 1px solid var(--border);
      }
      .TabsTrigger {
        padding: .5rem .75rem; border-radius: .5rem; background: transparent; border: 1px solid transparent;
      }
      .TabsTrigger--active {
        background: var(--card); border-color: var(--border); box-shadow: 0 1px 1px rgba(0,0,0,.06);
      }
    `}</style>

    <div className="min-h-screen w-full p-6 bg-[var(--background)] text-[var(--foreground)]">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Rocket />
          <h1 className="text-2xl font-bold">React Hooks Playground</h1>
          <Badge variant="secondary" className="ml-1">All-in-one demo</Badge>
        </div>
        <div className="flex items-center gap-3">
          <Sun className="hidden dark:block opacity-50" />
          <Moon className="dark:hidden opacity-50" />
          <Switch checked={theme === "dark"} onCheckedChange={toggle} />
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-2">
          {[
            ["state", "useState"],
            ["effect", "useEffect"],
            ["memo", "useMemo"],
            ["callback", "useCallback"],
            ["ref", "useRef"],
            ["reducer", "useReducer"],
            ["context", "useContext"],
            ["layout", "useLayoutEffect"],
            ["transition", "useTransition"],
          ].map(([value, label]) => (
            <TabsTrigger
              key={value}
              value={value}
              current={tab}
              onSelect={setTab}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* useState & custom hook */}
        <TabsContent value="state" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings2 size={18}/> State & Custom Hook
              </CardTitle>
              <CardDescription>useState for local state and a reusable custom hook (useLocalStorage) to persist values.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Button onClick={increment} className="gap-2">
                      <ChevronRight size={16}/> Increment
                    </Button>
                    <Badge>count: {count}</Badge>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-zinc-400">Each click updates local state without reloading.</p>
                </div>
                <div className="space-y-3">
                  <label className="text-sm text-gray-500 dark:text-zinc-400" htmlFor="name">Your name (persists via localStorage)</label>
                  <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Jane Doe"/>
                  <p className="text-sm">Hello, <span className="font-medium">{name || "—"}</span></p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useEffect */}
        <TabsContent value="effect" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><RefreshCw size={18}/> Side Effects</CardTitle>
              <CardDescription>useEffect for lifecycle-like effects (loading data, subscriptions, etc.).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Button onClick={loadQuote} disabled={loading} className="gap-2">
                  <Timer size={16}/> {loading ? "Loading…" : "Load quote"}
                </Button>
                <p className="text-sm text-gray-500 dark:text-zinc-400">Effect runs when you press load; try again to change it.</p>
              </div>
              <motion.blockquote initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="border-l-4 pl-3 italic">
                {quote}
              </motion.blockquote>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useMemo */}
        <TabsContent value="memo" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Zap size={18}/> Memoization</CardTitle>
              <CardDescription>useMemo caches expensive computations so they don't re-run unnecessarily.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6 items-start">
                <div className="space-y-2">
                  <label className="text-sm text-gray-500 dark:text-zinc-400">Fibonacci n</label>
                  <Slider value={[n]} min={1} max={35} step={1} onValueChange={([v]) => setN(v)} />
                  <div className="text-sm">n = <b>{n}</b></div>
                </div>
                <motion.div key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 rounded-xl bg-gray-100 dark:bg-zinc-800">
                  <div className="text-sm">fib(n) = <b>{fibN}</b></div>
                  <p className="text-xs text-gray-500 dark:text-zinc-400">Computation is memoized until n changes.</p>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useCallback */}
        <TabsContent value="callback" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Zap size={18}/> Stable Callbacks</CardTitle>
              <CardDescription>useCallback memoizes function references; helpful with memoized children.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <ChildButton onAction={onChildAction} />
                <Badge variant="outline">child clicks: {childClicks}</Badge>
              </div>
              <p className="text-sm text-gray-500 dark:text-zinc-400">
                Because <code>onChildAction</code> is memoized, <code>ChildButton</code> won't re-render unless needed.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useRef, forwardRef, useImperativeHandle, useId */}
        <TabsContent value="ref" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Fingerprint size={18}/> Refs & Imperative Handles</CardTitle>
              <CardDescription>Access DOM nodes, persist mutable values, and expose imperative APIs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-sm text-gray-500 dark:text-zinc-400">Plain useRef to focus an input</label>
                  <div className="flex items-center gap-2">
                    <Input ref={inputRef} placeholder="Click the button to focus me" />
                    <Button onClick={() => inputRef.current?.focus()}>Focus</Button>
                  </div>
                </div>
                <div className="space-y-3">
                  <FocusInput ref={customRef} label="Custom component with imperative API" placeholder="Try focus/clear/read" />
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => customRef.current?.focus()}>Focus</Button>
                    <Button variant="secondary" onClick={() => alert(customRef.current?.value())}>Read</Button>
                    <Button variant="destructive" onClick={() => customRef.current?.clear()}>Clear</Button>
                  </div>
                </div>
              </div>
              <div className="rounded-xl p-4 bg-gray-100 dark:bg-zinc-800" ref={boxRef}>
                <p className="text-sm"><b>useLayoutEffect</b> measured me as {box.width}px × {box.height}px.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useReducer */}
        <TabsContent value="reducer" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings2 size={18}/> Reducer-driven State</CardTitle>
              <CardDescription>useReducer manages complex state transitions with a reducer function.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <TodoComposer onAdd={(text) => dispatch({ type: "add", text })} />
              <ul className="space-y-2">
                {todos.map(t => (
                  <li key={t.id} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      className="scale-110"
                      checked={t.done}
                      onChange={() => dispatch({ type: "toggle", id: t.id })}
                    />
                    <span className={t.done ? "line-through text-gray-500 dark:text-zinc-400" : ""}>{t.text}</span>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Button variant="destructive" onClick={() => dispatch({ type: "clear" })}>Clear completed</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useContext + useTransition + useDeferredValue + useSyncExternalStore */}
        <TabsContent value="context" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Info size={18}/> Context, Transition & Deferred</CardTitle>
              <CardDescription>Global theme via context, input filtering with concurrent features, and window size via useSyncExternalStore.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-100 dark:bg-zinc-800">
                <div className="flex items-center gap-3">
                  <span className="text-sm">Theme is <b>{theme}</b></span>
                  <Switch checked={theme === "dark"} onCheckedChange={toggle} />
                </div>
                <div className="text-xs text-gray-500 dark:text-zinc-400">Window: {winW}×{winH}</div>
              </div>

              <div className="space-y-3">
                <label className="text-sm text-gray-500 dark:text-zinc-400 flex items-center gap-2">
                  <Search size={14}/> Filter a big list (transitioned)
                </label>
                <Input
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value;
                    startTransition(() => setQuery(next));
                  }}
                  placeholder="Type to filter thousands of items…"
                />
                {isPending && <p className="text-xs text-gray-500 dark:text-zinc-400">Updating list…</p>}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-60 overflow-auto rounded-xl border p-2">
                  {filtered.map(item => (
                    <div key={item} className="text-xs p-2 rounded-lg bg-gray-100 dark:bg-zinc-800">{item}</div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useLayoutEffect tab (explanation) */}
        <TabsContent value="layout" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Info size={18}/> Layout Effects</CardTitle>
              <CardDescription>useLayoutEffect runs synchronously after DOM mutations (before paint). Useful for measurement.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600 dark:text-zinc-300">
                Resize the window and switch tabs to see measurements update elsewhere. Prefer <code>useEffect</code> unless you need DOM measurements to avoid flicker.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* useTransition note */}
        <TabsContent value="transition" current={tab}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Info size={18}/> Transitions</CardTitle>
              <CardDescription>Mark non-urgent updates so React keeps the UI responsive while rendering heavy work.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600 dark:text-zinc-300">
                This behavior is showcased in the <b>Context</b> tab’s filter demo using <code>useTransition</code> and <code>useDeferredValue</code>.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <footer className="mt-8 text-center text-xs text-gray-500 dark:text-zinc-400">
        Built for teaching: hover elements, try inputs, and read captions under each title.
      </footer>
    </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Tiny composer for todos                                            */
/* ------------------------------------------------------------------ */
function TodoComposer({ onAdd }) {
  const [text, setText] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <Input value={text} onChange={e => setText(e.target.value)} placeholder="Add a todo…" />
      <Button type="submit">Add</Button>
    </form>
  );
}
