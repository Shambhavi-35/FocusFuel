import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, CheckCircle2, Circle, Trash2, ListTodo } from 'lucide-react';
import { productivityService } from '../services/productivityService';
import { Task } from '../types';
import { cn } from '../lib/utils';

interface TaskListProps {
  userId: string;
}

export const TaskList: React.FC<TaskListProps> = ({ userId }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, [userId]);

  const loadTasks = async () => {
    const data = await productivityService.getTasks(userId);
    if (data) setTasks(data);
    setLoading(false);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    
    await productivityService.addTask(userId, newTask.trim(), dueDate || null);
    setNewTask('');
    setDueDate('');
    loadTasks();
  };

  const handleToggleTask = async (task: Task) => {
    await productivityService.toggleTask(userId, task.id!, task.completed);
    loadTasks();
  };

  const handleDeleteTask = async (taskId: string) => {
    await productivityService.deleteTask(userId, taskId);
    loadTasks();
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <ListTodo className="text-emerald-500" size={24} />
        <h2 className="text-xl font-bold text-white tracking-tight">Today's Focus</h2>
      </div>

      <form onSubmit={handleAddTask} className="flex flex-col gap-3 mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="What are you working on?"
            className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
          <button
            type="submit"
            className="px-4 bg-emerald-500 text-white rounded-xl hover:bg-emerald-400 transition-colors flex items-center gap-2 font-bold text-sm"
          >
            <Plus size={18} />
            Add
          </button>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest px-1">Due Date (Optional)</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="bg-black/20 border border-white/5 rounded-lg px-3 py-1.5 text-[10px] text-white focus:outline-none focus:border-emerald-500/30 transition-colors [color-scheme:dark]"
          />
        </div>
      </form>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
        <motion.div 
          layout
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.05
              }
            }
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {tasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                variants={{
                  hidden: { opacity: 0, y: 10, scale: 0.95 },
                  visible: { 
                    opacity: 1, 
                    y: 0, 
                    scale: 1,
                    transition: {
                      type: "spring",
                      stiffness: 400,
                      damping: 30
                    }
                  }
                }}
                initial="hidden"
                animate="visible"
                exit={{ 
                  opacity: 0, 
                  x: 20, 
                  scale: 0.95,
                  transition: { duration: 0.2 } 
                }}
                whileHover={{ scale: 1.01, backgroundColor: "rgba(255, 255, 255, 0.08)" }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl group transition-colors shadow-sm mb-2"
              >
                <button
                  onClick={() => handleToggleTask(task)}
                  className="flex items-center gap-3 text-left flex-1"
                >
                  <div className="relative w-5 h-5 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {task.completed ? (
                        <motion.div
                          key="checked"
                          initial={{ scale: 0, opacity: 0, rotate: -45 }}
                          animate={{ scale: 1.2, opacity: 1, rotate: 0 }}
                          transition={{ 
                            type: "spring", 
                            stiffness: 500, 
                            damping: 15,
                            restDelta: 0.001
                          }}
                          onAnimationComplete={() => {
                            // Shorter bounce back
                          }}
                        >
                          <motion.div animate={{ scale: 1 }}>
                            <CheckCircle2 size={20} className="text-emerald-500" />
                          </motion.div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="unchecked"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                        >
                          <Circle size={20} className="text-gray-600 group-hover:text-emerald-500/50 transition-colors" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <motion.div 
                    animate={{ 
                      color: task.completed ? "#4b5563" : "#e5e7eb",
                      opacity: task.completed ? 0.6 : 1,
                      x: task.completed ? 5 : 0
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="flex flex-col"
                  >
                    <span className={cn(
                      "text-sm relative",
                      task.completed && "line-through decoration-emerald-500/50"
                    )}>
                      {task.title}
                    </span>
                    {task.dueDate && (
                      <span className="text-[9px] text-gray-500 font-medium">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </motion.div>
                </button>
                
                <button
                  onClick={() => handleDeleteTask(task.id!)}
                  className="p-2 text-gray-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        
        {tasks.length === 0 && !loading && (
          <p className="text-center py-8 text-gray-600 text-sm italic">
            Add your first task to start focusing
          </p>
        )}
      </div>
    </div>
  );
};
