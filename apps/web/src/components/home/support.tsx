export function Support({ clientAreaUrl, whatsappUrl }: { clientAreaUrl: string; whatsappUrl: string }) {
	return (
		<section className="support section-rail" id="suporte">
			<div className="support-grid">
				<div>
					<p className="section-kicker">Já é cliente?</p>
					<h2>Abra e acompanhe seus chamados.</h2>
					<p className="lead-text">
						{clientAreaUrl
							? 'Acesse a Área do cliente para registrar solicitações e acompanhar o andamento. Também atendemos por telefone e WhatsApp.'
							: 'Fale com a nossa equipe por telefone ou WhatsApp para abrir e acompanhar o seu atendimento.'}
					</p>
				</div>
				<div className="support-actions">
					{clientAreaUrl && <a className="button primary" href={clientAreaUrl}>Entrar na Área do cliente</a>}
					{whatsappUrl && <a className={`button ${clientAreaUrl ? 'secondary' : 'primary'}`} href={whatsappUrl}>Falar no WhatsApp</a>}
					{!clientAreaUrl && !whatsappUrl && <a className="button primary" href="/#contato">Falar com o atendimento</a>}
				</div>
			</div>
		</section>
	);
}
