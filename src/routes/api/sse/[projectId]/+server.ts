import type { RequestHandler } from './$types.js';
import { subscribe } from '$lib/server/sse.js';
import { error } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ params, locals }) => {
	if (!locals.user) throw error(401);

	const projectId = params.projectId;

	const stream = new ReadableStream({
		start(controller) {
			const encoder = new TextEncoder();

			const unsubscribe = subscribe(projectId, (event, data) => {
				try {
					controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
				} catch {
					unsubscribe();
				}
			});

			// Send keepalive every 30s
			const keepalive = setInterval(() => {
				try {
					controller.enqueue(encoder.encode(': keepalive\n\n'));
				} catch {
					clearInterval(keepalive);
					unsubscribe();
				}
			}, 30000);

			// Cleanup on close
			const cleanup = () => {
				clearInterval(keepalive);
				unsubscribe();
			};

			// Store cleanup for later
			(controller as any).__cleanup = cleanup;
		},
		cancel(controller: any) {
			controller.__cleanup?.();
		}
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache',
			'Connection': 'keep-alive'
		}
	});
};
