import { Bell, Bug, CheckSquare, FolderKanban, LayoutDashboard, UserRound } from 'lucide-react'

export const workspaceNavigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'Bugs', to: '/bugs', icon: Bug },
  { label: 'Notifications', to: '/notifications', icon: Bell },
]
export const accountNavigation = [{ label: 'Profile', to: '/profile', icon: UserRound }]
