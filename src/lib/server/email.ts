import nodemailer from 'nodemailer';
import { env } from '$env/dynamic/private';

const port = parseInt(env.SMTP_PORT || '1025');
const secure = env.SMTP_SECURE === 'true' || port === 465;

const transporter = nodemailer.createTransport({
	host: env.SMTP_HOST || 'localhost',
	port,
	secure,
	auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined
});

export async function sendEmail(to: string, subject: string, html: string) {
	await transporter.sendMail({
		from: env.SMTP_FROM || 'noreply@milestone.local',
		to,
		subject,
		html
	});
}

export async function sendPasswordResetEmail(email: string, token: string) {
	const url = `${env.BASE_URL}/reset-password/${token}`;
	await sendEmail(
		email,
		'Reset your MileStone password',
		`<p>You requested a password reset for your MileStone account.</p>
		<p><a href="${url}">Reset Password</a></p>
		<p>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>`
	);
}

export async function sendInvitationEmail(email: string, inviterName: string, projectName: string, token: string) {
	const url = `${env.BASE_URL}/invite/${token}`;
	await sendEmail(
		email,
		`You've been invited to ${projectName}`,
		`<p>${inviterName} invited you to join <strong>${projectName}</strong>.</p>
		<p><a href="${url}">Accept Invitation</a></p>
		<p>This invitation expires in 7 days.</p>`
	);
}
