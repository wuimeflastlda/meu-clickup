'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { useRouter } from 'next/navigation'
import { Users, FolderSimple, ListChecks, Crown, ArrowLeft, User } from 'phosphor-react'

export default function Admin() {
  const [session, setSession] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [workspace, setWorkspace] = useState<any>(null)
  const [stats, setStats] = useState({ projects: 0, tasks: 0 })
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/'); return }
      setSession(session)
      loadAdminData(session.user.id)
    })
  }, [])

  async function loadAdminData(userId: string) {
    const { data: wm } = await supabase.from('workspace_members').select('workspace_id, role, workspaces(*)').eq('user_id', userId).limit(1).single()
    if (!wm) return
    setWorkspace(wm.workspaces)
    if (wm.role !== 'OWNER' && wm.role !== 'ADMIN') {
      alert('Acesso restrito a administradores.')
      router.push('/')
      return
    }
    
    // Buscar membros com detalhes via RPC
    const { data: membersData } = await supabase.rpc('get_workspace_members_with_details', { check_workspace_id: wm.workspace_id })
    setMembers(membersData || [])
    
    // Estatísticas
    const { count: projCount } = await supabase.from('projects').select('*', { count: 'exact', head: true }).eq('workspace_id', wm.workspace_id)
    const { count: taskCount } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('workspace_id', wm.workspace_id)
    setStats({ projects: projCount || 0, tasks: taskCount || 0 })
  }

  async function changeRole(memberId: number, newRole: string) {
    // Nota: memberId aqui é o user_id (uuid), não o id da linha
    await supabase.from('workspace_members').update({ role: newRole }).eq('user_id', memberId)
    loadAdminData(session.user.id)
  }

  if (!session) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <button onClick={() => router.push('/')} className="flex items-center gap-2 text-purple-600 mb-6 hover:underline">
        <ArrowLeft size={18} /> Voltar ao App
      </button>
      <h1 className="text-3xl font-bold mb-2">Painel de Administração</h1>
      <p className="text-gray-500 mb-8">{workspace?.name} — Plano: <span className="font-bold text-purple-600">{workspace?.plan || 'FREE'}</span></p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center gap-3 mb-2"><Users size={20} className="text-purple-500" /><span className="text-sm text-gray-500">Membros</span></div>
          <div className="text-3xl font-bold">{members.length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center gap-3 mb-2"><FolderSimple size={20} className="text-blue-500" /><span className="text-sm text-gray-500">Projetos</span></div>
          <div className="text-3xl font-bold">{stats.projects}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <div className="flex items-center gap-3 mb-2"><ListChecks size={20} className="text-green-500" /><span className="text-sm text-gray-500">Tarefas</span></div>
          <div className="text-3xl font-bold">{stats.tasks}</div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Crown size={20} className="text-yellow-500" /> Membros do Workspace</h2>
        <div className="space-y-4">
          {members.map((m: any) => (
            <div key={m.user_id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-300 font-bold text-xs">
                    <User size={16} />
                  </div>
                  <div>
                    <div className="font-medium">{m.email}</div>
                    <div className="text-xs text-gray-500">Role: {m.role}</div>
                  </div>
                </div>
                <select 
                  value={m.role} 
                  onChange={(e) => changeRole(m.user_id, e.target.value)} 
                  className="text-xs px-2 py-1 rounded border dark:bg-gray-800"
                >
                  <option value="MEMBER">Membro</option>
                  <option value="ADMIN">Admin</option>
                  <option value="OWNER">Owner</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-3 text-xs">
                <div>
                  <span className="font-bold text-gray-500 dark:text-gray-400">Projetos:</span>{' '}
                  {m.projects && m.projects.length > 0 ? m.projects.join(', ') : <span className="italic text-gray-400">Nenhum</span>}
                </div>
                <div>
                  <span className="font-bold text-gray-500 dark:text-gray-400">Tarefas atribuídas:</span>{' '}
                  {m.tasks_count || 0}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}