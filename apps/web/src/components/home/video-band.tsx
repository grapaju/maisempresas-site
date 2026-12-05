import type { VideoItem } from '@/data/content-types';
import { VideoPlayer } from '@/components/video-player';

export function VideoBand({ video }: { video?: VideoItem }) {
	return (
		<section className="video-band section-rail" id="video">
			<div className="video-grid">
				<div>
					<p className="section-kicker">Vídeo institucional</p>
					<h2>Veja a Mais Empresas em ação</h2>
					<p className="lead-text">Instalações, soluções e projetos reais, direto do campo.</p>
					<a className="video-more" href="/midia">Ver todos os vídeos e matérias</a>
				</div>
				{video ? (
					<VideoPlayer url={video.url} title={video.title} />
				) : (
					<div className="video-frame video-placeholder" role="img" aria-label="Espaço reservado para o vídeo institucional">
						[player de vídeo institucional]
					</div>
				)}
			</div>
		</section>
	);
}
