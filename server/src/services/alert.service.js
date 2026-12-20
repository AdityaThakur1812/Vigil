import Incident from "../models/Incident.js";
import Monitor from "../models/Monitor.js";
import User from "../models/User.js";
import env from "../config/env.js";
import { sendEmail } from "./channels/email.js";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatDuration = (ms) => {
  const totalSeconds = Math.round(ms / 1000);

  if (totalSeconds < 60) {
    return `${totalSeconds} second${totalSeconds === 1 ? "" : "s"}`;
  }

  const totalMinutes = Math.floor(totalSeconds / 60);

  if (totalMinutes < 60) {
    return `${totalMinutes} minute${totalMinutes === 1 ? "" : "s"}`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const hourText = `${hours} hour${hours === 1 ? "" : "s"}`;
  const minuteText = minutes ? ` ${minutes} minute${minutes === 1 ? "" : "s"}` : "";

  return hourText + minuteText;
};

const formatTime = (date) =>
  new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " IST";

const buildDownEmail = (monitor, incident) => {
  const name = escapeHtml(monitor.name);
  const url = escapeHtml(monitor.url);
  const reason = escapeHtml(incident.reason);
  const startedAt = formatTime(incident.startedAt);
  const dashboardUrl = `${env.CLIENT_URL}/dashboard`;

  const subject = `DOWN: ${monitor.name} is not responding`;

  // Plain-text version, used when the email app can't show HTML.
  const text =
    `Your monitor "${monitor.name}" is DOWN.\n\n` +
    `URL: ${monitor.url}\n` +
    `Reason: ${incident.reason}\n` +
    `Started: ${startedAt}\n\n` +
    `Open your dashboard: ${dashboardUrl}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <div style="background: #dc2626; color: #ffffff; padding: 16px 20px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0;">Monitor is DOWN</h2>
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
        <p style="margin-top: 0;"><strong>${name}</strong> stopped responding.</p>
        <p style="margin: 4px 0;"><strong>URL:</strong> ${url}</p>
        <p style="margin: 4px 0;"><strong>Reason:</strong> ${reason}</p>
        <p style="margin: 4px 0;"><strong>Started:</strong> ${startedAt}</p>
        <p style="margin-top: 20px;">
          <a href="${dashboardUrl}" style="background: #2563eb; color: #ffffff; padding: 10px 16px; border-radius: 6px; text-decoration: none;">Open dashboard</a>
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
};
const buildRecoveredEmail = (monitor, incident) => {
  const name = escapeHtml(monitor.name);
  const url = escapeHtml(monitor.url);
  const startedAt = formatTime(incident.startedAt);
  const resolvedAt = formatTime(incident.resolvedAt);
  const duration = formatDuration(incident.durationMs ?? 0);
  const dashboardUrl = `${env.CLIENT_URL}/dashboard`;

  const subject = `RECOVERED: ${monitor.name} is back up`;

  const text =
    `Your monitor "${monitor.name}" has RECOVERED.\n\n` +
    `URL: ${monitor.url}\n` +
    `Down since: ${startedAt}\n` +
    `Back up at: ${resolvedAt}\n` +
    `Outage lasted: ${duration}\n\n` +
    `Open your dashboard: ${dashboardUrl}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <div style="background: #16a34a; color: #ffffff; padding: 16px 20px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0;">Monitor has RECOVERED</h2>
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
        <p style="margin-top: 0;"><strong>${name}</strong> is responding again.</p>
        <p style="margin: 4px 0;"><strong>URL:</strong> ${url}</p>
        <p style="margin: 4px 0;"><strong>Down since:</strong> ${startedAt}</p>
        <p style="margin: 4px 0;"><strong>Back up at:</strong> ${resolvedAt}</p>
        <p style="margin: 4px 0;"><strong>Outage lasted:</strong> ${duration}</p>
        <p style="margin-top: 20px;">
          <a href="${dashboardUrl}" style="background: #2563eb; color: #ffffff; padding: 10px 16px; border-radius: 6px; text-decoration: none;">Open dashboard</a>
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
};

export const sendIncidentAlert = async (type, incidentId) => {
  // Step 1: load everything we need from MongoDB.
  const incident = await Incident.findById(incidentId);

  if (!incident) {
    console.log(`[alert] incident ${incidentId} no longer exists, skipping.`);
    return;
  }

  const monitor = await Monitor.findById(incident.monitor);
  const user = await User.findById(incident.user);

  if (!monitor || !user) {
    console.log(`[alert] monitor or user missing for incident ${incidentId}, skipping.`);
    return;
  }

  let message;

  if (type === "down") {
    message = buildDownEmail(monitor, incident);
  } else if (type === "recovered") {
    message = buildRecoveredEmail(monitor, incident);
  } else {
    console.error(`[alert] unknown alert type "${type}", skipping.`);
    return;
  }
  await sendEmail({
    to: user.email,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });

  console.log(`[alert] ${type} email sent for "${monitor.name}" to ${user.email}`);
};