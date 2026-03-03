import React, { useState, useEffect } from 'react';
import './index.css';
import Login from './Login';
import { account, databases, DATABASE_ID, COLLECTION_ID, ID } from './lib/appwrite';
import { Query } from 'appwrite';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all');

  // Check for session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await account.get();
        setCurrentUser(session);
        fetchTodos(session.$id);
      } catch (error) {
        console.log("No active session");
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const fetchTodos = async (userId) => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_ID,
        [Query.equal('userId', userId)]
      );
      setTodos(response.documents);
    } catch (error) {
      console.error("Error fetching todos:", error);
      // If database is not setup yet, it will fail here
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async ({ name, email, password }) => {
    await account.create(ID.unique(), email, password, name);
    await handleLogin(email, password);
  };

  const handleLogin = async (email, password) => {
    await account.createEmailPasswordSession(email, password);
    const session = await account.get();
    setCurrentUser(session);
    setLoading(true);
    fetchTodos(session.$id);
  };

  const handleLogout = async () => {
    await account.deleteSession('current');
    setCurrentUser(null);
    setTodos([]);
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;

    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        {
          userId: currentUser.$id,
          taskName: inputValue,
          completed: false
        }
      );
      setTodos([response, ...todos]);
      setInputValue('');
    } catch (error) {
      alert("Error adding todo. Make sure your Appwrite Database and Collection IDs are configured in lib/appwrite.js");
    }
  };

  const toggleTodo = async (id, currentStatus) => {
    try {
      const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        id,
        {
          completed: !currentStatus
        }
      );
      setTodos(todos.map(todo =>
        todo.$id === id ? response : todo
      ));
    } catch (error) {
      console.error("Error toggling todo:", error);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
      setTodos(todos.filter(todo => todo.$id !== id));
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  if (loading && !currentUser) {
    return (
      <div className="app-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="app-container">
        <Login onLogin={handleLogin} onSignup={handleSignup} />
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="header">
        <div className="user-info">
          <span>Welcome, <strong>{currentUser.name}</strong></span>
        </div>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </div>

      <h1>Task Master</h1>

      <form className="input-group" onSubmit={addTodo}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="submit" className="btn-add">Add</button>
      </form>

      <div className="filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Active
        </button>
        <button
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed
        </button>
      </div>

      <ul className="todo-list">
        {filteredTodos.map(todo => (
          <li key={todo.$id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <div
              className={`checkbox ${todo.completed ? 'checked' : ''}`}
              onClick={() => toggleTodo(todo.$id, todo.completed)}
            />
            <span className="todo-text">{todo.taskName}</span>
            <button
              className="btn-delete"
              onClick={() => deleteTodo(todo.$id)}
              aria-label="Delete task"
            >
              ×
            </button>
          </li>
        ))}
        {filteredTodos.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '1rem' }}>
            No tasks found.
          </p>
        )}
      </ul>
    </div>
  );
}

export default App;
