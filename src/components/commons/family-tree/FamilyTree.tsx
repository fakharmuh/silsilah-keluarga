'use client';

import { useMemo, useState } from 'react';
import ReactFlow, { Controls, Background, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { Box, CircularProgress, Typography } from '@mui/material';
import { User } from '@supabase/supabase-js';

// Components
import MemberNode from './MemberNode';
import AddMemberModal, { RelationType } from '../modal/AddMemberModal';
import ConfirmationModal from '../modal/ConfirmationModal'; 

// Hooks & Utils
import { useFamilyData } from '@/hooks/useFamilyData';
import { useFamilyActions } from '@/hooks/useFamilyActions';

const nodeTypes = { memberCard: MemberNode };

interface FamilyTreeProps {
  initialUser: User | null;
}

const FamilyTree: React.FC<FamilyTreeProps> = ({ initialUser }) => {

  const [addModal, setAddModal] = useState({
    isOpen: false,
    targetId: null as string | null,
    targetGender: null as string | null,
    relType: null as RelationType | null,
    secondaryParentId: null as string | null 
  });

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    spouseName: '',
    spouseId: ''
  });

  const { deleteMember } = useFamilyActions();

  const { nodes, edges, loading, onNodesChange, onEdgesChange, currentUser, refreshData } = useFamilyData({
    initialUser,
    onDeleteMember: deleteMember,

    onOpenAddModal: (type, nodeId, gender) => handleMenuAction(type, nodeId, gender)
  });

  const findSpouse = (nodeId: string): { id: string, name: string } | null => {
    const spouseEdge = edges.find(e =>
      e.data?.isSpouse && (e.source === nodeId || e.target === nodeId)
    );

    if (!spouseEdge) return null;

    const spouseId = spouseEdge.source === nodeId ? spouseEdge.target : spouseEdge.source;
    const spouseNode = nodes.find(n => n.id === spouseId);

    if (spouseNode) {
      return { id: spouseNode.id, name: spouseNode.data.label };
    }
    return null;
  };

  const handleMenuAction = (type: RelationType, nodeId: string, gender: string) => {

    if (type === 'CHILD') {
      const spouse = findSpouse(nodeId);

      if (spouse) {
        setAddModal(prev => ({ ...prev, targetId: nodeId, targetGender: gender, relType: type })); 
        setConfirmModal({
          isOpen: true,
          spouseId: spouse.id,
          spouseName: spouse.name
        });
        return;
      }
    }

    setAddModal({
      isOpen: true,
      targetId: nodeId,
      targetGender: gender,
      relType: type,
      secondaryParentId: null
    });
  };

  const handleConfirmDoubleLink = () => {
    setConfirmModal({ ...confirmModal, isOpen: false });

    setAddModal(prev => ({
      ...prev,
      isOpen: true,
      secondaryParentId: confirmModal.spouseId
    }));
  };

  const handleCancelDoubleLink = () => {
    setConfirmModal({ ...confirmModal, isOpen: false });

    setAddModal(prev => ({
      ...prev,
      isOpen: true,
      secondaryParentId: null
    }));
  };

  // --- RENDER ---
  if (loading && nodes.length === 0) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', height: '85vh' }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ height: '85vh', width: '100%', border: '1px solid #ddd', borderRadius: 2 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background color="#aaa" gap={16} />
        <Controls />
      </ReactFlow>

      {currentUser && (
        <AddMemberModal
          open={addModal.isOpen}
          onClose={() => setAddModal(prev => ({ ...prev, isOpen: false }))}
          onSuccess={() => refreshData()}
          targetNodeId={addModal.targetId}
          targetNodeGender={addModal.targetGender}
          relationType={addModal.relType}
          currentUserId={currentUser.id}
          secondaryParentId={addModal.secondaryParentId}
        />
      )}

      <ConfirmationModal
        open={confirmModal.isOpen}
        title="Hubungkan Pasangan?"
        message={`Node ini memiliki pasangan bernama ${confirmModal.spouseName}. Apakah anak ini juga anak kandung dari ${confirmModal.spouseName}?`}
        onConfirm={handleConfirmDoubleLink}
        onCancel={handleCancelDoubleLink}  
      />
    </Box>
  );
}

export default FamilyTree;