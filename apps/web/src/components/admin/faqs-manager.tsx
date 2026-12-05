import { useEffect, useState } from 'react';
import pb from '@/lib/api-client';
import { Plus, Save, Trash2, Pencil } from 'lucide-react';

type Solution = { id: string; name: string };
type Faq = {
	id: string;
	question: string;
	answer: string;
	solution: string;
	sort: number;
	is_example: boolean;
};
type EditFaq = Omit<Faq, 'id'> & { id?: string };

export function FaqsManager() {
	const [list, setList] = useState<Faq[]>([]);
	const [solutions, setSolutions] = useState<Solution[]>([]);
	const [editing, setEditing] = useState<EditFaq | null>(null);
	const [msg, setMsg] = useState('');
	const [confirmId, setConfirmId] = useState<string | null>(null);
	const [filter, setFilter] = useState('');
	const solutionName = (id: string) => solutions.find((s) => s.id === id)?.name ?? 'Sem solução (não exibida)';
	const visible = filter ? list.filter((f) => f.solution === filter) : list;

	async function load() {
		const [f, s] = await Promise.all([
			pb.collection('faqs').getFullList({ sort: 'sort' }).catch(() => []),
			pb.collection('solutions').getFullList({ sort: 'sort' }).catch(() => []),
		]);
		setList(f as Faq[]);
		setSolutions(s as Solution[]);
	}
	useEffect(() => {
		load();
	}, []);

	function startNew() {
		setEditing({ question: '', answer: '', solution: filter || solutions[0]?.id || '', sort: 99, is_example: false });
	}
	function startEdit(f: Faq) {
		setEditing({ ...f });
	}

	async function save() {
		if (!editing) return;
		setMsg('');
		if (!editing.solution) {
			setMsg('Escolha a solução desta pergunta.');
			return;
		}
		try {
			if (editing.id) await pb.collection('faqs').update(editing.id, editing);
			else await pb.collection('faqs').create(editing);
			setEditing(null);
			await load();
			setMsg('Pergunta salva.');
		} catch {
			setMsg('Erro ao salvar. Verifique os campos.');
		}
	}

	async function remove(id: string) {
		await pb.collection('faqs').delete(id).catch(() => {});
		setConfirmId(null);
		await load();
	}

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Perguntas frequentes</h1>
				<p>Cada solução tem as suas perguntas, exibidas na página da própria solução. Itens de exemplo não são publicados.</p>
			</header>

			<label>
				Mostrar perguntas de
				<select value={filter} onChange={(e) => setFilter(e.target.value)}>
					<option value="">Todas as soluções</option>
					{solutions.map((s) => (
						<option key={s.id} value={s.id}>
							{s.name}
						</option>
					))}
				</select>
			</label>

			<div className="admin-list">
				{visible.map((f) => (
					<div key={f.id} className="admin-list-item">
						<div>
							<strong>{f.question || 'Sem pergunta'}</strong>
							<span>
								{solutionName(f.solution)} · {f.is_example ? 'Exemplo (não publicado)' : 'Publicado'}
							</span>
						</div>
						<div className="admin-list-actions">
							{confirmId === f.id ? (
								<>
									<button onClick={() => remove(f.id)}>Confirmar</button>
									<button onClick={() => setConfirmId(null)}>Cancelar</button>
								</>
							) : (
								<>
									<button onClick={() => startEdit(f)}>
										<Pencil size={15} /> Editar
									</button>
									<button onClick={() => setConfirmId(f.id)}>
										<Trash2 size={15} /> Excluir
									</button>
								</>
							)}
						</div>
					</div>
				))}
			</div>

			<button className="button primary" onClick={startNew}>
				<Plus size={16} /> Nova pergunta
			</button>

			{editing && (
				<div className="admin-form">
					<h2>{editing.id ? 'Editar pergunta' : 'Nova pergunta'}</h2>
					<label>
						Pergunta
						<input
							value={editing.question}
							onChange={(e) => setEditing({ ...editing, question: e.target.value })}
						/>
					</label>
					<label>
						Resposta
						<textarea
							rows={3}
							value={editing.answer}
							onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
						/>
					</label>
					<div className="form-row">
						<label>
							Solução (página onde a pergunta aparece)
							<select
								value={editing.solution}
								onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
							>
								<option value="" disabled>
									Escolha a solução
								</option>
								{solutions.map((s) => (
									<option key={s.id} value={s.id}>
										{s.name}
									</option>
								))}
							</select>
						</label>
						<label>
							Ordem
							<input
								type="number"
								value={editing.sort}
								onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) })}
							/>
						</label>
					</div>
					<label className="consent">
						<input
							type="checkbox"
							checked={editing.is_example}
							onChange={(e) => setEditing({ ...editing, is_example: e.target.checked })}
						/>{' '}
						<span>Marcar como exemplo (não exibe no site público)</span>
					</label>
					<div className="admin-actions">
						<button className="button primary" onClick={save}>
							<Save size={16} /> Salvar
						</button>
						<button className="button ghost" onClick={() => setEditing(null)}>
							Cancelar
						</button>
						{msg && <span className="admin-msg">{msg}</span>}
					</div>
				</div>
			)}
		</div>
	);
}
