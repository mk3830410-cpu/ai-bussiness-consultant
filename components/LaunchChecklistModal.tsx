import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Circle, 
  Plus, 
  Trash2, 
  Calendar, 
  AlertCircle, 
  Clock, 
  Rocket,
  Filter
} from 'lucide-react';
import { LaunchTask, LaunchTaskCategory, LaunchTaskStatus, TaskPriority } from '../types';
import { LAUNCH_CATEGORIES, calculateLaunchProgress } from '../services/launchTaskService';

interface LaunchChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: LaunchTask[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<LaunchTask, 'id' | 'createdAt'>) => void;
  onDeleteTask: (taskId: string) => void;
  userId: string;
}

export const LaunchChecklistModal: React.FC<LaunchChecklistModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  userId
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<LaunchTaskCategory>('Launch');
  const [newPriority, setNewPriority] = useState<TaskPriority>('high');
  const [newDueDate, setNewDueDate] = useState('');
  const [newDescription, setNewDescription] = useState('');

  if (!isOpen) return null;

  const progress = calculateLaunchProgress(tasks);

  const filteredTasks = tasks.filter(t => {
    const matchCategory = selectedCategory === 'All' || t.category === selectedCategory;
    const matchStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'completed' && t.status === 'completed') ||
      (filterStatus === 'pending' && t.status !== 'completed');
    return matchCategory && matchStatus;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      userId,
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      category: newCategory,
      priority: newPriority,
      status: 'todo',
      dueDate: newDueDate || undefined
    });

    setNewTitle('');
    setNewDescription('');
    setNewDueDate('');
    setIsAddingTask(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Your Business Launch Plan
              </h2>
              <p className="text-xs text-slate-400">
                Actionable pre-launch, launch week, and post-launch milestones
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Summary Bar */}
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-2xl font-black text-white">{progress.completed}</span>
              <span className="text-sm text-slate-400"> / {progress.total} Completed</span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div className="text-xs text-slate-400">
              <span className="text-amber-400 font-bold">{progress.highPriorityCount}</span> High Priority Remaining
            </div>
          </div>

          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
            <span className="text-xs font-bold text-emerald-400 min-w-[3rem] text-right">
              {progress.percentage}%
            </span>
          </div>

          <button
            onClick={() => setIsAddingTask(prev => !prev)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/30"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Task</span>
          </button>
        </div>

        {/* Filters */}
        <div className="px-6 py-3 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center gap-2 text-xs overflow-x-auto">
          <div className="flex items-center gap-1 text-slate-400 mr-2">
            <Filter className="w-3.5 h-3.5" />
            <span>Category:</span>
          </div>

          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-2.5 py-1 rounded-md transition-colors ${selectedCategory === 'All' ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'}`}
          >
            All
          </button>

          {LAUNCH_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${selectedCategory === cat ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'}`}
            >
              {cat}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-800 mx-2" />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-md border border-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Only</option>
            <option value="completed">Completed Only</option>
          </select>
        </div>

        {/* Add Task Form (Collapsible) */}
        {isAddingTask && (
          <form onSubmit={handleCreateTask} className="p-5 bg-slate-800/60 border-b border-slate-700 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Set up Stripe checkout in live test mode"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as LaunchTaskCategory)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {LAUNCH_CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notes / Instructions (Optional)</label>
                <input
                  type="text"
                  placeholder="Additional context or key checklist steps"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  Save Task
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Task List */}
        <div className="p-6 overflow-y-auto space-y-2.5 flex-1">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold">No tasks found matching your filter.</p>
              <p className="text-xs text-slate-500 mt-1">Try selecting another category or add a new custom task.</p>
            </div>
          ) : (
            filteredTasks.map(task => {
              const isDone = task.status === 'completed';
              return (
                <div
                  key={task.id}
                  className={`flex items-start justify-between p-3.5 rounded-xl border transition-all ${
                    isDone 
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-60' 
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 text-slate-400 hover:text-indigo-400 transition-colors focus:outline-none"
                      title={isDone ? 'Mark as incomplete' : 'Mark as complete'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 hover:text-slate-300" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0 pr-2">
                      <p className={`text-sm font-medium ${isDone ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700/60 font-medium">
                          {task.category}
                        </span>

                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold uppercase tracking-wider ${
                          task.priority === 'high' 
                            ? 'bg-rose-950/60 text-rose-300 border border-rose-800/50' 
                            : task.priority === 'medium'
                            ? 'bg-amber-950/60 text-amber-300 border border-amber-800/50'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {task.priority}
                        </span>

                        {task.dueDate && (
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            <span>Due: {task.dueDate}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800/60 transition-colors ml-2"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Persisted automatically to your founder profile</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
