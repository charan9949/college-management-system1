import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, IconButton, Chip, InputAdornment, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TablePagination, MenuItem, LinearProgress
} from '@mui/material';
import { Add, Edit, Delete, Search, MenuBook } from '@mui/icons-material';
import { courseAPI, facultyAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const initialForm = { code: '', name: '', department: '', credits: 3, semester: 1, description: '', facultyId: '', maxStudents: 60 };

export default function Courses() {
  const { isAdmin } = useAuth();
  const [courses, setCourses] = useState([]);
  const [allFaculty, setAllFaculty] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await courseAPI.getAll({ page, size, search: search || undefined });
      setCourses(res.data.data.content);
      setTotal(res.data.data.totalElements);
    } catch (err) { console.error(err); }
  }, [page, size, search]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);
  useEffect(() => {
    facultyAPI.getAll({ page: 0, size: 100 }).then(res => setAllFaculty(res.data.data.content)).catch(() => {});
  }, []);

  const handleOpen = (c = null) => {
    if (c) { setEditId(c.id); setForm({ ...c, facultyId: c.facultyId || '' }); }
    else { setEditId(null); setForm(initialForm); }
    setDialog(true);
  };

  const handleSubmit = async () => {
    if (!form.code || !form.name || !form.department) { toast.error('Fill required fields'); return; }
    setLoading(true);
    try {
      const payload = { ...form, facultyId: form.facultyId || null };
      if (editId) { await courseAPI.update(editId, payload); toast.success('Course updated'); }
      else { await courseAPI.create(payload); toast.success('Course created'); }
      setDialog(false); fetchCourses();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try { await courseAPI.delete(id); toast.success('Course deleted'); fetchCourses(); }
    catch (err) { toast.error('Delete failed'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Courses</Typography>
          <Typography color="text.secondary">Manage academic courses</Typography>
        </Box>
        {isAdmin() && (
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}
            sx={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', fontWeight: 600 }}>
            Add Course
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 3, p: 2 }}>
        <TextField fullWidth placeholder="Search courses..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }} size="small"
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#64748b' }} /></InputAdornment> }} />
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                <TableCell>Course</TableCell>
                <TableCell>Code</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Credits</TableCell>
                <TableCell>Faculty</TableCell>
                <TableCell>Enrollment</TableCell>
                {isAdmin() && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {courses.map((c) => (
                <TableRow key={c.id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: '#10b98122', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <MenuBook sx={{ color: '#34d399', fontSize: 18 }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.name}</Typography>
                        <Typography variant="caption" color="text.secondary">Semester {c.semester}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><Chip label={c.code} size="small" sx={{ fontWeight: 700, bgcolor: '#f59e0b22', color: '#fbbf24' }} /></TableCell>
                  <TableCell>{c.department}</TableCell>
                  <TableCell>{c.credits}</TableCell>
                  <TableCell>{c.facultyName || '—'}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress variant="determinate" value={Math.min((c.enrolledCount / c.maxStudents) * 100, 100)}
                        sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.05)',
                          '& .MuiLinearProgress-bar': { borderRadius: 3, background: 'linear-gradient(90deg, #10b981, #06b6d4)' } }} />
                      <Typography variant="caption" color="text.secondary">{c.enrolledCount}/{c.maxStudents}</Typography>
                    </Box>
                  </TableCell>
                  {isAdmin() && (
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleOpen(c)} sx={{ color: '#818cf8' }}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(c.id)} sx={{ color: '#ef4444' }}><Delete fontSize="small" /></IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {courses.length === 0 && (
                <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>No courses found</TableCell></TableRow>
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
        <DialogTitle sx={{ fontWeight: 700 }}>{editId ? 'Edit Course' : 'Add New Course'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Course Code *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} disabled={!!editId} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Course Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Department *" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Credits" type="number" value={form.credits} onChange={(e) => setForm({ ...form, credits: parseInt(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Semester" type="number" value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Max Students" type="number" value={form.maxStudents} onChange={(e) => setForm({ ...form, maxStudents: parseInt(e.target.value) })} /></Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Assign Faculty" value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })}>
                <MenuItem value="">None</MenuItem>
                {allFaculty.map(f => <MenuItem key={f.id} value={f.id}>{f.name} ({f.department})</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}><TextField fullWidth label="Description" multiline rows={2} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={loading} sx={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)' }}>
            {editId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
