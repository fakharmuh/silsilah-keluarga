import { useState, useCallback, useEffect, useRef } from 'react';
import { useNodesState, useEdgesState, Node, Edge } from 'reactflow';
import { supabase } from '@/lib/supabaseClient';
import { User } from '@supabase/supabase-js';
import { getLayoutedElements } from '../utils/familyLayout'; 
import { RelationType } from '@/components/commons/modal/AddMemberModal';

const getReachableNodes = (startNodeId: string, edges: Edge[]) => {
  const visited = new Set<string>();
  const queue = [startNodeId];
  visited.add(startNodeId);

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const connectedEdges = edges.filter(e => e.source === currentId || e.target === currentId);
    
    connectedEdges.forEach(edge => {
      const neighborId = edge.source === currentId ? edge.target : edge.source;
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push(neighborId);
      }
    });
  }
  return visited;
};

interface MemberData {
    id: string;
    first_name: string;
    last_name: string;
    nickname: string;
    gender: string;
    photo_url?: string;
    is_alive: boolean;
}
  
interface RelationshipData {
    id: string;
    member_id: string;
    related_member_id: string;
    type: string;
}

interface UseFamilyDataProps {
  initialUser: User | null;
  onDeleteMember: (id: string, name: string) => Promise<boolean>;
  onOpenAddModal: (type: RelationType, nodeId: string, gender: string) => void;
}

export const useFamilyData = ({ initialUser, onDeleteMember, onOpenAddModal }: UseFamilyDataProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const [viewCenterId, setViewCenterId] = useState<string | null>(null);

  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(new Set());

  const onDeleteRef = useRef(onDeleteMember);
  const onAddModalRef = useRef(onOpenAddModal);

  useEffect(() => {
    onDeleteRef.current = onDeleteMember;
    onAddModalRef.current = onOpenAddModal;
  }, [onDeleteMember, onOpenAddModal]);

  useEffect(() => {
    const initializeSession = async () => {
      let activeUser = initialUser;
      if (!activeUser) {
        const { data } = await supabase.auth.getUser();
        activeUser = data.user;
      }

      if (activeUser) {
        setCurrentUser(activeUser);
        const { data } = await supabase.from('user_profiles').select('member_id').eq('id', activeUser.id).single();
        if (data?.member_id) setViewCenterId(data.member_id);
      } else {
        setLoading(false);
      }
    };
    initializeSession();
  }, [initialUser]);

  const fetchData = useCallback(async () => {
    if (!viewCenterId) return;
    setLoading(true);
    setExpandedNodeIds(new Set());

    try {
      const { data, error } = await supabase.rpc('get_family_view', { target_member_id: viewCenterId });
      if (error) throw error;
      processDataToGraph(data.members, data.relationships, true);
    } catch (error) {
      console.error("Error loading tree:", error);
    } finally {
      setLoading(false);
    }
  }, [viewCenterId, currentUser]); 

  const processDataToGraph = (members: MemberData[], relationships: RelationshipData[], isReset: boolean) => {
      const newNodes: Node[] = members.map((m) => ({
        id: m.id,
        type: 'memberCard',
        data: {
          ...m, 
          label: m.first_name, lastName: m.last_name, subLabel: m.nickname, photo_url: m.photo_url, isAlive: m.is_alive,     
          currentUserId: currentUser?.id,
          onAddRelation: (type: RelationType, nodeId: string) => onAddModalRef.current(type, nodeId, m.gender),
          onDelete: async () => { if (await onDeleteRef.current(m.id, m.first_name)) fetchData(); },
          onChangeFocus: (newId: string) => setViewCenterId(newId),

          onToggleExpand: () => toggleNodeExpand(m.id),
          isExpanded: false 
        },
        position: { x: 0, y: 0 },
      }));

      // Mapping Edges
      const newEdges: Edge[] = [];
      relationships.forEach((rel) => {
        const biological = ['FATHER', 'MOTHER', 'PARENT'];
        if (biological.includes(rel.type)) {
            newEdges.push({ 
                id: rel.id, source: rel.related_member_id, target: rel.member_id, 
                type: 'smoothstep', sourceHandle: 'bottom', targetHandle: 'top', animated: false, 
                style: { stroke: '#b1b1b7', strokeWidth: 2 } 
            });
        } else if (rel.type === 'SPOUSE') {
            newEdges.push({ 
                id: rel.id, source: rel.related_member_id, target: rel.member_id, 
                type: 'straight', sourceHandle: 'right', targetHandle: 'left', 
                data: { isSpouse: true }, style: { stroke: '#ff4081', strokeWidth: 3 }, 
                label: '❤️', zIndex: 999 
            });
        }
      });

      if (isReset) {
        const layout = getLayoutedElements(newNodes, newEdges);
        setNodes(layout.nodes);
        setEdges(layout.edges);
      } else {
        setNodes((prevNodes) => {

            const combined = [...prevNodes];
            newNodes.forEach(nn => {
                if (!combined.find(pn => pn.id === nn.id)) combined.push(nn);
            });
            return combined; 
        });

        setEdges((prevEdges) => {
             const combinedEdges = [...prevEdges];
             newEdges.forEach(ne => {
                 if (!combinedEdges.find(pe => pe.id === ne.id)) combinedEdges.push(ne);
             });

             return combinedEdges;
        });
      }
  };

  const toggleNodeExpand = async (nodeId: string) => {
    const isExpanded = expandedNodeIds.has(nodeId);

    if (isExpanded) {
      setExpandedNodeIds(prev => {
        const next = new Set(prev);
        next.delete(nodeId);
        return next;
      });

      setNodes(currentNodes => {
        setEdges(currentEdges => {

            const edgesWithoutTarget = currentEdges.filter(e => e.source !== nodeId && e.target !== nodeId);
            
            const reachableNodeIds = getReachableNodes(viewCenterId!, edgesWithoutTarget);
            
            const remainingNodes = currentNodes.filter(n => reachableNodeIds.has(n.id) || n.id === nodeId); 
            
            const remainingNodeIds = new Set(remainingNodes.map(n => n.id));
            const remainingEdges = currentEdges.filter(e => 
                remainingNodeIds.has(e.source) && remainingNodeIds.has(e.target)
            );

            return remainingEdges; 
        });

        return currentNodes;
      });

      
      setNodes(prevNodes => {
         const edgesNow = edges; 
         return prevNodes; 
      });


    } else {
      // --- EXPAND (FETCH NEIGHBORS) ---
      setExpandedNodeIds(prev => new Set(prev).add(nodeId));
      
      const { data } = await supabase.rpc('get_immediate_family', { target_member_id: nodeId });
      if (data) {
          processDataToGraph(data.members, data.relationships, false);
      }
    }
  };

  useEffect(() => {
    if (nodes.length > 0 && edges.length > 0) {
        const layout = getLayoutedElements(nodes, edges);
    }
  }, [nodes.length, edges.length]);
  
  
  const handleRecursiveClose = useCallback((closedNodeId: string) => {
      setExpandedNodeIds(prev => {
          const next = new Set(prev);
          next.delete(closedNodeId);
          return next;
      });

      const currentNodes = [...nodes];
      const currentEdges = [...edges];
      
      if (expandedNodeIds.has(closedNodeId)) {
          fetchData(); 
      }
  }, [nodes, edges, fetchData, expandedNodeIds]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isExpanded: expandedNodeIds.has(node.id),
          onToggleExpand: () => {
             if (expandedNodeIds.has(node.id)) {
                 setExpandedNodeIds(new Set()); 
                 fetchData(); 
             } else {
                 toggleNodeExpand(node.id);
             }
          }
        },
      }))
    );
  }, [expandedNodeIds, fetchData]); 

  return { 
     nodes, edges, loading, onNodesChange, onEdgesChange, currentUser, refreshData: fetchData, changeFocus: setViewCenterId 
  };
};