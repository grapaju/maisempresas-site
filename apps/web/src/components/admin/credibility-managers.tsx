import { CollectionManager } from '@/components/admin/collection-manager';

export const ClientsManager = () => (
	<CollectionManager
		collection="clients"
		title="Clientes"
		description="Logos dos clientes que aparecem na faixa “Clientes” da página inicial. Use imagens com fundo transparente ou branco."
		singular="Novo cliente"
		defaults={{ name: '', logo: '', sort: 0 }}
		titleOf={(r) => String(r.name ?? '')}
		thumbKey="logo"
		fields={[
			{ key: 'name', label: 'Nome do cliente' },
			{ key: 'logo', label: 'Logo', type: 'media' },
			{ key: 'sort', label: 'Ordem (menor aparece primeiro)', type: 'number' },
		]}
	/>
);

export const PartnersManager = () => (
	<CollectionManager
		collection="partners"
		title="Registros, certificações e parceiros"
		description="Registros e certificações (como Anatel e CREA-PR) e marcas parceiras exibidos na página inicial. Marque o tipo corretamente: registros não são parceiros."
		singular="Novo registro, certificação ou parceiro"
		defaults={{ name: '', logo: '', kind: 'parceiro', link: '', sort: 0 }}
		titleOf={(r) => String(r.name ?? '')}
		subtitleOf={(r) => (r.kind === 'certificacao' ? 'Registro ou certificação' : 'Parceiro')}
		thumbKey="logo"
		fields={[
			{ key: 'name', label: 'Nome' },
			{
				key: 'kind',
				label: 'Tipo',
				type: 'select',
				options: [
					{ value: 'parceiro', label: 'Parceiro' },
					{ value: 'certificacao', label: 'Registro ou certificação' },
				],
			},
			{ key: 'logo', label: 'Logo ou selo', type: 'media' },
			{ key: 'link', label: 'Link (opcional)', placeholder: 'https://...' },
			{ key: 'sort', label: 'Ordem (menor aparece primeiro)', type: 'number' },
		]}
	/>
);

export const PressManager = () => (
	<CollectionManager
		collection="press"
		title="Na mídia"
		description="Matérias, reportagens e entrevistas sobre a MAIS Empresas. As três primeiras aparecem na página inicial; todas ficam na página Na mídia."
		singular="Nova matéria"
		defaults={{ outlet: '', title: '', url: '', image: '', published_at: '', sort: 0 }}
		titleOf={(r) => String(r.title ?? '')}
		subtitleOf={(r) => String(r.outlet ?? '')}
		thumbKey="image"
		fields={[
			{ key: 'outlet', label: 'Veículo', placeholder: 'Ex.: Jovem Pan, RPC, Globoplay' },
			{ key: 'title', label: 'Título da matéria' },
			{ key: 'url', label: 'Link da matéria', placeholder: 'https://...' },
			{ key: 'image', label: 'Imagem (opcional)', type: 'media' },
			{ key: 'published_at', label: 'Data (opcional)', type: 'date' },
			{ key: 'sort', label: 'Ordem (menor aparece primeiro)', type: 'number' },
		]}
	/>
);

export const VideosManager = () => (
	<CollectionManager
		collection="videos"
		title="Vídeos"
		description="O primeiro vídeo da lista aparece na faixa escura da página inicial; todos aparecem na página Na mídia."
		singular="Novo vídeo"
		defaults={{ title: '', url: '', sort: 0 }}
		titleOf={(r) => String(r.title ?? '')}
		subtitleOf={(r) => String(r.url ?? '')}
		fields={[
			{ key: 'title', label: 'Título do vídeo' },
			{
				key: 'url',
				label: 'Vídeo',
				type: 'video',
				hint: 'Cole o link do YouTube ou Vimeo, ou envie um arquivo MP4/WebM do computador.',
			},
			{ key: 'sort', label: 'Ordem (menor aparece primeiro)', type: 'number' },
		]}
	/>
);
