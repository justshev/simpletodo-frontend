import { useEffect, useRef, useState } from "react";
import { data, Form, useFetcher } from "react-router";
import { api, ApiError, privateHeaders, readToken, requireSameOrigin, sessionRedirect } from "../api.server";
import type { Route } from "./+types/todos";

type Todo = { id: string; title: string; completed: boolean };

export const meta = () => [{ title: "Daftar tugas · Simple Todo" }];
export const headers = () => privateHeaders;

export async function loader({ request }: Route.LoaderArgs) {
  const token = await readToken(request);
  if (!token) return sessionRedirect(request, null);
  try {
    return data({ error: undefined, todos: await api<Todo[]>("/api/todos", { token }) }, { headers: privateHeaders });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) return sessionRedirect(request, null);
    return data({ todos: undefined, error: error.message }, { status: error.status, headers: privateHeaders });
  }
}

export async function action({ request }: Route.ActionArgs) {
  requireSameOrigin(request);
  const form = await request.formData();
  const intent = form.get("intent");
  if (intent === "logout") return sessionRedirect(request, null);

  const token = await readToken(request);
  if (!token) return sessionRedirect(request, null);
  const id = encodeURIComponent(String(form.get("id") ?? ""));
  const title = String(form.get("title") ?? "").trim();
  const path = "/api/todos";

  try {
    switch (intent) {
      case "add":
        await api(path, { method: "POST", body: { title }, token });
        break;
      case "edit":
        await api(`${path}/${id}`, { method: "PATCH", body: { title }, token });
        break;
      case "toggle":
        await api(`${path}/${id}`, { method: "PATCH", body: { completed: form.get("completed") === "true" }, token });
        break;
      case "delete":
        await api(`${path}/${id}`, { method: "DELETE", token });
        break;
      default:
        throw new ApiError(400, "Aksi tidak valid.");
    }
    return data({ ok: true, error: undefined }, { headers: privateHeaders });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) return sessionRedirect(request, null);
    const message = error.status === 400 && (intent === "add" || intent === "edit")
      ? "Judul tugas harus berisi 1–200 karakter."
      : error.status === 404 ? "Tugas ini sudah tidak tersedia." : error.message;
    return data({ ok: false, error: message }, { status: error.status, headers: privateHeaders });
  }
}

function TodoRow({ todo }: { todo: Todo }) {
  const fetcher = useFetcher<typeof action>();
  const [editing, setEditing] = useState(false);
  const busy = fetcher.state !== "idle";
  const editButton = useRef<HTMLButtonElement>(null);
  const editInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) editInput.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) setEditing(false);
  }, [fetcher.state, fetcher.data]);

  function cancelEdit() {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }

  return (
    <li className="todo-item">
      {editing ? (
        <fetcher.Form method="post" className="edit-form">
          <input type="hidden" name="intent" value="edit" />
          <input type="hidden" name="id" value={todo.id} />
          <input ref={editInput} name="title" aria-label="Judul tugas" defaultValue={todo.title}
            maxLength={200} required readOnly={busy} />
          <div className="row-actions">
            <button className="primary" disabled={busy}>Simpan</button>
            <button className="quiet" type="button" onClick={cancelEdit} disabled={busy}>Batal</button>
          </div>
        </fetcher.Form>
      ) : (
        <div className="todo-row">
          <label className={todo.completed ? "todo-title completed" : "todo-title"}>
            <input type="checkbox" checked={todo.completed} disabled={busy}
              onChange={(event) => fetcher.submit(
                { intent: "toggle", id: todo.id, completed: String(event.currentTarget.checked) },
                { method: "post" },
              )} />
            <span>{todo.title}</span>
          </label>
          <div className="row-actions">
            <button ref={editButton} className="quiet" type="button" onClick={() => setEditing(true)} disabled={busy}
              aria-label={`Edit ${todo.title}`}>Edit</button>
            <fetcher.Form method="post">
              <input type="hidden" name="id" value={todo.id} />
              <button className="danger" name="intent" value="delete" disabled={busy}
                aria-label={`Hapus ${todo.title}`}>Hapus</button>
            </fetcher.Form>
          </div>
        </div>
      )}
      {fetcher.data?.error && <p className="error" role="alert">{fetcher.data.error}</p>}
    </li>
  );
}

export default function Todos({ loaderData }: Route.ComponentProps) {
  const add = useFetcher<typeof action>();
  const addForm = useRef<HTMLFormElement>(null);
  const busy = add.state !== "idle";

  useEffect(() => {
    if (add.state === "idle" && add.data?.ok) addForm.current?.reset();
  }, [add.state, add.data]);

  const todos = loaderData.todos;
  const remaining = todos?.filter((todo) => !todo.completed).length;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand"><span aria-hidden="true">✓</span> Simple Todo</div>
          <Form method="post">
            <button className="quiet logout" name="intent" value="logout">Keluar</button>
          </Form>
        </div>
      </header>
      <main className="workspace">
        <h1>Daftar tugas</h1>
        {todos && <p className="summary" aria-live="polite">{remaining} belum selesai · {todos.length - (remaining ?? 0)} selesai</p>}
        {todos ? (
          <>
            <add.Form ref={addForm} method="post" className="add-form" aria-busy={busy}>
              <input type="hidden" name="intent" value="add" />
              <label htmlFor="new-title">Tugas baru</label>
              <div className="input-row">
                <input id="new-title" name="title" placeholder="Apa yang perlu dikerjakan?"
                  maxLength={200} required readOnly={busy} />
                <button className="primary" disabled={busy}>{busy ? "Menambah…" : "Tambah tugas"}</button>
              </div>
              {add.data?.error && <p className="error" role="alert">{add.data.error}</p>}
            </add.Form>
            {todos.length > 0
              ? <ul className="todo-list">{todos.map((todo) => <TodoRow key={todo.id} todo={todo} />)}</ul>
              : <p className="empty">Belum ada tugas.</p>}
          </>
        ) : (
          <div className="empty">
            <p className="error" role="alert">{loaderData.error}</p>
            <a href="/todos">Coba lagi</a>
          </div>
        )}
      </main>
    </>
  );
}
