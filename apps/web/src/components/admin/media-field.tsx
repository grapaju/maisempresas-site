import { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { api } from '@/lib/api-client';

type Kind = 'image' | 'video' | 'both';

const ACCEPT: Record<Kind, string> = {
	image: 'image/jpeg,image/png,image/webp,image/svg+xml',
	video: 'video/mp4,video/webm',
	both: 'image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm',
};

const isVideoUrl = (url: string) => /\.(mp4|webm)(\?|$)/i.test(url);

/** Campo de mídia: envia um arquivo do computador ou aceita um endereço colado. */
export function MediaField({
	label,
	value,
	onChange,
	kind = 'image',
	hint,
}: {
	label: string;
	value: string;
	onChange: (url: string) => void;
	kind?: Kind;
	hint?: string;
}) {
	const input = useRef<HTMLInputElement>(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	async function pick(file: File | undefined) {
		if (!file) return;
		setBusy(true);
		setError('');
		try {
			const uploaded = await api.uploadMedia(file);
			onChange(uploaded.url);
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Não foi possível enviar o arquivo.');
		} finally {
			setBusy(false);
			if (input.current) input.current.value = '';
		}
	}

	return (
		<div className="media-field">
			<span className="media-label">{label}</span>
			{value && (isVideoUrl(value) || kind !== 'video') && (
				<div className="media-preview">
					{isVideoUrl(value) ? <video src={value} controls preload="metadata" /> : <img src={value} alt="" />}
				</div>
			)}
			<div className="media-actions">
				<input ref={input} type="file" accept={ACCEPT[kind]} hidden onChange={(e) => pick(e.target.files?.[0])} />
				<button type="button" className="button ghost" disabled={busy} onClick={() => input.current?.click()}>
					<Upload size={15} /> {busy ? 'Enviando…' : 'Enviar do computador'}
				</button>
				{value && (
					<button type="button" className="button ghost" onClick={() => onChange('')}>
						<Trash2 size={15} /> Remover
					</button>
				)}
			</div>
			<input
				value={value}
				placeholder={kind === 'video' ? 'ou cole o link do vídeo (YouTube, Vimeo…)' : 'ou cole o endereço da imagem'}
				onChange={(e) => onChange(e.target.value)}
			/>
			{hint && <small className="media-hint">{hint}</small>}
			{error && <small className="media-error">{error}</small>}
		</div>
	);
}
