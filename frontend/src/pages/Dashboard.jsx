import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Skeleton } from '@mui/material';
import { People, School, MenuBook, Payment, EventNote, Assignment, TrendingUp, AccountBalance } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { dashboardAPI } from '../api/api';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const StatCard = ({ title, value, icon, gradient, delay }) => (
  <Card sx={{
    background: gradient, color: '#fff', position: 'relative', overflow: 'hidden',
    transition: 'all 0.3s', cursor: 'default',
    animation: `fadeInUp 0.5s ${delay}s both`,
    '@keyframes fadeInUp': {
      from: { opacity: 0, transform: 'translateY(20px)' },
      to: { opacity: 1, transform: 'translateY(0)' },
    },
    '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' },
  }}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" sx={{ opacity: 0.85, fontWeight: 500, mb: 0.5 }}>{title}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>{value ?? '—'}</Typography>
        </Box>
        <Box sx={{
          width: 48, height: 48, borderRadius: 2.5,
          bgcolor: 'rgba(255,255,255,0.2)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
    <Box sx={{
      position: 'absolute', right: -20, bottom: -20, width: 120, height: 120,
      borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.06)',
    }} />
  </Card>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardAPI.get();
        setData(res.data.data);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <Grid container spacing={3}>
        {[1, 2, 3, 4].map(i => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3, bgcolor: 'rgba(255,255,255,0.05)' }} />
          </Grid>
        ))}
      </Grid>
    );
  }

  const renderAdminDashboard = () => {
    const deptData = data?.studentsByDepartment
      ? Object.entries(data.studentsByDepartment).map(([name, value]) => ({ name: name.substring(0, 10), value }))
      : [];

    return (
      <>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Students" value={data?.totalStudents} icon={<People />}
              gradient="linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)" delay={0} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Faculty" value={data?.totalFaculty} icon={<School />}
              gradient="linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)" delay={0.1} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Courses" value={data?.totalCourses} icon={<MenuBook />}
              gradient="linear-gradient(135deg, #10b981 0%, #06b6d4 100%)" delay={0.2} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Revenue" value={`₹${data?.totalRevenue || 0}`} icon={<AccountBalance />}
              gradient="linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)" delay={0.3} />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Students by Department</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Distribution</Typography>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={deptData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                    dataKey="value" paddingAngle={4} stroke="none">
                    {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </Grid>
        </Grid>
      </>
    );
  };

  const renderFacultyDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6} md={4}>
        <StatCard title="Assigned Courses" value={data?.assignedCourses} icon={<MenuBook />}
          gradient="linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)" delay={0} />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <StatCard title="Total Students" value={data?.totalStudentsInCourses || '—'} icon={<People />}
          gradient="linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)" delay={0.1} />
      </Grid>
      <Grid item xs={12}>
        <Card sx={{ p: 4, mt: 2, textAlign: 'center' }}>
          <Assignment sx={{ fontSize: 48, color: '#6366f1', mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Welcome, {user?.name}</Typography>
          <Typography color="text.secondary">Manage your courses, attendance, and exam results from the sidebar.</Typography>
        </Card>
      </Grid>
    </Grid>
  );

  const renderStudentDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Enrolled Courses" value={data?.enrolledCourses} icon={<MenuBook />}
          gradient="linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)" delay={0} />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Attendance %" value={`${(data?.attendancePercentage || 0).toFixed(1)}%`} icon={<EventNote />}
          gradient="linear-gradient(135deg, #10b981 0%, #06b6d4 100%)" delay={0.1} />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Average Grade" value={`${(data?.averageGrade || 0).toFixed(1)}%`} icon={<TrendingUp />}
          gradient="linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)" delay={0.2} />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Fees Pending" value={`₹${data?.totalFeesPending || 0}`} icon={<Payment />}
          gradient="linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)" delay={0.3} />
      </Grid>
    </Grid>
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 800 }}>Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Welcome back, {user?.name}! Here's your overview.
      </Typography>
      {user?.role === 'ADMIN' && renderAdminDashboard()}
      {user?.role === 'FACULTY' && renderFacultyDashboard()}
      {user?.role === 'STUDENT' && renderStudentDashboard()}
    </Box>
  );
}
