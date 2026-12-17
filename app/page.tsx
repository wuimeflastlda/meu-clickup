'use client'

import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { 
  House, Plus, SignOut, ListChecks, Bell, ShareNetwork, 
  FolderSimple, Trash, PencilSimple, Kanban, List, CalendarBlank, Flag,
  MagnifyingGlass, Moon, Sun, CheckCircle, Warning, Clock, TrendUp,
  X, ChatCircle, Link as LinkIcon, TextAlignLeft, PaperPlaneTilt, 
  Check, ArrowUUpLeft, ShieldCheck, Users, UserPlus, Timer, Sparkle, FileText,
  ArrowsDownUp, Paperclip, List as MenuIcon
} from 'phosphor-react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts'

const COLUMNS = [
  { id: 'NÃO_INICIADO', title: 'A Fazer' },
  { id: 'EM_PROGRESSO', title: 'Em Progresso' },
  { id: 'SUBMETIDO', title: 'Submetido' },
  { id: 'APROVADO', title: 'Aprovado' },
]

const STATUS_MAP: { [key: string]: { label: string, colorLight: string, colorDark: string, chartColor: string } } = {
  'NÃO_INICIADO': { label: 'A Fazer', colorLight: 'bg-gray-100 text-gray-600 border-gray-200', colorDark: 'bg-gray-800 text-gray-400 border-gray-700', chartColor: '#9CA3AF' },
  'EM_PROGRESSO': { label: 'Em Progresso', colorLight: 'bg-blue-100 text-blue-700 border-blue-200', colorDark: 'bg-blue-900/30 text-blue-300 border-blue-800', chartColor: '#3B82F6' },
  'SUBMETIDO': { label: 'Submetido', colorLight: 'bg-purple-100 text-purple-700 border-purple-200', colorDark: 'bg-purple-900/30 text-purple-300 border-purple-800', chartColor: '#A855F7' },
  'APROVADO': { label: 'Aprovado', colorLight: 'bg-green-100 text-green-700 border-green-200', colorDark: 'bg-green-900/30 text-green-300 border-green-800', chartColor: '#22C55E' },
  'AUDITADO': { label: 'Auditado', colorLight: 'bg-teal-100 text-teal-700 border-teal-200', colorDark: 'bg-teal-900/30 text-teal-300 border-teal-800', chartColor: '#14B8A6' },
  'DEVOLVIDO': { label: 'Devolvido', colorLight: 'bg-red-100 text-red-700 border-red-200', colorDark: 'bg-red-900/30 text-red-300 border-red-800', chartColor: '#EF4444' }
}

const PRIORITIES = [
  { id: 'URGENTE', label: 'Urgente', colorLight: 'bg-red-100 text-red-700 border-red-200', colorDark: 'bg-red-900/30 text-red-300 border-red-800', barColor: 'bg-red-500', chartColor: '#EF4444', weight: 4 },
  { id: 'ALTA', label: 'Alta', colorLight: 'bg-orange-100 text-orange-700 border-orange-200', colorDark: 'bg-orange-900/30 text-orange-300 border-orange-800', barColor: 'bg-orange-500', chartColor: '#F97316', weight: 3 },
  { id: 'NORMAL', label: 'Normal', colorLight: 'bg-blue-100 text-blue-700 border-blue-200', colorDark: 'bg-blue-900/30 text-blue-300 border-blue-800', barColor: 'bg-blue-500', chartColor: '#3B82F6', weight: 2 },
  { id: 'BAIXA', label: 'Baixa', colorLight: 'bg-gray-100 text-gray-600 border-gray-200', colorDark: 'bg-gray-700 text-gray-300 border-gray-600', barColor: 'bg-gray-400', chartColor: '#9CA3AF', weight: 1 }
]

export default function Home() {
  const [session, setSession] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  
  const [workspaceId, setWorkspaceId] = useState<number | null>(null)
  const [workspaceName, setWorkspaceName] = useState('')
  const [userRole, setUserRole] = useState<string>('MEMBER')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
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
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban')
  const [filterPriority, setFilterPriority] = useState<string>('TODAS')
  const [filterStatus, setFilterStatus] = useState<string>('TODOS')
  const [filterDate, setFilterDate] = useState<string>('TODAS')
  const [sortBy, setSortBy] = useState<string>('created_at_desc')
  const [searchQuery, setSearchQuery] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'project'>('dashboard')

  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [taskDescription, setTaskDescription] = useState('')
  const [taskCriteria, setTaskCriteria] = useState('')
  const [taskEvidence, setTaskEvidence] = useState('')
  const [returnReason, setReturnReason] = useState('')
  const [showReturnInput, setShowReturnInput] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [activities, setActivities] = useState<any[]>([])

  const [activeTab, setActiveTab] = useState<'tasks' | 'team'>('tasks')
  const [teams, setTeams] = useState<any[]>([])
  const [activeTeam, setActiveTeam] = useState<any>(null)
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [shifts, setShifts] = useState<any[]>([])
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [newShiftName, setNewShiftName] = useState('')
  const [newShiftStart, setNewShiftStart] = useState('')
  const [newShiftEnd, setNewShiftEnd] = useState('')
  const [isCreatingTeam, setIsCreatingTeam] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [isCreatingShift, setIsCreatingShift] = useState(false)
  const [isAddingMember, setIsAddingMember] = useState(false)

  const [showAIModal, setShowAIModal] = useState(false)
  const [aiText, setAiText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  
  const [uploading, setUploading] = useState(false)
  const [attachments, setAttachments] = useState<any[]>([])

  const [editingProjectId, setEditingProjectId] = useState<number | null>(null)
  const [editingProjectName, setEditingProjectName] = useState('')

  const [projectMembers, setProjectMembers] = useState<any[]>([])
  const [newProjectMemberId, setNewProjectMemberId] = useState('')
  const [isAssigningMember, setIsAssigningMember] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) {
      supabase.from('workspace_members')
        .select('workspace_id, role, workspaces(name)')
        .eq('user_id', session.user.id)
        .limit(1)
        .single()
        .then(({ data }) => {
          if (data) {
            setWorkspaceId(data.workspace_id)
            setUserRole(data.role)
            // @ts-ignore
            setWorkspaceName(data.workspaces?.name || 'Workspace')
          }
        })
    }
  }, [session])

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

  useEffect(() => { if (session && workspaceId) fetchProjects() }, [session, workspaceId])
  useEffect(() => {
    if (activeProject) {
      fetchTasks(activeProject.id)
      fetchTeams(activeProject.id)
      fetchProjectMembers(activeProject.id)
      setActiveTab('tasks')
    } else {
      setTasks([])
    }
  }, [activeProject])
  useEffect(() => { if (session && workspaceId) fetchAllTasks() }, [session, tasks, workspaceId])
  useEffect(() => {
    if (activeTeam) {
      fetchTeamMembers(activeTeam.id)
      fetchShifts(activeTeam.id)
    }
  }, [activeTeam])
  useEffect(() => {
    if (selectedTask) {
      setTaskDescription(selectedTask.description || '')
      setTaskCriteria(selectedTask.acceptance_criteria || '')
      setTaskEvidence(selectedTask.evidence_url || '')
      setReturnReason(selectedTask.return_reason || '')
      setShowReturnInput(false)
      fetchComments(selectedTask.id)
      fetchActivities(selectedTask.id)
      fetchAttachments(selectedTask.id)
    }
  }, [selectedTask])
  useEffect(() => { if (session && workspaceId) fetchNotifications() }, [session, tasks, workspaceId])

  async function fetchProjects() {
    const { data } = await supabase.from('projects').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: true })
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
    const { data } = await supabase.from('tasks').select('*').eq('workspace_id', workspaceId)
    if (data) setAllTasks(data)
  }
  async function fetchComments(taskId: number) {
    const { data } = await supabase.from('comments').select('*').eq('task_id', taskId).order('created_at', { ascending: true })
    if (data) setComments(data)
  }
  async function fetchActivities(taskId: number) {
    const { data } = await supabase.from('activities').select('*').eq('task_id', taskId).order('created_at', { ascending: false })
    if (data) setActivities(data)
  }
  async function fetchAttachments(taskId: number) {
    const { data } = await supabase.from('attachments').select('*').eq('task_id', taskId).order('created_at', { ascending: false })
    if (data) setAttachments(data)
  }
  async function fetchTeams(projectId: number) {
    const { data } = await supabase.from('teams').select('*').eq('project_id', projectId)
    if (data) {
      setTeams(data)
      if (data.length > 0 && !activeTeam) setActiveTeam(data[0])
    }
  }
  async function fetchTeamMembers(teamId: number) {
    const { data } = await supabase.from('team_members').select('*').eq('team_id', teamId)
    if (data) setTeamMembers(data)
  }
  async function fetchShifts(teamId: number) {
    const { data } = await supabase.from('shifts').select('*').eq('team_id', teamId).order('start_time', { ascending: true })
    if (data) setShifts(data)
  }
  async function fetchNotifications() {
    const { data } = await supabase.from('notifications').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false })
    if (data) setNotifications(data)
  }
  async function fetchProjectMembers(projectId: number) {
    const { data } = await supabase.from('project_members').select('*').eq('project_id', projectId)
    if (data) setProjectMembers(data)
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
    setTasks([]); setProjects([]); setActiveProject(null); setAllTasks([]); setSelectedTask(null); setNotifications([]); setActivities([]); setAttachments([]); setProjectMembers([])
  }
  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault()
    if (!newProjectName.trim() || !session) return
    if (!workspaceId) {
      alert('Workspace ainda não carregado. Tente novamente em alguns segundos.')
      return
    }
    const { data, error } = await supabase.from('projects').insert([{ 
      name: newProjectName, user_id: session.user.id, workspace_id: workspaceId 
    }]).select()
    if (error) alert('Erro: ' + error.message)
    else if (data) {
      setNewProjectName(''); setIsCreatingProject(false); await fetchProjects(); setActiveProject(data[0]); setActiveScreen('project')
    }
  }
  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault()
    if (!newTaskTitle.trim() || !session || !activeProject || !workspaceId) return
    const { data, error } = await supabase.from('tasks').insert([{ 
      title: newTaskTitle, user_id: session.user.id, project_id: activeProject.id, status: 'NÃO_INICIADO',
      priority: newTaskPriority, due_date: newTaskDueDate || null, workspace_id: workspaceId
    }]).select()
    if (error) alert('Erro: ' + error.message)
    else if (data) {
      await logActivity(data[0].id, 'Tarefa criada')
      setNewTaskTitle(''); setNewTaskPriority('NORMAL'); setNewTaskDueDate('');
      fetchTasks(activeProject.id) 
    }
  }

  async function createNotification(userId: string, taskId: number, title: string, message: string) {
    if (userId === session.user.id) return
    await supabase.from('notifications').insert([{ user_id: userId, task_id: taskId, title, message, workspace_id: workspaceId }])
  }
  async function logActivity(taskId: number, action: string) {
    await supabase.from('activities').insert([{ task_id: taskId, user_id: session.user.id, action, workspace_id: workspaceId }])
  }

  // NOVO: Enviar e-mail de notificação
  async function sendEmailNotification(toEmail: string, taskTitle: string, action: string) {
    if (!toEmail) return
    const subject = `Tarefa "${taskTitle}" - ${action}`
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">Notificação de Tarefa</h2>
        <p>A tarefa <strong>"${taskTitle}"</strong> foi <strong>${action}</strong>.</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/" style="background: #7c3aed; color: white; padding: 10px 20px; text-decoration: none; border-radius: 8px; display: inline-block;">Ver no App</a></p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">Este é um e-mail automático do seu sistema de gestão de tarefas.</p>
      </div>
    `
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: toEmail, subject, html })
      })
    } catch (err) {
      console.error('Erro ao enviar e-mail:', err)
    }
  }

  async function handleStatusChange(taskId: number, newStatus: string, extraData?: any) {
    const updateData: any = { status: newStatus, ...extraData }
    if (newStatus === 'DEVOLVIDO') {
      if (!returnReason.trim()) { alert('Por favor, escreva o motivo da devolução.'); return }
      updateData.return_reason = returnReason
    }
    if (newStatus === 'SUBMETIDO') { updateData.evidence_url = taskEvidence }
    const { error } = await supabase.from('tasks').update(updateData).eq('id', taskId)
    if (error) return alert('Erro ao atualizar status: ' + error.message)
    
    const statusLabel = STATUS_MAP[newStatus]?.label || newStatus
    await logActivity(taskId, `Mudou o status para "${statusLabel}"`)

    const task = tasks.find(t => t.id === taskId)
    if (task) {
      if (newStatus === 'SUBMETIDO') {
        await createNotification(task.user_id, taskId, 'Tarefa Submetida', `A tarefa "${task.title}" foi submetida para aprovação.`)
      } else if (newStatus === 'APROVADO') {
        await createNotification(task.user_id, taskId, 'Tarefa Aprovada', `A tarefa "${task.title}" foi aprovada!`)
      } else if (newStatus === 'DEVOLVIDO') {
        await createNotification(task.user_id, taskId, 'Tarefa Devolvida', `A tarefa "${task.title}" foi devolvida. Motivo: ${returnReason}`)
      }

      // NOVO: Enviar e-mail de notificação
      const { data: userEmail } = await supabase.rpc('get_user_email_by_id', { check_user_id: task.user_id })
      if (userEmail) {
        if (newStatus === 'SUBMETIDO') {
          await sendEmailNotification(userEmail, task.title, 'submetida para aprovação')
        } else if (newStatus === 'APROVADO') {
          await sendEmailNotification(userEmail, task.title, 'aprovada')
        } else if (newStatus === 'DEVOLVIDO') {
          await sendEmailNotification(userEmail, task.title, `devolvida. Motivo: ${returnReason}`)
        }
      }
    }

    fetchTasks(activeProject.id)
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask({ ...selectedTask, ...updateData })
      fetchActivities(taskId)
    }
    setReturnReason(''); setShowReturnInput(false)
  }

  async function toggleTask(taskId: number, currentStatus: string) {
    const newStatus = currentStatus === 'APROVADO' ? 'NÃO_INICIADO' : 'APROVADO'
    await handleStatusChange(taskId, newStatus)
  }
  async function handleDeleteTask(taskId: number) {
    if (!confirm('Excluir esta tarefa?')) return
    await supabase.from('tasks').delete().eq('id', taskId)
    fetchTasks(activeProject.id)
    if (selectedTask && selectedTask.id === taskId) setSelectedTask(null)
  }
  async function handleUpdateTaskTitle(taskId: number) {
    if (!editingTaskTitle.trim()) { setEditingTaskId(null); return }
    await supabase.from('tasks').update({ title: editingTaskTitle }).eq('id', taskId)
    await logActivity(taskId, `Alterou o título para "${editingTaskTitle}"`)
    setEditingTaskId(null)
    fetchTasks(activeProject.id)
    if (selectedTask && selectedTask.id === taskId) { setSelectedTask({ ...selectedTask, title: editingTaskTitle }) }
  }
  async function handleDragEnd(result: any) {
    if (!result.destination) return
    const { draggableId, destination } = result
    const newStatus = destination.droppableId
    if (newStatus === 'DEVOLVIDO') {
      setSelectedTask(tasks.find(t => t.id.toString() === draggableId))
      setShowReturnInput(true)
      return
    }
    await handleStatusChange(Number(draggableId), newStatus)
  }
  async function handleSaveDescription() {
    if (!selectedTask) return
    await supabase.from('tasks').update({ description: taskDescription, acceptance_criteria: taskCriteria }).eq('id', selectedTask.id)
    await logActivity(selectedTask.id, 'Atualizou a descrição ou critérios')
    fetchTasks(activeProject.id)
    setSelectedTask({ ...selectedTask, description: taskDescription, acceptance_criteria: taskCriteria })
  }
  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault()
    if (!newComment.trim() || !selectedTask || !session || !workspaceId) return
    const { error } = await supabase.from('comments').insert([{ 
      task_id: selectedTask.id, user_id: session.user.id, content: newComment, workspace_id: workspaceId
    }])
    if (error) alert('Erro ao comentar: ' + error.message)
    else { 
      await logActivity(selectedTask.id, 'Adicionou um comentário')
      setNewComment(''); fetchComments(selectedTask.id); fetchActivities(selectedTask.id)
    }
  }
  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault()
    if (!newTeamName.trim() || !activeProject || !workspaceId) return
    const { data, error } = await supabase.from('teams').insert([{ name: newTeamName, project_id: activeProject.id, workspace_id: workspaceId }]).select()
    if (error) alert('Erro: ' + error.message)
    else if (data) { setNewTeamName(''); setIsCreatingTeam(false); fetchTeams(activeProject.id); setActiveTeam(data[0]) }
  }
  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault()
    if (!newMemberEmail.trim() || !activeTeam || !workspaceId) {
      alert('Workspace não carregado. Tente novamente.')
      return
    }
    const res = await fetch('/api/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newMemberEmail, workspaceId })
    })
    const data = await res.json()
    if (!res.ok) alert('Erro ao convidar: ' + data.error)
    else { alert('Convite enviado para ' + newMemberEmail + '!'); setNewMemberEmail(''); setIsAddingMember(false) }
  }
  async function handleCreateShift(e: React.FormEvent) {
    e.preventDefault()
    if (!newShiftName.trim() || !activeTeam || !newShiftStart || !newShiftEnd || !workspaceId) return
    const { error } = await supabase.from('shifts').insert([{ team_id: activeTeam.id, name: newShiftName, start_time: newShiftStart, end_time: newShiftEnd, workspace_id: workspaceId }])
    if (error) alert('Erro: ' + error.message)
    else { setNewShiftName(''); setNewShiftStart(''); setNewShiftEnd(''); setIsCreatingShift(false); fetchShifts(activeTeam.id) }
  }

  async function handleGenerateTasks() {
    if (!aiText.trim() || !activeProject || !workspaceId) return
    setIsGenerating(true)
    try {
      const res = await fetch('/api/generate-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: aiText })
      })
      const data = await res.json()
      if (data.tasks && Array.isArray(data.tasks)) {
        const newTasks = data.tasks.map((t: any) => ({
          title: t.title, priority: t.priority || 'NORMAL', due_date: t.due_date || null,
          status: 'NÃO_INICIADO', user_id: session.user.id, project_id: activeProject.id, workspace_id: workspaceId
        }))
        const { data: inserted, error } = await supabase.from('tasks').insert(newTasks).select()
        if (error) throw error
        if (inserted) {
          for (const t of inserted) {
            await logActivity(t.id, 'Tarefa criada via IA')
          }
        }
        alert(`${newTasks.length} tarefas geradas com sucesso!`)
        setShowAIModal(false); setAiText(''); fetchTasks(activeProject.id)
      } else {
        alert('A IA não conseguiu extrair tarefas do texto.')
      }
    } catch (err) {
      console.error(err); alert('Erro ao gerar tarefas. Verifique a chave da API.')
    } finally { setIsGenerating(false) }
  }

  function handlePrintReport() { window.open('/relatorio', '_blank') }

  async function markAsRead(notifId: number) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', notifId)
    fetchNotifications()
  }
  async function markAllAsRead() {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', session.user.id).eq('is_read', false)
    fetchNotifications()
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0 || !selectedTask || !workspaceId) return
    const file = e.target.files[0]
    setUploading(true)

    const fileExt = file.name.split('.').pop()
    const fileName = `${selectedTask.id}-${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage.from('task-attachments').upload(filePath, file)
    if (uploadError) { alert('Erro no upload: ' + uploadError.message); setUploading(false); return }

    const { data: urlData } = supabase.storage.from('task-attachments').getPublicUrl(filePath)

    const { error: dbError } = await supabase.from('attachments').insert([{
      task_id: selectedTask.id,
      user_id: session.user.id,
      file_name: file.name,
      file_url: urlData.publicUrl,
      workspace_id: workspaceId
    }])

    if (dbError) alert('Erro ao guardar anexo: ' + dbError.message)
    else {
      await logActivity(selectedTask.id, `Anexou o ficheiro "${file.name}"`)
      fetchAttachments(selectedTask.id)
    }
    setUploading(false)
  }

  async function handleDeleteAttachment(attachmentId: number, fileUrl: string) {
    if (!confirm('Excluir este anexo?')) return
    const filePath = fileUrl.split('/').pop()
    if (filePath) await supabase.storage.from('task-attachments').remove([filePath])
    await supabase.from('attachments').delete().eq('id', attachmentId)
    fetchAttachments(selectedTask!.id)
  }

  async function handleUpdateProjectName(projectId: number) {
    if (!editingProjectName.trim()) { setEditingProjectId(null); return }
    const { error } = await supabase.from('projects').update({ name: editingProjectName }).eq('id', projectId)
    if (error) alert('Erro: ' + error.message)
    else {
      setEditingProjectId(null)
      fetchProjects()
      if (activeProject?.id === projectId) setActiveProject({ ...activeProject, name: editingProjectName })
    }
  }

  async function handleDeleteProject(projectId: number) {
    if (!confirm('Excluir este projeto? Todas as tarefas serão perdidas.')) return
    const { error } = await supabase.from('projects').delete().eq('id', projectId)
    if (error) alert('Erro: ' + error.message)
    else {
      fetchProjects()
      if (activeProject?.id === projectId) {
        setActiveProject(null)
        setActiveScreen('dashboard')
      }
    }
  }

  async function handleAssignProjectMember(e: React.FormEvent) {
    e.preventDefault()
    if (!newProjectMemberId.trim() || !activeProject) return
    
    const { data: userId, error: rpcError } = await supabase.rpc('get_user_id_by_email', { check_email: newProjectMemberId.trim() })
    if (rpcError || !userId) {
      alert('Utilizador não encontrado. Verifique o e-mail.')
      return
    }
    
    const { error } = await supabase.from('project_members').insert([{
      project_id: activeProject.id,
      user_id: userId,
      role: 'MEMBER'
    }])
    
    if (error) {
      if (error.code === '23505') alert('Este utilizador já está atribuído a este projeto.')
      else alert('Erro: ' + error.message)
    } else {
      alert('Membro atribuído ao projeto!')
      setNewProjectMemberId('')
      setIsAssigningMember(false)
      fetchProjectMembers(activeProject.id)
    }
  }

  function getPriorityStyle(priority: string) {
    const p = PRIORITIES.find(p => p.id === priority) || PRIORITIES[2]
    return darkMode ? p.colorDark : p.colorLight
  }
  function getStatusStyle(status: string) {
    const s = STATUS_MAP[status] || STATUS_MAP['NÃO_INICIADO']
    return darkMode ? s.colorDark : s.colorLight
  }
  function isOverdue(dueDate: string) {
    if (!dueDate) return false
    return new Date(dueDate) < new Date(new Date().toDateString())
  }
  function isToday(dueDate: string) {
    if (!dueDate) return false
    return new Date(dueDate).toDateString() === new Date().toDateString()
  }
  function isThisWeek(dueDate: string) {
    if (!dueDate) return false
    const today = new Date()
    const taskDate = new Date(dueDate)
    const firstDay = new Date(today.setDate(today.getDate() - today.getDay()))
    const lastDay = new Date(today.setDate(today.getDate() - today.getDay() + 6))
    return taskDate >= firstDay && taskDate <= lastDay
  }

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = filterPriority === 'TODAS' || task.priority === filterPriority
    const matchesStatus = filterStatus === 'TODOS' || task.status === filterStatus
    let matchesDate = true
    if (filterDate === 'ATRASADAS') matchesDate = task.due_date ? isOverdue(task.due_date) && task.status !== 'APROVADO' && task.status !== 'AUDITADO' : false
    else if (filterDate === 'HOJE') matchesDate = task.due_date ? isToday(task.due_date) : false
    else if (filterDate === 'ESTA_SEMANA') matchesDate = task.due_date ? isThisWeek(task.due_date) : false
    else if (filterDate === 'SEM_DATA') matchesDate = !task.due_date
    return matchesSearch && matchesPriority && matchesStatus && matchesDate
  }).sort((a, b) => {
    if (sortBy === 'due_date_asc') {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    }
    if (sortBy === 'due_date_desc') {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return new Date(b.due_date).getTime() - new Date(a.due_date).getTime()
    }
    if (sortBy === 'priority') {
      const pa = PRIORITIES.find(p => p.id === a.priority)?.weight || 0
      const pb = PRIORITIES.find(p => p.id === b.priority)?.weight || 0
      return pb - pa
    }
    if (sortBy === 'created_at_asc') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    if (sortBy === 'created_at_desc') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    return 0
  })

  const totalTasks = allTasks.length
  const completedTasks = allTasks.filter(t => t.status === 'APROVADO' || t.status === 'AUDITADO').length
  const inProgressTasks = allTasks.filter(t => t.status === 'EM_PROGRESSO' || t.status === 'SUBMETIDO').length
  const overdueTasks = allTasks.filter(t => t.due_date && isOverdue(t.due_date) && t.status !== 'APROVADO' && t.status !== 'AUDITADO').length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const statusData = [
    { name: 'A Fazer', value: allTasks.filter(t => t.status === 'NÃO_INICIADO').length, color: STATUS_MAP['NÃO_INICIADO'].chartColor },
    { name: 'Em Progresso', value: allTasks.filter(t => t.status === 'EM_PROGRESSO').length, color: STATUS_MAP['EM_PROGRESSO'].chartColor },
    { name: 'Submetido', value: allTasks.filter(t => t.status === 'SUBMETIDO').length, color: STATUS_MAP['SUBMETIDO'].chartColor },
    { name: 'Aprovado', value: allTasks.filter(t => t.status === 'APROVADO' || t.status === 'AUDITADO').length, color: STATUS_MAP['APROVADO'].chartColor },
    { name: 'Devolvido', value: allTasks.filter(t => t.status === 'DEVOLVIDO').length, color: STATUS_MAP['DEVOLVIDO'].chartColor },
  ]

  const priorityData = PRIORITIES.map(p => ({
    name: p.label,
    value: allTasks.filter(t => t.priority === p.id && t.status !== 'APROVADO' && t.status !== 'AUDITADO').length,
    color: p.chartColor
  })).filter(d => d.value > 0)

  const upcomingTasks = allTasks.filter(t => t.due_date && t.status !== 'APROVADO' && t.status !== 'AUDITADO' && new Date(t.due_date) >= new Date(new Date().toDateString())).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()).slice(0, 5)

  if (!session) {
    return (
      <div className={`min-h-screen flex items-center justify-center app-background ${darkMode ? 'dark' : ''}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="glass-panel p-8 rounded-2xl w-full max-w-md">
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
      
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 flex flex-col h-full shrink-0 glass-panel border-r-0 transform transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-5 flex items-center gap-3 border-b border-gray-200/20">
          <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-purple-500/20">W</div>
          <div className="font-semibold truncate">{workspaceName || 'A carregar...'}</div>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden ml-auto opacity-60 hover:opacity-100"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <button onClick={() => { setActiveScreen('dashboard'); setSelectedTask(null); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2 transition-all ${activeScreen === 'dashboard' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 font-medium' : 'hover:bg-gray-100/50 dark:hover:bg-gray-800/50'}`}>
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
              <div key={proj.id} className="group relative">
                {editingProjectId === proj.id ? (
                  <input
                    type="text"
                    autoFocus
                    value={editingProjectName}
                    onChange={(e) => setEditingProjectName(e.target.value)}
                    onBlur={() => handleUpdateProjectName(proj.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateProjectName(proj.id); if (e.key === 'Escape') setEditingProjectId(null) }}
                    className={`w-full text-xs px-3 py-2 rounded-lg border focus:outline-none focus:border-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`}
                  />
                ) : (
                  <button
                    onClick={() => { setActiveProject(proj); setActiveScreen('project'); setSelectedTask(null); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${activeScreen === 'project' && activeProject?.id === proj.id ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 font-medium' : 'hover:bg-gray-100/50 dark:hover:bg-gray-800/50'}`}
                  >
                    <FolderSimple size={18} weight={activeScreen === 'project' && activeProject?.id === proj.id ? "fill" : "regular"} />
                    <span className="truncate flex-1 text-left">{proj.name}</span>
                  </button>
                )}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-1">
                  <button onClick={(e) => { e.stopPropagation(); setEditingProjectId(proj.id); setEditingProjectName(proj.name) }} className="p-1 rounded hover:bg-purple-100 dark:hover:bg-purple-900/30 text-gray-400 hover:text-purple-600"><PencilSimple size={14} /></button>
                  <button onClick={(e) => { e.stopPropagation(); handleDeleteProject(proj.id) }} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500"><Trash size={14} /></button>
                </div>
              </div>
            ))}
          </div>

          {(userRole === 'OWNER' || userRole === 'ADMIN') && (
            <div className="mt-6 pt-4 border-t border-gray-200/20">
              <button onClick={() => window.open('/admin', '_blank')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition text-xs font-medium">
                <ShieldCheck size={18} /> Painel de Admin
              </button>
            </div>
          )}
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

      <main className="flex-1 flex flex-col h-full relative z-0 min-w-0">
        <header className={`h-16 border-b flex items-center justify-between px-4 md:px-8 shrink-0 glass-panel border-t-0 border-l-0 border-r-0 rounded-none`}>
          <div className="flex items-center gap-2 text-sm opacity-70">
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-2 rounded-full hover:bg-gray-100/50 dark:hover:bg-gray-800/50 mr-1">
              <MenuIcon size={20} />
            </button>
            <House size={16} /> <span>/</span>
            <span className="font-medium opacity-100 truncate max-w-[150px] md:max-w-none">{activeScreen === 'dashboard' ? 'Dashboard' : (activeProject ? activeProject.name : 'Projeto')}</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition" title="Alternar tema">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {activeScreen === 'project' && (
              <div className={`hidden sm:flex p-1 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100/50'}`}>
                <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${viewMode === 'list' ? (darkMode ? 'bg-gray-700 text-purple-300 shadow-sm' : 'bg-white shadow-sm text-purple-600') : 'opacity-60 hover:opacity-100'}`}><List size={14} /> Lista</button>
                <button onClick={() => setViewMode('kanban')} className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${viewMode === 'kanban' ? (darkMode ? 'bg-gray-700 text-purple-300 shadow-sm' : 'bg-white shadow-sm text-purple-600') : 'opacity-60 hover:opacity-100'}`}><Kanban size={14} /> Kanban</button>
              </div>
            )}
            
            <div className="relative">
              <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 rounded-full hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition relative">
                <Bell size={20} />
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
                )}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                      <h3 className="font-bold text-sm">Notificações</h3>
                      <button onClick={markAllAsRead} className="text-xs text-purple-600 hover:underline">Marcar todas como lidas</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-6 text-center text-sm text-gray-400">Nenhuma notificação.</p>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} onClick={() => markAsRead(n.id)} className={`p-4 border-b border-gray-50 dark:border-gray-700/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${!n.is_read ? 'bg-purple-50 dark:bg-purple-900/10' : ''}`}>
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{n.title}</span>
                              {!n.is_read && <span className="w-2 h-2 bg-purple-500 rounded-full"></span>}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{n.message}</p>
                            <span className="text-[10px] text-gray-400 mt-1 block">{new Date(n.created_at).toLocaleString('pt-BR')}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button className="hidden sm:flex bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-xl font-medium hover:opacity-80 transition shadow-md items-center gap-2 text-xs"><ShareNetwork size={16} /> Compartilhar</button>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-y-auto flex flex-col relative">
          <AnimatePresence mode="wait">
            {activeScreen === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="max-w-5xl w-full mx-auto">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold mb-1">Olá, {session.user.email?.split('@')[0]} 👋</h1>
                    <p className="opacity-60">Aqui está o resumo do seu trabalho.</p>
                  </div>
                  <button onClick={handlePrintReport} className="bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-xl text-xs font-medium hover:bg-white dark:hover:bg-gray-800 transition flex items-center gap-2 shadow-sm shrink-0">
                    <FileText size={16} /> Gerar Relatório
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: 'Total de Tarefas', value: totalTasks, icon: <ListChecks size={20} />, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
                    { label: 'Aprovadas', value: completedTasks, icon: <CheckCircle size={20} />, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30', sub: `${completionRate}% do total` },
                    { label: 'Em Progresso', value: inProgressTasks, icon: <Clock size={20} />, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
                    { label: 'Atrasadas', value: overdueTasks, icon: <Warning size={20} />, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', alert: overdueTasks > 0 }
                  ].map((stat, i) => (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={stat.label} className="glass-panel p-6 rounded-2xl">
                      <div className="flex items-center justify-between mb-3"><span className="text-sm font-medium opacity-60">{stat.label}</span><div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>{stat.icon}</div></div>
                      <div className={`text-3xl font-bold ${stat.alert ? 'text-red-500' : ''}`}>{stat.value}</div>
                      {stat.sub && <div className="text-xs mt-1 opacity-50">{stat.sub}</div>}
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><TrendUp size={20} className="text-purple-500" /> Tarefas por Status</h2>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#374151' : '#E5E7EB'} />
                          <XAxis dataKey="name" tick={{ fontSize: 12, fill: darkMode ? '#9CA3AF' : '#6B7280' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 12, fill: darkMode ? '#9CA3AF' : '#6B7280' }} axisLine={false} tickLine={false} allowDecimals={false} />
                          <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1F2937' : '#FFFFFF', borderColor: darkMode ? '#374151' : '#E5E7EB', borderRadius: '8px', color: darkMode ? '#F3F4F6' : '#111827' }} cursor={{ fill: darkMode ? '#374151' : '#F3F4F6' }} />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {statusData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><Flag size={20} className="text-purple-500" /> Tarefas por Prioridade (Pendentes)</h2>
                    <div className="h-64 w-full">
                      {priorityData.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-sm opacity-50">Nenhuma tarefa pendente.</div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={priorityData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                              {priorityData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1F2937' : '#FFFFFF', borderColor: darkMode ? '#374151' : '#E5E7EB', borderRadius: '8px', color: darkMode ? '#F3F4F6' : '#111827' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" formatter={(value) => <span style={{ color: darkMode ? '#9CA3AF' : '#4B5563', fontSize: '12px' }}>{value}</span>} />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><TrendUp size={20} className="text-purple-500" /> Progresso Geral</h2>
                    <div className={`w-full rounded-full h-3 mb-2 overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200/50'}`}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }} transition={{ duration: 1, delay: 0.5 }} className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"></motion.div>
                    </div>
                    <p className="text-sm opacity-60">{completedTasks} de {totalTasks} tarefas aprovadas ({completionRate}%)</p>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }} className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><CalendarBlank size={20} className="text-purple-500" /> Próximos Vencimentos</h2>
                    {upcomingTasks.length === 0 ? (<p className="text-sm opacity-50">Nenhuma tarefa com data futura. 🎉</p>) : (
                      <div className="space-y-3">
                        {upcomingTasks.map(task => (
                          <div key={task.id} className={`flex items-center justify-between p-3 rounded-xl border ${darkMode ? 'bg-gray-800/30 border-gray-700/50' : 'bg-white/40 border-gray-100'}`}>
                            <div className="flex items-center gap-3 overflow-hidden"><span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border shrink-0 ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label}</span><span className="text-sm truncate opacity-80">{task.title}</span></div>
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
                      <h1 className="text-xl md:text-2xl font-bold flex items-center gap-3"><div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl"><ListChecks size={24} className="text-purple-600 dark:text-purple-400" /></div>{activeProject.name}</h1>
                    </div>
                    
                    <div className="flex items-center justify-between mb-6 border-b border-gray-200/20 pb-2">
                      <div className="flex items-center gap-4">
                        <button onClick={() => setActiveTab('tasks')} className={`text-sm font-medium pb-1 border-b-2 transition-all ${activeTab === 'tasks' ? 'border-purple-500 text-purple-600 dark:text-purple-300' : 'border-transparent opacity-60 hover:opacity-100'}`}>Tarefas</button>
                        <button onClick={() => setActiveTab('team')} className={`text-sm font-medium pb-1 border-b-2 transition-all ${activeTab === 'team' ? 'border-purple-500 text-purple-600 dark:text-purple-300' : 'border-transparent opacity-60 hover:opacity-100'}`}>Equipe</button>
                      </div>
                      <button onClick={() => setShowAIModal(true)} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-xl text-xs font-medium hover:opacity-90 transition shadow-md flex items-center gap-2">
                        <Sparkle size={16} weight="fill" /> Criar com IA
                      </button>
                    </div>

                    {activeTab === 'tasks' && (
                      <>
                        <form onSubmit={handleAddTask} className={`mb-6 flex flex-wrap gap-3 shrink-0 p-3 rounded-2xl border ${darkMode ? 'bg-gray-800/30 border-gray-700/50' : 'bg-white/40 border-gray-100'}`}>
                          <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="O que precisa ser feito?" className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-purple-500 outline-none transition-all ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/70 border-gray-200'}`} />
                          <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)} className={`px-3 py-2.5 rounded-xl border focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/70 border-gray-200'}`}>{PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
                          <input type="date" value={newTaskDueDate} onChange={(e) => setNewTaskDueDate(e.target.value)} className={`px-3 py-2.5 rounded-xl border focus:ring-2 focus:ring-purple-500 outline-none text-sm font-medium ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/70 border-gray-200'}`} />
                          <button type="submit" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-5 py-2.5 rounded-xl font-medium hover:opacity-90 transition shadow-lg shadow-purple-500/20 flex items-center gap-2"><Plus size={18} weight="bold" /> Adicionar</button>
                        </form>

                        <div className={`mb-4 flex flex-wrap items-center gap-3 shrink-0 p-3 rounded-2xl border ${darkMode ? 'bg-gray-800/30 border-gray-700/50' : 'bg-white/40 border-gray-100'}`}>
                          <div className={`flex items-center gap-2 px-3 py-2 border rounded-xl flex-1 min-w-[200px] max-w-md transition-all focus-within:ring-2 focus-within:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white/50 border-gray-200'}`}>
                            <MagnifyingGlass size={16} className="opacity-40" />
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar tarefas..." className={`flex-1 outline-none text-sm bg-transparent ${darkMode ? 'text-white placeholder-gray-500' : ''}`} />
                          </div>
                          
                          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`}>
                            <option value="TODOS">Todos os Status</option>
                            {Object.entries(STATUS_MAP).map(([key, value]) => (<option key={key} value={key}>{value.label}</option>))}
                          </select>

                          <select value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`}>
                            <option value="TODAS">Todas as Datas</option>
                            <option value="ATRASADAS">Atrasadas</option>
                            <option value="HOJE">Hoje</option>
                            <option value="ESTA_SEMANA">Esta Semana</option>
                            <option value="SEM_DATA">Sem Data</option>
                          </select>

                          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`}>
                            <option value="TODAS">Todas as Prioridades</option>
                            {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                          </select>

                          <div className="flex items-center gap-1.5 px-3 py-2 border rounded-xl bg-gray-50/50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700">
                            <ArrowsDownUp size={16} className="opacity-50" />
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={`text-xs font-medium bg-transparent outline-none ${darkMode ? 'text-white' : 'text-gray-700'}`}>
                              <option value="created_at_desc">Mais Recentes</option>
                              <option value="created_at_asc">Mais Antigas</option>
                              <option value="due_date_asc">Vencimento (Asc)</option>
                              <option value="due_date_desc">Vencimento (Desc)</option>
                              <option value="priority">Prioridade</option>
                            </select>
                          </div>
                        </div>

                        {viewMode === 'list' && (
                          <div className={`border rounded-2xl overflow-hidden shadow-sm flex-1 glass-panel overflow-x-auto`}>
                            <table className="w-full text-left border-collapse min-w-[600px]">
                              <thead className={`border-b text-xs uppercase tracking-wider ${darkMode ? 'bg-gray-900/40 border-gray-700/50 text-gray-400' : 'bg-gray-50/50 text-gray-500'}`}>
                                <tr><th className="p-4 font-semibold w-1/3">Tarefa</th><th className="p-4 font-semibold">Status</th><th className="p-4 font-semibold">Prioridade</th><th className="p-4 font-semibold">Vencimento</th><th className="p-4 font-semibold w-20 text-center">Ações</th></tr>
                              </thead>
                              <tbody className={`divide-y ${darkMode ? 'divide-gray-700/50' : 'divide-gray-100'}`}>
                                <AnimatePresence>
                                {filteredTasks.length === 0 ? (<tr><td colSpan={5} className={`p-12 text-center opacity-50`}>Nenhuma tarefa encontrada com estes filtros.</td></tr>) : (
                                  filteredTasks.map((task) => (
                                    <motion.tr key={task.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className={`group transition cursor-pointer ${darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-white/40'}`} onClick={() => setSelectedTask(task)}>
                                      <td className="p-4 flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                                        <input type="checkbox" checked={task.status === 'APROVADO'} onChange={() => toggleTask(task.id, task.status)} className="w-4 h-4 rounded border-gray-300 text-purple-600 cursor-pointer focus:ring-purple-500" />
                                        {editingTaskId === task.id ? (
                                          <input type="text" autoFocus value={editingTaskTitle} onChange={(e) => setEditingTaskTitle(e.target.value)} onBlur={() => handleUpdateTaskTitle(task.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateTaskTitle(task.id); if (e.key === 'Escape') setEditingTaskId(null) }} className={`flex-1 px-2 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : ''}`} />
                                        ) : (
                                          <span onClick={() => { setEditingTaskId(task.id); setEditingTaskTitle(task.title) }} className={`font-medium cursor-text flex-1 text-sm ${task.status === 'APROVADO' ? 'opacity-40 line-through' : (darkMode ? 'text-gray-200 group-hover:text-purple-400' : 'text-gray-800 group-hover:text-purple-600')}`}>{task.title}</span>
                                        )}
                                      </td>
                                      <td className="p-4"><span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getStatusStyle(task.status)}`}>{STATUS_MAP[task.status]?.label || task.status}</span></td>
                                      <td className="p-4"><span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label || 'Normal'}</span></td>
                                      <td className="p-4 text-xs">{task.due_date ? (<span className={`flex items-center gap-1.5 ${isOverdue(task.due_date) && task.status !== 'APROVADO' ? 'text-red-500 font-semibold' : (darkMode ? 'text-gray-400' : 'text-gray-500')}`}><CalendarBlank size={14} /> {new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>) : <span className="opacity-30">—</span>}</td>
                                      <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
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
                            <div className="flex gap-4 md:gap-6 overflow-x-auto h-full items-start pb-4">
                              {COLUMNS.map(col => {
                                const columnTasks = filteredTasks.filter(t => t.status === col.id)
                                return (
                                  <div key={col.id} className={`rounded-2xl border w-72 md:w-80 shrink-0 flex flex-col max-h-full glass-panel ${darkMode ? 'border-gray-700/50' : 'border-gray-200/50'}`}>
                                    <div className={`p-4 border-b font-semibold flex justify-between items-center rounded-t-2xl ${getStatusStyle(col.id)}`}><span>{col.title}</span><span className="bg-white/30 dark:bg-black/30 px-2 py-0.5 rounded-lg text-xs">{columnTasks.length}</span></div>
                                    <Droppable droppableId={col.id}>
                                      {(provided, snapshot) => (
                                        <div ref={provided.innerRef} {...provided.droppableProps} className={`p-3 flex-1 overflow-y-auto min-h-[150px] transition-colors rounded-b-2xl ${snapshot.isDraggingOver ? (darkMode ? 'bg-purple-900/10' : 'bg-purple-50/50') : ''}`}>
                                          {columnTasks.map((task, index) => (
                                            <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                                              {(provided, snapshot) => (
                                                <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} onClick={() => setSelectedTask(task)} className={`p-4 rounded-xl border shadow-sm mb-3 group cursor-pointer ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80'} ${snapshot.isDragging ? 'shadow-xl ring-2 ring-purple-500 rotate-2 scale-105' : (darkMode ? 'hover:border-gray-600' : 'hover:border-gray-300')} transition-all`}>
                                                  <div className="flex justify-between items-start gap-2">
                                                    {editingTaskId === task.id ? (
                                                      <input type="text" autoFocus value={editingTaskTitle} onChange={(e) => setEditingTaskTitle(e.target.value)} onBlur={() => handleUpdateTaskTitle(task.id)} onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateTaskTitle(task.id); if (e.key === 'Escape') setEditingTaskId(null) }} className={`flex-1 px-2 py-1 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm ${darkMode ? 'bg-gray-900 border-gray-600 text-white' : ''}`} onClick={(e) => e.stopPropagation()} />
                                                    ) : (
                                                      <span className={`font-medium text-sm flex-1 ${task.status === 'APROVADO' ? 'opacity-40 line-through' : (darkMode ? 'text-gray-200' : 'text-gray-800')}`}>{task.title}</span>
                                                    )}
                                                    <button onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash size={16} /></button>
                                                  </div>
                                                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${getPriorityStyle(task.priority)}`}>{PRIORITIES.find(p => p.id === task.priority)?.label || 'Normal'}</span>
                                                    {task.due_date && (<span className={`flex items-center gap-1 text-[10px] font-medium ${isOverdue(task.due_date) && task.status !== 'APROVADO' ? 'text-red-500' : 'opacity-50'}`}><CalendarBlank size={12} /> {new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>)}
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
                    )}

                    {activeTab === 'team' && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="space-y-6">
                            <div className="glass-panel p-6 rounded-2xl">
                              <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2"><Users size={20} className="text-purple-500" /> Equipe</h2>
                                <button onClick={() => setIsCreatingTeam(true)} className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 px-3 py-1.5 rounded-lg hover:bg-purple-200 transition flex items-center gap-1"><Plus size={14}/> Nova Equipe</button>
                              </div>
                              {isCreatingTeam && (
                                <form onSubmit={handleCreateTeam} className="mb-4 flex gap-2">
                                  <input type="text" autoFocus placeholder="Nome da equipe..." value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} className={`flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
                                  <button type="submit" className="bg-purple-600 text-white px-3 py-2 rounded-lg text-sm">Criar</button>
                                </form>
                              )}
                              {teams.length === 0 ? (<p className="text-sm opacity-50 italic">Nenhuma equipe criada.</p>) : (
                                <div className="flex flex-wrap gap-2 mb-4">
                                  {teams.map(t => (<button key={t.id} onClick={() => setActiveTeam(t)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${activeTeam?.id === t.id ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>{t.name}</button>))}
                                </div>
                              )}
                              <div className="mt-6">
                                <div className="flex justify-between items-center mb-3">
                                  <h3 className="text-sm font-bold opacity-80">Membros</h3>
                                  <button onClick={() => setIsAddingMember(true)} className="text-xs text-purple-600 hover:underline flex items-center gap-1"><UserPlus size={14}/> Adicionar</button>
                                </div>
                                {isAddingMember && (
                                  <form onSubmit={handleAddMember} className="mb-3 flex gap-2">
                                    <input type="email" autoFocus placeholder="E-mail do membro..." value={newMemberEmail} onChange={(e) => setNewMemberEmail(e.target.value)} className={`flex-1 px-3 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
                                    <button type="submit" className="bg-purple-600 text-white px-2 py-1.5 rounded-lg text-xs">Add</button>
                                  </form>
                                )}
                                <div className="space-y-2">
                                  {teamMembers.map(m => (
                                    <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                                      <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-[10px] font-bold">{session.user.email?.[0]}</div><span className="text-sm">{session.user.email}</span></div>
                                      <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded">{m.role}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="glass-panel p-6 rounded-2xl">
                              <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2"><UserPlus size={20} className="text-purple-500" /> Membros do Projeto</h2>
                                <button onClick={() => setIsAssigningMember(true)} className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 px-3 py-1.5 rounded-lg hover:bg-purple-200 transition flex items-center gap-1"><Plus size={14}/> Atribuir</button>
                              </div>
                              {isAssigningMember && (
                                <form onSubmit={handleAssignProjectMember} className="mb-4 space-y-2">
                                  <input type="email" autoFocus placeholder="E-mail do utilizador..." value={newProjectMemberId} onChange={(e) => setNewProjectMemberId(e.target.value)} className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
                                  <div className="flex justify-end gap-2">
                                    <button type="button" onClick={() => setIsAssigningMember(false)} className="text-xs px-3 py-1.5 rounded-lg text-gray-500 hover:bg-gray-200">Cancelar</button>
                                    <button type="submit" className="text-xs bg-purple-600 text-white px-3 py-1.5 rounded-lg hover:bg-purple-700">Atribuir</button>
                                  </div>
                                </form>
                              )}
                              <div className="space-y-2">
                                {projectMembers.length === 0 ? (<p className="text-sm opacity-50 italic">Nenhum membro atribuído a este projeto.</p>) : (
                                  projectMembers.map(pm => (
                                    <div key={pm.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                                      <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-[10px] font-bold">U</div><span className="text-xs">{pm.user_id}</span></div>
                                      <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded">{pm.role}</span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="glass-panel p-6 rounded-2xl">
                              <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-bold flex items-center gap-2"><Timer size={20} className="text-purple-500" /> Turnos</h2>
                                <button onClick={() => setIsCreatingShift(true)} className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 px-3 py-1.5 rounded-lg hover:bg-purple-200 transition flex items-center gap-1"><Plus size={14}/> Novo Turno</button>
                              </div>
                              {isCreatingShift && (
                                <form onSubmit={handleCreateShift} className="mb-4 space-y-2">
                                  <input type="text" placeholder="Nome (ex: Manhã)" value={newShiftName} onChange={(e) => setNewShiftName(e.target.value)} className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
                                  <div className="flex gap-2">
                                    <input type="time" value={newShiftStart} onChange={(e) => setNewShiftStart(e.target.value)} className={`flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
                                    <span className="self-center opacity-50">até</span>
                                    <input type="time" value={newShiftEnd} onChange={(e) => setNewShiftEnd(e.target.value)} className={`flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-white/50 border-gray-200'}`} />
                                  </div>
                                  <div className="flex justify-end gap-2 mt-2">
                                    <button type="button" onClick={() => setIsCreatingShift(false)} className="text-xs px-3 py-1.5 rounded-lg text-gray-500 hover:bg-gray-200">Cancelar</button>
                                    <button type="submit" className="text-xs bg-purple-600 text-white px-3 py-1.5 rounded-lg hover:bg-purple-700">Criar Turno</button>
                                  </div>
                                </form>
                              )}
                              {shifts.length === 0 ? (<p className="text-sm opacity-50 italic">Nenhum turno definido.</p>) : (
                                <div className="space-y-3">
                                  {shifts.map(s => (
                                    <div key={s.id} className="p-3 rounded-xl border border-gray-200/50 dark:border-gray-700/50 bg-white/40 dark:bg-gray-800/30 flex justify-between items-center">
                                      <div>
                                        <div className="font-bold text-sm">{s.name}</div>
                                        <div className="text-xs opacity-60">{s.start_time.substring(0,5)} - {s.end_time.substring(0,5)}</div>
                                      </div>
                                      <button className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-3 py-1.5 rounded-lg hover:bg-green-200 transition">Handover</button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </>
                ) : (<div className={`flex flex-col items-center justify-center h-full opacity-50`}><FolderSimple size={48} className="mb-4" /><p>Crie ou selecione um projeto.</p></div>)}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {selectedTask && (
              <motion.div 
                initial={{ x: '100%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '100%', opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className={`absolute top-0 right-0 h-full w-full md:w-[450px] shadow-2xl z-50 flex flex-col glass-panel border-l ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
              >
                <div className="p-6 border-b border-gray-200/20 flex justify-between items-start shrink-0">
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getStatusStyle(selectedTask.status)}`}>{STATUS_MAP[selectedTask.status]?.label || selectedTask.status}</span>
                    </div>
                    <h2 className={`text-xl font-bold ${selectedTask.status === 'APROVADO' ? 'line-through opacity-50' : ''}`}>{selectedTask.title}</h2>
                  </div>
                  <button onClick={() => setSelectedTask(null)} className="p-2 rounded-full hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                  <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-800/30 border-gray-700/50' : 'bg-white/40 border-gray-100'} flex flex-wrap gap-2`}>
                    {selectedTask.status === 'NÃO_INICIADO' && (
                      <button onClick={() => handleStatusChange(selectedTask.id, 'EM_PROGRESSO')} className="flex-1 bg-blue-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-blue-600 transition flex items-center justify-center gap-2"><Clock size={16}/> Iniciar Trabalho</button>
                    )}
                    {selectedTask.status === 'EM_PROGRESSO' && (
                      <button onClick={() => handleStatusChange(selectedTask.id, 'SUBMETIDO')} className="flex-1 bg-purple-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-purple-600 transition flex items-center justify-center gap-2"><PaperPlaneTilt size={16}/> Submeter para Aprovação</button>
                    )}
                    {selectedTask.status === 'SUBMETIDO' && (
                      <>
                        <button onClick={() => handleStatusChange(selectedTask.id, 'APROVADO')} className="flex-1 bg-green-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"><Check size={16}/> Aprovar</button>
                        <button onClick={() => setShowReturnInput(true)} className="flex-1 bg-red-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-red-600 transition flex items-center justify-center gap-2"><ArrowUUpLeft size={16}/> Devolver</button>
                      </>
                    )}
                    {selectedTask.status === 'APROVADO' && (
                      <button onClick={() => handleStatusChange(selectedTask.id, 'AUDITADO')} className="flex-1 bg-teal-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-teal-600 transition flex items-center justify-center gap-2"><ShieldCheck size={16}/> Marcar como Auditado</button>
                    )}
                    {selectedTask.status === 'DEVOLVIDO' && (
                      <button onClick={() => handleStatusChange(selectedTask.id, 'EM_PROGRESSO')} className="flex-1 bg-blue-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-blue-600 transition flex items-center justify-center gap-2"><Clock size={16}/> Retomar Trabalho</button>
                    )}
                    {(selectedTask.status === 'AUDITADO') && (
                      <div className="flex-1 text-center text-sm text-teal-600 font-medium flex items-center justify-center gap-2"><ShieldCheck size={18}/> Tarefa Auditada e Fechada</div>
                    )}
                  </div>

                  <AnimatePresence>
                    {showReturnInput && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20">
                          <label className="block text-xs font-bold text-red-700 dark:text-red-300 mb-2">Motivo da Devolução</label>
                          <textarea value={returnReason} onChange={(e) => setReturnReason(e.target.value)} placeholder="O que precisa ser corrigido?" className="w-full h-20 p-3 text-sm border border-red-200 dark:border-red-800 rounded-lg focus:ring-2 focus:ring-red-500 outline-none resize-none bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200" />
                          <div className="flex justify-end gap-2 mt-2">
                            <button onClick={() => setShowReturnInput(false)} className="text-xs px-3 py-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-300 transition">Cancelar</button>
                            <button onClick={() => handleStatusChange(selectedTask.id, 'DEVOLVIDO')} className="text-xs px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition">Confirmar Devolução</button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Flag size={18} className="opacity-50" />
                      <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getPriorityStyle(selectedTask.priority)}`}>{PRIORITIES.find(p => p.id === selectedTask.priority)?.label || 'Normal'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm opacity-70">
                      <CalendarBlank size={18} className="opacity-50" />
                      {selectedTask.due_date ? new Date(selectedTask.due_date + 'T00:00:00').toLocaleDateString('pt-BR') : 'Sem data'}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold mb-3 opacity-80"><TextAlignLeft size={18} /> Descrição</h3>
                      <textarea value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} onBlur={handleSaveDescription} placeholder="Adicione uma descrição..." className={`w-full h-24 p-3 text-sm border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/50 border-gray-200'}`} />
                    </div>
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold mb-3 opacity-80"><CheckCircle size={18} /> Critérios de Aceitação</h3>
                      <textarea value={taskCriteria} onChange={(e) => setTaskCriteria(e.target.value)} onBlur={handleSaveDescription} placeholder="O que define esta tarefa como concluída?" className={`w-full h-20 p-3 text-sm border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/50 border-gray-200'}`} />
                    </div>
                  </div>

                  {(selectedTask.status === 'SUBMETIDO' || selectedTask.status === 'DEVOLVIDO' || selectedTask.status === 'APROVADO' || selectedTask.status === 'AUDITADO') && (
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold mb-3 opacity-80"><LinkIcon size={18} /> Evidência de Entrega</h3>
                      <input type="text" value={taskEvidence} onChange={(e) => setTaskEvidence(e.target.value)} placeholder="Link para o arquivo, captura de tela, etc." className={`w-full px-4 py-2.5 text-sm border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/50 border-gray-200'}`} />
                      {selectedTask.status === 'EM_PROGRESSO' && (
                        <button onClick={() => handleStatusChange(selectedTask.id, 'SUBMETIDO')} className="mt-2 w-full bg-purple-500 text-white py-2 rounded-lg text-xs font-medium hover:bg-purple-600 transition flex items-center justify-center gap-2"><PaperPlaneTilt size={16}/> Salvar Evidência e Submeter</button>
                      )}
                    </div>
                  )}

                  {selectedTask.status === 'DEVOLVIDO' && selectedTask.return_reason && (
                    <div className="p-3 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 rounded-lg text-xs border border-red-200 dark:border-red-800">
                      <strong>Motivo da Devolução:</strong> {selectedTask.return_reason}
                    </div>
                  )}

                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold mb-3 opacity-80"><Paperclip size={18} /> Anexos ({attachments.length})</h3>
                    <div className="space-y-2 mb-3">
                      {attachments.length === 0 ? (
                        <p className="text-sm opacity-50 italic">Nenhum anexo.</p>
                      ) : (
                        attachments.map(att => (
                          <div key={att.id} className={`flex items-center justify-between p-2 rounded-lg border ${darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                            <a href={att.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-600 hover:underline truncate flex-1">{att.file_name}</a>
                            <button onClick={() => handleDeleteAttachment(att.id, att.file_url)} className="text-gray-400 hover:text-red-500 ml-2"><Trash size={14} /></button>
                          </div>
                        ))
                      )}
                    </div>
                    <label className={`flex items-center justify-center gap-2 w-full py-2 rounded-lg border-2 border-dashed cursor-pointer transition ${uploading ? 'opacity-50' : 'hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20'} ${darkMode ? 'border-gray-700' : 'border-gray-300'}`}>
                      <input type="file" onChange={handleFileUpload} disabled={uploading} className="hidden" />
                      <Paperclip size={16} /> {uploading ? 'A enviar...' : 'Anexar Ficheiro'}
                    </label>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold mb-4 opacity-80"><ChatCircle size={18} /> Comentários ({comments.length})</h3>
                    <div className="space-y-4 mb-4">
                      {comments.length === 0 ? (<p className="text-sm opacity-50 italic">Nenhum comentário ainda.</p>) : (
                        comments.map(c => (
                          <div key={c.id} className="flex gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>W</div>
                            <div className={`p-3 rounded-xl rounded-tl-none flex-1 ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50/80'}`}>
                              <div className="flex justify-between items-center mb-1"><span className="text-xs font-bold opacity-80">Wuime</span><span className="text-[10px] opacity-50">{new Date(c.created_at).toLocaleString('pt-BR')}</span></div>
                              <p className="text-sm">{c.content}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <form onSubmit={handleAddComment} className="flex gap-2">
                      <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Escreva um comentário..." className={`flex-1 px-4 py-2.5 text-sm border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/50 border-gray-200'}`} />
                      <button type="submit" disabled={!newComment.trim()} className="bg-purple-600 text-white p-2.5 rounded-xl hover:bg-purple-700 transition disabled:opacity-50"><ChatCircle size={20} weight="fill" /></button>
                    </form>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold mb-4 opacity-80"><Clock size={18} /> Histórico</h3>
                    <div className="space-y-3 border-l-2 border-gray-200 dark:border-gray-700 pl-4 ml-2">
                      {activities.length === 0 ? (
                        <p className="text-sm opacity-50 italic">Nenhuma atividade registada.</p>
                      ) : (
                        activities.map(a => (
                          <div key={a.id} className="relative">
                            <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-purple-500 border-2 border-white dark:border-gray-900"></div>
                            <p className="text-xs text-gray-600 dark:text-gray-400">{a.action}</p>
                            <span className="text-[10px] text-gray-400">{new Date(a.created_at).toLocaleString('pt-BR')}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showAIModal && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden glass-panel border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="p-6 border-b border-gray-200/20 flex justify-between items-center">
                    <h2 className="text-lg font-bold flex items-center gap-2"><Sparkle size={20} className="text-indigo-500" /> Criar Tarefas com IA</h2>
                    <button onClick={() => setShowAIModal(false)} className="p-2 rounded-full hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition"><X size={20} /></button>
                  </div>
                  <div className="p-6">
                    <p className="text-sm opacity-70 mb-4">Cole o texto da ata de reunião ou os detalhes do projeto abaixo. A IA vai extrair as tarefas automaticamente.</p>
                    <textarea 
                      value={aiText} onChange={(e) => setAiText(e.target.value)} 
                      placeholder="Ex: Reunião de hoje. Ficou decidido que o João vai criar o protótipo até sexta. A Maria precisa revisar o orçamento até amanhã (prioridade alta)..."
                      className={`w-full h-40 p-3 text-sm border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition-all ${darkMode ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' : 'bg-white/50 border-gray-200'}`}
                    />
                  </div>
                  <div className="p-4 border-t border-gray-200/20 flex justify-end gap-2">
                    <button onClick={() => setShowAIModal(false)} className="px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition">Cancelar</button>
                    <button onClick={handleGenerateTasks} disabled={isGenerating || !aiText.trim()} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-5 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition shadow-md flex items-center gap-2 disabled:opacity-50">
                      {isGenerating ? 'Gerando...' : <><Sparkle size={16} weight="fill" /> Gerar Tarefas</>}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>
    </div>
  )
}