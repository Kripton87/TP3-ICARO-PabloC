import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Box } from '@mui/material';

// Components
import Header from './components/Layout/Header';
import Navigation from './components/Layout/Navigation';
import Footer from './components/Layout/Footer';

// Pages
import Home from './pages/Home/Home';
import TodoDetail from './pages/TodoDetail/TodoDetail';
import Statistics from './pages/Statistics/Statistics';
import About from './pages/About/About';
import Contact from './pages/Contact/Contact';

// Store
import useTodoStore from './store/todoStore';

// Theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#2196f3',
      light: '#64b5f6',
      dark: '#1976d2',
    },
    secondary: {
      main: '#ff9800',
      light: '#ffb74d',
      dark: '#f57c00',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
});

function App() {
  const { setMotivationQuote, setWeather } = useTodoStore();

  useEffect(() => {
    // Fetch initial data
    const fetchInitialData = async () => {
      const { fetchMotivationQuote, fetchWeather } = await import('./services/motivationAPI');
      
      const [quote, weather] = await Promise.allSettled([
        fetchMotivationQuote(),
        fetchWeather()
      ]);
      
      if (quote.status === 'fulfilled') {
        setMotivationQuote(quote.value);
      }
      
      if (weather.status === 'fulfilled') {
        setWeather(weather.value);
      }
    };

    fetchInitialData();
    
    // Refresh quote every 30 minutes
    const interval = setInterval(async () => {
      const { fetchMotivationQuote } = await import('./services/motivationAPI');
      const quote = await fetchMotivationQuote();
      setMotivationQuote(quote);
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [setMotivationQuote, setWeather]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Header />
          <Navigation />
          
          <Container component="main" sx={{ flexGrow: 1, py: 4, mt: 8 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/todo/:id" element={<TodoDetail />} />
              <Route path="/statistics" element={<Statistics />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
            </Routes>
          </Container>
          
          <Footer />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
