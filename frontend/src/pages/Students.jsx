import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, IconButton, Chip, InputAdornment, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper
} from '@mui/material';
import { Add, Edit, Delete, Search, Person } from '@mui/icons-material';
import { studentAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const initialForm = {
  name: '', email: '', password: '', rollNumber: '', department: '',
  semester: 1, yearOfAdmission: new Date().getFullYear(), phone: '', address: '',
  guardianName: '', guardianPhone: '', dateOfBirth: ''
};

export default function Students() {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const fetchStudents = useCallback(async () => {
    try {
      const res = await studentAPI.getAll({ page, size, search: search || undefined });
      setStudents(res.data.data.content);
      setTotal(res.data.data.totalElements);
    } catch (err) { console.error(err); }
  }, [page, size, search]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleOpen = (student = null) => {
    if (student) {
      setEditId(student.id);
      setForm({ ...student, password: '' });
    } else {
      setEditId(null);
      setForm(initialForm);
    }
    setDialog(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.rollNumber || !form.department) {
      toast.error('Please fill required fields'); return;
    }
    if (!editId && !form.password) { toast.error('Password is required'); return; }
    setLoading(true);
    try {
      if (editId) {
        await studentAPI.update(editId, form);
        toast.success('Student updated');
      } else {
        await studentAPI.create(form);
        toast.success('Student created');
      }
      setDialog(false);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await studentAPI.delete(id);
      toast.success('Student deleted');
      fetchStudents();
    } catch (err) { toast.error('Delete failed'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Students</Typography>
          <Typography color="text.secondary">Manage student records</Typography>
        </Box>
        {isAdmin() && (
          <Button id="add-student-btn" variant="contained" startIcon={<Add />} onClick={() => handleOpen()}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', fontWeight: 600 }}>
            Add Student
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 3, p: 2 }}>
        <TextField
          id="student-search"
          fullWidth placeholder="Search students by name, roll number, or department..."
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#64748b' }} /></InputAdornment> }}
          size="small"
        />
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                <TableCell>Student</TableCell>
                <TableCell>Roll No</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Semester</TableCell>
                <TableCell>Phone</TableCell>
                {isAdmin() && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{
                        width: 36, height: 36, borderRadius: 2, bgcolor: '#6366f122',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Person sx={{ color: '#818cf8', fontSize: 18 }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{s.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{s.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><Chip label={s.rollNumber} size="small" sx={{ fontWeight: 600, bgcolor: '#06b6d422', color: '#22d3ee' }} /></TableCell>
                  <TableCell>{s.department}</TableCell>
                  <TableCell><Chip label={`Sem ${s.semester}`} size="small" variant="outlined" sx={{ borderColor: '#334155' }} /></TableCell>
                  <TableCell>{s.phone || '—'}</TableCell>
                  {isAdmin() && (
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleOpen(s)} sx={{ color: '#818cf8' }}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(s.id)} sx={{ color: '#ef4444' }}><Delete fontSize="small" /></IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {students.length === 0 && (
                <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>No students found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div" count={total} page={page} rowsPerPage={size}
          onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setSize(parseInt(e.target.value)); setPage(0); }}
          sx={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        />
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>{editId ? 'Edit Student' : 'Add New Student'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Grid>
            {!editId && (
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Password *" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Roll Number *" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Department *" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Semester" type="number" value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Year of Admission" type="number" value={form.yearOfAdmission} onChange={(e) => setForm({ ...form, yearOfAdmission: parseInt(e.target.value) })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Phone" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Guardian Name" value={form.guardianName || ''} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Guardian Phone" value={form.guardianPhone || ''} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Address" multiline rows={2} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={loading}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            {editId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
