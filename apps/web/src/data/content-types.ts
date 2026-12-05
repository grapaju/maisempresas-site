export type Proof = {
	id: string;
	title: string;
	description: string;
	image: string;
	solution: string;
	client: string;
	segment: string;
	highlight: string;
	quote: string;
	quote_short: string;
	quote_author: string;
	quote_role: string;
	featured: boolean;
	slug: string;
	challenge: string;
	approach: string;
	result: string;
	metrics: { value: string; label: string }[];
};

export type Client = { id: string; name: string; logo: string };
export type Partner = { id: string; name: string; logo: string; kind: string; link: string };
export type PressItem = { id: string; outlet: string; title: string; url: string; image: string; published_at: string };
export type VideoItem = { id: string; title: string; url: string };

export const SEGMENT_LABELS: Record<string, string> = {
	publico: 'Órgão público',
	privado: 'Empresa privada',
	terceiro: 'Responsabilidade social',
};

/** Endereço da imagem de um case: arquivo enviado pelo admin ou endereço completo. */
export const proofImage = (image: string) =>
	!image ? '' : /^(https?:)?\/\//.test(image) || image.startsWith('/') ? image : `/uploads/${encodeURIComponent(image)}`;
