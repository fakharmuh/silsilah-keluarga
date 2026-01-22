const menuItems = [
  { 
    label: 'Pohon Keluarga', 
    path: '/family-tree', 
    allowedRoles: ['superadmin', 'admin', 'branch_manager', 'member'] 
  },
  { 
    label: 'Verifikasi Data', 
    path: '/verification', 
    allowedRoles: ['superadmin', 'admin'] 
  },
  { 
    label: 'Manajemen User', 
    path: '/roles', 
    allowedRoles: ['superadmin'] 
  }
];