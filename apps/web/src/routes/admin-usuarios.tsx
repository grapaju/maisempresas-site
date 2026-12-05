import type { Route } from './+types/admin-usuarios';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { UsersManager } from '@/components/admin/users-manager';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Usuários | Administração',
		description: 'Usuários da área administrativa.',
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

export default function AdminUsuariosRoute() {
	return (
		<AdminShell>
			<UsersManager />
		</AdminShell>
	);
}
