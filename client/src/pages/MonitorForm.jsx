import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createMonitor } from "../api/monitors";

function MonitorForm() {
  const navigate = useNavigate();
  const [success,setSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    intervalMinutes: "5",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);
      await createMonitor({
        name: formData.name.trim(),
        url: formData.url.trim(),
        intervalMinutes: Number(formData.intervalMinutes),
      });
      setSuccess("Monitor created successfully");
      navigate("/dashboard",{
        state:{
          success : "Monitor created successfully"
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create monitor, Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-xl">
        <Link
          to="/dashboard"
          className="text-sm text-slate-400 hover:text-white"
        >
          Back to dashboard
        </Link>
        <h1 className="mt-8 text-3xl font-bold">Add New Monitor</h1>
        <p className="mt-2 text-slate-400">
          Start monitoring your website's availability.
        </p>
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border border-slate-800 bg-slate-900 p-6"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Monitor Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="My website"
              maxLength={100}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Website URL
            </label>

            <input
              type="url"
              name="url"
              value={formData.url}
              onChange={handleChange}
              placeholder="https://example.com"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Monitoring Interval
            </label>

            <select
              name="intervalMinutes"
              value={formData.intervalMinutes}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            >
              <option value="1">Every 1 minute</option>
              <option value="5">Every 5 minutes</option>
              <option value="10">Every 10 minutes</option>
              <option value="15">Every 15 minutes</option>
            </select>
          </div>

          {error && (
            <p className="rounded-lg bg-red-950 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Monitor..." : "Create Monitor"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default MonitorForm;
