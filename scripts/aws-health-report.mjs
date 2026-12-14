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

  const html = `
    <h2>Magnevents AWS Health Report (5-Hour)</h2>
    <p><strong>Time:</strong> ${new Date().toISOString()}</p>
    <h3>EC2 Instance (ap-southeast-2)</h3>
    <ul>
      <li><strong>Uptime:</strong> ${uptime}</li>
      <li><strong>RAM:</strong> ${mem}</li>
      <li><strong>Disk (/):</strong> ${disk}</li>
    </ul>
    <h3>PM2 Services</h3>
    <table border="1" cellpadding="6" cellspacing="0">
      <tr><th>Name</th><th>Status</th><th>CPU</th><th>Memory</th><th>Restarts</th></tr>
      ${pm2Rows}
    </table>
    <h3>DynamoDB Tables</h3>
    <table border="1" cellpadding="6" cellspacing="0">
      <tr><th>Table</th><th>Status</th><th>ItemCount</th></tr>
      ${ddbRows}
    </table>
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
