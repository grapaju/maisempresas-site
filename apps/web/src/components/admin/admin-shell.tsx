import { NavLink, useNavigate } from 'react-router';
import pb from '@/lib/api-client';
import {
	LayoutDashboard,
	FileText,
	Search,
	Settings,
	Users,
	Boxes,
	Award,
	HelpCircle,
	Building2,
	BadgeCheck,
	Newspaper,
	Video,
	LogOut,
	ExternalLink,
} from 'lucide-react';
import type { ReactNode } from 'react';

const NAV = [
	{
		group: '',
		items: [{ to: '/admin', label: 'Painel', icon: LayoutDashboard, end: true }],
	},
	{
		group: 'Páginas',
		items: [
			{ to: '/admin/conteudo', label: 'Conteúdo', icon: FileText },
			{ to: '/admin/solucoes', label: 'Soluções', icon: Boxes },
			{ to: '/admin/faqs', label: 'Perguntas frequentes', icon: HelpCircle },
		],
	},
	{
		group: 'Credibilidade',
		items: [
			{ to: '/admin/provas', label: 'Cases', icon: Award },
			{ to: '/admin/clientes', label: 'Clientes', icon: Building2 },
			{ to: '/admin/certificacoes', label: 'Certificações e parceiros', icon: BadgeCheck },
			{ to: '/admin/midia', label: 'Na mídia', icon: Newspaper },
			{ to: '/admin/videos', label: 'Vídeos', icon: Video },
		],
	},
	{
		group: 'Site',
		items: [
			{ to: '/admin/seo', label: 'SEO e Google', icon: Search },
			{ to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
			{ to: '/admin/usuarios', label: 'Usuários', icon: Users },
		],
	},
];
export function AdminShell({ children }: { children: ReactNode }) {
	const navigate = useNavigate();
	const user = pb.authStore.record as { email?: string } | null;

	return (
		<div className="admin-shell">
			<aside className="admin-side">
				<div className="admin-brand">Área administrativa</div>
				<p className="admin-user">{user?.email ?? ''}</p>
				<nav>
					{NAV.map((section) => (
						<div className="admin-group" key={section.group || 'main'}>
							{section.group && <p className="admin-group-title">{section.group}</p>}
							{section.items.map((n) => (
								<NavLink
									key={n.to}
									to={n.to}
									end={'end' in n ? n.end : undefined}
									className={({ isActive }) => `admin-link${isActive ? ' active' : ''}`}
								>
									<n.icon size={16} />
									<span>{n.label}</span>
								</NavLink>
							))}
						</div>
					))}
				</nav>
				<div className="admin-side-foot">
					<a href="/" target="_blank" rel="noopener noreferrer">
						<ExternalLink size={15} /> Ver site
					</a>
					<button
						onClick={() => {
							pb.authStore.clear();
							navigate('/login');
						}}
					>
						<LogOut size={15} /> Sair
					</button>
				</div>
			</aside>
			<main className="admin-main">{children}</main>
		</div>
	);
}
