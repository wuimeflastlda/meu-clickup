'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { Printer } from 'phosphor-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const STATUS_COLORS: { [key: string]: string } = {
  'NÃO_INICIADO': '#9CA3AF',
  'EM_PROGRESSO': '#3B82F6',
  'SUBMETIDO': '#A855F7',
  'APROVADO': '#22C55E',
  'AUDITADO': '#14B8A6',
  'DEVOLVIDO': '#EF4444'
}

export default function Relatorio() {
  const [session, setSession] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchData(session.user.id)
    })
  }, [])

  async function fetchData(userId: string) {
    const { data: projData } = await supabase.from('projects').select('*').order('created_at')
    const { data: taskData } = await supabase.from('tasks').select('*').order('due_date', { ascending: true })
    if (projData) setProjects(projData)
    if (taskData) setTasks(taskData)
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-center">A carregar relatório...</div>
  if (!session) return <div className="p-8 text-center">Precisas de fazer login primeiro. <a href="/" className="text-purple-600 underline">Voltar</a></div>

  const today = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.status === 'APROVADO' || t.status === 'AUDITADO').length
  const overdueTasks = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date(new Date().toDateString()) && t.status !== 'APROVADO' && t.status !== 'AUDITADO').length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Dados para gráficos
  const statusData = [
    { name: 'A Fazer', value: tasks.filter(t => t.status === 'NÃO_INICIADO').length, color: STATUS_COLORS['NÃO_INICIADO'] },
    { name: 'Em Progresso', value: tasks.filter(t => t.status === 'EM_PROGRESSO').length, color: STATUS_COLORS['EM_PROGRESSO'] },
    { name: 'Submetido', value: tasks.filter(t => t.status === 'SUBMETIDO').length, color: STATUS_COLORS['SUBMETIDO'] },
    { name: 'Aprovado', value: tasks.filter(t => t.status === 'APROVADO' || t.status === 'AUDITADO').length, color: STATUS_COLORS['APROVADO'] },
    { name: 'Devolvido', value: tasks.filter(t => t.status === 'DEVOLVIDO').length, color: STATUS_COLORS['DEVOLVIDO'] },
  ]

  const priorityData = [
    { name: 'Urgente', value: tasks.filter(t => t.priority === 'URGENTE' && t.status !== 'APROVADO').length, color: '#EF4444' },
    { name: 'Alta', value: tasks.filter(t => t.priority === 'ALTA' && t.status !== 'APROVADO').length, color: '#F97316' },
    { name: 'Normal', value: tasks.filter(t => t.priority === 'NORMAL' && t.status !== 'APROVADO').length, color: '#3B82F6' },
    { name: 'Baixa', value: tasks.filter(t => t.priority === 'BAIXA' && t.status !== 'APROVADO').length, color: '#9CA3AF' },
  ].filter(d => d.value > 0)

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Barra de ações (não imprime) */}
      <div className="print:hidden bg-gray-100 border-b p-4 flex justify-between items-center sticky top-0 z-10">
        <a href="/" className="text-purple-600 font-medium hover:underline">← Voltar ao App</a>
        <button onClick={() => window.print()} className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 flex items-center gap-2">
          <Printer size={18} /> Imprimir / Salvar PDF
        </button>
      </div>

      {/* Conteúdo do Relatório */}
      <div className="max-w-4xl mx-auto p-10 print:p-0">
        
        {/* Cabeçalho */}
        <div className="flex justify-between items-start border-b-2 border-purple-600 pb-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-purple-700">Relatório de Projetos</h1>
            <p className="text-gray-500 mt-1">Gerado em {today}</p>
          </div>
          <div className="text-right">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl ml-auto">W</div>
            <p className="text-sm text-gray-500 mt-2">{session.user.email}</p>
          </div>
        </div>

        {/* Resumo */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Resumo Executivo</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="text-sm text-gray-500">Total de Tarefas</div>
              <div className="text-3xl font-bold text-gray-800">{totalTasks}</div>
            </div>
            <div className="border rounded-lg p-4 bg-green-50">
              <div className="text-sm text-green-700">Concluídas</div>
              <div className="text-3xl font-bold text-green-700">{completedTasks}</div>
            </div>
            <div className="border rounded-lg p-4 bg-red-50">
              <div className="text-sm text-red-700">Atrasadas</div>
              <div className="text-3xl font-bold text-red-700">{overdueTasks}</div>
            </div>
            <div className="border rounded-lg p-4 bg-purple-50">
              <div className="text-sm text-purple-700">Progresso</div>
              <div className="text-3xl font-bold text-purple-700">{completionRate}%</div>
            </div>
          </div>
        </div>

        {/* Barra de Progresso */}
        <div className="mb-8">
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full" style={{ width: `${completionRate}%` }}></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">{completedTasks} de {totalTasks} tarefas concluídas.</p>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-bold mb-3 text-gray-800">Tarefas por Status</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {statusData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-bold mb-3 text-gray-800">Tarefas por Prioridade (Pendentes)</h3>
            <div className="h-56">
              {priorityData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">Nenhuma tarefa pendente.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={priorityData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value">
                      {priorityData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={30} iconType="circle" formatter={(value) => <span style={{ fontSize: '10px' }}>{value}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Tabela de Projetos e Tarefas */}
        {projects.map(proj => {
          const projTasks = tasks.filter(t => t.project_id === proj.id)
          if (projTasks.length === 0) return null
          return (
            <div key={proj.id} className="mb-8 break-inside-avoid">
              <h2 className="text-lg font-bold mb-3 text-gray-800 border-l-4 border-purple-500 pl-3">{proj.name}</h2>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="p-2 font-semibold">Tarefa</th>
                    <th className="p-2 font-semibold">Status</th>
                    <th className="p-2 font-semibold">Prioridade</th>
                    <th className="p-2 font-semibold">Vencimento</th>
                  </tr>
                </thead>
                <tbody>
                  {projTasks.map(task => (
                    <tr key={task.id} className="border-b">
                      <td className="p-2">{task.title}</td>
                      <td className="p-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          task.status === 'APROVADO' || task.status === 'AUDITADO' ? 'bg-green-100 text-green-700' :
                          task.status === 'EM_PROGRESSO' ? 'bg-blue-100 text-blue-700' :
                          task.status === 'SUBMETIDO' ? 'bg-purple-100 text-purple-700' :
                          task.status === 'DEVOLVIDO' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>{task.status}</span>
                      </td>
                      <td className="p-2 text-xs">{task.priority}</td>
                      <td className={`p-2 text-xs ${task.due_date && new Date(task.due_date) < new Date(new Date().toDateString()) && task.status !== 'APROVADO' ? 'text-red-600 font-bold' : ''}`}>
                        {task.due_date ? new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        })}

        <div className="mt-12 pt-4 border-t text-xs text-gray-400 text-center">
          Relatório gerado automaticamente pelo sistema de gestão de tarefas. &copy; {new Date().getFullYear()}
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white; }
          .print\\:hidden { display: none !important; }
          .print\\:p-0 { padding: 0 !important; }
          @page { margin: 2cm; }
        }
      `}</style>
    </div>
  )
}