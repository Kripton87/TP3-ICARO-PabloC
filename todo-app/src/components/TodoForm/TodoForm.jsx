import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Box, 
  Paper, 
  IconButton,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText
} from '@mui/material';
import {
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Today as TodayIcon,
  PriorityHigh as PriorityHighIcon,
  Category as CategoryIcon
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { es } from 'date-fns/locale';
import useForm from '../../hooks/useForm';
import useTodoStore from '../../store/todoStore';
import styles from './TodoForm.module.css';

const TodoForm = ({ onSuccess }) => {
  const [expanded, setExpanded] = useState(false);
  const addTodo = useTodoStore((state) => state.addTodo);
  
  const { 
    formData, 
    errors, 
    handleChange, 
    handleSubmit, 
    resetForm, 
    validateForm,
    setFormData 
  } = useForm({
    title: '',
    description: '',
    priority: 'medium',
    category: 'personal',
    dueDate: null
  });

  const validators = {
    title: (value) => !value.trim() ? 'El título es requerido' : '',
    description: (value) => value.length > 500 ? 'La descripción es demasiado larga' : ''
  };

  const onSubmit = (data) => {
    if (validateForm(validators)) {
      const newTodo = {
        title: data.title.trim(),
        description: data.description.trim(),
        priority: data.priority,
        category: data.category,
        dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : null,
        important: false
      };
      
      addTodo(newTodo);
      resetForm();
      setExpanded(false);
      
      if (onSuccess) {
        onSuccess(newTodo);
      }
    }
  };

  const handleQuickAdd = () => {
    const title = prompt('¿Qué tarea quieres agregar rápidamente?');
    if (title && title.trim()) {
      addTodo({
        title: title.trim(),
        priority: 'medium',
        category: 'personal'
      });
      
      if (onSuccess) {
        onSuccess({ title: title.trim() });
      }
    }
  };

  const priorityOptions = [
    { value: 'low', label: 'Baja', color: '#4caf50', icon: '🟢' },
    { value: 'medium', label: 'Media', color: '#ff9800', icon: '🟡' },
    { value: 'high', label: 'Alta', color: '#f44336', icon: '🔴' }
  ];

  const categoryOptions = [
    { value: 'personal', label: 'Personal', icon: '🏠' },
    { value: 'work', label: 'Trabajo', icon: '💼' },
    { value: 'study', label: 'Estudio', icon: '📚' },
    { value: 'health', label: 'Salud', icon: '🏥' },
    { value: 'shopping', label: 'Compras', icon: '🛒' },
    { value: 'finance', label: 'Finanzas', icon: '💰' }
  ];

  return (
    <Paper elevation={3} className={styles.formContainer}>
      <Box className={styles.formHeader}>
        <h3 className={styles.formTitle}>
          <AddIcon className={styles.formTitleIcon} />
          Agregar Nueva Tarea
        </h3>
        
        <Box className={styles.headerActions}>
          <Button
            onClick={handleQuickAdd}
            variant="outlined"
            size="small"
            className={styles.quickAddButton}
          >
            Agregar Rápido
          </Button>
          
          <IconButton
            onClick={() => setExpanded(!expanded)}
            className={styles.expandButton}
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </Box>
      
      <Collapse in={expanded}>
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <Box className={styles.formGrid}>
            <TextField
              name="title"
              label="Título de la tarea *"
              value={formData.title}
              onChange={handleChange}
              fullWidth
              variant="outlined"
              className={styles.titleInput}
              placeholder="¿Qué necesitas hacer?"
              error={!!errors.title}
              helperText={errors.title}
              required
            />
            
            <TextField
              name="description"
              label="Descripción"
              value={formData.description}
              onChange={handleChange}
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              className={styles.descriptionInput}
              placeholder="Detalles adicionales (opcional)"
              error={!!errors.description}
              helperText={errors.description || `${formData.description.length}/500 caracteres`}
            />
            
            <Box className={styles.formRow}>
              <FormControl fullWidth className={styles.selectControl}>
                <InputLabel>Prioridad</InputLabel>
                <Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  label="Prioridad"
                  className={styles.select}
                >
                  {priorityOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <Box className={styles.selectOption}>
                        <span style={{ marginRight: 8 }}>{option.icon}</span>
                        <span style={{ color: option.color, fontWeight: 500 }}>
                          {option.label}
                        </span>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl fullWidth className={styles.selectControl}>
                <InputLabel>Categoría</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  label="Categoría"
                  className={styles.select}
                >
                  {categoryOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <Box className={styles.selectOption}>
                        <span style={{ marginRight: 8 }}>{option.icon}</span>
                        {option.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Box className={styles.formRow}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
                <DatePicker
                  label="Fecha límite (opcional)"
                  value={formData.dueDate}
                  onChange={(newValue) => {
                    setFormData({ ...formData, dueDate: newValue });
                  }}
                  renderInput={(params) => (
                    <TextField 
                      {...params} 
                      fullWidth 
                      className={styles.datePicker}
                    />
                  )}
                  disablePast={false}
                />
              </LocalizationProvider>
            </Box>
            
            <Box className={styles.formActions}>
              <Button
                type="button"
                onClick={() => {
                  resetForm();
                  setExpanded(false);
                }}
                variant="outlined"
                className={styles.cancelButton}
              >
                Cancelar
              </Button>
              
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                className={styles.submitButton}
                disabled={!formData.title.trim()}
              >
                Agregar Tarea
              </Button>
            </Box>
          </Box>
        </form>
      </Collapse>
      
      {!expanded && (
        <Box className={styles.collapsedForm}>
          <TextField
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Escribe una tarea y presiona Enter..."
            fullWidth
            variant="standard"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && formData.title.trim()) {
                handleSubmit(onSubmit)(e);
              }
            }}
            InputProps={{
              endAdornment: formData.title.trim() && (
                <IconButton
                  onClick={(e) => handleSubmit(onSubmit)(e)}
                  size="small"
                  className={styles.quickSubmitButton}
                >
                  <AddIcon />
                </IconButton>
              )
            }}
          />
        </Box>
      )}
    </Paper>
  );
};

export default TodoForm;