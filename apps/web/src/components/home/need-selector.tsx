import { ArrowUpRight, Building2, ShieldCheck, Truck, Wifi } from 'lucide-react';
import { SOLUTION_SLUGS, solutionPath } from '@/data/site-links';

type Need = {
	icon: typeof Wifi;
	title: string;
	desc: string;
	href: string;
};

const NEEDS: Need[] = [
	{
		icon: Building2,
		title: 'Tenho um empreendimento ou condomínio',
		desc: 'Rede de fibra, câmeras, controle de acesso e Wi-Fi na mesma infraestrutura.',
		href: solutionPath(SOLUTION_SLUGS.tecnologia),
	},
	{
		icon: Wifi,
		title: 'Quero Wi-Fi para o meu espaço ou a minha marca',
		desc: 'Wi-Fi gerenciado, com comunicação da marca e conformidade com a LGPD.',
		href: solutionPath(SOLUTION_SLUGS.wifi),
	},
	{
		icon: Truck,
		title: 'Preciso monitorar minha frota',
		desc: 'Gravação embarcada, GPS e análise de vídeo com inteligência artificial.',
		href: solutionPath(SOLUTION_SLUGS.guiar),
	},
	{
		icon: ShieldCheck,
		title: 'Preciso de segurança e controle de acesso',
		desc: 'CFTV, controle de acesso e proteção perimetral.',
		href: solutionPath(SOLUTION_SLUGS.tecnologia),
	},
];
export function NeedSelector() {
	return (
		<section className="need-selector section-rail" id="necessidade">
			<p className="section-kicker">Por onde começar</p>
			<div className="need-heading">
				<h2>
					O que você precisa <em>resolver?</em>
				</h2>
				<p>Escolha o seu caso e vá direto à solução certa.</p>
			</div>
			<div className="need-grid">
				{NEEDS.map((n) => (
					<a key={n.title} className="need-card" href={n.href}>
						<span className="need-icon">
							<n.icon size={24} />
						</span>
						<h3>{n.title}</h3>
						<p>{n.desc}</p>
						<span className="need-go">
							Ver solução <ArrowUpRight size={16} />
						</span>
					</a>
				))}
			</div>
			<p className="need-support">Atendemos construtoras e incorporadoras, condomínios, centros empresariais, shoppings, hotéis, campi universitários, operadoras e empresas de transporte.</p>
		</section>
	);
}
