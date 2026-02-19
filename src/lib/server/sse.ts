type Listener = (event: string, data: any) => void;

const channels = new Map<string, Set<Listener>>();

export function subscribe(projectId: string, listener: Listener): () => void {
	if (!channels.has(projectId)) {
		channels.set(projectId, new Set());
	}
	channels.get(projectId)!.add(listener);

	return () => {
		const ch = channels.get(projectId);
		if (ch) {
			ch.delete(listener);
			if (ch.size === 0) channels.delete(projectId);
		}
	};
}

export function publish(projectId: string, event: string, data: any) {
	const ch = channels.get(projectId);
	if (ch) {
		for (const listener of ch) {
			listener(event, data);
		}
	}
}
