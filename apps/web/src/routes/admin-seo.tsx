import type { Route } from './+types/admin-seo';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { SeoEditor } from '@/components/admin/seo-editor';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'SEO e Google | Administração',
		description: 'SEO e integração com o Google.',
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

export default function AdminSeoRoute() {
	return (
		<AdminShell>
			<SeoEditor />
		</AdminShell>
	);
}
