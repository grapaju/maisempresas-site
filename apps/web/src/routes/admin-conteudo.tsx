import type { Route } from './+types/admin-conteudo';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { ContentEditor } from '@/components/admin/content-editor';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Textos e SEO | Administração',
		description: 'Edição de conteúdos e SEO do site.',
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

export default function AdminConteudoRoute() {
	return (
		<AdminShell>
			<ContentEditor />
		</AdminShell>
	);
}
