import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, Chip, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, MenuItem, IconButton
} from '@mui/material';
import { Add, Delete, Payment, CheckCircle, HourglassEmpty, Warning } from '@mui/icons-material';
import { feeAPI, studentAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Fees() {
  const { user, isAdmin, isStudent } = useAuth();
  const [fees, setFees] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [dialog, setDialog] = useState(false);
  const [form, setForm] = useState({ studentId: '', feeType: 'TUITION', amount: '', dueDate: '', remarks: '' });
  const [students, setStudents] = useState([]);

  const fetchFees = useCallback(async () => {
    try {
      if (isStudent()) {
        const stuRes = await studentAPI.getByUserId(user.id);
        const res = await feeAPI.getByStudent(stuRes.data.data.id, { page, size: 10 });
        setFees(res.data.data.content);
        setTotal(res.data.data.totalElements);
      } else if (isAdmin()) {
        const res = await feeAPI.getAll({ page, size: 10 });
        setFees(res.data.data.content);
        setTotal(res.data.data.totalElements);
      }
    } catch (err) { console.error(err); }
  }, [page, user]);

  useEffect(() => { fetchFees(); }, [fetchFees]);

  useEffect(() => {
    if (isAdmin()) {
      studentAPI.getAll({ page: 0, size: 200 }).then(res => setStudents(res.data.data.content)).catch(() => {});
    }
  }, []);

  const handleCreate = async () => {
    if (!form.studentId || !form.amount || !form.dueDate) { toast.error('Fill required fields'); return; }
    try {
      await feeAPI.create({ ...form, amount: parseFloat(form.amount) });
      toast.success('Fee created');
      setDialog(false);
      fetchFees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handlePay = async (feeId) => {
    try {
      await feeAPI.pay(feeId, 'ONLINE');
      toast.success('Payment successful!');
      fetchFees();
    } catch (err) { toast.error('Payment failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fee record?')) return;
    try { await feeAPI.delete(id); toast.success('Deleted'); fetchFees(); }
    catch (err) { toast.error('Failed'); }
  };

  const statusChip = (status) => {
    switch (status) {
      case 'PAID': return <Chip icon={<CheckCircle sx={{ fontSize: 16 }} />} label="Paid" size="small" sx={{ bgcolor: '#10b98122', color: '#34d399', fontWeight: 600 }} />;
      case 'PENDING': return <Chip icon={<HourglassEmpty sx={{ fontSize: 16 }} />} label="Pending" size="small" sx={{ bgcolor: '#f59e0b22', color: '#fbbf24', fontWeight: 600 }} />;
      case 'OVERDUE': return <Chip icon={<Warning sx={{ fontSize: 16 }} />} label="Overdue" size="small" sx={{ bgcolor: '#ef444422', color: '#f87171', fontWeight: 600 }} />;
      default: return <Chip label={status} size="small" />;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Fees</Typography>
          <Typography color="text.secondary">Manage fee payments and records</Typography>
        </Box>
        {isAdmin() && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setDialog(true)}
            sx={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', fontWeight: 600 }}>
            Create Fee
          </Button>
        )}
      </Box>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                <TableCell>Student</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Receipt</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fees.map((f) => (
                <TableRow key={f.id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{f.studentName}</Typography>
                    <Typography variant="caption" color="text.secondary">{f.rollNumber}</Typography>
                  </TableCell>
                  <TableCell><Chip label={f.feeType} size="small" variant="outlined" sx={{ borderColor: '#334155' }} /></TableCell>
                  <TableCell><Typography sx={{ fontWeight: 700, color: '#f1f5f9' }}>₹{f.amount}</Typography></TableCell>
                  <TableCell>{f.dueDate}</TableCell>
                  <TableCell>{statusChip(f.status)}</TableCell>
                  <TableCell>{f.receiptNumber || '—'}</TableCell>
                  <TableCell align="right">
                    {f.status === 'PENDING' && (
                      <Button size="small" variant="contained" onClick={() => handlePay(f.id)}
                        sx={{ mr: 1, background: 'linear-gradient(135deg, #10b981, #06b6d4)', fontWeight: 600, fontSize: 12 }}>
                        Pay Now
                      </Button>
                    )}
                    {isAdmin() && <IconButton size="small" onClick={() => handleDelete(f.id)} sx={{ color: '#ef4444' }}><Delete fontSize="small" /></IconButton>}
                  </TableCell>
                </TableRow>
              ))}
              {fees.length === 0 && <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>No fee records</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10}
          onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]}
          sx={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />
      </Card>

      {/* Create Fee Dialog */}
      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Create Fee</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth select label="Student *" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                {students.map(s => <MenuItem key={s.id} value={s.id}>{s.name} ({s.rollNumber})</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Fee Type" value={form.feeType} onChange={(e) => setForm({ ...form, feeType: e.target.value })}>
                {['TUITION', 'LIBRARY', 'LABORATORY', 'HOSTEL', 'TRANSPORT', 'EXAM', 'OTHER'].map(t =>
                  <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Amount *" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth type="date" label="Due Date *" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Remarks" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} sx={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
