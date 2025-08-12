import React from 'react';
import styles from './LabelsList.module.css';
import LabelItem from './LabelItem';

function LabelsList ({ labels }) {
    if (!labels || labels.lenght ===0 ) return null;

    return (
        <div className={styles.labelsList}>
            {labels.map((label, index) => (
                <LabelItem key={index} label={label} />
            ))}
        </div>
        
    );

}

export default LabelsList;