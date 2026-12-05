import type { Route } from './+types/admin-videos';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { VideosManager } from '@/components/admin/credibility-managers';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Vídeos | Administração',
		description: 'Administração do site.',
		noindex: true,
	});
}

export function clientLoader() {
	requireAdmin();
	return null;
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return <div />;
}

export default function AdminVideosRoute() {
	return (
		<AdminShell>
			<VideosManager />
		</AdminShell>
	);
}