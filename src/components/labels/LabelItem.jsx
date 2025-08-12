import React from 'react';
import styles from './LabelItem.module.css';

function LabelItem ({ label }) {
    if (!label) return null;
    const { color, text } = label;
    return (
        <div className={styles.labelItem} style={{ backgroundColor: color }}>
            <span className={styles.labelText}>{text}</span>
        </div>
    );


}

export default LabelItem;