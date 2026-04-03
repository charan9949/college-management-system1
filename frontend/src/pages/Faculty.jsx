import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, IconButton, Chip, InputAdornment, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TablePagination
} from '@mui/material';
import { Add, Edit, Delete, Search, School } from '@mui/icons-material';
import { facultyAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const initialForm = {
  name: '', email: '', password: '', employeeId: '', department: '',
  designation: '', qualification: '', experienceYears: 0, phone: ''
};

export default function Faculty() {
  const { isAdmin } = useAuth();
  const [faculty, setFaculty] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const fetchFaculty = useCallback(async () => {
    try {
      const res = await facultyAPI.getAll({ page, size, search: search || undefined });
      setFaculty(res.data.data.content);
      setTotal(res.data.data.totalElements);
    } catch (err) { console.error(err); }
  }, [page, size, search]);

  useEffect(() => { fetchFaculty(); }, [fetchFaculty]);

  const handleOpen = (f = null) => {
    if (f) { setEditId(f.id); setForm({ ...f, password: '' }); }
    else { setEditId(null); setForm(initialForm); }
    setDialog(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.employeeId || !form.department || !form.designation) {
      toast.error('Please fill required fields'); return;
    }
    if (!editId && !form.password) { toast.error('Password is required'); return; }
    setLoading(true);
    try {
      if (editId) { await facultyAPI.update(editId, form); toast.success('Faculty updated'); }
      else { await facultyAPI.create(form); toast.success('Faculty created'); }
      setDialog(false); fetchFaculty();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this faculty member?')) return;
    try { await facultyAPI.delete(id); toast.success('Faculty deleted'); fetchFaculty(); }
    catch (err) { toast.error('Delete failed'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Faculty</Typography>
          <Typography color="text.secondary">Manage faculty members</Typography>
        </Box>
        {isAdmin() && (
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}
            sx={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', fontWeight: 600 }}>
            Add Faculty
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 3, p: 2 }}>
        <TextField fullWidth placeholder="Search faculty..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small"
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#64748b' }} /></InputAdornment> }}
        />
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                <TableCell>Faculty</TableCell>
                <TableCell>Employee ID</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Designation</TableCell>
                <TableCell>Experience</TableCell>
                {isAdmin() && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {faculty.map((f) => (
                <TableRow key={f.id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: '#06b6d422', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <School sx={{ color: '#22d3ee', fontSize: 18 }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{f.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{f.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><Chip label={f.employeeId} size="small" sx={{ fontWeight: 600, bgcolor: '#6366f122', color: '#818cf8' }} /></TableCell>
                  <TableCell>{f.department}</TableCell>
                  <TableCell>{f.designation}</TableCell>
                  <TableCell>{f.experienceYears ? `${f.experienceYears} yrs` : '—'}</TableCell>
                  {isAdmin() && (
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleOpen(f)} sx={{ color: '#818cf8' }}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(f.id)} sx={{ color: '#ef4444' }}><Delete fontSize="small" /></IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {faculty.length === 0 && (
                <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>No faculty found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={size}
          onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setSize(parseInt(e.target.value)); setPage(0); }}
          sx={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />
      </Card>

      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>{editId ? 'Edit Faculty' : 'Add New Faculty'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Grid>
            {!editId && <Grid item xs={12} sm={6}><TextField fullWidth label="Password *" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Grid>}
            <Grid item xs={12} sm={6}><TextField fullWidth label="Employee ID *" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Department *" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Designation *" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Qualification" value={form.qualification || ''} onChange={(e) => setForm({ ...form, qualification: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Experience (years)" type="number" value={form.experienceYears || 0} onChange={(e) => setForm({ ...form, experienceYears: parseInt(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Phone" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={loading} sx={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)' }}>
            {editId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
