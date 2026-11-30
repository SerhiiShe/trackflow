import { useState } from 'react'
import { SortSelect } from '../components/SortSelect'
import type { SortOrder } from '../utils/sortByName'
import { ProjectList } from '../features/projects/components/ProjectList'
import { ProjectForm } from '../features/projects/components/ProjectForm'
import { TaskForm } from '../features/tasks/components/TaskForm'
import type { Project } from '../features/projects/types'
import { useProfiles } from '../features/profiles/hooks/useProfiles'
import { useAuthStore } from '../features/auth/store/authStore'

export const ProjectsPage = () => {
  const { user } = useAuthStore()
  const { data: profiles } = useProfiles()
  const currentProfile = profiles?.find((p) => p.id === user?.id)
  const isEmployee = currentProfile?.role === 'employee'

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)
  const [taskLogProjectId, setTaskLogProjectId] = useState<string | null>(null)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const [showFinished, setShowFinished] = useState(false)
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState<SortOrder>('default')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('projectsViewMode') as 'grid' | 'list') || 'grid'
  })

  const handleViewChange = (mode: 'grid' | 'list') => {
    setViewMode(mode)
    localStorage.setItem('projectsViewMode', mode)
  }

  return (
    <main className="container mx-auto py-10 px-4">
      <header className="mb-6">
        <div className="flex justify-between items-center flex-wrap gap-x-6 gap-y-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 pb-1">Projects</h1>
            <p className="text-gray-500">Projects and hours management.</p>
          </div>

          {isEmployee && (
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              + New project
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-3 items-center border-t border-gray-300 pt-2 mt-3">
          <div className="flex items-center gap-2">
            <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
              <button
                onClick={() => handleViewChange('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                title="Сетка"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
              </button>
              <button
                onClick={() => handleViewChange('list')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                title="Список"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <line x1="3" y1="6" x2="3.01" y2="6"></line>
                  <line x1="3" y1="12" x2="3.01" y2="12"></line>
                  <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
              </button>
            </div>
            <span className="text-sm text-gray-600">View</span>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showFinished}
              onChange={(e) => setShowFinished(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600">Show finished projects</span>
          </label>

          <SortSelect value={sortOrder} onChange={setSortOrder} />

          <input
            type="search"
            placeholder="Project or client name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ml-auto w-full sm:w-64 p-2 text-sm border rounded bg-gray-50 focus:bg-white focus:ring-blue-500"
          />
        </div>
      </header>

      <ProjectList
        showFinished={showFinished}
        search={search}
        sortOrder={sortOrder}
        viewMode={viewMode}
        onLogTimeClick={(id) => setTaskLogProjectId(id)}
        onEditClick={(project) => setEditingProject(project)}
        isEmployee={isEmployee}
      />

      {taskLogProjectId && (
        <div
          onMouseDown={(e) => e.target === e.currentTarget && setTaskLogProjectId(null)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-bold mb-4">Add a new task</h2>

            <TaskForm
              projectId={taskLogProjectId}
              onSuccess={() => setTaskLogProjectId(null)}
              onCancel={() => setTaskLogProjectId(null)}
            />
          </div>
        </div>
      )}

      {isProjectModalOpen && (
        <div
          onMouseDown={(e) => e.target === e.currentTarget && setIsProjectModalOpen(false)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-bold mb-4">Add a new project</h2>

            <ProjectForm
              onSuccess={() => setIsProjectModalOpen(false)}
              onCancel={() => setIsProjectModalOpen(false)}
            />
          </div>
        </div>
      )}

      {editingProject && (
        <div
          onMouseDown={(e) => e.target === e.currentTarget && setEditingProject(null)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-bold mb-4">Edit the project</h2>

            <ProjectForm
              project={editingProject}
              initialData={{
                name: editingProject.name,
                client_id: editingProject.clients?.id || '',
                total_hours_limit: editingProject.total_seconds_limit / 3600,
                status: editingProject.status,
              }}
              onSuccess={() => setEditingProject(null)}
              onCancel={() => setEditingProject(null)}
            />
          </div>
        </div>
      )}
    </main>
  )
}
