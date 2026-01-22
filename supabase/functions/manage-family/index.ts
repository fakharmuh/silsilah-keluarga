import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const sbUrl = Deno.env.get('SUPABASE_URL');
    const sbAnon = Deno.env.get('SUPABASE_ANON_KEY');
    const sbService = Deno.env.get('SERVICE_ROLE_KEY');

    if (!sbUrl || !sbAnon || !sbService) {
      throw new Error("Server Misconfiguration: Missing ENV");
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Missing Authorization header');

    const body = await req.json();
    const { action, target_id, payload } = body;

    const supabaseUserClient = createClient(sbUrl, sbAnon, { global: { headers: { Authorization: authHeader } } })
    const { data: { user }, error: authError } = await supabaseUserClient.auth.getUser()
    
    if (authError || !user) throw new Error('Unauthorized');

    const { data: userData, error: roleError } = await supabaseUserClient
      .from('user_profiles')
      .select('role, member_id')
      .eq('id', user.id)
      .single()
    
    if (roleError || !userData) throw new Error('User profile not found');
    const { role, member_id } = userData;

    // --- CLIENT ADMIN (Executioner) ---
    const supabaseAdmin = createClient(sbUrl, sbService)

    if (role === 'superadmin' || role === 'admin') {
       if (role === 'admin' && target_id) {
          const { data: targetUser } = await supabaseAdmin.from('users').select('role').eq('member_id', target_id).single()
          if (targetUser && targetUser.role === 'superadmin') throw new Error('Admin cannot touch Superadmin')
       }
       return await executeAction(supabaseAdmin, action, target_id, payload)
    }

    if (role === 'member' || role === 'manager') {
      let isAllowed = false;
      if (action === 'INSERT' || action === 'LINK') isAllowed = true; 
      else if (action === 'UPDATE' || action === 'DELETE') {
        const { data: isFamily } = await supabaseAdmin.rpc('check_is_immediate_family', {
            current_user_member_id: member_id,
            target_member_id: target_id
        })
        if (isFamily) isAllowed = true;
      }

      if (isAllowed) {
        return await executeAction(supabaseAdmin, action, target_id, payload)
      } else {
        return await addToVerificationQueue(supabaseAdmin, user.id, action, target_id, payload)
      }
    }

    throw new Error('Role permission not defined')

  } catch (error) {
    const err = error as Error;
    console.error("EDGE FUNCTION ERROR:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400, 
    })
  }
})

// --- HELPER FUNCTIONS ---
async function executeAction(supabase: SupabaseClient, action: string, target_id: any, payload: any) {
  let result;
  const { _relationship_context, ...memberData } = payload || {};

  if (action === 'INSERT') {
    const insertRes = await supabase.from('members').insert(memberData).select().single()
    if (insertRes.error) throw insertRes.error
    
    result = insertRes;
    
    // Auto Link Relationship
    if (_relationship_context) {
        await createRelationship(supabase, insertRes.data, _relationship_context);
    }
  } 
  else if (action === 'LINK') {
      if (_relationship_context && _relationship_context.memberIdToLink) {
          await createRelationship(supabase, { id: _relationship_context.memberIdToLink }, _relationship_context);
      }
      result = { data: { message: "Linked successfully" } };
  }
  else if (action === 'UPDATE') {
    result = await supabase.from('members').update(memberData).eq('id', target_id).select()
  } else if (action === 'DELETE') {
    result = await supabase.from('members').delete().eq('id', target_id)
  }
  
  if (result?.error) throw result.error
  
  return new Response(JSON.stringify({ success: true, pending: false, data: result.data }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}

async function createRelationship(supabase: SupabaseClient, newMemberData: any, context: any) {
    const { targetNodeId, relationType, targetNodeGender } = context;
    const newMemberId = newMemberData.id;
    const newMemberGender = newMemberData.gender; 

    let sourceId = '';
    let targetId = '';
    let finalRelType = '';

    if (relationType === 'FATHER' || relationType === 'MOTHER') {
        sourceId = newMemberId; 
        targetId = targetNodeId; 
        finalRelType = relationType;
    }
    else if (relationType === 'CHILD') {
        sourceId = targetNodeId; 
        targetId = newMemberId;  

        if (targetNodeGender === 'Male') finalRelType = 'FATHER';
        else if (targetNodeGender === 'Female') finalRelType = 'MOTHER';
        else finalRelType = 'PARENT'; 
    }
    else if (relationType === 'PARENT') {
        sourceId = newMemberId;  
        targetId = targetNodeId;

        if (newMemberGender === 'Male') finalRelType = 'FATHER';
        else if (newMemberGender === 'Female') finalRelType = 'MOTHER';
        else finalRelType = 'PARENT';
    }
    else if (relationType === 'SPOUSE') {
        sourceId = targetNodeId; 
        targetId = newMemberId; 
        finalRelType = 'SPOUSE';
    }

    if (sourceId && targetId) {
        if (!finalRelType) finalRelType = 'PARENT';

        const { error } = await supabase.from('relationships').insert({
            member_id: targetId,     
            related_member_id: sourceId, 
            type: finalRelType
        });
        
        if (error) {
            console.error("Failed to create relationship:", error);
            throw error;
        }
    }
}

async function addToVerificationQueue(supabase: SupabaseClient, requester_id: string, action: string, target_id: any, payload: any) {
  const { error } = await supabase.from('verification_requests').insert({
    requester_id: requester_id, action_type: action, target_family_id: target_id || null, payload_data: payload, status: 'PENDING'
  })
  if (error) throw error
  return new Response(JSON.stringify({ success: true, pending: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  })
}