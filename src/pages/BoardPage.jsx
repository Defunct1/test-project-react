import { useState } from "react";
import styles from './BoardPage.module.css';
import Column from '@components/board/column/Column.jsx';

export default function BoardPage() {
    const [columns, setColumns] = useState([
        {
            id: 'todo',
            title: 'To Do',
            tasks: [
                { id: 'task1', text: 'Написати документацію' },
                { id: 'task2', text: 'Зробити рефакторинг' }
            ]
        },
        {
            id: 'progress',
            title: 'In Progress',
            tasks: [
                { id: 'task3', text: 'Створити компонент BoardPage' }
            ]
        },
        {
            id: 'done',
            title: 'Done',
            tasks: [
                { id: 'task4', text: 'Налаштувати структуру проєкту' }
            ]
        },
    ]);

    const moveTask = (taskId, fromColumnId, toColumnId) => {
        setColumns(prevColumns => {
            const fromColumn = prevColumns.find(col => col.id === fromColumnId);
            const task = fromColumn.tasks.find(t => t.id === taskId);

            return prevColumns.map(col => {
                if (col.id === fromColumnId) {
                    return { ...col, tasks: col.tasks.filter(t => t.id !== taskId) };
                }
                if (col.id === toColumnId) {
                    return { ...col, tasks: [...col.tasks, task] };
                }
                return col;
            });
        });
    };

    const addTask = (columnId, text) => {
        setColumns(prevColumns =>
            prevColumns.map(column =>
                column.id === columnId
                    ? { ...column, tasks: [...column.tasks, { id: `task${Date.now()}`, text }] }
                    : column
            )
        );
    };

    const handleAddColumn = (columnId, position) => {
        setColumns(prevColumns => {
            const newColumn = {
                id: `col_${Date.now()}`,
                title: 'Нова колонка',
                tasks: []
            };

            const index = prevColumns.findIndex(col => col.id === columnId);
            if (index === -1) return prevColumns;

            const newColumns = [...prevColumns];
            if (position === 'before') {
                newColumns.splice(index, 0, newColumn);
            } else if (position === 'after') {
                newColumns.splice(index + 1, 0, newColumn);
            }

            return newColumns;
        });
    };

    return (
        <div className={styles.board}>
            {columns.map(columnItem => (
                <Column 
                    key={columnItem.id} 
                    column={columnItem} 
                    moveTask={moveTask} 
                    addTask={addTask} 
                    columns={columns} 
                    onAddColumn={handleAddColumn} 
                />
            ))}
        </div>
    );
}
    