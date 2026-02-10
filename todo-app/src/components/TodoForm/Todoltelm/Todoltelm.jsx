import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  IconButton, 
  Checkbox, 
  Chip,
  Menu,
  MenuItem,
  TextField,
  Tooltip,
  Box
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Schedule as ScheduleIcon,
  Category as CategoryIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Notifications as NotificationsIcon,
  AccessTime as AccessTimeIcon
} from '@mui/icons-material';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import { es } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import useTodoStore from '../../store/todoStore';
import styles from './TodoItem.module.css';

const TodoItem = ({ 
  todo, 
  onToggleTodo, 
  onDeleteTodo, 
  onToggleImportant,
  onEditTodo 
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || '');
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    setIsEditing(true);
    handleMenuClose();
  };

  const handleSave = () => {
    if (editTitle.trim()) {
      onEditTodo(todo.id, { 
        title: editTitle.trim(),
        description: editDescription.trim()
      });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getCategoryColor = (category) => {
    switch(category) {
      case 'work': return 'primary';
      case 'study': return 'secondary';
      case 'health': return 'success';
      default: return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'work': return '💼';
      case 'study': return '📚';
      case 'health': return '🏥';
      default: return '🏠';
    }
  };

  const isOverdue = todo.dueDate && !todo.completed && isPast(new Date(todo.dueDate));

  return (
    <Card className={`${styles.todoCard} ${todo.completed ? styles.completed : ''} ${isOverdue ? styles.overdue : ''}`}>
      <CardContent className={styles.cardContent}>
        <div className={styles.todoHeader}>
          <Tooltip title={todo.completed ? "Marcar como pendiente" : "Marcar como completada"}>
            <Checkbox
              checked={todo.completed}
              onChange={() => onToggleTodo(todo.id)}
              color="primary"
              className={styles.checkbox}
              size="medium"
            />
          </Tooltip>
          
          <div className={styles.todoContent}>
            {isEditing ? (
              <Box className={styles.editForm}>
                <TextField
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={handleKeyPress}
                  autoFocus
                  fullWidth
                  variant="standard"
                  placeholder="Título de la tarea"
                  className={styles.editTitle}
                />
                <TextField
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  onKeyDown={handleKeyPress}
                  fullWidth
                  multiline
                  rows={2}
                  variant="standard"
                  placeholder="Descripción (opcional)"
                  className={styles.editDescription}
                />
                <Box className={styles.editActions}>
                  <button onClick={handleSave} className={styles.saveButton}>
                    Guardar
                  </button>
                  <button onClick={handleCancel} className={styles.cancelButton}>
                    Cancelar
                  </button>
                </Box>
              </Box>
            ) : (
              <>
                <Box className={styles.todoTitleRow}>
                  <Link to={`/todo/${todo.id}`} className={styles.todoLink}>
                    <Typography 
                      variant="h6" 
                      className={`${styles.todoTitle} ${todo.completed ? styles.strikethrough : ''}`}
                    >
                      {todo.title}
                    </Typography>
                  </Link>
                  
                  <IconButton
                    onClick={() => onToggleImportant(todo.id, todo.important)}
                    size="small"
                    className={styles.importantButton}
                  >
                    {todo.important ? (
                      <StarIcon color="warning" />
                    ) : (
                      <StarBorderIcon />
                    )}
                  </IconButton>
                </Box>
                
                {todo.description && (
                  <Typography variant="body2" color="textSecondary" className={styles.description}>
                    {todo.description}
                  </Typography>
                )}
                
                <div className={styles.todoMeta}>
                  <Tooltip title={todo.category}>
                    <Chip
                      icon={<span>{getCategoryIcon(todo.category)}</span>}
                      label={todo.category}
                      size="small"
                      color={getCategoryColor(todo.category)}
                      className={styles.chip}
                    />
                  </Tooltip>
                  
                  <Tooltip title={`Prioridad ${todo.priority}`}>
                    <Chip
                      label={todo.priority === 'high' ? 'Alta' : todo.priority === 'medium' ? 'Media' : 'Baja'}
                      size="small"
                      color={getPriorityColor(todo.priority)}
                      variant="outlined"
                      className={styles.chip}
                    />
                  </Tooltip>
                  
                  {todo.dueDate && (
                    <Tooltip title={`Vence ${format(new Date(todo.dueDate), "dd 'de' MMMM 'a las' HH:mm", { locale: es })}`}>
                      <Chip
                        icon={isOverdue ? <NotificationsIcon /> : <ScheduleIcon />}
                        label={formatDistanceToNow(new Date(todo.dueDate), { 
                          addSuffix: true, 
                          locale: es 
                        })}
                        size="small"
                        color={isOverdue ? "error" : "default"}
                        className={`${styles.chip} ${isOverdue ? styles.overdueChip : ''}`}
                      />
                    </Tooltip>
                  )}
                  
                  {todo.createdAt && (
                    <Tooltip title={`Creada ${format(new Date(todo.createdAt), "dd/MM/yyyy 'a las' HH:mm", { locale: es })}`}>
                      <Chip
                        icon={<AccessTimeIcon />}
                        label="Creada"
                        size="small"
                        variant="outlined"
                        className={styles.chip}
                      />
                    </Tooltip>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        
        {!isEditing && (
          <div className={styles.todoActions}>
            <Tooltip title="Editar">
              <IconButton onClick={handleEdit} size="small" className={styles.actionButton}>
                <EditIcon />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Eliminar">
              <IconButton 
                onClick={() => onDeleteTodo(todo)} 
                size="small" 
                className={styles.actionButton}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Más opciones">
              <IconButton onClick={handleMenuOpen} size="small" className={styles.actionButton}>
                <MoreVertIcon />
              </IconButton>
            </Tooltip>
            
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleEdit}>
                <EditIcon sx={{ mr: 1 }} /> Editar
              </MenuItem>
              <MenuItem onClick={() => onToggleImportant(todo.id, todo.important)}>
                {todo.important ? (
                  <>
                    <StarBorderIcon sx={{ mr: 1 }} /> Quitar importante
                  </>
                ) : (
                  <>
                    <StarIcon sx={{ mr: 1 }} /> Marcar como importante
                  </>
                )}
              </MenuItem>
              <MenuItem onClick={() => onEditTodo(todo.id, { priority: 'high' })}>
                <span style={{ color: '#f44336' }}>●</span> Alta prioridad
              </MenuItem>
              <MenuItem onClick={() => onEditTodo(todo.id, { priority: 'medium' })}>
                <span style={{ color: '#ff9800' }}>●</span> Prioridad media
              </MenuItem>
              <MenuItem onClick={() => onEditTodo(todo.id, { priority: 'low' })}>
                <span style={{ color: '#4caf50' }}>●</span> Baja prioridad
              </MenuItem>
              <MenuItem onClick={() => onDeleteTodo(todo)} sx={{ color: 'error.main' }}>
                <DeleteIcon sx={{ mr: 1 }} /> Eliminar
              </MenuItem>
            </Menu>
          </div>
        )}
      </CardContent>
      
      {/* Progress bar for time until due date */}
      {todo.dueDate && !todo.completed && (
        <div className={styles.progressBarContainer}>
          <div 
            className={styles.progressBar}
            style={{
              width: `${Math.max(0, Math.min(100, 
                (1 - (new Date(todo.dueDate) - new Date()) / (7 * 24 * 60 * 60 * 1000)) * 100
              ))}%`,
              backgroundColor: isOverdue ? '#f44336' : '#4caf50'
            }}
          />
        </div>
      )}
    </Card>
  );
};

export default TodoItem;