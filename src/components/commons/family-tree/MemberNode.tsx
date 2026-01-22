import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import {
  Card, CardContent, Typography, Box, Avatar, IconButton, Menu, MenuItem, ListItemIcon, ListItemText, Divider
} from '@mui/material';
import {
  MoreVert, ChildCare, Favorite, EscalatorWarning, Edit, Delete, AccountTree, 
} from '@mui/icons-material';
import { AddCircleOutline, RemoveCircleOutline } from '@mui/icons-material';

const MemberNode = ({ data }: NodeProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleAction = (action: string) => {
    setAnchorEl(null);

    if (action === 'delete') {
      data.onDelete();
    } else if (action === 'edit') {
      data.onEdit(data.id);
    } else if (action === 'FOCUS_TREE') {
      data.onChangeFocus(data.id);
    } else {
      data.onAddRelation(action, data.id);
    }
  };

  // Styles
  const isAlive = data.isAlive;
  const isFemale = data.gender === 'Female';
  const bgColor = !isAlive ? '#e0e0e0' : isFemale ? '#fce4ec' : '#e3f2fd';
  const borderColor = !isAlive ? '#9e9e9e' : isFemale ? '#e91e63' : '#2196f3';
  const avatarFilter = !isAlive ? 'grayscale(100%)' : 'none';

  return (
    <div style={{ position: 'relative' }}>
      <Handle type="target" position={Position.Top} id="top" style={{ background: '#555' }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: '#555' }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: 'transparent', border: 'none' }} />
      <Handle type="target" position={Position.Left} id="left" style={{ background: 'transparent', border: 'none' }} />

      <Card sx={{ width: 260, bgcolor: bgColor, border: `2px solid ${borderColor}`, borderRadius: 3, boxShadow: 3 }}>
        <IconButton
          size="small"
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={{ position: 'absolute', top: 5, right: 5, zIndex: 10 }}
        >
          <MoreVert fontSize="small" />
        </IconButton>
        <IconButton 
            size="small"
            onClick={(e) => {
                e.stopPropagation(); 
                data.onToggleExpand();
            }}
            sx={{ 
                position: 'absolute', 
                bottom: -15, 
                left: '50%', 
                transform: 'translateX(-50%)',
                bgcolor: 'white',
                border: '1px solid #ccc',
                width: 24, height: 24,
                '&:hover': { bgcolor: '#f5f5f5' },
                zIndex: 20
            }}
          >
             {data.isExpanded ? 
                <RemoveCircleOutline sx={{ fontSize: 20, color: 'text.secondary' }} /> : 
                <AddCircleOutline sx={{ fontSize: 20, color: 'primary.main' }} />
             }
          </IconButton>

        <CardContent sx={{ p: 2, pt: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <Avatar
            src={data.photo_url || ''}
            sx={{ width: 64, height: 64, border: `2px solid ${borderColor}`, filter: avatarFilter }}
          >
            {data.label.charAt(0)}
          </Avatar>

          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
              {data.label} {data.lastName}
            </Typography>
            {data.subLabel && (
              <Typography variant="body2" color="text.secondary">({data.subLabel})</Typography>
            )}
          </Box>
        </CardContent>

        <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
          <MenuItem onClick={() => handleAction('CHILD')}>
            <ListItemIcon><ChildCare fontSize="small" /></ListItemIcon>
            <ListItemText>Tambah Anak</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('SPOUSE')}>
            <ListItemIcon><Favorite fontSize="small" /></ListItemIcon>
            <ListItemText>Tambah Pasangan</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('PARENT')}>
            <ListItemIcon><EscalatorWarning fontSize="small" /></ListItemIcon>
            <ListItemText>Tambah Orang Tua</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => handleAction('edit')}>
            <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
            <ListItemText>Edit Profil</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('FOCUS_TREE')}>
            <ListItemIcon><AccountTree fontSize="small" color="primary" /></ListItemIcon>
            <ListItemText>Lihat Pohon Orang Ini</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('delete')} sx={{ color: 'error.main' }}>
            <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
            <ListItemText>Hapus</ListItemText>
          </MenuItem>
        </Menu>
      </Card>
    </div>
  );
};

export default memo(MemberNode);