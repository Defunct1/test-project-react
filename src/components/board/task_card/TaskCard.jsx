import { useState } from 'react';
import PropTypes from 'prop-types';
import Button from '../../ui/button/Button';
import TaskDetailsModal from '../taskdetailsmodal/TaskDetailsModal';
import styles from './TaskCard.module.css';
import { updateTask, moveTaskToColumn} from '@/services/tasks';



function TaskCard({ task, columns }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);



  const handleSave = async (updatedTaskData) => {
    setIsSaving(true);
    try {
      await updateTask(task.id, updatedTaskData);
    } catch (error) {
      console.error('Помилка оновлення:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMove = async (newColumnId) => {
    if (task.columnId === newColumnId) return;

    setIsMoving(true);
    try {
      await moveTaskToColumn(task.id, newColumnId);
    } catch (error) {
      console.error("Помилка переміщення:", error);
    } finally {
      setIsMoving(false);
    }
  };



  const availableColumns = columns.filter(col => col.id !== task.columnId);

  return (
    <>
      <div 
        className={styles.card}
        onClick={() => setIsModalOpen(true)}
      >
        <p className={styles.text}>{task.text}</p>
        
        {task.labels?.length > 0 && (
          <div className={styles.taskLabels}>
            {task.labels.map(label => (
              <span 
                key={label.id}
                className={styles.taskLabel}
                style={{ backgroundColor: label.color }}
                title={label.text}
              />
            ))}
          </div>
        )}
        
        <div className={`${styles.status} ${styles[task.status || 'todo']}`}></div>
        
        <div className={styles.controls}>
          {availableColumns.map(column => (
            <Button
              key={column.id}
              onClick={(e) => {
                e.stopPropagation();
                handleMove(column.id);
              }}
              variant="text"
              size="small"
              isLoading={isMoving}
              disabled={isMoving}
            >
              {column.id === 'todo' ? '← To Do' : 
               column.id === 'in progress' ? '↔ In Progress' :
               column.id === 'done' ? 'Done →' : column.title}
            </Button>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <TaskDetailsModal 
          task={task}
          columns={columns}
          onClose={() => setIsModalOpen(false)}
          onMove={handleMove}
          onSave={handleSave} // Додано обов'язковий проп
          isSaving={isSaving} // Додано стан завантаження
        />
      )}
    </>
  );
}

TaskCard.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    columnId: PropTypes.string.isRequired,
    status: PropTypes.string,
    labels: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        color: PropTypes.string.isRequired,
        text: PropTypes.string
      })
    )
  }).isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired
    })
  ).isRequired
};

export default TaskCard;