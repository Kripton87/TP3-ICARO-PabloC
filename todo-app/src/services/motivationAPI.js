import axios from 'axios';

const API_URL = 'https://api.quotable.io';

export const fetchMotivationQuote = async () => {
  try {
    const response = await axios.get(`${API_URL}/random?tags=motivation|inspirational`);
    return {
      content: response.data.content,
      author: response.data.author,
      success: true
    };
  } catch (error) {
    console.error('Error fetching motivation quote:', error);
    return {
      content: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
      author: "Robert Collier",
      success: false
    };
  }
};

export const fetchWeather = async (city = 'Buenos Aires') => {
  try {
    // Nota: Necesitarías una API key real para OpenWeatherMap
    // Esta es una implementación simulada para el ejemplo
    const mockWeather = {
      temp: Math.floor(Math.random() * 30) + 15,
      description: ['Soleado', 'Parcialmente nublado', 'Despejado'][Math.floor(Math.random() * 3)],
      city: city,
      icon: '☀️'
    };
    
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      ...mockWeather,
      success: true
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return {
      temp: 22,
      description: 'Despejado',
      city: 'Buenos Aires',
      icon: '☀️',
      success: false
    };
  }
};