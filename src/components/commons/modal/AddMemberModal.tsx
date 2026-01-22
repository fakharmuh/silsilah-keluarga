import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    CircularProgress,
    FormControlLabel,
    Switch,
    Tabs,
    Tab,
    Box,
    Autocomplete,
    Avatar,
    Typography
} from '@mui/material';

import Grid2 from '@mui/material/Grid';

import { supabase } from '@/lib/supabaseClient';

export type RelationType = 'FATHER' | 'MOTHER' | 'CHILD' | 'SPOUSE' | 'PARENT';

interface AddMemberModalProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;

    targetNodeId: string | null;
    targetNodeGender: string | null;
    relationType: RelationType | null;
    secondaryParentId?: string | null;
    currentUserId: string;
}

export default function AddMemberModal({
    open,
    onClose,
    onSuccess,
    targetNodeId,
    targetNodeGender,
    relationType,
    currentUserId,
    secondaryParentId
}: AddMemberModalProps) {
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState(0); 

    // Form State
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        nickname: '',
        gender: 'Male',
        birthDate: '',
        isAlive: true,
        photoUrl: '',
    });

    const [searchOptions, setSearchOptions] = useState<any[]>([]);
    const [selectedExistingMember, setSelectedExistingMember] = useState<any | null>(null);
    const [searchLoading, setSearchLoading] = useState(false);

    const handleClose = () => {
        setFormData({
            firstName: '',
            lastName: '',
            nickname: '',
            gender: 'Male',
            birthDate: '',
            isAlive: true,
            photoUrl: '',
        });
        setSelectedExistingMember(null);
        setActiveTab(0);
        setErrorMsg(null);
        onClose();
    };

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSearchChange = async (event: any, value: string) => {
        if (value.length < 3) return;
        setSearchLoading(true);

        try {
            const { data, error } = await supabase
                .from('members')
                .select('id, first_name, last_name, nickname, photo_url, gender, birth_date')
                .or(`first_name.ilike.%${value}%,last_name.ilike.%${value}%,nickname.ilike.%${value}%`)
                .limit(10);

            if (error) throw error;

            const filtered = data?.filter(m => m.id !== targetNodeId) || [];
            setSearchOptions(filtered);
        } catch (err) {
            console.error(err);
        } finally {
            setSearchLoading(false);
        }
    };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: newMember, error: insertError } = await supabase
        .from('members')
        .insert({
          first_name: formData.firstName,
          last_name: formData.lastName,
          nickname: formData.nickname,
          gender: formData.gender,
          birth_date: formData.birthDate,
          is_alive: formData.isAlive,
          created_by: currentUserId
        })
        .select()
        .single();

      if (insertError) throw insertError;

      let memberId_Anak = '';     
      let memberId_Ortu = '';      
      let relationTypeDB = '';   

      if (relationType === 'CHILD') {
         memberId_Anak = newMember.id;
         memberId_Ortu = targetNodeId!;
         relationTypeDB = targetNodeGender === 'Male' ? 'FATHER' : 'MOTHER';
      } 

      else if (relationType === 'PARENT') {
         memberId_Anak = targetNodeId!; 
         memberId_Ortu = newMember.id;  
         relationTypeDB = formData.gender === 'Male' ? 'FATHER' : 'MOTHER';
      }

      else if (relationType === 'SPOUSE') {
         memberId_Anak = targetNodeId!; 
         memberId_Ortu = newMember.id; 
         relationTypeDB = 'SPOUSE';
      }

      if (memberId_Anak && memberId_Ortu && relationTypeDB) {
          await supabase.from('relationships').insert({
              member_id: memberId_Anak,
              related_member_id: memberId_Ortu,
              type: relationTypeDB
          });
      }

      if (relationType === 'CHILD' && secondaryParentId) {
          const secondaryRelType = targetNodeGender === 'Male' ? 'MOTHER' : 'FATHER';

          await supabase.from('relationships').insert({
              member_id: newMember.id,       
              related_member_id: secondaryParentId, 
              type: secondaryRelType
          });
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error submit:", error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

    const getTitle = () => {
        const typeMap: Record<string, string> = { 'FATHER': 'Ayah', 'MOTHER': 'Ibu', 'CHILD': 'Anak' };
        return `Tambah ${typeMap[relationType || ''] || 'Anggota'}`;
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ bgcolor: 'white' }}>{getTitle()}</DialogTitle>

            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} variant="fullWidth">
                    <Tab label="Buat Baru (Manual)" />
                    <Tab label="Cari Keluarga (Sudah Ada)" />
                </Tabs>
            </Box>

            <DialogContent>
                {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

                {/* --- TAB 0: BUAT BARU --- */}
                {activeTab === 0 && (
                    <Grid2 container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="firstName" label="Nama Depan" fullWidth required value={formData.firstName} onChange={handleChange} />
                        </Grid2>
                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="lastName" label="Nama Belakang" fullWidth value={formData.lastName} onChange={handleChange} />
                        </Grid2>
                        <Grid2 size={{ xs: 12 }}>
                            <TextField name="nickname" label="Nama Panggilan" fullWidth value={formData.nickname} onChange={handleChange} />
                        </Grid2>
                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <FormControl fullWidth>
                                <InputLabel>Jenis Kelamin</InputLabel>
                                <Select name="gender" value={formData.gender} label="Jenis Kelamin" onChange={handleChange}>
                                    <MenuItem value="Male">Laki-laki</MenuItem>
                                    <MenuItem value="Female">Perempuan</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid2>
                        <Grid2 size={{ xs: 12, sm: 6 }}>
                            <TextField name="birthDate" label="Tgl Lahir" type="date" fullWidth required InputLabelProps={{ shrink: true }} value={formData.birthDate} onChange={handleChange} />
                        </Grid2>

                        <Grid2 size={{ xs: 12 }}>
                            <TextField name="photoUrl" label="URL Foto (Link)" fullWidth placeholder="https://..." value={formData.photoUrl} onChange={handleChange} helperText="Masukkan link foto jika ada" />
                        </Grid2>

                        <Grid2 size={{ xs: 12 }}>
                            <FormControlLabel control={<Switch checked={formData.isAlive} onChange={(e) => setFormData(p => ({ ...p, isAlive: e.target.checked }))} />} label="Masih Hidup" />
                        </Grid2>
                    </Grid2>
                )}

                {activeTab === 1 && (
                    <Box sx={{ mt: 2, minHeight: 200 }}>
                        <Alert severity="info" sx={{ mb: 2 }}>
                            Gunakan ini jika Ayah/Ibu/Anak yang dimaksud <b>sudah terdaftar</b> di aplikasi ini.
                        </Alert>

                        <Autocomplete
                            options={searchOptions}
                            loading={searchLoading}
                            onInputChange={handleSearchChange}
                            onChange={(_, value) => setSelectedExistingMember(value)}
                            getOptionLabel={(option) => `${option.first_name} ${option.last_name || ''} (${option.nickname || '-'})`}
                            renderOption={(props, option) => (
                                <li {...props} key={option.id}>
                                    <Grid2 container alignItems="center" sx={{ width: '100%' }}>
                                        <Grid2>
                                            <Avatar src={option.photo_url} sx={{ mr: 2, width: 32, height: 32 }}>
                                                {option.first_name.charAt(0)}
                                            </Avatar>
                                        </Grid2>
                                        <Grid2 sx={{ flexGrow: 1 }}>
                                            <Typography variant="body2" fontWeight="bold">
                                                {option.first_name} {option.last_name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {option.gender === 'Male' ? 'Laki-laki' : 'Perempuan'} • Lahir: {option.birth_date}
                                            </Typography>
                                        </Grid2>
                                    </Grid2>
                                </li>
                            )}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Cari Nama Keluarga..."
                                    placeholder="Ketik minimal 3 huruf"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <React.Fragment>
                                                {searchLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                                {params.InputProps.endAdornment}
                                            </React.Fragment>
                                        ),
                                    }}
                                />
                            )}
                        />

                        {selectedExistingMember && (
                            <Box sx={{ mt: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                                <Typography variant="caption" color="text.secondary">Akan disambungkan sebagai {getTitle()}:</Typography>
                                <Typography variant="h6" color="primary">
                                    {selectedExistingMember.first_name} {selectedExistingMember.last_name}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                )}

            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Batal</Button>
                <Button onClick={handleSubmit} variant="contained" disabled={loading}>
                    {loading ? <CircularProgress size={24} /> : 'Simpan & Sambungkan'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}