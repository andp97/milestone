import nodemailer from 'nodemailer';
import {
	BASE_URL,
	SMTP_FROM,
	SMTP_HOST,
	SMTP_PASS,
	SMTP_PORT,
	SMTP_SECURE,
	SMTP_USER
} from '$app/env/private';

const port = parseInt(SMTP_PORT || '1025');
const secure = SMTP_SECURE === 'true' || port === 465;

const transporter = nodemailer.createTransport({
	host: SMTP_HOST || 'localhost',
	port,
	secure,
	auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined
});

export async function sendEmail(to: string, subject: string, html: string) {
	await transporter.sendMail({
		from: SMTP_FROM || 'noreply@milestone.local',
		to,
		subject,
		html
	});
}

/** Escape values interpolated into email HTML to prevent HTML injection. */
function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

/** Wrap email body content in a minimal, valid HTML document with inline styles. */
function layout(title: string, bodyHtml: string): string {
	return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>${escapeHtml(title)}</title>
	</head>
	<body style="margin:0; padding:24px; background-color:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#0f172a;">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px; margin:0 auto;">
			<tr><td style="padding-bottom:16px; font-size:18px; font-weight:700; color:#4f46e5;">MileStone 🥌</td></tr>
			<tr><td style="background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:24px;">${bodyHtml}</td></tr>
			<tr><td style="padding-top:16px; font-size:12px; color:#64748b;">MileStone — Hit every milestone.</td></tr>
		</table>
	</body>
</html>`;
}

/** A styled call-to-action link that renders as a button across email clients. */
function button(url: string, label: string): string {
	return `<a href="${url}" style="display:inline-block; background-color:#4f46e5; color:#ffffff; text-decoration:none; padding:10px 20px; border-radius:8px; font-weight:600;">${escapeHtml(label)}</a>`;
}

export async function sendPasswordResetEmail(email: string, token: string) {
	const url = `${BASE_URL}/reset-password/${token}`;
	await sendEmail(
		email,
		'Reset your MileStone password',
		layout(
			'Reset your MileStone password',
			`<p style="margin:0 0 16px;">You requested a password reset for your MileStone account.</p>
			<p style="margin:0 0 16px;">${button(url, 'Reset password')}</p>
			<p style="margin:0; font-size:14px; color:#64748b;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>`
		)
	);
}

export async function sendInvitationEmail(email: string, inviterName: string, projectName: string, token: string) {
	const url = `${BASE_URL}/invite/${token}`;
	await sendEmail(
		email,
		`You've been invited to ${projectName}`,
		layout(
			`You've been invited to ${projectName}`,
			`<p style="margin:0 0 16px;">${escapeHtml(inviterName)} invited you to join <strong>${escapeHtml(projectName)}</strong>.</p>
			<p style="margin:0 0 16px;">${button(url, 'Accept invitation')}</p>
			<p style="margin:0; font-size:14px; color:#64748b;">This invitation expires in 7 days.</p>`
		)
	);
}
