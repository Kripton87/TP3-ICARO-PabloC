import React from 'react';
import { NavLink } from 'react-router-dom';
import { AppBar, Toolbar, Box, Button, Badge } from '@mui/material';
import {
  Home as HomeIcon,
  BarChart as BarChartIcon,
  Info as InfoIcon,
  ContactMail as ContactIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import useTodoStore from '../../store/todoStore';
import styles from './Layout.module.css';

const Navigation = () => {
  const { getStats } = useTodoStore();
  const stats = getStats();
  
  const navItems = [
    { path: '/', label: 'Inicio', icon: <HomeIcon /> },
    { 
      path: '/statistics', 
      label: 'Estadísticas', 
      icon: <BarChartIcon />,
      badge: stats.total > 0 ? stats.completionRate : null
    },
    { path: '/about', label: 'Acerca de', icon: <InfoIcon /> },
    { path: '/contact', label: 'Contacto', icon: <ContactIcon /> },
  ];

  return (
    <AppBar position="fixed" sx={{ top: 64, backgroundColor: 'white', color: 'text.primary' }}>
      <Toolbar variant="dense" className={styles.navToolbar}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={NavLink}
              to={item.path}
              startIcon={item.icon}
              className={styles.navButton}
              sx={{
                '&.active': {
                  backgroundColor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                },
              }}
            >
              {item.label}
              {item.badge !== null && (
                <Badge 
                  badgeContent={`${item.badge}%`} 
                  color="success"
                  sx={{ ml: 1 }}
                />
              )}
            </Button>
          ))}
        </Box>
        
        <Box display="flex" alignItems="center" gap={2}>
          <Box display="flex" alignItems="center" gap={0.5}>
            <CheckCircleIcon color="success" fontSize="small" />
            <span className={styles.statText}>
              {stats.completed}/{stats.total} completadas
            </span>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navigation;