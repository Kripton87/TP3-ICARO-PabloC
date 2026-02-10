import { useState, useCallback } from 'react';

const useForm = (initialState = {}) => {
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const handleSubmit = useCallback((callback) => (e) => {
    e.preventDefault();
    callback(formData);
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData(initialState);
    setErrors({});
  }, [initialState]);

  const validateField = useCallback((name, validator) => {
    const error = validator(formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  }, [formData]);

  const validateForm = useCallback((validators) => {
    const newErrors = {};
    Object.keys(validators).forEach(key => {
      const error = validators[key](formData[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  return {
    formData,
    errors,
    handleChange,
    handleSubmit,
    resetForm,
    validateField,
    validateForm,
    setFormData
  };
};

export default useForm;