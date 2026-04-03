import React, { useState, useEffect } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions, Grid,
  Chip, MenuItem, IconButton
} from '@mui/material';
import {
  Add, Edit, Delete, Schedule, Room
} from '@mui/icons-material';
import { timetableAPI, courseAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const DAYS = [
  'MONDAY','TUESDAY','WEDNESDAY',
  'THURSDAY','FRIDAY','SATURDAY'
];
const DAY_COLORS = {
  MONDAY: '#6366f1', TUESDAY: '#06b6d4',
  WEDNESDAY: '#10b981', THURSDAY: '#f59e0b',
  FRIDAY: '#ef4444', SATURDAY: '#8b5cf6'
};

export default function Timetable() {
  const { isAdmin } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filterDay, setFilterDay] = useState('');
  const [dialog, setDialog] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    courseId: '', dayOfWeek: 'MONDAY',
    startTime: '09:00', endTime: '10:00',
    room: '', building: '',
    semester: 1, academicYear: '2025-26'
  });

  const fetchTimetable = async () => {
    try {
      let res;
      if (filterDay) {
        res = await timetableAPI.getByDay(filterDay);
      } else {
        res = await timetableAPI.getAll();
      }
      setTimetable(res.data.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTimetable(); }, [filterDay]);

  useEffect(() => {
    courseAPI.getAll({ page: 0, size: 100 })
      .then(res => setCourses(res.data.data.content))
      .catch(() => {});
  }, []);

  const handleOpen = (t = null) => {
    if (t) {
      setEditId(t.id);
      setForm({
        ...t,
        startTime: t.startTime?.substring(0, 5) || '09:00',
        endTime: t.endTime?.substring(0, 5) || '10:00'
      });
    } else {
      setEditId(null);
      setForm({
        courseId: '', dayOfWeek: 'MONDAY',
        startTime: '09:00', endTime: '10:00',
        room: '', building: '',
        semester: 1, academicYear: '2025-26'
      });
    }
    setDialog(true);
  };

  const handleSubmit = async () => {
    if (!form.courseId || !form.room) {
      toast.error('Fill required fields');
      return;
    }
    try {
      const payload = {
        ...form,
        startTime: form.startTime + ':00',
        endTime: form.endTime + ':00'
      };
      if (editId) {
        await timetableAPI.update(editId, payload);
        toast.success('Updated');
      } else {
        await timetableAPI.create(payload);
        toast.success('Slot created');
      }
      setDialog(false);
      fetchTimetable();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this slot?')) return;
    try {
      await timetableAPI.delete(id);
      toast.success('Deleted');
      fetchTimetable();
    } catch (err) { toast.error('Failed'); }
  };

  const grouped = {};
  DAYS.forEach(d => {
    grouped[d] = timetable
      .filter(t => t.dayOfWeek === d)
      .sort((a, b) => (a.startTime > b.startTime ? 1 : -1));
  });

  return (
    <Box>
      <Box sx={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2
      }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Timetable
          </Typography>
          <Typography color="text.secondary">
            Class schedules
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField select size="small" value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
            sx={{ minWidth: 160 }} label="Filter Day">
            <MenuItem value="">All Days</MenuItem>
            {DAYS.map(d => (
              <MenuItem key={d} value={d}>{d}</MenuItem>
            ))}
          </TextField>
          {isAdmin() && (
            <Button variant="contained" startIcon={<Add />}
              onClick={() => handleOpen()}
              sx={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                fontWeight: 600
              }}>
              Add Slot
            </Button>
          )}
        </Box>
      </Box>

      {DAYS.filter(d => !filterDay || d === filterDay).map(day => (
        grouped[day]?.length > 0 && (
          <Box key={day} sx={{ mb: 3 }}>
            <Box sx={{
              display: 'flex', alignItems: 'center',
              gap: 1.5, mb: 1.5
            }}>
              <Box sx={{
                width: 4, height: 24, borderRadius: 2,
                bgcolor: DAY_COLORS[day]
              }} />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {day}
              </Typography>
              <Chip
                label={`${grouped[day].length} classes`}
                size="small"
                sx={{
                  bgcolor: `${DAY_COLORS[day]}22`,
                  color: DAY_COLORS[day],
                  fontWeight: 600
                }}
              />
            </Box>
            <Grid container spacing={2}>
              {grouped[day].map(t => (
                <Grid item xs={12} sm={6} md={4} key={t.id}>
                  <Card sx={{
                    p: 2.5,
                    borderLeft: `4px solid ${DAY_COLORS[day]}`,
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)'
                    },
                  }}>
                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start'
                    }}>
                      <Box>
                        <Typography variant="subtitle1"
                          sx={{ fontWeight: 700 }}>
                          {t.courseName}
                        </Typography>
                        <Chip label={t.courseCode} size="small"
                          sx={{
                            mt: 0.5, fontWeight: 600,
                            bgcolor: `${DAY_COLORS[day]}22`,
                            color: DAY_COLORS[day]
                          }} />
                      </Box>
                      {isAdmin() && (
                        <Box>
                          <IconButton size="small"
                            onClick={() => handleOpen(t)}
                            sx={{ color: '#818cf8' }}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small"
                            onClick={() => handleDelete(t.id)}
                            sx={{ color: '#ef4444' }}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                    <Box sx={{
                      mt: 1.5, display: 'flex',
                      flexDirection: 'column', gap: 0.5
                    }}>
                      <Box sx={{
                        display: 'flex',
                        alignItems: 'center', gap: 1
                      }}>
                        <Schedule sx={{
                          fontSize: 16, color: '#64748b'
                        }} />
                        <Typography variant="body2"
                          color="text.secondary">
                          {t.startTime?.substring(0, 5)} -{' '}
                          {t.endTime?.substring(0, 5)}
                        </Typography>
                      </Box>
                      <Box sx={{
                        display: 'flex',
                        alignItems: 'center', gap: 1
                      }}>
                        <Room sx={{
                          fontSize: 16, color: '#64748b'
                        }} />
                        <Typography variant="body2"
                          color="text.secondary">
                          {t.room}
                          {t.building ? `, ${t.building}` : ''}
                        </Typography>
                      </Box>
                      {t.facultyName && (
                        <Typography variant="caption"
                          color="text.secondary">
                          Faculty: {t.facultyName}
                        </Typography>
                      )}
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )
      ))}

      {timetable.length === 0 && (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <Schedule sx={{
            fontSize: 48, color: '#64748b', mb: 2
          }} />
          <Typography color="text.secondary">
            No timetable entries found
          </Typography>
        </Card>
      )}

      <Dialog open={dialog}
        onClose={() => setDialog(false)}
        maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#1e293b',
            border: '1px solid rgba(255,255,255,0.08)'
          }
        }}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editId ? 'Edit Slot' : 'Add Timetable Slot'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth select label="Course *"
                value={form.courseId}
                onChange={(e) => setForm({
                  ...form, courseId: e.target.value
                })}>
                {courses.map(c => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Day *"
                value={form.dayOfWeek}
                onChange={(e) => setForm({
                  ...form, dayOfWeek: e.target.value
                })}>
                {DAYS.map(d => (
                  <MenuItem key={d} value={d}>{d}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth type="time" label="Start"
                value={form.startTime}
                onChange={(e) => setForm({
                  ...form, startTime: e.target.value
                })}
                InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth type="time" label="End"
                value={form.endTime}
                onChange={(e) => setForm({
                  ...form, endTime: e.target.value
                })}
                InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Room *"
                value={form.room}
                onChange={(e) => setForm({
                  ...form, room: e.target.value
                })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Building"
                value={form.building || ''}
                onChange={(e) => setForm({
                  ...form, building: e.target.value
                })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="number" label="Semester"
                value={form.semester}
                onChange={(e) => setForm({
                  ...form, semester: parseInt(e.target.value)
                })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Academic Year"
                value={form.academicYear}
                onChange={(e) => setForm({
                  ...form, academicYear: e.target.value
                })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            }}>
            {editId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
