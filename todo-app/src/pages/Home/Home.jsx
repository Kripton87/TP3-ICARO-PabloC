import React, { useState, useEffect } from 'react';
import { 
  Grid, 
  Paper, 
  Typography, 
  Box, 
  ToggleButton, 
  ToggleButtonGroup,
  Chip,
  IconButton,
  Snackbar,
  Alert,
  Card,
  CardContent,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  ViewList as ViewListIcon,
  CheckCircle as CheckCircleIcon,
  PendingActions as PendingActionsIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Today as TodayIcon,
  Label as LabelIcon
} from '@mui/icons-material';

// Components
import TodoForm from '../../components/TodoForm/TodoForm';
import TodoList from '../../components/TodoList/TodoList';
import TodoStats from '../../components/Stats/TodoStats';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import ErrorMessage from '../../components/UI/ErrorMessage';
import EmptyState from '../../components/UI/EmptyState';

// Store
import useTodoStore from '../../store/todoStore';

// Hooks
import useForm from '../../hooks/useForm';

// Styles
import styles from './Home.module.css';

const Home = () => {
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('created');
  const [showCompleted, setShowCompleted] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  const { 
    todos, 
    loading, 
    error, 
    motivationQuote,
    weather,
    getTodosByFilter,
    getStats,
    clearCompleted,
    toggleTodo,
    deleteTodo,
    updateTodo,
    addTodo
  } = useTodoStore();
  
  // Form hook para búsqueda y filtros avanzados
  const { formData, handleChange } = useForm({
    category: 'all',
    priority: 'all',
    dueDate: ''
  });
  
  // Filtrar y ordenar tareas
  const filteredTodos = React.useMemo(() => {
    let result = getTodosByFilter(filter);
    
    // Búsqueda por texto
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(todo => 
        todo.title.toLowerCase().includes(query) || 
        (todo.description && todo.description.toLowerCase().includes(query))
      );
    }
    
    // Filtros adicionales
    if (formData.category !== 'all') {
      result = result.filter(todo => todo.category === formData.category);
    }
    
    if (formData.priority !== 'all') {
      result = result.filter(todo => todo.priority === formData.priority);
    }
    
    if (formData.dueDate) {
      const selectedDate = new Date(formData.dueDate).toDateString();
      result = result.filter(todo => {
        if (!todo.dueDate) return false;
        return new Date(todo.dueDate).toDateString() === selectedDate;
      });
    }
    
    // Ordenar
    result.sort((a, b) => {
      switch(sortBy) {
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'dueDate':
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'title':
          return a.title.localeCompare(b.title);
        default: // 'created'
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
    
    return result;
  }, [todos, filter, searchQuery, formData, sortBy, getTodosByFilter]);
  
  const stats = getStats();
  
  const handleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setFilter(newFilter);
    }
  };
  
  const handleViewChange = (event, newView) => {
    if (newView !== null) {
      setView(newView);
    }
  };
  
  const handleSortChange = (event) => {
    setSortBy(event.target.value);
  };
  
  const handleQuickAdd = () => {
    const title = prompt('¿Qué tarea quieres agregar?');
    if (title && title.trim()) {
      addTodo({
        title: title.trim(),
        priority: 'medium',
        category: 'personal'
      });
      showSnackbar('Tarea agregada exitosamente', 'success');
    }
  };
  
  const handleToggleImportant = (id, currentImportant) => {
    updateTodo(id, { important: !currentImportant });
    showSnackbar(
      currentImportant ? 'Tarea marcada como normal' : 'Tarea marcada como importante', 
      'info'
    );
  };
  
  const handleDeleteWithUndo = (todo) => {
    deleteTodo(todo.id);
    
    // Snackbar con opción de deshacer
    setSnackbar({
      open: true,
      message: `Tarea "${todo.title}" eliminada`,
      severity: 'info',
      action: (
        <button 
          onClick={() => {
            addTodo(todo);
            setSnackbar({ ...snackbar, open: false });
          }}
          className={styles.undoButton}
        >
          Deshacer
        </button>
      )
    });
  };
  
  const handleCompleteAll = () => {
    const pendingTodos = todos.filter(todo => !todo.completed);
    pendingTodos.forEach(todo => toggleTodo(todo.id));
    showSnackbar(`${pendingTodos.length} tareas marcadas como completadas`, 'success');
  };
  
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };
  
  // Cargar datos iniciales
  useEffect(() => {
    if (todos.length === 0 && !loading) {
      // Datos de ejemplo para demostración
      const sampleTodos = [
        {
          id: 1,
          title: 'Completar proyecto React',
          description: 'Terminar la aplicación de lista de tareas',
          completed: false,
          priority: 'high',
          category: 'work',
          createdAt: new Date().toISOString(),
          dueDate: new Date(Date.now() + 86400000).toISOString(), // Mañana
          important: true
        },
        {
          id: 2,
          title: 'Comprar víveres',
          description: 'Leche, pan, frutas y verduras',
          completed: false,
          priority: 'medium',
          category: 'personal',
          createdAt: new Date().toISOString(),
          important: false
        },
        {
          id: 3,
          title: 'Revisar correo electrónico',
          description: 'Responder mensajes importantes',
          completed: true,
          priority: 'low',
          category: 'work',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          important: false
        }
      ];
      
      sampleTodos.forEach(todo => addTodo(todo));
    }
  }, [todos.length, loading, addTodo]);
  
  if (loading && todos.length === 0) {
    return <LoadingSpinner message="Cargando tus tareas..." />;
  }
  
  if (error) {
    return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;
  }
  
  return (
    <div className={styles.homeContainer}>
      <Grid container spacing={3}>
        {/* Header con Información */}
        <Grid item xs={12}>
          <Paper elevation={3} className={styles.headerPaper}>
            <Box className={styles.headerContent}>
              <Box className={styles.headerMain}>
                <Typography variant="h4" component="h1" gutterBottom>
                  📝 Mi Gestor de Tareas
                </Typography>
                <Typography variant="subtitle1" color="textSecondary">
                  Organiza tu día de manera eficiente
                </Typography>
              </Box>
              
              <Box className={styles.headerInfo}>
                {weather && (
                  <Chip 
                    icon={<TodayIcon />}
                    label={`${weather.city}: ${weather.temp}°C - ${weather.description}`}
                    variant="outlined"
                    className={styles.weatherChip}
                  />
                )}
                
                {motivationQuote && (
                  <Box className={styles.quoteBox}>
                    <Typography variant="caption" fontStyle="italic">
                      "{motivationQuote.content.substring(0, 60)}..."
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>
        
        {/* Panel de Estadísticas Rápidas */}
        <Grid item xs={12}>
          <TodoStats 
            stats={stats}
            onCompleteAll={handleCompleteAll}
            onClearCompleted={() => {
              clearCompleted();
              showSnackbar('Tareas completadas eliminadas', 'info');
            }}
          />
        </Grid>
        
        {/* Barra de Búsqueda y Filtros */}
        <Grid item xs={12}>
          <Paper elevation={2} className={styles.searchPaper}>
            <Box className={styles.searchContainer}>
              <TextField
                fullWidth
                placeholder="Buscar tareas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setSearchQuery('')} size="small">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                size="small"
                className={styles.searchInput}
              />
              
              <Box className={styles.filterControls}>
                <TextField
                  select
                  label="Ordenar por"
                  value={sortBy}
                  onChange={handleSortChange}
                  SelectProps={{ native: true }}
                  size="small"
                  className={styles.sortSelect}
                >
                  <option value="created">Más recientes</option>
                  <option value="priority">Prioridad</option>
                  <option value="dueDate">Fecha límite</option>
                  <option value="title">Alfabético</option>
                </TextField>
                
                <TextField
                  select
                  name="category"
                  label="Categoría"
                  value={formData.category}
                  onChange={handleChange}
                  SelectProps={{ native: true }}
                  size="small"
                  className={styles.filterSelect}
                >
                  <option value="all">Todas las categorías</option>
                  <option value="personal">Personal</option>
                  <option value="work">Trabajo</option>
                  <option value="study">Estudio</option>
                  <option value="health">Salud</option>
                </TextField>
                
                <TextField
                  select
                  name="priority"
                  label="Prioridad"
                  value={formData.priority}
                  onChange={handleChange}
                  SelectProps={{ native: true }}
                  size="small"
                  className={styles.filterSelect}
                >
                  <option value="all">Todas las prioridades</option>
                  <option value="high">Alta</option>
                  <option value="medium">Media</option>
                  <option value="low">Baja</option>
                </TextField>
                
                <TextField
                  type="date"
                  name="dueDate"
                  label="Fecha límite"
                  value={formData.dueDate}
                  onChange={handleChange}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  className={styles.dateInput}
                />
              </Box>
            </Box>
          </Paper>
        </Grid>
        
        {/* Panel de Acciones Rápidas */}
        <Grid item xs={12}>
          <Paper elevation={1} className={styles.quickActionsPaper}>
            <Box className={styles.quickActions}>
              <button 
                onClick={handleQuickAdd}
                className={styles.quickActionButton}
              >
                <AddIcon /> Agregar Rápido
              </button>
              
              <button 
                onClick={handleCompleteAll}
                className={styles.quickActionButton}
                disabled={stats.pending === 0}
              >
                <CheckCircleIcon /> Completar Todas
              </button>
              
              <ToggleButtonGroup
                value={filter}
                exclusive
                onChange={handleFilterChange}
                size="small"
                className={styles.filterButtons}
              >
                <ToggleButton value="all">
                  <ViewListIcon sx={{ mr: 1 }} />
                  Todas ({todos.length})
                </ToggleButton>
                <ToggleButton value="active">
                  <PendingActionsIcon sx={{ mr: 1 }} />
                  Pendientes ({stats.pending})
                </ToggleButton>
                <ToggleButton value="completed">
                  <CheckCircleIcon sx={{ mr: 1 }} />
                  Completadas ({stats.completed})
                </ToggleButton>
              </ToggleButtonGroup>
              
              <ToggleButtonGroup
                value={view}
                exclusive
                onChange={handleViewChange}
                size="small"
              >
                <ToggleButton value="list">Lista</ToggleButton>
                <ToggleButton value="grid">Cuadrícula</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Paper>
        </Grid>
        
        {/* Formulario para Agregar Tareas (Expandible) */}
        <Grid item xs={12}>
          <TodoForm 
            onSuccess={(todo) => showSnackbar(`Tarea "${todo.title}" agregada`, 'success')}
          />
        </Grid>
        
        {/* Lista de Tareas */}
        <Grid item xs={12}>
          {filteredTodos.length > 0 ? (
            <TodoList 
              todos={filteredTodos} 
              view={view}
              onToggleTodo={toggleTodo}
              onDeleteTodo={handleDeleteWithUndo}
              onToggleImportant={handleToggleImportant}
              onEditTodo={(id, updates) => {
                updateTodo(id, updates);
                showSnackbar('Tarea actualizada', 'success');
              }}
              emptyMessage={
                searchQuery || formData.category !== 'all' || formData.priority !== 'all'
                  ? "No se encontraron tareas con los filtros aplicados"
                  : "No hay tareas aún. ¡Agrega tu primera tarea!"
              }
            />
          ) : (
            <EmptyState 
              title={
                searchQuery 
                  ? "No se encontraron tareas"
                  : "¡Lista vacía!"
              }
              message={
                searchQuery
                  ? "Intenta con otros términos de búsqueda"
                  : "Comienza agregando una tarea usando el formulario arriba"
              }
              icon={searchQuery ? "🔍" : "📝"}
              action={
                searchQuery && (
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      formData.category = 'all';
                      formData.priority = 'all';
                      formData.dueDate = '';
                    }}
                    className={styles.clearFiltersButton}
                  >
                    Limpiar filtros
                  </button>
                )
              }
            />
          )}
        </Grid>
        
        {/* Panel de Resumen */}
        <Grid item xs={12}>
          <Paper elevation={1} className={styles.summaryPaper}>
            <Box className={styles.summaryContent}>
              <Typography variant="subtitle2" color="textSecondary">
                Resumen del día:
              </Typography>
              <Box className={styles.summaryStats}>
                <Chip 
                  label={`${stats.pending} pendientes`}
                  color="warning"
                  variant="outlined"
                  size="small"
                />
                <Chip 
                  label={`${stats.completed} completadas`}
                  color="success"
                  variant="outlined"
                  size="small"
                />
                <Chip 
                  label={`${todos.filter(t => t.important).length} importantes`}
                  color="error"
                  variant="outlined"
                  size="small"
                />
                <Chip 
                  icon={<TodayIcon />}
                  label={`${todos.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && !t.completed).length} vencidas`}
                  color="error"
                  size="small"
                />
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          className={styles.snackbar}
        >
          {snackbar.message}
          {snackbar.action}
        </Alert>
      </Snackbar>
      
      {/* Botón flotante para agregar tareas */}
      <button 
        onClick={handleQuickAdd}
        className={styles.floatingButton}
        title="Agregar tarea rápida"
      >
        <AddIcon />
      </button>
    </div>
  );
};

export default Home;