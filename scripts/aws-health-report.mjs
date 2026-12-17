import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nodemailer = require('/home/ubuntu/final_production/booking-platform-aws/node_modules/nodemailer');
const { DynamoDBClient, DescribeTableCommand } = require('/home/ubuntu/final_production/booking-platform-aws/node_modules/@aws-sdk/client-dynamodb');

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
const ALERT_ONLY = process.argv.includes('--alert-only');

function run(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8' }).trim();
  } catch (e) {
    return `Error: ${e.message}`;
  }
}

function badge(text, level) {
  const styles = {
    ok: 'background:#dcfce7;color:#166534;border:1px solid #86efac;',
    warn: 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;',
    crit: 'background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;',
  };
  return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;${styles[level] || styles.ok}">${text}</span>`;
}

async function main() {
  const issues = [];
  const uptime = run('uptime -p');
  const loadAvg = run("cat /proc/loadavg | awk '{print $1\", \"$2\", \"$3}'");
  const ramPct = parseFloat(run("free -m | awk 'NR==2{printf \"%.1f\", $3*100/$2}'")) || 0;
  const mem = run("free -m | awk 'NR==2{printf \"%s/%s MB (%.1f%%)\", $3,$2,$3*100/$2}'");
  const diskPct = parseInt(run("df / | awk 'NR==2{gsub(/%/,\"\",$5); print $5}'"), 10) || 0;
  const disk = run("df -h / | awk 'NR==2{printf \"%s/%s (%s)\", $3,$2,$5}'");
  const nginxStatus = run('systemctl is-active nginx');
  const crawlerHits = run("grep -iE 'Googlebot|Bingbot|GPTBot|ClaudeBot|PerplexityBot|Applebot|YandexBot' /var/log/nginx/access.log 2>/dev/null | tail -n 10");

  if (ramPct >= 85) issues.push(`High RAM usage: ${mem}`);
  if (diskPct >= 85) issues.push(`High Disk usage: ${disk}`);
  if (nginxStatus !== 'active') issues.push(`Nginx is ${nginxStatus}`);

  let pm2Rows = '';
  try {
    const procs = JSON.parse(run('pm2 jlist'));
    for (const p of procs) {
      const st = p.pm2_env?.status || 'unknown';
      if (st !== 'online') issues.push(`PM2 service "${p.name}" is ${st}`);
    }
    pm2Rows = procs
      .map((p) => {
        const st = p.pm2_env?.status || 'unknown';
        const lvl = st === 'online' ? 'ok' : 'crit';
        return `<tr style="border-bottom:1px solid #f1f5f9;">
          <td style="font-weight:600;">${p.name}</td>
          <td>${badge(st.toUpperCase(), lvl)}</td>
          <td>${p.monit?.cpu ?? 0}%</td>
          <td>${Math.round((p.monit?.memory ?? 0) / 1024 / 1024)} MB</td>
          <td>${p.pm2_env?.restart_time ?? 0}</td>
        </tr>`;
      })
      .join('');
  } catch {
    issues.push('Unable to read PM2 process list');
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
  let totalDdbBytes = 0;
  let ddbRows = '';
  for (const t of tables) {
    try {
      const res = await ddb.send(new DescribeTableCommand({ TableName: t }));
      const st = res.Table?.TableStatus || 'UNKNOWN';
      const bytes = res.Table?.TableSizeBytes ?? 0;
      totalDdbBytes += bytes;
      const lvl = st === 'ACTIVE' ? 'ok' : 'warn';
      ddbRows += `<tr style="border-bottom:1px solid #f1f5f9;">
        <td style="font-weight:500;">${t}</td>
        <td>${badge(st, lvl)}</td>
        <td>${res.Table?.ItemCount ?? 0}</td>
      </tr>`;
    } catch (e) {
      issues.push(`DynamoDB table ${t} error: ${e.message}`);
      ddbRows += `<tr style="border-bottom:1px solid #f1f5f9;">
        <td>${t}</td><td>${badge('ERROR', 'crit')}</td><td>${e.message}</td>
      </tr>`;
    }
  }
  const ddbUsedMb = (totalDdbBytes / 1024 / 1024).toFixed(2);
  const ddbFreeGb = (25 - totalDdbBytes / 1024 / 1024 / 1024).toFixed(3);

  if (ALERT_ONLY && issues.length === 0) {
    return;
  }

  const isCritical = issues.length > 0;
  const headerBg = isCritical ? '#991b1b' : '#0f172a';
  const statusBadge = isCritical ? badge('CRITICAL ALERT', 'crit') : badge('ALL SYSTEMS HEALTHY', 'ok');
  const istTime = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const ramLvl = ramPct >= 85 ? 'crit' : ramPct >= 75 ? 'warn' : 'ok';
  const diskLvl = diskPct >= 85 ? 'crit' : diskPct >= 75 ? 'warn' : 'ok';
  const nginxLvl = nginxStatus === 'active' ? 'ok' : 'crit';

  const topIps = isCritical
    ? run("tail -n 500 /var/log/nginx/access.log | awk '{print $1}' | sort | uniq -c | sort -rn | head -n 5")
    : '';
  const pm2Err = isCritical
    ? run('pm2 logs --err --lines 8 --nostream 2>/dev/null | tail -n 12')
    : '';

  const alertsBlock = isCritical
    ? `<div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:12px 16px;margin-bottom:20px;">
         <div style="font-weight:700;color:#991b1b;margin-bottom:6px;">Critical Issues Detected (${issues.length})</div>
         <ul style="margin:0;padding-left:18px;color:#7f1d1d;font-size:13px;">
           ${issues.map((i) => `<li>${i}</li>`).join('')}
         </ul>
         ${topIps ? `<div style="margin-top:10px;font-size:12px;color:#7f1d1d;"><strong>Top Requesting IPs (Nginx):</strong><pre style="background:#fff;padding:8px;border-radius:6px;border:1px solid #fecaca;overflow:auto;">${topIps}</pre></div>` : ''}
         ${pm2Err ? `<div style="margin-top:10px;font-size:12px;color:#7f1d1d;"><strong>Recent PM2 Error Logs:</strong><pre style="background:#fff;padding:8px;border-radius:6px;border:1px solid #fecaca;overflow:auto;">${pm2Err}</pre></div>` : ''}
       </div>`
    : '';

  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18181b;">
    <div style="max-width:660px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e4e4e7;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
      <div style="background:${headerBg};color:#ffffff;padding:20px 24px;">
        <div style="margin-bottom:6px;">${statusBadge}</div>
        <h1 style="margin:0;font-size:18px;font-weight:700;">Magnevents AWS Health Report</h1>
        <p style="margin:4px 0 0;font-size:13px;color:#cbd5e1;">${istTime} IST • Region: ${REGION}</p>
      </div>
      <div style="padding:24px;">
        ${alertsBlock}
        <h2 style="margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">EC2 &amp; Web Server</h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;border-collapse:separate;border-spacing:8px 0;">
          <tr>
            <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
              <div style="font-size:11px;color:#64748b;text-transform:uppercase;">Uptime / Load</div>
              <div style="font-size:13px;font-weight:600;margin-top:4px;">${uptime}</div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">Load: ${loadAvg}</div>
            </td>
            <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
              <div style="font-size:11px;color:#64748b;text-transform:uppercase;">RAM Usage</div>
              <div style="font-size:13px;font-weight:600;margin-top:4px;">${mem}</div>
              <div style="margin-top:4px;">${badge(ramLvl.toUpperCase(), ramLvl)}</div>
            </td>
            <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
              <div style="font-size:11px;color:#64748b;text-transform:uppercase;">Disk &amp; Nginx</div>
              <div style="font-size:13px;font-weight:600;margin-top:4px;">${disk}</div>
              <div style="margin-top:4px;">${badge(`Nginx: ${nginxStatus}`, nginxLvl)} ${badge(diskLvl.toUpperCase(), diskLvl)}</div>
            </td>
          </tr>
        </table>

        <h2 style="margin:0 0 10px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">PM2 Services</h2>
        <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom:24px;border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;color:#475569;border-bottom:1px solid #e2e8f0;">
              <th>Service</th><th>Status</th><th>CPU</th><th>Memory</th><th>Restarts</th>
            </tr>
          </thead>
          <tbody>${pm2Rows}</tbody>
        </table>

        <h2 style="margin:0 0 10px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">DynamoDB Tables (Used: ${ddbUsedMb} MB • Free Remaining: ${ddbFreeGb} GB / 25 GB)</h2>
        <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom:24px;border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;color:#475569;border-bottom:1px solid #e2e8f0;">
              <th>Table</th><th>Status</th><th>Items</th>
            </tr>
          </thead>
          <tbody>${ddbRows}</tbody>
        </table>

        <h2 style="margin:0 0 10px;font-size:13px;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;">Recent Crawler Activity (Nginx)</h2>
        <pre style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;font-size:11px;overflow:auto;color:#334155;">${crawlerHits || 'No recent crawler hits in current log'}</pre>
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

  const subjectPrefix = isCritical ? '[CRITICAL ALERT]' : '[5-Hour Report]';
  await transporter.sendMail({
    from: `"Magnevents AWS Monitor" <${process.env.EMAIL_FROM || smtpUser}>`,
    to: TO_EMAIL,
    subject: `${subjectPrefix} Magnevents AWS Health Report`,
    html,
  });
  console.log(`Health report sent to ${TO_EMAIL}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
