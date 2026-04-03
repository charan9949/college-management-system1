import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, Chip, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, MenuItem, IconButton, Tabs, Tab
} from '@mui/material';
import { Add, Edit, Delete, Assignment, Grade } from '@mui/icons-material';
import { examAPI, courseAPI, studentAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Exams() {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const [tab, setTab] = useState(0);
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [courses, setCourses] = useState([]);
  const [totalExams, setTotalExams] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(0);
  const [examDialog, setExamDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [editExamId, setEditExamId] = useState(null);
  const [examForm, setExamForm] = useState({ courseId: '', name: '', examType: 'MIDTERM', date: '', totalMarks: 100, passingMarks: 40, description: '' });
  const [resultExamId, setResultExamId] = useState('');
  const [resultEntries, setResultEntries] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    courseAPI.getAll({ page: 0, size: 100 }).then(res => setCourses(res.data.data.content)).catch(() => {});
  }, []);

  const fetchExams = useCallback(async () => {
    try {
      const res = await examAPI.getAll({ page, size: 10 });
      setExams(res.data.data.content);
      setTotalExams(res.data.data.totalElements);
    } catch (err) { console.error(err); }
  }, [page]);

  const fetchResults = useCallback(async () => {
    try {
      if (isStudent()) {
        const stuRes = await studentAPI.getByUserId(user.id);
        const res = await examAPI.getResultsByStudent(stuRes.data.data.id, { page, size: 10 });
        setResults(res.data.data.content);
        setTotalResults(res.data.data.totalElements);
      }
    } catch (err) { console.error(err); }
  }, [page, user]);

  useEffect(() => { if (tab === 0) fetchExams(); else fetchResults(); }, [tab, fetchExams, fetchResults]);

  const openExamDialog = (exam = null) => {
    if (exam) { setEditExamId(exam.id); setExamForm({ ...exam }); }
    else { setEditExamId(null); setExamForm({ courseId: '', name: '', examType: 'MIDTERM', date: '', totalMarks: 100, passingMarks: 40, description: '' }); }
    setExamDialog(true);
  };

  const submitExam = async () => {
    if (!examForm.courseId || !examForm.name || !examForm.date) { toast.error('Fill required fields'); return; }
    try {
      if (editExamId) { await examAPI.update(editExamId, examForm); toast.success('Exam updated'); }
      else { await examAPI.create(examForm); toast.success('Exam created'); }
      setExamDialog(false); fetchExams();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const deleteExam = async (id) => {
    if (!window.confirm('Delete this exam?')) return;
    try { await examAPI.delete(id); toast.success('Deleted'); fetchExams(); }
    catch (err) { toast.error('Failed'); }
  };

  const openResultDialog = async (examId) => {
    setResultExamId(examId);
    try {
      const stuRes = await studentAPI.getAll({ page: 0, size: 200 });
      const allStudents = stuRes.data.data.content;
      setStudents(allStudents);

      const existingRes = await examAPI.getResultsByExam(examId);
      const existingMap = {};
      (existingRes.data.data || []).forEach(r => { existingMap[r.studentId] = r; });

      setResultEntries(allStudents.map(s => ({
        studentId: s.id,
        marksObtained: existingMap[s.id]?.marksObtained || 0,
        remarks: existingMap[s.id]?.remarks || ''
      })));
      setResultDialog(true);
    } catch (err) { toast.error('Failed to load data'); }
  };

  const submitResults = async () => {
    try {
      await examAPI.submitResults({ examId: parseInt(resultExamId), results: resultEntries });
      toast.success('Results submitted!');
      setResultDialog(false);
    } catch (err) { toast.error('Failed'); }
  };

  const gradeColor = (grade) => {
    if (!grade) return '#64748b';
    if (grade.startsWith('A')) return '#10b981';
    if (grade.startsWith('B')) return '#06b6d4';
    if (grade.startsWith('C')) return '#f59e0b';
    if (grade === 'D') return '#f97316';
    return '#ef4444';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Exams & Results</Typography>
          <Typography color="text.secondary">Manage examinations and view results</Typography>
        </Box>
        {(isAdmin() || isFaculty()) && (
          <Button variant="contained" startIcon={<Add />} onClick={() => openExamDialog()}
            sx={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', fontWeight: 600 }}>
            Create Exam
          </Button>
        )}
      </Box>

      <Card sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(0); }}
          sx={{ px: 2, '& .MuiTab-root': { fontWeight: 600 } }}>
          <Tab label="Exams" icon={<Assignment sx={{ fontSize: 18 }} />} iconPosition="start" />
          {isStudent() && <Tab label="My Results" icon={<Grade sx={{ fontSize: 18 }} />} iconPosition="start" />}
        </Tabs>
      </Card>

      {tab === 0 && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                  <TableCell>Exam</TableCell>
                  <TableCell>Course</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Marks</TableCell>
                  {(isAdmin() || isFaculty()) && <TableCell align="right">Actions</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {exams.map((e) => (
                  <TableRow key={e.id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }, '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{e.name}</Typography></TableCell>
                    <TableCell>{e.courseName} ({e.courseCode})</TableCell>
                    <TableCell><Chip label={e.examType} size="small" sx={{ fontWeight: 600, bgcolor: '#f59e0b22', color: '#fbbf24' }} /></TableCell>
                    <TableCell>{e.date}</TableCell>
                    <TableCell>{e.totalMarks} (Pass: {e.passingMarks})</TableCell>
                    {(isAdmin() || isFaculty()) && (
                      <TableCell align="right">
                        <Button size="small" onClick={() => openResultDialog(e.id)} sx={{ mr: 1, color: '#10b981' }}>Results</Button>
                        <IconButton size="small" onClick={() => openExamDialog(e)} sx={{ color: '#818cf8' }}><Edit fontSize="small" /></IconButton>
                        {isAdmin() && <IconButton size="small" onClick={() => deleteExam(e.id)} sx={{ color: '#ef4444' }}><Delete fontSize="small" /></IconButton>}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
                {exams.length === 0 && <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>No exams found</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination component="div" count={totalExams} page={page} rowsPerPage={10}
            onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]}
            sx={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />
        </Card>
      )}

      {tab === 1 && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 700, color: '#94a3b8', borderColor: 'rgba(255,255,255,0.06)' } }}>
                  <TableCell>Exam</TableCell>
                  <TableCell>Course</TableCell>
                  <TableCell>Marks</TableCell>
                  <TableCell>Percentage</TableCell>
                  <TableCell>Grade</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {results.map((r) => (
                  <TableRow key={r.id} sx={{ '& td': { borderColor: 'rgba(255,255,255,0.04)' } }}>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.examName}</Typography></TableCell>
                    <TableCell>{r.courseName}</TableCell>
                    <TableCell>{r.marksObtained} / {r.totalMarks}</TableCell>
                    <TableCell>{r.percentage?.toFixed(1)}%</TableCell>
                    <TableCell><Chip label={r.grade} size="small" sx={{ fontWeight: 700, bgcolor: `${gradeColor(r.grade)}22`, color: gradeColor(r.grade) }} /></TableCell>
                  </TableRow>
                ))}
                {results.length === 0 && <TableRow><TableCell colSpan={5} sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>No results yet</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination component="div" count={totalResults} page={page} rowsPerPage={10}
            onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]}
            sx={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />
        </Card>
      )}

      {/* Create/Edit Exam Dialog */}
      <Dialog open={examDialog} onClose={() => setExamDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>{editExamId ? 'Edit Exam' : 'Create Exam'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}><TextField fullWidth select label="Course *" value={examForm.courseId} onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })}>
              {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.name} ({c.code})</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={12}><TextField fullWidth label="Exam Name *" value={examForm.name} onChange={(e) => setExamForm({ ...examForm, name: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth select label="Type" value={examForm.examType} onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })}>
              {['MIDTERM', 'FINAL', 'QUIZ', 'ASSIGNMENT', 'PRACTICAL'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField></Grid>
            <Grid item xs={6}><TextField fullWidth type="date" label="Date *" value={examForm.date} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
            <Grid item xs={6}><TextField fullWidth type="number" label="Total Marks" value={examForm.totalMarks} onChange={(e) => setExamForm({ ...examForm, totalMarks: parseInt(e.target.value) })} /></Grid>
            <Grid item xs={6}><TextField fullWidth type="number" label="Passing Marks" value={examForm.passingMarks} onChange={(e) => setExamForm({ ...examForm, passingMarks: parseInt(e.target.value) })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setExamDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitExam} sx={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
            {editExamId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Submit Results Dialog */}
      <Dialog open={resultDialog} onClose={() => setResultDialog(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Enter Results</DialogTitle>
        <DialogContent>
          <TableContainer sx={{ mt: 1, maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Student</TableCell>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Roll No</TableCell>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Marks</TableCell>
                  <TableCell sx={{ bgcolor: '#1e293b', fontWeight: 700 }}>Remarks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.rollNumber}</TableCell>
                    <TableCell>
                      <TextField size="small" type="number" value={resultEntries[i]?.marksObtained || 0}
                        onChange={(e) => { const u = [...resultEntries]; u[i] = { ...u[i], marksObtained: parseFloat(e.target.value) }; setResultEntries(u); }}
                        sx={{ width: 100 }} />
                    </TableCell>
                    <TableCell>
                      <TextField size="small" value={resultEntries[i]?.remarks || ''}
                        onChange={(e) => { const u = [...resultEntries]; u[i] = { ...u[i], remarks: e.target.value }; setResultEntries(u); }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setResultDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitResults} sx={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)' }}>Submit Results</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
