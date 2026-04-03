import React, { useState, useEffect } from 'react';
import {
  Box, Card, Typography, Button, TextField, Grid, MenuItem, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Dialog, DialogTitle, DialogContent, DialogActions, FormControl,
  InputLabel, Select, IconButton
} from '@mui/material';
import { EventNote, CheckCircle, Cancel, Schedule } from '@mui/icons-material';
import { attendanceAPI, courseAPI, studentAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Attendance() {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [dialog, setDialog] = useState(false);
  const [markDate, setMarkDate] = useState(new Date().toISOString().split('T')[0]);
  const [markCourse, setMarkCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [attendanceEntries, setAttendanceEntries] = useState([]);

  useEffect(() => {
    courseAPI.getAll({ page: 0, size: 100 }).then(res => setCourses(res.data.data.content)).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        if (isStudent()) {
          const stuRes = await studentAPI.getByUserId(user.id);
          const res = await attendanceAPI.getByStudent(stuRes.data.data.id, { page, size: 10 });
          setRecords(res.data.data.content);
          setTotal(res.data.data.totalElements);
        } else if (selectedCourse) {
          const res = await attendanceAPI.getByCourse(selectedCourse, { page, size: 10 });
          setRecords(res.data.data.content);
          setTotal(res.data.data.totalElements);
        }
      } catch (err) { console.error(err); }
    };
    fetchRecords();
  }, [page, selectedCourse, user]);

  const openMarkDialog = async () => {
    if (!markCourse) { toast.error('Select a course'); return; }
    try {
      const res = await studentAPI.getAll({ page: 0, size: 200 });
      const allStudents = res.data.data.content;
      setStudents(allStudents);
      setAttendanceEntries(allStudents.map(s => ({ studentId: s.id, status: 'PRESENT', remarks: '' })));
      setDialog(true);
    } catch (err) { toast.error('Failed to load students'); }
  };

  const updateEntry = (index, field, value) => {
    const updated = [...attendanceEntries];
    updated[index] = { ...updated[index], [field]: value };
    setAttendanceEntries(updated);
  };

  const submitAttendance = async () => {
    try {
      await attendanceAPI.mark({ courseId: parseInt(markCourse), date: markDate, records: attendanceEntries });
      toast.success('Attendance marked successfully!');
      setDialog(false);
      setSelectedCourse(markCourse);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to mark attendance'); }
  };

  const statusIcon = (status) => {
    switch (status) {
      case 'PRESENT': return <Chip icon={<CheckCircle sx={{ fontSize: 16 }} />} label="Present" size="small" sx={{ bgcolor: '#10b98122', color: '#34d399', fontWeight: 600 }} />;
      case 'ABSENT': return <Chip icon={<Cancel sx={{ fontSize: 16 }} />} label="Absent" size="small" sx={{ bgcolor: '#ef444422', color: '#f87171', fontWeight: 600 }} />;
      case 'LATE': return <Chip icon={<Schedule sx={{ fontSize: 16 }} />} label="Late" size="small" sx={{ bgcolor: '#f59e0b22', color: '#fbbf24', fontWeight: 600 }} />;
      default: return status;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Attendance</Typography>
          <Typography color="text.secondary">Track and manage attendance records</Typography>
        </Box>
        {(isAdmin() || isFaculty()) && (
          <Button variant="contained" startIcon={<EventNote />} onClick={openMarkDialog}
            sx={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', fontWeight: 600 }}>
            Mark Attendance
          </Button>
        )}
      </Box>

      {(isAdmin() || isFaculty()) && (
        <Card sx={{ mb: 3, p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField fullWidth select label="Filter by Course" value={selectedCourse}
                onChange={(e) => { setSelectedCourse(e.target.value); setPage(0); }} size="small">
                <MenuItem value="">All Courses</MenuItem>
                {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.name} ({c.code})</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth select label="Mark Attendance - Course" value={markCourse}
                onChange={(e) => setMarkCourse(e.target.value)} size="small">
                {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.name} ({c.code})</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth type="date" label="Date" value={markDate}
                onChange={(e) => setMarkDate(e.target.value)} size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
          </Grid>
        </Card>
      )}

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                <TableCell>Student</TableCell>
                <TableCell>Roll No</TableCell>
                <TableCell>Course</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((r) => (
                <TableRow key={r.id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                  <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.studentName}</Typography></TableCell>
                  <TableCell>{r.rollNumber}</TableCell>
                  <TableCell>{r.courseName}</TableCell>
                  <TableCell>{r.date}</TableCell>
                  <TableCell>{statusIcon(r.status)}</TableCell>
                  <TableCell>{r.remarks || '—'}</TableCell>
                </TableRow>
              ))}
              {records.length === 0 && (
                <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>
                  {isStudent() ? 'No attendance records' : 'Select a course to view attendance'}
                </TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10}
          onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]}
          sx={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />
      </Card>

      {/* Mark Attendance Dialog */}
      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Mark Attendance — {markDate}</DialogTitle>
        <DialogContent>
          <TableContainer sx={{ mt: 1, maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Student</TableCell>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Roll No</TableCell>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Remarks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.rollNumber}</TableCell>
                    <TableCell>
                      <TextField select size="small" value={attendanceEntries[i]?.status || 'PRESENT'}
                        onChange={(e) => updateEntry(i, 'status', e.target.value)}
                        sx={{ minWidth: 120 }}>
                        <MenuItem value="PRESENT">Present</MenuItem>
                        <MenuItem value="ABSENT">Absent</MenuItem>
                        <MenuItem value="LATE">Late</MenuItem>
                      </TextField>
                    </TableCell>
                    <TableCell>
                      <TextField size="small" placeholder="Remarks" value={attendanceEntries[i]?.remarks || ''}
                        onChange={(e) => updateEntry(i, 'remarks', e.target.value)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitAttendance}
            sx={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)' }}>
            Submit Attendance
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
