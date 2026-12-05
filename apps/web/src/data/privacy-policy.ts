/**
 * Texto da Política de Privacidade (documento "Política de Privacidade (LGPD) — Texto para aprovação").
 * Marcações: **negrito**; [CONFIRMAR ...] e [CLIENTE DEFINE ...] aparecem destacados na página,
 * pois dependem de dados do cliente e da revisão do jurídico. Não publicar em produção antes de preenchê-los.
 */
export const PRIVACY_PATH = '/politica-de-privacidade';

export type PolicyItem = string | { list: string[] } | { table: { columns: string[]; rows: string[][] } };

export type PolicySection = { title: string; items: PolicyItem[] };

export const POLICY_UPDATED = '[CONFIRMAR data de publicação]';

export const POLICY_INTRO =
	'Esta Política explica como a Mais Empresas trata dados pessoais no site grupomaisempresas.com.br, em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018, a LGPD).';

export const POLICY_SECTIONS: PolicySection[] = [
	{
		title: '1. Quem é o responsável pelos seus dados',
		items: [
			'O controlador dos dados é **[CONFIRMAR razão social]**, CNPJ **[CONFIRMAR]**, com sede em **[CONFIRMAR endereço]**, que atua sob a marca Mais Empresas e reúne as empresas MAIS Tecnologia, MAIS Wi-Fi e MAIS GuIAr.',
			'**Canal de privacidade:** contato@maisempresas.net [CONFIRMAR se haverá um e-mail específico, como privacidade@…]',
			'**Encarregado pelo tratamento de dados (DPO):** [CLIENTE DEFINE nome e contato]',
		],
	},
	{
		title: '2. Quais dados coletamos',
		items: [
			'**a) Dados que você nos envia pelo formulário de contato:** nome, empresa, e-mail corporativo, telefone, solução de interesse e o conteúdo da mensagem.',
			'**b) Dados de navegação:** endereço IP, data e hora de acesso, tipo de dispositivo e navegador, páginas visitadas e origem do acesso. Esses dados são coletados por meio de registros do servidor e, quando você permite, por cookies.',
			'**c) Dados de atendimento e suporte:** quando você é cliente e entra em contato por telefone, WhatsApp ou pelo portal de suporte, registramos seu nome, empresa, local de atendimento, telefone, e-mail e a descrição da solicitação, incluindo anexos que você enviar.',
			'**d) Mensagens por WhatsApp e telefone:** ao entrar em contato por esses canais, tratamos o número de telefone e o conteúdo da conversa, conforme as regras do próprio aplicativo.',
			'Não pedimos dados pessoais sensíveis. Pedimos que **envie apenas as informações necessárias** ao atendimento.',
		],
	},
	{
		title: '3. Para que usamos seus dados e em que base legal',
		items: [
			{
				table: {
					columns: ['Finalidade', 'Base legal (LGPD)'],
					rows: [
						['Responder ao seu contato e preparar propostas comerciais', 'Consentimento (art. 7º, I) e procedimentos preliminares de contrato (art. 7º, V)'],
						['Prestar suporte, abrir e acompanhar chamados, executar contratos', 'Execução de contrato (art. 7º, V)'],
						['Manter a segurança do site e prevenir fraudes e abusos', 'Legítimo interesse (art. 7º, IX)'],
						['Medir e melhorar o desempenho do site', 'Consentimento (art. 7º, I), por meio de cookies de análise'],
						['Cumprir obrigações legais e regulatórias, como guarda de registros de acesso', 'Cumprimento de obrigação legal (art. 7º, II)'],
					],
				},
			},
			'Não usamos seus dados para decisões automatizadas que afetem seus direitos. Só enviaremos comunicações de divulgação se você tiver autorizado. [CONFIRMAR se haverá newsletter ou envios comerciais]',
		],
	},
	{
		title: '4. Com quem compartilhamos',
		items: [
			'Compartilhamos dados somente quando necessário e pelo mínimo possível:',
			{
				list: [
					'**Fornecedores de tecnologia** que hospedam o site e os sistemas de atendimento, como a Hostinger (hospedagem em servidor VPS) e o provedor de e-mail e produtividade [CONFIRMAR: Microsoft 365]. [CONFIRMAR país onde os servidores estão localizados]',
					'**Prestadores de serviço** que apoiam o atendimento, a manutenção e a instalação, sempre sob dever de confidencialidade.',
					'**Ferramentas de análise e vídeo**, se ativas: [CONFIRMAR Google Analytics/Tag Manager e YouTube].',
					'**Autoridades**, quando houver obrigação legal ou ordem judicial.',
				],
			},
			'Não vendemos dados pessoais.',
		],
	},
	{
		title: '5. Cookies',
		items: [
			'Cookies são pequenos arquivos que o site grava no seu navegador. Usamos:',
			{
				list: [
					'**Necessários:** garantem o funcionamento e a segurança do site. Não podem ser desativados.',
					'**Desempenho e análise:** ajudam a entender como o site é usado. [CONFIRMAR se ativos] Só são ativados se você aceitar.',
					'**Conteúdo de terceiros:** vídeos incorporados (como YouTube) podem gravar cookies quando você os reproduz.',
				],
			},
			'Você pode alterar suas escolhas a qualquer momento em **Configurações de cookies**, no rodapé, e também apagar cookies pelo navegador.',
		],
	},
	{
		title: '6. Wi-Fi gratuito (MAIS Wi-Fi)',
		items: [
			'O acesso ao Wi-Fi nos locais atendidos pela MAIS Wi-Fi envolve tratamento de dados de conexão e, conforme a configuração de cada local, dados informados no acesso. **[CLIENTE DEFINE: quais dados são coletados, a finalidade, o prazo de guarda, se há compartilhamento com anunciantes e onde o usuário consente.]** Esse tratamento é descrito também nos termos de uso apresentados na tela de conexão.',
		],
	},
	{
		title: '7. Por quanto tempo guardamos os dados',
		items: [
			{
				list: [
					'**Contatos comerciais:** [CONFIRMAR, por exemplo 12 meses após o último contato].',
					'**Clientes e chamados:** durante o contrato e pelo prazo necessário para cumprir obrigações legais e para a defesa em eventuais disputas [CONFIRMAR prazo].',
					'**Registros de acesso:** pelo prazo exigido pela legislação [CONFIRMAR com o jurídico].',
				],
			},
			'Após esses prazos, os dados são excluídos ou anonimizados.',
		],
	},
	{
		title: '8. Como protegemos os dados',
		items: [
			'Adotamos medidas técnicas e administrativas para proteger os dados, como conexão segura (HTTPS), controle de acesso por perfil, separação entre aplicações e rotinas de backup. Os dados enviados pelo formulário são armazenados de forma privada e não são publicados no site. Nenhum sistema é totalmente imune a falhas; se ocorrer um incidente que possa causar risco ou dano relevante, comunicaremos você e a Autoridade Nacional de Proteção de Dados (ANPD), nos termos da lei.',
		],
	},
	{
		title: '9. Seus direitos',
		items: [
			'Você pode solicitar, a qualquer momento e gratuitamente:',
			{
				list: [
					'confirmação de que tratamos seus dados e acesso a eles;',
					'correção de dados incompletos, inexatos ou desatualizados;',
					'anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;',
					'portabilidade dos dados, conforme a regulamentação;',
					'informação sobre com quem compartilhamos seus dados;',
					'informação sobre a possibilidade de não fornecer consentimento e suas consequências;',
					'revogação do consentimento, sem prejuízo do tratamento já realizado;',
					'eliminação dos dados tratados com base no consentimento.',
				],
			},
			'Para exercer esses direitos, envie a solicitação para **contato@maisempresas.net** [CONFIRMAR canal], informando seu nome e o que deseja. Podemos pedir informações adicionais para confirmar sua identidade. Respondemos em até **15 dias**, conforme a LGPD.',
			'Se entender que seus dados foram tratados de forma irregular, você também pode apresentar reclamação à **ANPD** (gov.br/anpd).',
		],
	},
	{
		title: '10. Crianças e adolescentes',
		items: [
			'O site é voltado a empresas e profissionais e não se destina a menores de 18 anos. Se identificarmos dados de uma criança ou adolescente enviados sem o consentimento de um responsável, eles serão excluídos.',
		],
	},
	{
		title: '11. Transferência internacional',
		items: [
			'Alguns fornecedores podem armazenar dados fora do Brasil. Nesses casos, exigimos garantias compatíveis com a LGPD. [CONFIRMAR se há transferência e para onde]',
		],
	},
	{
		title: '12. Links para outros sites',
		items: [
			'O site pode conter links para páginas de terceiros, como redes sociais, matérias na imprensa e vídeos. Esses sites têm suas próprias políticas, e recomendamos consultá-las.',
		],
	},
	{
		title: '13. Alterações desta Política',
		items: [
			'Podemos atualizar esta Política para refletir mudanças no site, nos serviços ou na lei. A versão vigente estará sempre nesta página, com a data da última atualização.',
		],
	},
	{
		title: '14. Fale com a gente',
		items: ['Dúvidas sobre esta Política ou sobre o tratamento dos seus dados: **contato@maisempresas.net** · 44 99102-9009.'],
	},
];
