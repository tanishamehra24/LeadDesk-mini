import {useEffect, useState} from "react";
import {useNavigate} from "react-router";
import {getLeads, updateStatus} from "../../api";

const STATUS_OPTIONS = ["New", "Contacted", "Closed"];

const STATUS_STYLES = {
  New: "bg-blue-50 text-blue-700 border-blue-200",
  Contacted: "bg-amber-50 text-amber-700 border-amber-200",
  Closed: "bg-slate-100 text-slate-600 border-slate-200",
};

const AdminDashboard = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getLeads({
          search,
          status: filter === "All" ? "" : filter,
        });
        setLeads(response.data);
      } catch (err) {
        console.log(err);
        setError("Couldn't load leads. Try refreshing.");
      } finally {
        setLoading(false);
      }
    };
    const timeout = setTimeout(() => {
      fetchLeads();
    }, 300);
    return () => clearTimeout(timeout);
  }, [filter, search]);

  const handleStatusChange = async (id, newStatus) => {
    const previous = leads;
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === id ? {...lead, status: newStatus} : lead,
      ),
    );
    setUpdatingId(id);
    try {
      await updateStatus(id, newStatus);
    } catch (err) {
      console.log(err);
      setLeads(previous);
      setError("Couldn't update status. Try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Leads dashboard</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-slate-600 hover:text-slate-900 border rounded px-3 py-1.5"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            {["All", ...STATUS_OPTIONS].map((option) => (
              <button
                key={option}
                onClick={() => setFilter(option)}
                className={`text-sm px-3 py-1.5 rounded border ${
                  filter === option
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="text-sm border rounded px-3 py-1.5 w-64"
          />
        </div>

        <div className="bg-white rounded-md shadow overflow-hidden">
          {loading ? (
            <p className="text-center text-slate-500 py-12">Loading leads...</p>
          ) : leads.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">No leads match this view.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-left text-slate-500">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Budget</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap">{lead.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {lead.email}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {lead.budget_range}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                      {lead.message}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.status}
                        disabled={updatingId === lead.id}
                        onChange={(e) =>
                          handleStatusChange(lead.id, e.target.value)
                        }
                        className={`text-xs font-medium border rounded px-2 py-1 disabled:opacity-50 ${STATUS_STYLES[lead.status] || ""}`}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
