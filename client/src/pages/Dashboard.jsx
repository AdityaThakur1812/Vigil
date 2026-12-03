import { useAuth } from "../context/AuthContext";
import useMonitors from "../hooks/useMonitors";
import { Link, useLocation } from "react-router-dom";
import MonitorList from "../components/monitors/MonitorList";

function Dashboard() {
  const { user, logout } = useAuth();
  const { monitors, loading, error, editMonitor, removeMonitor } =
    useMonitors();

  const location = useLocation();
  const successMessage = location.state?.success;

  const totalMonitors = monitors?.length || 0;

  const upMonitors =
    monitors?.filter((monitor) => monitor.status==="active" && monitor.currentStatus === "up").length || 0;

  const downMonitors =
    monitors?.filter((monitor) => monitor.status === "active" && monitor.currentStatus==="down").length || 0;

  const pausedMonitors =
    monitors?.filter((monitor) => monitor.status === "paused").length || 0;

  const handleToggle = async (id, status) => {
    try {
      await editMonitor(id, { status });
    } catch (err) {
      console.error("Monitor status update failed :", err);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this monitor ?",
    );
    if (!confirmed) return;
    try {
      await removeMonitor(id);
    } catch (err) {
      console.error("Monitor deletion failed : ", err);
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        Loading monitors...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header Section */}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Vigil Dashboard</h1>
            <p className="mt-2 text-slate-400">Welcome, {user?.name}!</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/monitors/new"
              className="rounded-lg bg-blue-600 px-5 py-2 hover:bg-blue-700"
            >
              + Add Monitor
            </Link>

            <button
              onClick={logout}
              className="rounded-lg bg-red-600 px-5 py-2 hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
        {successMessage && (
        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
        )}

        {error && <p className="mt-6 text-red-400">{error}</p>}

        {/* Stats Grid */}
        <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Monitors" value={totalMonitors} />
          <StatCard title="Up" value={upMonitors} />
          <StatCard title="Down" value={downMonitors} />
          <StatCard title="Paused" value={pausedMonitors} />
        </section>

        {/* Monitors List Section */}
        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-semibold">Your Monitors</h2>
          <MonitorList
            monitors={monitors}
            loading={loading}
            error=""
            onDelete={handleDelete}
            onToggle={handleToggle}
          />
        </section>
      </div>
    </main>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <p className="text-sm text-slate-400">{title}</p>
      <h2 className="mt-3 text-3xl font-bold">{value}</h2>
    </div>
  );
}

export default Dashboard;
