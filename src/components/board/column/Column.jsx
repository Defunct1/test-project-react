import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc 
} from 'firebase/firestore';
import { db } from '@/services/firebase';
import Button from '../../ui/button/Button';
import TaskCard from '../task_card/TaskCard';
import styles from './Column.module.css';

const Column = ({ column, columns, onAddColumn }) => {
  const [tasks, setTasks] = useState([]);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [snapshotError, setSnapshotError] = useState(null);
  const [hoverSide, setHoverSide] = useState(null); //left, right or null

  // Оптимізований відсортований список завдань
  const sortedTasks = useMemo(() => 
    [...tasks].sort((a, b) => a.createdAt - b.createdAt), 
    [tasks]
  );

  useEffect(() => {
    const q = query(
      collection(db, 'tasks'),
      where('columnId', '==', column.id)
    );
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const tasksData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTasks(tasksData);
        setSnapshotError(null);
      },
      (error) => {
        console.error('Помилка отримання завдань:', error);
        setSnapshotError('Не вдалося завантажити завдання');
      }
    );

    return () => unsubscribe();
  }, [column.id]);

  const handleAddTask = async () => {
    if (!newTaskText.trim()) return;
    
    setIsLoading(true);
    try {
      await addDoc(collection(db, 'tasks'), {
        text: newTaskText,
        columnId: column.id,
        createdAt: new Date(),
        status: 'todo',
        labels: []
      });
      setNewTaskText('');
      setIsAddingTask(false);
    } catch (error) {
      console.error('Помилка додавання:', error);
      alert(`Помилка: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left; // Позиція миші відносно лівого краю
    if (x < rect.width / 2) {
      setHoverSide('left');
    } else {
      setHoverSide('right');
    }
  };

  const handleMouseLeave = () => {
    setHoverSide(null);
  };

  

  const handleTextareaChange = (e) => {
    setNewTaskText(e.target.value);
    // Автоматичне збільшення висоти
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <div className={styles.column}>

      <div 
        className={styles.columnHeader}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ display: 'flex', alignItems: 'center', position: 'relative' }}
      >
        {hoverSide === 'left' && (
          <button 
          className={styles.addColumnBtn}
          onClick= {() => onAddColumn(column.id, 'before')}
          >+</button>

        )}

      <h3 style={{ margin: '0 8px', flexGrow: 1 }}>{column.title}</h3>
      {hoverSide === 'right' && (
          <button
            className={styles.addColumnBtn}
            onClick={() => onAddColumn(column.id, 'after')}
          >
            +
          </button>
        )}
      </div>
      
      {snapshotError && (
        <div className={styles.error}>{snapshotError}</div>
      )}

      <div className={styles.tasks}>
        {sortedTasks.map(task => (
          <TaskCard 
            key={task.id} 
            task={task} 
            columns={columns} 
          />
        ))}
      </div>

      {isAddingTask ? (
        <div className={styles.addForm}>
          <textarea
            value={newTaskText}
            onChange={handleTextareaChange}
            placeholder="Введіть текст завдання"
            className={styles.textarea}
            rows={1}
            autoFocus
          />
          <div className={styles.buttons}>
            <Button
              onClick={handleAddTask}
              variant="primary"
              isLoading={isLoading}
              disabled={isLoading}
            >
              Додати
            </Button>
            <Button
              onClick={() => setIsAddingTask(false)}
              variant="secondary"
              disabled={isLoading}
            >
              Скасувати
            </Button>
          </div>
        </div>
      ) : (
        <Button
          onClick={() => setIsAddingTask(true)}
          variant="secondary"
        >
          + Додати завдання
        </Button>
      )}
    </div>
  );
};

Column.propTypes = {
  column: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
  }).isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired
    })
  ).isRequired,
  onAddColumn: PropTypes.func.isRequired,  // Додано
};

export default Column;