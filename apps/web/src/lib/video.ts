export type VideoSource =
	| { kind: 'youtube'; id: string }
	| { kind: 'vimeo'; id: string }
	| { kind: 'file'; url: string }
	| { kind: 'embed'; url: string };

export function parseVideo(url: string): VideoSource | null {
	const value = url.trim();

	if (!value) return null;
	if (/\.(mp4|webm)(\?|$)/i.test(value)) return { kind: 'file', url: value };

	const youtube = value.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i);

	if (youtube) return { kind: 'youtube', id: youtube[1] };

	const vimeo = value.match(/vimeo\.com\/(?:video\/)?(\d+)/i);

	if (vimeo) return { kind: 'vimeo', id: vimeo[1] };

	return /^https?:\/\//.test(value) ? { kind: 'embed', url: value } : null;
}

export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
