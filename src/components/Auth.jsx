import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/services/firebase';
import Button from '@/components/ui/button/Button';
import styles from './Auth.module.css';

const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Валідація перед відправкою
    if (!email || !password) {
      setError('Будь ласка, заповніть всі поля');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Успішний вхід - користувач тепер доступний через auth.currentUser
    } catch (err) {
      // Більш зрозумілі повідомлення про помилки
      switch (err.code) {
        case 'auth/invalid-email':
          setError('Невірний формат email');
          break;
        case 'auth/user-not-found':
          setError('Користувача не знайдено');
          break;
        case 'auth/wrong-password':
          setError('Невірний пароль');
          break;
        default:
          setError('Помилка входу. Спробуйте ще раз');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <form onSubmit={handleLogin} className={styles.authForm}>
        <h2 className={styles.title}>Увійти в систему</h2>
        
        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.inputGroup}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ваш email"
            required
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ваш пароль"
            required
            className={styles.input}
          />
        </div>

        <Button 
          type="submit" 
          variant="primary"
          isLoading={isLoading}
          fullWidth
        >
          {isLoading ? 'Вхід...' : 'Увійти'}
        </Button>
      </form>
    </div>
  );
};

export default Auth;