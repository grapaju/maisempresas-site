import type { Route } from './+types/admin-clientes';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { ClientsManager } from '@/components/admin/credibility-managers';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Clientes | Administração',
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

export default function AdminClientesRoute() {
	return (
		<AdminShell>
			<ClientsManager />
		</AdminShell>
	);
}