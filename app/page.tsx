'use client'

import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { 
  House, Plus, SignOut, ListChecks, Bell, ShareNetwork, 
  FolderSimple, Trash, PencilSimple, Kanban, List, CalendarBlank, Flag,
  MagnifyingGlass, Moon, Sun, CheckCircle, Warning, Clock, TrendUp
} from 'phosphor-react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { motion, AnimatePresence } from 'framer-motion' // NOVO: Importando animações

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
  const [allTasks, setAllTasks] = useState<any[]>([])
  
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
  useEffect(() => { if (session) fetchAllTasks() }, [session, tasks])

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
      title: newTaskTitle, user_id: session.user.id, project_id: activeProject.id, status: 'PENDÊNCIA',
      priority: newTaskPriority, due_date: newTaskDueDate || null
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

  const totalTasks = allTasks.length
  const completedTasks = allTasks.filter(t => t.status === 'CONCLUÍDO').length
  const inProgressTasks = allTasks.filter(t => t.status === 'EM_PROGRESSO').length
  const overdueTasks = allTasks.filter(t => t.due_date && isOverdue(t.due_date) && t.status !== 'CONCLUÍDO').length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const tasksByPriority = PRIORITIES.map(p => ({ ...p, count: allTasks.filter(t => t.priority === p.id && t.status !== 'CONCLUÍDO').length }))
  const upcomingTasks = allTasks.filter(t => t.due_date && t.status !== 'CONCLUÍDO' && new Date(t.due_date) >= new Date(new Date().toDateString())).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()).slice(0, 5)

  // TELA DE LOGIN COM ANIMAÇÃO E GLASS
  if (!session) {
    return (
      <div className={`min-h-screen flex items-center justify-center app-background ${darkMode ? 'dark' : ''}`}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="glass-panel p-8 rounded-2xl w-full max-w-md"
        >
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-purple-500/30">W</div>
          </div>
          <h2 className={`text-2xl font-bold text-center mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{isLogin ? 'Bem-vindo de volta' : 'Crie sua conta'}</h2>
          <form onSubmit={handleAuth} className="space-y-4 mt-6">
            <div><label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>E-mail</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-600 text-white' : 'bg-white/50 border-gray-200'}`} /></div>
            <div><label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Senha</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-600 text-white' : 'bg-white/50 border-gray-200'}`} /></div>
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-medium hover:opacity-90 transition shadow-lg shadow-purple-500/30">{loading ? '...' : (isLogin ? 'Entrar' : 'Criar Conta')}</button>
          </form>
          <div className={`mt-6 text-center text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {isLogin ? 'Não tem conta?' : 'Já tem conta?'}
            <button onClick={() => setIsLogin(!isLogin)} className="ml-1 text-purple-500 font-medium hover:underline">{isLogin ? 'Cadastre-se' : 'Login'}</button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={`flex h-screen overflow-hidden text-sm font-sans app-background ${darkMode ? 'dark text-gray-300' : 'text-gray-700'}`}>
      
      {/* SIDEBAR COM EFEITO VIDRO */}
      <aside className={`w-64 flex flex-col h-full shrink-0 z-10 glass-panel border-r-0 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        <div className="p-5 flex items-center gap-3 border-b border-gray-200/20">
          <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-purple-500/20">W</div>
          <div className="font-semibold truncate">Espaço de {session.user.email?.split('@')[0]}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <button onClick={() => setActiveScreen('dashboard')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2 transition-all ${activeScreen === 'dashboard' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 font-medium' : 'hover:bg-gray-100/50 dark:hover:bg-gray-800/50'}`}>
            <House size={20} weight={activeScreen === 'dashboard' ? "fill" : "regular"} /> Home
          </button>
          
          <div className="mt-6 mb-2 px-3 flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Projetos</span>
            <button onClick={() => setIsCreatingProject(true)} className="hover:text-purple-500 transition"><Plus size={16} /></button>
          </div>
          {isCreatingProject && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} onSubmit={handleCreateProject} className="px-2 mb-2">
              <input type="text" autoFocus placeholder="Nome..." value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} onBlur={() => !newProjectName && setIsCreatingProject(false)} className={`w-full text-xs px-3 py-2 rounded-lg border focus:outline-none focus:border-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
            </motion.form>
          )}
          <div className="space-y-1">
            {projects.map((proj) => (
              <button key={proj.id} onClick={() => { setActiveProject(proj); setActiveScreen('project'); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${activeScreen === 'project' && activeProject?.id === proj.id ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 font-medium' : 'hover:bg-gray-100/50 dark:hover:bg-gray-800/50'}`}>
                <FolderSimple size={18} weight={activeScreen === 'project' && activeProject?.id === proj.id ? "fill" : "regular"} /> <span className="truncate">{proj.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-gray-200/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">{session.user.email?.[0].toUpperCase()}</div>
              <div className="truncate text-xs font-medium">{session.user.email}</div>
            </div>
            <button onClick={handleLogout} className="opacity-50 hover:opacity-100 transition"><SignOut size={18} /></button>
          </div>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="flex-1 flex flex-col h-full relative z-0">
        <header className={`h-16 border-b flex items-center justify-between px-8 shrink-0 glass-panel border-t-0 border-l-0 border-r-0 rounded-none`}>
          <div className="flex items-center gap-2 text-sm opacity-70">
            <House size={16} /> <span>/</span>
            <span className="font-medium opacity-100">
              {activeScreen === 'dashboard' ? 'Dashboard' : (activeProject ? activeProject.name : 'Projeto')}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition" title="Alternar tema">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {activeScreen === 'project' && (
              <div className={`flex p-1 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100/50'}`}>
                <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${viewMode === 'list' ? (darkMode ? 'bg-gray-700 text-purple-300 shadow-sm' : 'bg-white shadow-sm text-purple-600') : 'opacity-60 hover:opacity-100'}`}>
                  <List size={14} /> Lista
                </button>
                <button onClick={() => setViewMode('kanban')} className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${viewMode === 'kanban' ? (darkMode ? 'bg-gray-700 text-purple-300 shadow-sm' : 'bg-white shadow-sm text-purple-600') : 'opacity-60 hover:opacity-100'}`}>
                  <Kanban size={14} /> Kanban
                </button>
              </div>
            )}
            <button className="opacity-60 hover:opacity-100 transition"><Bell size={20} /></button>
            <button className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-xl font-medium hover:opacity-80 transition shadow-md flex items-center gap-2 text-xs">
              <ShareNetwork size={16} /> Compartilhar
            </button>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto flex flex-col">
          <AnimatePresence mode="wait">
            {activeScreen === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="max-w-5xl w-full mx-auto">
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-1">Olá, {session.user.email?.split('@')[0]} 👋</h1>
                  <p className="opacity-60">Aqui está o resumo do seu trabalho.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: 'Total de Tarefas', value: totalTasks, icon: <ListChecks size={20} />, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
                    { label: 'Concluídas', value: completedTasks, icon: <CheckCircle size={20} />, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30', sub: `${completionRate}% do total` },
                    { label: 'Em Progresso', value: inProgressTasks, icon: <Clock size={20} />, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
                    { label: 'Atrasadas', value: overdueTasks, icon: <Warning size={20} />, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', alert: overdueTasks > 0 }
                  ].map((stat, i) => (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={stat.label} className="glass-panel p-6 rounded-2xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium opacity-60">{stat.label}</span>
                        <div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>{stat.icon}</div>
                      </div>
                      <div className={`text-3xl font-bold ${stat.alert ? 'text-red-500' : ''}`}>{stat.value}</div>
                      {stat.sub && <div className="text-xs mt-1 opacity-50">{stat.sub}</div>}
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><TrendUp size={20} className="text-purple-500" /> Progresso Geral</h2>
                    <div className={`w-full rounded-full h-3 mb-2 overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200/50'}`}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }} transition={{ duration: 1, delay: 0.5 }} className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"></motion.div>
                    </div>
                    <p className="text-sm opacity-60 mb-6">{completedTasks} de {totalTasks} tarefas concluídas ({completionRate}%)</p>
                    
                    <div className="space-y-4">
                      {tasksByPriority.map((p, i) => (
                        <div key={p.id} className="flex items-center gap-3">
                          <span className="w-20 text-xs font-medium opacity-70">{p.label}</span>
                          <div className={`flex-1 rounded-full h-2 overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200/50'}`}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${totalTasks > 0 ? (p.count / totalTasks) * 100 : 0}%` }} transition={{ duration: 0.8, delay: 0.6 + (i * 0.1) }} className={`${p.barColor} h-2 rounded-full`}></motion.div>
                          </div>
                          <span className="text-xs font-semibold w-6 text-right opacity-70">{p.count}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><CalendarBlank size={20} className="text-purple-500" /> Próximos Vencimentos</h2>
                    {upcomingTasks.length === 0 ? (
                      <p className="text-sm opacity-50">Nenhuma tarefa com data futura. 🎉</p>
                    ) : (
                      <div className="space-y-3">
                        {upcomingTasks.map(task => (
                          <div key={task.id} className={`flex items-center justify-between p-3 rounded-xl border ${darkMode ? 'bg-gray-800/30 border-gray-700/50' : 'bg-white/40 border-gray-100'}`}>
                            <div className="flex items-center gap-3 overflow-hidden">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border shrink-0 ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label}</span>
                              <span className="text-sm truncate opacity-80">{task.title}</span>
                            </div>
                            <span className="text-xs opacity-50 shrink-0 ml-2">{new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}

            {activeScreen === 'project' && (
              <motion.div key="project" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
                {activeProject ? (
                  <>
                    <div className="flex justify-between items-center mb-6 shrink-0">
                      <h1 className="text-2xl font-bold flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl"><ListChecks size={24} className="text-purple-600 dark:text-purple-400" /></div>
                        {activeProject.name}
                      </h1>
                    </div>

                    <form onSubmit={handleAddTask} className={`mb-6 flex flex-wrap gap-3 shrink-0 p-3 rounded-2xl border ${darkMode ? 'bg-gray-800/30 border-gray-700/50' : 'bg-white/40 border-gray-100'}`}>
                      <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="O que precisa ser feito?" className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-purple-500 outline-none transition-all ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/70 border-gray-200'}`} />
                      <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)} className={`px-3 py-2.5 rounded-xl border focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/70 border-gray-200'}`}>
                        {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                      </select>
                      <input type="date" value={newTaskDueDate} onChange={(e) => setNewTaskDueDate(e.target.value)} className={`px-3 py-2.5 rounded-xl border focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/70 border-gray-200'}`} />
                      <button type="submit" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition shadow-lg shadow-purple-500/20 flex items-center gap-2"><Plus size={18} weight="bold" /> Adicionar</button>
                    </form>

                    <div className="mb-4 flex flex-wrap items-center gap-3 shrink-0">
                      <div className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl flex-1 min-w-[200px] max-w-md transition-all focus-within:ring-2 focus-within:ring-purple-500 ${darkMode ? 'bg-gray-800/30 border-gray-700' : 'bg-white/40 border-gray-200'}`}>
                        <MagnifyingGlass size={18} className="opacity-40" />
                        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar tarefas..." className={`flex-1 outline-none text-sm bg-transparent ${darkMode ? 'text-white placeholder-gray-500' : ''}`} />
                      </div>
                      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-gray-100/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50">
                        <button onClick={() => setFilterPriority('TODAS')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterPriority === 'TODAS' ? 'bg-white dark:bg-gray-700 shadow-sm text-purple-600 dark:text-purple-300' : 'opacity-60 hover:opacity-100'}`}>Todas</button>
                        {PRIORITIES.map(p => (
                          <button key={p.id} onClick={() => setFilterPriority(p.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterPriority === p.id ? `bg-white dark:bg-gray-700 shadow-sm ${darkMode ? p.colorDark.split(' ')[1] : p.colorLight.split(' ')[1]}` : 'opacity-60 hover:opacity-100'}`}>{p.label}</button>
                        ))}
                      </div>
                    </div>

                    {viewMode === 'list' && (
                      <div className={`border rounded-2xl overflow-hidden shadow-sm flex-1 glass-panel`}>
                        <table className="w-full text-left border-collapse">
                          <thead className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'bg-gray-900/40 border-gray-700/50 text-gray-400' : 'bg-gray-50/50 text-gray-500'}`}>
                            <tr><th className="p-4 font-semibold w-1/2">Tarefa</th><th className="p-4 font-semibold">Prioridade</th><th className="p-4 font-semibold">Vencimento</th><th className="p-4 font-semibold">Status</th><th className="p-4 font-semibold w-20 text-center">Ações</th></tr>
                          </thead>
                          <tbody className={`divide-y ${darkMode ? 'divide-gray-700/50' : 'divide-gray-100'}`}>
                            <AnimatePresence>
                            {filteredTasks.length === 0 ? (
                              <tr><td colSpan={5} className={`p-12 text-center opacity-50`}>Nenhuma tarefa encontrada. 🚀</td></tr>
                            ) : (
                              filteredTasks.map((task) => (
                                <motion.tr key={task.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className={`group transition ${darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-white/40'}`}>
                                  <td className="p-4 flex items-center gap-3">
                                    <input type="checkbox" checked={task.status === 'CONCLUÍDO'} onChange={() => toggleTask(task.id, task.status)} className="w-4 h-4 rounded border-gray-300 text-purple-600 cursor-pointer focus:ring-purple-500" />
                                    {editingTaskId === task.id ? (
                                      <input type="text" autoFocus value={editingTaskTitle} onChange={(e) => setEditingTaskTitle(e.target.value)} onBlur={() => handleUpdateTaskTitle(task.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateTaskTitle(task.id); if (e.key === 'Escape') setEditingTaskId(null) }} className={`flex-1 px-2 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : ''}`} />
                                    ) : (
                                      <span onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className={`font-medium cursor-text flex-1 text-sm ${task.status === 'CONCLUÍDO' ? 'opacity-40 line-through' : (darkMode ? 'text-gray-200 group-hover:text-purple-400' : 'text-gray-800 group-hover:text-purple-600')}`}>{task.title}</span>
                                    )}
                                  </td>
                                  <td className="p-4"><span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label || 'Normal'}</span></td>
                                  <td className="p-4 text-xs">
                                    {task.due_date ? (
                                      <span className={`flex items-center gap-1.5 ${isOverdue(task.due_date) && task.status !== 'CONCLUÍDO' ? 'text-red-500 font-semibold' : (darkMode ? 'text-gray-400' : 'text-gray-500')}`}><CalendarBlank size={14} /> {new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                                    ) : <span className="opacity-30">—</span>}
                                  </td>
                                  <td className="p-4"><span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getColumnStyle(task.status)}`}>{task.status === 'EM_PROGRESSO' ? 'EM PROGRESSO' : task.status}</span></td>
                                  <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className="p-1.5 rounded-md hover:bg-purple-100 dark:hover:bg-purple-900/30 text-gray-400 hover:text-purple-600 transition"><PencilSimple size={16} /></button>
                                      <button onClick={() => handleDeleteTask(task.id)} className="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition"><Trash size={16} /></button>
                                    </div>
                                  </td>
                                </motion.tr>
                              ))
                            )}
                            </AnimatePresence>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {viewMode === 'kanban' && (
                      <DragDropContext onDragEnd={handleDragEnd}>
                        <div className="flex gap-6 overflow-x-auto h-full items-start pb-4">
                          {COLUMNS.map(col => {
                            const columnTasks = filteredTasks.filter(t => t.status === col.id)
                            return (
                              <div key={col.id} className={`rounded-2xl border w-80 shrink-0 flex flex-col max-h-full glass-panel ${darkMode ? 'border-gray-700/50' : 'border-gray-200/50'}`}>
                                <div className={`p-4 border-b font-semibold flex justify-between items-center rounded-t-2xl ${getColumnStyle(col.id)}`}>
                                  <span>{col.title}</span>
                                  <span className="bg-white/30 dark:bg-black/30 px-2 py-0.5 rounded-lg text-xs">{columnTasks.length}</span>
                                </div>
                                <Droppable droppableId={col.id}>
                                  {(provided, snapshot) => (
                                    <div ref={provided.innerRef} {...provided.droppableProps} className={`p-3 flex-1 overflow-y-auto min-h-[150px] transition-colors rounded-b-2xl ${snapshot.isDraggingOver ? (darkMode ? 'bg-purple-900/10' : 'bg-purple-50/50') : ''}`}>
                                      {columnTasks.map((task, index) => (
                                        <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                                          {(provided, snapshot) => (
                                            <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className={`p-4 rounded-xl border shadow-sm mb-3 group ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80'} ${snapshot.isDragging ? 'shadow-xl ring-2 ring-purple-500 rotate-2 scale-105' : (darkMode ? 'hover:border-gray-600' : 'hover:border-gray-300')} transition-all`}>
                                              <div className="flex justify-between items-start gap-2">
                                                {editingTaskId === task.id ? (
                                                  <input type="text" autoFocus value={editingTaskTitle} onChange={(e) => setEditingTaskTitle(e.target.value)} onBlur={() => handleUpdateTaskTitle(task.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateTaskTitle(task.id); if (e.key === 'Escape') setEditingTaskId(null) }} className={`flex-1 px-2 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : ''}`} />
                                                ) : (
                                                  <span onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className={`font-medium cursor-text text-sm flex-1 ${task.status === 'CONCLUÍDO' ? 'opacity-40 line-through' : (darkMode ? 'text-gray-200' : 'text-gray-800')}`}>{task.title}</span>
                                                )}
                                                <button onClick={() => handleDeleteTask(task.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash size={16} /></button>
                                              </div>
                                              <div className="mt-3 flex items-center gap-2 flex-wrap">
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label || 'Normal'}</span>
                                                {task.due_date && (
                                                  <span className={`flex items-center gap-1 text-[10px] font-medium ${isOverdue(task.due_date) && task.status !== 'CONCLUÍDO' ? 'text-red-500' : 'opacity-50'}`}><CalendarBlank size={12} /> {new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                                                )}
                                              </div>
                                              <div className="mt-3 flex items-center justify-between text-xs opacity-50">
                                                <span>{new Date(task.created_at).toLocaleDateString('pt-BR')}</span>
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>{session.user.email?.[0].toUpperCase()}</div>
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
                  <div className={`flex flex-col items-center justify-center h-full opacity-50`}>
                    <FolderSimple size={48} className="mb-4" />
                    <p>Crie ou selecione um projeto.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}