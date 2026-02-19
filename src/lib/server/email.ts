import nodemailer from 'nodemailer';
import { env } from '$env/dynamic/private';

const transporter = nodemailer.createTransport({
	host: env.SMTP_HOST || 'localhost',
	port: parseInt(env.SMTP_PORT || '1025'),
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
