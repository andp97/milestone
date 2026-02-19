import { writable, derived } from 'svelte/store';

interface TimerState {
	active: boolean;
	taskId: string | null;
	taskTitle: string | null;
	startTime: Date | null;
	entryId: string | null;
}

const initial: TimerState = {
	active: false,
	taskId: null,
	taskTitle: null,
	startTime: null,
	entryId: null
};

export const timer = writable<TimerState>(initial);

let tickInterval: ReturnType<typeof setInterval> | null = null;
export const elapsed = writable(0);

export function startTicking() {
	stopTicking();
	tickInterval = setInterval(() => {
		timer.subscribe((t) => {
			if (t.active && t.startTime) {
				elapsed.set(Math.floor((Date.now() - new Date(t.startTime).getTime()) / 1000));
			}
		})();
	}, 1000);
}

export function stopTicking() {
	if (tickInterval) {
		clearInterval(tickInterval);
		tickInterval = null;
	}
	elapsed.set(0);
}

export async function loadActiveTimer() {
	try {
		const res = await fetch('/api/time');
		const data = await res.json();
		if (data) {
			timer.set({
				active: true,
				taskId: data.taskId,
				taskTitle: data.task?.title || null,
				startTime: new Date(data.startTime),
				entryId: data.id
			});
			startTicking();
		} else {
			timer.set(initial);
			stopTicking();
		}
	} catch {
		// ignore
	}
}

export async function startTimer(taskId: string, taskTitle: string, description?: string) {
	const res = await fetch('/api/time/start', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ taskId, description })
	});
	if (res.ok) {
		const entry = await res.json();
		timer.set({
			active: true,
			taskId,
			taskTitle,
			startTime: new Date(entry.startTime),
			entryId: entry.id
		});
		startTicking();
	}
}

export async function stopTimer() {
	const res = await fetch('/api/time/stop', { method: 'POST' });
	if (res.ok) {
		timer.set(initial);
		stopTicking();
	}
}
