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
    const [communitiesResult, plansResult] = await Promise.all([
      db.from('communities')
        .select('id,name,city,topic,description,visibility,status,created_by,created_at')
        .eq('status', 'active')
        .order('created_at', { ascending: false }),
      db.from('plans')
        .select('id,community_id,title,starts_at,location,description,source_url,status,created_by,created_at')
        .eq('status', 'published')
        .order('starts_at', { ascending: true, nullsFirst: false }),
    ]);
    if (communitiesResult.error) throw communitiesResult.error;
    if (plansResult.error) throw plansResult.error;

    let profile = null;
    let memberships = [];
    let rsvps = [];
    let organizerRequests = [];
    let personalPlans = [];
    if (userId) {
      const [profileResult, membershipsResult, rsvpsResult, requestsResult, personalPlansResult] = await Promise.all([
        db.from('profiles')
          .select('id,display_name,avatar_url,locale,role')
          .eq('id', userId)
          .maybeSingle(),
        db.from('community_members')
          .select('community_id,user_id,role')
          .eq('user_id', userId),
        db.from('rsvps')
          .select('plan_id,user_id,intent')
          .eq('user_id', userId),
        db.from('organizer_requests')
          .select('id,user_id,message,status,created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        db.from('personal_plans')
          .select('id,user_id,title,starts_at,location,description,source_url,created_at')
          .eq('user_id', userId)
          .order('starts_at', { ascending: true, nullsFirst: false }),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (membershipsResult.error) throw membershipsResult.error;
      if (rsvpsResult.error) throw rsvpsResult.error;
      if (requestsResult.error) throw requestsResult.error;
      if (personalPlansResult.error) throw personalPlansResult.error;
      profile = profileResult.data;
      memberships = membershipsResult.data || [];
      rsvps = rsvpsResult.data || [];
      organizerRequests = requestsResult.data || [];
      personalPlans = personalPlansResult.data || [];
      if (!profile) throw new Error('Your MeetUGo profile is not ready. Please try signing in again.');
    }

    const planIds = (plansResult.data || []).map((plan) => plan.id);
    let interestCounts = [];
    if (planIds.length) {
      const { data, error } = await db.rpc('get_plan_interest_counts', { requested_plan_ids: planIds });
      if (error) throw error;
      interestCounts = data || [];
    }

    return {
      profile,
      communities: communitiesResult.data || [],
      memberships,
      plans: plansResult.data || [],
      rsvps,
      organizerRequests,
      personalPlans,
      interestCounts,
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

  async function createPlan(values, userId) {
    const { data, error } = await requireClient().from('plans').insert({
      community_id: values.communityId,
      title: values.title,
      starts_at: values.startsAt || null,
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
      created_by: userId,
    }).select('id,community_id,title,starts_at,location,description,source_url,status,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function createPersonalPlan(values, userId) {
    const { data, error } = await requireClient().from('personal_plans').insert({
      user_id: userId,
      title: values.title,
      starts_at: values.startsAt || null,
      location: values.location,
      description: values.description,
      source_url: values.sourceUrl || null,
    }).select('id,user_id,title,starts_at,location,description,source_url,created_at').single();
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

  async function saveRsvp(planId, userId, intent) {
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
    }, { onConflict: 'plan_id,user_id' });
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

  async function requestOrganizerAccess(message) {
    const { data, error } = await requireClient().rpc('request_organizer_access', {
      request_message: message,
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
    createPlan,
    createPersonalPlan,
    joinCommunity,
    leaveCommunity,
    saveRsvp,
    deletePlan,
    deletePersonalPlan,
    requestOrganizerAccess,
    reviewOrganizerRequest,
    saveLocale,
  });
})();
