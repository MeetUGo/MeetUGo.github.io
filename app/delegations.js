(() => {
  const COMMUNITY_PERMISSIONS = Object.freeze([
    'edit_community',
    'manage_members',
    'manage_activities',
    'view_rsvps',
    'manage_tools',
    'manage_polls',
    'manage_checkin',
  ]);
  const ACTIVITY_PERMISSIONS = Object.freeze([
    'edit_activity',
    'view_rsvps',
    'manage_polls',
    'manage_checkin',
  ]);
  const ACTIVITY_ACCESS_PERMISSIONS = Object.freeze([
    'edit_activity',
    'view_rsvps',
    'manage_polls',
    'manage_checkin',
  ]);
  const PERMISSION_LABEL_KEYS = Object.freeze({
    edit_community: 'delegationEditCommunity',
    manage_members: 'delegationManageMembers',
    manage_activities: 'delegationManageActivities',
    view_rsvps: 'delegationViewRsvps',
    manage_tools: 'delegationManageTools',
    manage_polls: 'delegationManagePolls',
    manage_checkin: 'delegationManageCheckin',
    edit_activity: 'delegationEditActivity',
  });

  function normalizePermissions(permissions, scope = 'community') {
    const allowed = new Set(scope === 'activity' ? ACTIVITY_PERMISSIONS : COMMUNITY_PERMISSIONS);
    return [...new Set((Array.isArray(permissions) ? permissions : [])
      .filter((permission) => typeof permission === 'string' && allowed.has(permission)))];
  }

  function allowsCommunity({ fullManager = false, permissions = [] } = {}, requiredPermission) {
    if (fullManager === true) return true;
    return normalizePermissions(permissions, 'community').includes(requiredPermission);
  }

  function communityPermissionsForStatus(permissions, status) {
    const normalized = normalizePermissions(permissions, 'community');
    if (status === 'active') return normalized;
    if (status === 'pending' || status === 'declined') {
      return normalized.filter((permission) => permission === 'edit_community');
    }
    return [];
  }

  function allowsActivity({ fullCommunityManager = false, communityPermissions = [], activityPermissions = [] } = {}, requiredPermission) {
    if (fullCommunityManager === true) return true;
    const community = normalizePermissions(communityPermissions, 'community');
    const activity = normalizePermissions(activityPermissions, 'activity');
    if (requiredPermission === 'edit_activity' && community.includes('manage_activities')) return true;
    return community.includes(requiredPermission) || activity.includes(requiredPermission);
  }

  function hasCommunityManagerAccess({ fullManager = false, permissions = [] } = {}) {
    if (fullManager === true) return true;
    return normalizePermissions(permissions, 'community').length > 0;
  }

  function activityAccess({ fullCommunityManager = false, communityPermissions = [], activityPermissions = [], joined = false } = {}) {
    const access = {
      canEdit: allowsActivity({ fullCommunityManager, communityPermissions, activityPermissions }, 'edit_activity'),
      canViewRsvps: allowsActivity({ fullCommunityManager, communityPermissions, activityPermissions }, 'view_rsvps'),
      canManagePolls: allowsActivity({ fullCommunityManager, communityPermissions, activityPermissions }, 'manage_polls'),
      canManageCheckin: allowsActivity({ fullCommunityManager, communityPermissions, activityPermissions }, 'manage_checkin'),
    };
    access.canViewPolls = joined === true || access.canManagePolls;
    access.canViewCheckin = joined === true || access.canManageCheckin;
    access.managerAccess = access.canEdit || access.canViewRsvps || access.canManagePolls || access.canManageCheckin;
    return Object.freeze(access);
  }

  const api = Object.freeze({
    COMMUNITY_PERMISSIONS,
    ACTIVITY_PERMISSIONS,
    ACTIVITY_ACCESS_PERMISSIONS,
    PERMISSION_LABEL_KEYS,
    normalizePermissions,
    allowsCommunity,
    communityPermissionsForStatus,
    allowsActivity,
    hasCommunityManagerAccess,
    activityAccess,
  });
  if (typeof window !== 'undefined') window.MeetUGoDelegations = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
