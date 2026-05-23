import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, Calendar,
  ClipboardList, DollarSign, Clock, Library, Bus, Home,
  UserCheck, Bell, FileText, Settings, ChevronDown, School
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/constants/roles'
import { useState } from 'react'
import clsx from 'clsx'

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: 'ALL' },
  {
    label: 'Academic',
    icon: School,
    roles: 'ALL',
    children: [
      { label: 'Academic Years', to: '/academic-years' },
      { label: 'Classes', to: '/classes' },
      { label: 'Sections', to: '/sections' },
      { label: 'Subjects', to: '/subjects' },
    ]
  },
  { label: 'Students', to: '/students', icon: GraduationCap, roles: 'ALL' },
  { label: 'Staff', to: '/staff', icon: Users, roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HR_MANAGER] },
  { label: 'Enrollment', to: '/enrollment', icon: UserCheck, roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  {
    label: 'Attendance',
    icon: ClipboardList,
    roles: 'ALL',
    children: [
      { label: 'Student Attendance', to: '/attendance/students' },
      { label: 'Staff Attendance', to: '/attendance/staff' },
    ]
  },
  {
    label: 'Exams & Marks',
    icon: BookOpen,
    roles: 'ALL',
    children: [
      { label: 'Exams', to: '/exams' },
      { label: 'Report Cards', to: '/exams/report-cards' },
    ]
  },
  {
    label: 'Fees',
    icon: DollarSign,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.STUDENT, ROLES.PARENT],
    children: [
      { label: 'Fee Structure', to: '/fees/structure' },
      { label: 'Collect Fee', to: '/fees/collect' },
      { label: 'Payments', to: '/fees/payments' },
      { label: 'Dues', to: '/fees/dues' },
    ]
  },
  { label: 'Timetable', to: '/timetable', icon: Clock, roles: 'ALL' },
  {
    label: 'Library',
    icon: Library,
    roles: 'ALL',
    children: [
      { label: 'Book Catalog', to: '/library/books' },
      { label: 'Issue Book', to: '/library/issue' },
      { label: 'Issued Books', to: '/library/issues' },
      { label: 'Return Book', to: '/library/return' },
    ]
  },
  {
    label: 'Transport',
    icon: Bus,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TRANSPORT_MANAGER],
    children: [
      { label: 'Routes', to: '/transport/routes' },
      { label: 'Vehicles', to: '/transport/vehicles' },
    ]
  },
  {
    label: 'Hostel',
    icon: Home,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
    children: [
      { label: 'Rooms', to: '/hostel/rooms' },
      { label: 'Allotments', to: '/hostel/allotments' },
    ]
  },
  { label: 'Admissions', to: '/admissions', icon: UserCheck, roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  {
    label: 'HR',
    icon: Users,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HR_MANAGER],
    children: [
      { label: 'Attendance', to: '/hr/attendance' },
      { label: 'Leaves', to: '/hr/leaves' },
      { label: 'Salary', to: '/hr/salary' },
    ]
  },
  { label: 'Notices', to: '/notices', icon: Bell, roles: 'ALL' },
  { label: 'Reports', to: '/reports', icon: FileText, roles: 'ALL' },
  {
    label: 'Settings',
    icon: Settings,
    roles: 'ALL',
    children: [
      { label: 'Profile', to: '/settings/profile' },
      { label: 'School Info', to: '/settings/school' },
      { label: 'Roles & Users', to: '/settings/roles' },
      { label: 'Academic Config', to: '/settings/academic' },
    ]
  },
]

function NavGroup({ item }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="sidebar-link w-full justify-between"
      >
        <span className="flex items-center gap-3">
          <item.icon size={18} />
          {item.label}
        </span>
        <ChevronDown size={14} className={clsx('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="ml-6 mt-1 space-y-0.5">
          {item.children.map(child => (
            <NavLink
              key={child.to}
              to={child.to}
              className={({ isActive }) => clsx('sidebar-link text-xs py-2', isActive && 'active')}
            >
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Sidebar({ open }) {
  const { hasRole } = useAuth()

  const canSee = (roles) => {
    if (roles === 'ALL') return true
    return hasRole(...roles)
  }

  return (
    <aside className={clsx(
      'flex flex-col bg-sidebar-bg text-sidebar-text transition-all duration-200 flex-shrink-0',
      open ? 'w-64' : 'w-0 overflow-hidden'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-700">
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
          <School size={18} className="text-white" />
        </div>
        <span className="font-bold text-white text-sm">School ERP</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.filter(item => canSee(item.roles)).map(item => {
          if (item.children) return <NavGroup key={item.label} item={item} />
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => clsx('sidebar-link', isActive && 'active')}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
