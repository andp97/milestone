export function slugify(text: string): string {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\w\s-]/g, '')
		.replace(/[\s_]+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export function toIdentifier(name: string): string {
	const clean = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
	return (clean || 'PRJ').slice(0, 6).padEnd(3, 'X');
}
