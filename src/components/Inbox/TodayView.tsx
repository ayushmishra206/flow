/**
 * TodayView - Today's tasks and priority follow-ups
 */

import React, { useState, useEffect } from 'react';
import { Task } from '@types/index';

const TodayView: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    // Mock data for now
    const mockTasks: Task[] = [
      {
        id: 'task-1',
        dealId: 'deal-1',
        type: 'follow-up',
        title: 'Follow up on Acme Corp proposal',
        description: 'Check if they reviewed the pricing',
        dueDate: new Date(),
        completed: false,
        priority: 'high',
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'task-2',
        contactId: 'contact-2',
        type: 'email',
        title: 'Send case study to TechStart',
        dueDate: new Date(),
        completed: false,
        priority: 'medium',
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    setTasks(mockTasks);
    setLoading(false);
  };

  const toggleTask = (taskId: string) => {
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, completed: !task.completed, completedAt: !task.completed ? new Date() : undefined }
        : task
    ));
    // TODO: Update in Firestore
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#94a3b8';
      default: return '#94a3b8';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return '✉️';
      case 'call': return '📞';
      case 'meeting': return '📅';
      case 'follow-up': return '🔔';
      default: return '📋';
    }
  };

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>Loading tasks...</div>;
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
          Today's Tasks
        </h3>
        <div style={{ fontSize: '12px', color: '#64748b' }}>
          {today}
        </div>
      </div>

      {tasks.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#94a3b8'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>All caught up!</div>
          <div style={{ fontSize: '12px', marginTop: '4px' }}>No tasks for today</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {tasks.map(task => (
            <div
              key={task.id}
              style={{
                background: task.completed ? '#f8fafc' : 'white',
                padding: '12px',
                borderRadius: '6px',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.2s',
                opacity: task.completed ? 0.6 : 1
              }}
            >
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  style={{
                    width: '18px',
                    height: '18px',
                    cursor: 'pointer',
                    marginTop: '2px'
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '4px'
                  }}>
                    <span style={{ fontSize: '14px' }}>
                      {getTypeIcon(task.type)}
                    </span>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#1e293b',
                      textDecoration: task.completed ? 'line-through' : 'none'
                    }}>
                      {task.title}
                    </span>
                  </div>

                  {task.description && (
                    <div style={{
                      fontSize: '12px',
                      color: '#64748b',
                      marginBottom: '8px'
                    }}>
                      {task.description}
                    </div>
                  )}

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <div style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: getPriorityColor(task.priority)
                    }} />
                    <span style={{
                      fontSize: '11px',
                      color: '#94a3b8',
                      textTransform: 'capitalize'
                    }}>
                      {task.priority} priority
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TodayView;
