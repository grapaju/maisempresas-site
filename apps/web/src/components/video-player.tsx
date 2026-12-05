import { useState } from 'react';
import { Play } from 'lucide-react';
import { parseVideo, youtubeThumbnail } from '@/lib/video';
import { trackEvent } from '@/lib/metrics';

/** Player leve: YouTube e Vimeo só carregam depois do clique, para não pesar a página. */
export function VideoPlayer({ url, title, className = '' }: { url: string; title: string; className?: string }) {
	const [playing, setPlaying] = useState(false);
	const source = parseVideo(url);

	if (!source) return null;

	if (source.kind === 'file') {
		return (
			<video
				className={`video-frame ${className}`}
				src={source.url}
				controls
				preload="metadata"
				onPlay={() => trackEvent('video_play', title)}
			/>
		);
	}

	if (source.kind === 'embed') {
		return <iframe className={`video-frame ${className}`} src={source.url} title={title} loading="lazy" allowFullScreen />;
	}

	if (playing) {
		const src =
			source.kind === 'youtube'
				? `https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&rel=0`
				: `https://player.vimeo.com/video/${source.id}?autoplay=1`;

		return <iframe className={`video-frame ${className}`} src={src} title={title} allow="autoplay; fullscreen" allowFullScreen />;
	}

	return (
		<button
			type="button"
			className={`video-frame video-facade ${className}`}
			aria-label={`Assistir: ${title}`}
			onClick={() => {
				setPlaying(true);
				trackEvent('video_play', title);
			}}
			style={source.kind === 'youtube' ? { backgroundImage: `url(${youtubeThumbnail(source.id)})` } : undefined}
		>
			<span className="video-play"><Play size={28} fill="currentColor" /></span>
		</button>
	);
}
