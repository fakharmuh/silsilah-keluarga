// src/components/common/SearchInput.tsx
'use client';

import React from 'react';
import { TextField, InputAdornment, IconButton, SxProps, Theme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';

interface SearchInputProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void; 
  placeholder?: string;
  sx?: SxProps<Theme>;
  disabled?: boolean; 
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  sx, 
  disabled
}) => {
  return (
    <TextField
      fullWidth
      size="small"
      variant="outlined"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      sx={{
        mb: 0,
        '& .MuiOutlinedInput-root': {
          borderRadius: '8px',
          backgroundColor: '#f8f8f8',
          '& fieldset': {
            borderColor: '#e0e0e0',
          },
          '&:hover fieldset': {
            borderColor: '#c0c0c0',
          },
          '&.Mui-focused fieldset': {
            borderColor: 'primary.main',
          },
        },
        ...sx,
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon color="action" />
          </InputAdornment>
        ),
        endAdornment: value && onClear ? ( 
          <InputAdornment position="end">
            <IconButton onClick={onClear} size="small" edge="end" aria-label="clear search">
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
      disabled={disabled}
    />
  );
};

export default SearchInput;