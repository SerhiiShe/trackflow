import { supabase } from '../../../lib/supabaseClient'
import { sendGoogleChatNotification } from '../../../utils/notifications'
import { formatSeconds } from '../../../utils/timeFormat'
import type { CreateTaskInput, TaskFilters, TaskLog } from '../../tasks/types'

const PAGE_SIZE = 20

export const getTaskLogs = async ({
  pageParam = 0,
  search,
  projectId,
  clientId,
  userId,
  sortBy = 'date_desc',
}: TaskFilters) => {
  const from = pageParam * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('task_logs')
    .select('*, projects!inner(name, client_id, clients(name)), profiles(full_name, email)', {
      count: 'exact',
    })

  // Hide tasks that belong to archived (soft-deleted) projects
  query = query.eq('projects.is_archived', false)

  if (userId) query = query.eq('user_id', userId)
  if (projectId) query = query.eq('project_id', projectId)
  if (clientId) query = query.eq('projects.client_id', clientId)
  if (search) query = query.ilike('title', `%${search}%`)

  switch (sortBy) {
    case 'date_asc':
      query = query.order('date', { ascending: true }).order('created_at', { ascending: true })
      break
    case 'time_desc':
      query = query.order('time_spent_seconds', { ascending: false })
      break
    case 'time_asc':
      query = query.order('time_spent_seconds', { ascending: true })
      break
    case 'date_desc':
    default:
      query = query.order('date', { ascending: false }).order('created_at', { ascending: false })
      break
  }

  query = query.range(from, to)

  const { data, error, count } = await query

  if (error) throw new Error(error.message)
  return {
    data: data as unknown as TaskLog[],
    nextPage: data.length === PAGE_SIZE ? pageParam + 1 : undefined,
    totalCount: count,
  }
}

export const logTask = async (input: CreateTaskInput) => {
  const totalSeconds = input.hours * 3600 + input.minutes * 60

  const { data, error } = await supabase
    .from('task_logs')
    .insert([
      {
        project_id: input.project_id,
        user_id: input.user_id,
        title: input.title,
        description: input.description,
        time_spent_seconds: totalSeconds,
        date: input.date,
      },
    ])
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Send a notification to Google Chat about the new task log
  if (data) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', input.user_id)
      .single()

    const { data: project } = await supabase
      .from('projects')
      .select('name')
      .eq('id', input.project_id)
      .single()

    const userName = profile?.full_name || profile?.email || 'Employee'
    const projectName = project?.name || 'Unknown project'
    const timeSpent = formatSeconds(totalSeconds)

    const message = `⏱ *${userName}* just logged *${timeSpent}* on project *${projectName}*.\nTask: _${input.title}_`

    await sendGoogleChatNotification(message)
  }

  return data
}

export const deleteTaskLog = async (taskId: string) => {
  const { error } = await supabase.from('task_logs').delete().eq('id', taskId)

  if (error) throw new Error(error.message)
}

export const updateTaskLog = async (taskId: string, input: CreateTaskInput) => {
  const totalSeconds = input.hours * 3600 + input.minutes * 60

  const { data, error } = await supabase
    .from('task_logs')
    .update({
      project_id: input.project_id,
      user_id: input.user_id,
      title: input.title,
      description: input.description,
      time_spent_seconds: totalSeconds,
      date: input.date,
    })
    .eq('id', taskId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export const exportTaskLogs = async ({
  search,
  projectId,
  clientId,
  userId,
  sortBy = 'date_desc',
}: Omit<TaskFilters, 'pageParam'>) => {
  let query = supabase
    .from('task_logs')
    .select('*, projects!inner(name, client_id, clients(name)), profiles(full_name, email)')

  // Hide tasks that belong to archived (soft-deleted) projects
  query = query.eq('projects.is_archived', false)

  if (userId) query = query.eq('user_id', userId)
  if (projectId) query = query.eq('project_id', projectId)
  if (clientId) query = query.eq('projects.client_id', clientId)
  if (search) query = query.ilike('title', `%${search}%`)

  switch (sortBy) {
    case 'date_asc':
      query = query.order('date', { ascending: true }).order('created_at', { ascending: true })
      break
    case 'time_desc':
      query = query.order('time_spent_seconds', { ascending: false })
      break
    case 'time_asc':
      query = query.order('time_spent_seconds', { ascending: true })
      break
    case 'date_desc':
    default:
      query = query.order('date', { ascending: false }).order('created_at', { ascending: false })
      break
  }

  const { data, error } = await query

  if (error) throw new Error(error.message)
  return data as unknown as TaskLog[]
}
