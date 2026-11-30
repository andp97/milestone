import { defineEnvVars } from '@sveltejs/kit/env';

/** Keep unset variables optional, matching the previous dynamic env reads. */
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
	DATABASE_URL: { schema: optional },
	BASE_URL: { schema: optional },
	SMTP_HOST: { schema: optional },
	SMTP_PORT: { schema: optional },
	SMTP_SECURE: { schema: optional },
	SMTP_USER: { schema: optional },
	SMTP_PASS: { schema: optional },
	SMTP_FROM: { schema: optional },
	TURNSTILE_SECRET_KEY: { schema: optional },
	PUBLIC_TURNSTILE_SITE_KEY: {
		public: true,
		schema: optional
	}
});
