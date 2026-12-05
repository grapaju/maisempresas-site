/**
 * Conteúdo das páginas de solução (textos dos documentos de aprovação).
 * Trechos marcados como [CONFIRMAR] ou [CLIENTE DEFINE] nos documentos não aparecem aqui:
 * ficam fora do ar até a validação, e estão listados na tabela de pendências da entrega.
 */

export type Card = { title: string; text: string; icon?: string };

export type Section =
	| { type: 'cards'; id?: string; kicker?: string; title: string; intro?: string; cards: Card[]; columns?: 3 | 4 }
	| { type: 'columns'; kicker?: string; title: string; cards: Card[] }
	| { type: 'timeline'; kicker?: string; title: string; intro?: string; steps: string[] }
	| { type: 'icons'; kicker?: string; title: string; items: { label: string; icon: string }[] }
	| { type: 'steps'; kicker?: string; title: string; steps: { title: string; text: string }[] }
	| { type: 'text'; id?: string; kicker?: string; title: string; paragraphs: string[]; link?: { href: string; label: string } }
	| { type: 'image-text'; kicker?: string; title: string; paragraphs: string[]; image: string; alt: string; bullets?: string[] }
	| { type: 'table'; kicker?: string; title: string; intro?: string; columns: string[]; rows: string[][]; note?: string }
	| { type: 'facts'; kicker?: string; title: string; paragraphs: string[]; facts: { value: string; label: string }[]; list?: { title: string; items: string[] } }
	| { type: 'infographic'; kicker?: string; title: string; paragraphs: string[]; image: string; alt: string; chips?: string[] };

export type SolutionContent = {
	/** Título e texto da seção "A solução". */
	solutionTitle: string;
	solutionText: string[];
	solutionImage?: { src: string; alt: string };
	heroImage?: { src: string; alt: string };
	sections: Section[];
	/** Seções que ficam depois dos projetos realizados e antes do fechamento. */
	closing: { title: string; button: string };
};

const energy: Section = {
	type: 'cards',
	kicker: 'Sustentabilidade',
	title: 'Energia limpa e autônoma',
	intro: 'Sustentabilidade e custo-benefício também fazem parte da solução, com sistemas de geração solar e eólica.',
	columns: 3,
	cards: [
		{ title: 'OMNIFLOW', text: 'Sistema híbrido de geração de energia solar e eólica para uso residencial, comercial, telecomunicações, Wi-Fi e iluminação urbana.' },
		{ title: 'OMNILED', text: 'Plataforma de iluminação autônoma (off grid) com turbina eólica silenciosa e células fotovoltaicas, com sensor de presença. Pode alimentar Wi-Fi, câmeras IP e estações meteorológicas.' },
		{ title: 'Gerador fotovoltaico', text: 'Painéis conectados à rede: o excedente vira créditos de energia para usar à noite ou nos meses seguintes.' },
	],
};

export const SOLUTION_CONTENT: Record<string, SolutionContent> = {
	tecnologia: {
		solutionTitle: 'Uma rede só, para tudo o que o empreendimento precisa.',
		solutionText: [
			'A InCo integra telecomunicações, vigilância e serviços em uma mesma infraestrutura de fibra óptica. Baseada em FTTH/GPON e também em arquitetura híbrida XGS-PON, reúne internet, voz, TV, CFTV, controle de acesso e telemetria. Diferentes operadoras podem utilizar a rede para oferecer seus serviços.',
		],
		solutionImage: { src: '/img/inco-rede-gpon.jpg', alt: 'Diagrama da rede GPON do condomínio: operador, OLT, splitter, terminais ópticos nas casas e serviços de internet, TV, monitoramento, telefone, água, gás e energia' },
		sections: [
			{
				type: 'cards',
				id: 'inco',
				title: 'Tudo na mesma fibra.',
				columns: 4,
				cards: [
					{ title: 'Dados', text: 'Internet de alta velocidade, com downloads e uploads mais rápidos e Wi-Fi nas áreas comuns.', icon: 'wifi' },
					{ title: 'TV', text: 'RF Overlay (cabo/satélite) ou IPTV, com sinal em alta definição e funcionalidades sob demanda.', icon: 'tv' },
					{ title: 'Voz', text: 'Integração com o interfone, chamadas internas gratuitas e chamadas externas a custo reduzido.', icon: 'phone' },
					{ title: 'Monitoramento e CFTV', text: 'Câmeras IP com acesso remoto, gravação local ou remota, sensores, alarmes e integração com análise de vídeo.', icon: 'camera' },
					{ title: 'Telemetria', text: 'Com o MAIS IoT, acompanhe em tempo real o consumo de energia, água e gás, com integração a sensores externos.', icon: 'gauge' },
					{ title: 'Gestão conjunta do portal', text: 'Portal web com informações do condomínio e acesso a vídeo e telemetria de casas e escritórios.', icon: 'layout' },
					{ title: 'Controle perimetral', text: 'Drones, câmeras térmicas, radares, sensores e vídeo-análise, com detecção de intrusão e visualização instantânea.', icon: 'shield' },
					{ title: 'Controle de acesso', text: 'Biometria, cartões de proximidade, catracas, TAGs, leitura de placas e reconhecimento facial.', icon: 'key' },
				],
			},
			{
				type: 'columns',
				title: 'Vantagens para quem constrói, para quem mora e para quem opera.',
				cards: [
					{ title: 'Para a construtora e a incorporadora', text: 'Uma solução única, planejada desde o projeto.' },
					{ title: 'Para o morador', text: 'Liberdade para escolher a operadora e serviços integrados em um só portal.' },
					{ title: 'Para a operadora', text: 'Acesso a uma rede pronta para oferecer seus serviços aos moradores.' },
				],
			},
			{
				type: 'timeline',
				title: 'Da ideia à rede integrada.',
				intro: 'O trabalho abrange o projeto, o acompanhamento da obra e a entrega da central configurada, integrada e testada.',
				steps: [
					'Projeto da infraestrutura',
					'Acompanhamento da obra',
					'Passagem de fibra',
					'Fusões',
					'Fornecimento e instalação dos equipamentos',
					'Testes, integração e entrega',
				],
			},
			{
				type: 'icons',
				title: 'Infraestrutura para diferentes espaços.',
				items: [
					{ label: 'Condomínios', icon: 'home' },
					{ label: 'Construtoras e incorporadoras', icon: 'hardhat' },
					{ label: 'Centros empresariais', icon: 'briefcase' },
					{ label: 'Shoppings', icon: 'shopping' },
					{ label: 'Hotéis', icon: 'hotel' },
					{ label: 'Campi universitários', icon: 'graduation' },
					{ label: 'Operadoras de telecomunicações', icon: 'radio' },
				],
			},
			energy,
		],
		closing: { title: 'Vamos planejar a rede do seu empreendimento?', button: 'Falar com um especialista' },
	},

	wifi: {
		solutionTitle: 'Do acesso à internet a um ponto de relacionamento.',
		solutionText: [
			'Oferecer Wi-Fi é só o começo. A MAIS Wi-Fi une a gestão da rede, a comunicação da marca e práticas alinhadas à LGPD. O Wi-Fi aberto vira uma vitrine para quem usa e para quem anuncia.',
		],
		sections: [
			{
				type: 'steps',
				title: 'Como funciona',
				steps: [
					{ title: 'A pessoa se conecta', text: 'Ela acessa a rede gratuita do local.' },
					{ title: 'A marca aparece', text: 'Durante o acesso, vê a comunicação da marca parceira.' },
					{ title: 'O local acompanha', text: 'O responsável pelo local e os anunciantes acompanham os resultados.' },
				],
			},
			{
				type: 'columns',
				title: 'Para quem é',
				cards: [
					{ title: 'Para quem oferece o Wi-Fi', text: 'Shoppings, terminais, prefeituras, hotéis, comércio e eventos: conectividade gerenciada que melhora a experiência do público.' },
					{ title: 'Para quem quer anunciar', text: 'A rede vira um canal de comunicação direto com quem está no local.' },
				],
			},
			{
				type: 'text',
				id: 'privacidade-wifi',
				kicker: 'Privacidade e LGPD',
				title: 'Privacidade tratada com seriedade.',
				paragraphs: ['O serviço é desenvolvido sempre respeitando as diretrizes da Lei Geral de Proteção de Dados.'],
				link: { href: '/#privacidade', label: 'Política de privacidade' },
			},
			{
				type: 'facts',
				kicker: 'Wi-Fi em Maringá e Apucarana',
				title: 'Mais de 30 mil acessos por dia.',
				paragraphs: [
					'Começamos gerenciando a rede do transporte público e privado de Maringá, com soluções de marketing embarcadas. Hoje o Wi-Fi atende pontos de grande circulação e praças públicas.',
				],
				facts: [{ value: '30 mil', label: 'acessos por dia' }],
				list: {
					title: 'Locais atendidos',
					items: ['Aeroporto', 'Mercadão', 'Fratello', 'Terminal Intermodal', 'Terminais de Apucarana', 'Jardins de Monet', 'Clube Hípico', 'Praças públicas'],
				},
			},
		],
		closing: { title: 'Quer levar Wi-Fi para o seu espaço?', button: 'Falar com a equipe de Wi-Fi' },
	},

	guias: {
		solutionTitle: 'Imagens que viram informação.',
		solutionText: [
			'Amplie a visão sobre a operação veicular com imagens embarcadas e análise inteligente de vídeo. O MDVR registra o que acontece no veículo; a inteligência artificial ajuda a acompanhar a operação e apoiar decisões.',
		],
		heroImage: { src: '/img/mdvr-mv00.jpg', alt: 'Gravador de vídeo veicular MAIS, com entradas para quatro câmeras, GPS, 3G/4G e Wi-Fi' },
		sections: [
			{
				type: 'cards',
				kicker: 'Gravador veicular MAIS (MV00)',
				title: 'MDVR: o gravador de vídeo feito para a estrada.',
				intro: 'A série Mais Veicular (MV00) foi desenvolvida especialmente para veículos. É robusta, de fácil instalação, de manutenção simplificada e de alta confiabilidade.',
				columns: 3,
				cards: [
					{ title: 'Câmeras', text: 'Até 4 canais a 25 FPS: 720p (AHD) ou 1080p (IP).', icon: 'camera' },
					{ title: 'Gravação', text: 'Em disco rígido e/ou SD Card.', icon: 'disk' },
					{ title: 'Localização', text: 'GPS para rastreamento do veículo.', icon: 'pin' },
					{ title: 'Conexão', text: 'Wi-Fi para download das gravações e 3G/4G para visualização das imagens em tempo real.', icon: 'wifi' },
					{ title: 'Áudio', text: 'Áudio bidirecional.', icon: 'audio' },
					{ title: 'Construção', text: 'Case em metal. Medidas: 132 × 40 × 115 mm, 0,6 kg.', icon: 'box' },
				],
			},
			{
				type: 'table',
				title: 'Linha de MDVRs híbridos veiculares',
				columns: ['Modelo', 'Canais', 'GPS', 'Wi-Fi', '4G', 'SD Card', 'HDD', 'Sensor/alarme', 'USB'],
				rows: [
					['MV01', 'AHD', 'Sim', 'Não', 'Não', '2 slots, até 128 GB', 'Não', '8 in / 2 out opcional', '—'],
					['MV02', 'AHD', 'Sim', 'Sim', 'Não', '2 slots, até 128 GB', 'Não', '8 in / 2 out opcional', '1'],
					['MV03', 'AHD', 'Sim', 'Sim', 'Sim', '2 slots, até 128 GB', 'Não', '8 in / 2 out opcional', '1'],
					['MV04', 'AHD', 'Sim', 'Não', 'Sim', '2 slots, até 128 GB', 'Não', '8 in / 2 out opcional', '1'],
					['MV05', 'IP', 'Sim', 'Sim', 'Sim', '2 slots, até 128 GB', 'Até 2 TB', '8 in / 2 out opcional', '1'],
					['MV06', '4 AHD + 2 IP', 'Sim', 'Sim', 'Sim', '2 slots, até 128 GB', 'Até 2 TB', '8 in / 2 out opcional', '1'],
				],
				note: 'Visualização em tempo real nos modelos com 3G/4G: MV03, MV04, MV05 e MV06.',
			},
			{
				type: 'infographic',
				kicker: 'Profissionalize sua frota',
				title: 'Um ecossistema completo, do veículo à nuvem.',
				paragraphs: [
					'Câmeras, GPS/GLONASS, monitor LCD, intercomunicador, botão de pânico e Wi-Fi hotspot se conectam ao gravador. Via 3G/4G ou Wi-Fi, as informações chegam aos servidores de gerenciamento, de stream de mídia e de armazenamento.',
				],
				image: '/img/ecossistema-veicular.jpg',
				alt: 'Esquema do ecossistema veicular: câmeras, monitor, GPS, Wi-Fi, intercomunicador e botão de pânico conectados ao gravador MV01 a MV06 e, via 3G/4G, aos servidores de gerenciamento, stream de mídia e armazenamento',
				chips: ['Ônibus', 'Carros', 'Caminhões', 'Embarcações', 'Máquinas agrícolas'],
			},
			{
				type: 'cards',
				title: 'Softwares inclusos',
				columns: 3,
				cards: [
					{ title: 'Software de rastreamento', text: 'Acompanhe veículos, rotas e eventos em mapa.', icon: 'pin' },
					{ title: 'Software de leitura de vídeos', text: 'Reproduza as gravações de várias câmeras ao mesmo tempo.', icon: 'play' },
				],
			},
		],
		closing: { title: 'Quer levar inteligência à sua frota?', button: 'Falar com a equipe de GuIAs' },
	},
};
