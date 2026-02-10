import React, { useState } from 'react';
import useTodoStore from './store/todoStore';
import './App.css';

function App() {
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo } = useTodoStore();
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (newTodo.trim()) {
      addTodo(newTodo);
      setNewTodo('');
    }
  };
  
  const startEditing = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };
  
  const saveEdit = (id) => {
    if (editText.trim()) {
      editTodo(id, editText);
      setEditingId(null);
      setEditText('');
    }
  };
  
  const pendingCount = todos.filter(todo => !todo.completed).length;
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>📝 Gestor de Tareas</h1>
        <p>Agrega, edita, elimina y marca tareas como completadas</p>
      </header>
      
      <main>
        <div className="todo-container">
          {/* Formulario para agregar */}
          <form onSubmit={handleSubmit} className="todo-form">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="¿Qué necesitas hacer?"
            />
            <button type="submit">Agregar Tarea</button>
          </form>
          
          {/* Estadísticas */}
          <div className="stats">
            <div className="stat-item">
              <span className="stat-label">Total:</span>
              <span className="stat-value">{todos.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pendientes:</span>
              <span className="stat-value">{pendingCount}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Completadas:</span>
              <span className="stat-value">{todos.length - pendingCount}</span>
            </div>
          </div>
          
          {/* Lista de tareas */}
          <div className="todo-list">
            {todos.length === 0 ? (
              <div className="empty-state">
                <p>🎉 No hay tareas pendientes</p>
                <p>¡Comienza agregando una tarea arriba!</p>
              </div>
            ) : (
              todos.map(todo => (
                <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                  />
                  
                  {editingId === todo.id ? (
                    <div className="edit-form">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && saveEdit(todo.id)}
                        autoFocus
                      />
                      <button onClick={() => saveEdit(todo.id)}>Guardar</button>
                      <button onClick={() => setEditingId(null)}>Cancelar</button>
                    </div>
                  ) : (
                    <>
                      <span onDoubleClick={() => startEditing(todo.id, todo.text)}>
                        {todo.text}
                      </span>
                      <div className="todo-actions">
                        <button 
                          className="edit-btn"
                          onClick={() => startEditing(todo.id, todo.text)}
                        >
                          Editar
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => deleteTodo(todo.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
          
          {/* Filtros */}
          <div className="filters">
            <button onClick={() => {}}>Todas ({todos.length})</button>
            <button onClick={() => {}}>Pendientes ({pendingCount})</button>
            <button onClick={() => {}}>Completadas ({todos.length - pendingCount})</button>
          </div>
        </div>
      </main>
      
      <footer>
        <p>© {new Date().getFullYear()} - Lista de Tareas React</p>
        <p className="hint">💡 Doble clic en una tarea para editarla</p>
      </footer>
    </div>
  );
}

export default App;