import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { createMonitor, getMonitors, updateMonitor } from "../api/monitors";

function MonitorForm() {
  const navigate = useNavigate();

  // useParams reads the ":id" part of the URL (/monitors/:id/edit).
  // On the "new" page there is no id, so monitorId is undefined.
  const { id: monitorId } = useParams();

  // If there is an id we are editing, otherwise we are creating.
  const isEditMode = Boolean(monitorId);

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    intervalMinutes: "5",
  });

  // "loading" is true while the form is being submitted.
  const [loading, setLoading] = useState(false);

  // "pageLoading" is true while we fetch the monitor to edit.
  // In create mode there is nothing to fetch, so it starts as false.
  const [pageLoading, setPageLoading] = useState(isEditMode);

  const [error, setError] = useState("");

  // ---------------------------------------------------------------
  // In edit mode: load the monitor and fill the form with its values.
  // This runs when the page opens (and if the id in the URL changes).
  // ---------------------------------------------------------------
  useEffect(() => {
    // In create mode there is nothing to load.
    if (!isEditMode) {
      return;
    }

    const loadMonitor = async () => {
      try {
        setPageLoading(true);
        setError("");

        // Fetch all of this user's monitors, then find the one we want.
        const data = await getMonitors();
        const monitor = data.monitors.find((item) => item._id === monitorId);

        if (!monitor) {
          setError("Monitor not found.");
          return;
        }

        // Put the monitor's current values into the form.
        // Select values are strings, so intervalMinutes becomes a string.
        setFormData({
          name: monitor.name,
          url: monitor.url,
          intervalMinutes: String(monitor.intervalMinutes),
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load the monitor.");
      } finally {
        setPageLoading(false);
      }
    };

    loadMonitor();
  }, [isEditMode, monitorId]);

  // Runs every time the user types in a field or changes the dropdown.
  // It copies the old form values and replaces only the field that changed.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Runs when the form is submitted (button click or pressing Enter).
  const handleSubmit = async (e) => {
    // Stop the browser from reloading the page.
    e.preventDefault();
    setError("");

    // The data we send to the server. The select gives text like "5",
    // so we convert it to a real number.
    const monitorData = {
      name: formData.name.trim(),
      url: formData.url.trim(),
      intervalMinutes: Number(formData.intervalMinutes),
    };

    try {
      setLoading(true);

      if (isEditMode) {
        // EDIT: update the existing monitor.
        await updateMonitor(monitorId, monitorData);
      } else {
        // CREATE: make a new monitor.
        await createMonitor(monitorData);
      }

      // Go back to the dashboard and pass a message for it to display.
      navigate("/dashboard", {
        state: {
          success: isEditMode
            ? "Monitor updated successfully"
            : "Monitor created successfully",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${isEditMode ? "update" : "create"} monitor. Please try again.`,
      );
    } finally {
      setLoading(false);
    }
  };

  // While the monitor is being fetched for editing, show a short message.
  if (pageLoading) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <p className="mx-auto max-w-xl text-slate-400">Loading monitor...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-xl">
        <Link
          to="/dashboard"
          className="text-sm text-slate-400 hover:text-white"
        >
          Back to dashboard
        </Link>

        {/* The heading and text change depending on the mode */}
        <h1 className="mt-8 text-3xl font-bold">
          {isEditMode ? "Edit Monitor" : "Add New Monitor"}
        </h1>
        <p className="mt-2 text-slate-400">
          {isEditMode
            ? "Change the details of your monitor."
            : "Start monitoring your website's availability."}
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

          {/* Show an error box only when there is an error message */}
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
            {/* The button text depends on the mode and on whether we are saving */}
            {loading
              ? isEditMode
                ? "Saving Changes..."
                : "Creating Monitor..."
              : isEditMode
                ? "Save Changes"
                : "Create Monitor"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default MonitorForm;