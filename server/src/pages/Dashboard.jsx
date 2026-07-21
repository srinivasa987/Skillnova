// ════════════════════════════════════════════════════════════
//  USER — pages/Dashboard.jsx (API-driven)
// ════════════════════════════════════════════════════════════
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  CheckCircle,
  ClipboardList,
  CalendarCheck,
  TrendingUp,
  MessageSquare,
  Loader2,
  CloudSun,
  MapPin,
  Droplets,
  Wind,
} from 'lucide-react';
import { Card, StatCard, SectionHeader } from '../../shared/components/UI';
import api from '../../lib/api';
import { useAuthStore } from '../../lib/auth';
import { formatRelative } from '../../lib/utils';

const MotionDiv = motion.div;
const CHART_C = ['#ff6d34', '#00bea3', '#7C3AED'];

const sampleTasks = [
  { id: 1, title: "React Dashboard Development", status: "DONE", priority:"HIGH" },
  { id: 2, title: "API Integration", status: "IN_PROGRESS", priority:"MEDIUM" },
  { id: 3, title: "Testing", status: "TODO", priority:"LOW" },
  { id: 4, title: "UI Improvement", status: "DONE", priority:"HIGH" },
];
const sampleReports = [
  {
    id: 1,
    title: "React Dashboard Completed",
    status: "REVIEWED",
    submittedAt: new Date(),
    score: 9
  },
  {
    id: 2,
    title: "API Integration Report",
    status: "PENDING",
    submittedAt: new Date(),
    score: 8
  },
  {
    id: 3,
    title: "UI Design Report",
    status: "REVIEWED",
    submittedAt: new Date(),
    score: 10
  }
];

const Dashboard = ({ onNavigate }) => {

  console.log("Dashboard Loaded Successfully");

  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [myReports, setMyReports] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
  const loadDashboard = async () => {
    try {
      const [s, r, t, a] = await Promise.all([
        api.get("/reports/stats"),
        api.get("/reports", { params: { limit: 5 } }),
        api.get("/tasks", { params: { limit: 50 } }),
        api.get("/attendance/summary"),
      ]);

      setStats(
        s?.data || {
          total: 5,
          reviewed: 2,
          pending: 3,
          averageScore: 8.5,
        }
      );

      // normalize responses: some endpoints return { items: [...] }
      const tasksPayload = (t?.data && (t.data.items || t.data)) || [];
      const reportsPayload = (r?.data && (r.data.items || r.data)) || [];

      setMyTasks(Array.isArray(tasksPayload) && tasksPayload.length > 0 ? tasksPayload : sampleTasks);
      setMyReports(Array.isArray(reportsPayload) && reportsPayload.length > 0 ? reportsPayload : sampleReports);

      setAttendance((a && (a.data || a)) || { rate: 90 });

    } catch (err) {
      console.log(err);

      setStats({
        total: 5,
        reviewed: 2,
        pending: 3,
        averageScore: 8.5,
      });

      setMyTasks(sampleTasks);
      setMyReports(sampleReports);
      setAttendance({ rate: 90 });
    } finally {
      setLoading(false);
    }
  };

  loadDashboard();
}, []);


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin" size={28} style={{ color: 'var(--muted)' }} />
      </div>
    );
  }
  // helper to add sample task/report for quick testing
  const addSampleTask = (status = 'TODO') => {
    const id = Date.now();
    const newTask = { id, title: `Sample Task ${id % 1000}`, status, priority: 'MEDIUM' };
    setMyTasks((t) => [newTask, ...t]);
  };

  const addSampleReport = (status = 'REVIEWED') => {
    const id = Date.now();
    const newReport = { id, title: `Sample Report ${id % 1000}`, status, submittedAt: new Date(), score: Math.floor(Math.random() * 10) + 1 };
    setMyReports((r) => [newReport, ...r]);
  };

  // compute task counts from current state so UI reflects additions
  const STATUS_ORDER = ['TODO', 'IN_PROGRESS', 'DONE'];
  const myTasksByStatus = STATUS_ORDER.map((st) => ({ name: st.replace('_', ' '), value: myTasks.filter((t) => (t.status || '').toString().toUpperCase() === st).length }));

console.log("MY TASKS", myTasks);
console.log("STATUS", myTasksByStatus);
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();
  const totalTasks = myTasks.length;

const completedTasks = myTasks.filter(
  (task) => task.status === "DONE"
).length;

const progress =
  totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  return (
    <div className="space-y-6 pb-16">
      <MotionDiv
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-xl overflow-hidden shadow-lg"
        style={{ background: 'linear-gradient(135deg, #2D3436 0%, #1a1f20 60%, #2D3436 100%)' }}
      >
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: 'linear-gradient(90deg, #ff6d34, #00bea3)' }} />
        <div className="relative p-7 sm:p-10">
          <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] mb-2" style={{ color: '#00bea3' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
  {greeting},<br className="sm:hidden" /> Srinivasa! 👋
</h1>
          <p className="mt-4 text-sm sm:text-base font-medium text-slate-400 max-w-lg leading-relaxed">
            You have <span className="text-white font-bold">{myTasks.filter((t) => t.status !== 'DONE').length} pending tasks</span>{' '}
            and {stats?.pending ?? 0} reports awaiting review.
          </p>
          <div className="mt-4 flex gap-2">
            <button onClick={() => addSampleTask('TODO')}
              className="px-3 py-1 rounded bg-gray-700 text-white text-sm">Add Sample Task (TODO)</button>
            <button onClick={() => addSampleTask('IN_PROGRESS')}
              className="px-3 py-1 rounded bg-orange-500 text-white text-sm">Add Sample Task (In progress)</button>
            <button onClick={() => addSampleTask('DONE')}
              className="px-3 py-1 rounded bg-green-600 text-white text-sm">Add Sample Task (Done)</button>
            <button onClick={() => addSampleReport('REVIEWED')}
              className="px-3 py-1 rounded bg-violet-600 text-white text-sm">Add Sample Report (Reviewed)</button>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6 max-w-xl">
            {[
              [stats?.reviewed ?? 0, 'Reports'],
              [`${attendance?.rate ?? 0}%`, 'Attendance'],
              [`${user?.rating?.toFixed(1) ?? '—'}`, 'Score'],
            ].map(([v, l]) => (
              <div key={l} className="bg-white/5 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/10">
                <p className="font-black text-xl text-white">{v}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider mt-1" style={{ color: '#ff6d34' }}>{l}</p>
              </div>
            ))}
          </div>
        </div>
      </MotionDiv>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Reports"   value={stats?.total ?? 0}    icon={ClipboardList} color="#ff6d34" />
        <StatCard title="Reviewed"        value={stats?.reviewed ?? 0} icon={CheckCircle}   color="#00bea3" />
        <StatCard title="Attendance Rate" value={`${attendance?.rate ?? 0}%`} icon={CalendarCheck} color="#ff6d34" />
        <StatCard title="Avg Score"       value={stats?.averageScore?.toFixed(1) ?? '—'} icon={TrendingUp} color="#00bea3" subtitle="/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="text-sm font-semibold mb-4" style={{ color: "red" }}>
                🚀 TEST DASHBOARD WORKING
          </h3>
          {myTasksByStatus.length === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: 'var(--muted)' }}>No tasks yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={myTasksByStatus} dataKey="value" nameKey="name" outerRadius={75} innerRadius={45} paddingAngle={3}>
                  {myTasksByStatus.map((_, i) => <Cell key={i} fill={CHART_C[i % CHART_C.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)', fontSize: 12, background: 'var(--card)', color: 'var(--text)' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          {myTasksByStatus.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-2">
              {myTasksByStatus.map((s, i) => (
                <div key={s.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: CHART_C[i % CHART_C.length] }} />
                  <span style={{ color: 'var(--muted)' }} className="truncate">{s.name}</span>
                  <span className="font-semibold ml-auto" style={{ color: 'var(--text)' }}>{s.value}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>Recent Reports</h3>
          {myReports.length === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: 'var(--muted)' }}>No reports submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {myReports.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: 'var(--bg)' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: r.status === 'REVIEWED' ? 'rgba(0,190,163,0.15)' : 'rgba(255,109,52,0.15)' }}>
                    <CheckCircle size={14} style={{ color: r.status === 'REVIEWED' ? '#00bea3' : '#ff6d34' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{r.title}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{formatRelative(r.submittedAt)} · {r.status}</p>
                  </div>
                  {r.score != null && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.15)', color: '#d97706' }}>
                      {r.score}/10
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
      <Card className="p-5">
  <SectionHeader
    title="Progress Tracker"
    subtitle="Track your overall progress"
  />
  <div className="mt-6">
  <h3 className="text-lg font-bold mb-3">Task Status</h3>

  <div
  className="grid grid-cols-2 md:grid-cols-4 gap-4 cursor-pointer"
  onClick={() => onNavigate && onNavigate("tasks")}
>

    {myTasksByStatus.map((item) => (
      <div
        key={item.name}
        className="p-4 rounded-lg text-center"
        style={{ background: "var(--bg)" }}
      >
        <h4 className="font-semibold">{item.name}</h4>
        <p className="text-2xl font-bold">{item.value}</p>
      </div>
    ))}
  </div>
</div>

<div className="mt-5">
  <h3 className="text-lg font-bold mb-2">Overall Progress</h3>

  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
    <div
      className="h-3 rounded-full bg-orange-500"
      style={{ width: `${progress}%` }}
    ></div>
  </div>

  <p className="mt-2 text-sm font-semibold">{progress}% Completed</p>
</div>

  <SectionHeader
    title="Milestones & Recent Activities"
    subtitle="Track your achievements"
  />

  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

    {/* Milestones */}
<div onClick={() => onNavigate && onNavigate("reports")} className="cursor-pointer">
  <h3 className="font-semibold mb-3">🏆 Milestones</h3>

  <div className="space-y-3">

    <div className="p-3 rounded-lg" style={{ background: "var(--bg)" }}>
      ✅ First Task Completed (2 Completed)
    </div>

    <div className="p-3 rounded-lg" style={{ background: "var(--bg)" }}>
      📄 Reports Submitted: 5
    </div>

    <div className="p-3 rounded-lg" style={{ background: "var(--bg)" }}>
      🎯 Attendance Achieved: 90%
    </div>

  </div>
</div>

{/* Recent Activities */}
<div onClick={() => onNavigate && onNavigate("reports")} className="cursor-pointer">
  <h3 className="font-semibold mb-3">📝 Recent Activities</h3>

      <div className="space-y-3">
        <div className="p-3 rounded-lg" style={{ background: "var(--bg)" }}>
          📄 Submitted Weekly Report
        </div>

        <div className="p-3 rounded-lg" style={{ background: "var(--bg)" }}>
          ✅ Completed UI Dashboard
        </div>

        <div className="p-3 rounded-lg" style={{ background: "var(--bg)" }}>
          📌 Updated Task Status
        </div>
      </div>
    </div>

  </div>
</Card>
  <Card className="p-5">
  <SectionHeader
    title="Weather Information"
    subtitle="Today's Weather"
  />

  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">

    <div
      className="p-4 rounded-xl text-center"
      style={{ background: "var(--bg)" }}
    >
      <CloudSun size={45} color="#f59e0b" />
      <h2 className="text-3xl font-bold mt-3">28°C</h2>
      <p className="text-sm">Mostly Cloudy</p>
    </div>

    <div
      className="p-4 rounded-xl flex items-center gap-3"
      style={{ background: "var(--bg)" }}
    >
      <MapPin color="#ff6d34" />
      <div>
        <h3 className="font-semibold">Location</h3>
        <p>Bengaluru</p>
      </div>
    </div>

    <div
      className="p-4 rounded-xl flex items-center gap-3"
      style={{ background: "var(--bg)" }}
    >
      <Droplets color="#00bea3" />
      <div>
        <h3 className="font-semibold">Humidity</h3>
        <p>65%</p>
      </div>
    </div>

    <div
      className="p-4 rounded-xl flex items-center gap-3"
      style={{ background: "var(--bg)" }}
    >
      <Wind color="#3b82f6" />
      <div>
        <h3 className="font-semibold">Wind Speed</h3>
        <p>12 km/h</p>
      </div>
    </div>

  </div>
</Card>
<Card className="p-5">
  <SectionHeader
    title="Today's Information"
    subtitle="Current Date & Time"
  />
<div className="grid grid-cols-2 gap-4">
    <div className="p-4 rounded-lg" style={{ background: "var(--bg)" }}>
  <h3 className="font-semibold">📅 Today's Date</h3>
  <p>{currentTime.toLocaleDateString()}</p>
</div>

<div className="p-4 rounded-lg" style={{ background: "var(--bg)" }}>
  <h3 className="font-semibold">🕒 Current Time</h3>
  <p>{currentTime.toLocaleTimeString()}</p>
</div>
  </div>
</Card>

      <Card className="p-5">
        <SectionHeader title="Open Tasks" subtitle="What you're working on right now" />
        {myTasks.filter((t) => t.status !== 'DONE').length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: 'var(--muted)' }}>All caught up — no open tasks 🎉</p>
        ) : (
          <div className="space-y-2">
            {myTasks.filter((t) => t.status !== 'DONE').slice(0, 8).map((t) => (
              <div key={t.id} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition"
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                <div className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: t.priority === 'HIGH' || t.priority === 'URGENT' ? '#ff6d34' : t.priority === 'MEDIUM' ? '#f59e0b' : '#94a3b8' }} />
                <p className="text-sm flex-1 truncate" style={{ color: 'var(--text)' }}>{t.title}</p>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: 'rgba(255,109,52,0.15)', color: '#ff6d34' }}>
                  {t.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {onNavigate && (
        <button onClick={() => onNavigate('qa')}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.3)] hover:scale-110 transition-transform z-50 group"
          style={{ background: 'linear-gradient(135deg, #25D366, #128C7E)' }} title="Q&A Forum">
          <MessageSquare className="text-white" />
          <span className="absolute right-full mr-4 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">Q&A Forum</span>
        </button>
      )}
    </div>
  );
};

export default Dashboard;