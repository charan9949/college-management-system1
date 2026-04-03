import React, { useState, useEffect } from 'react';
import {
  Box, Card, Typography, Button, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Grid, Chip, MenuItem, IconButton
} from '@mui/material';
import { Add, Delete, Notifications as NotifIcon, MarkEmailRead } from '@mui/icons-material';
import { notificationAPI } from '../api/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const priorityColors = {
  LOW: '#64748b', MEDIUM: '#06b6d4', HIGH: '#f59e0b', URGENT: '#ef4444'
};

export default function Notifications() {
  const { user, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [dialog, setDialog] = useState(false);
  const [form, setForm] = useState({
    title: '', message: '', targetRole: 'ALL', priority: 'MEDIUM'
  });

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getByRole(user.role, { page: 0, size: 50 });
      setNotifications(res.data.data.content || []);
    } catch {
      try {
        const res = await notificationAPI.getAll({ page: 0, size: 50 });
        setNotifications(res.data.data.content || []);
      } catch (err) { console.error(err); }
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.message) {
      toast.error('Title and message required'); return;
    }
    try {
      await notificationAPI.create({ ...form, senderId: String(user.id) });
      toast.success('Notification sent!');
      setDialog(false);
      setForm({ title: '', message: '', targetRole: 'ALL', priority: 'MEDIUM' });
      fetchNotifications();
    } catch (err) { toast.error('Failed to send'); }
  };

  const handleRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      fetchNotifications();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.delete(id);
      toast.success('Deleted');
      fetchNotifications();
    } catch (err) { toast.error('Failed'); }
  };

  return (
    <Box>
      <Box sx={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2
      }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Notifications
          </Typography>
          <Typography color="text.secondary">
            Announcements and alerts
          </Typography>
        </Box>
        {isAdmin() && (
          <Button variant="contained" startIcon={<Add />}
            onClick={() => setDialog(true)}
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              fontWeight: 600
            }}>
            Send Notification
          </Button>
        )}
      </Box>

      {notifications.length === 0 && (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <NotifIcon sx={{ fontSize: 48, color: '#64748b', mb: 2 }} />
          <Typography color="text.secondary">
            No notifications
          </Typography>
        </Card>
      )}

      {notifications.map((n) => (
        <Card key={n.id} sx={{
          p: 2.5, mb: 2,
          borderLeft: `4px solid ${priorityColors[n.priority] || '#64748b'}`,
          opacity: n.isRead ? 0.7 : 1,
          transition: 'all 0.2s',
          '&:hover': { transform: 'translateX(4px)' },
        }}>
          <Box sx={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'flex-start'
          }}>
            <Box sx={{ flex: 1 }}>
              <Box sx={{
                display: 'flex', alignItems: 'center',
                gap: 1, mb: 0.5
              }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {n.title}
                </Typography>
                <Chip label={n.priority} size="small" sx={{
                  fontWeight: 700, fontSize: 10,
                  bgcolor: `${priorityColors[n.priority]}22`,
                  color: priorityColors[n.priority],
                }} />
                <Chip label={n.targetRole} size="small"
                  variant="outlined"
                  sx={{ borderColor: '#334155', fontSize: 10 }} />
              </Box>
              <Typography variant="body2" color="text.secondary"
                sx={{ mb: 1 }}>
                {n.message}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(n.createdAt).toLocaleString()}
              </Typography>
            </Box>
            <Box>
              {!n.isRead && (
                <IconButton size="small"
                  onClick={() => handleRead(n.id)}
                  sx={{ color: '#10b981' }}>
                  <MarkEmailRead fontSize="small" />
                </IconButton>
              )}
              {isAdmin() && (
                <IconButton size="small"
                  onClick={() => handleDelete(n.id)}
                  sx={{ color: '#ef4444' }}>
                  <Delete fontSize="small" />
                </IconButton>
              )}
            </Box>
          </Box>
        </Card>
      ))}

      <Dialog open={dialog} onClose={() => setDialog(false)}
        maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#1e293b',
            border: '1px solid rgba(255,255,255,0.08)'
          }
        }}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Send Notification
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Title *" value={form.title}
                onChange={(e) => setForm({
                  ...form, title: e.target.value
                })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Message *" multiline rows={3}
                value={form.message}
                onChange={(e) => setForm({
                  ...form, message: e.target.value
                })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth select label="Target"
                value={form.targetRole}
                onChange={(e) => setForm({
                  ...form, targetRole: e.target.value
                })}>
                <MenuItem value="ALL">All</MenuItem>
                <MenuItem value="STUDENT">Students</MenuItem>
                <MenuItem value="FACULTY">Faculty</MenuItem>
                <MenuItem value="ADMIN">Admins</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth select label="Priority"
                value={form.priority}
                onChange={(e) => setForm({
                  ...form, priority: e.target.value
                })}>
                <MenuItem value="LOW">Low</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HIGH">High</MenuItem>
                <MenuItem value="URGENT">Urgent</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            }}>
            Send
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
