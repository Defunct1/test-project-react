import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Button from '../../ui/button/Button';
import styles from './TaskDetailsModal.module.css';
import { updateTask } from '@/services/tasks';
import { v4 as uuidv4 } from 'uuid';


export default function TaskDetailsModal({ task, columns, onClose, onMove, onSave }) {
  // Стани для даних
  const [title, setTitle] = useState(task?.text || '');
  const [labels, setLabels] = useState(task?.labels || []);
  const [isAddingLabel, setIsAddingLabel] = useState(false);
  const [newLabelColor, setNewLabelColor] = useState('#4bce97');
  const [newLabelText, setNewLabelText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Обробник збереження
  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateTask(task.id, {
        text: title,
        labels: labels.map(label => ({
          id: label.id,
          color: label.color,
          text: label.text || ''
        }))
      });
      onSave(); // Викликаємо пропс onSave після успішного збереження
    } catch (error) {
      console.error("Помилка збереження:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // Додавання нової мітки
  const handleAddLabel = () => {
    if (!newLabelColor) return;
    
    const newLabel = {
      id: uuidv4(),
      color: newLabelColor,
      text: newLabelText.trim()
    };
    setLabels([...labels, newLabel]);
    setIsAddingLabel(false);
    setNewLabelText('');
  };

  // Автоматичне збільшення висоти textarea
  const handleTextareaChange = (e) => {
    setTitle(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  // Закриття по Escape
  useEffect(() => {
    const handleKeyDown = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Автофокус на поле вводу мітки
  useEffect(() => {
    if (isAddingLabel) {
      document.querySelector(`.${styles.labelInput}`)?.focus();
    }
  }, [isAddingLabel]);

  if (!task) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={onClose} aria-label="Закрити">
          ×
        </button>

        {/* Поле заголовка */}
        <textarea
          value={title}
          onChange={handleTextareaChange}
          className={styles.titleInput}
          placeholder="Назва завдання"
          rows={1}
        />

        {/* Секція міток */}
        <div className={styles.section}>
          <div className={styles.labelsHeader}>
            <h3>Мітки</h3>
            <Button 
              onClick={() => setIsAddingLabel(!isAddingLabel)}
              variant="ghost"
              size="small"
            >
              {isAddingLabel ? '× Скасувати' : '+ Додати мітку'}
            </Button>
          </div>

          <div className={styles.labelsContainer}>
            {labels.map(label => (
              <div key={label.id} className={styles.label}>
                <span 
                  className={styles.labelColor}
                  style={{ backgroundColor: label.color }}
                />
                {label.text && (
                  <span className={styles.labelText}>{label.text}</span>
                )}
                <button 
                  className={styles.removeLabel}
                  onClick={() => setLabels(labels.filter(l => l.id !== label.id))}
                  aria-label="Видалити мітку"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          
          {isAddingLabel && (
            <div className={styles.addLabelForm}>
              <div className={styles.colorPicker}>
                {['#4bce97', '#e774bb', '#faa53d', '#9f8fef', '#e44d40'].map(color => (
                  <button
                    key={color}
                    className={`${styles.colorOption} ${newLabelColor === color ? styles.selected : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewLabelColor(color)}
                    aria-label={`Колір ${color}`}
                  />
                ))}
              </div>
              <input
                type="text"
                value={newLabelText}
                onChange={(e) => setNewLabelText(e.target.value)}
                placeholder="Назва мітки (необов'язково)"
                className={styles.labelInput}
              />
              <Button onClick={handleAddLabel}>Додати мітку</Button>
            </div>
          )}
        </div>

        {/* Кнопки дій */}
        <div className={styles.actionButtons}>
          <Button 
            onClick={handleSave}
            isLoading={isSaving}
            disabled={isSaving}
          >
            {isSaving ? 'Збереження...' : 'Зберегти зміни'}
          </Button>
          <Button 
            onClick={onClose} 
            variant="secondary"
            disabled={isSaving}
          >
            Скасувати
          </Button>
        </div>

        {/* Поточна колонка */}
        <div className={styles.section}>
          <h3>Поточна колонка:</h3>
          <p className={styles.currentColumn}>
            {columns.find(col => col.id === task.columnId)?.title}
          </p>
        </div>

        {/* Переміщення між колонками */}
        <div className={styles.section}>
          <h3>Перемістити в:</h3>
          <div className={styles.moveButtons}>
            {columns
              .filter(col => col.id !== task.columnId)
              .map(column => (
                <Button
                  key={column.id}
                  onClick={() => {
                    onMove(column.id);
                    onClose();
                  }}
                  variant="secondary"
                  disabled={isSaving}
                >
                  {column.title}
                </Button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

TaskDetailsModal.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    columnId: PropTypes.string.isRequired,
    labels: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        color: PropTypes.string.isRequired,
        text: PropTypes.string
      })
    ),
    assignedUsers: PropTypes.array,
    dueDate: PropTypes.oneOfType([
      PropTypes.instanceOf(Date),
      PropTypes.string
    ]),
  }),
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
    })
  ).isRequired,
  onClose: PropTypes.func.isRequired,
  onMove: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};