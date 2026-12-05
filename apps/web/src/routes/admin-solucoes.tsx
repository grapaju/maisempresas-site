import type { Route } from './+types/admin-solucoes';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { SolutionsManager } from '@/components/admin/solutions-manager';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Soluções | Administração',
		description: 'Gestão das soluções do site.',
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

export default function AdminSolucoesRoute() {
	return (
		<AdminShell>
			<SolutionsManager />
		</AdminShell>
	);
}
