import { useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import pb, { type UserRecord } from '@/lib/api-client';

type Editing = { id?: string; name: string; email: string; role: 'admin' | 'member'; password: string };

const ROLES = { admin: 'Administrador', member: 'Sem acesso ao painel' } as const;
const EMPTY: Editing = { name: '', email: '', role: 'admin', password: '' };

const messageOf = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

function PasswordForm() {
	const [current, setCurrent] = useState('');
	const [next, setNext] = useState('');
	const [confirm, setConfirm] = useState('');
	const [msg, setMsg] = useState('');
	const [saving, setSaving] = useState(false);

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		setMsg('');

		if (next !== confirm) {
			setMsg('A confirmação não é igual à nova senha.');
			return;
		}

		setSaving(true);
		try {
			await pb.changePassword(current, next);
			setCurrent('');
			setNext('');
			setConfirm('');
			setMsg('Senha alterada com sucesso.');
		} catch (error) {
			setMsg(messageOf(error, 'Não foi possível alterar a senha.'));
		} finally {
			setSaving(false);
		}
	}

	return (
		<form className="admin-form" onSubmit={submit}>
			<h2>Alterar minha senha</h2>
			<label>
				Senha atual
				<input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
			</label>
			<div className="form-row">
				<label>
					Nova senha (mínimo de 8 caracteres)
					<input type="password" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required />
				</label>
				<label>
					Repita a nova senha
					<input type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
				</label>
			</div>
			<div className="admin-actions">
				<button className="button primary" disabled={saving}>
					<Save size={16} /> {saving ? 'Salvando…' : 'Alterar senha'}
				</button>
				{msg && <span className="admin-msg">{msg}</span>}
			</div>
		</form>
	);
}

export function UsersManager() {
	const [users, setUsers] = useState<UserRecord[]>([]);
	const [editing, setEditing] = useState<Editing | null>(null);
	const [confirmId, setConfirmId] = useState<string | null>(null);
	const [msg, setMsg] = useState('');
	const [formMsg, setFormMsg] = useState('');
	const myId = (pb.authStore.record as { id?: string } | null)?.id;

	const load = () =>
		pb.users
			.list()
			.then(setUsers)
			.catch(() => setMsg('Não foi possível carregar os usuários.'));

	useEffect(() => {
		load();
	}, []);

	async function save() {
		if (!editing) return;
		setFormMsg('');
		try {
			const data = { name: editing.name, email: editing.email, role: editing.role, ...(editing.password ? { password: editing.password } : {}) };

			if (editing.id) await pb.users.update(editing.id, data);
			else await pb.users.create(data);

			setEditing(null);
			setMsg(editing.id ? 'Usuário atualizado.' : 'Usuário criado.');
			await load();
		} catch (error) {
			setFormMsg(messageOf(error, 'Erro ao salvar o usuário.'));
		}
	}

	async function remove(id: string) {
		setConfirmId(null);
		try {
			await pb.users.remove(id);
			setMsg('Usuário excluído.');
			await load();
		} catch (error) {
			setMsg(messageOf(error, 'Não foi possível excluir o usuário.'));
		}
	}

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Usuários</h1>
				<p>Quem pode entrar na área administrativa. Para trocar a senha de outra pessoa, edite o usuário e preencha a nova senha.</p>
			</header>

			<PasswordForm />

			<div className="admin-list">
				{users.map((u) => (
					<div key={u.id} className="admin-list-item">
						<div>
							<strong>
								{u.name || u.email}
								{u.id === myId ? ' (você)' : ''}
							</strong>
							<span>
								{u.email} · {ROLES[u.role]}
							</span>
						</div>
						<div className="admin-list-actions">
							{confirmId === u.id ? (
								<>
									<button onClick={() => remove(u.id)}>Confirmar exclusão</button>
									<button onClick={() => setConfirmId(null)}>Cancelar</button>
								</>
							) : (
								<>
									<button onClick={() => { setFormMsg(''); setEditing({ id: u.id, name: u.name, email: u.email, role: u.role, password: '' }); }}>
										<Pencil size={15} /> Editar
									</button>
									{u.id !== myId && (
										<button onClick={() => setConfirmId(u.id)}>
											<Trash2 size={15} /> Excluir
										</button>
									)}
								</>
							)}
						</div>
					</div>
				))}
			</div>

			<div className="admin-actions">
				<button className="button primary" onClick={() => { setFormMsg(''); setEditing({ ...EMPTY }); }}>
					<Plus size={16} /> Novo usuário
				</button>
				{msg && <span className="admin-msg">{msg}</span>}
			</div>

			{editing && (
				<div className="admin-form">
					<h2>{editing.id ? 'Editar usuário' : 'Novo usuário'}</h2>
					<div className="form-row">
						<label>
							Nome
							<input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
						</label>
						<label>
							E-mail
							<input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
						</label>
					</div>
					<div className="form-row">
						<label>
							Perfil
							<select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as Editing['role'] })}>
								<option value="admin">{ROLES.admin}</option>
								<option value="member">{ROLES.member}</option>
							</select>
						</label>
						<label>
							{editing.id ? 'Nova senha (deixe em branco para manter a atual)' : 'Senha (mínimo de 8 caracteres)'}
							<input
								type="password"
								autoComplete="new-password"
								value={editing.password}
								onChange={(e) => setEditing({ ...editing, password: e.target.value })}
							/>
						</label>
					</div>
					<div className="admin-actions">
						<button className="button primary" onClick={save}>
							<Save size={16} /> Salvar
						</button>
						<button className="button ghost" onClick={() => setEditing(null)}>
							Cancelar
						</button>
						{formMsg && <span className="admin-msg">{formMsg}</span>}
					</div>
				</div>
			)}
		</div>
	);
}
