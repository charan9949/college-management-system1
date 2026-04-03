import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, CircularProgress, InputAdornment, MenuItem, IconButton } from '@mui/material';
import { Person, Email, Lock, Visibility, VisibilityOff, Badge } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all fields'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
      position: 'relative', overflow: 'hidden',
    }}>
      <Box sx={{
        position: 'absolute', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)',
        top: -100, left: -100, animation: 'float 7s ease-in-out infinite',
      }} />

      <Card sx={{
        p: 5, width: '100%', maxWidth: 440,
        background: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
      }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{
            width: 56, height: 56, borderRadius: 3, mx: 'auto', mb: 2,
            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#fff',
            boxShadow: '0 0 30px rgba(6,182,212,0.3)',
          }}>
            C
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Create Account</Typography>
          <Typography variant="body2" color="text.secondary">Join the College Management System</Typography>
        </Box>

        <form onSubmit={handleSubmit}>
          <TextField
            id="register-name"
            fullWidth label="Full Name" name="name" value={form.name}
            onChange={handleChange} sx={{ mb: 2 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#64748b' }} /></InputAdornment> }}
          />
          <TextField
            id="register-email"
            fullWidth label="Email Address" name="email" type="email" value={form.email}
            onChange={handleChange} sx={{ mb: 2 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#64748b' }} /></InputAdornment> }}
          />
          <TextField
            id="register-password"
            fullWidth label="Password" name="password" type={showPassword ? 'text' : 'password'}
            value={form.password} onChange={handleChange} sx={{ mb: 2 }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#64748b' }} /></InputAdornment>,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} size="small">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            id="register-role"
            fullWidth select label="Role" name="role" value={form.role}
            onChange={handleChange} sx={{ mb: 3 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Badge sx={{ color: '#64748b' }} /></InputAdornment> }}
          >
            <MenuItem value="STUDENT">Student</MenuItem>
            <MenuItem value="FACULTY">Faculty</MenuItem>
            <MenuItem value="ADMIN">Admin</MenuItem>
          </TextField>
          <Button
            id="register-submit"
            type="submit" fullWidth variant="contained" size="large" disabled={loading}
            sx={{
              py: 1.5, fontWeight: 700, fontSize: 15,
              background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
              boxShadow: '0 4px 15px rgba(6,182,212,0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #0891b2 0%, #2563eb 100%)',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.3s',
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
          </Button>
        </form>

        <Typography variant="body2" sx={{ textAlign: 'center', mt: 3, color: '#94a3b8' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#22d3ee', fontWeight: 600 }}>Sign In</Link>
        </Typography>
      </Card>
    </Box>
  );
}
