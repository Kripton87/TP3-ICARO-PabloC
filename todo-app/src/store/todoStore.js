import { create } from 'zustand';

const useTodoStore = create((set) => ({
  todos: [
    { id: 1, text: 'Aprender React', completed: true },
    { id: 2, text: 'Crear lista de tareas', completed: false },
    { id: 3, text: 'Estudiar hooks', completed: false }
  ],
  
  addTodo: (text) => set((state) => ({
    todos: [...state.todos, { id: Date.now(), text, completed: false }]
  })),
  
  toggleTodo: (id) => set((state) => ({
    todos: state.todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    )
  })),
  
  deleteTodo: (id) => set((state) => ({
    todos: state.todos.filter(todo => todo.id !== id)
  })),
  
  editTodo: (id, newText) => set((state) => ({
    todos: state.todos.map(todo =>
      todo.id === id ? { ...todo, text: newText } : todo
    )
  }))
}));

export default useTodoStore;