import type { Route } from './+types/midia';
import { seo } from '@/lib/seo';
import { listPress, listVideos } from '@/lib/content.server';
import { PressCard } from '@/components/home/press';
import { VideoPlayer } from '@/components/video-player';
import type { PressItem, VideoItem } from '@/data/content-types';

export async function loader() {
	const [press, videos] = await Promise.all([
		listPress<PressItem>().catch(() => [] as PressItem[]),
		listVideos<VideoItem>().catch(() => [] as VideoItem[]),
	]);

	return { press, videos };
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Na mídia e vídeos | Mais Empresas',
		description: 'Matérias, entrevistas e vídeos sobre o Mais Empresas e as soluções de telecomunicações, segurança e monitoramento.',
	});
}

export default function MidiaPage({ loaderData }: Route.ComponentProps) {
	const { press, videos } = loaderData;

	return (
		<main>
			<section className="detail-hero section-rail">
				<a href="/" className="back-link">Voltar à página inicial</a>
				<p className="section-kicker">Na mídia</p>
				<h1>A Mais Empresas na imprensa</h1>
				<p className="detail-intro">Reportagens, entrevistas e vídeos sobre os nossos projetos.</p>
			</section>

			{press.length > 0 && (
				<section className="press section-rail">
					<div className="press-grid">
						{press.map((item) => (
							<PressCard key={item.id} item={item} />
						))}
					</div>
				</section>
			)}

			{videos.length > 0 && (
				<section className="video-page section-rail">
					<h2>Vídeos</h2>
					<div className="video-list">
						{videos.map((v) => (
							<figure key={v.id}>
								<VideoPlayer url={v.url} title={v.title} />
								<figcaption>{v.title}</figcaption>
							</figure>
						))}
					</div>
				</section>
			)}
		</main>
	);
}
