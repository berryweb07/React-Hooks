import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "https://jsonplaceholder.typicode.com/users";

function UserCards({ users }) {
  return (
    <div className="grid">
      {users.map((user) => (
        <article className="card" key={user.id}>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <p>{user.address.city}</p>
          <p>{user.company.name}</p>
        </article>
      ))}
    </div>
  );
}

function UserTable({ users }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>City</th>
            <th>Company</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.address.city}</td>
              <td>{user.company.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("cards");
  const [reload, setReload] = useState(0);

  // Component load hone par, aur "reload" badalne par API call hoti hai
  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsers() {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get(API_URL, {
          signal: controller.signal,
          timeout: 10000,
        });
        setUsers(res.data);
      } catch (err) {
        if (!axios.isCancel(err)) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchUsers();

    // Cleanup: component hatne par purani request cancel
    return () => controller.abort();
  }, [reload]);

  const filtered = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="container">
      <h1>API Dashboard</h1>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by name"
          aria-label="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={() => setView(view === "cards" ? "table" : "cards")}>
          Show {view === "cards" ? "table" : "cards"}
        </button>
        <button onClick={() => setReload((n) => n + 1)} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="status" role="status">Loading users...</p>
      ) : error ? (
        <div className="status error" role="alert">
          <p>Data load nahi hua: {error}</p>
          <button onClick={() => setReload((n) => n + 1)}>Try again</button>
        </div>
      ) : filtered.length === 0 ? (
        <p className="status">No users found.</p>
      ) : view === "cards" ? (
        <UserCards users={filtered} />
      ) : (
        <UserTable users={filtered} />
      )}
    </main>
  );
}