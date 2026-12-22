(() => {
  const config = window.MeetUGoSupabaseConfig || {};
  const sdkUrl = 'https://esm.sh/@supabase/supabase-js@2.120.1?bundle';
  let client = null;
  let available = false;
  let initPromise = null;

  function requireClient() {
    if (!client || !available) throw new Error('The MeetUGo account service is unavailable.');
    return client;
  }

  async function initialize() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (!config.url || !config.publishableKey || !window.fetch) return false;
      try {
        const sdk = await import(sdkUrl);
        if (typeof sdk.createClient !== 'function') return false;
        client = sdk.createClient(config.url, config.publishableKey, {
          auth: {
            autoRefreshToken: true,
            detectSessionInUrl: true,
            persistSession: true,
            flowType: 'pkce',
          },
        });
        available = true;
        return true;
      } catch (error) {
        console.warn('MeetUGo account SDK could not be loaded.', error);
        return false;
      }
    })();
    return initPromise;
  }

  async function getSession() {
    const { data, error } = await requireClient().auth.getSession();
    if (error) throw error;
    return data.session;
  }

  function authRedirectUrl(flow) {
    const redirectUrl = new URL(window.location.pathname, window.location.origin);
    redirectUrl.searchParams.set('auth_flow', flow);
    return redirectUrl.toString();
  }

  function onAuthStateChange(callback) {
    return requireClient().auth.onAuthStateChange(callback);
  }

  async function signUp({ email, password, displayName, locale }) {
    const { data, error } = await requireClient().auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, locale },
        emailRedirectTo: authRedirectUrl('email-confirmation'),
      },
    });
    if (error) throw error;
    return data;
  }

  async function signIn({ email, password }) {
    const { data, error } = await requireClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const { error } = await requireClient().auth.signOut();
    if (error) throw error;
  }

  async function sendPasswordReset(email) {
    const { error } = await requireClient().auth.resetPasswordForEmail(email, {
      redirectTo: authRedirectUrl('password-recovery'),
    });
    if (error) throw error;
  }

  async function resendConfirmation(email) {
    const { error } = await requireClient().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: authRedirectUrl('email-confirmation') },
    });
    if (error) throw error;
  }

  async function updatePassword(password) {
    const { data, error } = await requireClient().auth.updateUser({ password });
    if (error) throw error;
    return data;
  }

  async function loadWorkspace(userId = null) {
    const db = requireClient();
    const planFields = 'id,community_id,title,starts_at,time_zone,location,description,status,created_by,created_at';
    const companionPlanFields = 'id,title,starts_at,time_zone,location,description,status,created_at';
    // Source URLs are private to signed-in viewers; anonymous requests never fetch them.
    const planColumns = userId ? `${planFields},source_url` : planFields;
    const companionPlanColumns = userId ? `${companionPlanFields},source_url` : companionPlanFields;
    const [communitiesResult, plansResult, companionPlansResult] = await Promise.all([
      db.from('communities')
        .select('id,name,city,topic,description,visibility,status,created_by,created_at')
        .order('created_at', { ascending: false }),
      db.from('plans')
        .select(planColumns)
        .eq('status', 'published')
        .order('starts_at', { ascending: true, nullsFirst: false }),
      db.from('companion_plans')
        .select(companionPlanColumns)
        .eq('status', 'published')
        .order('starts_at', { ascending: true, nullsFirst: false }),
    ]);
    if (communitiesResult.error) throw communitiesResult.error;
    if (plansResult.error) throw plansResult.error;
    if (companionPlansResult.error) throw companionPlansResult.error;

    let profile = null;
    let memberships = [];
    let rsvps = [];
    let companionRsvps = [];
    let organizerRequests = [];
    let personalPlans = [];
    let myCompanionPlanIds = [];
    if (userId) {
      const [profileResult, membershipsResult, rsvpsResult, companionRsvpsResult, requestsResult, personalPlansResult, companionPlanIdsResult] = await Promise.all([
        db.from('profiles')
          .select('id,display_name,avatar_url,locale,role')
          .eq('id', userId)
          .maybeSingle(),
        db.from('community_members')
          .select('community_id,user_id,role')
          .eq('user_id', userId),
        db.from('rsvps')
          .select('plan_id,user_id,intent,companion_visible')
          .eq('user_id', userId),
        db.from('companion_rsvps')
          .select('plan_id,user_id,intent,companion_visible')
          .eq('user_id', userId),
        db.from('organizer_requests')
          .select('id,user_id,message,community_idea,planned_activities,organizing_experience,community_guidelines,status,created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        db.from('personal_plans')
          .select('id,user_id,title,starts_at,time_zone,location,description,source_url,companion_visible,created_at')
          .eq('user_id', userId)
          .order('starts_at', { ascending: true, nullsFirst: false }),
        db.rpc('get_my_companion_plan_ids'),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (membershipsResult.error) throw membershipsResult.error;
      if (rsvpsResult.error) throw rsvpsResult.error;
      if (companionRsvpsResult.error) throw companionRsvpsResult.error;
      if (requestsResult.error) throw requestsResult.error;
      if (personalPlansResult.error) throw personalPlansResult.error;
      if (companionPlanIdsResult.error) throw companionPlanIdsResult.error;
      profile = profileResult.data;
      memberships = membershipsResult.data || [];
      rsvps = rsvpsResult.data || [];
      companionRsvps = companionRsvpsResult.data || [];
      organizerRequests = requestsResult.data || [];
      personalPlans = personalPlansResult.data || [];
      myCompanionPlanIds = (companionPlanIdsResult.data || []).map((item) => item.plan_id);
      if (!profile) throw new Error('Your MeetUGo profile is not ready. Please try signing in again.');
    }

    const planIds = (plansResult.data || []).map((plan) => plan.id);
    const companionPlanIds = (companionPlansResult.data || []).map((plan) => plan.id);
    let interestCounts = [];
    let companions = [];
    if (planIds.length || companionPlanIds.length) {
      const countPromise = db.rpc('get_public_event_interest_counts', {
        requested_plan_ids: planIds,
        requested_companion_plan_ids: companionPlanIds,
      });
      const companionPromise = userId
        ? db.rpc('get_public_event_companions', {
          requested_plan_ids: planIds,
          requested_companion_plan_ids: companionPlanIds,
        })
        : Promise.resolve({ data: [], error: null });
      const [countsResult, companionsResult] = await Promise.all([countPromise, companionPromise]);
      if (countsResult.error) throw countsResult.error;
      if (companionsResult.error) throw companionsResult.error;
      interestCounts = countsResult.data || [];
      companions = companionsResult.data || [];
    }

    return {
      profile,
      communities: communitiesResult.data || [],
      memberships,
      plans: plansResult.data || [],
      companionPlans: companionPlansResult.data || [],
      rsvps,
      companionRsvps,
      organizerRequests,
      personalPlans,
      myCompanionPlanIds,
      interestCounts,
      companions,
    };
  }

  async function createCommunity(values, userId) {
    const { data, error } = await requireClient().from('communities').insert({
      name: values.name,
      city: values.city,
      topic: values.topic,
      description: values.description,
      visibility: 'public',
      created_by: userId,
    }).select('id,name,city,topic,description,visibility,status,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function updateCommunity(communityId, values) {
    const { data, error } = await requireClient().from('communities').update({
      name: values.name,
      city: values.city,
      topic: values.topic,
      description: values.description,
    }).eq('id', communityId)
      .select('id,name,city,topic,description,visibility,status,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function createPlan(values, userId) {
    const { data, error } = await requireClient().from('plans').insert({
      community_id: values.communityId,
      title: values.title,
      starts_at: values.startsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
      created_by: userId,
    }).select('id,community_id,title,starts_at,time_zone,location,description,source_url,status,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function updatePlan(planId, values) {
    const updates = {
      title: values.title,
      starts_at: values.startsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
    };
    if (Object.prototype.hasOwnProperty.call(values, 'communityId')) updates.community_id = values.communityId;
    const { data, error } = await requireClient().from('plans').update(updates).eq('id', planId)
      .select('id,community_id,title,starts_at,time_zone,location,description,source_url,status,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function createPersonalPlan(values, userId) {
    const { data, error } = await requireClient().from('personal_plans').insert({
      user_id: userId,
      title: values.title,
      starts_at: values.startsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
      companion_visible: values.companionVisible !== false,
    }).select('id,user_id,title,starts_at,time_zone,location,description,source_url,companion_visible,created_at').single();
    if (error) throw error;
    return data;
  }

  async function updatePersonalPlan(planId, values) {
    const { data, error } = await requireClient().from('personal_plans').update({
      title: values.title,
      starts_at: values.startsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
      companion_visible: values.companionVisible !== false,
    }).eq('id', planId)
      .select('id,user_id,title,starts_at,time_zone,location,description,source_url,companion_visible,created_at').single();
    if (error) throw error;
    return data;
  }

  async function createCompanionPlan(values, userId) {
    const { data, error } = await requireClient().from('companion_plans').insert({
      created_by: userId,
      title: values.title,
      starts_at: values.startsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
      creator_companion_visible: values.companionVisible !== false,
    }).select('id,title,starts_at,time_zone,location,description,source_url,status,created_at').single();
    if (error) throw error;
    return data;
  }

  async function updateCompanionPlan(planId, values) {
    const { data, error } = await requireClient().from('companion_plans').update({
      title: values.title,
      starts_at: values.startsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
    }).eq('id', planId)
      .select('id,title,starts_at,time_zone,location,description,source_url,status,created_at').single();
    if (error) throw error;
    return data;
  }

  async function joinCommunity(communityId, userId) {
    const { error } = await requireClient().from('community_members').insert({
      community_id: communityId,
      user_id: userId,
    });
    if (error) throw error;
  }

  async function leaveCommunity(communityId, userId) {
    const { error } = await requireClient().from('community_members')
      .delete()
      .eq('community_id', communityId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  async function saveRsvp(planId, userId, intent, companionVisible = true) {
    const db = requireClient();
    if (!intent) {
      const { error } = await db.from('rsvps').delete()
        .eq('plan_id', planId)
        .eq('user_id', userId);
      if (error) throw error;
      return;
    }
    const { error } = await db.from('rsvps').upsert({
      plan_id: planId,
      user_id: userId,
      intent,
      companion_visible: companionVisible,
    }, { onConflict: 'plan_id,user_id' });
    if (error) throw error;
  }

  async function saveCompanionRsvp(planId, userId, intent, companionVisible = true) {
    const db = requireClient();
    if (!intent) {
      const { error } = await db.from('companion_rsvps').delete()
        .eq('plan_id', planId)
        .eq('user_id', userId);
      if (error) throw error;
      return;
    }
    const { error } = await db.from('companion_rsvps').upsert({
      plan_id: planId,
      user_id: userId,
      intent,
      companion_visible: companionVisible,
    }, { onConflict: 'plan_id,user_id' });
    if (error) throw error;
  }

  async function setPlanCompanionVisibility(planId, userId, visible) {
    const { error } = await requireClient().from('rsvps')
      .update({ companion_visible: Boolean(visible) })
      .eq('plan_id', planId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  async function setCompanionRsvpVisibility(planId, userId, visible) {
    const { error } = await requireClient().from('companion_rsvps')
      .update({ companion_visible: Boolean(visible) })
      .eq('plan_id', planId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  async function setPersonalPlanCompanionVisibility(planId, visible) {
    const { error } = await requireClient().from('personal_plans')
      .update({ companion_visible: Boolean(visible) })
      .eq('id', planId);
    if (error) throw error;
  }

  async function deletePlan(planId) {
    const { error } = await requireClient().from('plans').delete().eq('id', planId);
    if (error) throw error;
  }

  async function deletePersonalPlan(planId) {
    const { error } = await requireClient().from('personal_plans').delete().eq('id', planId);
    if (error) throw error;
  }

  async function deleteCompanionPlan(planId) {
    const { error } = await requireClient().from('companion_plans').delete().eq('id', planId);
    if (error) throw error;
  }

  async function requestOrganizerAccess(values) {
    const { data, error } = await requireClient().rpc('request_organizer_access', {
      p_community_idea: values.communityIdea,
      p_planned_activities: values.plannedActivities,
      p_organizing_experience: values.organizingExperience,
      p_community_guidelines: values.communityGuidelines,
    });
    if (error) throw error;
    return data;
  }

  async function reviewOrganizerRequest(requestId, decision) {
    const { error } = await requireClient().rpc('review_organizer_request', {
      request_id: requestId,
      decision,
    });
    if (error) throw error;
  }

  async function reviewCommunity(communityId, decision) {
    const { error } = await requireClient().rpc('review_community', {
      target_community_id: communityId,
      decision,
    });
    if (error) throw error;
  }

  async function saveLocale(userId, locale) {
    const { error } = await requireClient().from('profiles')
      .update({ locale })
      .eq('id', userId);
    if (error) throw error;
  }

  window.MeetUGoBackend = Object.freeze({
    initialize,
    get available() { return available; },
    getSession,
    onAuthStateChange,
    signUp,
    signIn,
    signOut,
    sendPasswordReset,
    resendConfirmation,
    updatePassword,
    loadWorkspace,
    createCommunity,
    updateCommunity,
    createPlan,
    updatePlan,
    createPersonalPlan,
    updatePersonalPlan,
    createCompanionPlan,
    updateCompanionPlan,
    joinCommunity,
    leaveCommunity,
    saveRsvp,
    saveCompanionRsvp,
    setPlanCompanionVisibility,
    setCompanionRsvpVisibility,
    setPersonalPlanCompanionVisibility,
    deletePlan,
    deletePersonalPlan,
    deleteCompanionPlan,
    requestOrganizerAccess,
    reviewOrganizerRequest,
    reviewCommunity,
    saveLocale,
  });
})();
