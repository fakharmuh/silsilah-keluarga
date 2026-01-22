import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export const useFamilyActions = () => {
  const [actionLoading, setActionLoading] = useState(false);

  const deleteMember = async (nodeId: string, memberName: string) => {
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin menghapus ${memberName}? Data yang dihapus tidak bisa dikembalikan.`);
    if (!isConfirmed) return false;

    setActionLoading(true);
    try {
      const { error } = await supabase.functions.invoke('manage-family', {
        body: { 
          action: 'DELETE', 
          target_id: nodeId 
        }
      });

      if (error) throw error;
      
      console.log(`✅ Member ${memberName} deleted.`);
      return true; 
    } catch (err: any) {
      console.error("Gagal menghapus:", err);
      alert("Gagal menghapus member: " + err.message);
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  return {
    deleteMember,
    actionLoading
  };
};