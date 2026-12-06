import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useRouteLoaderData } from 'react-router';
import { useFormSubmission } from '@/hooks/use-form-submission';
import { api } from '@/lib/api-client';
import { trackEvent } from '@/lib/metrics';
import type { SolutionRecord } from '@/data/site-defaults';
import { PRIVACY_PATH } from '@/data/privacy-policy';
import { ObfuscatedEmail } from '@/components/obfuscated-email';

export function Contact({ solutions, whatsappUrl = '' }: { solutions: SolutionRecord[]; whatsappUrl?: string }) {
	const shared = useRouteLoaderData('root') as { contactEmailEnc?: string } | undefined;
	const form = useFormSubmission({
		submit: async (_values, data) => {
			data.set('consent', 'true');
			data.delete('consent_checkbox');
			// Registro do consentimento (LGPD): o texto exato exibido ao visitante; a data/hora é gravada pelo servidor.
			data.set('consent_text', (document.getElementById('contact-consent-text')?.textContent ?? '').trim());
			const record = await api.collection('contacts').create(data);
			trackEvent('contact_submit', String(data.get('solution') ?? ''));
			return record;
		},
	});
	const [selected, setSelected] = useState('');

	const solutionNames = (solutions ?? []).map((s) => s.name).filter(Boolean);

	// Os botões "Solicite uma proposta" chegam com ?solucao=<slug>, para já deixar a solução escolhida.
	useEffect(() => {
		const slug = new URLSearchParams(window.location.search).get('solucao');
		const match = (solutions ?? []).find((s) => s.slug === slug);

		if (match) setSelected(match.name);
	}, [solutions]);

	return (
		<section className="contact section-rail" id="contato">
			<div className="contact-grid">
				<div>
					<h2>Vamos conversar sobre o seu projeto?</h2>
					<p>Conte o que você precisa. Nossa equipe retorna com uma proposta sob medida.</p>
				</div>
				<form onSubmit={form.onSubmit}>
					<input {...form.honeypotProps} />
					<div className="form-row">
						<label htmlFor="contact-name">
							Nome
							<input id="contact-name" name="name" aria-required="true" placeholder="Como podemos chamar você?" required maxLength={150} autoComplete="name" />
						</label>
						<label htmlFor="contact-company">
							Empresa
							<input id="contact-company" name="company" aria-required="true" placeholder="Nome da sua empresa" required maxLength={150} autoComplete="organization" />
						</label>
					</div>
					<div className="form-row">
						<label htmlFor="contact-email">
							E-mail corporativo
							<input id="contact-email" name="email" type="email" aria-required="true" placeholder="voce@empresa.com.br" required autoComplete="email" />
						</label>
						<label htmlFor="contact-phone">
							Telefone
							<input id="contact-phone" name="phone" type="tel" placeholder="(00) 00000-0000" maxLength={30} autoComplete="tel" />
						</label>
					</div>
					<label htmlFor="contact-solution">
						Solução de interesse
						<select id="contact-solution" name="solution" required aria-required="true" value={selected} onChange={(e) => setSelected(e.target.value)}>
							<option value="" disabled>
								Selecione uma solução
							</option>
							{solutionNames.map((name) => (
								<option key={name} value={name}>
									{name}
								</option>
							))}
							<option value="Soluções integradas">Soluções integradas</option>
						</select>
					</label>
					<label htmlFor="contact-message">
						Mensagem
						<textarea id="contact-message" name="message" rows={3} placeholder="Como podemos ajudar?" required aria-required="true" maxLength={5000} />
					</label>
					<label className="consent" htmlFor="contact-consent">
						<input id="contact-consent" name="consent_checkbox" type="checkbox" required aria-required="true" />{' '}
						<span id="contact-consent-text">
							Concordo com o uso dos meus dados para responder a esta solicitação, conforme a{' '}
							<a href={PRIVACY_PATH}>Política de privacidade</a>.
						</span>
					</label>
					<button className="button primary" disabled={form.isSubmitting}>
						{form.isSubmitting ? 'Enviando…' : 'Enviar solicitação'}
					</button>
					{form.isSuccess && (
						<p className="form-feedback" role="status">
							<CheckCircle2 size={19} /> Recebemos sua mensagem. Nossa equipe entrará em contato em breve.
						</p>
					)}
					{form.isError && (
						<p className="form-feedback" role="alert">
							Não foi possível enviar. Tente novamente
							{whatsappUrl ? (
								<>
									{' '}
									ou fale conosco pelo <a href={whatsappUrl}>WhatsApp</a>.
								</>
							) : (
								' ou fale conosco por telefone.'
							)}
							{Object.keys(form.fieldErrors).length > 0 && ' Preencha todos os campos obrigatórios corretamente.'}
						</p>
					)}
				</form>
			</div>
			<details className="privacy" id="privacidade">
				<summary>
					Privacidade e proteção de dados <span>+</span>
				</summary>
				<p>
					Os dados enviados neste formulário são armazenados de forma privada e usados para analisar sua
					solicitação e entrar em contato sobre as soluções da Mais Empresas. Não são publicados no site. Envie
					apenas as informações necessárias. Para exercer seus direitos de acesso, correção ou exclusão,
					escreva para <ObfuscatedEmail encoded={shared?.contactEmailEnc} />. Saiba mais na <a href={PRIVACY_PATH}>Política de privacidade</a>.
				</p>
			</details>
		</section>
	);
}
