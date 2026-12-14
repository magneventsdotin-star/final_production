import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nodemailer = require('/home/ubuntu/final_production/booking-platform-aws/node_modules/nodemailer');
const { DynamoDBClient, DescribeTableCommand } = require('/home/ubuntu/final_production/booking-platform-aws/node_modules/@aws-sdk/client-dynamodb');

// Load env from booking-platform-aws/.env.local
const envPath = '/home/ubuntu/final_production/booking-platform-aws/.env.local';
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const TO_EMAIL = process.env.HEALTH_REPORT_EMAIL || 'avneesh.tripathi.dev@gmail.com';
const REGION = process.env.AWS_REGION || 'ap-southeast-2';

function run(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8' }).trim();
  } catch (e) {
    return `Error: ${e.message}`;
  }
}

async function main() {
  const uptime = run('uptime -p');
  const mem = run("free -m | awk 'NR==2{printf \"%s/%s MB (%.1f%%)\", $3,$2,$3*100/$2}'");
  const disk = run("df -h / | awk 'NR==2{printf \"%s/%s (%s)\", $3,$2,$5}'");
  let pm2Rows = '';
  try {
    const procs = JSON.parse(run('pm2 jlist'));
    pm2Rows = procs
      .map(
        (p) =>
          `<tr><td>${p.name}</td><td>${p.pm2_env?.status || 'unknown'}</td><td>${p.monit?.cpu ?? 0}%</td><td>${Math.round((p.monit?.memory ?? 0) / 1024 / 1024)} MB</td><td>${p.pm2_env?.restart_time ?? 0}</td></tr>`
      )
      .join('');
  } catch {
    pm2Rows = '<tr><td colspan="5">Unable to read PM2</td></tr>';
  }

  const ddb = new DynamoDBClient({ region: REGION });
  const tables = [
    'magnevents_artists',
    'magnevents_bookings',
    'magnevents_campaigns',
    'magnevents_settings',
    'magnevents_analytics_events',
    'magnevents_admins',
  ];
  let ddbRows = '';
  for (const t of tables) {
    try {
      const res = await ddb.send(new DescribeTableCommand({ TableName: t }));
      ddbRows += `<tr><td>${t}</td><td>${res.Table?.TableStatus}</td><td>${res.Table?.ItemCount ?? 0}</td></tr>`;
    } catch (e) {
      ddbRows += `<tr><td>${t}</td><td>ERROR</td><td>${e.message}</td></tr>`;
    }
  }

  const istTime = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18181b;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e4e4e7;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
      <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
        <h1 style="margin:0;font-size:18px;font-weight:700;">Magnevents AWS Health Report</h1>
        <p style="margin:4px 0 0;font-size:13px;color:#94a3b8;">5-Hour Automated Monitor • ${istTime} IST (${REGION})</p>
      </div>
      <div style="padding:24px;">
        <h2 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">EC2 Instance</h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;border-collapse:separate;border-spacing:8px 0;">
          <tr>
            <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
              <div style="font-size:11px;color:#64748b;text-transform:uppercase;">Uptime</div>
              <div style="font-size:14px;font-weight:600;margin-top:4px;">${uptime}</div>
            </td>
            <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
              <div style="font-size:11px;color:#64748b;text-transform:uppercase;">RAM Usage</div>
              <div style="font-size:14px;font-weight:600;margin-top:4px;">${mem}</div>
            </td>
            <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
              <div style="font-size:11px;color:#64748b;text-transform:uppercase;">Disk (/)</div>
              <div style="font-size:14px;font-weight:600;margin-top:4px;">${disk}</div>
            </td>
          </tr>
        </table>

        <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">PM2 Services</h2>
        <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom:24px;border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;color:#475569;border-bottom:1px solid #e2e8f0;">
              <th>Service</th><th>Status</th><th>CPU</th><th>Memory</th><th>Restarts</th>
            </tr>
          </thead>
          <tbody>
            ${pm2Rows}
          </tbody>
        </table>

        <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">DynamoDB Tables</h2>
        <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;color:#475569;border-bottom:1px solid #e2e8f0;">
              <th>Table</th><th>Status</th><th>Items</th>
            </tr>
          </thead>
          <tbody>
            ${ddbRows}
          </tbody>
        </table>
      </div>
    </div>
  </body>
  </html>
  `;

  const smtpUser = process.env.EMAIL_USER || process.env.SMTP_USER;
  const smtpPass = process.env.EMAIL_PASS || process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    console.log('EMAIL_USER/EMAIL_PASS not set; skipping email send.');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: smtpUser, pass: smtpPass },
  });

  await transporter.sendMail({
    from: `"Magnevents AWS Monitor" <${process.env.EMAIL_FROM || smtpUser}>`,
    to: TO_EMAIL,
    subject: `[Magnevents AWS] 5-Hour Server & DynamoDB Health Report`,
    html,
  });
  console.log(`Health report sent to ${TO_EMAIL}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
