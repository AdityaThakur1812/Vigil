import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
  // Which monitor had the outage.
  monitor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Monitor",
    required: true,
  },

  // The owner of the monitor. Saved here too so the history page can ask
  // "all incidents of this user" in one simple query.
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  // When we confirmed the outage.
  // NOTE: Date.now has NO parentheses. Mongoose calls it for every new incident.
  startedAt: {
    type: Date,
    default: Date.now,
  },

  // When the site came back. While this is null, the incident is still OPEN.
  resolvedAt: {
    type: Date,
    default: null,
  },

  // Why the site was down, copied from the failed check.
  reason: {
    type: String,
    default: "Unknown error",
  },

  // How long the outage lasted in milliseconds. Null until resolved.
  durationMs: {
    type: Number,
    default: null,
  },
});

// "Is there an open incident for this monitor?" and "latest incidents of this monitor".
incidentSchema.index({ monitor: 1, startedAt: -1 });

// "All incidents of this user, newest first".
incidentSchema.index({ user: 1, startedAt: -1 });

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;