export const groupLogo = '/logos/logo-maisempresas-colorido.svg';
export const groupLogoLight = '/logos/logo-maisempresas-claro.svg';
const solutionLogos: Record<string, string> = { tecnologia: '/logos/logo-tecnologia-colorido.svg', wifi: '/logos/logo-wifi-colorido.svg', guiar: '/logos/logo-guiar.jpg' };
// Um logo enviado pelo admin tem prioridade; os endereços antigos do CDN são trocados pelos logos do projeto.
export const solutionLogo = (slug: string, stored: string) =>
  stored && !/hostinger\.com/.test(stored) ? stored : solutionLogos[slug] ?? stored;
export const solutions = [
  { id: 'tecnologia', number: '01', name: 'MAIS Tecnologia', logo: '/logos/logo-tecnologia-colorido.svg', tagline: 'A base para um mundo conectado.', description: 'Infraestrutura de telecomunicações e segurança integrada para ambientes mais conectados e protegidos.', items: ['InCo — FTTH/GPON e arquitetura híbrida XGS-PON', 'CFTV e videomonitoramento', 'Controle de acesso', 'Proteção perimetral', 'MAIS IoT'], detail: 'A solução InCo reúne telecomunicações, CFTV e serviços na mesma fibra. Integre redes, sistemas de vídeo, controle de acesso e dispositivos IoT conforme as necessidades da sua operação.' },
  { id: 'wifi', number: '02', name: 'MAIS Wi-Fi', logo: '/logos/logo-wifi-colorido.svg', tagline: 'Conexões que aproximam marcas e pessoas.', description: 'Wi-Fi gratuito e gerenciado, com marketing embarcado e atenção à privacidade em cada conexão.', items: ['Wi-Fi gratuito e gerenciado', 'Marketing embarcado', 'Relacionamento com o público', 'Conformidade com a LGPD'], detail: 'Transforme o acesso à internet em um ponto de relacionamento com seu público. Uma solução que une gestão de Wi-Fi, comunicação da marca e práticas alinhadas à LGPD.' },
  { id: 'guiar', number: '03', name: 'MAIS GuIAr', logo: '/logos/logo-guiar.jpg', tagline: 'Mais inteligência em cada trajeto.', description: 'Monitoramento veicular que combina MDVR e análise de vídeo por inteligência artificial.', items: ['Monitoramento veicular', 'Gravação embarcada com MDVR', 'Análise de vídeo por IA', 'Visibilidade da operação'], detail: 'Amplie a visão sobre a operação veicular com imagens embarcadas e análise inteligente de vídeo. Tecnologia para apoiar decisões e o acompanhamento dos trajetos.' },
] as const;
export const heroImage = '/img/og-home.jpg';
