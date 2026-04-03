import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Avatar, Menu, MenuItem, Divider, Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon, People, School, MenuBook, EventNote,
  Assignment, Payment, Schedule, Notifications, Menu as MenuIcon,
  Logout, ChevronLeft, AccountCircle
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const DRAWER_WIDTH = 260;

const navItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { text: 'Students', icon: <People />, path: '/students', roles: ['ADMIN', 'FACULTY'] },
  { text: 'Faculty', icon: <School />, path: '/faculty', roles: ['ADMIN'] },
  { text: 'Courses', icon: <MenuBook />, path: '/courses', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { text: 'Attendance', icon: <EventNote />, path: '/attendance', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { text: 'Exams & Results', icon: <Assignment />, path: '/exams', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { text: 'Fees', icon: <Payment />, path: '/fees', roles: ['ADMIN', 'STUDENT'] },
  { text: 'Timetable', icon: <Schedule />, path: '/timetable', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { text: 'Notifications', icon: <Notifications />, path: '/notifications', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const filteredNav = navItems.filter(item => item.roles.includes(user?.role));

  const roleColors = { ADMIN: '#6366f1', FACULTY: '#06b6d4', STUDENT: '#10b981' };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: 2,
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, fontSize: 18, color: '#fff'
        }}>
          C
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>College MS</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Management System</Typography>
        </Box>
        <IconButton onClick={() => setMobileOpen(false)} sx={{ ml: 'auto', display: { md: 'none' } }}>
          <ChevronLeft />
        </IconButton>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
      <List sx={{ flex: 1, px: 1.5, py: 1 }}>
        {filteredNav.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => { navigate(item.path); setMobileOpen(false); }}
                sx={{
                  borderRadius: 2.5,
                  py: 1.2,
                  px: 2,
                  transition: 'all 0.2s',
                  background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  borderLeft: isActive ? '3px solid #6366f1' : '3px solid transparent',
                  '&:hover': {
                    background: isActive ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.04)',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: isActive ? '#818cf8' : '#64748b' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#f1f5f9' : '#94a3b8',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
      <Box sx={{ p: 2 }}>
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5,
          borderRadius: 2.5, background: 'rgba(255,255,255,0.03)',
        }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: roleColors[user?.role] || '#6366f1', fontSize: 14 }}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }} noWrap>{user?.name}</Typography>
            <Chip
              label={user?.role}
              size="small"
              sx={{
                mt: 0.3, height: 18, fontSize: 10, fontWeight: 700,
                bgcolor: `${roleColors[user?.role]}22`,
                color: roleColors[user?.role],
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar - Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, bgcolor: '#0f172a', borderRight: '1px solid rgba(255,255,255,0.06)' },
        }}
      >
        {drawer}
      </Drawer>

      {/* Sidebar - Desktop */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH, bgcolor: '#0f172a',
            borderRight: '1px solid rgba(255,255,255,0.06)',
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', ml: { md: `${DRAWER_WIDTH}px` } }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <Toolbar>
            <IconButton onClick={() => setMobileOpen(true)} sx={{ mr: 2, display: { md: 'none' } }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flex: 1, fontWeight: 600 }}>
              {filteredNav.find(i => i.path === location.pathname)?.text || 'Dashboard'}
            </Typography>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <AccountCircle />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { bgcolor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', mt: 1 } }}
            >
              <MenuItem sx={{ gap: 1 }}><AccountCircle fontSize="small" /> {user?.name}</MenuItem>
              <MenuItem sx={{ gap: 1, color: '#94a3b8' }}>{user?.email}</MenuItem>
              <Divider />
              <MenuItem onClick={() => { logout(); navigate('/login'); }} sx={{ gap: 1, color: '#ef4444' }}>
                <Logout fontSize="small" /> Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box sx={{ flex: 1, p: { xs: 2, md: 3 }, overflow: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
