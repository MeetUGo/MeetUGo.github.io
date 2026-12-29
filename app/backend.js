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

  function locationCoordinates(values) {
    const rawLatitude = String(values?.latitude ?? '').trim();
    const rawLongitude = String(values?.longitude ?? '').trim();
    if (!rawLatitude || !rawLongitude) return { latitude: null, longitude: null };
    const latitude = Number(rawLatitude);
    const longitude = Number(rawLongitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
      || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return { latitude: null, longitude: null };
    }
    // Treat legacy Null Island values as an unset map pin before they are persisted again.
    if (latitude === 0 && longitude === 0) return { latitude: null, longitude: null };
    return { latitude, longitude };
  }

  function normalizeActivityResult(data) {
    let result = data;
    if (typeof result === 'string') {
      try { result = JSON.parse(result); } catch (_) { result = null; }
    }
    const eventId = String(result?.event_id || '').toLowerCase();
    const eventType = String(result?.event_type || '');
    const outcome = String(result?.outcome || '');
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!result || typeof result !== 'object' || Array.isArray(result)
      || !['plan', 'companion'].includes(eventType)
      || !['created', 'existing', 'updated', 'published'].includes(outcome)
      || !uuidPattern.test(eventId)) {
      throw new Error('The activity service returned an invalid activity reference.');
    }
    return {
      outcome,
      eventType,
      eventId,
      duplicatesMerged: Math.max(0, Number(result.duplicates_merged) || 0),
      duplicatesRestored: Math.max(0, Number(result.duplicates_restored) || 0),
    };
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
    const redirectUrl = new URL(window.location.pathname, window.MeetUGoSiteUrl.appOrigin());
    const currentQuery = new URLSearchParams(window.location.search);
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const friendCode = currentQuery.get('friend_code') || '';
    if (uuidPattern.test(friendCode)) redirectUrl.searchParams.set('friend_code', friendCode);
    const managerInvitationId = currentQuery.get('manager_invite') || '';
    const managerInvitationToken = currentQuery.get('manager_token') || '';
    if (uuidPattern.test(managerInvitationId) && uuidPattern.test(managerInvitationToken)) {
      redirectUrl.searchParams.set('manager_invite', managerInvitationId);
      redirectUrl.searchParams.set('manager_token', managerInvitationToken);
    }
    const socialEventType = currentQuery.get('social_event_type') || '';
    const socialEventId = currentQuery.get('social_event_id') || '';
    if (['plan', 'companion', 'friend'].includes(socialEventType) && uuidPattern.test(socialEventId)) {
      redirectUrl.searchParams.set('social_event_type', socialEventType);
      redirectUrl.searchParams.set('social_event_id', socialEventId);
    }
    const requestedView = currentQuery.get('view');
    if (requestedView === 'manage') {
      const communityId = currentQuery.get('community') || '';
      if (uuidPattern.test(communityId)) {
        redirectUrl.searchParams.set('view', 'manage');
        redirectUrl.searchParams.set('community', communityId);
      }
    } else if (requestedView === 'tools') {
      const activityId = currentQuery.get('activity') || '';
      if (uuidPattern.test(activityId)) {
        redirectUrl.searchParams.set('view', 'tools');
        redirectUrl.searchParams.set('activity', activityId);
      }
    }
    window.MeetUGoShareJoin?.copyTargetToUrl(currentQuery, redirectUrl);
    window.MeetUGoActivityRegistration?.copyTargetToUrl(currentQuery, redirectUrl);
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
    const planFields = 'id,community_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,status,visibility,registration_requires_approval,registration_fields,created_by,created_at';
    const companionPlanFields = 'id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,status,is_platform_collected,created_at';
    // Source URLs are private to signed-in viewers; anonymous requests never fetch them.
    const planColumns = userId ? `${planFields},source_url` : planFields;
    const companionPlanColumns = userId ? `${companionPlanFields},source_url` : companionPlanFields;
    const communityQuery = db.from('communities')
      .select('id,name,city,topic,description,visibility,status,created_by,created_at')
      .order('created_at', { ascending: false });
    const planQuery = db.from('plans')
      .select(planColumns)
      .order('starts_at', { ascending: true, nullsFirst: false });
    if (userId) planQuery.in('status', ['draft', 'published']);
    else planQuery.eq('status', 'published');
    const [communitiesResult, plansResult, companionPlansResult] = await Promise.all([
      communityQuery,
      planQuery,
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
    let companionRsvps = [];
    let activityRegistrations = [];
    let organizerRequests = [];
    let personalPlans = [];
    let friendPlans = [];
    let friendPlanInvitees = [];
    let friendPlanRsvps = [];
    let friends = [];
    let myCompanionPlanIds = [];
    let managerInvitations = [];
    if (userId) {
      const [profileResult, membershipsResult, companionRsvpsResult, activityRegistrationsResult, requestsResult, personalPlansResult, companionPlanIdsResult, friendPlansResult, friendPlanInviteesResult, friendPlanRsvpsResult, friendsResult, managerInvitationsResult] = await Promise.all([
        db.from('profiles')
          .select('id,display_name,avatar_url,locale,role')
          .eq('id', userId)
          .maybeSingle(),
        db.from('community_members')
          .select('community_id,user_id,role')
          .eq('user_id', userId),
        db.from('companion_rsvps')
          .select('plan_id,user_id,intent,companion_visible')
          .eq('user_id', userId),
        db.rpc('get_my_activity_registrations'),
        db.from('organizer_requests')
          .select('id,user_id,message,community_idea,planned_activities,organizing_experience,community_guidelines,status,created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        db.from('personal_plans')
          .select('id,user_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,source_url,companion_visible,created_at')
          .eq('user_id', userId)
          .order('starts_at', { ascending: true, nullsFirst: false }),
        db.rpc('get_my_companion_plan_ids'),
        db.from('friend_plans')
          .select('id,owner_user_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,created_at')
          .order('starts_at', { ascending: true }),
        db.from('friend_plan_invitees').select('plan_id,invitee_user_id'),
        db.from('friend_plan_rsvps').select('plan_id,user_id,response'),
        db.rpc('get_my_friends'),
        db.rpc('get_manager_invitations'),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (membershipsResult.error) throw membershipsResult.error;
      if (companionRsvpsResult.error) throw companionRsvpsResult.error;
      if (activityRegistrationsResult.error) throw activityRegistrationsResult.error;
      if (requestsResult.error) throw requestsResult.error;
      if (personalPlansResult.error) throw personalPlansResult.error;
      if (companionPlanIdsResult.error) throw companionPlanIdsResult.error;
      if (friendPlansResult.error) throw friendPlansResult.error;
      if (friendPlanInviteesResult.error) throw friendPlanInviteesResult.error;
      if (friendPlanRsvpsResult.error) throw friendPlanRsvpsResult.error;
      if (friendsResult.error) throw friendsResult.error;
      const invitationRpcNotInstalled = managerInvitationsResult.error
        && ['PGRST202', '42883'].includes(String(managerInvitationsResult.error.code || ''));
      if (managerInvitationsResult.error && !invitationRpcNotInstalled) throw managerInvitationsResult.error;
      const rawManagerInvitations = invitationRpcNotInstalled ? [] : managerInvitationsResult.data;
      if (Array.isArray(rawManagerInvitations)) managerInvitations = rawManagerInvitations;
      else if (typeof rawManagerInvitations === 'string') {
        try {
          const parsedInvitations = JSON.parse(rawManagerInvitations);
          if (!Array.isArray(parsedInvitations)) throw new Error('Manager invitations are not a list.');
          managerInvitations = parsedInvitations;
        } catch (error) {
          throw new Error('Manager invitations could not be parsed.', { cause: error });
        }
      } else if (rawManagerInvitations && typeof rawManagerInvitations === 'object') {
        managerInvitations = [rawManagerInvitations];
      }
      profile = profileResult.data;
      memberships = membershipsResult.data || [];
      companionRsvps = companionRsvpsResult.data || [];
      const rawActivityRegistrations = activityRegistrationsResult.data;
      if (Array.isArray(rawActivityRegistrations)) activityRegistrations = rawActivityRegistrations;
      else if (typeof rawActivityRegistrations === 'string') {
        try {
          const parsedRegistrations = JSON.parse(rawActivityRegistrations);
          if (!Array.isArray(parsedRegistrations)) throw new Error('Activity registrations are not a list.');
          activityRegistrations = parsedRegistrations;
        } catch (error) {
          throw new Error('Activity registrations could not be parsed.', { cause: error });
        }
      } else if (rawActivityRegistrations == null) activityRegistrations = [];
      else throw new Error('Activity registrations could not be parsed.');
      organizerRequests = requestsResult.data || [];
      personalPlans = personalPlansResult.data || [];
      friendPlans = friendPlansResult.data || [];
      friendPlanInvitees = friendPlanInviteesResult.data || [];
      friendPlanRsvps = friendPlanRsvpsResult.data || [];
      friends = friendsResult.data || [];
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
      companionRsvps,
      activityRegistrations,
      organizerRequests,
      personalPlans,
      friendPlans,
      friendPlanInvitees,
      friendPlanRsvps,
      friends,
      myCompanionPlanIds,
      managerInvitations,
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
      ends_at: values.endsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      ...locationCoordinates(values),
      description: values.description,
      source_url: values.sourceUrl || null,
      visibility: values.visibility || 'public',
      registration_requires_approval: values.requiresRegistrationApproval === true,
      registration_fields: Array.isArray(values.registrationFields) ? values.registrationFields : [],
      created_by: userId,
    }).select('id,community_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,source_url,status,visibility,registration_requires_approval,registration_fields,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function updatePlan(planId, values) {
    const updates = {
      title: values.title,
      starts_at: values.startsAt || null,
      ends_at: values.endsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      ...locationCoordinates(values),
      description: values.description,
      source_url: values.sourceUrl || null,
      visibility: values.visibility || 'public',
      registration_requires_approval: values.requiresRegistrationApproval === true,
      registration_fields: Array.isArray(values.registrationFields) ? values.registrationFields : [],
    };
    if (Object.prototype.hasOwnProperty.call(values, 'communityId')) updates.community_id = values.communityId;
    const { data, error } = await requireClient().from('plans').update(updates).eq('id', planId)
      .select('id,community_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,source_url,status,visibility,registration_requires_approval,registration_fields,created_by,created_at').single();
    if (error) throw error;
    return data;
  }

  async function setActivityPublicationStatus(planId, status) {
    const { data, error } = await requireClient().rpc('set_activity_publication_status', {
      target_plan_id: planId,
      requested_status: status,
    });
    if (error) throw error;
    return normalizeActivityResult(data);
  }

  async function getActivityShareLink(planId, { rotate = false } = {}) {
    const { data, error } = await requireClient().rpc(
      rotate ? 'rotate_activity_share_link' : 'get_or_create_activity_share_link',
      { target_plan_id: planId },
    );
    if (error) throw error;
    const token = String(data || '').toLowerCase();
    if (!window.MeetUGoActivityRegistration?.UUID_PATTERN.test(token)) {
      throw new Error('The private activity link could not be created.');
    }
    const shareUrl = new URL('/share.html', window.MeetUGoSiteUrl.appOrigin());
    shareUrl.searchParams.set('type', 'activity');
    shareUrl.searchParams.set('id', String(planId).toLowerCase());
    shareUrl.searchParams.set('token', token);
    return shareUrl.toString();
  }

  async function createPersonalPlan(values, userId) {
    const { data, error } = await requireClient().from('personal_plans').insert({
      user_id: userId,
      title: values.title,
      starts_at: values.startsAt || null,
      ends_at: values.endsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      ...locationCoordinates(values),
      description: values.description,
      source_url: values.sourceUrl || null,
      companion_visible: values.companionVisible !== false,
    }).select('id,user_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,source_url,companion_visible,created_at').single();
    if (error) throw error;
    return data;
  }

  async function updatePersonalPlan(planId, values) {
    const { data, error } = await requireClient().from('personal_plans').update({
      title: values.title,
      starts_at: values.startsAt || null,
      ends_at: values.endsAt || null,
      time_zone: values.timeZone || 'UTC',
      location: values.location,
      ...locationCoordinates(values),
      description: values.description,
      source_url: values.sourceUrl || null,
      companion_visible: values.companionVisible !== false,
    }).eq('id', planId)
      .select('id,user_id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,source_url,companion_visible,created_at').single();
    if (error) throw error;
    return data;
  }

  async function createCompanionPlan(values) {
    const { latitude, longitude } = locationCoordinates(values);
    const { data, error } = await requireClient().rpc('create_companion_activity', {
      p_title: values.title,
      p_starts_at: values.startsAt || null,
      p_ends_at: values.endsAt || null,
      p_time_zone: values.timeZone || 'UTC',
      p_location: values.location,
      p_latitude: latitude,
      p_longitude: longitude,
      p_description: values.description,
      p_source_url: values.sourceUrl || null,
      p_creator_companion_visible: values.companionVisible !== false,
    });
    if (error) throw error;
    return normalizeActivityResult(data);
  }

  async function updateCompanionPlan(planId, values) {
    const { latitude, longitude } = locationCoordinates(values);
    const { data, error } = await requireClient().rpc('update_companion_activity', {
      target_plan_id: planId,
      p_title: values.title,
      p_starts_at: values.startsAt || null,
      p_ends_at: values.endsAt || null,
      p_time_zone: values.timeZone || 'UTC',
      p_location: values.location,
      p_latitude: latitude,
      p_longitude: longitude,
      p_description: values.description,
      p_source_url: values.sourceUrl || null,
    });
    if (error) throw error;
    return normalizeActivityResult(data);
  }

  async function createFriendPlan(values) {
    const coordinates = locationCoordinates(values);
    const { data, error } = await requireClient().rpc('create_friend_plan', {
      p_title: values.title,
      p_starts_at: values.startsAt,
      p_ends_at: values.endsAt || null,
      p_time_zone: values.timeZone || 'UTC',
      p_location: values.location || '',
      p_latitude: coordinates.latitude,
      p_longitude: coordinates.longitude,
      p_description: values.description || '',
      p_invitee_ids: values.inviteeIds || [],
    });
    if (error) throw error;
    return data;
  }

  async function updateFriendPlan(planId, values) {
    const coordinates = locationCoordinates(values);
    const { error } = await requireClient().rpc('update_friend_plan', {
      p_plan_id: planId,
      p_title: values.title,
      p_starts_at: values.startsAt,
      p_ends_at: values.endsAt || null,
      p_time_zone: values.timeZone || 'UTC',
      p_location: values.location || '',
      p_latitude: coordinates.latitude,
      p_longitude: coordinates.longitude,
      p_description: values.description || '',
      p_invitee_ids: values.inviteeIds || [],
    });
    if (error) throw error;
  }

  async function deleteFriendPlan(planId) {
    const { error } = await requireClient().rpc('delete_friend_plan', { p_plan_id: planId });
    if (error) throw error;
  }

  async function respondToFriendPlan(planId, response) {
    const { error } = await requireClient().rpc('respond_to_friend_plan', {
      p_plan_id: planId,
      p_response: response,
    });
    if (error) throw error;
  }

  async function getMyFriends() {
    const { data, error } = await requireClient().rpc('get_my_friends');
    if (error) throw error;
    return data || [];
  }

  async function getMyFriendQrCode() {
    const { data, error } = await requireClient().rpc('get_my_friend_qr_code');
    if (error) throw error;
    return data;
  }

  async function lookupFriendQrCode(code) {
    const { data, error } = await requireClient().rpc('lookup_friend_qr_code', { p_code: code });
    if (error) throw error;
    return (data || [])[0] || null;
  }

  async function getMyMeetupOptions() {
    const { data, error } = await requireClient().rpc('get_my_meetup_options');
    if (error) throw error;
    return data || [];
  }

  async function getQrMeetupOptions(code) {
    const { data, error } = await requireClient().rpc('get_qr_meetup_options', { p_code: code });
    if (error) throw error;
    return data || [];
  }

  async function connectFriendByCode(code, eventType = null, eventId = null) {
    const { data, error } = await requireClient().rpc('connect_friend_by_code', {
      p_code: code,
      p_event_type: eventType,
      p_event_id: eventId,
    });
    if (error) throw error;
    return (data || [])[0] || null;
  }

  async function recordSocialActivityCheckin(code, eventType, eventId) {
    const { data, error } = await requireClient().rpc('record_social_activity_checkin', {
      p_code: code,
      p_event_type: eventType,
      p_event_id: eventId,
    });
    if (error) throw error;
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
      } catch (_) {
        throw new Error('Social check-in could not be parsed.');
      }
    }
    return null;
  }

  async function recordGuestFriendScan(code, displayName, email, consent) {
    const { data, error } = await requireClient().rpc('record_guest_friend_scan', {
      p_code: code,
      p_display_name: displayName,
      p_email: email,
      p_consent: Boolean(consent),
    });
    if (error) throw error;
    return (data || [])[0] || null;
  }

  async function requestGuestFriendInvite(email, displayName, friendCode, locale = 'en') {
    const redirectUrl = new URL('/connect.html', window.MeetUGoSiteUrl.appOrigin());
    redirectUrl.searchParams.set('friend', friendCode);
    const { data, error } = await requireClient().auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        data: { display_name: displayName, locale },
        emailRedirectTo: redirectUrl.toString(),
      },
    });
    if (error) throw error;
    return data;
  }

  async function claimGuestFriendContacts() {
    const { data, error } = await requireClient().rpc('claim_guest_friend_contacts');
    if (error) throw error;
    return Number(data || 0);
  }

  async function loadFriendHub() {
    const [qrResult, friendsResult, requestsResult, contactsResult, encountersResult] = await Promise.all([
      requireClient().rpc('get_my_friend_qr_code'),
      requireClient().rpc('get_my_friends'),
      requireClient().rpc('get_my_friend_requests'),
      requireClient().rpc('get_my_guest_friend_contacts'),
      requireClient().rpc('get_my_friend_encounters'),
    ]);
    for (const result of [qrResult, friendsResult, requestsResult, contactsResult, encountersResult]) {
      if (result.error) throw result.error;
    }
    return {
      qrCode: qrResult.data,
      friends: friendsResult.data || [],
      requests: requestsResult.data || [],
      guestContacts: contactsResult.data || [],
      encounters: encountersResult.data || [],

    };
  }

  async function reviewFriendRequest(requestId, decision) {
    const { error } = await requireClient().rpc('review_friend_request', {
      p_request_id: requestId,
      p_decision: decision,
    });
    if (error) throw error;
  }

  async function resolveFriendEncounter(encounterId, decision) {
    const { error } = await requireClient().rpc('resolve_friend_encounter', {
      p_encounter_id: encounterId,
      p_decision: decision,
    });
    if (error) throw error;
  }

  async function deleteGuestFriendContact(contactId) {
    const { error } = await requireClient().rpc('delete_my_guest_friend_contact', { p_contact_id: contactId });
    if (error) throw error;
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
    await window.MeetUGoRsvpWrites.saveOwnedRsvp(
      requireClient(), 'rsvps', planId, userId, intent, companionVisible,
    );
  }

  async function saveCompanionRsvp(planId, userId, intent, companionVisible = true) {
    await window.MeetUGoRsvpWrites.saveOwnedRsvp(
      requireClient(), 'companion_rsvps', planId, userId, intent, companionVisible,
    );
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

  async function createManagerInvitation(values) {
    const { data, error } = await requireClient().rpc('create_manager_invitation', {
      p_scope_type: values.scopeType,
      p_community_id: values.communityId || null,
      p_plan_id: values.planId || null,
      p_invitee_email: values.inviteeEmail || null,
      p_delegate_community_id: values.delegateCommunityId || null,
      p_permissions: values.permissions || [],
      p_token: values.token,
    });
    if (error) throw error;
    return data;
  }

  async function acceptManagerInvitation(invitationId, token) {
    const { data, error } = await requireClient().rpc('accept_manager_invitation', {
      p_invitation_id: invitationId,
      p_token: token,
    });
    if (error) throw error;
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
      } catch (_) {
        throw new Error('The manager invitation response could not be parsed.');
      }
    }
    return null;
  }

  async function revokeManagerInvitation(invitationId) {
    const { error } = await requireClient().rpc('revoke_manager_invitation', {
      p_invitation_id: invitationId,
    });
    if (error) throw error;
  }

  async function getCommunityManagerRoster(communityId) {
    const { data, error } = await requireClient().rpc('get_community_manager_roster', {
      target_community_id: communityId,
    });
    if (error) throw error;
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      } catch (_) { /* Fall through to the unexpected-shape error. */ }
    }
    throw new Error('The community manager roster response was invalid.');
  }

  async function removeCommunityMember(communityId, userId) {
    const { error } = await requireClient().from('community_members')
      .delete()
      .eq('community_id', communityId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  async function getActivityRegistrationContext(planId, shareToken = '') {
    const { data, error } = await requireClient().rpc('get_activity_registration_context', {
      target_plan_id: planId,
      p_share_token: shareToken || null,
    });
    if (error) throw error;
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      } catch (_) { /* Fall through to the unexpected-shape error. */ }
    }
    throw new Error('The activity registration context was invalid.');
  }

  async function submitActivityRegistration(planId, shareToken, answers) {
    const { data, error } = await requireClient().rpc('submit_activity_registration', {
      target_plan_id: planId,
      p_share_token: shareToken || null,
      p_answers: answers,
    });
    if (error) throw error;
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      } catch (_) { /* Fall through to the unexpected-shape error. */ }
    }
    throw new Error('The activity registration response was invalid.');
  }

  async function getActivityRegistrations(planId) {
    const { data, error } = await requireClient().rpc('get_activity_registrations', {
      target_plan_id: planId,
    });
    if (error) throw error;
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      } catch (_) { /* Fall through to the unexpected-shape error. */ }
    }
    throw new Error('The activity registrations response was invalid.');
  }

  async function reviewActivityRegistration(planId, userId, decision) {
    const { error } = await requireClient().rpc('review_activity_registration', {
      target_plan_id: planId,
      target_user_id: userId,
      requested_decision: decision,
    });
    if (error) throw error;
  }

  async function loadToolMarketplace(userId, communityIds = []) {
    if (!userId) throw new Error('Authentication required');
    const db = requireClient();
    const installationQuery = communityIds.length
      ? db.from('community_tool_installations')
        .select('community_id,tool_id,installed_by,installed_at')
        .in('community_id', communityIds)
      : Promise.resolve({ data: [], error: null });
    const [toolsResult, developerResult, applicationsResult, installationsResult, developerToolsResult, toolApplicationsResult] = await Promise.all([
      db.from('marketplace_tools')
        .select('id,slug,name,summary,category,tool_kind,pricing_model,price_amount,currency,publisher_name,is_platform,status')
        .eq('status', 'published')
        .order('created_at', { ascending: false }),
      db.from('developer_profiles')
        .select('user_id,display_name,bio,website_url,status,applied_at,reviewed_at')
        .eq('user_id', userId)
        .maybeSingle(),
      db.from('developer_profiles')
        .select('user_id,display_name,bio,website_url,status,applied_at,reviewed_at')
        .eq('status', 'pending')
        .order('applied_at', { ascending: true })
        .limit(100),
      installationQuery,
      db.from('marketplace_tools')
        .select('id,slug,name,summary,category,tool_kind,pricing_model,price_amount,currency,publisher_name,status,created_at')
        .eq('publisher_user_id', userId)
        .order('created_at', { ascending: false }),
      db.from('marketplace_tools')
        .select('id,slug,name,summary,category,tool_kind,pricing_model,price_amount,currency,publisher_name,publisher_user_id,status,created_at')
        .eq('status', 'pending_review')
        .order('created_at', { ascending: true })
        .limit(100),
    ]);
    for (const result of [toolsResult, developerResult, applicationsResult, installationsResult, developerToolsResult, toolApplicationsResult]) {
      if (result.error) throw result.error;
    }
    return {
      tools: toolsResult.data || [],
      developerProfile: developerResult.data || null,
      developerApplications: applicationsResult.data || [],
      installations: installationsResult.data || [],
      developerTools: developerToolsResult.data || [],
      toolApplications: toolApplicationsResult.data || [],
    };
  }

  async function applyForDeveloperAccount(values) {
    const { data, error } = await requireClient().rpc('apply_for_developer_account', {
      p_display_name: values.displayName,
      p_bio: values.bio,
      p_website_url: values.websiteUrl,
    });
    if (error) throw error;
    return data;
  }

  async function reviewDeveloperApplication(userId, decision) {
    const { error } = await requireClient().rpc('review_developer_application', {
      p_user_id: userId,
      p_decision: decision,
    });
    if (error) throw error;
  }

  async function submitMarketplaceTool(values) {
    const { data, error } = await requireClient().rpc('submit_marketplace_tool', {
      p_slug: values.slug,
      p_name: values.name,
      p_summary: values.summary,
      p_category: values.category,
      p_pricing_model: values.pricingModel,
      p_price_amount: values.priceAmount,
      p_currency: values.currency,
    });
    if (error) throw error;
    return data;
  }

  async function reviewMarketplaceTool(toolId, decision) {
    const { error } = await requireClient().rpc('review_marketplace_tool', {
      p_tool_id: toolId,
      p_decision: decision,
    });
    if (error) throw error;
  }

  async function installMarketplaceTool(toolId, communityId) {
    const { error } = await requireClient().rpc('install_marketplace_tool', {
      p_tool_id: toolId,
      p_community_id: communityId,
    });
    if (error) throw error;
  }

  async function getActivityPolls(planId) {
    const { data, error } = await requireClient().rpc('get_activity_polls', { p_plan_id: planId });
    if (error) throw error;
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        throw new Error('Poll results could not be parsed.');
      }
    }
    return [];
  }

  async function createActivityPoll(values) {
    const { data, error } = await requireClient().rpc('create_activity_poll', {
      p_plan_id: values.planId,
      p_title: values.title,
      p_description: values.description,
      p_poll_type: values.pollType,
      p_max_choices: values.maxChoices,
      p_closes_at: values.closesAt,
      p_options: values.options,
    });
    if (error) throw error;
    return data;
  }

  async function submitActivityVote(pollId, optionIds) {
    const { error } = await requireClient().rpc('submit_activity_vote', {
      p_poll_id: pollId,
      p_option_ids: optionIds,
    });
    if (error) throw error;
  }

  async function closeActivityPoll(pollId) {
    const { error } = await requireClient().rpc('close_activity_poll', { p_poll_id: pollId });
    if (error) throw error;
  }

  async function getActivityCheckinStatus(planId) {
    const { data, error } = await requireClient().rpc('get_activity_checkin_status', { p_plan_id: planId });
    if (error) throw error;
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
      } catch (_) {
        throw new Error('Check-in status could not be parsed.');
      }
    }
    return null;
  }

  async function openActivityCheckin(planId) {
    const { error } = await requireClient().rpc('open_activity_checkin', { p_plan_id: planId });
    if (error) throw error;
  }

  async function closeActivityCheckin(planId) {
    const { error } = await requireClient().rpc('close_activity_checkin', { p_plan_id: planId });
    if (error) throw error;
  }

  async function checkInActivityAttendee(planId, participantCode) {
    const { data, error } = await requireClient().rpc('check_in_activity_attendee', {
      p_plan_id: planId,
      p_participant_code: participantCode,
    });
    if (error) throw error;
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
      } catch (_) {
        throw new Error('Attendee check-in could not be parsed.');
      }
    }
    return null;
  }

  async function removeActivityCheckin(planId, userId) {
    const { error } = await requireClient().rpc('remove_activity_checkin', {
      p_plan_id: planId,
      p_user_id: userId,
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
    setActivityPublicationStatus,
    getActivityShareLink,
    createPersonalPlan,
    updatePersonalPlan,
    createCompanionPlan,
    updateCompanionPlan,
    createFriendPlan,
    updateFriendPlan,
    deleteFriendPlan,
    respondToFriendPlan,
    getMyFriends,
    getMyFriendQrCode,
    lookupFriendQrCode,
    getMyMeetupOptions,
    getQrMeetupOptions,
    connectFriendByCode,
    recordSocialActivityCheckin,
    recordGuestFriendScan,
    requestGuestFriendInvite,
    claimGuestFriendContacts,
    loadFriendHub,
    reviewFriendRequest,
    resolveFriendEncounter,
    deleteGuestFriendContact,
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
    createManagerInvitation,
    acceptManagerInvitation,
    revokeManagerInvitation,
    getCommunityManagerRoster,
    removeCommunityMember,
    getActivityRegistrationContext,
    submitActivityRegistration,
    getActivityRegistrations,
    reviewActivityRegistration,
    loadToolMarketplace,
    applyForDeveloperAccount,
    reviewDeveloperApplication,
    submitMarketplaceTool,
    reviewMarketplaceTool,
    installMarketplaceTool,
    getActivityPolls,
    createActivityPoll,
    submitActivityVote,
    closeActivityPoll,
    getActivityCheckinStatus,
    openActivityCheckin,
    closeActivityCheckin,
    checkInActivityAttendee,
    removeActivityCheckin,
    saveLocale,
  });
})();
