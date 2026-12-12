'use client'

import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { 
  House, Plus, SignOut, ListChecks, Bell, ShareNetwork, 
  FolderSimple, Trash, PencilSimple, Kanban, List, CalendarBlank, Flag,
  MagnifyingGlass, Moon, Sun, ChartBar, CheckCircle, Warning, Clock, TrendUp
} from 'phosphor-react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

const COLUMNS = [
  { id: 'PENDÊNCIA', title: 'A Fazer', colorLight: 'bg-orange-100 text-orange-700 border-orange-200', colorDark: 'bg-orange-900/30 text-orange-300 border-orange-800' },
  { id: 'EM_PROGRESSO', title: 'Em Progresso', colorLight: 'bg-blue-100 text-blue-700 border-blue-200', colorDark: 'bg-blue-900/30 text-blue-300 border-blue-800' },
  { id: 'CONCLUÍDO', title: 'Concluído', colorLight: 'bg-green-100 text-green-700 border-green-200', colorDark: 'bg-green-900/30 text-green-300 border-green-800' }
]

const PRIORITIES = [
  { id: 'URGENTE', label: 'Urgente', colorLight: 'bg-red-100 text-red-700 border-red-200', colorDark: 'bg-red-900/30 text-red-300 border-red-800', barColor: 'bg-red-500' },
  { id: 'ALTA', label: 'Alta', colorLight: 'bg-orange-100 text-orange-700 border-orange-200', colorDark: 'bg-orange-900/30 text-orange-300 border-orange-800', barColor: 'bg-orange-500' },
  { id: 'NORMAL', label: 'Normal', colorLight: 'bg-blue-100 text-blue-700 border-blue-200', colorDark: 'bg-blue-900/30 text-blue-300 border-blue-800', barColor: 'bg-blue-500' },
  { id: 'BAIXA', label: 'Baixa', colorLight: 'bg-gray-100 text-gray-600 border-gray-200', colorDark: 'bg-gray-700 text-gray-300 border-gray-600', barColor: 'bg-gray-400' }
]

export default function Home() {
  const [session, setSession] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  
  const [projects, setProjects] = useState<any[]>([])
  const [activeProject, setActiveProject] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [allTasks, setAllTasks] = useState<any[]>([]) // NOVO: todas as tarefas para o Dashboard
  
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState('NORMAL')
  const [newTaskDueDate, setNewTaskDueDate] = useState('')
  const [newProjectName, setNewProjectName] = useState('')
  const [isCreatingProject, setIsCreatingProject] = useState(false)

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [editingTaskTitle, setEditingTaskTitle] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list')
  const [filterPriority, setFilterPriority] = useState<string>('TODAS')
  const [searchQuery, setSearchQuery] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  
  // NOVO: Controla qual tela está ativa ('dashboard' ou 'project')
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'project'>('dashboard')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') setDarkMode(true)
  }, [])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [darkMode])

  useEffect(() => { if (session) fetchProjects() }, [session])
  useEffect(() => {
    if (activeProject) fetchTasks(activeProject.id)
    else setTasks([])
  }, [activeProject])

  // NOVO: Buscar todas as tarefas do usuário para o Dashboard
  useEffect(() => {
    if (session) fetchAllTasks()
  }, [session, tasks]) // Atualiza sempre que a lista de tarefas do projeto mudar

  async function fetchProjects() {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: true })
    if (data) {
      setProjects(data)
      if (data.length > 0 && !activeProject) setActiveProject(data[0])
    }
  }

  async function fetchTasks(projectId: number) {
    const { data } = await supabase.from('tasks').select('*').eq('project_id', projectId).order('created_at', { ascending: false })
    if (data) setTasks(data)
  }

  // NOVO: Função para o Dashboard
  async function fetchAllTasks() {
    const { data } = await supabase.from('tasks').select('*').eq('user_id', session.user.id)
    if (data) setAllTasks(data)
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) alert('Erro ao entrar: ' + error.message)
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) alert('Erro ao cadastrar: ' + error.message)
      else alert('Cadastro realizado! Tente fazer login.')
    }
    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setTasks([]); setProjects([]); setActiveProject(null); setAllTasks([])
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault()
    if (!newProjectName.trim() || !session) return
    const { data, error } = await supabase.from('projects').insert([{ name: newProjectName, user_id: session.user.id }]).select()
    if (error) alert('Erro: ' + error.message)
    else if (data) {
      setNewProjectName(''); setIsCreatingProject(false); await fetchProjects(); setActiveProject(data[0]); setActiveScreen('project')
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault()
    if (!newTaskTitle.trim() || !session || !activeProject) return
    const { error } = await supabase.from('tasks').insert([{ 
      title: newTaskTitle, 
      user_id: session.user.id, 
      project_id: activeProject.id, 
      status: 'PENDÊNCIA',
      priority: newTaskPriority,
      due_date: newTaskDueDate || null
    }])
    if (error) alert('Erro: ' + error.message)
    else { 
      setNewTaskTitle(''); setNewTaskPriority('NORMAL'); setNewTaskDueDate('');
      fetchTasks(activeProject.id) 
    }
  }

  async function toggleTask(taskId: number, currentStatus: string) {
    const newStatus = currentStatus === 'CONCLUÍDO' ? 'PENDÊNCIA' : 'CONCLUÍDO'
    await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId)
    fetchTasks(activeProject.id)
  }

  async function handleDeleteTask(taskId: number) {
    if (!confirm('Excluir esta tarefa?')) return
    await supabase.from('tasks').delete().eq('id', taskId)
    fetchTasks(activeProject.id)
  }

  async function handleUpdateTaskTitle(taskId: number) {
    if (!editingTaskTitle.trim()) { setEditingTaskId(null); return }
    await supabase.from('tasks').update({ title: editingTaskTitle }).eq('id', taskId)
    setEditingTaskId(null)
    fetchTasks(activeProject.id)
  }

  async function handleDragEnd(result: any) {
    if (!result.destination) return
    const { draggableId, destination } = result
    const newStatus = destination.droppableId
    const updatedTasks = tasks.map(t => t.id.toString() === draggableId ? { ...t, status: newStatus } : t)
    setTasks(updatedTasks)
    await supabase.from('tasks').update({ status: newStatus }).eq('id', draggableId)
  }

  function getPriorityStyle(priority: string) {
    const p = PRIORITIES.find(p => p.id === priority) || PRIORITIES[2]
    return darkMode ? p.colorDark : p.colorLight
  }

  function getColumnStyle(colId: string) {
    const col = COLUMNS.find(c => c.id === colId)!
    return darkMode ? col.colorDark : col.colorLight
  }

  function isOverdue(dueDate: string) {
    if (!dueDate) return false
    return new Date(dueDate) < new Date(new Date().toDateString())
  }

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = filterPriority === 'TODAS' || task.priority === filterPriority
    return matchesSearch && matchesPriority
  })

  // NOVO: Cálculos do Dashboard
  const totalTasks = allTasks.length
  const completedTasks = allTasks.filter(t => t.status === 'CONCLUÍDO').length
  const inProgressTasks = allTasks.filter(t => t.status === 'EM_PROGRESSO').length
  const pendingTasks = allTasks.filter(t => t.status === 'PENDÊNCIA').length
  const overdueTasks = allTasks.filter(t => t.due_date && isOverdue(t.due_date) && t.status !== 'CONCLUÍDO').length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const tasksByPriority = PRIORITIES.map(p => ({
    ...p,
    count: allTasks.filter(t => t.priority === p.id && t.status !== 'CONCLUÍDO').length
  }))

  const upcomingTasks = allTasks
    .filter(t => t.due_date && t.status !== 'CONCLUÍDO' && new Date(t.due_date) >= new Date(new Date().toDateString()))
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 5)

  if (!session) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100 dark:border-gray-700">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl">W</div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-800 dark:text-white mb-2">{isLogin ? 'Bem-vindo de volta' : 'Crie sua conta'}</h2>
          <form onSubmit={handleAuth} className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-mail</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white" /></div>
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white" /></div>
            <button type="submit" disabled={loading} className="w-full bg-purple-600 text-white py-2.5 rounded-lg font-medium hover:bg-purple-700 transition">{loading ? '...' : (isLogin ? 'Entrar' : 'Criar Conta')}</button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
            {isLogin ? 'Não tem conta?' : 'Já tem conta?'}
            <button onClick={() => setIsLogin(!isLogin)} className="ml-1 text-purple-600 font-medium hover:underline">{isLogin ? 'Cadastre-se' : 'Login'}</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex h-screen overflow-hidden text-sm font-sans ${darkMode ? 'dark bg-gray-900 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
      <aside className="w-64 bg-[#1e1f2b] text-gray-300 flex flex-col h-full shrink-0">
        <div className="p-4 flex items-center gap-3 border-b border-gray-700">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold">W</div>
          <div className="font-semibold text-white truncate">Espaço de {session.user.email?.split('@')[0]}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {/* NOVO: Botão Home que leva ao Dashboard */}
          <button onClick={() => setActiveScreen('dashboard')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md mb-2 transition ${activeScreen === 'dashboard' ? 'bg-gray-800 text-white' : 'hover:bg-[#2a2b36]'}`}>
            <House size={20} /> Home
          </button>
          
          <div className="mt-4 mb-2 px-3 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Projetos</span>
            <button onClick={() => setIsCreatingProject(true)} className="text-gray-400 hover:text-white"><Plus size={14} /></button>
          </div>
          {isCreatingProject && (
            <form onSubmit={handleCreateProject} className="px-3 mb-2">
              <input type="text" autoFocus placeholder="Nome..." value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} onBlur={() => !newProjectName && setIsCreatingProject(false)} className="w-full bg-gray-800 text-white text-xs px-2 py-1.5 rounded border border-gray-600 focus:outline-none" />
            </form>
          )}
          <div className="space-y-1">
            {projects.map((proj) => (
              <button key={proj.id} onClick={() => { setActiveProject(proj); setActiveScreen('project'); }} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition text-left ${activeScreen === 'project' && activeProject?.id === proj.id ? 'bg-gray-700 text-white' : 'hover:bg-[#2a2b36]'}`}>
                <FolderSimple size={18} className={activeScreen === 'project' && activeProject?.id === proj.id ? 'text-purple-400' : ''} /> <span className="truncate">{proj.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold shrink-0">{session.user.email?.[0].toUpperCase()}</div>
              <div className="text-white truncate text-xs">{session.user.email}</div>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-white"><SignOut size={18} /></button>
          </div>
        </div>
      </aside>

      <main className={`flex-1 flex flex-col h-full ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
        <header className={`h-14 border-b flex items-center justify-between px-6 shrink-0 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <House size={16} /> <span className="text-gray-300">/</span>
            <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {activeScreen === 'dashboard' ? 'Dashboard' : (activeProject ? activeProject.name : 'Selecione um projeto')}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setDarkMode(!darkMode)} className="text-gray-500 hover:text-gray-800 dark:hover:text-white transition" title="Alternar tema">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {activeScreen === 'project' && (
              <div className={`flex p-1 rounded-md ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <button onClick={() => setViewMode('list')} className={`px-3 py-1 rounded text-xs font-medium flex items-center gap-1 transition ${viewMode === 'list' ? (darkMode ? 'bg-gray-600 text-purple-300' : 'bg-white shadow-sm text-purple-600') : 'text-gray-500 hover:text-gray-700'}`}>
                  <List size={14} /> Lista
                </button>
                <button onClick={() => setViewMode('kanban')} className={`px-3 py-1 rounded text-xs font-medium flex items-center gap-1 transition ${viewMode === 'kanban' ? (darkMode ? 'bg-gray-600 text-purple-300' : 'bg-white shadow-sm text-purple-600') : 'text-gray-500 hover:text-gray-700'}`}>
                  <Kanban size={14} /> Kanban
                </button>
              </div>
            )}
            <button className="text-gray-500 hover:text-gray-800 dark:hover:text-white"><Bell size={20} /></button>
            <button className="bg-black text-white px-4 py-1.5 rounded-md font-medium hover:bg-gray-800 transition flex items-center gap-2 text-xs"><ShareNetwork size={16} /> Compartilhar</button>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto flex flex-col">
          {/* NOVO: TELA DE DASHBOARD */}
          {activeScreen === 'dashboard' && (
            <div className="max-w-5xl w-full mx-auto">
              <div className="mb-8">
                <h1 className={`text-3xl font-bold mb-1 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Olá, {session.user.email?.split('@')[0]} 👋</h1>
                <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Aqui está o resumo do seu trabalho.</p>
              </div>

              {/* Cards de Estatísticas */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className={`p-5 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total de Tarefas</span>
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg"><ListChecks size={20} className="text-purple-600 dark:text-purple-400" /></div>
                  </div>
                  <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{totalTasks}</div>
                </div>

                <div className={`p-5 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Concluídas</span>
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg"><CheckCircle size={20} className="text-green-600 dark:text-green-400" /></div>
                  </div>
                  <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{completedTasks}</div>
                  <div className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{completionRate}% do total</div>
                </div>

                <div className={`p-5 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Em Progresso</span>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg"><Clock size={20} className="text-blue-600 dark:text-blue-400" /></div>
                  </div>
                  <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{inProgressTasks}</div>
                </div>

                <div className={`p-5 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Atrasadas</span>
                    <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg"><Warning size={20} className="text-red-600 dark:text-red-400" /></div>
                  </div>
                  <div className={`text-3xl font-bold ${overdueTasks > 0 ? 'text-red-500' : (darkMode ? 'text-white' : 'text-gray-800')}`}>{overdueTasks}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Progresso Geral */}
                <div className={`p-6 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}><TrendUp size={20} className="text-purple-600" /> Progresso Geral</h2>
                  <div className={`w-full rounded-full h-4 mb-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-500" style={{ width: `${completionRate}%` }}></div>
                  </div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{completedTasks} de {totalTasks} tarefas concluídas ({completionRate}%)</p>
                  
                  <div className="mt-6 space-y-3">
                    {tasksByPriority.map(p => (
                      <div key={p.id} className="flex items-center gap-3">
                        <span className={`w-20 text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{p.label}</span>
                        <div className={`flex-1 rounded-full h-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                          <div className={`${p.barColor} h-2 rounded-full transition-all duration-500`} style={{ width: `${totalTasks > 0 ? (p.count / totalTasks) * 100 : 0}%` }}></div>
                        </div>
                        <span className={`text-xs font-semibold w-6 text-right ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{p.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Próximas Tarefas */}
                <div className={`p-6 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}><CalendarBlank size={20} className="text-purple-600" /> Próximos Vencimentos</h2>
                  {upcomingTasks.length === 0 ? (
                    <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Nenhuma tarefa com data futura. 🎉</p>
                  ) : (
                    <div className="space-y-3">
                      {upcomingTasks.map(task => (
                        <div key={task.id} className={`flex items-center justify-between p-3 rounded-lg border ${darkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                          <div className="flex items-center gap-3 overflow-hidden">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-medium border shrink-0 ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label}</span>
                            <span className={`text-sm truncate ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{task.title}</span>
                          </div>
                          <span className={`text-xs shrink-0 ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TELA DE PROJETO (o que já tínhamos) */}
          {activeScreen === 'project' && (
            <>
              {activeProject ? (
                <>
                  <div className="flex justify-between items-center mb-6 shrink-0">
                    <h1 className={`text-2xl font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                      <ListChecks size={28} className="text-purple-600" /> {activeProject.name}
                    </h1>
                  </div>

                  <form onSubmit={handleAddTask} className="mb-6 flex flex-wrap gap-2 shrink-0">
                    <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="O que precisa ser feito?" className={`flex-1 min-w-[200px] px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : ''}`} />
                    <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)} className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white'}`}>
                      {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                    </select>
                    <input type="date" value={newTaskDueDate} onChange={(e) => setNewTaskDueDate(e.target.value)} className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                    <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-md font-medium hover:bg-purple-700 transition flex items-center gap-2"><Plus size={18} /> Adicionar</button>
                  </form>

                  <div className="mb-4 flex flex-wrap items-center gap-3 shrink-0">
                    <div className={`flex items-center gap-2 px-3 py-2 border rounded-lg flex-1 min-w-[200px] max-w-md ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                      <MagnifyingGlass size={16} className="text-gray-400" />
                      <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar tarefas..." className={`flex-1 outline-none text-sm bg-transparent ${darkMode ? 'text-white placeholder-gray-500' : ''}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Flag size={16} className="text-gray-400" />
                      <button onClick={() => setFilterPriority('TODAS')} className={`px-3 py-1 rounded-full text-xs font-medium border transition ${filterPriority === 'TODAS' ? 'bg-purple-100 text-purple-700 border-purple-200' : (darkMode ? 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50')}`}>Todas</button>
                      {PRIORITIES.map(p => (
                        <button key={p.id} onClick={() => setFilterPriority(p.id)} className={`px-3 py-1 rounded-full text-xs font-medium border transition ${filterPriority === p.id ? (darkMode ? p.colorDark : p.colorLight) : (darkMode ? 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50')}`}>{p.label}</button>
                      ))}
                    </div>
                  </div>

                  {viewMode === 'list' && (
                    <div className={`border rounded-lg overflow-hidden shadow-sm flex-1 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                      <table className="w-full text-left border-collapse">
                        <thead className={`border-b text-xs uppercase ${darkMode ? 'bg-gray-900/50 border-gray-700 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
                          <tr><th className="p-4 font-semibold w-1/2">Tarefa</th><th className="p-4 font-semibold">Prioridade</th><th className="p-4 font-semibold">Vencimento</th><th className="p-4 font-semibold">Status</th><th className="p-4 font-semibold w-20 text-center">Ações</th></tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-100'}`}>
                          {filteredTasks.length === 0 ? (
                            <tr><td colSpan={5} className={`p-8 text-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Nenhuma tarefa encontrada. 🚀</td></tr>
                          ) : (
                            filteredTasks.map((task) => (
                              <tr key={task.id} className={`group transition ${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`}>
                                <td className="p-4 flex items-center gap-3">
                                  <input type="checkbox" checked={task.status === 'CONCLUÍDO'} onChange={() => toggleTask(task.id, task.status)} className="w-4 h-4 rounded border-gray-300 text-purple-600 cursor-pointer" />
                                  {editingTaskId === task.id ? (
                                    <input type="text" autoFocus value={editingTaskTitle} onChange={(e) => setEditingTaskTitle(e.target.value)} onBlur={() => handleUpdateTaskTitle(task.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateTaskTitle(task.id); if (e.key === 'Escape') setEditingTaskId(null) }} className={`flex-1 px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : ''}`} />
                                  ) : (
                                    <span onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className={`font-medium cursor-text flex-1 ${task.status === 'CONCLUÍDO' ? 'text-gray-400 line-through' : (darkMode ? 'text-gray-200 group-hover:text-purple-400' : 'text-gray-800 group-hover:text-purple-600')}`}>{task.title}</span>
                                  )}
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getPriorityStyle(task.priority)}`}>
                                    {PRIORITIES.find(p => p.id === task.priority)?.label || 'Normal'}
                                  </span>
                                </td>
                                <td className="p-4 text-xs">
                                  {task.due_date ? (
                                    <span className={`flex items-center gap-1 ${isOverdue(task.due_date) && task.status !== 'CONCLUÍDO' ? 'text-red-500 font-semibold' : (darkMode ? 'text-gray-400' : 'text-gray-500')}`}>
                                      <CalendarBlank size={14} /> {new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                    </span>
                                  ) : <span className="text-gray-600">—</span>}
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getColumnStyle(task.status)}`}>
                                    {task.status === 'EM_PROGRESSO' ? 'EM PROGRESSO' : task.status}
                                  </span>
                                </td>
                                <td className="p-4 text-center">
                                  <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className="text-gray-400 hover:text-purple-600"><PencilSimple size={18} /></button>
                                    <button onClick={() => handleDeleteTask(task.id)} className="text-gray-400 hover:text-red-500"><Trash size={18} /></button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {viewMode === 'kanban' && (
                    <DragDropContext onDragEnd={handleDragEnd}>
                      <div className="flex gap-6 overflow-x-auto h-full items-start">
                        {COLUMNS.map(col => {
                          const columnTasks = filteredTasks.filter(t => t.status === col.id)
                          return (
                            <div key={col.id} className={`rounded-xl border w-80 shrink-0 flex flex-col max-h-full ${darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                              <div className={`p-3 border-b font-semibold flex justify-between items-center rounded-t-xl ${getColumnStyle(col.id)}`}>
                                <span>{col.title}</span>
                                <span className="bg-white/20 px-2 py-0.5 rounded text-xs">{columnTasks.length}</span>
                              </div>
                              <Droppable droppableId={col.id}>
                                {(provided, snapshot) => (
                                  <div ref={provided.innerRef} {...provided.droppableProps} className={`p-3 flex-1 overflow-y-auto min-h-[150px] transition-colors ${snapshot.isDraggingOver ? (darkMode ? 'bg-purple-900/20' : 'bg-purple-50') : ''}`}>
                                    {columnTasks.map((task, index) => (
                                      <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                                        {(provided, snapshot) => (
                                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className={`p-3 rounded-lg border shadow-sm mb-3 group ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'} ${snapshot.isDragging ? 'shadow-lg ring-2 ring-purple-500 rotate-2' : (darkMode ? 'hover:border-gray-600' : 'hover:border-gray-300')}`}>
                                            <div className="flex justify-between items-start gap-2">
                                              {editingTaskId === task.id ? (
                                                <input type="text" autoFocus value={editingTaskTitle} onChange={(e) => setEditingTaskTitle(e.target.value)} onBlur={() => handleUpdateTaskTitle(task.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateTaskTitle(task.id); if (e.key === 'Escape') setEditingTaskId(null) }} className={`flex-1 px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : ''}`} />
                                              ) : (
                                                <span onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className={`font-medium cursor-text text-sm flex-1 ${task.status === 'CONCLUÍDO' ? 'text-gray-400 line-through' : (darkMode ? 'text-gray-200' : 'text-gray-800')}`}>{task.title}</span>
                                              )}
                                              <button onClick={() => handleDeleteTask(task.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash size={16} /></button>
                                            </div>
                                            <div className="mt-2 flex items-center gap-2 flex-wrap">
                                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getPriorityStyle(task.priority)}`}>
                                                {PRIORITIES.find(p => p.id === task.priority)?.label || 'Normal'}
                                              </span>
                                              {task.due_date && (
                                                <span className={`flex items-center gap-1 text-[10px] ${isOverdue(task.due_date) && task.status !== 'CONCLUÍDO' ? 'text-red-500 font-semibold' : (darkMode ? 'text-gray-400' : 'text-gray-400')}`}>
                                                  <CalendarBlank size={12} /> {new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                                </span>
                                              )}
                                            </div>
                                            <div className={`mt-3 flex items-center justify-between text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                              <span>{new Date(task.created_at).toLocaleDateString('pt-BR')}</span>
                                              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>{session.user.email?.[0].toUpperCase()}</div>
                                            </div>
                                          </div>
                                        )}
                                      </Draggable>
                                    ))}
                                    {provided.placeholder}
                                  </div>
                                )}
                              </Droppable>
                            </div>
                          )
                        })}
                      </div>
                    </DragDropContext>
                  )}
                </>
              ) : (
                <div className={`flex flex-col items-center justify-center h-full ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  <FolderSimple size={48} className="mb-4" />
                  <p>Crie ou selecione um projeto.</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}