import { SUPPORT_BUTTON_LABEL } from '@/data/support-config';
import { telHref } from '@/lib/contact-links';

export function Support({ clientAreaUrl, whatsappUrl, phone }: { clientAreaUrl: string; whatsappUrl: string; phone: string }) {
	const tel = phone ? telHref(phone.trim().startsWith('+') ? phone : `+55 ${phone}`) : '';

	return (
		<section className="support section-rail" id="suporte">
			<div className="support-grid">
				<div>
					<p className="section-kicker">Já é cliente?</p>
					<h2>Abra e acompanhe seus chamados.</h2>
					<p className="lead-text">
						{clientAreaUrl
							? `Acesse o ${SUPPORT_BUTTON_LABEL} para registrar solicitações e acompanhar o andamento. Também atendemos por telefone e WhatsApp.`
							: 'Fale com a nossa equipe por telefone ou WhatsApp para abrir e acompanhar o seu atendimento.'}
					</p>
				</div>
				<div className="support-actions">
					{clientAreaUrl && <a className="button primary" href={clientAreaUrl}>Acessar o {SUPPORT_BUTTON_LABEL}</a>}
					{whatsappUrl && <a className={`button ${clientAreaUrl ? 'secondary' : 'primary'}`} href={whatsappUrl} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>}
					{tel && <a className="button secondary" href={tel}>Ligar: {phone}</a>}
					{!clientAreaUrl && !whatsappUrl && !tel && <a className="button primary" href="/#contato">Falar com o atendimento</a>}
				</div>
			</div>
		</section>
	);
}
