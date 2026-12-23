import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog.tsx';
import { EnquiryDetailModal } from '../components/EnquiryDetailModal.tsx';
import { CINEMATIC_EASE } from '../components/motion/MotionPrimitives.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { ApiError } from '../services/api.ts';
import {
  deleteEnquiry,
  fetchDashboardStats,
  fetchEnquiries,
  updateEnquiry,
} from '../services/adminApi.ts';
import type {
  DashboardStats,
  EnquiryItem,
  EnquiryStatus,
  PaginationMeta,
  UpdateEnquiryPayload,
} from '../types/index.ts';

type AdminTab = 'overview' | 'enquiries' | 'analytics';

const STATUS_OPTIONS: EnquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Closed',
];

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

function getStatusTextColor(status: string): string {
  switch (status) {
    case 'New':
      return 'text-[#0B5FFF] dark:text-[#22D3EE]';
    case 'Contacted':
      return 'text-amber-700 dark:text-amber-400';
    case 'In Progress':
      return 'text-indigo-700 dark:text-indigo-400';
    case 'Closed':
      return 'text-emerald-700 dark:text-emerald-400';
    default:
      return 'text-slate-700 dark:text-slate-300';
  }
}

function getStatusBarColor(status: string): string {
  switch (status) {
    case 'New':
      return 'bg-[#0B5FFF] dark:bg-[#22D3EE]';
    case 'Contacted':
      return 'bg-amber-500';
    case 'In Progress':
      return 'bg-indigo-500';
    case 'Closed':
      return 'bg-emerald-500';
    default:
      return 'bg-slate-400';
  }
}

function pct(count: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((count / total) * 100);
}

interface Segment {
  label: string;
  count: number;
  stroke: string;
  swatch: string;
}

function AudienceDonutChart({
  segments,
  total,
}: {
  segments: Segment[];
  total: number;
}) {
  const radius = 52;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative h-36 w-36 shrink-0">
        <svg
          viewBox="0 0 132 132"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Audience split across ${total} total enquiries`}
        >
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-slate-100 dark:stroke-white/10"
          />
          {total > 0
            ? segments.map((seg) => {
                if (seg.count <= 0) return null;
                const length = (seg.count / total) * circumference;
                const offset = -cumulativeOffset;
                cumulativeOffset += length;
                return (
                  <circle
                    key={seg.label}
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke={seg.stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${length} ${circumference}`}
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                    className="transition-all duration-500"
                  />
                );
              })
            : null}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold tabular-nums text-[#070D19] dark:text-white">
            {total}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Total
          </span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-3 text-xs">
        {segments.map((seg) => (
          <li key={seg.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <span
                className={`h-2.5 w-2.5 rounded-sm ${seg.swatch}`}
                aria-hidden="true"
              />
              <span className="font-medium">{seg.label}</span>
            </span>
            <span className="font-mono tabular-nums text-[#070D19] dark:text-white">
              {seg.count}{' '}
              <span className="text-slate-400 dark:text-slate-500">
                ({pct(seg.count, total)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HorizontalBarList({
  items,
  total,
}: {
  items: { label: string; count: number; colorClass: string }[];
  total: number;
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => {
        const share = pct(item.count, total);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {item.label}
              </span>
              <span className="font-mono tabular-nums text-[#070D19] dark:text-white">
                {item.count}{' '}
                <span className="text-slate-400 dark:text-slate-500">
                  ({share}%)
                </span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${share}%` }}
                transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
                className={`h-full rounded-full ${item.colorClass}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminDashboardPage() {
  const { profile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<EnquiryItem | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Close mobile sidebar on Escape
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  // Debounce search text
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadData = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setLoadError(null);

      const [sortBy, sortOrder] = sortOption.split(':') as [
        'createdAt' | 'updatedAt' | 'fullName' | 'status',
        'asc' | 'desc',
      ];

      try {
        const [statsData, listData] = await Promise.all([
          fetchDashboardStats(),
          fetchEnquiries({
            search: debouncedSearch || undefined,
            userType: userTypeFilter,
            status: statusFilter,
            source: sourceFilter,
            sortBy,
            sortOrder,
            page,
            limit: 10,
          }),
        ]);
        setStats(statsData);
        setEnquiries(listData.items);
        setPagination(listData.pagination);
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Unable to load dashboard records. Please retry.';
        setLoadError(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, userTypeFilter, statusFilter, sourceFilter, sortOption, page],
  );

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  const handleQuickStatusChange = async (
    id: number,
    nextStatus: EnquiryStatus,
  ) => {
    setSavingId(id);
    try {
      const updated = await updateEnquiry(id, { status: nextStatus });
      setEnquiries((prev) =>
        prev.map((row) => (row.id === id ? updated : row)),
      );
      const nextStats = await fetchDashboardStats();
      setStats(nextStats);
      showToast(
        'success',
        'Status updated',
        `${updated.referenceCode} is now ${updated.status}.`,
      );
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Unable to update status.';
      showToast('error', 'Update failed', msg);
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveDetails = async (
    id: number,
    payload: UpdateEnquiryPayload,
  ) => {
    setSavingId(id);
    try {
      const updated = await updateEnquiry(id, payload);
      setEnquiries((prev) =>
        prev.map((row) => (row.id === id ? updated : row)),
      );
      setSelectedEnquiry(null);
      const nextStats = await fetchDashboardStats();
      setStats(nextStats);
      showToast(
        'success',
        'Enquiry saved',
        `Changes to ${updated.referenceCode} were persisted.`,
      );
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to save enquiry changes.';
      showToast('error', 'Save failed', msg);
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const wasLastRowOnPage = enquiries.length === 1 && page > 1;
    setDeleting(true);
    try {
      const removed = await deleteEnquiry(deleteTarget.id);
      setDeleteTarget(null);
      setSelectedEnquiry(null);
      showToast(
        'success',
        'Enquiry deleted',
        `${removed.referenceCode} has been removed from the database.`,
      );
      if (wasLastRowOnPage) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await loadData(true);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Unable to delete enquiry.';
      showToast('error', 'Delete failed', msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setUserTypeFilter('All');
    setStatusFilter('All');
    setSourceFilter('All');
    setSortOption('createdAt:desc');
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    userTypeFilter !== 'All' ||
    statusFilter !== 'All' ||
    sourceFilter !== 'All';

  const totalCount = stats?.total ?? 0;
  const openCount =
    (stats?.newCount ?? 0) +
    (stats?.contactedCount ?? 0) +
    (stats?.inProgressCount ?? 0);
  const closedCount = stats?.closedCount ?? 0;

  const statusBreakdown = [
    { label: 'New', count: stats?.newCount ?? 0, colorClass: getStatusBarColor('New') },
    { label: 'Contacted', count: stats?.contactedCount ?? 0, colorClass: getStatusBarColor('Contacted') },
    { label: 'In Progress', count: stats?.inProgressCount ?? 0, colorClass: getStatusBarColor('In Progress') },
    { label: 'Closed', count: stats?.closedCount ?? 0, colorClass: getStatusBarColor('Closed') },
  ];

  const audienceSegments: Segment[] = [
    {
      label: 'Student',
      count: stats?.byUserType.Student ?? 0,
      stroke: '#0B5FFF',
      swatch: 'bg-[#0B5FFF]',
    },
    {
      label: 'Customer',
      count: stats?.byUserType.Customer ?? 0,
      stroke: '#22D3EE',
      swatch: 'bg-[#22D3EE]',
    },
    {
      label: 'Other',
      count: stats?.byUserType.Other ?? 0,
      stroke: '#64748B',
      swatch: 'bg-slate-500',
    },
  ];

  const sourceBreakdown = [
    {
      label: 'Website',
      count: stats?.bySource.Website ?? 0,
      colorClass: 'bg-[#0B5FFF]',
    },
    {
      label: 'Chatbot',
      count: stats?.bySource.Chatbot ?? 0,
      colorClass: 'bg-[#22D3EE]',
    },
    {
      label: 'Contact Form',
      count: stats?.bySource['Contact Form'] ?? 0,
      colorClass: 'bg-indigo-500',
    },
  ];

  const kpiCards = [
    { label: 'Total Enquiries', value: stats?.total ?? 0, accent: 'text-[#070D19] dark:text-white' },
    { label: 'New', value: stats?.newCount ?? 0, accent: 'text-[#0B5FFF] dark:text-[#22D3EE]' },
    { label: 'Contacted', value: stats?.contactedCount ?? 0, accent: 'text-amber-600 dark:text-amber-400' },
    { label: 'In Progress', value: stats?.inProgressCount ?? 0, accent: 'text-indigo-600 dark:text-indigo-400' },
    { label: 'Closed', value: stats?.closedCount ?? 0, accent: 'text-emerald-600 dark:text-emerald-400' },
  ];

  const selectClass =
    'min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#0B5FFF] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 dark:border-white/10 dark:bg-[#050914] dark:text-slate-200 dark:focus:border-[#22D3EE] dark:focus:ring-[#22D3EE]/20';

  const activeNavLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview';

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-[#050914] text-slate-300">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-sm bg-[#22D3EE]"
          />
          <span>DroneTV</span>
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Nav links */}
      <nav aria-label="Admin sections" className="flex-1 space-y-1.5 px-3 py-6">
        <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
          Console
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId={isMobile ? 'admin-nav-mobile' : 'admin-nav-desktop'}
                  transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                  className="absolute inset-0 rounded-xl border border-[#22D3EE]/30 bg-white/10"
                />
              ) : null}
              <Icon
                className={`relative z-10 h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#22D3EE]' : ''
                }`}
                aria-hidden="true"
              />
              <span className="relative z-10">{item.label}</span>
              {item.id === 'enquiries' && stats ? (
                <span className="relative z-10 ml-auto font-mono text-[11px] tabular-nums text-slate-400">
                  {stats.total}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Sidebar footer */}
      <div className="border-t border-white/10 p-4 space-y-3">
        {profile?.email ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
              Administrator
            </p>
            <p className="mt-1 truncate text-xs font-medium text-slate-200">
              {profile.email}
            </p>
          </div>
        ) : null}

        <Link
          to="/"
          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
        >
          <span>Public Website</span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  const renderEnquiryTable = (compact = false) => {
    const visibleRows = compact ? enquiries.slice(0, 5) : enquiries;

    if (loadError) {
      return (
        <div className="p-8 text-center">
          <p className="text-sm text-red-700 dark:text-red-400">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadData(true)}
            className="mt-4 inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
          >
            Try Again
          </button>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="divide-y divide-slate-100 dark:divide-white/10">
          {Array.from({ length: compact ? 4 : 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex h-14 items-center justify-between gap-4 px-5"
            >
              <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-3.5 w-40 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
              <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-200 sm:block dark:bg-white/10" />
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
            </div>
          ))}
        </div>
      );
    }

    if (visibleRows.length === 0) {
      return (
        <div className="px-6 py-16 text-center">
          <h3 className="font-display text-base font-semibold text-[#070D19] dark:text-white">
            {hasActiveFilters
              ? 'No matching enquiries found'
              : 'No enquiries submitted yet'}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {hasActiveFilters
              ? 'Try adjusting your search query or clearing active filters.'
              : 'Enquiries submitted through the public website, contact form, or support assistant will appear here automatically.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
            >
              Reset Filters
            </button>
          ) : null}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:border-white/10 dark:bg-[#050914]/60 dark:text-slate-400">
              <th className="px-5 py-3.5 font-medium">Reference</th>
              <th className="px-5 py-3.5 font-medium">Contact</th>
              <th className="px-5 py-3.5 font-medium">Type · Source</th>
              <th className="px-5 py-3.5 font-medium">Interest</th>
              <th className="px-5 py-3.5 font-medium">Status</th>
              <th className="px-5 py-3.5 font-medium">Submitted</th>
              <th className="px-5 py-3.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {visibleRows.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors"
              >
                <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-300">
                  {item.referenceCode}
                </td>
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#070D19] dark:text-white">
                    {item.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.email}
                  </p>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                  <span>{item.userType}</span>
                  <span
                    aria-hidden="true"
                    className="mx-1.5 text-slate-300 dark:text-slate-600"
                  >
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {item.source}
                  </span>
                </td>
                <td className="max-w-[200px] px-5 py-3.5">
                  <p className="truncate text-xs text-slate-700 dark:text-slate-300">
                    {item.interest}
                  </p>
                </td>
                <td className="px-5 py-3.5">
                  <select
                    aria-label={`Change status for ${item.fullName}`}
                    value={item.status}
                    disabled={savingId === item.id}
                    onChange={(e) =>
                      void handleQuickStatusChange(
                        item.id,
                        e.target.value as EnquiryStatus,
                      )
                    }
                    className={`rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#0B5FFF] focus:outline-none disabled:opacity-50 dark:border-white/10 dark:bg-[#050914] ${getStatusTextColor(item.status)}`}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option
                        key={st}
                        value={st}
                        className="text-slate-900 dark:text-slate-100"
                      >
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap dark:text-slate-400">
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(item)}
                      title="View or edit enquiry"
                      aria-label={`View details for ${item.fullName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-[#070D19] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete enquiry"
                      aria-label={`Delete enquiry from ${item.fullName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#070D19] dark:bg-[#050914] dark:text-[#F1F5F9]">
      {/* Fixed Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 lg:block">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-[#050914]/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              className="relative z-10 h-full w-64 shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[#050914]/90">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Admin
                </span>
                <span
                  aria-hidden="true"
                  className="text-slate-300 dark:text-slate-700"
                >
                  /
                </span>
                <span className="truncate font-display font-semibold text-[#070D19] dark:text-white">
                  {activeNavLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'light'
                    ? 'Switch to dark mode'
                    : 'Switch to light mode'
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5 transition-colors"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => void loadData(true)}
                disabled={refreshing}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {/* Tab Views */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' ? (
              <motion.div
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                className="space-y-8"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B5FFF] dark:text-[#22D3EE]">
                      Live PostgreSQL Overview
                    </p>
                    <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#070D19] sm:text-3xl dark:text-white">
                      Enquiry Operations
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0B5FFF] hover:underline sm:self-auto dark:text-[#22D3EE]"
                  >
                    <span>Manage all enquiries</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* KPI Strip */}
                <section
                  aria-label="Enquiry statistics"
                  className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5"
                >
                  {kpiCards.map((metric, idx) => (
                    <motion.div
                      key={metric.label}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: idx * 0.04,
                        ease: CINEMATIC_EASE,
                      }}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#0B1120]"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        {metric.label}
                      </p>
                      <p
                        className={`mt-2.5 font-mono text-3xl font-semibold tabular-nums ${metric.accent}`}
                      >
                        {stats ? metric.value : '—'}
                      </p>
                    </motion.div>
                  ))}
                </section>

                {/* Live Data Visualizations */}
                <section
                  aria-label="Live distribution charts"
                  className="grid grid-cols-1 gap-6 lg:grid-cols-3"
                >
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0B1120]">
                    <div className="mb-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                        Pipeline
                      </p>
                      <h2 className="mt-1 font-display text-base font-bold text-[#070D19] dark:text-white">
                        Status Breakdown
                      </h2>
                    </div>
                    <HorizontalBarList items={statusBreakdown} total={totalCount} />
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0B1120]">
                    <div className="mb-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                        Audience
                      </p>
                      <h2 className="mt-1 font-display text-base font-bold text-[#070D19] dark:text-white">
                        Enquiries by User Type
                      </h2>
                    </div>
                    <AudienceDonutChart
                      segments={audienceSegments}
                      total={totalCount}
                    />
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0B1120]">
                    <div className="mb-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                        Channels
                      </p>
                      <h2 className="mt-1 font-display text-base font-bold text-[#070D19] dark:text-white">
                        Capture Sources
                      </h2>
                    </div>
                    <HorizontalBarList items={sourceBreakdown} total={totalCount} />
                  </div>
                </section>

                {/* Recent Enquiries Preview */}
                <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#0B1120]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-white/10">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#070D19] dark:text-white">
                        {hasActiveFilters
                          ? 'Filtered Enquiries Preview'
                          : 'Recent Submissions'}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Showing up to 5 records from your active query.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {hasActiveFilters ? (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="text-xs font-medium text-slate-500 hover:text-[#070D19] dark:text-slate-400 dark:hover:text-white"
                        >
                          Clear filters
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setActiveTab('enquiries')}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#070D19] hover:bg-slate-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5 transition-colors"
                      >
                        <span>Open table</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {renderEnquiryTable(true)}
                </section>
              </motion.div>
            ) : null}

            {activeTab === 'enquiries' ? (
              <motion.div
                key="tab-enquiries"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                className="space-y-6"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B5FFF] dark:text-[#22D3EE]">
                    Record Management
                  </p>
                  <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#070D19] sm:text-3xl dark:text-white">
                    All Enquiries
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Search, filter, update statuses, edit coordinator notes, or
                    permanently remove records.
                  </p>
                </div>

                <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#0B1120]">
                  {/* Filter Toolbar */}
                  <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between dark:border-white/10">
                    <div className="relative flex-1 lg:max-w-sm">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search name, email, phone, reference..."
                        aria-label="Search enquiries"
                        className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-xs text-[#070D19] placeholder:text-slate-400 focus:border-[#0B5FFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 dark:border-white/10 dark:bg-[#050914] dark:text-slate-100 dark:focus:border-[#22D3EE] dark:focus:ring-[#22D3EE]/20"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={userTypeFilter}
                        onChange={(e) => {
                          setUserTypeFilter(e.target.value);
                          setPage(1);
                        }}
                        aria-label="Filter by user type"
                        className={selectClass}
                      >
                        <option value="All">All types</option>
                        <option value="Student">Student</option>
                        <option value="Customer">Customer</option>
                        <option value="Other">Other</option>
                      </select>

                      <select
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value);
                          setPage(1);
                        }}
                        aria-label="Filter by status"
                        className={selectClass}
                      >
                        <option value="All">All statuses</option>
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <select
                        value={sourceFilter}
                        onChange={(e) => {
                          setSourceFilter(e.target.value);
                          setPage(1);
                        }}
                        aria-label="Filter by source"
                        className={selectClass}
                      >
                        <option value="All">All sources</option>
                        <option value="Website">Website</option>
                        <option value="Chatbot">Chatbot</option>
                        <option value="Contact Form">Contact Form</option>
                      </select>

                      <select
                        value={sortOption}
                        onChange={(e) => {
                          setSortOption(e.target.value);
                          setPage(1);
                        }}
                        aria-label="Sort enquiries"
                        className={selectClass}
                      >
                        <option value="createdAt:desc">Newest first</option>
                        <option value="createdAt:asc">Oldest first</option>
                        <option value="updatedAt:desc">Recently updated</option>
                        <option value="fullName:asc">Name A–Z</option>
                        <option value="status:asc">Status</option>
                      </select>

                      {hasActiveFilters ? (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="min-h-[38px] rounded-xl px-2.5 text-xs font-semibold text-[#0B5FFF] hover:underline dark:text-[#22D3EE]"
                        >
                          Clear filters
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {renderEnquiryTable(false)}

                  {/* Pagination */}
                  {!loadError && !loading && pagination.total > 0 ? (
                    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-slate-400">
                      <p className="font-mono tabular-nums">
                        Page {pagination.page} of {pagination.totalPages} ·{' '}
                        {pagination.total} record
                        {pagination.total === 1 ? '' : 's'}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={pagination.page <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Previous</span>
                        </button>
                        <button
                          type="button"
                          disabled={pagination.page >= pagination.totalPages}
                          onClick={() =>
                            setPage((p) =>
                              Math.min(pagination.totalPages, p + 1),
                            )
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                        >
                          <span>Next</span>
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : null}
                </section>
              </motion.div>
            ) : null}

            {activeTab === 'analytics' ? (
              <motion.div
                key="tab-analytics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                className="space-y-6"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B5FFF] dark:text-[#22D3EE]">
                    Real-Time Distribution
                  </p>
                  <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#070D19] sm:text-3xl dark:text-white">
                    Enquiry Analytics
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Computed strictly from live records stored in PostgreSQL.
                  </p>
                </div>

                {/* Segmented Pipeline Bar */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0B1120]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#070D19] dark:text-white">
                        Open vs. Closed Resolution
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Active enquiries ({openCount}) compared with closed
                        enquiries ({closedCount}).
                      </p>
                    </div>
                    <span className="font-mono text-xl font-bold tabular-nums text-[#0B5FFF] dark:text-[#22D3EE]">
                      {pct(closedCount, totalCount)}% closed
                    </span>
                  </div>

                  <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    {totalCount > 0 ? (
                      statusBreakdown.map((seg) => {
                        if (seg.count <= 0) return null;
                        const share = (seg.count / totalCount) * 100;
                        return (
                          <motion.div
                            key={seg.label}
                            initial={{ width: 0 }}
                            animate={{ width: `${share}%` }}
                            transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
                            title={`${seg.label}: ${seg.count}`}
                            className={`h-full ${seg.colorClass}`}
                          />
                        );
                      })
                    ) : null}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {statusBreakdown.map((seg) => (
                      <div
                        key={seg.label}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-[#050914]/60"
                      >
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span
                            className={`h-2 w-2 rounded-sm ${seg.colorClass}`}
                            aria-hidden="true"
                          />
                          <span>{seg.label}</span>
                        </div>
                        <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#070D19] dark:text-white">
                          {seg.count}{' '}
                          <span className="text-xs font-normal text-slate-400">
                            {pct(seg.count, totalCount)}%
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0B1120]">
                    <div className="mb-6">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                        User Type Composition
                      </p>
                      <h2 className="mt-1 font-display text-base font-bold text-[#070D19] dark:text-white">
                        Students, Customers &amp; Other
                      </h2>
                    </div>
                    <AudienceDonutChart
                      segments={audienceSegments}
                      total={totalCount}
                    />
                  </section>

                  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-[#0B1120]">
                    <div className="mb-6">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                        Intake Channel
                      </p>
                      <h2 className="mt-1 font-display text-base font-bold text-[#070D19] dark:text-white">
                        Enquiries by Source
                      </h2>
                    </div>
                    <HorizontalBarList items={sourceBreakdown} total={totalCount} />
                    {totalCount === 0 ? (
                      <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
                        Submit an enquiry from the public site, contact form, or
                        chatbot to populate live channel metrics.
                      </p>
                    ) : null}
                  </section>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>
      </div>

      {selectedEnquiry ? (
        <EnquiryDetailModal
          enquiry={selectedEnquiry}
          saving={savingId === selectedEnquiry.id}
          onClose={() => setSelectedEnquiry(null)}
          onSave={handleSaveDetails}
          onRequestDelete={(item) => setDeleteTarget(item)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete enquiry permanently?"
        description={
          deleteTarget
            ? `This will permanently remove enquiry ${deleteTarget.referenceCode} from ${deleteTarget.fullName} from the PostgreSQL database. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Enquiry"
        destructive
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
