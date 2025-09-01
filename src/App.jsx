import { useEffect, useMemo, useState } from "react";
import './App.css';

export default function App() {
  // ------------------ STATE ------------------
  const [tasks, setTasks] = useState(() => {
    // load dari localStorage sekali saat awal
    try {
      const raw = localStorage.getItem("tasks");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // form input
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Umum");

  // filter & search
  const [statusFilter, setStatusFilter] = useState("all"); // all | todo | done
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [query, setQuery] = useState("");

  // ------------------ EFFECT: PERSIST ------------------
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // ------------------ HELPERS ------------------
  function addTask(e) {
    e.preventDefault();
    const t = title.trim();
    const c = category.trim();

    if (!t) return; // kosong? abaikan
    const newTask = {
      id: crypto.randomUUID(),
      title: t,
      category: c || "Umum",
      done: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);

    // reset form
    setTitle("");
    setCategory("Umum");
  }

  function toggleDone(id) {
    setTasks((prev) =>
      prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it))
    );
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((it) => it.id !== id));
  }

  // kategori unik (buat dropdown filter)
  const categories = useMemo(() => {
    const set = new Set(tasks.map((t) => t.category));
    return ["all", ...Array.from(set)];
  }, [tasks]);

  // ------------------ DERIVED: FILTERED LIST ------------------
  const filtered = useMemo(() => {
    return tasks
      .filter((t) => {
        if (statusFilter === "todo" && t.done) return false;
        if (statusFilter === "done" && !t.done) return false;
        if (categoryFilter !== "all" && t.category !== categoryFilter)
          return false;
        if (query && !t.title.toLowerCase().includes(query.toLowerCase()))
          return false;
        return true;
      })
      .sort((a, b) => Number(a.done) - Number(b.done)); // todo di atas, done di bawah
  }, [tasks, statusFilter, categoryFilter, query]);

  // ------------------ UI ------------------
  return (
    <div className="page">
      <div className="container">
        <h1>React To-Do (Basic+)</h1>
  
        {/* FORM TAMBAH */}
        <form onSubmit={addTask} className="card">
          <div className="form-row">
            <input
              className="input"
              placeholder="Apa yang mau dikerjakan?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              className="input input--small"
              placeholder="Kategori (mis. Kuliah, Kerja)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <button className="buttonAdd">Tambah</button>
          </div>
          <p className="hint">
            Tip: tekan Enter untuk menambah. Kosongkan kategori untuk pakai
            “Umum”.
          </p>
        </form>
  
        {/* FILTERS */}
        <div className="filters">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select"
            title="Filter status"
          >
            <option value="all">Semua</option>
            <option value="todo">Belum selesai</option>
            <option value="done">Selesai</option>
          </select>
  
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="select"
            title="Filter kategori"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "Semua Kategori" : c}
              </option>
            ))}
          </select>
  
          <input
            className="input input--search"
            placeholder="Cari judul…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
  
        {/* LIST */}
        <ul className="list">
          {filtered.length === 0 && (
            <li className="empty">Belum ada tugas yang cocok.</li>
          )}
          {filtered.map((t) => (
            <li key={t.id} className={`item ${t.done ? "done" : ""}`}>
              <label className="item-left">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggleDone(t.id)}
                />
                <span className="title">{t.title}</span>
              </label>
              <div className="badge-wrap">
                <span className="badge">{t.category}</span>
                <button
                  onClick={() => removeTask(t.id)}
                  aria-label="hapus"
                  className="buttonDelete"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );  
}
