// Two React components: a filterable project list and a contact form.
// Everything else on the page is plain HTML.
const { useState, useEffect } = React;

function Projects() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => setError(true));
  }, []);

  if (error) return <p className="muted">Projects could not load. Make sure the Node server is running.</p>;

  const types = ["All", ...new Set(projects.map((p) => p.type))];
  const shown = filter === "All" ? projects : projects.filter((p) => p.type === filter);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {types.map((t) => (
          <button key={t} className={"chip" + (t === filter ? " active" : "")}
                  aria-pressed={t === filter} onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="project-grid">
        {shown.map((p) => (
          <article className="project" key={p.id}>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <ul className="tags">{p.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          </article>
        ))}
      </div>
    </>
  );
}

function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState({ state: "idle", text: "" });

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function send(e) {
    e.preventDefault();
    setStatus({ state: "sending", text: "Sending…" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setForm({ name: "", email: "", message: "" });
      setStatus({ state: "ok", text: "Message sent. Thank you!" });
    } catch (err) {
      setStatus({ state: "error", text: err.message || "Message not sent. Please try again." });
    }
  }

  return (
    <form className="contact-form" onSubmit={send}>
      <label>Name<input name="name" value={form.name} onChange={update} required /></label>
      <label>Email<input name="email" type="email" value={form.email} onChange={update} required /></label>
      <label>Message<textarea name="message" rows="5" value={form.message} onChange={update} required /></label>
      <button className="btn btn-primary" type="submit" disabled={status.state === "sending"}>Send message</button>
      <p className={"status " + status.state} role="status">{status.text}</p>
    </form>
  );
}

ReactDOM.createRoot(document.getElementById("projects-root")).render(<Projects />);
ReactDOM.createRoot(document.getElementById("contact-root")).render(<ContactForm />);
