import React, { useState } from 'react';
import styles from './LabelEditor.module.css';
import { v4 as uuidv4 } from 'uuid';


function LabelEditor ({ onSave, onCancel, initialLabel = {}}) {
    const [text, setText] = useState(initialLabel || '');
    const [color, setColor] = useState(initialLabel.color || '#cccccc');



    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        const newLabel = {
            id: uuidv4(), 
            text,
            color
        };
        onSave(newLabel);
        setText('');
        setColor('#cccccc');
    };

    return (
        <form className={styles.labelEditor} onSubmit={handleSubmit}>
            <input 
            type="text"
            placeholder='Назва мітки'
            value={text}
            onChange={(e) => setText(e.target.value)}
            />
            <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            />
            <div className={styles.buttons}>
                <button type="submit">Зберегти</button>
                {onCancel && <button type="button" onClick={onCancel}>Скасувати</button>}
            </div>

        </form>
    );
}

export default LabelEditor;