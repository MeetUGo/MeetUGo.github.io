(() => {
  const STORAGE_KEY = 'meetugo.alpha.0_1';
  const NOTICE_KEY = 'meetugo.alpha.notice.dismissed';
  const i18n = window.MeetUGoI18n;
  const accountCopy = window.MeetUGoAccountCopy || {};
  const backend = window.MeetUGoBackend;
  const shareJoin = window.MeetUGoShareJoin;
  const activityRegistration = window.MeetUGoActivityRegistration;
  const planDetail = window.MeetUGoPlanDetail || {};
  const communityAccess = window.MeetUGoCommunityAccess;
  const delegationAccess = window.MeetUGoDelegations;
  const planEditor = window.MeetUGoPlanEditor;
  const friendPlanListing = window.MeetUGoFriendPlanListing;
  const organizerTools = window.MeetUGoOrganizerTools;
  const eventLinks = window.MeetUGoEventLinks || { normalizeEventUrl: () => null };
  const timeZones = window.MeetUGoTimeZones;
  const planTimes = window.MeetUGoPlanTimes;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const copy = {
    en: {
      appTitle: 'MeetUGo Alpha — Community plans',
      metaDescription: 'MeetUGo Alpha — Find a plan in your community and make it easier to go together.',
      skipLink: 'Skip to main content', brandHome: 'MeetUGo home', mainNavigation: 'Main navigation',
      navPlans: 'Plans', navCommunities: 'Communities', navFriends: 'Friends', navManageCommunities: 'Manage', navToolStore: 'Tools', navProgress: 'Build log', languageLabel: 'Language',
      eventVotingAction: 'Vote', eventCheckinAction: 'Check in', eventRsvpsAction: 'Registrations',
      createPlan: 'Create a plan', editPlan: 'Edit', editPlanLabel: 'Edit {title}', editPlanTitle: 'Edit plan',
      eventDialogEditCopy: 'Update the details below to change this existing plan.', savePlanChanges: 'Save changes',
      privatePlanUpdatedToast: 'Private plan updated.', companionPlanUpdatedToast: 'Companion activity updated.',
      communityPlanUpdatedToast: 'Community activity updated.', localPlanUpdatedToast: 'Plan updated on this device.',
      currentCommunityUnavailable: 'Current community (kept as-is)',
      myScheduleTitle: 'My schedule', discoverActivitiesTitle: 'Discover activities',
      planDetailKicker: 'PLAN DETAILS', planDetailBack: 'Back to plans', planDetailAddress: 'Address or meeting point',
      planDetailPinnedLocation: 'Pinned map location', planDetailMap: 'Map', planDetailOpenMap: 'Open in OpenStreetMap',
      planDetailMapCredit: '© OpenStreetMap contributors.', planDetailNoMap: 'No saved map pin is available for this plan.',
      planDetailLoading: 'Loading this plan…', planDetailUnavailableTitle: 'Plan unavailable',
      planDetailUnavailableCopy: 'This plan may have been removed or you may not have access to it.',
      planDetailOpenLabel: 'View plan details for {title}',
      myScheduleEyebrow: 'YOUR SCHEDULE', discoverActivitiesEyebrow: 'OPEN ACTIVITIES', filterByPeriod: 'Filter activities by time',
      upcomingFilterLabel: 'Upcoming', pastFilterLabel: 'Past',
      myScheduleEmptyTitle: 'Your schedule is clear', myScheduleEmptyCopy: 'Plans you create and activities you join will appear here.',
      discoverEmptyTitle: 'No activities in this time range', discoverEmptyCopy: 'Try the other time range or check back later.',
      sampleReadOnly: 'Sample preview · interactions are disabled', sampleReadOnlyShort: 'Preview only',
      alphaNoticeLead: 'Alpha preview:',
      alphaNotice: 'MeetUGo is an early Alpha. Use test data and avoid entering sensitive personal information; ticket purchases stay on the original platform.',
      dismissNotice: 'Dismiss notice', heroKicker: 'Good plans are better together',
      heroTitleFirst: 'Turn “I’m interested”', heroTitleSecond: 'into “let’s go together.”',
      heroDescription: 'Bring an event link from a ticketing site, organize who wants to go with your community, and keep ticket purchases on the original platform.',
      friendsPromoEyebrow: 'MAKE PLANS WITH PEOPLE YOU KNOW', friendsPromoTitle: 'Bring your friends into the plan.',
      friendsPromoCopy: 'Send QR friend requests, approve new connections, and create plans for selected friends.', friendsPromoAction: 'Explore friends',
      productDirectionLabel: 'MeetUGo product direction', productOriginTitle: 'THE IDEA BEHIND MEETUGO',
      productOriginLine1: 'Not more events,', productOriginLine2: 'more people to go with.', projectAbout: 'About MeetUGo',
      summaryLabel: 'My summary', publicSummaryLabel: 'Activity overview', upcomingPlans: 'Upcoming plans', publicUpcomingPlans: 'Upcoming public plans',
      upcomingSoon: 'Coming up', publicUpcomingFoot: 'Public plans only',
      myCommunities: 'My communities', communitiesTotalLabel: 'Communities', publicCommunitiesFoot: 'Public catalog',
      joinedCount: 'Joined', myIntentions: 'My responses', responsesTotalLabel: 'Responses',
      localResponses: 'On this device', publicResponsesFoot: 'Across upcoming public activities',
      recentPlans: 'Upcoming plans', addPlan: 'Add a plan', filterPlans: 'Filter plans',
      filterAll: 'All plans', filterMine: 'My responses', filterByCommunity: 'Filter by community', allCommunities: 'All communities',
      calloutKicker: 'GOOD PLANS START IN A CIRCLE', calloutTitle: 'A good plan starts with a community.',
      calloutCopy: 'Find people who share your interests, then decide what to do together.', exploreCommunities: 'Explore communities',
      communitiesTitleFirst: 'Find your people,', communitiesTitleSecond: 'then make a plan.',
      communitiesDescription: 'Explore approved public communities. Organizers can manage each community in the separate Manage workspace.',
      createCommunity: 'Create a community', communityFootnote: 'Public memberships sync to your signed-in account. Individual responses stay private; community managers can share scoped invitations by link.',
      organizerToolsEyebrow: 'ORGANIZER TOOLS', communityManagementTitle: 'Manage your communities',
      communityDirectoryTitle: 'Explore communities',
      communityManagerDescription: 'This workspace is separate from your personal schedule and community discovery. Open a community to manage its details and activities.',
      communityManagementCopy: 'Create communities, track their review status, and manage activities after approval.',
      communityManagementSummary: '{managed} managed · {pending} awaiting review · {active} approved · {declined} not approved',
      communityManagerOpenPage: 'Manage community', communityManagerBack: 'All managed communities',
      communityManagerEmptyTitle: 'No communities to manage yet',
      communityManagerEmptyCopy: 'Create your first community. It stays private until approved.',
      communityManagerPendingNotice: 'This community is waiting for review. It is not public or joinable yet; activities are unavailable until approval.',
      communityManagerDeclinedNotice: 'This community was not approved. Edit its details and save to submit it for review again.',
      communityManagerActivitiesTitle: 'Community activities',
      communityManagerActivityEmpty: 'No activities have been published to this community yet.',
      communityManagerActivityCount: '{count} activities', communityManagerNotFound: 'That community is not available in your manager workspace.',
      communityDelegationTitle: 'Manager access',
      communityDelegationCopy: 'Invite a person and choose exactly what they can manage. MeetUGo does not email invitations; copy and share the link privately.',
      delegationInviteCommunity: 'Invite a community manager', delegationInviteActivity: 'Invite an activity co-manager',
      delegationCommunityDialogTitle: 'Invite a community manager', delegationActivityDialogTitle: 'Invite an activity co-manager',
      delegationCommunityDialogCopy: 'Grant only the selected permissions across this community. The invite does not change the person’s account role.',
      delegationActivityDialogCopy: 'Grant only the selected permissions for this activity. A manager of an invited community must accept the link.',
      delegationTargetType: 'Invite a person or another community', delegationTargetPerson: 'Person by email', delegationTargetCommunity: 'Another community',
      delegationInviteeEmail: 'Invitee email', delegationInviteeEmailHint: 'They must accept while signed in with this verified email.',
      delegationCommunityLabel: 'Community to invite', delegationPermissionsHeading: 'Choose permissions',
      delegationEditCommunity: 'Edit community details', delegationManageMembers: 'View the roster and remove regular members',
      delegationManageActivities: 'Create, edit, and delete community activities', delegationViewRsvps: 'View registration answers',
      delegationManageTools: 'Install free community tools', delegationManagePolls: 'Create and close activity polls',
      delegationManageCheckin: 'Open check-in and manage the attendance roster', delegationEditActivity: 'Edit or delete this activity',
      delegationDeliveryNote: 'MeetUGo does not send manager-invitation emails. Copy this one-time link and share it privately; it expires in 30 days.',
      delegationTargetCommunityNote: 'A manager of the selected community must open this link while signed in to accept.',
      delegationNoPermissionSelected: 'Choose at least one permission.', delegationCreateInvite: 'Create invitation link',
      delegationInviteLinkLabel: 'One-time invitation link', delegationCopyInvite: 'Copy link',
      delegationInviteLinkReady: 'Invitation created. Copy the link and send it privately; the invited account must use the matching verified email.',
      delegationCopySuccess: 'Invitation link copied.', delegationCopyFailed: 'Could not copy the link. Select and copy it manually.',
      delegationChooseCommunity: 'Choose a community', delegationInviteEmailInvalid: 'Enter a valid invitee email address.',
      delegationCreatingInvite: 'Creating the invitation…', delegationInviteCreated: 'Invitation link created. Copy it and share it privately.',
      delegationInviteExpires: 'expires {date}',
      delegationInvitationsTitle: 'Invitations for this community or activity', delegationNoInvitations: 'No invitations yet.',
      delegationInviteStatusPending: 'Waiting for acceptance', delegationInviteStatusActive: 'Accepted',
      delegationInviteStatusExpired: 'Expired', delegationInviteStatusRevoked: 'Revoked',
      delegationRevoke: 'Revoke access', delegationInviteRevoked: 'Manager access revoked.',
      delegationInviteAccepted: 'Invitation accepted. Your access is limited to the selected permissions.',
      delegationInviteInvalid: 'This manager invitation is invalid, expired, or was revoked.',
      delegationInviteSignIn: 'Sign in or create an account to accept this invitation.',
      delegationInviteWrongAccount: 'Use the invited verified email, or ask a manager of the target community to accept the link.',
      delegationInviteDuplicate: 'An invitation for this recipient and scope is already pending or active.',
      delegationInviteCreateFailed: 'The invitation could not be created. Check your permissions and try again.',
      delegationRevokeConfirm: 'Revoke this invitation and its access now?',
      delegationRosterTitle: 'Community members', delegationRosterCopy: 'Only regular members can be removed. Organizer accounts keep their existing role.',
      delegationLoadRoster: 'Load member roster', delegationRosterLoading: 'Loading members…', delegationRosterEmpty: 'This community has no members yet.',
      delegationRosterFailed: 'The member roster could not be loaded. Check your permission and try again.',
      delegationRemoveMember: 'Remove member', delegationRemoveMemberConfirm: 'Remove {name} from this community?',
      delegationMemberRemoved: 'Member removed from the community.',
      delegationMemberJoined: 'Joined {date}',
      communityStatusPending: 'Pending review', communityStatusActive: 'Approved', communityStatusDeclined: 'Not approved', communityStatusArchived: 'Archived',
      editCommunity: 'Edit details', editCommunityTitle: 'Edit community',
      communityEditReviewNotice: 'Changes to an approved community will be reviewed before they appear publicly.',
      saveCommunityChanges: 'Save changes', createCommunityActivity: 'Add an activity',
      communityUpdatedToast: 'Community details saved.', communityResubmittedToast: 'Changes submitted for review. The community will be public again after approval.',
      communityPendingActivity: 'Your community must be approved before you can publish community activities.',
      adminCommunityRequestsTitle: 'Community submissions', adminNoCommunityRequests: 'There are no communities waiting for review.',
      communityReviewSaved: 'Community review updated.',
      footerProjectIntro: 'MeetUGo project overview ↗', footerDisclaimer: 'Alpha 0.2 · Sample content is illustrative; shared features are in early testing', footerProgress: 'View the build log', footerTelegramContact: 'Find me on Telegram', footerTelegramAlt: 'Telegram QR code for @TG_021UP',
      eventDialogKicker: 'MAKE A PLAN', eventDialogTitle: 'Create a plan', closeDialog: 'Close dialog',
      eventDialogCopy: 'Choose a private plan, an activity to find companions, or a community activity.',
      planTypeLegend: 'Plan type', personalPlanOptionTitle: 'Private plan',
      personalPlanOptionCopy: 'Never publicly listed. If linked to an event, matching companions can see this entry unless you turn sharing off.',
      friendPlanOptionTitle: 'Friends-only plan',
      friendPlanOptionCopy: 'Only friends you select can view and RSVP. No public activity or share link.',
      companionPlanOptionTitle: 'Find companions',
      companionPlanOptionCopy: 'Create an activity for anyone interested in the same event. No organizer role is needed.',
      communityActivityOptionTitle: 'Community activity',
      communityActivityOptionCopy: 'Shared with the selected community. Organizer access is required.',
      activityVisibilityLegend: 'Who can see this activity?', activityVisibilityPublic: 'Public', activityVisibilityPublicHint: 'Anyone can discover and view it.',
      activityVisibilityMembers: 'Community members', activityVisibilityMembersHint: 'Only members and activity managers can view it.',
      activityVisibilityLink: 'Anyone with the private link', activityVisibilityLinkHint: 'It is not listed; link holders can view and register with an account.',
      activityRequireApproval: 'Review registrations before approving attendees',
      registrationFieldsLegend: 'Additional registration questions', registrationFieldsCopy: 'Your account display name is included automatically. Add up to 20 activity-specific questions.',
      registrationAddField: 'Add a question', registrationFieldLabel: 'Question label', registrationFieldType: 'Answer type',
      registrationFieldText: 'Short answer', registrationFieldEmail: 'Email', registrationFieldSelect: 'Choose one', registrationFieldCheckbox: 'Confirmation checkbox',
      registrationFieldRequired: 'Required', registrationFieldChoose: 'Choose an answer', registrationFieldOptions: 'Choices · one per line', registrationFieldOptionsPlaceholder: 'Add at least two choices, one per line', registrationFieldRemove: 'Remove question',
      registrationFieldMaxReached: 'You can add up to 20 questions.', registrationFieldsInvalid: 'Check each question label and add at least two different choices for every multiple-choice question.',
      activitySaveDraft: 'Save draft', activityPublish: 'Publish activity', activityUnpublish: 'Move to draft',
      activityUnpublishConfirm: 'Move this activity back to draft? It will disappear from the public list and registration will close.',
      activityDraftTag: 'Draft · managers only', activityDraftNotice: 'Only activity managers can view this draft.',
      activityPublishedToast: 'Activity published.', activityDraftToast: 'Activity saved as a draft.',
      activityDuplicateReplacedToast: 'Published with your details; the earlier listing is preserved and hidden as a duplicate.',
      existingActivityFoundToast: 'This activity is already on MeetUGo. We opened it so you can participate or find companions.',
      existingActivityUnavailableToast: 'This activity is already listed, but it is not available to open right now.',
      activityRegistrationOpen: 'Registration is open.', activityRegistrationPending: 'Your registration is awaiting organizer review.',
      activityRegistrationApproved: 'You are registered for this activity.', activityRegistrationRejected: 'Your registration was not approved.',
      activityRegisterAction: 'Register', activityUpdateRegistrationAction: 'Update registration', activityUpdateApplicationAction: 'Update application',
      activityRegistrationKicker: 'ACTIVITY REGISTRATION', activityRegistrationDialogTitle: 'Register for this activity',
      activityRegistrationRequiresAccount: 'Sign in or create a MeetUGo account to submit your registration.',
      activityRegistrationDialogCopy: 'Submit your details to the activity organizer. Your account display name is included automatically.',
      activityRegistrationProfileLabel: 'Registering as {name}', activityRegistrationNoQuestions: 'No additional questions are required.',
      activityRegistrationApprovalNotice: 'The organizer must approve your registration before it is confirmed.',
      activityRegistrationSubmit: 'Submit registration', activityRegistrationSending: 'Submitting…',
      activityRegistrationPendingToast: 'Registration submitted and waiting for organizer review.',
      activityRegistrationApprovedToast: 'Registration confirmed.', activityRegistrationUnavailable: 'This activity is no longer available for registration.',
      activityRegistrationLoadFailed: 'The registration form could not be loaded. Check the link and try again.',
      activityRegistrationValidation: 'Please check the required fields and answers.',
      activityShareLinkButton: 'Copy private link', activityShareLinkCopied: 'Private activity link copied.',
      activityShareLinkFailed: 'Could not copy the private link. Open the share page and copy its address.',
      activityShareLinkManualCopy: 'Copy this private activity link:',
      activityShareLinkRotate: 'Regenerate private link', activityShareLinkRotateConfirm: 'Regenerate this link? Anyone with the current link will lose access.',
      activityShareLinkRotated: 'Private link regenerated; the previous link no longer works.',
      personalPlanSaveButton: 'Save private plan', friendPlanSaveButton: 'Save friends-only plan', companionPlanPublishButton: 'Find companions', communityActivityPublishButton: 'Save activity',
      friendPlanTag: 'Friends-only plan', friendPlanJoin: 'I’m going', friendPlanDecline: 'Can’t make it',
      friendPlanGoingStatus: 'You’re going to this friends-only plan.', friendPlanInvitedStatus: 'You’re invited; your RSVP is pending.', friendPlanOwnerStatus: 'You created this friends-only plan.',
      friendPlanInviteesSummary: 'Invitee responses', friendPlanInviteeGoing: 'Going', friendPlanInviteeNotGoing: 'Can’t make it', friendPlanInviteePending: 'No response yet',
      friendPlanCreatedToast: 'Friends-only plan shared with your selected friends.', friendPlanUpdatedToast: 'Friends-only plan updated.',
      friendPlanDeletedToast: 'Friends-only plan deleted.', friendPlanJoinedToast: 'Your RSVP was saved.', friendPlanDeclinedToast: 'Your response was saved.',
      friendPlanNeedsFriends: 'Add friends first, then choose who can view this private plan.', friendPlanInviteRequired: 'Select at least one friend to create this plan.',
      friendPlanMaxInvitees: 'You can invite up to 50 friends.',
      friendPlanFootnote: 'Only the friends you select can view this plan. It is separate from public activities and has no public share page.',
      friendInviteLabel: 'Choose friends who can view this plan', friendInviteHint: 'Only people you have added as friends can be selected. You can invite up to 50 friends.',
      noFriendsForPlan: 'No friends yet. Add a friend first.',
      companionPlanTag: 'Member activity', platformCollectedTag: 'Platform-collected',
      companionPlanCreatedToast: 'Your activity is now open for people to find companions.',
      companionPlanDeletedToast: 'Your companion activity was removed.',
      privatePlanTag: 'Private plan', privatePlanVisibleToYou: 'Only you can see this plan in your plans list.',
      companionVisibilityLabel: 'Let companions see my profile and this entry',
      companionVisibilityHint: 'When on, people who also want to attend can see your display name and this specific plan. Public visitors see only the activity and totals.',
      privateLinkPrivacyNote: 'A private plan never publishes an event by itself. Its link contributes anonymously only when a public activity uses the same event link.',
      companionVisibilityHidden: 'Your interest still counts, but other participants cannot see your profile or this entry.',
      companionVisibilitySaved: 'Your sharing setting was updated.', companionListHeading: 'People who also want to go',
      companionListEmpty: 'Other participants appear here only when they choose to share their details.',
      planRequiresAccount: 'Sign in to create a plan. Your plans will be saved to your account.',
      activityNeedsOrganizer: 'Publishing a community activity requires organizer access.',
      activityNeedsManagedCommunity: 'You need a community you manage before publishing an activity.',
      privatePlanCreatedToast: 'Private plan saved to your account.', privatePlanDeletedToast: 'Private plan deleted.',
      eventFormPrivateFootnote: 'This plan is never publicly listed. If it has a matching event link, interested participants can see only this entry when sharing is on; otherwise your interest contributes anonymously.',
      eventFormCompanionFootnote: 'This member activity is public. People who also want to attend can see your profile only when you choose to share it.',
      eventFormActivityFootnote: 'This activity is shared with the selected community. Participant details are shown only to other interested people who chose to share.',
      eventLinkLabel: 'Event page or ticket link (optional)', eventLinkPlaceholder: 'Paste an event page URL', readEventLink: 'Read details',
      eventLinkHint: 'Paste a Luma, Eventbrite, KKTIX, Accupass or other event link. We fill details visible in the URL; “Read details” tries public page metadata for selected platforms via a direct browser request. MeetUGo does not proxy page requests, and the source may block access. Tickets stay there.',
      eventLinkReading: 'Checking public event details…',
      eventLinkDetected: 'Recognized {provider}. Filled details visible in the URL; select “Read details” to try the public page.',
      eventLinkDetectedUnknown: 'Link added. We filled what we could infer from the URL; public-page reading is only available for selected platforms.',
      eventLinkImported: 'Imported available details from {provider}. Please review them below; tickets stay on {provider}.',
      eventLinkPartial: 'Recognized {provider}. The page limits browser access, so we filled what the link reveals. Please review what is missing.',
      eventLinkUnsupported: 'The link stays with this draft. Page import is not supported for {provider} yet; we filled what the URL reveals.',
      eventLinkInvalid: 'Enter a valid event link beginning with http:// or https://.',
      eventLinkReadFailed: 'Could not read the event page. The link stays in this draft; please add only what is missing.',
      eventLinkSource: 'View event and tickets on {provider}', eventLinkSourceGeneric: 'View event and tickets on original site',
      eventLinkRequiresAccount: 'Sign in to view the official event and registration link.',
      registrationReminderKicker: 'BEFORE YOU GO', registrationReminderTitle: 'Remember to register on the official event page',
      registrationReminderCopy: 'Your MeetUGo response records interest in going together; it is not an event registration or ticket purchase. Complete registration on the organizer’s official event page.',
      registrationReminderLink: 'Open the event page on {provider}', registrationReminderDismiss: 'Back to MeetUGo',
      planName: 'Plan name', planNamePlaceholder: 'For example: Saturday bookshop visit', communityLabel: 'Community', dateTimeLabel: 'Start date and time', endDateTimeLabel: 'End date and time (optional)',
      endTimeHint: 'Leave blank to end the plan 2 hours after its start.', eventStartRequired: 'Please enter a start date and time.', eventEndBeforeStart: 'The end time must be later than the start time.',
      timeZoneLabel: 'Time zone', timeZoneHint: 'Times in this plan use the selected zone. The default is estimated from your network IP by ipapi.co, which receives your IP; VPN or mobile routing can affect it. If unavailable, this device’s zone is used. You can change it.',
      networkTimeZoneChecking: 'Estimating your time zone from your network…',
      networkTimeZoneApplied: 'Network estimate: {zone}. You can change it manually.',
      networkTimeZonePreserved: 'Detected {zone}, but kept your current choice because you already chose a zone or entered a time.',
      networkTimeZoneFallback: 'Could not estimate your network time zone; using this device’s setting ({zone}).',
      networkTimeZoneManual: 'Your manual time-zone choice is kept.',
      invalidTimeInZone: 'That local time does not exist in the selected time zone because of a clock change. Choose another time.',
      dateTbd: 'Date not listed', dateTbdShort: 'TBD',
      locationLabel: 'Location or meeting point', locationPlaceholder: 'For example: District 1; meeting point to be confirmed',
      locationSearchLabel: 'Find a place or choose a map pin', locationSearchPlaceholder: 'Search a place or address', locationSearchButton: 'Search',
      locationMapHint: 'Search a place, choose a result, or tap the map to drop a pin. Use arrow keys to pan, +/− to zoom, and Enter to pin the center.',
      locationMapLabel: 'Map location picker', mapZoomIn: 'Zoom in', mapZoomOut: 'Zoom out',
      locationMapPrivacy: 'Map tiles and place searches are provided by OpenStreetMap contributors. Avoid searching for sensitive private locations.',
      mapSearchMinLength: 'Enter at least 3 characters to search.', mapSearching: 'Searching OpenStreetMap…',
      mapNoResults: 'No places found. Try another search or place a pin on the map.', mapNoUsableResults: 'No usable places found.',
      mapChooseResult: 'Choose a result to set the pin.', mapSearchUnavailable: 'Place search is unavailable. You can still pan the map and place a pin.',
      mapPinSelected: 'Pin selected at {latitude}, {longitude}.',
      sharePlan: 'Share public page', shareCopied: 'Public plan link copied.', shareCopyFailed: 'Could not copy the link. Open the share page and copy its address.',
      openMapLocation: 'Open map location',
      descriptionLabel: 'More details', eventDescriptionPlaceholder: 'What would you like to do? Anything to bring?',
      cancel: 'Cancel', eventFormFootnote: 'Signed-in organizers publish shared plans; demo plans stay in this browser.',
      communityDialogKicker: 'START A CIRCLE', communityDialogTitle: 'Create a community',
      communityDialogCopy: 'Create a small circle to explore who you might like to make plans with.',
      communityNameLabel: 'Community name', communityNamePlaceholder: 'For example: Saigon weekend walkers', cityLabel: 'City',
      topicLabel: 'Topic', topicPlaceholder: 'For example: outdoors, design', communityDescriptionLabel: 'About this community',
      communityDescriptionPlaceholder: 'Briefly describe what members might do together.',
      communityFormFootnote: 'Organizers share public communities; this form stays local in demo mode.',
      eventCountOne: 'plan', eventCountMany: 'plans',
      communityCount: '{joined} joined · {discover} to explore', sampleTag: 'Sample', createdTag: 'Your plan',
      intentGoingStatus: 'You’re interested, but attendance isn’t confirmed', intentTogetherStatus: 'You are looking for company', intentTogetherJoinedStatus: 'You joined the group', intentEmptyStatus: 'No response yet',
      intentGoingButton: 'Interested, not confirmed', intentGoingSelected: '✓ Interested', intentTogetherButton: 'Looking for company', intentTogetherJoinButton: 'Join the group', intentTogetherSelected: '✓ Looking', intentTogetherJoinedSelected: '✓ Joined',
      deleteEvent: 'Delete', deleteEventLabel: 'Delete {title}', unclassified: 'Uncategorized community',
      locationTbd: 'Location to be confirmed', eventEmptyMineTitle: 'You have not responded to a plan yet',
      eventEmptyMineCopy: 'Choose “Interested, not confirmed” or “Looking for company” on a plan that interests you.',
      eventEmptyTitle: 'No upcoming plans here yet', eventEmptyCopy: 'Start a small plan and invite people in your community.',
      firstPlan: 'Create the first plan', sampleCommunityFallback: 'Interest community', communityDescriptionFallback: 'Add a short introduction so people know what this community might do together.',
      sampleCommunity: 'Sample community', localCreated: 'Created on this device', joinedButton: '✓ Joined', joinButton: 'Join community',
      storageUnavailable: 'Your browser could not save the data. Check available storage or privacy settings.',
      goingToast: 'Your interest was saved; attendance is not confirmed.', togetherToast: 'You are now looking for company.', togetherJoinedToast: 'You joined the group.',
      responseRemovedToast: 'Your response has been removed.',
      communityJoinedToast: 'You joined “{name}”.', communityLeftToast: 'You left “{name}”.',
      planRemovedToast: 'The plan was removed from this device.', joinBeforePlanToast: 'Join or create a community before adding a plan.',
      joinCommunityToRespond: 'Join “{name}” in Communities before responding to its plans.',
      futureDateToast: 'Choose a date and time in the future.', planCreatedToast: 'Plan created. It is stored only on this device.',
      communityCreatedToast: '“{name}” was created.', defaultCity: 'Ho Chi Minh City',
      demoDesignName: 'Saigon Coffee & Design', demoDesignCity: 'Ho Chi Minh City', demoDesignTopic: 'Coffee · Design',
      demoDesignDescription: 'Share favorite cafés, exhibitions, and fresh ideas around the city.',
      demoOutdoorsName: 'Easy Weekend Outdoors', demoOutdoorsCity: 'Ho Chi Minh City', demoOutdoorsTopic: 'Walks · Outdoors',
      demoOutdoorsDescription: 'Unhurried walks, short trips nearby, and relaxed outdoor plans.',
      demoReadingName: 'The City’s Reading Corner', demoReadingCity: 'Ho Chi Minh City', demoReadingTopic: 'Books · Culture',
      demoReadingDescription: 'Swap a recent favorite and meet new people who love to read.',
      demoEvent1Title: 'A slow coffee: let’s try a new café', demoEvent1Location: 'Thao Dien · Meeting point to be confirmed',
      demoEvent1Description: 'Pick a café that is new to everyone, enjoy a coffee, and catch up.',
      demoEvent2Title: 'Riverside walk and sunset', demoEvent2Location: 'Riverside path, District 2',
      demoEvent2Description: 'An easy stroll with no special gear needed. We can reschedule if it rains.',
      demoEvent3Title: 'Browse a weekend design market', demoEvent3Location: 'District 1 · Market entrance',
      demoEvent3Description: 'See what local creators are making; stay for as long as you like.',
    },
    zh: {
      appTitle: 'MeetUGo Alpha — 社群同行計畫',
      metaDescription: 'MeetUGo Alpha — 在信任的社群裡找到計畫，約人一起出發。',
      skipLink: '跳到主要內容', brandHome: 'MeetUGo 首頁', mainNavigation: '主要導覽',
      navPlans: '行程', navCommunities: '社群', navFriends: '好友', navManageCommunities: '管理', navToolStore: '工具市集', navProgress: '開發進度', languageLabel: '語言',
      eventVotingAction: '投票', eventCheckinAction: '簽到', eventRsvpsAction: '報名名單',
      createPlan: '建立計畫', editPlan: '編輯', editPlanLabel: '編輯「{title}」', editPlanTitle: '編輯行程',
      eventDialogEditCopy: '修改下方內容，變更會直接更新這筆既有行程。', savePlanChanges: '儲存變更',
      privatePlanUpdatedToast: '私人行程已更新。', companionPlanUpdatedToast: '揪伴活動已更新。',
      communityPlanUpdatedToast: '社群活動已更新。', localPlanUpdatedToast: '本機行程已更新。',
      currentCommunityUnavailable: '目前社群（保留原設定）',
      myScheduleTitle: '我的行程', discoverActivitiesTitle: '發現活動',
      planDetailKicker: '行程詳情', planDetailBack: '返回行程', planDetailAddress: '地址或集合地點',
      planDetailPinnedLocation: '地圖標記位置', planDetailMap: '地圖', planDetailOpenMap: '在 OpenStreetMap 開啟',
      planDetailMapCredit: '© OpenStreetMap 貢獻者。', planDetailNoMap: '這筆行程尚未儲存地圖標記。',
      planDetailLoading: '正在載入行程…', planDetailUnavailableTitle: '無法查看此行程',
      planDetailUnavailableCopy: '行程可能已刪除，或你目前沒有查看權限。',
      planDetailOpenLabel: '查看「{title}」行程詳情',
      myScheduleEyebrow: '我的行程', discoverActivitiesEyebrow: '公開活動', filterByPeriod: '依活動時間篩選',
      upcomingFilterLabel: '即將到來', pastFilterLabel: '過去行程',
      myScheduleEmptyTitle: '目前還沒有你的行程', myScheduleEmptyCopy: '你建立或加入的活動會顯示在這裡。可先探索活動，或新增計畫。',
      discoverEmptyTitle: '這個時段沒有活動', discoverEmptyCopy: '可以切換時間範圍，或稍後再來看看。',
      sampleReadOnly: '示範預覽・無法互動', sampleReadOnlyShort: '僅供預覽',
      alphaNoticeLead: 'Alpha 試用版：',
      alphaNotice: 'MeetUGo 仍在 Alpha 測試。請只用測試資料，勿輸入敏感個資；購票仍在原票務平台完成。',
      dismissNotice: '收起提醒', heroKicker: '社群裡的計畫，不必一個人去',
      heroTitleFirst: '把「有興趣」', heroTitleSecond: '變成「一起出發」。',
      heroDescription: '貼上既有活動或票務連結，在社群裡約同行、整理意願；購票仍回到原平台完成。',
      friendsPromoEyebrow: '和認識的人一起出發', friendsPromoTitle: '把好友也邀進行程。',
      friendsPromoCopy: '掃描 QR Code 送出邀請、審核新的好友連結，並建立只分享給指定好友的行程。', friendsPromoAction: '前往好友功能',
      productDirectionLabel: 'MeetUGo 產品方向', productOriginTitle: 'MEETUGO 的起點',
      productOriginLine1: '不是更多活動，', productOriginLine2: '而是有人陪你去。', projectAbout: '認識 MeetUGo',
      summaryLabel: '我的摘要', publicSummaryLabel: '活動總覽', upcomingPlans: '接下來的計畫', publicUpcomingPlans: '即將到來的公開行程',
      upcomingSoon: '即將到來', publicUpcomingFoot: '僅統計公開行程',
      myCommunities: '我的社群', communitiesTotalLabel: '社群', publicCommunitiesFoot: '公開社群總數',
      joinedCount: '已加入', myIntentions: '我的回應', responsesTotalLabel: '回應',
      localResponses: '這台裝置上的回應', publicResponsesFoot: '即將到來的公開活動回應總數',
      recentPlans: '最近的計畫', addPlan: '新增計畫', filterPlans: '篩選計畫',
      filterAll: '全部計畫', filterMine: '我有回應', filterByCommunity: '依社群篩選', allCommunities: '所有社群',
      calloutKicker: '好的計畫，從一個社群開始', calloutTitle: '好的計畫，從一個社群開始。',
      calloutCopy: '加入興趣相投的人，再一起決定下一個行程。', exploreCommunities: '探索社群',
      communitiesTitleFirst: '先找到同好，', communitiesTitleSecond: '再一起安排生活。',
      communitiesDescription: '瀏覽已核准的公開社群。主辦人可在獨立的「管理」工作區建立社群並追蹤審核狀態。',
      createCommunity: '建立社群', communityFootnote: '登入後，公開社群的加入狀態會同步至帳號。個別回應不公開；社群管理者可透過連結分享限定權限的邀請。',
      organizerToolsEyebrow: '主辦人工具', communityManagementTitle: '管理你的社群',
      communityDirectoryTitle: '探索社群',
      communityManagerDescription: '這個工作區與你的個人行程及社群探索分開。開啟個別社群即可管理資料與活動。',
      communityManagementCopy: '建立社群、追蹤審核狀態，並在通過後管理活動。',
      communityManagementSummary: '管理中 {managed} 個・待審核 {pending} 個・已核准 {active} 個・未通過 {declined} 個',
      communityManagerOpenPage: '管理社群', communityManagerBack: '返回管理中的社群',
      communityManagerEmptyTitle: '目前沒有可管理的社群',
      communityManagerEmptyCopy: '建立你的第一個社群；通過審核前不會公開。',
      communityManagerPendingNotice: '此社群正在等待審核，核准前不會公開或開放加入，也不能發布社群活動。',
      communityManagerDeclinedNotice: '此社群未獲核准。編輯資料並儲存即可重新送審。',
      communityManagerActivitiesTitle: '社群活動',
      communityManagerActivityEmpty: '這個社群還沒有發布活動。',
      communityManagerActivityCount: '{count} 個活動', communityManagerNotFound: '此社群不在你的管理工作區中。',
      communityDelegationTitle: '管理權限',
      communityDelegationCopy: '邀請個人並逐項選擇可授予的權限。MeetUGo 不會寄送邀請郵件；請複製連結並私下分享。',
      delegationInviteCommunity: '邀請社群管理者', delegationInviteActivity: '邀請活動共同管理者',
      delegationCommunityDialogTitle: '邀請社群管理者', delegationActivityDialogTitle: '邀請活動共同管理者',
      delegationCommunityDialogCopy: '僅授予所選的社群權限；邀請不會變更對方的帳號角色。',
      delegationActivityDialogCopy: '所選權限僅適用於這項活動。若邀請另一個社群，該社群管理者必須開啟連結並接受。',
      delegationTargetType: '邀請個人或另一個社群', delegationTargetPerson: '以電子郵件邀請個人', delegationTargetCommunity: '另一個社群',
      delegationInviteeEmail: '受邀者電子郵件', delegationInviteeEmailHint: '對方必須使用此已驗證的電子郵件登入並接受。',
      delegationCommunityLabel: '要邀請的社群', delegationPermissionsHeading: '選擇權限',
      delegationEditCommunity: '編輯社群資料', delegationManageMembers: '查看成員並移除一般成員',
      delegationManageActivities: '建立、編輯及刪除社群活動', delegationViewRsvps: '查看活動報名資料',
      delegationManageTools: '安裝免費社群工具', delegationManagePolls: '建立及結束活動投票',
      delegationManageCheckin: '開啟簽到並管理出席名單', delegationEditActivity: '編輯或刪除此活動',
      delegationDeliveryNote: 'MeetUGo 不會寄送管理者邀請郵件。請複製一次性連結並私下分享；連結將於 30 天後失效。',
      delegationTargetCommunityNote: '受邀社群的管理者必須登入並開啟此連結，才能接受邀請。',
      delegationNoPermissionSelected: '請至少選擇一項權限。', delegationCreateInvite: '建立邀請連結',
      delegationInviteLinkLabel: '一次性邀請連結', delegationCopyInvite: '複製連結',
      delegationInviteLinkReady: '邀請已建立。請複製連結並私下傳送；個人受邀者必須使用相符且已驗證的電子郵件。',
      delegationCopySuccess: '已複製邀請連結。', delegationCopyFailed: '無法複製連結，請手動選取並複製。',
      delegationChooseCommunity: '選擇社群', delegationInviteEmailInvalid: '請輸入有效的受邀者電子郵件。',
      delegationCreatingInvite: '正在建立邀請…', delegationInviteCreated: '邀請連結已建立。請複製並私下分享。',
      delegationInviteExpires: '將於 {date} 到期',
      delegationInvitationsTitle: '此社群或活動的邀請', delegationNoInvitations: '目前沒有邀請。',
      delegationInviteStatusPending: '等待接受', delegationInviteStatusActive: '已接受',
      delegationInviteStatusExpired: '已過期', delegationInviteStatusRevoked: '已撤銷',
      delegationRevoke: '撤銷權限', delegationInviteRevoked: '管理權限已撤銷。',
      delegationInviteAccepted: '邀請已接受。你只能使用所選的權限。',
      delegationInviteInvalid: '此管理者邀請無效、已過期或已撤銷。',
      delegationInviteSignIn: '登入或建立帳號以接受此邀請。',
      delegationInviteWrongAccount: '請使用受邀的已驗證電子郵件登入，或請受邀社群的管理者接受連結。',
      delegationInviteDuplicate: '此受邀者與權限範圍已有尚未接受或仍有效的邀請。',
      delegationInviteCreateFailed: '無法建立邀請。請確認權限後再試一次。',
      delegationRevokeConfirm: '要立即撤銷此邀請及其權限嗎？',
      delegationRosterTitle: '社群成員', delegationRosterCopy: '只能移除一般成員；組織者帳號保留原有角色。',
      delegationLoadRoster: '載入成員名單', delegationRosterLoading: '正在載入成員…', delegationRosterEmpty: '此社群目前沒有成員。',
      delegationRosterFailed: '無法載入成員名單，請確認權限後再試一次。',
      delegationRemoveMember: '移除成員', delegationRemoveMemberConfirm: '要將 {name} 從此社群移除嗎？',
      delegationMemberRemoved: '已將成員從社群移除。', delegationMemberJoined: '加入日期：{date}',
      communityStatusPending: '審核中', communityStatusActive: '已核准', communityStatusDeclined: '未通過', communityStatusArchived: '已封存',
      editCommunity: '編輯資料', editCommunityTitle: '編輯社群',
      communityEditReviewNotice: '已核准社群的內容變更會重新送審，通過後才會再次公開。',
      saveCommunityChanges: '儲存變更', createCommunityActivity: '新增活動',
      communityUpdatedToast: '社群資料已儲存。', communityResubmittedToast: '變更已送審，通過後社群會再次公開。',
      communityPendingActivity: '社群通過審核後，才能發布社群活動。',
      adminCommunityRequestsTitle: '社群申請審核', adminNoCommunityRequests: '目前沒有待審核的社群。',
      communityReviewSaved: '社群審核狀態已更新。',
      footerProjectIntro: 'MeetUGo 項目介紹 ↗', footerDisclaimer: 'Alpha 0.2 · 示範內容僅供體驗；共享功能仍在早期測試', footerProgress: '查看開發紀錄', footerTelegramContact: '透過 Telegram 聯絡我', footerTelegramAlt: 'Telegram 聯絡 QR code：@TG_021UP',
      eventDialogKicker: '建立同行計畫', eventDialogTitle: '建立計畫', closeDialog: '關閉',
      eventDialogCopy: '可建立私人行程、建立公開揪伴活動，或發布社群活動。',
      planTypeLegend: '計畫類型', personalPlanOptionTitle: '私人行程',
      personalPlanOptionCopy: '不會公開刊登；若附上活動連結並開啟分享，對同一活動有興趣的人可查看此項目。',
      friendPlanOptionTitle: '好友限定行程',
      friendPlanOptionCopy: '只有你挑選的好友能查看與回覆，不會公開或提供分享連結。',
      companionPlanOptionTitle: '建立揪伴活動',
      companionPlanOptionCopy: '建立活動，讓對同一場活動有興趣的人找到同行者；不需主辦人權限。',
      communityActivityOptionTitle: '社群主辦活動',
      communityActivityOptionCopy: '發布至所選社群，需要主辦人權限。',
      activityVisibilityLegend: '誰可以查看此活動？', activityVisibilityPublic: '公開', activityVisibilityPublicHint: '任何人都能探索與查看。',
      activityVisibilityMembers: '僅社群成員', activityVisibilityMembersHint: '只有社群成員與活動管理者能查看。',
      activityVisibilityLink: '僅持有私密連結者', activityVisibilityLinkHint: '不會列在活動列表；持連結者可查看，登入後可報名。',
      activityRequireApproval: '審核報名者後再核准參加',
      registrationFieldsLegend: '額外報名問題', registrationFieldsCopy: '系統會自動附上帳號顯示名稱；每場活動最多新增 20 個專屬問題。',
      registrationAddField: '新增問題', registrationFieldLabel: '問題文字', registrationFieldType: '回答類型',
      registrationFieldText: '簡答', registrationFieldEmail: '電子郵件', registrationFieldSelect: '單選', registrationFieldCheckbox: '確認勾選',
      registrationFieldRequired: '必填', registrationFieldChoose: '請選擇答案', registrationFieldOptions: '選項 · 每行一項', registrationFieldOptionsPlaceholder: '請至少輸入兩個選項，每行一項', registrationFieldRemove: '移除此問題',
      registrationFieldMaxReached: '每場活動最多可新增 20 個問題。', registrationFieldsInvalid: '請檢查問題文字；每個單選題都須有至少兩個不同選項。',
      activitySaveDraft: '儲存草稿', activityPublish: '發布活動', activityUnpublish: '移回草稿',
      activityUnpublishConfirm: '要將活動移回草稿嗎？活動會從公開列表移除，並停止接受報名。',
      activityDraftTag: '草稿 · 僅管理者可見', activityDraftNotice: '此草稿僅活動管理者可查看。',
      activityPublishedToast: '活動已發布。', activityDraftToast: '活動已儲存為草稿。',
      activityDuplicateReplacedToast: '已用你提供的資訊發布；較早的紀錄已保留並隱藏為重複項目。',
      existingActivityFoundToast: 'MeetUGo 已有這項活動，已為你開啟，可選擇參加或尋找同行者。',
      existingActivityUnavailableToast: 'MeetUGo 已有這項活動，但目前無法開啟。',
      activityRegistrationOpen: '開放報名中。', activityRegistrationPending: '你的報名正在等待主辦人審核。',
      activityRegistrationApproved: '你已完成此活動報名。', activityRegistrationRejected: '你的報名未獲核准。',
      activityRegisterAction: '我要報名', activityUpdateRegistrationAction: '修改報名', activityUpdateApplicationAction: '修改報名資料',
      activityRegistrationKicker: '活動報名', activityRegistrationDialogTitle: '報名參加此活動',
      activityRegistrationRequiresAccount: '請登入或建立 MeetUGo 帳號，才能送出報名。',
      activityRegistrationDialogCopy: '送出資料給活動主辦人；系統會自動附上你的帳號顯示名稱。',
      activityRegistrationProfileLabel: '以 {name} 的身份報名', activityRegistrationNoQuestions: '此活動沒有其他必填問題。',
      activityRegistrationApprovalNotice: '主辦人核准前，報名尚未確認。',
      activityRegistrationSubmit: '送出報名', activityRegistrationSending: '正在送出…',
      activityRegistrationPendingToast: '報名已送出，等待主辦人審核。',
      activityRegistrationApprovedToast: '報名已確認。', activityRegistrationUnavailable: '此活動目前已無法報名。',
      activityRegistrationLoadFailed: '無法載入報名表單，請確認連結後再試一次。',
      activityRegistrationValidation: '請檢查必填欄位與回答。',
      activityShareLinkButton: '複製私密連結', activityShareLinkCopied: '已複製活動私密連結。',
      activityShareLinkFailed: '無法複製私密連結；請開啟分享頁後手動複製網址。',
      activityShareLinkManualCopy: '請複製此活動私密連結：',
      activityShareLinkRotate: '重新產生私密連結', activityShareLinkRotateConfirm: '要重新產生連結嗎？目前持有舊連結的人將無法再查看。',
      activityShareLinkRotated: '私密連結已更新，舊連結已失效。',
      personalPlanSaveButton: '儲存私人行程', friendPlanSaveButton: '儲存好友限定行程', companionPlanPublishButton: '發布揪伴活動', communityActivityPublishButton: '儲存活動',
      friendPlanTag: '好友限定', friendPlanJoin: '我要參加', friendPlanDecline: '無法參加',
      friendPlanGoingStatus: '你將參加此好友限定行程。', friendPlanInvitedStatus: '你已受邀，尚未回覆是否參加。', friendPlanOwnerStatus: '你建立了此好友限定行程。',
      friendPlanInviteesSummary: '受邀好友回覆', friendPlanInviteeGoing: '會參加', friendPlanInviteeNotGoing: '無法參加', friendPlanInviteePending: '尚未回覆',
      friendPlanCreatedToast: '好友限定行程已分享給你挑選的好友。', friendPlanUpdatedToast: '好友限定行程已更新。',
      friendPlanDeletedToast: '好友限定行程已刪除。', friendPlanJoinedToast: '已儲存你的參加回覆。', friendPlanDeclinedToast: '已儲存你的回覆。',
      friendPlanNeedsFriends: '請先加好友，再選擇可查看此私人行程的人。', friendPlanInviteRequired: '請至少選擇一位好友。',
      friendPlanMaxInvitees: '最多可邀請 50 位好友。',
      friendPlanFootnote: '只有你選擇的好友能查看此行程；它不會出現在公開活動或公開分享頁。',
      friendInviteLabel: '選擇可查看此行程的好友', friendInviteHint: '只能選擇已加為好友的人，最多 50 位。',
      noFriendsForPlan: '目前沒有好友，請先新增好友。',
      companionPlanTag: '會員揪伴活動', platformCollectedTag: '平台收錄',
      companionPlanCreatedToast: '揪伴活動已發布，其他有興趣的人可以找到同行者。',
      companionPlanDeletedToast: '揪伴活動已移除。',
      privatePlanTag: '私人行程', privatePlanVisibleToYou: '這筆行程只會出現在你的行程清單。',
      companionVisibilityLabel: '允許同行者查看我的個人資料與這筆行程',
      companionVisibilityHint: '開啟後，同樣想參加的人可看到你的顯示名稱與這筆行程；其他訪客只會看到活動及統計人數。',
      privateLinkPrivacyNote: '私人行程本身不會建立公開活動；只有公開活動使用相同連結時，才會匿名納入人數統計。',
      companionVisibilityHidden: '你的意願仍會計入總人數，但其他參加者看不到你的個人資料與這筆行程。',
      companionVisibilitySaved: '同行者資料分享設定已更新。', companionListHeading: '也想一起去的人',
      companionListEmpty: '只有選擇分享資料的其他參加者會顯示在這裡。',
      planRequiresAccount: '請先登入才能建立行程；行程會儲存在你的帳號。',
      activityNeedsOrganizer: '發布社群活動需先取得主辦人權限。',
      activityNeedsManagedCommunity: '你需要先有可管理的社群，才能發布社群活動。',
      privatePlanCreatedToast: '私人行程已儲存至你的帳號。', privatePlanDeletedToast: '私人行程已刪除。',
      eventFormPrivateFootnote: '此行程不會公開刊登。若附上相符活動連結，開啟分享時對活動有興趣的人可看到此項目；若關閉分享，行程只會匿名計入統計。',
      eventFormCompanionFootnote: '這是公開的會員揪伴活動；只有你選擇分享時，同行者才會看到你的個人資料。',
      eventFormActivityFootnote: '此活動會分享給所選社群；只有也想參加且選擇分享的人，才會顯示參加資料。',
      eventLinkLabel: '活動頁或票務連結（選填）', eventLinkPlaceholder: '貼上活動頁網址', readEventLink: '讀取詳情',
      eventLinkHint: '可貼 Luma、Eventbrite、KKTIX、Accupass 或其他活動連結，網址可辨識的資訊會先帶入；「讀取詳情」只會對部分平台由瀏覽器直接請求公開頁面資料，不經 MeetUGo 後端，且可能被來源封鎖。購票仍在原平台完成。',
      eventLinkReading: '正在讀取公開活動資訊…',
      eventLinkDetected: '已辨識 {provider}，並帶入網址中可辨識的資訊；按「讀取詳情」可再嘗試讀取公開活動頁。',
      eventLinkDetectedUnknown: '已加入連結並帶入網址可辨識資訊；目前只支援部分平台讀取公開頁面。',
      eventLinkImported: '已從 {provider} 帶入可讀取的資料，請檢查下方欄位；購票仍在 {provider} 完成。',
      eventLinkPartial: '已辨識 {provider}。該頁限制瀏覽器讀取，目前先從網址帶入可辨識資料，請檢查並補上缺項。',
      eventLinkUnsupported: '連結會保留在這份草稿；目前尚未支援自動讀取 {provider}，已先帶入網址可辨識的資訊。',
      eventLinkInvalid: '請輸入以 http:// 或 https:// 開頭的有效活動連結。',
      eventLinkReadFailed: '目前無法讀取活動頁；連結仍會保留在這份草稿，只需補上尚缺的資訊。',
      eventLinkSource: '前往 {provider} 查看活動／票務', eventLinkSourceGeneric: '前往原網站查看活動／票務',
      eventLinkRequiresAccount: '請先登入，才能查看活動官網與報名連結。',
      registrationReminderKicker: '參加前請留意', registrationReminderTitle: '請至活動官網完成報名',
      registrationReminderCopy: 'MeetUGo 只會記錄你的同行意願，不等於完成活動報名或購票。若要正式報名或購票，請前往主辦單位的活動官網完成。',
      registrationReminderLink: '前往 {provider} 活動頁／報名頁', registrationReminderDismiss: '返回 MeetUGo',
      planName: '計畫名稱', planNamePlaceholder: '例如：週六一起去逛書店', communityLabel: '所屬社群', dateTimeLabel: '開始日期與時間', endDateTimeLabel: '結束日期與時間（選填）',
      endTimeHint: '留空時，行程預設於開始後兩小時結束。', eventStartRequired: '請填寫行程開始日期與時間。', eventEndBeforeStart: '結束時間必須晚於開始時間。',
      timeZoneLabel: '時區', timeZoneHint: '行程時間依所選時區填寫與顯示。新行程預設由 ipapi.co 依網路 IP 推估；該服務會收到你的 IP，VPN 或行動網路路由可能影響結果。查詢失敗時使用裝置時區，也可手動更改。',
      networkTimeZoneChecking: '正在依網路 IP 推估時區…',
      networkTimeZoneApplied: '網路推估時區：{zone}。你可以手動更改。',
      networkTimeZonePreserved: '偵測到 {zone}，但你已選擇時區或輸入時間，因此保留目前選擇。',
      networkTimeZoneFallback: '無法依網路推估時區，改用裝置時區（{zone}）。',
      networkTimeZoneManual: '已保留你手動選擇的時區。',
      invalidTimeInZone: '時鐘切換使所選時區中沒有這個本地時間，請改選其他時間。',
      dateTbd: '未提供日期', dateTbdShort: '待確認',
      locationLabel: '地點或集合點', locationPlaceholder: '例如：第一郡，集合點稍後確認',
      locationSearchLabel: '搜尋地點或在地圖上選點', locationSearchPlaceholder: '搜尋地點或地址', locationSearchButton: '搜尋',
      locationMapHint: '搜尋地點、選擇結果或點擊地圖放置標記。也可用方向鍵移動、+／− 縮放，並按 Enter 將標記放在中央。',
      locationMapLabel: '地圖地點選擇器', mapZoomIn: '放大地圖', mapZoomOut: '縮小地圖',
      locationMapPrivacy: '地圖圖磚與地點搜尋由 OpenStreetMap 社群提供。請勿搜尋敏感私人地點。',
      mapSearchMinLength: '請輸入至少 3 個字元。', mapSearching: '正在搜尋 OpenStreetMap…',
      mapNoResults: '找不到地點，請換個搜尋詞或直接在地圖上放置標記。', mapNoUsableResults: '找不到可用的地點。',
      mapChooseResult: '請選擇搜尋結果以設定標記。', mapSearchUnavailable: '目前無法搜尋地點，仍可拖曳地圖並放置標記。',
      mapPinSelected: '已在 {latitude}, {longitude} 放置標記。',
      sharePlan: '分享公開頁', shareCopied: '已複製公開行程連結。', shareCopyFailed: '無法複製連結，請開啟分享頁後複製網址。',
      openMapLocation: '在地圖上查看',
      descriptionLabel: '補充說明', eventDescriptionPlaceholder: '想做什麼、需要帶什麼？',
      cancel: '取消', eventFormFootnote: '登入後由主辦人建立的計畫會共享；示範計畫則只保存在此瀏覽器。',
      communityDialogKicker: '建立社群', communityDialogTitle: '建立社群',
      communityDialogCopy: '先建立一個小圈子，測試你想和誰一起安排活動。',
      communityNameLabel: '社群名稱', communityNamePlaceholder: '例如：西貢週末散步團', cityLabel: '城市',
      topicLabel: '主題', topicPlaceholder: '例如：戶外、設計', communityDescriptionLabel: '社群介紹',
      communityDescriptionPlaceholder: '簡單描述這個社群想一起做什麼。',
      communityFormFootnote: '主辦人可建立公開社群；示範模式下，此表單只會建立本機資料。',
      eventCountOne: '個計畫', eventCountMany: '個計畫',
      communityCount: '已加入 {joined} 個 · 可探索 {discover} 個', sampleTag: '示範資料', createdTag: '社群計畫',
      intentGoingStatus: '你有興趣，但尚未確定出席', intentTogetherStatus: '你正在找人同行', intentTogetherJoinedStatus: '你已加入同行', intentEmptyStatus: '尚未回應',
      intentGoingButton: '有興趣，尚未確定', intentGoingSelected: '✓ 有興趣', intentTogetherButton: '找人同行', intentTogetherJoinButton: '加入同行', intentTogetherSelected: '✓ 正在找人', intentTogetherJoinedSelected: '✓ 已加入同行',
      deleteEvent: '刪除', deleteEventLabel: '刪除「{title}」', unclassified: '未分類社群',
      locationTbd: '地點待確認', eventEmptyMineTitle: '你還沒有回應任何計畫',
      eventEmptyMineCopy: '看到有興趣的活動，可先按「有興趣，尚未確定」或「找人同行」。',
      eventEmptyTitle: '這裡還沒有即將到來的計畫', eventEmptyCopy: '先建立一個小計畫，邀請社群裡的人一起參與。',
      firstPlan: '建立第一個計畫', sampleCommunityFallback: '興趣社群', communityDescriptionFallback: '為這個社群寫一段簡介，讓新成員知道可以一起做什麼。',
      sampleCommunity: '示範社群', localCreated: '本機建立', joinedButton: '✓ 已加入', joinButton: '加入社群',
      storageUnavailable: '瀏覽器無法儲存資料；可檢查儲存空間或隱私設定。',
      goingToast: '已記下你的興趣，但這不代表已確認出席。', togetherToast: '已開始替你尋找同行者。', togetherJoinedToast: '你已加入同行。', responseRemovedToast: '已取消這個回應。',
      communityJoinedToast: '已加入「{name}」。', communityLeftToast: '已離開「{name}」。',
      planRemovedToast: '計畫已從這台裝置移除。', joinBeforePlanToast: '先加入或建立一個社群，再新增計畫。',
      joinCommunityToRespond: '請先在「社群」頁加入「{name}」，再回應其中的計畫。',
      futureDateToast: '請選擇未來的日期與時間。', planCreatedToast: '計畫已建立，資料只保存在這台裝置。',
      communityCreatedToast: '「{name}」已建立。', defaultCity: '胡志明市',
      demoDesignName: '西貢咖啡與設計', demoDesignCity: '胡志明市', demoDesignTopic: '咖啡・設計',
      demoDesignDescription: '分享喜歡的咖啡店、展覽和城市裡的新點子。',
      demoOutdoorsName: '週末戶外慢行', demoOutdoorsCity: '胡志明市', demoOutdoorsTopic: '散步・戶外',
      demoOutdoorsDescription: '不趕路的散步、近郊小旅行與輕鬆戶外活動。',
      demoReadingName: '城市裡的閱讀角', demoReadingCity: '胡志明市', demoReadingTopic: '閱讀・文化',
      demoReadingDescription: '交換一本最近喜歡的書，也認識新的閱讀夥伴。',
      demoEvent1Title: '週末慢慢喝：找一間新的咖啡店', demoEvent1Location: 'Thảo Điền，集合點待確認',
      demoEvent1Description: '選一間大家都沒去過的店，喝咖啡、聊最近在做的事。',
      demoEvent2Title: '河邊散步，順路看夕陽', demoEvent2Location: '第二郡河岸步道',
      demoEvent2Description: '輕鬆走一小段，不需要特別裝備；下雨就改期。',
      demoEvent3Title: '一起逛週末小型設計市集', demoEvent3Location: '第一郡，市集入口',
      demoEvent3Description: '看看本地創作者的作品，想逛多久都可以。',
    },
    vi: {
      appTitle: 'MeetUGo Alpha — Kế hoạch cộng đồng',
      metaDescription: 'MeetUGo Alpha — Tìm kế hoạch trong cộng đồng và rủ mọi người cùng tham gia.',
      skipLink: 'Bỏ qua đến nội dung chính', brandHome: 'Trang chủ MeetUGo', mainNavigation: 'Điều hướng chính',
      navPlans: 'Kế hoạch', navCommunities: 'Cộng đồng', navFriends: 'Bạn bè', navManageCommunities: 'Quản lý', navToolStore: 'Công cụ', navProgress: 'Nhật ký phát triển', languageLabel: 'Ngôn ngữ',
      eventVotingAction: 'Bình chọn', eventCheckinAction: 'Điểm danh', eventRsvpsAction: 'Danh sách đăng ký',
      createPlan: 'Tạo kế hoạch', editPlan: 'Sửa', editPlanLabel: 'Sửa {title}', editPlanTitle: 'Chỉnh sửa kế hoạch',
      eventDialogEditCopy: 'Cập nhật nội dung bên dưới để thay đổi kế hoạch hiện có này.', savePlanChanges: 'Lưu thay đổi',
      privatePlanUpdatedToast: 'Đã cập nhật kế hoạch riêng tư.', companionPlanUpdatedToast: 'Đã cập nhật hoạt động tìm bạn đồng hành.',
      communityPlanUpdatedToast: 'Đã cập nhật hoạt động cộng đồng.', localPlanUpdatedToast: 'Đã cập nhật kế hoạch trên thiết bị này.',
      currentCommunityUnavailable: 'Cộng đồng hiện tại (giữ nguyên)',
      myScheduleTitle: 'Lịch của tôi', discoverActivitiesTitle: 'Khám phá hoạt động',
      planDetailKicker: 'CHI TIẾT KẾ HOẠCH', planDetailBack: 'Quay lại kế hoạch', planDetailAddress: 'Địa chỉ hoặc điểm hẹn',
      planDetailPinnedLocation: 'Vị trí được ghim trên bản đồ', planDetailMap: 'Bản đồ', planDetailOpenMap: 'Mở bằng OpenStreetMap',
      planDetailMapCredit: '© Cộng đồng OpenStreetMap.', planDetailNoMap: 'Kế hoạch này chưa lưu vị trí ghim trên bản đồ.',
      planDetailLoading: 'Đang tải kế hoạch…', planDetailUnavailableTitle: 'Không thể xem kế hoạch',
      planDetailUnavailableCopy: 'Kế hoạch có thể đã bị xóa hoặc bạn không có quyền xem.',
      planDetailOpenLabel: 'Xem chi tiết kế hoạch {title}',
      myScheduleEyebrow: 'LỊCH CỦA TÔI', discoverActivitiesEyebrow: 'HOẠT ĐỘNG CÔNG KHAI', filterByPeriod: 'Lọc hoạt động theo thời gian',
      upcomingFilterLabel: 'Sắp diễn ra', pastFilterLabel: 'Đã qua',
      myScheduleEmptyTitle: 'Lịch của bạn đang trống', myScheduleEmptyCopy: 'Kế hoạch bạn tạo và hoạt động bạn tham gia sẽ xuất hiện ở đây.',
      discoverEmptyTitle: 'Không có hoạt động trong khoảng thời gian này', discoverEmptyCopy: 'Hãy thử khoảng thời gian khác hoặc quay lại sau.',
      sampleReadOnly: 'Bản xem trước · không thể tương tác', sampleReadOnlyShort: 'Chỉ xem trước',
      alphaNoticeLead: 'Bản thử nghiệm Alpha:',
      alphaNotice: 'MeetUGo vẫn đang ở giai đoạn Alpha. Chỉ dùng dữ liệu thử nghiệm, không nhập thông tin nhạy cảm; việc mua vé vẫn ở nền tảng gốc.',
      dismissNotice: 'Ẩn thông báo', heroKicker: 'Kế hoạch vui hơn khi có bạn đồng hành',
      heroTitleFirst: 'Biến “quan tâm”', heroTitleSecond: 'thành “cùng nhau lên đường.”',
      heroDescription: 'Dán liên kết sự kiện có sẵn, rủ cộng đồng đi cùng và ghi nhận mong muốn tham gia; vé vẫn được mua trên nền tảng gốc.',
      friendsPromoEyebrow: 'Lên kế hoạch cùng những người bạn quen', friendsPromoTitle: 'Cùng bạn bè bắt đầu kế hoạch.',
      friendsPromoCopy: 'Gửi lời mời kết bạn bằng QR, duyệt kết nối mới và tạo kế hoạch chỉ chia sẻ với người bạn chọn.', friendsPromoAction: 'Khám phá tính năng bạn bè',
      productDirectionLabel: 'Định hướng sản phẩm MeetUGo', productOriginTitle: 'Ý TƯỞNG CỦA MEETUGO',
      productOriginLine1: 'Không cần thêm sự kiện,', productOriginLine2: 'chỉ cần thêm bạn đồng hành.', projectAbout: 'Giới thiệu MeetUGo',
      summaryLabel: 'Tổng quan của tôi', publicSummaryLabel: 'Tổng quan hoạt động', upcomingPlans: 'Kế hoạch sắp tới', publicUpcomingPlans: 'Kế hoạch công khai sắp tới',
      upcomingSoon: 'Sắp diễn ra', publicUpcomingFoot: 'Chỉ tính kế hoạch công khai',
      myCommunities: 'Cộng đồng của tôi', communitiesTotalLabel: 'Cộng đồng', publicCommunitiesFoot: 'Danh mục công khai',
      joinedCount: 'Đã tham gia', myIntentions: 'Phản hồi của tôi', responsesTotalLabel: 'Phản hồi',
      localResponses: 'Trên thiết bị này', publicResponsesFoot: 'Tổng phản hồi của hoạt động sắp tới',
      recentPlans: 'Kế hoạch sắp tới', addPlan: 'Thêm kế hoạch', filterPlans: 'Lọc kế hoạch',
      filterAll: 'Tất cả kế hoạch', filterMine: 'Phản hồi của tôi', filterByCommunity: 'Lọc theo cộng đồng', allCommunities: 'Tất cả cộng đồng',
      calloutKicker: 'KẾ HOẠCH HAY BẮT ĐẦU TỪ MỘT CỘNG ĐỒNG', calloutTitle: 'Một kế hoạch hay bắt đầu từ cộng đồng.',
      calloutCopy: 'Tìm những người cùng sở thích rồi cùng quyết định sẽ làm gì.', exploreCommunities: 'Khám phá cộng đồng',
      communitiesTitleFirst: 'Tìm người cùng sở thích,', communitiesTitleSecond: 'rồi cùng lên kế hoạch.',
      communitiesDescription: 'Khám phá các cộng đồng công khai đã được duyệt. Người tổ chức có thể quản lý từng cộng đồng trong không gian Quản lý riêng.',
      createCommunity: 'Tạo cộng đồng', communityFootnote: 'Khi đăng nhập, tư cách thành viên cộng đồng công khai được đồng bộ với tài khoản. Phản hồi cá nhân được giữ riêng; quản lý cộng đồng có thể chia sẻ lời mời giới hạn quyền qua liên kết.',
      organizerToolsEyebrow: 'CÔNG CỤ TỔ CHỨC', communityManagementTitle: 'Quản lý cộng đồng của bạn',
      communityDirectoryTitle: 'Khám phá cộng đồng',
      communityManagerDescription: 'Không gian này tách biệt với lịch cá nhân và mục khám phá cộng đồng. Mở từng cộng đồng để quản lý thông tin và hoạt động.',
      communityManagementCopy: 'Tạo cộng đồng, theo dõi trạng thái xét duyệt và quản lý hoạt động sau khi được duyệt.',
      communityManagementSummary: '{managed} đang quản lý · {pending} chờ duyệt · {active} đã duyệt · {declined} chưa được duyệt',
      communityManagerOpenPage: 'Quản lý cộng đồng', communityManagerBack: 'Tất cả cộng đồng đang quản lý',
      communityManagerEmptyTitle: 'Chưa có cộng đồng nào để quản lý',
      communityManagerEmptyCopy: 'Tạo cộng đồng đầu tiên. Cộng đồng sẽ riêng tư cho đến khi được duyệt.',
      communityManagerPendingNotice: 'Cộng đồng đang chờ xét duyệt. Chưa thể công khai, tham gia hoặc đăng hoạt động cho đến khi được duyệt.',
      communityManagerDeclinedNotice: 'Cộng đồng chưa được duyệt. Hãy sửa thông tin rồi lưu để gửi xét duyệt lại.',
      communityManagerActivitiesTitle: 'Hoạt động cộng đồng',
      communityManagerActivityEmpty: 'Cộng đồng này chưa có hoạt động nào được đăng.',
      communityManagerActivityCount: '{count} hoạt động', communityManagerNotFound: 'Cộng đồng này không có trong không gian quản lý của bạn.',
      communityDelegationTitle: 'Quyền quản lý',
      communityDelegationCopy: 'Mời một người và chọn chính xác những quyền họ có thể sử dụng. MeetUGo không gửi email mời; hãy sao chép và gửi liên kết riêng tư.',
      delegationInviteCommunity: 'Mời người quản lý cộng đồng', delegationInviteActivity: 'Mời đồng quản lý hoạt động',
      delegationCommunityDialogTitle: 'Mời người quản lý cộng đồng', delegationActivityDialogTitle: 'Mời đồng quản lý hoạt động',
      delegationCommunityDialogCopy: 'Chỉ cấp các quyền đã chọn trong cộng đồng này. Lời mời không thay đổi vai trò tài khoản của người được mời.',
      delegationActivityDialogCopy: 'Các quyền đã chọn chỉ áp dụng cho hoạt động này. Quản lý của cộng đồng được mời phải mở liên kết và chấp nhận.',
      delegationTargetType: 'Mời một cá nhân hoặc cộng đồng khác', delegationTargetPerson: 'Cá nhân qua email', delegationTargetCommunity: 'Cộng đồng khác',
      delegationInviteeEmail: 'Email người được mời', delegationInviteeEmailHint: 'Họ phải đăng nhập bằng email đã xác minh này để chấp nhận.',
      delegationCommunityLabel: 'Cộng đồng được mời', delegationPermissionsHeading: 'Chọn quyền',
      delegationEditCommunity: 'Chỉnh sửa thông tin cộng đồng', delegationManageMembers: 'Xem danh sách và xóa thành viên thường',
      delegationManageActivities: 'Tạo, sửa và xóa hoạt động cộng đồng', delegationViewRsvps: 'Xem câu trả lời đăng ký',
      delegationManageTools: 'Cài đặt công cụ cộng đồng miễn phí', delegationManagePolls: 'Tạo và đóng bình chọn hoạt động',
      delegationManageCheckin: 'Mở điểm danh và quản lý danh sách tham dự', delegationEditActivity: 'Sửa hoặc xóa hoạt động này',
      delegationDeliveryNote: 'MeetUGo không gửi email mời người quản lý. Hãy sao chép liên kết dùng một lần và chia sẻ riêng tư; liên kết hết hạn sau 30 ngày.',
      delegationTargetCommunityNote: 'Một người quản lý của cộng đồng được chọn phải đăng nhập và mở liên kết này để chấp nhận.',
      delegationNoPermissionSelected: 'Hãy chọn ít nhất một quyền.', delegationCreateInvite: 'Tạo liên kết mời',
      delegationInviteLinkLabel: 'Liên kết mời dùng một lần', delegationCopyInvite: 'Sao chép liên kết',
      delegationInviteLinkReady: 'Đã tạo lời mời. Hãy sao chép và gửi riêng tư; người được mời phải dùng email đã xác minh trùng khớp.',
      delegationCopySuccess: 'Đã sao chép liên kết mời.', delegationCopyFailed: 'Không thể sao chép liên kết. Hãy chọn và sao chép thủ công.',
      delegationChooseCommunity: 'Chọn cộng đồng', delegationInviteEmailInvalid: 'Hãy nhập email hợp lệ của người được mời.',
      delegationCreatingInvite: 'Đang tạo lời mời…', delegationInviteCreated: 'Đã tạo liên kết mời. Hãy sao chép và chia sẻ riêng tư.',
      delegationInviteExpires: 'hết hạn vào {date}',
      delegationInvitationsTitle: 'Lời mời cho cộng đồng hoặc hoạt động này', delegationNoInvitations: 'Chưa có lời mời.',
      delegationInviteStatusPending: 'Đang chờ chấp nhận', delegationInviteStatusActive: 'Đã chấp nhận',
      delegationInviteStatusExpired: 'Đã hết hạn', delegationInviteStatusRevoked: 'Đã thu hồi',
      delegationRevoke: 'Thu hồi quyền', delegationInviteRevoked: 'Đã thu hồi quyền quản lý.',
      delegationInviteAccepted: 'Đã chấp nhận lời mời. Quyền của bạn chỉ giới hạn trong các mục đã chọn.',
      delegationInviteInvalid: 'Lời mời quản lý này không hợp lệ, đã hết hạn hoặc đã bị thu hồi.',
      delegationInviteSignIn: 'Đăng nhập hoặc tạo tài khoản để chấp nhận lời mời này.',
      delegationInviteWrongAccount: 'Hãy dùng email đã xác minh được mời, hoặc nhờ người quản lý cộng đồng đích chấp nhận liên kết.',
      delegationInviteDuplicate: 'Đã có lời mời đang chờ hoặc còn hiệu lực cho người nhận và phạm vi này.',
      delegationInviteCreateFailed: 'Không thể tạo lời mời. Hãy kiểm tra quyền rồi thử lại.',
      delegationRevokeConfirm: 'Thu hồi lời mời và quyền truy cập này ngay bây giờ?',
      delegationRosterTitle: 'Thành viên cộng đồng', delegationRosterCopy: 'Chỉ có thể xóa thành viên thường; tài khoản tổ chức giữ nguyên vai trò.',
      delegationLoadRoster: 'Tải danh sách thành viên', delegationRosterLoading: 'Đang tải thành viên…', delegationRosterEmpty: 'Cộng đồng này chưa có thành viên.',
      delegationRosterFailed: 'Không thể tải danh sách thành viên. Hãy kiểm tra quyền rồi thử lại.',
      delegationRemoveMember: 'Xóa thành viên', delegationRemoveMemberConfirm: 'Xóa {name} khỏi cộng đồng này?',
      delegationMemberRemoved: 'Đã xóa thành viên khỏi cộng đồng.', delegationMemberJoined: 'Tham gia {date}',
      communityStatusPending: 'Đang chờ duyệt', communityStatusActive: 'Đã duyệt', communityStatusDeclined: 'Chưa được duyệt', communityStatusArchived: 'Đã lưu trữ',
      editCommunity: 'Sửa thông tin', editCommunityTitle: 'Chỉnh sửa cộng đồng',
      communityEditReviewNotice: 'Thay đổi đối với cộng đồng đã duyệt sẽ được xét duyệt trước khi hiển thị công khai.',
      saveCommunityChanges: 'Lưu thay đổi', createCommunityActivity: 'Thêm hoạt động',
      communityUpdatedToast: 'Đã lưu thông tin cộng đồng.', communityResubmittedToast: 'Thay đổi đã được gửi xét duyệt; cộng đồng sẽ công khai lại sau khi được duyệt.',
      communityPendingActivity: 'Cộng đồng cần được duyệt trước khi bạn đăng hoạt động.',
      adminCommunityRequestsTitle: 'Đề xuất cộng đồng', adminNoCommunityRequests: 'Không có cộng đồng nào đang chờ duyệt.',
      communityReviewSaved: 'Đã cập nhật trạng thái xét duyệt cộng đồng.',
      footerProjectIntro: 'Tổng quan dự án MeetUGo ↗', footerDisclaimer: 'Alpha 0.2 · Nội dung mẫu chỉ để thử; tính năng chia sẻ đang ở giai đoạn thử nghiệm', footerProgress: 'Xem nhật ký phát triển', footerTelegramContact: 'Liên hệ với tôi trên Telegram', footerTelegramAlt: 'Mã QR Telegram của @TG_021UP',
      eventDialogKicker: 'LÊN KẾ HOẠCH', eventDialogTitle: 'Tạo kế hoạch', closeDialog: 'Đóng hộp thoại',
      eventDialogCopy: 'Chọn kế hoạch riêng tư, tạo hoạt động tìm bạn đồng hành hoặc đăng hoạt động cộng đồng.',
      planTypeLegend: 'Loại kế hoạch', personalPlanOptionTitle: 'Kế hoạch riêng tư',
      personalPlanOptionCopy: 'Không được đăng công khai. Nếu liên kết với sự kiện và bật chia sẻ, người quan tâm cùng sự kiện có thể xem mục này.',
      friendPlanOptionTitle: 'Kế hoạch chỉ dành cho bạn bè',
      friendPlanOptionCopy: 'Chỉ những người bạn chọn mới xem và phản hồi được. Không công khai hay chia sẻ liên kết.',
      companionPlanOptionTitle: 'Tìm bạn đồng hành',
      companionPlanOptionCopy: 'Tạo hoạt động để những người quan tâm cùng sự kiện tìm nhau. Không cần quyền tổ chức.',
      communityActivityOptionTitle: 'Hoạt động cộng đồng',
      communityActivityOptionCopy: 'Chia sẻ với cộng đồng đã chọn. Cần có quyền tổ chức.',
      activityVisibilityLegend: 'Ai có thể xem hoạt động này?', activityVisibilityPublic: 'Công khai', activityVisibilityPublicHint: 'Mọi người có thể tìm và xem.',
      activityVisibilityMembers: 'Thành viên cộng đồng', activityVisibilityMembersHint: 'Chỉ thành viên và người quản lý hoạt động mới xem được.',
      activityVisibilityLink: 'Người có liên kết riêng tư', activityVisibilityLinkHint: 'Không được liệt kê; người có liên kết có thể xem và đăng ký bằng tài khoản.',
      activityRequireApproval: 'Duyệt đơn đăng ký trước khi xác nhận người tham gia',
      registrationFieldsLegend: 'Câu hỏi đăng ký bổ sung', registrationFieldsCopy: 'Tên hiển thị tài khoản được thêm tự động. Thêm tối đa 20 câu hỏi riêng cho hoạt động.',
      registrationAddField: 'Thêm câu hỏi', registrationFieldLabel: 'Nội dung câu hỏi', registrationFieldType: 'Loại câu trả lời',
      registrationFieldText: 'Trả lời ngắn', registrationFieldEmail: 'Email', registrationFieldSelect: 'Chọn một', registrationFieldCheckbox: 'Ô xác nhận',
      registrationFieldRequired: 'Bắt buộc', registrationFieldChoose: 'Chọn câu trả lời', registrationFieldOptions: 'Lựa chọn · mỗi dòng một mục', registrationFieldOptionsPlaceholder: 'Nhập ít nhất hai lựa chọn, mỗi dòng một mục', registrationFieldRemove: 'Xóa câu hỏi',
      registrationFieldMaxReached: 'Mỗi hoạt động có thể thêm tối đa 20 câu hỏi.', registrationFieldsInvalid: 'Kiểm tra nội dung câu hỏi; mỗi câu chọn một cần ít nhất hai lựa chọn khác nhau.',
      activitySaveDraft: 'Lưu bản nháp', activityPublish: 'Đăng hoạt động', activityUnpublish: 'Chuyển về bản nháp',
      activityUnpublishConfirm: 'Chuyển hoạt động về bản nháp? Hoạt động sẽ biến mất khỏi danh sách công khai và ngừng nhận đăng ký.',
      activityDraftTag: 'Bản nháp · chỉ người quản lý thấy', activityDraftNotice: 'Chỉ người quản lý hoạt động mới xem được bản nháp này.',
      activityPublishedToast: 'Đã đăng hoạt động.', activityDraftToast: 'Đã lưu hoạt động dưới dạng bản nháp.',
      activityDuplicateReplacedToast: 'Đã đăng thông tin bạn cung cấp; bản ghi cũ được giữ lại và ẩn dưới dạng trùng lặp.',
      existingActivityFoundToast: 'Hoạt động này đã có trên MeetUGo. Đã mở để bạn chọn tham gia hoặc tìm người đi cùng.',
      existingActivityUnavailableToast: 'Hoạt động này đã có trên MeetUGo nhưng hiện chưa thể mở.',
      activityRegistrationOpen: 'Đang mở đăng ký.', activityRegistrationPending: 'Đơn đăng ký đang chờ người tổ chức duyệt.',
      activityRegistrationApproved: 'Bạn đã đăng ký hoạt động này.', activityRegistrationRejected: 'Đơn đăng ký của bạn chưa được duyệt.',
      activityRegisterAction: 'Đăng ký', activityUpdateRegistrationAction: 'Cập nhật đăng ký', activityUpdateApplicationAction: 'Cập nhật đơn đăng ký',
      activityRegistrationKicker: 'ĐĂNG KÝ HOẠT ĐỘNG', activityRegistrationDialogTitle: 'Đăng ký hoạt động này',
      activityRegistrationRequiresAccount: 'Hãy đăng nhập hoặc tạo tài khoản MeetUGo để gửi đăng ký.',
      activityRegistrationDialogCopy: 'Gửi thông tin cho người tổ chức. Tên hiển thị tài khoản được thêm tự động.',
      activityRegistrationProfileLabel: 'Đăng ký với tên {name}', activityRegistrationNoQuestions: 'Hoạt động này không yêu cầu câu hỏi bổ sung.',
      activityRegistrationApprovalNotice: 'Đăng ký chỉ được xác nhận sau khi người tổ chức duyệt.',
      activityRegistrationSubmit: 'Gửi đăng ký', activityRegistrationSending: 'Đang gửi…',
      activityRegistrationPendingToast: 'Đã gửi đăng ký và đang chờ người tổ chức duyệt.',
      activityRegistrationApprovedToast: 'Đăng ký đã được xác nhận.', activityRegistrationUnavailable: 'Hoạt động này hiện không còn nhận đăng ký.',
      activityRegistrationLoadFailed: 'Không tải được biểu mẫu đăng ký. Hãy kiểm tra liên kết rồi thử lại.',
      activityRegistrationValidation: 'Vui lòng kiểm tra câu trả lời và các mục bắt buộc.',
      activityShareLinkButton: 'Sao chép liên kết riêng tư', activityShareLinkCopied: 'Đã sao chép liên kết hoạt động riêng tư.',
      activityShareLinkFailed: 'Không thể sao chép liên kết riêng tư. Hãy mở trang chia sẻ rồi sao chép địa chỉ.',
      activityShareLinkManualCopy: 'Sao chép liên kết riêng tư của hoạt động này:',
      activityShareLinkRotate: 'Tạo lại liên kết riêng tư', activityShareLinkRotateConfirm: 'Tạo liên kết mới? Người có liên kết hiện tại sẽ mất quyền xem.',
      activityShareLinkRotated: 'Đã đổi liên kết riêng tư; liên kết cũ không còn hoạt động.',
      personalPlanSaveButton: 'Lưu kế hoạch riêng tư', friendPlanSaveButton: 'Lưu kế hoạch riêng tư cho bạn bè', companionPlanPublishButton: 'Tìm bạn đồng hành', communityActivityPublishButton: 'Lưu hoạt động',
      friendPlanTag: 'Chỉ bạn bè', friendPlanJoin: 'Tôi sẽ tham gia', friendPlanDecline: 'Không thể tham gia',
      friendPlanGoingStatus: 'Bạn sẽ tham gia kế hoạch riêng tư này.', friendPlanInvitedStatus: 'Bạn được mời nhưng chưa phản hồi tham gia.', friendPlanOwnerStatus: 'Bạn đã tạo kế hoạch riêng tư này.',
      friendPlanInviteesSummary: 'Phản hồi của người được mời', friendPlanInviteeGoing: 'Sẽ tham gia', friendPlanInviteeNotGoing: 'Không thể tham gia', friendPlanInviteePending: 'Chưa phản hồi',
      friendPlanCreatedToast: 'Kế hoạch riêng tư đã được chia sẻ với những người bạn đã chọn.', friendPlanUpdatedToast: 'Đã cập nhật kế hoạch riêng tư.',
      friendPlanDeletedToast: 'Đã xóa kế hoạch riêng tư.', friendPlanJoinedToast: 'Đã lưu phản hồi tham gia của bạn.', friendPlanDeclinedToast: 'Đã lưu phản hồi của bạn.',
      friendPlanNeedsFriends: 'Hãy kết bạn trước rồi chọn người được xem kế hoạch riêng tư này.', friendPlanInviteRequired: 'Chọn ít nhất một người bạn.',
      friendPlanMaxInvitees: 'Bạn có thể mời tối đa 50 người bạn.',
      friendPlanFootnote: 'Chỉ những người bạn chọn mới xem được kế hoạch này. Kế hoạch không nằm trong hoạt động công khai hay trang chia sẻ công khai.',
      friendInviteLabel: 'Chọn bạn bè được xem kế hoạch này', friendInviteHint: 'Chỉ chọn được bạn bè đã kết nối; tối đa 50 người.',
      noFriendsForPlan: 'Chưa có bạn bè. Hãy thêm bạn bè trước.',
      companionPlanTag: 'Hoạt động thành viên', platformCollectedTag: 'Do nền tảng thu thập',
      companionPlanCreatedToast: 'Hoạt động đã được đăng để mọi người tìm bạn đồng hành.',
      companionPlanDeletedToast: 'Đã xóa hoạt động tìm bạn đồng hành.',
      privatePlanTag: 'Kế hoạch riêng tư', privatePlanVisibleToYou: 'Kế hoạch này chỉ hiển thị trong danh sách của bạn.',
      companionVisibilityLabel: 'Cho phép người cùng tham gia xem hồ sơ và mục này',
      companionVisibilityHint: 'Khi bật, người cũng muốn tham gia có thể xem tên hiển thị và kế hoạch này. Khách khác chỉ thấy hoạt động và số liệu tổng hợp.',
      privateLinkPrivacyNote: 'Kế hoạch riêng tư không tự tạo hoạt động công khai. Liên kết chỉ được tính ẩn danh khi có hoạt động công khai dùng cùng liên kết.',
      companionVisibilityHidden: 'Mong muốn của bạn vẫn được tính vào tổng số, nhưng người khác không thấy hồ sơ hay kế hoạch này.',
      companionVisibilitySaved: 'Đã cập nhật cài đặt chia sẻ với người đồng hành.', companionListHeading: 'Những người cũng muốn đi',
      companionListEmpty: 'Chỉ những người khác chọn chia sẻ thông tin mới xuất hiện ở đây.',
      planRequiresAccount: 'Hãy đăng nhập để tạo kế hoạch. Kế hoạch sẽ được lưu vào tài khoản của bạn.',
      activityNeedsOrganizer: 'Cần quyền tổ chức để đăng hoạt động cộng đồng.',
      activityNeedsManagedCommunity: 'Bạn cần có cộng đồng do mình quản lý để đăng hoạt động.',
      privatePlanCreatedToast: 'Kế hoạch riêng tư đã được lưu vào tài khoản.', privatePlanDeletedToast: 'Đã xóa kế hoạch riêng tư.',
      eventFormPrivateFootnote: 'Kế hoạch này không được đăng công khai. Nếu có liên kết sự kiện trùng khớp, người quan tâm chỉ xem được mục này khi bạn bật chia sẻ; nếu tắt, sự quan tâm chỉ được tính ẩn danh.',
      eventFormCompanionFootnote: 'Đây là hoạt động công khai do thành viên tạo. Người cùng tham gia chỉ thấy hồ sơ của bạn khi bạn bật chia sẻ.',
      eventFormActivityFootnote: 'Hoạt động được chia sẻ với cộng đồng đã chọn; chỉ người cũng muốn tham gia và chọn chia sẻ mới thấy thông tin người tham gia.',
      eventLinkLabel: 'Liên kết sự kiện hoặc vé (không bắt buộc)', eventLinkPlaceholder: 'Dán liên kết trang sự kiện', readEventLink: 'Đọc chi tiết',
      eventLinkHint: 'Dán liên kết Luma, Eventbrite, KKTIX, Accupass hoặc nền tảng khác để điền thông tin có trong URL. “Đọc chi tiết” chỉ thử đọc metadata công khai của một số nền tảng bằng yêu cầu trực tiếp từ trình duyệt, không qua backend MeetUGo; trang nguồn có thể chặn. Vé vẫn ở nền tảng gốc.',
      eventLinkReading: 'Đang kiểm tra thông tin sự kiện công khai…',
      eventLinkDetected: 'Đã nhận diện {provider} và điền thông tin trong URL; chọn “Đọc chi tiết” để thử đọc trang công khai.',
      eventLinkDetectedUnknown: 'Đã thêm liên kết và điền thông tin có thể suy ra từ URL; chỉ hỗ trợ đọc trang công khai của một số nền tảng.',
      eventLinkImported: 'Đã nhập thông tin có thể đọc từ {provider}. Hãy kiểm tra các trường bên dưới; vé vẫn được bán trên {provider}.',
      eventLinkPartial: 'Đã nhận diện {provider}. Trang giới hạn quyền truy cập từ trình duyệt nên chỉ điền được thông tin trong liên kết. Hãy kiểm tra và bổ sung phần còn thiếu.',
      eventLinkUnsupported: 'Liên kết sẽ được giữ trong bản nháp. Chưa hỗ trợ đọc trang {provider}; ứng dụng đã điền thông tin có thể suy ra từ URL.',
      eventLinkInvalid: 'Vui lòng nhập liên kết sự kiện hợp lệ bắt đầu bằng http:// hoặc https://.',
      eventLinkReadFailed: 'Không thể đọc trang sự kiện lúc này. Liên kết vẫn nằm trong bản nháp; chỉ cần bổ sung thông tin còn thiếu.',
      eventLinkSource: 'Xem sự kiện và vé trên {provider}', eventLinkSourceGeneric: 'Xem sự kiện và vé trên trang gốc',
      eventLinkRequiresAccount: 'Hãy đăng nhập để xem liên kết sự kiện và đăng ký chính thức.',
      registrationReminderKicker: 'TRƯỚC KHI THAM GIA', registrationReminderTitle: 'Hãy đăng ký trên trang sự kiện chính thức',
      registrationReminderCopy: 'Phản hồi trên MeetUGo chỉ ghi nhận mong muốn đi cùng, không phải đăng ký sự kiện hay mua vé. Hãy hoàn tất đăng ký trên trang chính thức của ban tổ chức.',
      registrationReminderLink: 'Mở trang sự kiện trên {provider}', registrationReminderDismiss: 'Quay lại MeetUGo',
      planName: 'Tên kế hoạch', planNamePlaceholder: 'Ví dụ: Thứ Bảy cùng ghé hiệu sách', communityLabel: 'Cộng đồng', dateTimeLabel: 'Ngày và giờ bắt đầu', endDateTimeLabel: 'Ngày và giờ kết thúc (không bắt buộc)',
      endTimeHint: 'Để trống nếu muốn kế hoạch kết thúc sau giờ bắt đầu 2 tiếng.', eventStartRequired: 'Vui lòng nhập ngày và giờ bắt đầu.', eventEndBeforeStart: 'Giờ kết thúc phải sau giờ bắt đầu.',
      timeZoneLabel: 'Múi giờ', timeZoneHint: 'Giờ của kế hoạch dùng múi giờ đã chọn. Mặc định mới được ipapi.co ước tính từ IP mạng (dịch vụ này nhận IP của bạn); VPN hoặc định tuyến di động có thể ảnh hưởng. Nếu không khả dụng, dùng múi giờ thiết bị; bạn có thể đổi thủ công.',
      networkTimeZoneChecking: 'Đang ước tính múi giờ từ IP mạng…',
      networkTimeZoneApplied: 'Múi giờ ước tính qua mạng: {zone}. Bạn có thể đổi thủ công.',
      networkTimeZonePreserved: 'Đã phát hiện {zone}, nhưng giữ lựa chọn hiện tại vì bạn đã chọn múi giờ hoặc nhập thời gian.',
      networkTimeZoneFallback: 'Không thể ước tính múi giờ mạng; dùng cài đặt thiết bị ({zone}).',
      networkTimeZoneManual: 'Đã giữ lựa chọn múi giờ thủ công của bạn.',
      invalidTimeInZone: 'Thời gian địa phương này không tồn tại trong múi giờ đã chọn do đổi giờ. Vui lòng chọn thời gian khác.',
      dateTbd: 'Chưa có ngày', dateTbdShort: 'Chưa rõ',
      locationLabel: 'Địa điểm hoặc điểm hẹn', locationPlaceholder: 'Ví dụ: Quận 1; sẽ xác nhận điểm hẹn sau',
      locationSearchLabel: 'Tìm địa điểm hoặc ghim trên bản đồ', locationSearchPlaceholder: 'Tìm địa điểm hoặc địa chỉ', locationSearchButton: 'Tìm',
      locationMapHint: 'Tìm địa điểm, chọn kết quả hoặc chạm bản đồ để ghim. Dùng phím mũi tên để di chuyển, +/− để phóng to và Enter để ghim ở giữa.',
      locationMapLabel: 'Bộ chọn địa điểm trên bản đồ', mapZoomIn: 'Phóng to', mapZoomOut: 'Thu nhỏ',
      locationMapPrivacy: 'Bản đồ và tìm kiếm địa điểm do cộng đồng OpenStreetMap cung cấp. Tránh tìm địa điểm riêng tư nhạy cảm.',
      mapSearchMinLength: 'Nhập ít nhất 3 ký tự để tìm kiếm.', mapSearching: 'Đang tìm trên OpenStreetMap…',
      mapNoResults: 'Không tìm thấy địa điểm. Hãy thử từ khóa khác hoặc ghim trực tiếp trên bản đồ.', mapNoUsableResults: 'Không tìm thấy địa điểm phù hợp.',
      mapChooseResult: 'Chọn một kết quả để đặt ghim.', mapSearchUnavailable: 'Không thể tìm địa điểm lúc này. Bạn vẫn có thể kéo bản đồ và đặt ghim.',
      mapPinSelected: 'Đã đặt ghim tại {latitude}, {longitude}.',
      sharePlan: 'Chia sẻ trang công khai', shareCopied: 'Đã sao chép liên kết kế hoạch công khai.', shareCopyFailed: 'Không sao chép được. Hãy mở trang chia sẻ rồi sao chép địa chỉ.',
      openMapLocation: 'Mở bản đồ địa điểm',
      descriptionLabel: 'Thông tin thêm', eventDescriptionPlaceholder: 'Bạn muốn làm gì? Cần mang theo gì không?',
      cancel: 'Hủy', eventFormFootnote: 'Người tổ chức đã đăng nhập có thể chia sẻ kế hoạch; kế hoạch minh họa chỉ lưu trong trình duyệt này.',
      communityDialogKicker: 'BẮT ĐẦU MỘT NHÓM', communityDialogTitle: 'Tạo cộng đồng',
      communityDialogCopy: 'Tạo một nhóm nhỏ để thử lên kế hoạch cùng những người bạn muốn kết nối.',
      communityNameLabel: 'Tên cộng đồng', communityNamePlaceholder: 'Ví dụ: Nhóm đi bộ cuối tuần Sài Gòn', cityLabel: 'Thành phố',
      topicLabel: 'Chủ đề', topicPlaceholder: 'Ví dụ: dã ngoại, thiết kế', communityDescriptionLabel: 'Giới thiệu cộng đồng',
      communityDescriptionPlaceholder: 'Mô tả ngắn gọn những hoạt động mọi người có thể cùng làm.',
      communityFormFootnote: 'Người tổ chức có thể tạo cộng đồng công khai; ở chế độ minh họa, biểu mẫu chỉ lưu dữ liệu trên thiết bị.',
      eventCountOne: 'kế hoạch', eventCountMany: 'kế hoạch',
      communityCount: '{joined} đã tham gia · {discover} có thể khám phá', sampleTag: 'Dữ liệu mẫu', createdTag: 'Kế hoạch của bạn',
      intentGoingStatus: 'Bạn quan tâm nhưng chưa xác nhận tham gia', intentTogetherStatus: 'Bạn đang tìm người đi cùng', intentTogetherJoinedStatus: 'Bạn đã tham gia cùng mọi người', intentEmptyStatus: 'Chưa có phản hồi',
      intentGoingButton: 'Quan tâm, chưa xác nhận', intentGoingSelected: '✓ Quan tâm', intentTogetherButton: 'Tìm người đi cùng', intentTogetherJoinButton: 'Tham gia nhóm', intentTogetherSelected: '✓ Đang tìm bạn', intentTogetherJoinedSelected: '✓ Đã tham gia nhóm',
      deleteEvent: 'Xóa', deleteEventLabel: 'Xóa {title}', unclassified: 'Cộng đồng chưa phân loại',
      locationTbd: 'Địa điểm sẽ được xác nhận', eventEmptyMineTitle: 'Bạn chưa phản hồi kế hoạch nào',
      eventEmptyMineCopy: 'Chọn “Quan tâm, chưa xác nhận” hoặc “Tìm người đi cùng” ở kế hoạch bạn quan tâm.',
      eventEmptyTitle: 'Chưa có kế hoạch sắp tới', eventEmptyCopy: 'Hãy tạo một kế hoạch nhỏ và rủ mọi người trong cộng đồng tham gia.',
      firstPlan: 'Tạo kế hoạch đầu tiên', sampleCommunityFallback: 'Cộng đồng sở thích', communityDescriptionFallback: 'Thêm phần giới thiệu ngắn để mọi người biết cộng đồng này có thể cùng làm gì.',
      sampleCommunity: 'Cộng đồng mẫu', localCreated: 'Tạo trên thiết bị này', joinedButton: '✓ Đã tham gia', joinButton: 'Tham gia cộng đồng',
      storageUnavailable: 'Không thể lưu dữ liệu trong trình duyệt. Hãy kiểm tra dung lượng hoặc cài đặt quyền riêng tư.',
      goingToast: 'Đã ghi nhận sự quan tâm; bạn chưa xác nhận tham gia.', togetherToast: 'Bạn đang tìm người đi cùng.', togetherJoinedToast: 'Bạn đã tham gia cùng mọi người.', responseRemovedToast: 'Đã hủy phản hồi này.',
      communityJoinedToast: 'Đã tham gia “{name}”.', communityLeftToast: 'Đã rời “{name}”.',
      planRemovedToast: 'Kế hoạch đã được xóa khỏi thiết bị này.', joinBeforePlanToast: 'Hãy tham gia hoặc tạo cộng đồng trước khi thêm kế hoạch.',
      joinCommunityToRespond: 'Hãy tham gia cộng đồng “{name}” trong mục Cộng đồng trước khi phản hồi kế hoạch.',
      futureDateToast: 'Vui lòng chọn ngày và giờ trong tương lai.', planCreatedToast: 'Đã tạo kế hoạch. Dữ liệu chỉ được lưu trên thiết bị này.',
      communityCreatedToast: 'Đã tạo “{name}”.', defaultCity: 'Thành phố Hồ Chí Minh',
      demoDesignName: 'Cà phê & Thiết kế Sài Gòn', demoDesignCity: 'Thành phố Hồ Chí Minh', demoDesignTopic: 'Cà phê · Thiết kế',
      demoDesignDescription: 'Chia sẻ quán cà phê yêu thích, triển lãm và ý tưởng mới trong thành phố.',
      demoOutdoorsName: 'Cuối tuần thong thả ngoài trời', demoOutdoorsCity: 'Thành phố Hồ Chí Minh', demoOutdoorsTopic: 'Đi bộ · Ngoài trời',
      demoOutdoorsDescription: 'Đi dạo thong thả, khám phá nơi gần thành phố và tham gia hoạt động ngoài trời nhẹ nhàng.',
      demoReadingName: 'Góc đọc sách giữa lòng thành phố', demoReadingCity: 'Thành phố Hồ Chí Minh', demoReadingTopic: 'Sách · Văn hóa',
      demoReadingDescription: 'Chia sẻ một cuốn sách bạn mới yêu thích và gặp gỡ những người thích đọc.',
      demoEvent1Title: 'Cà phê cuối tuần: thử một quán mới', demoEvent1Location: 'Thảo Điền · Điểm hẹn sẽ được xác nhận',
      demoEvent1Description: 'Chọn một quán mà mọi người chưa từng ghé, cùng uống cà phê và trò chuyện.',
      demoEvent2Title: 'Đi dạo ven sông và ngắm hoàng hôn', demoEvent2Location: 'Lối đi ven sông, Quận 2',
      demoEvent2Description: 'Đi bộ nhẹ nhàng, không cần chuẩn bị đặc biệt. Nếu trời mưa, nhóm có thể dời lịch.',
      demoEvent3Title: 'Khám phá phiên chợ thiết kế cuối tuần', demoEvent3Location: 'Quận 1 · Cổng vào khu chợ',
      demoEvent3Description: 'Khám phá sản phẩm của các nhà sáng tạo địa phương; bạn có thể ở lại bao lâu tùy thích.',
    },
  };

  const DEFAULT_CITIES = ['Ho Chi Minh City', '胡志明市', 'Thành phố Hồ Chí Minh'];
  const demoCommunityKeys = {
    'demo-design': { name: 'demoDesignName', city: 'demoDesignCity', topic: 'demoDesignTopic', description: 'demoDesignDescription' },
    'demo-outdoors': { name: 'demoOutdoorsName', city: 'demoOutdoorsCity', topic: 'demoOutdoorsTopic', description: 'demoOutdoorsDescription' },
    'demo-reading': { name: 'demoReadingName', city: 'demoReadingCity', topic: 'demoReadingTopic', description: 'demoReadingDescription' },
  };
  const demoEventKeys = {
    'demo-event-1': { title: 'demoEvent1Title', location: 'demoEvent1Location', description: 'demoEvent1Description' },
    'demo-event-2': { title: 'demoEvent2Title', location: 'demoEvent2Location', description: 'demoEvent2Description' },
    'demo-event-3': { title: 'demoEvent3Title', location: 'demoEvent3Location', description: 'demoEvent3Description' },
  };

  let language = i18n.initial();
  let currentView = 'plans';
  let selectedManagedCommunityId = null;
  let selectedToolActivityId = '';
  let toolStoreController = null;
  let planListMode = 'discover';
  let planListModeChosen = false;
  let activePeriod = 'upcoming';
  let toastTimeout;
  let isReadingEventLink = false;
  let linkImportStatusCopy = null;
  const autoPrefilled = {};
  let localState = null;
  let state;
  let cloudViewActive = false;
  let accountServiceReady = false;
  let accountLoading = false;
  let accountLoadSequence = 0;
  let accountMessage = null;
  let authMode = 'signin';
  let authView = 'credentials';
  let authBusy = false;
  let passwordUpdateBusy = false;
  let confirmationResendBusy = false;
  let shareJoinPromise = null;
  let shareJoinInProgressKey = '';
  let activityRegistrationRouteProcessingKey = '';
  let activityRegistrationContext = null;
  let registrationFieldDrafts = [];
  let planType = 'personal';
  let selectedFriendInviteeIds = [];
  let managerInvitationProcessing = null;
  let managerInvitationDialogContext = null;
  let communityRosterState = { communityId: '', loading: false, loaded: false, members: [], error: false };
  let mapPicker = null;
  let networkTimeZoneLookupStarted = false;
  let networkTimeZoneLookupComplete = false;
  let networkTimeZoneLookupPromise = null;
  let networkPlanTimeZone = '';
  let timeZoneSelectionChanged = false;
  let editingEventId = null;
  let editingCommunityId = null;
  let eventEndWasAutoFilled = false;
  let resetResendBusy = false;
  let showResendConfirmation = false;
  let organizerRequestFormOpen = false;
  let account = { user: null, profile: null, organizerRequests: [], adminRequests: [], managerInvitations: [], error: null };

  const t = (key, values = {}) => {
    let message = copy[language][key] ?? accountCopy[language]?.[key] ?? copy.en[key] ?? accountCopy.en?.[key] ?? key;
    Object.entries(values).forEach(([name, value]) => {
      message = message.replaceAll(`{${name}}`, String(value));
    });
    return message;
  };

  const dateAt = (daysAhead, hour, minute = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };

  const seedState = () => ({
    version: 1,
    communities: [
      { id: 'demo-design', name: 'Saigon Coffee & Design', city: 'Ho Chi Minh City', topic: 'Coffee · Design', description: 'Share favorite cafés, exhibitions, and fresh ideas around the city.', joined: true, sample: true },
      { id: 'demo-outdoors', name: 'Easy Weekend Outdoors', city: 'Ho Chi Minh City', topic: 'Walks · Outdoors', description: 'Unhurried walks, short trips nearby, and relaxed outdoor plans.', joined: true, sample: true },
      { id: 'demo-reading', name: 'The City’s Reading Corner', city: 'Ho Chi Minh City', topic: 'Books · Culture', description: 'Swap a recent favorite and meet new people who love to read.', joined: false, sample: true },
    ],
    events: [
      { id: 'demo-event-1', communityId: 'demo-design', title: 'A slow coffee: let’s try a new café', startsAt: dateAt(2, 9, 30), timeZone: timeZones.deviceTimeZone(), location: 'Thao Dien · Meeting point to be confirmed', description: 'Pick a café that is new to everyone, enjoy a coffee, and catch up.', sample: true },
      { id: 'demo-event-2', communityId: 'demo-outdoors', title: 'Riverside walk and sunset', startsAt: dateAt(4, 16, 0), timeZone: timeZones.deviceTimeZone(), location: 'Riverside path, District 2', description: 'An easy stroll with no special gear needed. We can reschedule if it rains.', sample: true },
      { id: 'demo-event-3', communityId: 'demo-design', title: 'Browse a weekend design market', startsAt: dateAt(6, 14, 0), timeZone: timeZones.deviceTimeZone(), location: 'District 1 · Market entrance', description: 'See what local creators are making; stay for as long as you like.', sample: true },
    ],
  });

  function normalizeLocalPlanTimes(savedState) {
    let changed = false;
    const events = savedState.events.map((event) => {
      const endsAt = planTimes.normalizeEndAt(event?.startsAt, event?.endsAt);
      if (endsAt !== String(event?.endsAt || '')) changed = true;
      return { ...event, endsAt };
    });
    return { state: { ...savedState, events }, changed };
  }

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === 1 && Array.isArray(saved.communities) && Array.isArray(saved.events)) {
        const normalized = normalizeLocalPlanTimes(saved);
        if (normalized.changed) {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized.state)); } catch (_) { /* Keep the in-memory migration. */ }
        }
        return normalized.state;
      }
    } catch (_) { /* Recover from disabled storage or an older/corrupt local value. */ }
    return normalizeLocalPlanTimes(seedState()).state;
  }

  localState = readState();
  state = localState;

  function saveState() {
    let savedState = state;
    if (cloudViewActive) {
      const deviceCommunities = state.communities.filter((community) => !community.cloud);
      const deviceEvents = state.events.filter((event) => !event.cloud);
      if (account.user) {
        // Do not persist a signed-in user's sample responses into shared device storage.
        savedState = {
          version: 1,
          communities: [
            ...localState.communities.filter((community) => community.sample),
            ...deviceCommunities.filter((community) => community.localCreated && !community.sample),
          ],
          events: [
            ...localState.events.filter((event) => event.sample),
            ...deviceEvents.filter((event) => event.localCreated && !event.sample),
          ],
        };
      } else {
        savedState = { version: 1, communities: deviceCommunities, events: deviceEvents };
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
      localState = savedState;
      return true;
    } catch (_) {
      showToast(t('storageUnavailable'));
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[character]));
  }

  const EVENT_PROVIDERS = [
    { label: 'Luma', domains: ['lu.ma', 'luma.com'] },
    { label: 'Eventbrite', domains: ['eventbrite.com', 'eventbrite.co.uk', 'eventbrite.com.au', 'eventbrite.ca', 'eventbrite.sg', 'eventbrite.vn'] },
    { label: 'KKTIX', domains: ['kktix.cc', 'kktix.com'] },
    { label: 'Accupass', domains: ['accupass.com'] },
    { label: 'Ticketbox', domains: ['ticketbox.vn'] },
    { label: 'Ticketmelon', domains: ['ticketmelon.com'] },
    { label: 'Ticketmaster', domains: ['ticketmaster.com', 'ticketmaster.vn'] },
    { label: 'Meetup', domains: ['meetup.com'] },
    { label: 'Facebook Events', domains: ['facebook.com', 'fb.me'] },
  ];

  function safeEventUrl(value) {
    try {
      const url = new URL(String(value || '').trim());
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return null;
      return url;
    } catch (_) {
      return null;
    }
  }

  function eventProvider(url) {
    const hostname = url.hostname.toLowerCase();
    const known = EVENT_PROVIDERS.find((provider) => provider.domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)));
    return known ? { ...known, supported: true } : { label: hostname.replace(/^www\./, ''), supported: false };
  }

  function queryValue(url, names) {
    for (const name of names) {
      const value = url.searchParams.get(name);
      if (value && value.trim()) return value.trim();
    }
    return '';
  }

  function tidyEventText(value, limit = 500) {
    return String(value || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, limit);
  }

  function titleFromEventUrl(url, provider) {
    const pathParts = url.pathname.split('/').filter(Boolean).map((part) => {
      try { return decodeURIComponent(part); } catch (_) { return part; }
    });
    const ignored = new Set(['event', 'events', 'ticket', 'tickets', 'e', 'detail', 'details', 'listing']);
    let slug = [...pathParts].reverse().find((part) => !ignored.has(part.toLowerCase())) || '';
    if (provider.label === 'Eventbrite') slug = slug.replace(/-tickets?(?:-\d+)?$/i, '');
    slug = slug.replace(/[-_](?:20\d{2}[-_]?\d{2}[-_]?\d{2})(?:[-_].*)?$/i, '');
    slug = slug.replace(/[-_](?:\d{8,}|[a-f0-9]{8,})$/i, '');
    slug = slug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!slug || /^\d+$/.test(slug)) return '';
    return slug.replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase());
  }

  function parseEventLinkDate(value) {
    const raw = String(value || '').trim();
    const result = (startsAt = '', localDateTime = '') => ({ startsAt, localDateTime });
    if (!raw || /^\d{4}-\d{2}-\d{2}$/.test(raw)) return result();
    if (/^\d{10,13}$/.test(raw)) {
      const stamp = Number(raw) * (raw.length === 10 ? 1000 : 1);
      const date = new Date(stamp);
      return Number.isNaN(date.getTime()) ? result() : result(date.toISOString());
    }

    const naiveLocal = /^(\d{4,6})-(\d{2})-(\d{2})[Tt ](\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(raw);
    if (naiveLocal) {
      const [, year, month, day, hour, minute] = naiveLocal;
      const localDateTime = `${year}-${month}-${day}T${hour.padStart(2, '0')}:${minute}`;
      const startsAt = timeZones.localDateTimeToIso(localDateTime, getSelectedTimeZone());
      return startsAt ? result(startsAt, localDateTime) : result();
    }

    if (!/\d[Tt ]\d{1,2}:\d{2}/.test(raw)) return result();
    const date = new Date(raw);
    return Number.isNaN(date.getTime()) ? result() : result(date.toISOString());
  }

  function eventDetailsFromUrl(url, provider) {
    const title = queryValue(url, ['title', 'eventTitle', 'event_name', 'eventName', 'name']) || titleFromEventUrl(url, provider);
    const parsedStart = parseEventLinkDate(queryValue(url, ['startDate', 'start_date', 'startsAt', 'startAt', 'event_start', 'eventStart', 'start', 'datetime', 'date']));
    const location = queryValue(url, ['location', 'venue', 'place', 'address']);
    const description = queryValue(url, ['description', 'summary']);
    return {
      title: tidyEventText(title, 90),
      startsAt: parsedStart.startsAt,
      startsAtLocal: parsedStart.localDateTime,
      location: tidyEventText(location, 120),
      description: tidyEventText(description, 500),
    };
  }

  function findStructuredEvent(value, matches = []) {
    if (Array.isArray(value)) {
      value.forEach((item) => findStructuredEvent(item, matches));
    } else if (value && typeof value === 'object') {
      const type = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
      if (type.some((item) => typeof item === 'string' && /Event$/i.test(item)) && value.name) matches.push(value);
      Object.values(value).forEach((item) => findStructuredEvent(item, matches));
    }
    return matches[0] || null;
  }

  function structuredLocation(location) {
    if (!location) return '';
    if (typeof location === 'string') return location;
    if (Array.isArray(location)) return location.map(structuredLocation).filter(Boolean).join(' · ');
    const address = location.address;
    if (typeof address === 'string') return [location.name, address].filter(Boolean).join(' · ');
    const parts = address && typeof address === 'object'
      ? [address.streetAddress, address.addressLocality, address.addressRegion, typeof address.addressCountry === 'object' ? address.addressCountry.name : address.addressCountry]
      : [];
    return [location.name, ...parts].filter(Boolean).join(' · ');
  }

  function parsePublicEventPage(markup) {
    const parsed = new DOMParser().parseFromString(markup, 'text/html');
    const meta = (...selectors) => {
      for (const selector of selectors) {
        const content = parsed.querySelector(selector)?.getAttribute('content');
        if (content && content.trim()) return content.trim();
      }
      return '';
    };
    let structured = null;
    parsed.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
      if (structured) return;
      try { structured = findStructuredEvent(JSON.parse(script.textContent)); } catch (_) { /* Ignore invalid or unrelated JSON-LD. */ }
    });
    const pageTitle = parsed.querySelector('title')?.textContent || '';
    const location = structuredLocation(structured?.location);
    const parsedStart = parseEventLinkDate(structured?.startDate || meta('meta[property="event:start_time"]'));
    return {
      title: tidyEventText(structured?.name || meta('meta[property="og:title"]', 'meta[name="twitter:title"]') || pageTitle, 90),
      startsAt: parsedStart.startsAt,
      startsAtLocal: parsedStart.localDateTime,
      location: tidyEventText(location || meta('meta[property="event:location"]'), 120),
      description: tidyEventText(structured?.description || meta('meta[property="og:description"]', 'meta[name="description"]'), 500),
    };
  }

  async function fetchPublicEventPage(url) {
    if (typeof window.fetch !== 'function' || typeof window.DOMParser !== 'function') return null;
    const controller = typeof window.AbortController === 'function' ? new window.AbortController() : null;
    const timeout = window.setTimeout(() => controller?.abort(), 6000);
    try {
      const response = await window.fetch(url.href, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        headers: { Accept: 'text/html,application/xhtml+xml' },
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (!response.ok || !/text\/html|application\/xhtml\+xml/i.test(response.headers.get('content-type') || '')) return null;
      const contentLength = Number(response.headers.get('content-length') || 0);
      if (contentLength > 2_000_000) return null;
      const markup = await response.text();
      if (markup.length > 2_000_000) return null;
      return parsePublicEventPage(markup);
    } catch (_) {
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function prefillEventField(id, value) {
    const field = $(`#${id}`);
    const previousAutoValue = autoPrefilled[id] || '';
    if (!field) return;
    if (!field.value.trim() || field.value === previousAutoValue) {
      field.value = value || '';
      autoPrefilled[id] = value || '';
    }
  }

  function applyEventPrefill(details) {
    prefillEventField('eventTitle', details.title);
    const startField = $('#eventStart');
    const previousAutoStart = autoPrefilled.eventStart || '';
    const canPrefillStart = Boolean(startField && (!startField.value.trim() || startField.value === previousAutoStart));
    const importedStart = details.startsAt
      ? details.startsAtLocal || toLocalInput(details.startsAt, getSelectedTimeZone())
      : '';
    prefillEventField('eventStart', importedStart);
    if (canPrefillStart && importedStart && details.startsAt && startField.value === importedStart) {
      autoPrefilled.eventStartInstant = details.startsAt;
      autoPrefilled.eventStartLocal = details.startsAtLocal || '';
    } else {
      delete autoPrefilled.eventStartInstant;
      delete autoPrefilled.eventStartLocal;
    }
    const locationField = $('#eventLocation');
    const previousLocation = locationField?.value || '';
    prefillEventField('eventLocation', details.location);
    if (locationField && locationField.value !== previousLocation) {
      mapPicker?.setValue('', '', locationField.value);
    }
    prefillEventField('eventDescription', details.description);
    syncPlanEndTime();
  }

  function updateImportedEventTimeForZone() {
    const field = $('#eventStart');
    if (!field || !autoPrefilled.eventStart || field.value !== autoPrefilled.eventStart) return;
    const nextValue = autoPrefilled.eventStartLocal
      || toLocalInput(autoPrefilled.eventStartInstant, getSelectedTimeZone());
    if (!nextValue) return;
    field.value = nextValue;
    autoPrefilled.eventStart = nextValue;
    syncPlanEndTime();
  }

  function setLinkImportStatus(key = '', values = {}, state = 'info') {
    linkImportStatusCopy = key ? { key, values, state } : null;
    renderLinkImportStatus();
  }

  function renderLinkImportStatus() {
    const status = $('#linkImportStatus');
    if (!status) return;
    const copyState = linkImportStatusCopy;
    status.textContent = copyState ? t(copyState.key, copyState.values) : '';
    if (copyState) status.dataset.state = copyState.state;
    else delete status.dataset.state;
  }

  function getCommunity(id) {
    return state.communities.find((community) => community.id === id);
  }

  function communityValue(community, field) {
    const key = community?.sample ? demoCommunityKeys[community.id]?.[field] : null;
    if (key) return t(key);
    return community?.[field] || '';
  }

  function eventValue(event, field) {
    const key = event?.sample ? demoEventKeys[event.id]?.[field] : null;
    if (key) return t(key);
    return event?.[field] || '';
  }

  function applyTranslations() {
    document.documentElement.lang = i18n.tags[language];
    $$('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$('[data-i18n-placeholder]').forEach((node) => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    $$('[data-i18n-aria-label]').forEach((node) => { node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel)); });
    $$('[data-i18n-alt]').forEach((node) => { node.setAttribute('alt', t(node.dataset.i18nAlt)); });
    $$('[data-i18n-content]').forEach((node) => { node.setAttribute('content', t(node.dataset.i18nContent)); });
    const languageSelect = $('#languageSelect');
    languageSelect.value = language;
    languageSelect.setAttribute('aria-label', `${t('languageLabel')}: ${i18n.labels[language]}`);
    languageSelect.title = `English · 繁體中文 · Tiếng Việt`;
    const cityInput = $('#communityCity');
    if (cityInput && (!cityInput.value.trim() || DEFAULT_CITIES.includes(cityInput.value.trim()))) {
      cityInput.value = t('defaultCity');
    }
    document.title = t('appTitle');
    renderLinkImportStatus();
  }

  function setLanguage(nextLanguage, persist = true) {
    language = i18n.normalize(nextLanguage) || 'en';
    if (persist) i18n.save(language);
    applyTranslations();
    if (state) render();
    if (isSignedIn() && backend?.available) {
      backend.saveLocale(account.user.id, language).catch((error) => console.warn('Could not save account language preference.', error));
    }
  }

  function dateParts(value, timeZone = '') {
    return timeZones.formatDateParts(value, timeZone, i18n.locales[language]);
  }

  function dateTimeRange(startsAt, endsAt, timeZone = '') {
    const start = startsAt ? dateParts(startsAt, timeZone) : null;
    if (!start) return null;
    const normalizedEndAt = planTimes.normalizeEndAt(startsAt, endsAt);
    const end = normalizedEndAt ? dateParts(normalizedEndAt, timeZone) : null;
    if (!end) return { start, end: null, text: `${start.full} · ${start.time}`, timeZoneLabel: start.timeZoneLabel };
    const sameDate = start.full === end.full;
    return {
      start,
      end,
      text: sameDate
        ? `${start.full} · ${start.time}–${end.time}`
        : `${start.full} · ${start.time} – ${end.full} · ${end.time}`,
      timeZoneLabel: start.timeZoneLabel === end.timeZoneLabel
        ? start.timeZoneLabel
        : `${start.timeZoneLabel} → ${end.timeZoneLabel}`,
    };
  }

  function activityStartTime(event) {
    return event.startsAt ? Date.parse(event.startsAt) : Number.NaN;
  }

  function activityEndTime(event) {
    const endsAt = planTimes.normalizeEndAt(event.startsAt, event.endsAt);
    return endsAt ? Date.parse(endsAt) : Number.NaN;
  }

  function accessibleEvents() {
    const joined = new Set(state.communities.filter((community) => community.joined).map((community) => community.id));
    const communityById = new Map(state.communities.map((community) => [community.id, community]));
    return state.events.filter((event) => {
      if (event.personal) return Boolean(event.localCreated || event.userId === account.user?.id);
      if (event.friendPlan) return Boolean(isSignedIn() && (event.ownerId === account.user.id
        || (event.friendPlanInviteeIds || []).includes(account.user.id)));
      const community = communityById.get(event.communityId);
      const communityStatus = community?.status || event.communityStatus;
      const communityVisibility = community?.visibility || event.communityVisibility;
      if (event.cloud && !event.companionActivity && communityStatus !== 'active') return false;
      const isPublicCloudPlan = event.cloud && communityVisibility === 'public';
      const isPublicCompanionPlan = event.cloud && event.companionActivity;
      const hasRegistration = Boolean(event.registrationStatus);
      return Boolean(event.sample || event.localCreated || joined.has(event.communityId) || event.managerAccess || event.canManage
        || isPublicCloudPlan || isPublicCompanionPlan || hasRegistration);
    });
  }

  function isMyScheduleEvent(event) {
    if (event.sample) return false;
    if (event.personal) return Boolean(event.localCreated || event.userId === account.user?.id);
    if (event.friendPlan) return friendPlanListing.isInMySchedule(event, account.user?.id, isSignedIn());
    if (event.localCreated) return true;
    if (!isSignedIn()) return false;
    return Boolean(['pending', 'approved'].includes(event.registrationStatus)
      || event.intent || event.created_by === account.user.id
      || (event.companionActivity && event.canManage));
  }

  function hasPersonalSchedule() {
    return accessibleEvents().some(isMyScheduleEvent);
  }

  function syncPlanListMode() {
    const hasSchedule = hasPersonalSchedule();
    if (planListMode === 'mine' && !hasSchedule) {
      planListMode = 'discover';
      planListModeChosen = false;
    } else if (!planListModeChosen) {
      planListMode = hasSchedule ? 'mine' : 'discover';
    }
  }

  function showMySchedule() {
    planListMode = 'mine';
    planListModeChosen = false;
    activePeriod = 'upcoming';
    $('#communityFilter').value = 'all';
  }

  function syncSchedulePresentation(hasSchedule = hasPersonalSchedule()) {
    const scheduleOnly = hasSchedule && planListMode === 'mine';
    const plansActive = !$('#plansView').hidden;
    $('#plansView').classList.toggle('is-schedule-only', scheduleOnly);
    document.body.classList.toggle('is-schedule-focused', scheduleOnly && plansActive);
    const notice = $('.local-notice');
    if (notice) notice.hidden = scheduleOnly && plansActive;
    const footer = $('.app-footer');
    if (footer) footer.hidden = scheduleOnly && plansActive;
  }

  function planEventsForCurrentMode(period = activePeriod) {
    const accessible = accessibleEvents();
    const hasRealActivities = accessible.some((event) => !event.sample);
    let events = planListMode === 'mine'
      ? accessible.filter(isMyScheduleEvent)
      : accessible.filter((event) => !event.personal);

    if (planListMode === 'discover') {
      if (hasRealActivities) events = events.filter((event) => !event.sample);
      else if (period === 'upcoming') events = events.filter((event) => event.sample);
      else events = events.filter((event) => !event.sample);
    }

    const now = Date.now();
    events = events.filter((event) => {
      const endsAt = activityEndTime(event);
      return period === 'past'
        ? Number.isFinite(endsAt) && endsAt < now
        : !Number.isFinite(endsAt) || endsAt >= now;
    });
    return events.sort((a, b) => {
      const aTime = activityStartTime(a);
      const bTime = activityStartTime(b);
      const aOrder = Number.isFinite(aTime) ? aTime : Number.POSITIVE_INFINITY;
      const bOrder = Number.isFinite(bTime) ? bTime : Number.POSITIVE_INFINITY;
      return period === 'past' ? bOrder - aOrder : aOrder - bOrder;
    });
  }

  function roleLabel(role) {
    return t(role === 'admin' ? 'roleAdmin' : role === 'organizer' ? 'roleOrganizer' : 'roleMember');
  }

  function isSignedIn() {
    return Boolean(account.user && account.profile && cloudViewActive);
  }

  function sharedJoinTargetFromLocation() {
    return shareJoin?.fromSearch(window.location.search) || null;
  }

  function activityRegistrationTargetFromLocation() {
    return activityRegistration?.fromSearch(window.location.search) || null;
  }

  function managerInvitationFromLocation() {
    const query = new URLSearchParams(window.location.search);
    const id = query.get('manager_invite') || '';
    const token = query.get('manager_token') || '';
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!id && !token) return null;
    return { id, token, valid: uuidPattern.test(id) && uuidPattern.test(token) };
  }

  function hasPostAuthRoute() {
    const query = new URLSearchParams(window.location.search);
    return query.has('friend_code') || query.has('plan') || ['manage', 'tools'].includes(query.get('view'))
      || query.has('manager_invite') || Boolean(sharedJoinTargetFromLocation())
      || Boolean(activityRegistrationTargetFromLocation());
  }

  function activeManagerInvitations(workspace = {}) {
    return (workspace.managerInvitations || []).filter((invitation) => invitation?.status === 'active'
      && invitation.applies_to_me === true);
  }

  function communityManagerPermissions(invites, communityId) {
    const permissions = (invites || [])
      .filter((invitation) => invitation.scope_type === 'community' && invitation.community_id === communityId)
      .flatMap((invitation) => Array.isArray(invitation.permissions) ? invitation.permissions : []);
    return delegationAccess?.normalizePermissions(permissions, 'community') || [];
  }

  function activityManagerPermissions(invites, planId) {
    const permissions = (invites || [])
      .filter((invitation) => invitation.scope_type === 'activity' && invitation.plan_id === planId)
      .flatMap((invitation) => Array.isArray(invitation.permissions) ? invitation.permissions : []);
    return delegationAccess?.normalizePermissions(permissions, 'activity') || [];
  }

  function hasCommunityPermission(community, permission) {
    if (community?.canManageAll === true) return true;
    const permissions = delegationAccess?.communityPermissionsForStatus(
      community?.managerPermissions || [], community?.status,
    ) || [];
    return Boolean(delegationAccess?.allowsCommunity({ permissions }, permission));
  }

  function hasActivityPermission(event, permission) {
    if (!event?.communityId) return false;
    const community = getCommunity(event.communityId);
    return Boolean(delegationAccess?.allowsActivity({
      fullCommunityManager: community?.canManageAll === true,
      communityPermissions: community?.managerPermissions || [],
      activityPermissions: event?.delegatedActivityPermissions || [],
    }, permission));
  }

  function canAccessCommunityManager() {
    const hasManagedCommunities = (state?.communities || []).some((community) => community.cloud && community.managerAccess);
    return Boolean(communityAccess?.canAccessManager({
      signedIn: isSignedIn(),
      role: account.profile?.role,
      hasManagedCommunities,
    }));
  }

  function canManageCommunityRecord(community) {
    return Boolean(communityAccess?.canManageCommunity({
      signedIn: isSignedIn(),
      role: account.profile?.role,
      userId: account.user?.id,
      community,
    }));
  }

  function canEditEvent(event) {
    return Boolean(planEditor?.canEdit(event, {
      signedIn: isSignedIn(),
      userId: account.user?.id || '',
    }));
  }

  function eventPlanType(event) {
    return planEditor?.planTypeFor(event) || 'personal';
  }

  // A URL id is only a locator, never an authorization token. The workspace list
  // is already constrained by Supabase RLS; re-check the current role and owner
  // relationship before resolving a deep link to any community details.
  function managedCommunityById(communityId) {
    return communityAccess?.resolveManagedCommunity({
      signedIn: isSignedIn(),
      role: account.profile?.role,
      userId: account.user?.id,
      communityId,
      communities: state.communities,
      hasManagedCommunities: (state?.communities || []).some((community) => community.cloud && community.managerAccess),
    }) || null;
  }

  function canCreateCommunity() {
    if (account.user) return isSignedIn() && ['organizer', 'admin'].includes(account.profile?.role);
    return true;
  }

  function communitiesForPlanCreation() {
    if (account.user) {
      if (!isSignedIn()) return [];
      return state.communities.filter((community) => community.cloud && community.status === 'active'
        && hasCommunityPermission(community, 'manage_activities'));
    }
    return state.communities.filter((community) => community.joined);
  }

  function communitiesForCurrentPlanForm() {
    const communities = communitiesForPlanCreation();
    const editingEvent = editingEventId ? state.events.find((event) => event.id === editingEventId) : null;
    const currentCommunity = editingEvent?.communityId ? getCommunity(editingEvent.communityId) : null;
    if (currentCommunity && !hasCommunityPermission(currentCommunity, 'manage_activities')) {
      return [currentCommunity];
    }
    if (currentCommunity && !communities.some((community) => community.id === currentCommunity.id)) {
      communities.push(currentCommunity);
    }
    return communities;
  }

  function renderStats() {
    const signedIn = isSignedIn();
    const upcomingEventsForView = planEventsForCurrentMode('upcoming');
    const realUpcomingEvents = upcomingEventsForView.filter((event) => !event.sample);
    const publicUpcomingEvents = realUpcomingEvents.filter((event) => event.cloud);
    const upcomingCard = $('#statUpcoming').closest('.stat-card');
    const communityCard = $('#statCommunities').closest('.stat-card');
    const responseCard = $('#statIntents').closest('.stat-card');
    const statsGrid = $('.stats-grid');

    $('#statUpcoming').textContent = signedIn ? realUpcomingEvents.length : publicUpcomingEvents.length;
    $('#statCommunities').textContent = signedIn
      ? state.communities.filter((community) => community.joined && !community.sample).length
      : state.communities.filter((community) => community.cloud && !community.sample).length;
    $('#statIntents').textContent = signedIn
      ? realUpcomingEvents.filter((event) => event.intent).length
      : publicUpcomingEvents.reduce((total, event) => total + (Number(event.interestCounts?.total) || 0), 0);

    if (statsGrid) statsGrid.setAttribute('aria-label', t(signedIn ? 'summaryLabel' : 'publicSummaryLabel'));
    const upcomingLabel = upcomingCard?.querySelector('.stat-label');
    const upcomingFoot = upcomingCard?.querySelector('.stat-foot');
    const communityLabel = communityCard?.querySelector('.stat-label');
    const communityFoot = communityCard?.querySelector('.stat-foot');
    const responseLabel = responseCard?.querySelector('.stat-label');
    const responseFoot = responseCard?.querySelector('.stat-foot');
    if (upcomingLabel) upcomingLabel.textContent = t(signedIn ? 'upcomingPlans' : 'publicUpcomingPlans');
    if (upcomingFoot) upcomingFoot.textContent = t(signedIn ? 'upcomingSoon' : 'publicUpcomingFoot');
    if (communityLabel) communityLabel.textContent = t(signedIn ? 'myCommunities' : 'communitiesTotalLabel');
    if (communityFoot) communityFoot.textContent = t(signedIn ? 'joinedCount' : 'publicCommunitiesFoot');
    if (responseLabel) responseLabel.textContent = t(signedIn ? 'myIntentions' : 'responsesTotalLabel');
    if (responseFoot) responseFoot.textContent = t(signedIn ? 'responsesOnAccount' : 'publicResponsesFoot');
  }

  function renderCommunityFilters() {
    const select = $('#communityFilter');
    const selected = select.value;
    const visibleCommunities = state.communities.filter((community) => (!community.cloud || community.status === 'active')
      && (community.joined || community.canManage || (community.cloud && community.visibility === 'public')));
    select.innerHTML = `<option value="all">${escapeHTML(t('allCommunities'))}</option>` + visibleCommunities.map((community) =>
      `<option value="${escapeHTML(community.id)}">${escapeHTML(communityValue(community, 'name'))}</option>`).join('');
    if ([...select.options].some((option) => option.value === selected)) select.value = selected;

    const eventCommunity = $('#eventCommunity');
    const planCommunities = communitiesForCurrentPlanForm();
    const editingEvent = editingEventId ? state.events.find((event) => event.id === editingEventId) : null;
    const communityOptions = planCommunities.map((community) =>
      `<option value="${escapeHTML(community.id)}">${escapeHTML(communityValue(community, 'name'))}</option>`);
    if (editingEvent?.communityId && !planCommunities.some((community) => community.id === editingEvent.communityId)) {
      communityOptions.push(`<option value="${escapeHTML(editingEvent.communityId)}">${escapeHTML(t('currentCommunityUnavailable'))}</option>`);
    }
    eventCommunity.innerHTML = communityOptions.join('');
    eventCommunity.disabled = planType !== 'activity' || (!planCommunities.length && !editingEvent?.communityId);
    $('#openEventDialog').disabled = false;
    $('#openEventDialogSmall').disabled = false;
  }

  function renderFriendInviteeChoices() {
    const list = $('#friendInviteeList');
    if (!list) return;
    const friends = Array.isArray(state?.friends) ? state.friends : [];
    if (!friends.length) {
      list.innerHTML = `<p class="social-empty">${escapeHTML(t('noFriendsForPlan'))} <a href="/friends.html">${escapeHTML(t('navFriends'))}</a></p>`;
      return;
    }
    list.innerHTML = friends.map((friend) => {
      const selected = selectedFriendInviteeIds.includes(friend.user_id);
      return `<label class="friend-invitee-choice"><input type="checkbox" name="friendInvitees" value="${escapeHTML(friend.user_id)}" ${selected ? 'checked' : ''}><span>${escapeHTML(friend.display_name || t('roleMember'))}</span></label>`;
    }).join('');
    syncFriendInviteeLimit();
  }

  function syncFriendInviteeLimit() {
    const inputs = $$('input[name="friendInvitees"]', $('#friendInviteeList'));
    const atLimit = inputs.filter((input) => input.checked).length >= 50;
    inputs.forEach((input) => { input.disabled = atLimit && !input.checked; });
  }

  function syncPlanTypeUI() {
    const personalRadio = $('#planTypePersonal');
    const friendsRadio = $('#planTypeFriends');
    const companionRadio = $('#planTypeCompanion');
    const activityRadio = $('#planTypeActivity');
    if (!personalRadio || !friendsRadio || !companionRadio || !activityRadio) return;
    const editingEvent = editingEventId ? state.events.find((event) => event.id === editingEventId) : null;
    const isEditing = Boolean(editingEventId);
    const planCommunities = communitiesForCurrentPlanForm();
    const canCreateActivity = planCommunities.length > 0;
    const signedIn = isSignedIn();
    personalRadio.disabled = isEditing || !signedIn;
    friendsRadio.disabled = isEditing || !signedIn;
    companionRadio.disabled = isEditing || !signedIn;
    activityRadio.disabled = isEditing || !canCreateActivity;
    $('#planTypePersonal').closest('.plan-type-card').classList.toggle('is-disabled', isEditing || !signedIn);
    $('#friendPlanOption').classList.toggle('is-disabled', isEditing || !signedIn);
    $('#companionActivityOption').classList.toggle('is-disabled', isEditing || !signedIn);
    $('#communityActivityOption').classList.toggle('is-disabled', isEditing || !canCreateActivity);
    if (!isEditing && planType === 'activity' && !canCreateActivity) planType = signedIn ? 'companion' : 'personal';
    if (!isEditing && ['companion', 'friends'].includes(planType) && !signedIn) planType = 'personal';
    personalRadio.checked = planType === 'personal';
    friendsRadio.checked = planType === 'friends';
    companionRadio.checked = planType === 'companion';
    activityRadio.checked = planType === 'activity';
    const isFriendsPlan = planType === 'friends';
    $('#eventLinkImport').hidden = isFriendsPlan;
    $('#eventLinkUrl').disabled = isFriendsPlan;
    $('#readEventLink').disabled = isFriendsPlan || isReadingEventLink || !$('#eventLinkUrl').value.trim();
    $('#eventCommunityField').hidden = planType !== 'activity';
    $('#activityRegistrationSettings').hidden = planType !== 'activity';
    $$('#registrationFieldList input, #registrationFieldList select, #registrationFieldList textarea').forEach((control) => {
      control.disabled = planType !== 'activity';
    });
    $('#eventSchedulingFields').classList.toggle('is-single', planType !== 'activity');
    $('#eventCommunity').required = planType === 'activity';
    const canChangeActivityCommunity = !isEditing || !editingEvent?.communityId
      || hasCommunityPermission(getCommunity(editingEvent.communityId), 'manage_activities');
    $('#eventCommunity').disabled = planType !== 'activity'
      || (!canCreateActivity && !(isEditing && editingEvent?.communityId))
      || (isEditing && !canChangeActivityCommunity);
    const canEditCompanionVisibility = !isEditing || !editingEvent?.cloud || Boolean(editingEvent?.intent);
    $('#companionVisibilityField').hidden = planType !== 'companion'
      || (planType === 'companion' && !canEditCompanionVisibility);
    $('#friendInviteField').hidden = !isFriendsPlan;
    renderFriendInviteeChoices();
    $('#privateLinkPrivacyNote').hidden = planType !== 'personal';
    const submitKey = planType === 'personal'
      ? 'personalPlanSaveButton'
      : planType === 'friends' ? 'friendPlanSaveButton'
        : planType === 'companion' ? 'companionPlanPublishButton' : 'communityActivityPublishButton';
    const footnoteKey = planType === 'personal'
      ? 'eventFormPrivateFootnote'
      : planType === 'friends' ? 'friendPlanFootnote'
        : planType === 'companion' ? 'eventFormCompanionFootnote' : 'eventFormActivityFootnote';
    const shouldShowPublishAction = planType === 'activity' && (!isEditing || editingEvent?.status !== 'published');
    $('#eventSaveButton').value = 'save';
    $('#eventSaveButton').hidden = false;
    $('#eventPublishButton').hidden = !shouldShowPublishAction;
    $('#eventDialogTitle').textContent = t(isEditing ? 'editPlanTitle' : 'eventDialogTitle');
    $('#eventDialogCopy').textContent = t(isEditing ? 'eventDialogEditCopy' : 'eventDialogCopy');
    const primarySubmitKey = planType === 'activity' && shouldShowPublishAction ? 'activitySaveDraft'
      : isEditing ? 'savePlanChanges' : submitKey;
    $('#eventSubmitLabel').textContent = t(primarySubmitKey);
    $('#eventFormFootnote').textContent = t(footnoteKey);
    $('#companionVisibilityHint').textContent = t('companionVisibilityHint');

    let statusKey = '';
    let showOrganizerRequest = false;
    let showCreateCommunity = false;
    if (!isEditing && account.user && !signedIn) {
      statusKey = 'accountServiceUnavailable';
    } else if (!isEditing && signedIn && planType === 'friends' && !state.friends?.length) {
      statusKey = 'friendPlanNeedsFriends';
    } else if (!isEditing && signedIn && planType === 'activity' && !canCreateActivity) {
      if (account.profile.role === 'member') {
        const hasPendingRequest = account.organizerRequests.some((request) => request.status === 'pending');
        statusKey = hasPendingRequest ? 'requestOrganizerPending' : 'activityNeedsOrganizer';
        showOrganizerRequest = !hasPendingRequest;
      } else {
        const hasPendingManagedCommunity = state.communities.some((community) => community.cloud
          && canManageCommunityRecord(community) && community.status === 'pending');
        statusKey = hasPendingManagedCommunity ? 'communityPendingActivity' : 'activityNeedsManagedCommunity';
        showCreateCommunity = canCreateCommunity();
      }
    }
    const status = $('#planTypeStatus');
    status.hidden = !statusKey;
    status.textContent = statusKey ? t(statusKey) : '';
    $('#requestOrganizerFromPlan').hidden = !showOrganizerRequest;
    $('#createCommunityFromPlan').hidden = !showCreateCommunity;
  }

  function renderPlanDetail() {
    const routePlanId = planDetail.planIdFromSearch(window.location.search);
    const view = $('#planDetailView');
    const plansView = $('#plansView');
    const summary = $('#planDetailSummary');
    const locationPanel = $('#planDetailLocation');
    const statePanel = $('#planDetailState');
    const content = $('.plan-detail-content', view);
    const title = $('#planDetailTitle');
    const isOpen = routePlanId !== null;

    view.hidden = !isOpen;
    plansView.classList.toggle('is-plan-detail', isOpen);
    if (!isOpen) {
      document.title = t('appTitle');
      return;
    }

    const event = routePlanId ? planDetail.findAccessiblePlan(accessibleEvents(), routePlanId) : null;
    if (!event) {
      const statusKey = accountLoading ? 'planDetailLoading' : 'planDetailUnavailableTitle';
      document.title = `${t(statusKey)} · ${t('appTitle')}`;
      title.textContent = t(statusKey);
      summary.replaceChildren();
      locationPanel.replaceChildren();
      locationPanel.hidden = true;
      content.hidden = true;
      statePanel.hidden = false;
      statePanel.innerHTML = accountLoading
        ? `<p>${escapeHTML(t('planDetailLoading'))}</p>`
        : `<p>${escapeHTML(t('planDetailUnavailableCopy'))}</p>`;
      return;
    }

    const planTitle = eventValue(event, 'title') || t('planName');
    const address = String(eventValue(event, 'location') || '').trim();
    const map = planDetail.mapLinks(event.latitude, event.longitude, address);
    const displayedAddress = address || (map.coordinates ? t('planDetailPinnedLocation') : t('locationTbd'));
    // OSM needs a Referer for map tiles; strict-origin hides plan IDs in the app URL.
    const mapMarkup = map.embedUrl
      ? `<iframe class="plan-detail-map" src="${escapeHTML(map.embedUrl)}" title="${escapeHTML(`${t('planDetailMap')} · ${planTitle}`)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
      : '';
    const mapLink = map.coordinates && map.mapUrl
      ? `<a class="plan-detail-map-link" href="${escapeHTML(map.mapUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(t('planDetailOpenMap'))}<span aria-hidden="true">↗</span></a>`
      : '';
    const mapCredit = map.embedUrl
      ? `<p class="plan-detail-map-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">${escapeHTML(t('planDetailMapCredit'))}</a></p>`
      : '';
    const noMap = map.coordinates ? '' : `<p class="plan-detail-no-map">${escapeHTML(t('planDetailNoMap'))}</p>`;

    document.title = `${planTitle} · ${t('appTitle')}`;
    title.textContent = planTitle;
    summary.innerHTML = eventCard(event, { detailsPage: true });
    bindEventCardActions(summary);
    locationPanel.hidden = false;
    locationPanel.innerHTML = `<h2 id="planDetailLocationTitle">${escapeHTML(t('planDetailAddress'))}</h2><p class="plan-detail-address">${escapeHTML(displayedAddress)}</p>${mapMarkup}${mapLink}${mapCredit}${noMap}`;
    content.hidden = false;
    statePanel.hidden = true;
  }

  function openPlanDetail(planId) {
    const normalizedId = planDetail.normalizePlanId(String(planId ?? ''));
    if (!normalizedId || !planDetail.findAccessiblePlan(accessibleEvents(), normalizedId)) {
      showToast(t('planDetailUnavailableTitle'));
      return false;
    }
    if (planDetail.planIdFromSearch(window.location.search) === normalizedId) {
      renderPlanDetail();
      return true;
    }
    const href = planDetail.planHref(window.location.href, normalizedId);
    if (!href) return false;
    window.history.pushState({ ...(window.history.state || {}), meetugoPlanId: normalizedId }, '', href);
    renderPlanDetail();
    $('#planDetailTitle').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }

  function closePlanDetail() {
    const routePlanId = planDetail.planIdFromSearch(window.location.search);
    if (routePlanId === null) return;
    if (routePlanId && window.history.state?.meetugoPlanId === routePlanId) {
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('plan');
    const nextState = { ...(window.history.state || {}) };
    delete nextState.meetugoPlanId;
    window.history.replaceState(nextState, '', `${url.pathname}${url.search}${url.hash}`);
    restoreAppRouteFromLocation();
  }

  function openResolvedActivity(result) {
    const eventId = String(result?.eventId || '').toLowerCase();
    const eventType = result?.eventType;
    const event = state.events.find((item) => String(item.id || '').toLowerCase() === eventId
      && item.cloud === true
      && (eventType === 'companion' ? item.companionActivity === true
        : eventType === 'plan' && Boolean(item.communityId) && item.companionActivity !== true));
    if (!event) {
      showToast(t('existingActivityUnavailableToast'));
      return false;
    }

    planListMode = 'discover';
    planListModeChosen = true;
    activePeriod = activityEndTime(event) < Date.now() ? 'past' : 'upcoming';
    $('#communityFilter').value = 'all';
    switchView('plans');
    return openPlanDetail(event.id);
  }

  function bindEventCardActions(list) {
    $$('[data-share-plan]', list).forEach((button) => button.addEventListener('click', () => copyPublicPlanLink(button)));
    $$('[data-copy-private-activity-link]', list).forEach((button) => button.addEventListener('click', () => copyPrivateActivityLink(button.dataset.copyPrivateActivityLink)));
    $$('[data-rotate-private-activity-link]', list).forEach((button) => button.addEventListener('click', () => copyPrivateActivityLink(button.dataset.rotatePrivateActivityLink, true)));
    $$('[data-set-activity-status]', list).forEach((button) => button.addEventListener('click', () => setActivityPublication(button.dataset.setActivityStatus, button.dataset.requestedStatus)));
    $$('[data-register-activity]', list).forEach((button) => button.addEventListener('click', () => beginActivityRegistration(button.dataset.registerActivity)));
    $$('[data-open-polls]', list).forEach((button) => button.addEventListener('click', () => openToolStore(button.dataset.openPolls)));
    $$('[data-open-checkin]', list).forEach((button) => button.addEventListener('click', () => openToolStore(button.dataset.openCheckin)));
    $$('[data-open-rsvps]', list).forEach((button) => button.addEventListener('click', () => openToolStore(button.dataset.openRsvps)));
    $$('[data-friend-plan-response]', list).forEach((button) => button.addEventListener('click', () => respondToFriendPlan(button.dataset.eventId, button.dataset.friendPlanResponse)));
    $$('[data-intent]', list).forEach((button) => button.addEventListener('click', () => setIntent(button.dataset.eventId, button.dataset.intent)));
    $$('[data-event-visibility]', list).forEach((input) => input.addEventListener('change', () => setCompanionVisibility(input.dataset.eventVisibility, input.checked)));
    $$('[data-edit-event]', list).forEach((button) => button.addEventListener('click', () => openEventEditDialog(button.dataset.editEvent)));
    $$('[data-delete-event]', list).forEach((button) => button.addEventListener('click', () => deleteEvent(button.dataset.deleteEvent)));

    $$('[data-plan-card]', list).forEach((card) => card.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : event.target?.parentElement;
      if (target?.closest('a, button, input, select, textarea, label, summary, details, [contenteditable="true"]')) return;
      if (card.dataset.publicPlanHref) {
        window.location.assign(card.dataset.publicPlanHref);
        return;
      }
      openPlanDetail(card.dataset.planCard);
    }));
    $$('[data-open-plan-link]', list).forEach((link) => link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPlanDetail(link.dataset.openPlanLink);
    }));
  }

  function eventCard(event, { detailsPage = false } = {}) {
    const community = getCommunity(event.communityId);
    const schedule = dateTimeRange(event.startsAt, event.endsAt, event.timeZone);
    const date = schedule?.start || null;
    const intent = event.intent || '';
    const intentPresentation = window.MeetUGoIntentPresentation.forEvent(event);
    const intentText = t(intentPresentation.statusKey);
    const intentGoing = t(intentPresentation.goingButtonKey);
    const intentTogether = t(intentPresentation.togetherButtonKey);
    const isPrivatePlan = Boolean(event.personal);
    const isFriendsPlan = Boolean(event.friendPlan);
    const isCommunityActivity = Boolean(event.cloud && event.communityId && !event.companionActivity && !event.personal && !event.friendPlan);
    const isActivityDraft = isCommunityActivity && event.status !== 'published';
    const isFriendPlanOwner = isFriendsPlan && isSignedIn() && event.ownerId === account.user.id;
    const companionActivityLabel = event.platformCollected ? t('platformCollectedTag') : t('companionPlanTag');
    const tagText = event.sample ? t('sampleTag')
      : isActivityDraft ? t('activityDraftTag')
        : isPrivatePlan ? t('privatePlanTag')
        : isFriendsPlan ? t('friendPlanTag')
          : event.companionActivity ? companionActivityLabel
            : event.cloud ? t('sharedTag') : t('createdTag');
    const isSampleTag = isPrivatePlan || isFriendsPlan || event.companionActivity ? ''
      : `<span class="event-tag ${isActivityDraft ? 'event-tag-draft' : event.cloud ? 'event-tag-shared' : event.sample ? '' : 'event-tag-created'}">${escapeHTML(tagText)}</span>`;
    const topLabel = isPrivatePlan || isFriendsPlan
      ? `<span class="event-community event-private-label"><span aria-hidden="true">🔒</span>${escapeHTML(tagText)}</span>`
      : event.companionActivity
        ? `<span class="event-community"><span class="community-dot"></span>${escapeHTML(companionActivityLabel)}</span>`
        : `<span class="event-community"><span class="community-dot"></span>${escapeHTML(community ? communityValue(community, 'name') : event.communityName || t('unclassified'))}</span>`;
    const title = eventValue(event, 'title');
    const rawLocation = String(eventValue(event, 'location') || '').trim();
    const location = rawLocation || t('locationTbd');
    const description = eventValue(event, 'description');
    const shareUrl = event.publicShareable && event.cloud && !isPrivatePlan && !isFriendsPlan
      ? (() => {
        const url = new URL('/share.html', window.MeetUGoSiteUrl.appOrigin());
        url.searchParams.set('type', event.companionActivity ? 'companion' : 'activity');
        url.searchParams.set('id', event.id);
        return url.toString();
      })()
      : '';
    const detailsHref = detailsPage ? '' : shareUrl || planDetail.planHref(window.location.href, String(event.id ?? ''));
    const titleMarkup = detailsPage ? '' : `<h3>${detailsHref
      ? `<a class="event-title-link" href="${escapeHTML(detailsHref)}" ${shareUrl ? '' : `data-open-plan-link="${escapeHTML(event.id)}"`} aria-label="${escapeHTML(t('planDetailOpenLabel', { title }))}">${escapeHTML(title)}</a>`
      : escapeHTML(title)}</h3>`;
    const cardNavigation = !detailsPage && detailsHref
      ? `data-plan-card="${escapeHTML(event.id)}"${shareUrl ? ` data-public-plan-href="${escapeHTML(shareUrl)}"` : ''}`
      : '';
    const sourceUrl = isSignedIn() ? safeEventUrl(event.sourceUrl)?.href || '' : '';
    const sourceDetails = sourceUrl ? eventProvider(new URL(sourceUrl)) : null;
    const sourceLabel = sourceDetails?.supported
      ? t('eventLinkSource', { provider: sourceDetails.label })
      : t('eventLinkSourceGeneric');
    const sourceLink = sourceUrl
      ? `<div class="event-source-row"><a class="event-source-link" href="${escapeHTML(sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(sourceLabel)} <span aria-hidden="true">↗</span></a></div>`
      : '';
    const shareLink = shareUrl
      ? `<div class="event-source-row"><button class="share-event-button" type="button" data-share-plan="${escapeHTML(shareUrl)}">${escapeHTML(t('sharePlan'))}</button></div>`
      : '';
    const privateActivityShareLink = isCommunityActivity && isSignedIn() && event.status === 'published'
      && event.visibility === 'link' && event.canEditActivity
      ? `<div class="event-source-row"><button class="share-event-button" type="button" data-copy-private-activity-link="${escapeHTML(event.id)}">${escapeHTML(t('activityShareLinkButton'))}</button><button class="share-event-button" type="button" data-rotate-private-activity-link="${escapeHTML(event.id)}">${escapeHTML(t('activityShareLinkRotate'))}</button></div>`
      : '';
    const canOpenActivityTools = isSignedIn() && event.cloud && !isPrivatePlan && !isFriendsPlan && !event.companionActivity
      && Boolean(community?.joined || event.managerAccess);
    const activityToolActions = [
      event.canViewPolls ? `<button class="share-event-button" type="button" data-open-polls="${escapeHTML(event.id)}">${escapeHTML(t('eventVotingAction'))}</button>` : '',
      event.canViewCheckin ? `<button class="share-event-button" type="button" data-open-checkin="${escapeHTML(event.id)}">${escapeHTML(t('eventCheckinAction'))}</button>` : '',
      event.canViewRsvps ? `<button class="share-event-button" type="button" data-open-rsvps="${escapeHTML(event.id)}">${escapeHTML(t('eventRsvpsAction'))}</button>` : '',
    ].filter(Boolean).join('');
    const votingLink = canOpenActivityTools && activityToolActions
      ? `<div class="event-source-row">${activityToolActions}</div>`
      : '';
    const mapLinks = planDetail.mapLinks(event.latitude, event.longitude, rawLocation);
    const locationMarkup = mapLinks.mapUrl
      ? `<a href="${escapeHTML(mapLinks.mapUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(location)}</a>`
      : escapeHTML(location);
    const locationMeta = detailsPage ? ''
      : `<span class="event-location"><span aria-hidden="true">⌖</span>${locationMarkup}</span>`;
    const interestCountMarkup = !isCommunityActivity && event.interestCounts
      ? `<span class="interest-count">${escapeHTML(t('interestCounts', { total: event.interestCounts.total, going: event.interestCounts.going, together: event.interestCounts.together }))}</span>`
      : '';
    const displayedTimeZone = date?.timeZone || timeZones.resolveTimeZone(event.timeZone);
    const zoneLabel = schedule?.timeZoneLabel || displayedTimeZone;
    const dateMarkup = date
      ? `<div class="date-block" aria-label="${escapeHTML(schedule.text)} · ${escapeHTML(zoneLabel)}"><span class="date-month">${escapeHTML(date.month)}</span><span class="date-day">${escapeHTML(date.day)}</span></div>`
      : `<div class="date-block date-block-tbd" aria-label="${escapeHTML(t('dateTbd'))} · ${escapeHTML(t('timeZoneLabel'))}: ${escapeHTML(displayedTimeZone)}"><span class="date-month">${escapeHTML(t('dateTbdShort'))}</span><span class="date-day" aria-hidden="true">—</span></div>`;
    const dateMeta = date
      ? `<span><span aria-hidden="true">◷</span>${escapeHTML(schedule.text)}</span><span class="event-time-zone" aria-label="${escapeHTML(t('timeZoneLabel'))}: ${escapeHTML(zoneLabel)}">${escapeHTML(zoneLabel)}</span>`
      : `<span><span aria-hidden="true">◷</span>${escapeHTML(t('dateTbd'))}</span><span class="event-time-zone" aria-label="${escapeHTML(t('timeZoneLabel'))}: ${escapeHTML(displayedTimeZone)}">${escapeHTML(t('timeZoneLabel'))}: ${escapeHTML(displayedTimeZone)}</span>`;
    const editButton = canEditEvent(event)
      ? `<button class="edit-event" type="button" data-edit-event="${escapeHTML(event.id)}" aria-label="${escapeHTML(t('editPlanLabel', { title }))}">${escapeHTML(t('editPlan'))}</button>`
      : '';
    const removeButton = event.localCreated || event.canManage || isPrivatePlan
      ? `<button class="delete-event" type="button" data-delete-event="${escapeHTML(event.id)}" aria-label="${escapeHTML(t('deleteEventLabel', { title }))}">${escapeHTML(t('deleteEvent'))}</button>`
      : '';
    const friendPlanActions = event.canManage
      ? `<div class="event-private-actions">${editButton}${removeButton}</div>`
      : `<div class="intent-actions"><button class="intent-button ${intent === 'going' ? 'is-on' : ''}" type="button" data-friend-plan-response="going" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'going'}">${escapeHTML(t('friendPlanJoin'))}</button><button class="intent-button ${intent === 'not_going' ? 'is-on' : ''}" type="button" data-friend-plan-response="not_going" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'not_going'}">${escapeHTML(t('friendPlanDecline'))}</button></div>`;
    const registrationStatusKey = isActivityDraft ? 'activityDraftNotice'
      : event.registrationStatus === 'pending' ? 'activityRegistrationPending'
      : event.registrationStatus === 'approved' ? 'activityRegistrationApproved'
        : event.registrationStatus === 'rejected' ? 'activityRegistrationRejected' : 'activityRegistrationOpen';
    const registrationActionKey = ['pending', 'approved'].includes(event.registrationStatus) ? 'activityUpdateRegistrationAction'
      : event.registrationStatus === 'rejected' ? 'activityUpdateApplicationAction' : 'activityRegisterAction';
    const activityManagementActions = event.canEditActivity
      ? `<button class="share-event-button" type="button" data-set-activity-status="${escapeHTML(event.id)}" data-requested-status="${isActivityDraft ? 'published' : 'draft'}">${escapeHTML(t(isActivityDraft ? 'activityPublish' : 'activityUnpublish'))}</button>`
      : '';
    const communityActivityActions = isActivityDraft
      ? `<div class="intent-actions">${editButton}${activityManagementActions}${removeButton}</div>`
      : `<div class="intent-actions"><button class="intent-button activity-registration-action" type="button" data-register-activity="${escapeHTML(event.id)}">${escapeHTML(t(registrationActionKey))}</button>${editButton}${activityManagementActions}${removeButton}</div>`;
    const eventActions = event.sample ? '' : isCommunityActivity ? communityActivityActions : isFriendsPlan ? friendPlanActions
      : isPrivatePlan ? `<div class="event-private-actions">${editButton}${removeButton}</div>`
        : `<div class="intent-actions"><button class="intent-button ${intent === 'going' ? 'is-on' : ''}" type="button" data-intent="going" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'going'}">${escapeHTML(intentGoing)}</button><button class="intent-button is-together ${intent === 'together' ? 'is-on' : ''} ${intentPresentation.hasOtherPeopleLooking ? 'is-joining' : ''}" type="button" data-intent="together" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'together'}">${escapeHTML(intentTogether)}</button>${editButton}${removeButton}</div>`;
    const bottomNote = event.sample
      ? `<span class="intent-note sample-readonly-note">${escapeHTML(t('sampleReadOnly'))}</span>`
      : isPrivatePlan
        ? `<span class="intent-note event-private-note">${escapeHTML(t('privatePlanVisibleToYou'))}</span>`
        : isFriendsPlan
          ? `<span class="intent-note event-private-note">${escapeHTML(isFriendPlanOwner ? t('friendPlanOwnerStatus') : intent === 'going' ? t('friendPlanGoingStatus') : intent === 'not_going' ? t('friendPlanDecline') : t('friendPlanInvitedStatus'))}</span>`
          : isCommunityActivity
            ? `<span class="intent-note ${event.registrationStatus ? 'has-intent' : ''}">${escapeHTML(t(registrationStatusKey))}</span>`
            : `<span class="intent-note ${intent ? 'has-intent' : ''}">${escapeHTML(intentText)}</span>`;
    const canSetVisibility = isSignedIn() && !event.sample && (isPrivatePlan
      ? Boolean(sourceUrl && event.userId === account.user?.id)
      : !isFriendsPlan && Boolean(event.intent));
    const companionVisible = event.companionVisible !== false;
    const visibilityControl = canSetVisibility
      ? `<div class="event-visibility-wrap"><label class="event-visibility-control"><input type="checkbox" data-event-visibility="${escapeHTML(event.id)}" ${companionVisible ? 'checked' : ''}><span>${escapeHTML(t('companionVisibilityLabel'))}</span></label>${companionVisible ? '' : `<p class="event-visibility-note">${escapeHTML(t('companionVisibilityHidden'))}</p>`}</div>`
      : '';
    const inviteeResponses = isFriendsPlan && event.canManage && Array.isArray(event.friendPlanResponses)
      ? `<section class="friend-plan-responses"><h4>${escapeHTML(t('friendPlanInviteesSummary'))}</h4><ul>${event.friendPlanResponses.map((invitee) => {
        const responseKey = invitee.response === 'going' ? 'friendPlanInviteeGoing'
          : invitee.response === 'not_going' ? 'friendPlanInviteeNotGoing' : 'friendPlanInviteePending';
        return `<li><span>${escapeHTML(invitee.name)}</span><span>${escapeHTML(t(responseKey))}</span></li>`;
      }).join('')}</ul></section>`
      : '';
    const participants = !isCommunityActivity && Array.isArray(event.companions) ? event.companions : [];
    const companionMarkup = participants.length
      ? `<section class="event-companions" aria-label="${escapeHTML(t('companionListHeading'))}"><h4>${escapeHTML(t('companionListHeading'))}</h4><div class="event-companion-list">${participants.map((person) => {
        const participantName = String(person.display_name || t('roleMember'));
        const participantSchedule = dateTimeRange(person.plan_starts_at, person.plan_ends_at, person.plan_time_zone);
        const participantTimeZone = timeZones.resolveTimeZone(person.plan_time_zone);
        const participantTimeZoneLabel = participantSchedule?.timeZoneLabel || participantTimeZone;
        const participantLocation = String(person.plan_location || '').trim();
        const participantDescription = String(person.plan_description || '').trim();
        const avatarUrl = safeEventUrl(person.avatar_url);
        const safeAvatar = avatarUrl?.protocol === 'https:' ? avatarUrl.href : '';
        const avatarMarkup = safeAvatar
          ? `<img src="${escapeHTML(safeAvatar)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
          : `<span aria-hidden="true">${escapeHTML(participantName.trim().slice(0, 1).toUpperCase() || 'M')}</span>`;
        return `<article class="event-companion"><div class="event-companion-profile"><span class="event-companion-avatar">${avatarMarkup}</span><strong>${escapeHTML(participantName)}</strong></div><h5>${escapeHTML(person.plan_title || t('planName'))}</h5><p class="event-companion-meta">${escapeHTML(participantSchedule ? `${participantSchedule.text} · ${participantTimeZoneLabel}` : `${t('dateTbd')} · ${t('timeZoneLabel')}: ${participantTimeZone}`)}${participantLocation ? ` · ${escapeHTML(participantLocation)}` : ''}</p>${detailsPage && participantDescription ? `<p class="event-companion-description">${escapeHTML(participantDescription)}</p>` : ''}</article>`;
      }).join('')}</div></section>`
      : '';
    return `<article class="event-card ${event.sample ? 'is-sample' : ''} ${detailsPage ? 'is-detail-summary' : detailsHref ? 'is-clickable' : ''}" ${cardNavigation}>
      <div class="event-topline">${topLabel}${isSampleTag}</div>
      <div class="event-main">${dateMarkup}
        <div class="event-copy">${titleMarkup}
          <div class="event-meta">${dateMeta}${locationMeta}</div>
          ${detailsPage && description ? `<p class="event-description">${escapeHTML(description)}</p>` : ''}
        </div>
      </div>
      <hr class="event-divider">
      ${sourceLink}${shareLink}${privateActivityShareLink}${votingLink}
      <div class="event-bottom">${bottomNote}${interestCountMarkup}${eventActions}</div>
      ${visibilityControl}
      ${inviteeResponses}
      ${companionMarkup}
    </article>`;
  }

  async function writeClipboardWithFallback(value, successKey, failureKey) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(t(successKey));
      return true;
    } catch (_) {
      const input = document.createElement('textarea');
      input.value = value;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      const copied = document.execCommand('copy');
      input.remove();
      showToast(t(copied ? successKey : failureKey));
      return copied;
    }
  }

  async function copyPrivateActivityLink(planId, rotate = false) {
    const event = state.events.find((item) => item.id === planId && item.communityId);
    if (!event || !event.canEditActivity || event.visibility !== 'link' || event.status !== 'published') {
      showToast(t('authPermissionError'));
      return;
    }
    if (rotate && !window.confirm(t('activityShareLinkRotateConfirm'))) return;
    try {
      const url = await backend.getActivityShareLink(planId, { rotate });
      const copied = await writeClipboardWithFallback(url,
        rotate ? 'activityShareLinkRotated' : 'activityShareLinkCopied', 'activityShareLinkFailed');
      if (!copied) window.prompt(t('activityShareLinkManualCopy'), url);
    } catch (error) {
      console.warn('Private activity share link could not be issued.', error);
      showToast(t(accountErrorKey(error)));
    }
  }

  async function setActivityPublication(planId, status) {
    const event = state.events.find((item) => item.id === planId && item.communityId);
    if (!event || !event.canEditActivity || !['draft', 'published'].includes(status)) {
      showToast(t('authPermissionError'));
      return;
    }
    if (status === 'draft' && !window.confirm(t('activityUnpublishConfirm'))) return;
    try {
      const publication = await backend.setActivityPublicationStatus(planId, status);
      await refreshAccountWorkspace(await backend.getSession());
      const toastKey = status === 'published' && publication.duplicatesMerged > 0
        ? 'activityDuplicateReplacedToast'
        : status === 'published' ? 'activityPublishedToast' : 'activityDraftToast';
      showToast(t(toastKey));
    } catch (error) {
      console.warn('Community activity publication status could not be changed.', error);
      showToast(t(accountErrorKey(error)));
    }
  }

  async function beginActivityRegistration(planId, shareToken = '') {
    if (!activityRegistration?.appRegistrationUrl) return;
    if (!isSignedIn()) {
      if (account.user) {
        showToast(t('accountServiceUnavailable'));
        return;
      }
      const targetUrl = activityRegistration.appRegistrationUrl(window.MeetUGoSiteUrl.appOrigin(), planId, shareToken);
      if (!targetUrl) {
        showToast(t('activityRegistrationUnavailable'));
        return;
      }
      const route = new URL(targetUrl);
      const current = new URL(window.location.href);
      route.searchParams.forEach((value, key) => current.searchParams.set(key, value));
      window.history.replaceState(window.history.state || null, '', `${current.pathname}${current.search}${current.hash}`);
      openAccountDialog('activityRegistrationRequiresAccount');
      authMode = 'signup';
      renderAccount();
      window.setTimeout(() => $('#authDisplayName').focus(), 0);
      return;
    }
    try {
      const context = await backend.getActivityRegistrationContext(planId, shareToken);
      openActivityRegistrationDialog(context, shareToken);
    } catch (error) {
      console.warn('Activity registration form could not be loaded.', error);
      showToast(t('activityRegistrationLoadFailed'));
    }
  }

  function openActivityRegistrationDialog(context, shareToken = '') {
    const fields = activityRegistration?.normalizeFields(context?.registration_fields || []);
    if (!context?.id || context.status !== 'published' || !fields) {
      showToast(t('activityRegistrationUnavailable'));
      return;
    }
    activityRegistrationContext = { context, fields, shareToken: shareToken || '' };
    const name = account.profile?.display_name || account.user?.email || t('roleMember');
    $('#activityRegistrationCopy').textContent = `${context.title || t('eventDialogTitle')} · ${context.community_name || ''} · ${t('activityRegistrationDialogCopy')}`;
    $('#activityRegistrationAccount').textContent = t('activityRegistrationProfileLabel', { name });
    const statusKey = context.my_registration_status === 'pending' ? 'activityRegistrationPending'
      : context.my_registration_status === 'approved' ? 'activityRegistrationApproved'
        : context.my_registration_status === 'rejected' ? 'activityRegistrationRejected' : '';
    const status = $('#activityRegistrationStatus');
    const approvalNotice = !statusKey && context.registration_requires_approval === true;
    status.hidden = !statusKey && !approvalNotice;
    status.textContent = statusKey ? t(statusKey)
      : approvalNotice ? t('activityRegistrationApprovalNotice') : '';
    const answers = context.my_answers && typeof context.my_answers === 'object' ? context.my_answers : {};
    const inputHtml = fields.map((field) => {
      const id = `activityRegistration_${field.id}`;
      const value = answers[field.id];
      if (field.type === 'checkbox') {
        return `<label class="activity-registration-checkbox" for="${escapeHTML(id)}"><input id="${escapeHTML(id)}" data-registration-answer="${escapeHTML(field.id)}" type="checkbox" ${value === true ? 'checked' : ''} ${field.required ? 'required' : ''}><span>${escapeHTML(field.label)}${field.required ? ' *' : ''}</span></label>`;
      }
      if (field.type === 'select') {
        const options = field.options.map((option) => `<option value="${escapeHTML(option)}" ${value === option ? 'selected' : ''}>${escapeHTML(option)}</option>`).join('');
        return `<label class="field-label" for="${escapeHTML(id)}"><span>${escapeHTML(field.label)}${field.required ? ' *' : ''}</span><select class="field-control" id="${escapeHTML(id)}" data-registration-answer="${escapeHTML(field.id)}" ${field.required ? 'required' : ''}><option value="">${escapeHTML(t('registrationFieldChoose'))}</option>${options}</select></label>`;
      }
      const inputType = field.type === 'email' ? 'email' : 'text';
      const maxLength = field.type === 'email' ? 254 : 500;
      return `<label class="field-label" for="${escapeHTML(id)}"><span>${escapeHTML(field.label)}${field.required ? ' *' : ''}</span><input class="field-control" id="${escapeHTML(id)}" data-registration-answer="${escapeHTML(field.id)}" type="${inputType}" maxlength="${maxLength}" value="${escapeHTML(typeof value === 'string' ? value : '')}" ${field.required ? 'required' : ''}></label>`;
    }).join('');
    $('#activityRegistrationFields').innerHTML = inputHtml || `<p class="modal-copy">${escapeHTML(t('activityRegistrationNoQuestions'))}</p>`;
    $('#submitActivityRegistration').disabled = false;
    if (!$('#activityRegistrationDialog').open) $('#activityRegistrationDialog').showModal();
  }

  async function copyPublicPlanLink(button) {
    const url = button.dataset.sharePlan || '';
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('shareCopied'));
    } catch (_) {
      const input = document.createElement('textarea');
      input.value = url;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      const copied = document.execCommand('copy');
      input.remove();
      showToast(t(copied ? 'shareCopied' : 'shareCopyFailed'));
    }
  }

  async function respondToFriendPlan(eventId, response) {
    if (!isSignedIn()) {
      openAccountDialog('responseRequiresAccount');
      return;
    }
    const event = state.events.find((item) => item.id === eventId && item.friendPlan);
    if (!event || event.canManage) return;
    try {
      await backend.respondToFriendPlan(eventId, response);
      await refreshAccountWorkspace(await backend.getSession());
      if (response === 'going') showMySchedule();
      render();
      showToast(t(response === 'going' ? 'friendPlanJoinedToast' : 'friendPlanDeclinedToast'));
    } catch (error) {
      showToast(t(accountErrorKey(error)));
    }
  }

  function clearRegistrationReminder() {
    const link = $('#registrationReminderLink');
    if (!link) return;
    link.removeAttribute('href');
    link.hidden = true;
    $('#registrationReminderLinkLabel').textContent = '';
    const eventTitle = $('#registrationReminderEvent');
    eventTitle.textContent = '';
    eventTitle.hidden = true;
  }

  function openRegistrationReminder(event) {
    if (!isSignedIn()) return false;
    const sourceUrl = safeEventUrl(event?.sourceUrl);
    if (!sourceUrl) return false;

    const dialog = $('#registrationReminderDialog');
    const link = $('#registrationReminderLink');
    const eventTitle = $('#registrationReminderEvent');
    const title = eventValue(event, 'title');
    eventTitle.textContent = title;
    eventTitle.hidden = !title;
    link.href = sourceUrl.href;
    link.hidden = false;
    $('#registrationReminderLinkLabel').textContent = t('registrationReminderLink', {
      provider: eventProvider(sourceUrl).label,
    });
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => {
      if (dialog.open && !link.hidden) link.focus();
    }, 0);
    return true;
  }

  function renderEvents() {
    const hasSchedule = hasPersonalSchedule();
    const isScheduleView = planListMode === 'mine';
    syncSchedulePresentation(hasSchedule);
    const headingKey = isScheduleView ? 'myScheduleTitle' : 'discoverActivitiesTitle';
    $('#plansHeading').textContent = t(headingKey);
    $('#plansEyebrow').textContent = t(isScheduleView ? 'myScheduleEyebrow' : 'discoverActivitiesEyebrow');
    const modeToggle = $('#planModeToggle');
    modeToggle.hidden = !hasSchedule;
    modeToggle.textContent = t(isScheduleView ? 'discoverActivitiesTitle' : 'myScheduleTitle');
    modeToggle.setAttribute('aria-label', t(isScheduleView ? 'discoverActivitiesTitle' : 'myScheduleTitle'));
    $('#communityFilterWrap').hidden = isScheduleView;
    $$('[data-period]').forEach((button) => {
      const selected = button.dataset.period === activePeriod;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    const selectedCommunity = $('#communityFilter').value;
    let events = planEventsForCurrentMode(activePeriod);
    if (!isScheduleView && selectedCommunity !== 'all') {
      events = events.filter((event) => event.communityId === selectedCommunity);
    }
    const count = new Intl.NumberFormat(i18n.locales[language]).format(events.length);
    $('#eventCount').textContent = `${count} ${t(events.length === 1 ? 'eventCountOne' : 'eventCountMany')}`;
    const list = $('#eventList');
    if (!events.length) {
      const titleKey = isScheduleView ? 'myScheduleEmptyTitle' : 'discoverEmptyTitle';
      const copyKey = isScheduleView ? 'myScheduleEmptyCopy' : 'discoverEmptyCopy';
      list.innerHTML = `<div class="empty-state"><span class="empty-icon" aria-hidden="true">✳</span><h3>${escapeHTML(t(titleKey))}</h3><p>${escapeHTML(t(copyKey))}</p></div>`;
      return;
    }
    list.innerHTML = events.map((event) => eventCard(event)).join('');
    bindEventCardActions(list);
  }

  function renderCommunities() {
    const directory = state.communities.filter((community) => {
      if (community.cloud && community.status !== 'active') return false;
      // Manager access belongs in the separate workspace; keep this directory
      // focused on discovery and membership instead of mixing both jobs.
      if (canManageCommunityRecord(community)) return false;
      return true;
    });
    const joined = directory.filter((community) => community.joined);
    const discover = directory.filter((community) => !community.joined);
    const ordered = [...joined, ...discover];
    const formatter = new Intl.NumberFormat(i18n.locales[language]);
    $('#communityCount').textContent = t('communityCount', {
      joined: formatter.format(joined.length),
      discover: formatter.format(discover.length),
    });
    $('#communityList').innerHTML = ordered.map((community, index) => {
      const name = communityValue(community, 'name') || t('sampleCommunityFallback');
      const topic = communityValue(community, 'topic') || t('sampleCommunityFallback');
      const description = communityValue(community, 'description') || t('communityDescriptionFallback');
      const city = communityValue(community, 'city') || t('defaultCity');
      const kind = community.sample ? t('sampleCommunity') : community.cloud ? t('sharedCommunity') : t('localCreated');
      const isOrganizerMembership = community.cloud && community.joined && community.memberRole === 'organizer';
      const membershipLabel = community.sample ? t('sampleReadOnlyShort')
        : isOrganizerMembership ? t('roleOrganizer') : community.joined ? t('joinedButton') : t('joinButton');
      return `<article class="community-card ${community.joined ? 'is-joined' : ''} ${community.sample ? 'is-sample' : ''}">
        <div class="community-card-top"><span class="community-icon" aria-hidden="true">${['✳', '⌁', '◒', '◇'][index % 4]}</span><span class="community-topic">${escapeHTML(topic)}</span></div>
        <h3>${escapeHTML(name)}</h3><p>${escapeHTML(description)}</p>
        <span class="community-details">⌖ ${escapeHTML(city)} · ${escapeHTML(kind)}</span>
        <button class="button ${community.sample ? 'sample-readonly-action' : community.joined ? 'is-joined' : 'button-secondary'}" type="button" data-community-id="${escapeHTML(community.id)}" data-joined="${community.joined}" ${isOrganizerMembership || community.sample ? 'disabled' : ''}>${escapeHTML(membershipLabel)}</button>
      </article>`;
    }).join('');
    $$('[data-community-id]', $('#communityList')).forEach((button) => button.addEventListener('click', () => toggleCommunity(button.dataset.communityId)));
  }

  function managedCommunities() {
    if (!canAccessCommunityManager()) return [];
    return state.communities.filter((community) => community.cloud && canManageCommunityRecord(community));
  }

  function renderCommunityManager() {
    const managed = managedCommunities();
    $('#createManagedCommunity').hidden = !canCreateCommunity();
    const formatter = new Intl.NumberFormat(i18n.locales[language]);
    const pendingCount = managed.filter((community) => community.status === 'pending').length;
    const activeCount = managed.filter((community) => community.status === 'active').length;
    const declinedCount = managed.filter((community) => community.status === 'declined').length;
    $('#communityManagementSummary').textContent = t('communityManagementSummary', {
      managed: formatter.format(managed.length),
      pending: formatter.format(pendingCount),
      active: formatter.format(activeCount),
      declined: formatter.format(declinedCount),
    });

    const grid = $('#managedCommunityGrid');
    if (!managed.length) {
      grid.innerHTML = `<div class="community-manager-empty"><span class="empty-icon" aria-hidden="true">✳</span><h2>${escapeHTML(t('communityManagerEmptyTitle'))}</h2><p>${escapeHTML(t('communityManagerEmptyCopy'))}</p><button class="button button-primary" type="button" id="createFirstManagedCommunity">${escapeHTML(t('createCommunity'))}</button></div>`;
      $('#createFirstManagedCommunity').addEventListener('click', openCommunityDialog);
    } else {
      grid.innerHTML = managed.map((community, index) => {
        const statusKey = community.status === 'pending' ? 'communityStatusPending'
          : community.status === 'declined' ? 'communityStatusDeclined'
            : community.status === 'archived' ? 'communityStatusArchived' : 'communityStatusActive';
        return `<article class="community-manager-card ${community.status === 'pending' ? 'is-pending' : ''}">
          <div class="community-manager-card-top"><span class="community-icon" aria-hidden="true">${['✳', '⌁', '◒', '◇'][index % 4]}</span><span class="community-status is-${escapeHTML(community.status || 'active')}">${escapeHTML(t(statusKey))}</span></div>
          <h2>${escapeHTML(community.name || t('sampleCommunityFallback'))}</h2>
          <p class="community-manager-card-meta">${escapeHTML(community.city || t('defaultCity'))} · ${escapeHTML(community.topic || t('sampleCommunityFallback'))}</p>
          <p class="community-manager-card-description">${escapeHTML(community.description || t('communityDescriptionFallback'))}</p>
          <button class="button button-secondary" type="button" data-open-managed-community="${escapeHTML(community.id)}">${escapeHTML(t('communityManagerOpenPage'))}<span aria-hidden="true"> →</span></button>
        </article>`;
      }).join('');
      $$('[data-open-managed-community]', grid).forEach((button) => button.addEventListener('click', () => openCommunityManager(button.dataset.openManagedCommunity)));
    }

    const community = managedCommunityById(selectedManagedCommunityId);
    const dashboard = $('#communityManagerDashboard');
    const detail = $('#communityManagerDetail');
    dashboard.hidden = Boolean(community);
    detail.hidden = !community;
    $('#communityManagementView').setAttribute('aria-labelledby', community ? 'managedCommunityName' : 'communityManagerTitle');
    if (!community) return;

    $('#managedCommunityName').textContent = community.name || t('sampleCommunityFallback');
    $('#managedCommunityMeta').textContent = [community.city, community.topic].filter(Boolean).join(' · ');
    $('#managedCommunityStatus').className = `community-status is-${community.status || 'active'}`;
    const detailStatusKey = community.status === 'pending' ? 'communityStatusPending'
      : community.status === 'declined' ? 'communityStatusDeclined'
        : community.status === 'archived' ? 'communityStatusArchived' : 'communityStatusActive';
    $('#managedCommunityStatus').textContent = t(detailStatusKey);
    $('#managedCommunityDescription').textContent = community.description || t('communityDescriptionFallback');
    const waitingForReview = ['pending', 'declined'].includes(community.status);
    $('#managedCommunityReviewNote').hidden = !waitingForReview;
    $('#managedCommunityReviewNote').textContent = community.status === 'declined'
      ? t('communityManagerDeclinedNotice') : t('communityManagerPendingNotice');
    $('#editManagedCommunity').hidden = community.status === 'archived'
      || !hasCommunityPermission(community, 'edit_community');
    $('#createManagedActivity').hidden = community.status !== 'active'
      || !hasCommunityPermission(community, 'manage_activities');
    $('#communityDelegationSection').hidden = community.canManageAll !== true || community.status !== 'active';
    $('#communityMemberManagementSection').hidden = !hasCommunityPermission(community, 'manage_members');
    if (communityRosterState.communityId !== community.id) {
      communityRosterState = { communityId: community.id, loading: false, loaded: false, members: [], error: false };
    }
    renderManagedCommunityRoster(community);

    const activities = community.status === 'active'
      ? state.events.filter((event) => event.cloud && !event.personal && !event.companionActivity && event.communityId === community.id)
      : [];
    $('#managedCommunityActivityCount').textContent = t('communityManagerActivityCount', {
      count: formatter.format(activities.length),
    });
    const activityList = $('#managedCommunityActivityList');
    if (!activities.length) {
      activityList.innerHTML = `<div class="empty-state"><span class="empty-icon" aria-hidden="true">◷</span><h3>${escapeHTML(t('communityManagerActivityEmpty'))}</h3></div>`;
    } else {
      activityList.innerHTML = activities.map((activity) => {
        const schedule = dateTimeRange(activity.startsAt, activity.endsAt, activity.timeZone);
        const activityTimeZone = timeZones.resolveTimeZone(activity.timeZone);
        const when = schedule
          ? `${schedule.text} · ${schedule.timeZoneLabel}`
          : `${t('dateTbd')} · ${t('timeZoneLabel')}: ${activityTimeZone}`;
        const location = eventValue(activity, 'location') || t('locationTbd');
        const activityTitle = eventValue(activity, 'title');
        const editButton = canEditEvent(activity)
          ? `<button class="edit-event" type="button" data-edit-event="${escapeHTML(activity.id)}" aria-label="${escapeHTML(t('editPlanLabel', { title: activityTitle }))}">${escapeHTML(t('editPlan'))}</button>`
          : '';
        const activityToolButtons = [
          activity.canViewPolls ? `<button class="share-event-button" type="button" data-open-polls="${escapeHTML(activity.id)}">${escapeHTML(t('eventVotingAction'))}</button>` : '',
          activity.canViewCheckin ? `<button class="share-event-button" type="button" data-open-checkin="${escapeHTML(activity.id)}">${escapeHTML(t('eventCheckinAction'))}</button>` : '',
          activity.canViewRsvps ? `<button class="share-event-button" type="button" data-open-rsvps="${escapeHTML(activity.id)}">${escapeHTML(t('eventRsvpsAction'))}</button>` : '',
          activity.canEditActivity ? `<button class="share-event-button" type="button" data-set-activity-status="${escapeHTML(activity.id)}" data-requested-status="${activity.status === 'published' ? 'draft' : 'published'}">${escapeHTML(t(activity.status === 'published' ? 'activityUnpublish' : 'activityPublish'))}</button>` : '',
          activity.status === 'published' && activity.visibility === 'link' && activity.canEditActivity
            ? `<button class="share-event-button" type="button" data-copy-private-activity-link="${escapeHTML(activity.id)}">${escapeHTML(t('activityShareLinkButton'))}</button><button class="share-event-button" type="button" data-rotate-private-activity-link="${escapeHTML(activity.id)}">${escapeHTML(t('activityShareLinkRotate'))}</button>` : '',
          community.canManageAll === true && activity.managerAccess
            ? `<button class="share-event-button" type="button" data-invite-activity="${escapeHTML(activity.id)}">${escapeHTML(t('delegationInviteActivity'))}</button>` : '',
        ].filter(Boolean).join('');
        const deleteButton = canEditEvent(activity)
          ? `<button class="delete-event" type="button" data-delete-managed-event="${escapeHTML(activity.id)}" aria-label="${escapeHTML(t('deleteEventLabel', { title: activityTitle }))}">${escapeHTML(t('deleteEvent'))}</button>`
          : '';
        const activityStatusLabel = activity.status === 'published' ? ''
          : `<span class="event-tag event-tag-draft">${escapeHTML(t('activityDraftTag'))}</span>`;
        return `<article class="managed-community-activity-card">
          <div class="managed-community-activity-copy"><h3>${escapeHTML(activityTitle)} ${activityStatusLabel}</h3><p class="managed-community-activity-meta">${escapeHTML(when)} · ${escapeHTML(location)}</p>${activity.description ? `<p class="managed-community-activity-description">${escapeHTML(eventValue(activity, 'description'))}</p>` : ''}</div>
          <div class="managed-community-activity-actions">${activityToolButtons}${editButton}${deleteButton}</div>
        </article>`;
      }).join('');
      $$('[data-open-polls]', activityList).forEach((button) => button.addEventListener('click', () => openToolStore(button.dataset.openPolls)));
      $$('[data-open-checkin]', activityList).forEach((button) => button.addEventListener('click', () => openToolStore(button.dataset.openCheckin)));
      $$('[data-open-rsvps]', activityList).forEach((button) => button.addEventListener('click', () => openToolStore(button.dataset.openRsvps)));
      $$('[data-set-activity-status]', activityList).forEach((button) => button.addEventListener('click', () => setActivityPublication(button.dataset.setActivityStatus, button.dataset.requestedStatus)));
      $$('[data-copy-private-activity-link]', activityList).forEach((button) => button.addEventListener('click', () => copyPrivateActivityLink(button.dataset.copyPrivateActivityLink)));
      $$('[data-rotate-private-activity-link]', activityList).forEach((button) => button.addEventListener('click', () => copyPrivateActivityLink(button.dataset.rotatePrivateActivityLink, true)));
      $$('[data-invite-activity]', activityList).forEach((button) => button.addEventListener('click', () => openManagerInvitationDialog('activity', button.dataset.inviteActivity)));
      $$('[data-edit-event]', activityList).forEach((button) => button.addEventListener('click', () => openEventEditDialog(button.dataset.editEvent)));
      $$('[data-delete-managed-event]', activityList).forEach((button) => button.addEventListener('click', () => deleteEvent(button.dataset.deleteManagedEvent)));
    }
  }

  function renderManagedCommunityRoster(community) {
    const list = $('#managedCommunityRosterList');
    const loadButton = $('#loadCommunityRoster');
    if (!list || !loadButton) return;
    const roster = communityRosterState;
    loadButton.disabled = roster.loading;
    loadButton.textContent = t(roster.loading ? 'delegationRosterLoading' : 'delegationLoadRoster');
    if (roster.communityId !== community?.id || !roster.loaded) {
      list.innerHTML = roster.error ? `<p class="manager-member-empty" role="status">${escapeHTML(t('delegationRosterFailed'))}</p>` : '';
      return;
    }
    if (!roster.members.length) {
      list.innerHTML = `<p class="manager-member-empty">${escapeHTML(t('delegationRosterEmpty'))}</p>`;
      return;
    }
    list.innerHTML = roster.members.map((member) => {
      const joinedAt = member.joined_at ? new Date(member.joined_at) : null;
      const joinedLabel = joinedAt && Number.isFinite(joinedAt.getTime())
        ? t('delegationMemberJoined', { date: joinedAt.toLocaleDateString(i18n.locales[language]) }) : roleLabel(member.role);
      const removeButton = member.can_remove === true
        ? `<button class="button button-plain" type="button" data-remove-community-member="${escapeHTML(member.user_id)}" data-member-name="${escapeHTML(member.display_name || t('roleMember'))}">${escapeHTML(t('delegationRemoveMember'))}</button>`
        : '';
      return `<article class="manager-member-row"><div class="manager-member-row-copy"><strong>${escapeHTML(member.display_name || t('roleMember'))}</strong><span>${escapeHTML(joinedLabel)} · ${escapeHTML(roleLabel(member.role))}</span></div>${removeButton}</article>`;
    }).join('');
    $$('[data-remove-community-member]', list).forEach((button) => button.addEventListener('click', () => {
      void removeManagedCommunityMember(community.id, button.dataset.removeCommunityMember, button.dataset.memberName);
    }));
  }

  async function loadManagedCommunityRoster() {
    const community = managedCommunityById(selectedManagedCommunityId);
    if (!community || !hasCommunityPermission(community, 'manage_members') || !backend?.getCommunityManagerRoster) {
      showToast(t('authPermissionError'));
      return;
    }
    communityRosterState = { communityId: community.id, loading: true, loaded: false, members: [], error: false };
    renderManagedCommunityRoster(community);
    try {
      const members = await backend.getCommunityManagerRoster(community.id);
      if (selectedManagedCommunityId !== community.id) return;
      communityRosterState = { communityId: community.id, loading: false, loaded: true, members, error: false };
    } catch (error) {
      console.warn('Community member roster could not be loaded.', error);
      if (selectedManagedCommunityId !== community.id) return;
      communityRosterState = { communityId: community.id, loading: false, loaded: false, members: [], error: true };
    }
    renderManagedCommunityRoster(community);
  }

  async function removeManagedCommunityMember(communityId, userId, name) {
    const community = managedCommunityById(communityId);
    if (!community || !hasCommunityPermission(community, 'manage_members') || !userId) return;
    if (!window.confirm(t('delegationRemoveMemberConfirm', { name: name || t('roleMember') }))) return;
    try {
      await backend.removeCommunityMember(communityId, userId);
      communityRosterState = { communityId, loading: false, loaded: false, members: [], error: false };
      await loadManagedCommunityRoster();
      showToast(t('delegationMemberRemoved'));
    } catch (error) {
      showToast(t(accountErrorKey(error)));
    }
  }

  function managerInvitationRows(context = managerInvitationDialogContext) {
    if (!context) return [];
    return (account.managerInvitations || []).filter((invitation) => invitation.scope_type === context.scopeType
      && (context.scopeType === 'community'
        ? invitation.community_id === context.scopeId
        : invitation.plan_id === context.scopeId));
  }

  function renderManagerInvitationList() {
    const list = $('#managerInvitationsList');
    if (!list || !managerInvitationDialogContext) return;
    const invitations = managerInvitationRows();
    if (!invitations.length) {
      list.innerHTML = `<p class="manager-member-empty">${escapeHTML(t('delegationNoInvitations'))}</p>`;
      return;
    }
    const permissionLabels = delegationAccess?.PERMISSION_LABEL_KEYS || {};
    list.innerHTML = invitations.map((invitation) => {
      const statusKey = invitation.status === 'active' ? 'delegationInviteStatusActive'
        : invitation.status === 'expired' ? 'delegationInviteStatusExpired'
          : invitation.status === 'revoked' ? 'delegationInviteStatusRevoked' : 'delegationInviteStatusPending';
      const recipient = invitation.delegate_community_name || invitation.invitee_email || t('roleMember');
      const permissions = (invitation.permissions || []).map((permission) => t(permissionLabels[permission] || permission)).join(', ');
      const expiry = invitation.expires_at ? new Date(invitation.expires_at) : null;
      const expiryCopy = expiry && Number.isFinite(expiry.getTime())
        ? t('delegationInviteExpires', { date: expiry.toLocaleDateString(i18n.locales[language]) }) : '';
      const canRevoke = invitation.can_revoke === true && ['pending', 'active', 'expired'].includes(invitation.status);
      return `<article class="manager-invitation-item"><div class="manager-invitation-item-copy"><strong>${escapeHTML(recipient)}</strong><span class="manager-invitation-status">${escapeHTML(t(statusKey))}</span><p>${escapeHTML(permissions)}${expiryCopy ? ` · ${escapeHTML(expiryCopy)}` : ''}</p></div>${canRevoke ? `<button class="button button-plain" type="button" data-revoke-manager-invitation="${escapeHTML(invitation.id)}">${escapeHTML(t('delegationRevoke'))}</button>` : ''}</article>`;
    }).join('');
    $$('[data-revoke-manager-invitation]', list).forEach((button) => button.addEventListener('click', () => {
      void revokeManagerInvitationFromDialog(button.dataset.revokeManagerInvitation);
    }));
  }

  function updateManagerInvitationTargetFields() {
    const context = managerInvitationDialogContext;
    if (!context) return;
    const select = $('#managerInvitationTargetType');
    const isActivity = context.scopeType === 'activity';
    const isCommunityTarget = isActivity && select.value === 'community';
    const emailField = $('#managerInvitationEmail');
    const communityField = $('#managerInvitationTargetCommunity');
    $('#managerInvitationTargetTypeField').hidden = !isActivity;
    $('#managerInvitationEmailField').hidden = isCommunityTarget;
    $('#managerInvitationTargetCommunityField').hidden = !isCommunityTarget;
    $('#managerInvitationTargetCommunityNote').hidden = !isCommunityTarget;
    emailField.required = !isCommunityTarget;
    emailField.disabled = isCommunityTarget;
    communityField.required = isCommunityTarget;
    communityField.disabled = !isCommunityTarget || communityField.options.length <= 1;
  }

  function renderManagerInvitationDialog() {
    const context = managerInvitationDialogContext;
    if (!context) return;
    const dialog = $('#managerInvitationDialog');
    const scope = context.scopeType;
    $('#managerInvitationScopeType').value = scope;
    $('#managerInvitationScopeId').value = context.scopeId;
    $('#managerInvitationDialogTitle').textContent = t(scope === 'community' ? 'delegationCommunityDialogTitle' : 'delegationActivityDialogTitle');
    $('#managerInvitationDialogCopy').textContent = t(scope === 'community' ? 'delegationCommunityDialogCopy' : 'delegationActivityDialogCopy');
    $('#managerInvitationTargetType').value = 'person';
    const targetCommunities = (state?.communities || []).filter((community) => community.id !== context.communityId
      && community.cloud && community.status === 'active');
    const targetSelect = $('#managerInvitationTargetCommunity');
    targetSelect.innerHTML = `<option value="">${escapeHTML(t('delegationChooseCommunity'))}</option>${targetCommunities.map((community) => `<option value="${escapeHTML(community.id)}">${escapeHTML(community.name || t('sampleCommunityFallback'))}</option>`).join('')}`;
    const communityTargetOption = $('#managerInvitationTargetType').querySelector('option[value="community"]');
    communityTargetOption.disabled = targetCommunities.length === 0;
    const permissionList = $('#managerInvitationPermissionChoices');
    permissionList.innerHTML = context.allowedPermissions.map((permission) => {
      const labelKey = delegationAccess?.PERMISSION_LABEL_KEYS?.[permission] || permission;
      return `<label class="manager-invitation-permission"><input type="checkbox" name="managerPermissions" value="${escapeHTML(permission)}"><span>${escapeHTML(t(labelKey))}</span></label>`;
    }).join('');
    $('#managerInvitationDeliveryNote').textContent = t('delegationDeliveryNote');
    const status = $('#managerInvitationStatus');
    status.textContent = '';
    status.hidden = true;
    delete status.dataset.state;
    $('#managerInvitationResult').hidden = true;
    $('#managerInvitationLink').removeAttribute('href');
    $('#managerInvitationLink').textContent = '';
    $('#createManagerInvitation').disabled = false;
    updateManagerInvitationTargetFields();
    renderManagerInvitationList();
    if (!dialog.open) dialog.showModal();
  }

  function openManagerInvitationDialog(scopeType, scopeId) {
    if (!isSignedIn()) {
      openAccountDialog('delegationInviteSignIn');
      return;
    }
    let context = null;
    if (scopeType === 'community') {
      const community = getCommunity(scopeId);
      if (!community || community.cloud !== true || community.canManageAll !== true || community.status !== 'active') {
        showToast(t('authPermissionError'));
        return;
      }
      context = {
        scopeType,
        scopeId: community.id,
        communityId: community.id,
        planId: '',
        allowedPermissions: [...(delegationAccess?.COMMUNITY_PERMISSIONS || [])],
      };
    } else if (scopeType === 'activity') {
      const activity = state.events.find((event) => event.id === scopeId && event.cloud && !event.companionActivity);
      const community = activity ? getCommunity(activity.communityId) : null;
      const allowedPermissions = (delegationAccess?.ACTIVITY_PERMISSIONS || [])
        .filter((permission) => hasActivityPermission(activity, permission));
      if (!activity || !community || community.status !== 'active' || community.canManageAll !== true
        || !allowedPermissions.length) {
        showToast(t('authPermissionError'));
        return;
      }
      context = {
        scopeType,
        scopeId: activity.id,
        communityId: community.id,
        planId: activity.id,
        allowedPermissions,
      };
    } else {
      return;
    }
    managerInvitationDialogContext = context;
    renderManagerInvitationDialog();
  }

  function createManagerInvitationToken() {
    if (typeof window.crypto?.randomUUID === 'function') return window.crypto.randomUUID();
    if (typeof window.crypto?.getRandomValues !== 'function') throw new Error('Secure random token generation is unavailable.');
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((value) => value.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function setManagerInvitationStatus(message, stateName = 'info') {
    const status = $('#managerInvitationStatus');
    status.textContent = message;
    status.hidden = !message;
    status.dataset.state = stateName;
  }

  async function submitManagerInvitationForm(event) {
    event.preventDefault();
    const context = managerInvitationDialogContext;
    if (!context || !isSignedIn()) return;
    const form = new FormData($('#managerInvitationForm'));
    const permissions = form.getAll('managerPermissions').map((value) => String(value));
    if (!permissions.length) {
      setManagerInvitationStatus(t('delegationNoPermissionSelected'), 'error');
      return;
    }
    const targetType = context.scopeType === 'activity' ? String(form.get('targetType') || 'person') : 'person';
    const inviteeEmail = targetType === 'person' ? String(form.get('inviteeEmail') || '').trim().toLowerCase() : '';
    const delegateCommunityId = targetType === 'community' ? String(form.get('delegateCommunityId') || '') : '';
    if (targetType === 'person' && !$('#managerInvitationEmail').checkValidity()) {
      setManagerInvitationStatus(t('delegationInviteEmailInvalid'), 'error');
      $('#managerInvitationEmail').focus();
      return;
    }
    if (targetType === 'community' && !delegateCommunityId) {
      setManagerInvitationStatus(t('delegationChooseCommunity'), 'error');
      $('#managerInvitationTargetCommunity').focus();
      return;
    }
    const button = $('#createManagerInvitation');
    button.disabled = true;
    setManagerInvitationStatus(t('delegationCreatingInvite'), 'info');
    try {
      const token = createManagerInvitationToken();
      const invitationId = await backend.createManagerInvitation({
        scopeType: context.scopeType,
        communityId: context.communityId,
        planId: context.planId,
        inviteeEmail,
        delegateCommunityId,
        permissions,
        token,
      });
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidPattern.test(String(invitationId || ''))) throw new Error('The invitation response was invalid.');
      const invitationUrl = new URL(window.location.pathname, window.MeetUGoSiteUrl.appOrigin());
      invitationUrl.searchParams.set('manager_invite', invitationId);
      invitationUrl.searchParams.set('manager_token', token);
      const link = $('#managerInvitationLink');
      link.href = invitationUrl.toString();
      link.textContent = invitationUrl.toString();
      $('#managerInvitationResult').hidden = false;
      setManagerInvitationStatus(t('delegationInviteLinkReady'), 'success');
      await refreshAccountWorkspace(await backend.getSession());
      if (managerInvitationDialogContext === context) renderManagerInvitationList();
      showToast(t('delegationInviteCreated'));
    } catch (error) {
      console.warn('Manager invitation could not be created.', error);
      const message = authErrorText(error);
      const statusKey = /already pending or active|already exists|duplicate key/.test(message)
        ? 'delegationInviteDuplicate'
        : /permission|not allowed|organizer|required/.test(message) ? 'authPermissionError' : 'delegationInviteCreateFailed';
      setManagerInvitationStatus(t(statusKey), 'error');
    } finally {
      button.disabled = false;
    }
  }

  async function copyManagerInvitationLink() {
    const link = $('#managerInvitationLink')?.href || '';
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      showToast(t('delegationCopySuccess'));
    } catch (_) {
      const input = document.createElement('textarea');
      input.value = link;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      const copied = document.execCommand('copy');
      input.remove();
      showToast(t(copied ? 'delegationCopySuccess' : 'delegationCopyFailed'));
    }
  }

  async function revokeManagerInvitationFromDialog(invitationId) {
    const invitation = managerInvitationRows().find((row) => row.id === invitationId && row.can_revoke === true
      && ['pending', 'active', 'expired'].includes(row.status));
    if (!invitation) return;
    if (!window.confirm(t('delegationRevokeConfirm'))) return;
    try {
      await backend.revokeManagerInvitation(invitationId);
      await refreshAccountWorkspace(await backend.getSession());
      renderManagerInvitationList();
      showToast(t('delegationInviteRevoked'));
    } catch (error) {
      showToast(t(accountErrorKey(error)));
    }
  }

  function authErrorText(error) {
    return `${error?.code || ''} ${error?.message || error || ''}`.toLowerCase();
  }

  function isEmailNotConfirmed(error) {
    return /email_not_confirmed|email not confirmed/.test(authErrorText(error));
  }

  function isPasswordRecoveryError(error) {
    return /otp_expired|expired.{0,40}(?:token|link|code|otp)|invalid.{0,40}(?:token|link|code|otp)|(?:token|link|code|otp).{0,40}(?:expired|invalid)|flow state|code verifier|auth session missing/.test(authErrorText(error));
  }

  function accountErrorKey(error) {
    const message = authErrorText(error);
    if (isEmailNotConfirmed(error)) return 'authEmailNotConfirmed';
    if (/invalid login credentials|invalid email or password|invalid_credentials/.test(message)) return 'authInvalidCredentials';
    if (/already registered|user already exists/.test(message)) return 'authDuplicateAccount';
    if (/over_email_send_rate_limit|over_request_rate_limit|rate limit|too many requests/.test(message) || error?.status === 429) return 'authRateLimited';
    if (isPasswordRecoveryError(error)) return 'authResetLinkExpired';
    if (/invalid email|email.*invalid/.test(message)) return 'authInvalidEmail';
    if (/failed to fetch|network|fetch failed|load failed|timed out|timeout/.test(message)) return 'authNetworkError';
    if (/row-level security|permission denied|organizer permission|administrator permission/.test(message)) return 'authPermissionError';
    return 'authGenericError';
  }

  function accountServiceMessageKey() {
    if (accountLoading) return 'accountServiceLoading';
    if (/not configured/i.test(account.error?.message || '')) return 'authServiceNotReady';
    return 'accountServiceUnavailable';
  }

  function setAccountMessage(key, stateName = 'success', values = {}) {
    accountMessage = { key, state: stateName, values };
    renderAccountMessage();
  }

  function renderAccountMessage() {
    const message = $('#accountMessage');
    if (!message) return;
    message.hidden = !accountMessage;
    message.textContent = accountMessage ? t(accountMessage.key, accountMessage.values) : '';
    if (accountMessage) message.dataset.state = accountMessage.state;
    else delete message.dataset.state;
  }

  function renderAdminRequests() {
    const list = $('#adminRequestsList');
    if (!list) return;
    const pending = account.organizerRequests.filter((request) => request.status === 'pending');
    if (!pending.length) {
      list.innerHTML = `<p class="modal-copy">${escapeHTML(t('adminNoRequests'))}</p>`;
      return;
    }
    const detail = (key, value) => `<div><dt>${escapeHTML(t(key))}</dt><dd>${escapeHTML(value || t('requestMessageFallback'))}</dd></div>`;
    list.innerHTML = pending.map((request) => `<article class="admin-request-card">
      <p class="requester-id">${escapeHTML(t('requesterLabel'))}: ${escapeHTML(String(request.user_id).slice(0, 8))}…</p>
      <dl class="request-review-details">
        ${detail('organizerRequestIdeaLabel', request.community_idea || request.message)}
        ${detail('organizerRequestActivitiesLabel', request.planned_activities)}
        ${detail('organizerRequestExperienceLabel', request.organizing_experience)}
        ${detail('organizerRequestGuidelinesLabel', request.community_guidelines)}
      </dl>
      <div class="admin-request-actions">
        <button class="button button-secondary" type="button" data-review-request="${escapeHTML(request.id)}" data-review-decision="approved">${escapeHTML(t('approveOrganizer'))}</button>
        <button class="button button-plain" type="button" data-review-request="${escapeHTML(request.id)}" data-review-decision="declined">${escapeHTML(t('declineOrganizer'))}</button>
      </div>
    </article>`).join('');
  }

  function renderAdminCommunityRequests() {
    const list = $('#adminCommunityRequestsList');
    if (!list) return;
    const pending = (state?.communities || []).filter((community) => community.cloud && community.status === 'pending');
    if (!pending.length) {
      list.innerHTML = `<p class="modal-copy">${escapeHTML(t('adminNoCommunityRequests'))}</p>`;
      return;
    }
    list.innerHTML = pending.map((community) => `<article class="admin-request-card community-review-card">
      <p class="requester-id">${escapeHTML(t('requesterLabel'))}: ${escapeHTML(String(community.created_by || '').slice(0, 8))}…</p>
      <h4>${escapeHTML(community.name || t('sampleCommunityFallback'))}</h4>
      <p class="community-review-meta">${escapeHTML(community.city || t('defaultCity'))} · ${escapeHTML(community.topic || t('sampleCommunityFallback'))}</p>
      <p class="community-review-intro">${escapeHTML(community.description || t('communityDescriptionFallback'))}</p>
      <div class="admin-request-actions">
        <button class="button button-secondary" type="button" data-review-community="${escapeHTML(community.id)}" data-review-decision="approved">${escapeHTML(t('approveOrganizer'))}</button>
        <button class="button button-plain" type="button" data-review-community="${escapeHTML(community.id)}" data-review-decision="declined">${escapeHTML(t('declineOrganizer'))}</button>
      </div>
    </article>`).join('');
  }

  function renderAccount() {
    const loggedIn = Boolean(account.user);
    const pendingShareJoin = sharedJoinTargetFromLocation();
    const role = account.profile?.role || 'member';
    const name = account.profile?.display_name || account.user?.email || '';
    const button = $('#openAccountDialog');
    $('#accountButtonLabel').textContent = loggedIn ? t('myAccount') : t('signIn');
    button?.setAttribute('aria-busy', String(accountLoading));

    const credentialsView = authView === 'credentials';
    const resetRequestView = authView === 'reset-request';
    const resetSentView = authView === 'reset-sent';
    const passwordResetView = authView === 'password-reset';
    const signupConfirmationView = authView === 'signup-confirmation';
    const isAuthFlowView = !credentialsView;
    const showCredentialsForm = credentialsView || resetRequestView;
    const dialogTitleKey = passwordResetView
      ? 'authResetTitle'
      : signupConfirmationView ? 'authCheckEmailTitle'
        : resetRequestView || resetSentView ? 'authResetDialogTitle'
          : loggedIn ? 'myAccount' : 'accountDialogTitle';

    $('#accountLoggedOut').hidden = loggedIn && !isAuthFlowView;
    $('#accountLoggedIn').hidden = !loggedIn || isAuthFlowView;
    $('#accountServiceStatus').hidden = loggedIn || !credentialsView;
    $('#accountDialogTitle').textContent = t(dialogTitleKey);
    $('#accountDialogCopy').hidden = !credentialsView || loggedIn;
    $('#accountDialogCopy').textContent = t(pendingShareJoin ? 'shareJoinAccountCopy' : 'accountDialogCopy');
    const authReturnCopy = $('#authReturnCopy');
    if (authReturnCopy) {
      authReturnCopy.hidden = !(signupConfirmationView && pendingShareJoin);
      authReturnCopy.textContent = pendingShareJoin ? t('shareJoinConfirmation') : '';
    }
    if (!loggedIn && credentialsView) {
      const serviceStatus = $('#accountServiceStatus');
      serviceStatus.textContent = accountServiceReady
        ? t('accountServiceReady') : t(accountServiceMessageKey());
    }

    $('#signInTab').classList.toggle('is-active', authMode === 'signin');
    $('#signUpTab').classList.toggle('is-active', authMode === 'signup');
    $('#signInTab').setAttribute('aria-selected', String(authMode === 'signin'));
    $('#signUpTab').setAttribute('aria-selected', String(authMode === 'signup'));
    $('#signInTab').disabled = authBusy;
    $('#signUpTab').disabled = authBusy;
    $('#authTabs').hidden = !credentialsView;
    $('#authForm').hidden = !showCredentialsForm;
    $('#passwordResetForm').hidden = !passwordResetView;
    $('#signupConfirmation').hidden = !signupConfirmationView;
    $('#resetSentPanel').hidden = !resetSentView;
    $('#displayNameField').hidden = !(credentialsView && authMode === 'signup');
    $('#authDisplayName').required = credentialsView && authMode === 'signup';
    $('#authDisplayName').disabled = authBusy;
    $('#authEmail').required = showCredentialsForm;
    $('#authEmail').disabled = authBusy || confirmationResendBusy;
    $('#authPasswordField').hidden = !credentialsView;
    $('#authPassword').required = credentialsView;
    $('#authPassword').disabled = authBusy;
    $('#authPassword').minLength = credentialsView && authMode === 'signup' ? 8 : 0;
    $('#authPassword').autocomplete = authMode === 'signup' ? 'new-password' : 'current-password';
    $('#authPassword').placeholder = t(authMode === 'signup' ? 'authPasswordPlaceholder' : 'authPasswordSignInPlaceholder');
    $('#authPasswordHint').textContent = t(authMode === 'signup' ? 'authPasswordHintSignUp' : 'authPasswordHintSignIn');
    const submitLabelKey = resetRequestView ? 'authSendReset' : authMode === 'signup' ? 'authCreateAccount' : 'authSignIn';
    $('#authSubmitLabel').textContent = t(authBusy ? 'authWorking' : submitLabelKey);
    $('#authSubmit').disabled = authBusy;
    $('#forgotPassword').hidden = !(credentialsView && authMode === 'signin');
    $('#forgotPassword').disabled = authBusy;
    $('#resendConfirmation').hidden = !(credentialsView && authMode === 'signin' && showResendConfirmation);
    $('#resendConfirmation').disabled = confirmationResendBusy || authBusy;
    $('#resendConfirmation').textContent = t(confirmationResendBusy ? 'authWorking' : 'authResendConfirmation');
    $('#resendConfirmationEmail').disabled = confirmationResendBusy || authBusy;
    $('#resendConfirmationEmail').textContent = t(confirmationResendBusy ? 'authWorking' : 'authResendConfirmation');
    $('#signupConfirmationEmail').textContent = $('#authEmail').value.trim();
    $('#resetSentEmail').textContent = $('#authEmail').value.trim();
    $('#resendResetLink').disabled = resetResendBusy || authBusy;
    $('#resendResetLink').textContent = t(resetResendBusy ? 'authWorking' : 'authResendResetLink');
    $('#saveNewPassword').disabled = passwordUpdateBusy || authBusy;
    $('#newPassword').disabled = passwordUpdateBusy;
    $('#saveNewPasswordLabel').textContent = t(passwordUpdateBusy ? 'authWorking' : 'authSavePassword');
    $('#backToSignIn').hidden = !(resetRequestView || passwordResetView);
    $('#backToSignIn').disabled = authBusy || passwordUpdateBusy;
    $('#confirmationBackToSignIn').disabled = confirmationResendBusy;
    $('#resetSentBackToSignIn').disabled = resetResendBusy;
    const flowHintKey = resetRequestView ? 'authResetRequestCopy' : passwordResetView ? 'authResetChooseCopy' : null;
    $('#authFlowHint').hidden = !flowHintKey;
    $('#authFlowHint').textContent = flowHintKey ? t(flowHintKey) : '';
    $('#signInTab').hidden = !credentialsView;
    $('#signUpTab').hidden = !credentialsView;
    renderAccountMessage();

    $('#accountSignedInAs').textContent = t('accountSignedInAs', { name });
    $('#accountEmail').textContent = account.user?.email || '';
    $('#accountRoleChip').textContent = roleLabel(role);
    $('#accountRoleDescription').textContent = t(role === 'admin'
      ? 'roleAdminDescription'
      : role === 'organizer' ? 'roleOrganizerDescription' : 'roleMemberDescription');

    const latestRequest = account.organizerRequests[0];
    const canRequestOrganizer = loggedIn && role === 'member';
    $('#organizerAccessSection').hidden = !canRequestOrganizer;
    const hasPendingRequest = latestRequest?.status === 'pending';
    if (!canRequestOrganizer || hasPendingRequest) organizerRequestFormOpen = false;
    const organizerRequestToggle = $('#toggleOrganizerRequestForm');
    organizerRequestToggle.hidden = !canRequestOrganizer || hasPendingRequest;
    organizerRequestToggle.textContent = t(organizerRequestFormOpen ? 'requestOrganizerHide' : 'requestOrganizerStart');
    organizerRequestToggle.setAttribute('aria-expanded', String(organizerRequestFormOpen));
    $('#organizerRequestForm').hidden = !canRequestOrganizer || hasPendingRequest || !organizerRequestFormOpen;
    $('#organizerRequestStatus').hidden = !latestRequest || !canRequestOrganizer;
    if (latestRequest && canRequestOrganizer) {
      const statusKey = latestRequest.status === 'pending'
        ? 'requestOrganizerPending'
        : latestRequest.status === 'approved' ? 'requestOrganizerApproved' : 'requestOrganizerDeclined';
      $('#organizerRequestStatus').textContent = t(statusKey);
    }

    const canUseCommunityTools = isSignedIn() && ['organizer', 'admin'].includes(account.profile?.role);
    $('#organizerToolsSection').hidden = !canUseCommunityTools;
    if (!accountLoading && !canAccessCommunityManager() && currentView === 'management') {
      selectedManagedCommunityId = null;
      switchView('plans', { replaceHistory: true });
    }
    if (!accountLoading && !loggedIn && currentView === 'tools') {
      selectedToolActivityId = '';
      switchView('plans', { replaceHistory: true });
    }

    const showAdminRequests = loggedIn && role === 'admin';
    $('#adminRequestsSection').hidden = !showAdminRequests;
    $('#adminCommunityRequestsSection').hidden = !showAdminRequests;
    if (showAdminRequests) {
      renderAdminRequests();
      renderAdminCommunityRequests();
    }
  }

  function toolStoreContext() {
    return {
      userId: account.user?.id || '',
      profile: account.profile,
      language,
      events: state?.events || [],
      communities: state?.communities || [],
      managedCommunities: managedCommunities(),
      canAccessCommunityManager: canAccessCommunityManager(),
      selectedActivityId: selectedToolActivityId,
    };
  }

  function renderPermissions() {
    const mayCreateCommunity = canCreateCommunity();
    const canManageCommunities = canAccessCommunityManager();
    $('#openCommunityDialog').hidden = !mayCreateCommunity || Boolean(account.user);
    $('#communityManagerNav').hidden = !canManageCommunities;
    $('#toolStoreNav').hidden = !isSignedIn();
    const eventFootnote = $('#eventFormFootnote');
    const communityFootnote = $('#communityFormFootnote');
    const footnoteKey = planType === 'personal'
      ? 'eventFormPrivateFootnote'
      : planType === 'companion' ? 'eventFormCompanionFootnote' : 'eventFormActivityFootnote';
    if (eventFootnote) eventFootnote.textContent = t(footnoteKey);
    if (communityFootnote) communityFootnote.textContent = isSignedIn() ? t('communityFormSharedFootnote') : t('communityFormLocalFootnote');
    const communityNote = $('#communityFootnote');
    if (communityNote) {
      communityNote.textContent = isSignedIn()
        ? t('communityFootnoteSignedIn')
        : cloudViewActive ? t('communityFootnoteGuest') : t('communityFootnoteLocal');
    }
    const notice = $('#alphaNoticeCopy');
    if (notice) {
      notice.textContent = isSignedIn()
        ? t('alphaNoticeSignedIn')
        : cloudViewActive ? t('alphaNoticeGuest') : t('alphaNoticeLocal');
    }
  }

  function render() {
    syncPlanListMode();
    renderCommunityFilters();
    renderStats();
    renderEvents();
    renderPlanDetail();
    renderCommunities();
    renderCommunityManager();
    renderAccount();
    renderPermissions();
    if (currentView === 'tools') toolStoreController?.render();
    syncPlanTypeUI();
  }

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function mergeWorkspaceIntoState(workspace) {
    const deviceState = JSON.parse(JSON.stringify(localState || readState()));
    const memberships = new Map((workspace.memberships || []).map((membership) => [membership.community_id, membership]));
    const counts = new Map((workspace.interestCounts || []).map((item) => {
      const type = item.event_type || 'plan';
      const id = item.event_id || item.plan_id;
      return [`${type}:${id}`, {
        going: Number(item.going_count || 0),
        together: Number(item.together_count || 0),
        total: Number(item.total_count || 0),
      }];
    }));
    const companionRows = new Map();
    (workspace.companions || []).forEach((item) => {
      const key = `${item.event_type}:${item.event_id}`;
      if (!companionRows.has(key)) companionRows.set(key, []);
      companionRows.get(key).push(item);
    });
    const role = account.profile?.role || 'member';
    const activeInvitations = activeManagerInvitations(workspace);
    const communities = (workspace.communities || []).map((row) => {
      const membership = memberships.get(row.id);
      const canManageAll = Boolean(account.user && (role === 'admin'
        || (role === 'organizer' && (row.created_by === account.user.id || membership?.role === 'organizer'))));
      const managerPermissions = delegationAccess?.communityPermissionsForStatus(
        communityManagerPermissions(activeInvitations, row.id), row.status,
      ) || [];
      const activityPermissions = row.status === 'active'
        ? delegationAccess?.normalizePermissions(activeInvitations
          .filter((invitation) => invitation.scope_type === 'activity' && invitation.community_id === row.id)
          .flatMap((invitation) => Array.isArray(invitation.permissions) ? invitation.permissions : []), 'activity') || []
        : [];
      const managerAccess = Boolean(account.user && delegationAccess?.hasCommunityManagerAccess({
        fullManager: canManageAll,
        permissions: managerPermissions,
      }));
      return {
        id: row.id,
        name: row.name,
        city: row.city || '',
        topic: row.topic || '',
        description: row.description || '',
        visibility: row.visibility,
        status: row.status,
        created_by: row.created_by,
        created_at: row.created_at,
        joined: Boolean(membership),
        memberRole: membership?.role || '',
        canManageAll,
        managerPermissions,
        activityManagerPermissions: activityPermissions,
        managerAccess,
        canManage: managerAccess,
        canManageTools: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'manage_tools')),
        canManagePolls: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'manage_polls')),
        canManageCheckin: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'manage_checkin')),
        canManageMembers: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'manage_members')),
        canViewRsvps: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'view_rsvps')),
        canEditCommunity: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'edit_community')),
        canManageActivities: Boolean(delegationAccess?.allowsCommunity({ fullManager: canManageAll, permissions: managerPermissions }, 'manage_activities')),
        cloud: true,
      };
    });
    const communityMap = new Map(communities.map((community) => [community.id, community]));
    const activityRegistrations = Array.isArray(workspace.activityRegistrations) ? workspace.activityRegistrations : [];
    const activityRegistrationByPlan = new Map(activityRegistrations
      .filter((registration) => typeof registration?.plan_id === 'string')
      .map((registration) => [registration.plan_id, registration]));
    const companionResponses = new Map((workspace.companionRsvps || []).map((rsvp) => [rsvp.plan_id, rsvp]));
    const friendResponses = new Map((workspace.friendPlanRsvps || [])
      .filter((rsvp) => rsvp.user_id === account.user?.id)
      .map((rsvp) => [rsvp.plan_id, rsvp.response]));
    const friendInviteesByPlan = new Map();
    (workspace.friendPlanInvitees || []).forEach((invitee) => {
      if (!friendInviteesByPlan.has(invitee.plan_id)) friendInviteesByPlan.set(invitee.plan_id, []);
      friendInviteesByPlan.get(invitee.plan_id).push(invitee.invitee_user_id);
    });
    const friendRsvpRowsByPlan = new Map();
    (workspace.friendPlanRsvps || []).forEach((response) => {
      if (!friendRsvpRowsByPlan.has(response.plan_id)) friendRsvpRowsByPlan.set(response.plan_id, []);
      friendRsvpRowsByPlan.get(response.plan_id).push(response);
    });
    const friendProfilesById = new Map((workspace.friends || []).map((friend) => [friend.user_id, friend]));
    const myCompanionPlans = new Set(workspace.myCompanionPlanIds || []);
    const workspacePlans = Array.isArray(workspace.plans) ? workspace.plans : [];
    const workspacePlanIds = new Set(workspacePlans.map((row) => row.id));
    const registeredOnlyPlans = activityRegistrations
      .filter((registration) => registration && typeof registration.plan_id === 'string'
        && typeof registration.community_id === 'string' && !workspacePlanIds.has(registration.plan_id)
        && ['pending', 'approved', 'rejected', 'withdrawn'].includes(registration.status))
      .map((registration) => ({
        id: registration.plan_id,
        community_id: registration.community_id,
        title: registration.title || '',
        starts_at: registration.starts_at || null,
        ends_at: registration.ends_at || null,
        time_zone: registration.time_zone || 'UTC',
        location: registration.location || '',
        latitude: registration.latitude,
        longitude: registration.longitude,
        description: registration.description || '',
        status: 'published',
        visibility: registration.visibility || 'link',
        registration_status: registration.status,
        community_name: registration.community_name || '',
        community_visibility: registration.community_visibility || '',
        community_status: registration.community_status || '',
        created_by: '',
      }));
    const events = [...workspacePlans, ...registeredOnlyPlans].map((row) => {
      const registration = activityRegistrationByPlan.get(row.id);
      const community = communityMap.get(row.community_id) || (row.community_status ? {
        id: row.community_id,
        name: row.community_name || '',
        visibility: row.community_visibility || '',
        status: row.community_status,
        joined: false,
        canManageAll: false,
        managerPermissions: [],
      } : null);
      const delegatedActivityPermissions = community?.status === 'active'
        ? activityManagerPermissions(activeInvitations, row.id) : [];
      const activityAccess = delegationAccess?.activityAccess({
        fullCommunityManager: community?.canManageAll === true,
        communityPermissions: community?.managerPermissions || [],
        activityPermissions: delegatedActivityPermissions,
        joined: community?.joined === true,
      }) || {};
      return {
        id: row.id,
        communityId: row.community_id,
        status: row.status,
        title: row.title,
        startsAt: row.starts_at || '',
        endsAt: planTimes.normalizeEndAt(row.starts_at || '', row.ends_at || ''),
        timeZone: row.time_zone || '',
        location: row.location || '',
        latitude: row.latitude,
        longitude: row.longitude,
        description: row.description || '',
        sourceUrl: row.source_url || '',
        visibility: row.visibility || 'public',
        communityName: community?.name || row.community_name || '',
        communityVisibility: community?.visibility || row.community_visibility || '',
        communityStatus: community?.status || row.community_status || '',
        requiresRegistrationApproval: row.registration_requires_approval === true,
        registrationFields: row.registration_fields || [],
        registrationStatus: registration?.status || row.registration_status || '',
        publicShareable: row.status === 'published' && row.visibility === 'public'
          && community?.visibility === 'public'
          && community?.status === 'active',
        // Community activities use formal registrations; legacy interest RSVP rows are ignored.
        intent: '',
        companionVisible: true,
        interestCounts: counts.get(`plan:${row.id}`) || null,
        companions: companionRows.get(`plan:${row.id}`) || [],
        cloud: true,
        canManage: activityAccess.canEdit === true,
        canEditActivity: activityAccess.canEdit === true,
        canViewRsvps: activityAccess.canViewRsvps === true,
        canManagePolls: activityAccess.canManagePolls === true,
        canManageCheckin: activityAccess.canManageCheckin === true,
        canViewPolls: activityAccess.canViewPolls === true,
        canViewCheckin: activityAccess.canViewCheckin === true,
        managerAccess: activityAccess.managerAccess === true,
        delegatedActivityPermissions,
        created_by: row.created_by,
      };
    });
    const companionEvents = (workspace.companionPlans || []).map((row) => {
      const response = companionResponses.get(row.id);
      return {
        id: row.id,
        status: row.status,
        title: row.title,
        startsAt: row.starts_at || '',
        endsAt: planTimes.normalizeEndAt(row.starts_at || '', row.ends_at || ''),
        timeZone: row.time_zone || '',
        location: row.location || '',
        latitude: row.latitude,
        longitude: row.longitude,
        description: row.description || '',
        sourceUrl: row.source_url || '',
        publicShareable: row.status === 'published',
        intent: response?.intent || '',
        companionVisible: response?.companion_visible !== false,
        interestCounts: counts.get(`companion:${row.id}`) || null,
        companions: companionRows.get(`companion:${row.id}`) || [],
        companionActivity: true,
        platformCollected: row.is_platform_collected === true,
        cloud: true,
        canManage: row.is_platform_collected !== true && myCompanionPlans.has(row.id),
      };
    });
    const publicCountsByUrl = new Map();
    [...events, ...companionEvents].forEach((event) => {
      const key = eventLinks.normalizeEventUrl(event.sourceUrl);
      if (key && event.interestCounts) publicCountsByUrl.set(key, event.interestCounts);
    });
    const personalPlans = (workspace.personalPlans || []).map((row) => {
      const sourceUrl = row.source_url || '';
      return {
        id: row.id,
        userId: row.user_id,
        title: row.title,
        startsAt: row.starts_at || '',
        endsAt: planTimes.normalizeEndAt(row.starts_at || '', row.ends_at || ''),
        timeZone: row.time_zone || '',
        location: row.location || '',
        latitude: row.latitude,
        longitude: row.longitude,
        description: row.description || '',
        sourceUrl,
        companionVisible: row.companion_visible !== false,
        interestCounts: publicCountsByUrl.get(eventLinks.normalizeEventUrl(sourceUrl)) || null,
        personal: true,
        cloud: true,
      };
    });
    const friendPlanEvents = (workspace.friendPlans || []).map((row) => {
      const inviteeIds = friendInviteesByPlan.get(row.id) || [];
      return {
        id: row.id,
        title: row.title,
        startsAt: row.starts_at || '',
        endsAt: planTimes.normalizeEndAt(row.starts_at || '', row.ends_at || ''),
        timeZone: row.time_zone || '',
        location: row.location || '',
        latitude: row.latitude,
        longitude: row.longitude,
        description: row.description || '',
        friendPlan: true,
        ownerId: row.owner_user_id,
        friendPlanInviteeIds: inviteeIds,
        friendPlanResponses: row.owner_user_id === account.user?.id
          ? inviteeIds.map((inviteeId) => ({
            name: friendProfilesById.get(inviteeId)?.display_name || t('roleMember'),
            response: friendRsvpRowsByPlan.get(row.id)?.find((item) => item.user_id === inviteeId)?.response || '',
          }))
          : [],
        intent: friendResponses.get(row.id) || '',
        cloud: true,
        canManage: row.owner_user_id === account.user?.id,
        publicShareable: false,
        created_at: row.created_at,
      };
    });
    state = {
      version: 1,
      communities: [...deviceState.communities, ...communities],
      friends: workspace.friends || [],
      events: [...deviceState.events, ...events, ...companionEvents, ...personalPlans, ...friendPlanEvents],
    };
  }

  function clearManagerInvitationFromUrl(acceptedInvitation = null) {
    const url = new URL(window.location.href);
    url.searchParams.delete('manager_invite');
    url.searchParams.delete('manager_token');
    if (acceptedInvitation?.scope_type === 'community' && acceptedInvitation.community_id) {
      url.searchParams.set('view', 'manage');
      url.searchParams.set('community', acceptedInvitation.community_id);
      url.searchParams.delete('activity');
    } else if (acceptedInvitation?.scope_type === 'activity' && acceptedInvitation.plan_id) {
      url.searchParams.set('view', 'tools');
      url.searchParams.set('activity', acceptedInvitation.plan_id);
      url.searchParams.delete('community');
    }
    window.history.replaceState(window.history.state || null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  async function acceptManagerInvitationFromLocation() {
    const invitation = managerInvitationFromLocation();
    if (!invitation || !account.user) return null;
    if (!invitation.valid) {
      clearManagerInvitationFromUrl();
      showToast(t('delegationInviteInvalid'));
      return null;
    }
    if (managerInvitationProcessing?.id === invitation.id) return managerInvitationProcessing.promise;
    if (managerInvitationProcessing) return null;

    const entry = { id: invitation.id, promise: null };
    entry.promise = (async () => {
      try {
        const accepted = await backend.acceptManagerInvitation(invitation.id, invitation.token);
        if (!accepted || !['community', 'activity'].includes(accepted.scope_type)) {
          throw new Error('The invitation response was invalid.');
        }
        clearManagerInvitationFromUrl(accepted);
        showToast(t('delegationInviteAccepted'));
        return accepted;
      } catch (error) {
        console.warn('Manager invitation could not be accepted.', error);
        const message = authErrorText(error);
        const needsCorrectAccount = /verified email|another account|belongs to|must accept|manager of the invited/i.test(message);
        if (!needsCorrectAccount) clearManagerInvitationFromUrl();
        showToast(t(needsCorrectAccount ? 'delegationInviteWrongAccount' : 'delegationInviteInvalid'));
        return null;
      }
    })();
    managerInvitationProcessing = entry;
    try {
      return await entry.promise;
    } finally {
      if (managerInvitationProcessing === entry) managerInvitationProcessing = null;
    }
  }

  async function refreshAccountWorkspace(session) {
    const sequence = ++accountLoadSequence;
    const nextUserId = session?.user?.id || null;
    if (nextUserId !== (account.user?.id || null)) {
      planListMode = 'discover';
      planListModeChosen = false;
      activePeriod = 'upcoming';
    }
    account.user = session?.user || null;
    if (!account.user) {
      const registrationDialog = $('#registrationReminderDialog');
      if (registrationDialog?.open) registrationDialog.close();
      clearRegistrationReminder();
    }
    account.profile = null;
    account.organizerRequests = [];
    account.managerInvitations = [];
    account.error = null;
    accountLoading = true;
    cloudViewActive = false;
    state = JSON.parse(JSON.stringify(localState || readState()));
    render();

    try {
      if (account.user) await acceptManagerInvitationFromLocation();
      if (sequence !== accountLoadSequence) return;
      const workspace = await backend.loadWorkspace(account.user?.id || null);
      if (sequence !== accountLoadSequence) return;
      account.profile = workspace.profile;
      const profileLocale = i18n.normalize(workspace.profile?.locale);
      if (profileLocale && profileLocale !== language) {
        language = profileLocale;
        i18n.save(language);
        applyTranslations();
      }
      account.organizerRequests = workspace.organizerRequests || [];
      account.managerInvitations = workspace.managerInvitations || [];
      account.adminRequests = account.profile?.role === 'admin'
        ? account.organizerRequests.filter((request) => request.status === 'pending')
        : [];
      accountLoading = false;
      account.error = null;
      cloudViewActive = true;
      mergeWorkspaceIntoState(workspace);
      render();
      if (currentView === 'tools') void toolStoreController?.load({ force: true });
    } catch (error) {
      if (sequence !== accountLoadSequence) return;
      console.warn('MeetUGo workspace could not be loaded.', error);
      accountLoading = false;
      account.error = error;
      cloudViewActive = false;
      state = JSON.parse(JSON.stringify(localState || readState()));
      render();
      if (account.user) setAccountMessage('accountServiceUnavailable', 'error');
    }
  }

  function readAuthCallback() {
    const query = new URLSearchParams(window.location.search);
    const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const value = (key) => query.get(key) || fragment.get(key) || '';
    return {
      flow: value('auth_flow'),
      type: value('type'),
      error: value('error'),
      errorCode: value('error_code'),
      errorDescription: value('error_description'),
    };
  }

  function clearAuthCallbackUrl() {
    const url = new URL(window.location.href);
    ['auth_flow', 'code', 'type', 'error', 'error_code', 'error_description', 'token_hash', 'access_token', 'refresh_token', 'expires_in', 'token_type'].forEach((key) => {
      url.searchParams.delete(key);
    });
    window.history.replaceState(null, '', `${url.pathname}${url.search}`);
  }

  function openPasswordRecovery(session = null) {
    authView = 'password-reset';
    authMode = 'signin';
    showResendConfirmation = false;
    if (session?.user?.email && !$('#authEmail').value.trim()) $('#authEmail').value = session.user.email;
    accountMessage = { key: 'authResetLinkReady', state: 'info', values: {} };
    renderAccount();
    const dialog = $('#accountDialog');
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => $('#newPassword').focus(), 0);
  }

  async function initializeAccountService() {
    accountLoading = true;
    account.error = null;
    renderAccount();
    if (!backend || typeof backend.initialize !== 'function') {
      accountLoading = false;
      account.error = new Error('Account service not configured');
      renderAccount();
      restoreAppRouteFromLocation();
      return;
    }

    const callback = readAuthCallback();
    const callbackHasError = Boolean(callback.error || callback.errorCode || callback.errorDescription);
    try {
      accountServiceReady = await backend.initialize();
      if (!accountServiceReady) {
        accountLoading = false;
        account.error = new Error('Account service unavailable');
        renderAccount();
        restoreAppRouteFromLocation();
        return;
      }
      backend.onAuthStateChange((eventName, session) => {
        if (eventName === 'PASSWORD_RECOVERY') {
          openPasswordRecovery(session);
          clearAuthCallbackUrl();
        }
        if (['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED', 'USER_UPDATED'].includes(eventName)) {
          window.setTimeout(() => refreshAccountWorkspace(session), 0);
        }
      });
      const session = await backend.getSession();
      await refreshAccountWorkspace(session);
      if (callbackHasError && callback.flow === 'email-confirmation') {
        authMode = 'signin';
        authView = 'credentials';
        showResendConfirmation = true;
        accountMessage = { key: 'authConfirmationLinkExpired', state: 'error', values: {} };
        renderAccount();
        $('#accountDialog').showModal();
        clearAuthCallbackUrl();
      } else if (callbackHasError && (callback.flow === 'password-recovery' || callback.type === 'recovery'
        || /otp_expired|expired|invalid/i.test(`${callback.errorCode} ${callback.errorDescription}`))) {
        authMode = 'signin';
        authView = 'reset-request';
        accountMessage = { key: 'authResetLinkExpired', state: 'error', values: {} };
        renderAccount();
        $('#accountDialog').showModal();
        clearAuthCallbackUrl();
      } else if (callback.type === 'recovery' || callback.flow === 'password-recovery') {
        if (session) {
          openPasswordRecovery(session);
        } else {
          authMode = 'signin';
          authView = 'reset-request';
          accountMessage = { key: 'authResetLinkExpired', state: 'error', values: {} };
          renderAccount();
          $('#accountDialog').showModal();
        }
        clearAuthCallbackUrl();
      } else if (callback.flow === 'email-confirmation') {
        clearAuthCallbackUrl();
        if (session) {
          openAccountDialog('authEmailConfirmed');
        } else {
          authMode = 'signin';
          authView = 'credentials';
          showResendConfirmation = false;
          accountMessage = { key: 'authEmailConfirmedSignIn', state: 'success', values: {} };
          renderAccount();
          $('#accountDialog').showModal();
        }
      }
      restoreAppRouteFromLocation();
    } catch (error) {
      console.warn('MeetUGo account initialization failed.', error);
      accountLoading = false;
      if (accountServiceReady && callback.flow === 'email-confirmation'
        && (callbackHasError || isPasswordRecoveryError(error))) {
        account.error = null;
        authMode = 'signin';
        authView = 'credentials';
        showResendConfirmation = true;
        accountMessage = { key: 'authConfirmationLinkExpired', state: 'error', values: {} };
        renderAccount();
        $('#accountDialog').showModal();
        clearAuthCallbackUrl();
        restoreAppRouteFromLocation();
        return;
      }
      if (accountServiceReady && (isPasswordRecoveryError(error)
        || (callbackHasError && (callback.flow === 'password-recovery' || callback.type === 'recovery')))) {
        account.error = null;
        authMode = 'signin';
        authView = 'reset-request';
        accountMessage = { key: 'authResetLinkExpired', state: 'error', values: {} };
        renderAccount();
        $('#accountDialog').showModal();
        clearAuthCallbackUrl();
        restoreAppRouteFromLocation();
        return;
      }
      account.error = error;
      accountServiceReady = false;
      renderAccount();
      restoreAppRouteFromLocation();
    }
  }

  function openAccountDialog(messageKey = null) {
    authMode = 'signin';
    authView = 'credentials';
    showResendConfirmation = false;
    $('#authPassword').value = '';
    accountMessage = messageKey ? { key: messageKey, state: 'info', values: {} } : null;
    renderAccount();
    const dialog = $('#accountDialog');
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => (account.user ? $('#signOutButton') : $('#authEmail')).focus(), 0);
  }

  function returnToSignIn() {
    authMode = 'signin';
    authView = 'credentials';
    showResendConfirmation = false;
    accountMessage = null;
    $('#authPassword').value = '';
    $('#newPassword').value = '';
    renderAccount();
    window.setTimeout(() => (account.user ? $('#signOutButton') : $('#authEmail')).focus(), 0);
  }

  function setAuthBusy(busy) {
    authBusy = busy;
    const button = $('#authSubmit');
    const labelKey = authView === 'reset-request'
      ? 'authSendReset' : authMode === 'signup' ? 'authCreateAccount' : 'authSignIn';
    button.disabled = busy;
    $('#authSubmitLabel').textContent = t(busy ? 'authWorking' : labelKey);
    $('#authEmail').disabled = busy || confirmationResendBusy;
    $('#authDisplayName').disabled = busy;
    $('#authPassword').disabled = busy;
    $('#signInTab').disabled = busy;
    $('#signUpTab').disabled = busy;
    $('#forgotPassword').disabled = busy;
    $('#backToSignIn').disabled = busy || passwordUpdateBusy;
    $('#resendConfirmation').disabled = busy || confirmationResendBusy;
    $('#resendConfirmationEmail').disabled = busy || confirmationResendBusy;
    $('#resendResetLink').disabled = busy || resetResendBusy;
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (authBusy) return;
    if (!accountServiceReady) {
      setAccountMessage(accountServiceMessageKey(), 'error');
      return;
    }
    const email = $('#authEmail').value.trim();
    if (!email || !$('#authEmail').checkValidity()) {
      setAccountMessage('authEmailRequired', 'error');
      $('#authEmail').focus();
      return;
    }
    if (authView === 'reset-request') {
      await sendPasswordReset();
      return;
    }
    if (authView !== 'credentials') return;

    const password = $('#authPassword').value;
    if (!password) {
      setAccountMessage('authPasswordRequired', 'error');
      $('#authPassword').focus();
      return;
    }
    if (authMode === 'signup' && password.length < 8) {
      setAccountMessage('authPasswordTooShort', 'error');
      $('#authPassword').focus();
      return;
    }

    setAuthBusy(true);
    accountMessage = null;
    showResendConfirmation = false;
    renderAccountMessage();
    try {
      if (authMode === 'signup') {
        const displayName = $('#authDisplayName').value.trim();
        if (!displayName) {
          setAccountMessage('authDisplayNameRequired', 'error');
          $('#authDisplayName').focus();
          return;
        }
        const result = await backend.signUp({ email, password, displayName, locale: language });
        $('#authPassword').value = '';
        if (result.session) {
          await refreshAccountWorkspace(result.session);
          if (hasPostAuthRoute()) {
            restoreAppRouteFromLocation();
            return;
          }
          $('#accountDialog').close();
        } else {
          authView = 'signup-confirmation';
          accountMessage = null;
          renderAccount();
          window.setTimeout(() => $('#signupConfirmationTitle').focus(), 0);
        }
      } else {
        const result = await backend.signIn({ email, password });
        $('#authPassword').value = '';
        await refreshAccountWorkspace(result.session);
        if (hasPostAuthRoute()) {
          restoreAppRouteFromLocation();
          return;
        }
      }
    } catch (error) {
      if (authMode === 'signin' && isEmailNotConfirmed(error)) {
        showResendConfirmation = true;
        setAccountMessage('authEmailNotConfirmed', 'error');
      } else {
        setAccountMessage(accountErrorKey(error), 'error');
      }
    } finally {
      setAuthBusy(false);
      renderAccount();
    }
  }

  async function sendPasswordReset(isResend = false) {
    if (!accountServiceReady) {
      setAccountMessage(accountServiceMessageKey(), 'error');
      return;
    }
    const email = $('#authEmail').value.trim();
    if (!email || !$('#authEmail').checkValidity()) {
      setAccountMessage('authEmailRequired', 'error');
      $('#authEmail').focus();
      return;
    }
    if (isResend) resetResendBusy = true;
    else setAuthBusy(true);
    accountMessage = null;
    renderAccountMessage();
    renderAccount();
    try {
      await backend.sendPasswordReset(email);
      authView = 'reset-sent';
      showResendConfirmation = false;
      accountMessage = isResend ? { key: 'authResetLinkResent', state: 'success', values: {} } : null;
      renderAccount();
      window.setTimeout(() => $('#resetSentPanel').querySelector('h3').focus(), 0);
    } catch (error) {
      setAccountMessage(accountErrorKey(error), 'error');
    } finally {
      if (isResend) resetResendBusy = false;
      else setAuthBusy(false);
      renderAccount();
    }
  }

  async function resendConfirmation() {
    if (!accountServiceReady) {
      setAccountMessage(accountServiceMessageKey(), 'error');
      return;
    }
    const email = $('#authEmail').value.trim();
    if (!email || !$('#authEmail').checkValidity()) {
      setAccountMessage('authEmailRequired', 'error');
      $('#authEmail').focus();
      return;
    }
    confirmationResendBusy = true;
    accountMessage = null;
    renderAccount();
    try {
      await backend.resendConfirmation(email);
      setAccountMessage('authConfirmationResent', 'success');
    } catch (error) {
      setAccountMessage(accountErrorKey(error), 'error');
    } finally {
      confirmationResendBusy = false;
      renderAccount();
    }
  }

  async function handlePasswordReset(event) {
    event.preventDefault();
    if (passwordUpdateBusy) return;
    const password = $('#newPassword').value;
    if (password.length < 8) {
      setAccountMessage('authPasswordTooShort', 'error');
      $('#newPassword').focus();
      return;
    }
    passwordUpdateBusy = true;
    accountMessage = null;
    renderAccount();
    try {
      await backend.updatePassword(password);
      authView = 'credentials';
      authMode = 'signin';
      showResendConfirmation = false;
      $('#authPassword').value = '';
      $('#newPassword').value = '';
      clearAuthCallbackUrl();
      await refreshAccountWorkspace(await backend.getSession());
      if (hasPostAuthRoute()) {
        restoreAppRouteFromLocation();
        return;
      }
      setAccountMessage('authPasswordChanged', 'success');
      renderAccount();
    } catch (error) {
      if (isPasswordRecoveryError(error)) {
        authView = 'reset-request';
        setAccountMessage('authResetLinkExpired', 'error');
      } else {
        setAccountMessage(accountErrorKey(error), 'error');
      }
      renderAccount();
    } finally {
      passwordUpdateBusy = false;
      renderAccount();
    }
  }

  async function handleOrganizerRequest(event) {
    event.preventDefault();
    if (!isSignedIn()) return openAccountDialog('authServiceUnavailable');
    const form = $('#organizerRequestForm');
    const submit = form.querySelector('button[type="submit"]');
    const application = {
      communityIdea: $('#organizerRequestIdea').value.trim(),
      plannedActivities: $('#organizerRequestActivities').value.trim(),
      organizingExperience: $('#organizerRequestExperience').value.trim(),
      communityGuidelines: $('#organizerRequestGuidelines').value.trim(),
    };
    submit.disabled = true;
    try {
      await backend.requestOrganizerAccess(application);
      form.reset();
      organizerRequestFormOpen = false;
      await refreshAccountWorkspace(await backend.getSession());
      setAccountMessage('requestOrganizerSent', 'success');
    } catch (error) {
      console.warn('Organizer access request failed.', error);
      setAccountMessage('organizerRoleRequestFailed', 'error');
    } finally {
      submit.disabled = false;
    }
  }

  async function handleOrganizerReview(event) {
    const button = event.target.closest('[data-review-request]');
    if (!button) return;
    const { reviewRequest: requestId, reviewDecision: decision } = button.dataset;
    button.disabled = true;
    try {
      await backend.reviewOrganizerRequest(requestId, decision);
      await refreshAccountWorkspace(await backend.getSession());
    } catch (error) {
      console.warn('Organizer request review failed.', error);
      setAccountMessage('requestReviewFailed', 'error');
      button.disabled = false;
    }
  }

  async function handleCommunityReview(event) {
    const button = event.target.closest('[data-review-community]');
    if (!button) return;
    const { reviewCommunity: communityId, reviewDecision: decision } = button.dataset;
    button.disabled = true;
    try {
      await backend.reviewCommunity(communityId, decision);
      await refreshAccountWorkspace(await backend.getSession());
      setAccountMessage('communityReviewSaved', 'success');
    } catch (error) {
      console.warn('Community review failed.', error);
      setAccountMessage('requestReviewFailed', 'error');
      button.disabled = false;
    }
  }

  async function handleCommunityEdit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const communityId = editingCommunityId || $('#communityEditId').value;
    const community = getCommunity(communityId);
    if (!community || !hasCommunityPermission(community, 'edit_community')) {
      showToast(t('authPermissionError'));
      return;
    }
    const formData = new FormData(form);
    const values = {
      name: String(formData.get('name') || '').trim(),
      city: String(formData.get('city') || '').trim(),
      topic: String(formData.get('topic') || '').trim(),
      description: String(formData.get('description') || '').trim(),
    };
    const changed = ['name', 'city', 'topic', 'description'].some((key) => values[key] !== String(community[key] || '').trim());
    const resubmitted = changed && community.status !== 'pending';
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      await backend.updateCommunity(communityId, values);
      $('#communityEditDialog').close();
      editingCommunityId = null;
      await refreshAccountWorkspace(await backend.getSession());
      showToast(t(resubmitted ? 'communityResubmittedToast' : 'communityUpdatedToast'));
    } catch (error) {
      console.warn('Community update failed.', error);
      showToast(t(accountErrorKey(error)));
    } finally {
      submit.disabled = false;
    }
  }

  function updateViewUrl(name, { replaceHistory = false } = {}) {
    const url = new URL(window.location.href);
    const routeName = name === 'management' ? 'manage' : name;
    url.searchParams.set('view', routeName);
    if (name === 'management' && selectedManagedCommunityId) {
      url.searchParams.set('community', selectedManagedCommunityId);
    } else {
      url.searchParams.delete('community');
    }
    if (name === 'tools' && selectedToolActivityId) url.searchParams.set('activity', selectedToolActivityId);
    else url.searchParams.delete('activity');
    url.searchParams.delete('checkin_token');
    url.searchParams.delete('plan');
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl === currentUrl && !replaceHistory) return;
    const stateValue = { ...(window.history.state || {}), meetugoView: name, communityId: selectedManagedCommunityId || null, activityId: name === 'tools' ? selectedToolActivityId || null : null };
    delete stateValue.meetugoPlanId;
    if (replaceHistory) window.history.replaceState(stateValue, '', nextUrl);
    else window.history.pushState(stateValue, '', nextUrl);
  }

  function switchView(name, { updateHistory = true, replaceHistory = false } = {}) {
    const canManageCommunities = canAccessCommunityManager();
    if (name === 'management' && !canManageCommunities) {
      name = 'plans';
      selectedManagedCommunityId = null;
      replaceHistory = true;
    }
    if (name !== 'management') selectedManagedCommunityId = null;
    if (name !== 'tools') selectedToolActivityId = '';
    currentView = name;
    $('#openEventDialog').hidden = name === 'management' || name === 'tools';
    [['plansView', 'plans'], ['communitiesView', 'communities'], ['communityManagementView', 'management'], ['toolStoreView', 'tools']]
      .forEach(([id, viewName]) => {
        const hidden = name !== viewName;
        const view = $(`#${id}`);
        view.hidden = hidden;
        view.classList.toggle('is-hidden', hidden);
      });
    $$('[data-view]').forEach((button) => {
      const selected = button.dataset.view === name;
      button.classList.toggle('is-active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    if (updateHistory) updateViewUrl(name, { replaceHistory });
    renderPlanDetail();
    renderCommunityManager();
    if (name === 'tools') {
      toolStoreController?.render();
      void toolStoreController?.load({ force: true });
    } else {
      toolStoreController?.stopScanner?.();
    }
    syncSchedulePresentation();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openCommunityManager(communityId = '', { updateHistory = true, replaceHistory = false } = {}) {
    if (!canAccessCommunityManager()) {
      openAccountDialog('organizerRequired');
      return;
    }
    if (communityId && !managedCommunityById(communityId)) {
      showToast(t('communityManagerNotFound'));
      selectedManagedCommunityId = null;
      switchView('management', { updateHistory: true, replaceHistory: true });
      return;
    }
    selectedManagedCommunityId = communityId || null;
    switchView('management', { updateHistory, replaceHistory });
  }

  function openToolStore(activityId = '', options = {}) {
    if (!isSignedIn()) {
      openAccountDialog('responseRequiresAccount');
      return;
    }
    if (activityId) {
      const requestedActivityId = String(activityId);
      const event = state.events.find((item) => String(item.id) === requestedActivityId);
      const community = event ? getCommunity(event.communityId) : null;
      if (!event?.cloud || event.personal || event.friendPlan || event.companionActivity
        || !(community?.joined || event.managerAccess)) {
        if (options.updateHistory === false) switchView('plans', { replaceHistory: true });
        showToast(t('communityManagerNotFound'));
        return;
      }
      selectedToolActivityId = requestedActivityId;
    }
    switchView('tools', options);
    return true;
  }

  function clearSharedJoinTargetFromUrl(target) {
    const url = new URL(window.location.href);
    const currentTarget = shareJoin?.fromSearch(url.search);
    if (!currentTarget || currentTarget.type !== target.type || currentTarget.id !== target.id) return;
    url.searchParams.delete('join_type');
    url.searchParams.delete('join_id');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }

  function sharedJoinEvent(target) {
    return state.events.find((event) => String(event.id || '').toLowerCase() === target.id
      && (target.type === 'companion'
        ? event.companionActivity === true
        : event.companionActivity !== true && !event.personal && !event.friendPlan)) || null;
  }

  async function completeSharedPlanJoin(target) {
    const key = `${target.type}:${target.id}`;
    if (shareJoinInProgressKey) {
      if (shareJoinInProgressKey === key) return shareJoinPromise;
      return undefined;
    }
    shareJoinInProgressKey = key;
    shareJoinPromise = (async () => {
      const event = sharedJoinEvent(target);
      const community = target.type === 'activity' && event ? getCommunity(event.communityId) : null;
      if (!shareJoin?.canJoinPublicEvent(event, target, community)) {
        clearSharedJoinTargetFromUrl(target);
        if ($('#accountDialog').open) $('#accountDialog').close();
        showToast(t('sharePlanUnavailable'));
        return;
      }
      if (!isSignedIn() || authView === 'password-reset') return;

      try {
        await shareJoin.savePublicResponse({
          event,
          target,
          community,
          userId: account.user.id,
          backend,
        });
      } catch (error) {
        console.warn('Public plan response could not be saved.', error);
        if (target.type === 'activity') {
          try { await refreshAccountWorkspace(await backend.getSession()); } catch (_) { /* Keep the original error visible. */ }
        }
        showToast(t(accountErrorKey(error)));
        return;
      }

      clearSharedJoinTargetFromUrl(target);
      try {
        await refreshAccountWorkspace(await backend.getSession());
      } catch (error) {
        console.warn('Public plan response was saved, but the workspace could not be refreshed.', error);
      }
      const savedEvent = sharedJoinEvent(target) || event;
      if ($('#accountDialog').open) $('#accountDialog').close();
      if (isSignedIn()) {
        showMySchedule();
        render();
      }
      const reminderShown = openRegistrationReminder(savedEvent);
      if (!reminderShown) showToast(t(account.error ? 'accountServiceUnavailable' : 'shareJoinSaved'));
    })();
    try {
      return await shareJoinPromise;
    } finally {
      shareJoinPromise = null;
      shareJoinInProgressKey = '';
    }
  }

  function clearActivityRegistrationTargetFromUrl() {
    const url = new URL(window.location.href);
    ['register_type', 'register_id', 'register_token'].forEach((key) => url.searchParams.delete(key));
    window.history.replaceState(window.history.state || null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  async function completeActivityRegistrationFromLocation(target) {
    if (!target?.valid) {
      clearActivityRegistrationTargetFromUrl();
      showToast(t('activityRegistrationLoadFailed'));
      return;
    }
    if (!isSignedIn()) {
      switchView('plans', { updateHistory: false });
      if (account.user) {
        if (!accountLoading && authView !== 'password-reset') showToast(t('accountServiceUnavailable'));
      } else if (!$('#accountDialog').open) {
        openAccountDialog('activityRegistrationRequiresAccount');
        authMode = 'signup';
        renderAccount();
        window.setTimeout(() => $('#authDisplayName').focus(), 0);
      }
      return;
    }
    if (authView === 'password-reset') return;
    const requestKey = `${target.activityId}:${target.shareToken || ''}`;
    if (activityRegistrationRouteProcessingKey === requestKey) return;
    activityRegistrationRouteProcessingKey = requestKey;
    switchView('plans', { updateHistory: false });
    try {
      const context = await backend.getActivityRegistrationContext(target.activityId, target.shareToken);
      const currentTarget = activityRegistrationTargetFromLocation();
      if (!currentTarget?.valid || currentTarget.activityId !== target.activityId
        || currentTarget.shareToken !== target.shareToken) return;
      clearActivityRegistrationTargetFromUrl();
      openActivityRegistrationDialog(context, target.shareToken);
    } catch (error) {
      console.warn('The linked activity registration form could not be loaded.', error);
      clearActivityRegistrationTargetFromUrl();
      showToast(t('activityRegistrationLoadFailed'));
    } finally {
      activityRegistrationRouteProcessingKey = '';
    }
  }

  function restoreAppRouteFromLocation() {
    const query = new URLSearchParams(window.location.search);
    const managerInvitation = managerInvitationFromLocation();
    if (managerInvitation) {
      if (!managerInvitation.valid) {
        clearManagerInvitationFromUrl();
        showToast(t('delegationInviteInvalid'));
        return;
      }
      if (!isSignedIn()) {
        switchView('plans', { updateHistory: false });
        if (!account.user) openAccountDialog('delegationInviteSignIn');
        else if (!accountLoading) showToast(t('accountServiceUnavailable'));
        return;
      }
      if (!managerInvitationProcessing) {
        void backend.getSession().then(refreshAccountWorkspace).catch((error) => {
          console.warn('Manager invitation route could not be refreshed.', error);
          showToast(t('accountServiceUnavailable'));
        });
      }
      return;
    }
    const requestedFriendCode = query.get('friend_code') || '';
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedFriendCode)) {
      if (isSignedIn()) {
        const connectUrl = new URL('/connect.html', window.MeetUGoSiteUrl.appOrigin());
        connectUrl.searchParams.set('friend', requestedFriendCode);
        const socialEventType = query.get('social_event_type') || '';
        const socialEventId = query.get('social_event_id') || '';
        const socialEventUuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (['plan', 'companion', 'friend'].includes(socialEventType) && socialEventUuidPattern.test(socialEventId)) {
          connectUrl.searchParams.set('social_event_type', socialEventType);
          connectUrl.searchParams.set('social_event_id', socialEventId);
        }
        window.location.replace(connectUrl.toString());
      } else {
        switchView('plans', { updateHistory: false });
        openAccountDialog('friendConnectRequiresAccount');
      }
      return;
    }
    const activityRegistrationTarget = activityRegistrationTargetFromLocation();
    if (activityRegistrationTarget) {
      void completeActivityRegistrationFromLocation(activityRegistrationTarget);
      return;
    }
    const sharedJoinTarget = sharedJoinTargetFromLocation();
    if (sharedJoinTarget) {
      switchView('plans', { updateHistory: false });
      if (isSignedIn() && authView !== 'password-reset') {
        void completeSharedPlanJoin(sharedJoinTarget);
      } else if (account.user) {
        if (authView !== 'password-reset') showToast(t('accountServiceUnavailable'));
      } else if (!$('#accountDialog').open) {
        openAccountDialog();
        authMode = 'signup';
        renderAccount();
        window.setTimeout(() => $('#authDisplayName').focus(), 0);
      }
      return;
    }
    if (query.get('show_account') === '1' && !isSignedIn()) {
      switchView('plans', { updateHistory: false });
      openAccountDialog();
      return;
    }
    if (planDetail.planIdFromSearch(window.location.search) !== null) {
      if (isSignedIn() && authView !== 'password-reset' && $('#accountDialog').open) $('#accountDialog').close();
      switchView('plans', { updateHistory: false });
      $('#planDetailTitle').focus({ preventScroll: true });
      return;
    }
    const requestedView = query.get('view');
    if (requestedView === 'manage') {
      const communityId = query.get('community') || '';
      if (!isSignedIn()) {
        selectedManagedCommunityId = null;
        switchView('plans', { updateHistory: false });
        openAccountDialog('responseRequiresAccount');
        return;
      }
      if (!canAccessCommunityManager()) {
        selectedManagedCommunityId = null;
        switchView('plans', { replaceHistory: true });
        if (communityId) showToast(t('communityManagerNotFound'));
        return;
      }
      openCommunityManager(communityId, { updateHistory: false });
      return;
    }
    if (requestedView === 'tools') {
      const activityId = query.get('activity') || '';
      if (!isSignedIn()) {
        openAccountDialog('responseRequiresAccount');
        return;
      }
      selectedToolActivityId = activityId;
      openToolStore(activityId, { updateHistory: false });
      return;
    }
    switchView(requestedView === 'communities' ? 'communities' : 'plans', { updateHistory: false });
  }

  async function setIntent(eventId, intent) {
    const event = state.events.find((item) => item.id === eventId);
    if (!event || event.personal || event.sample) return;
    if (event.cloud && event.communityId && !event.companionActivity && !event.friendPlan) return;
    const nextIntent = event.intent === intent ? '' : intent;
    const currentPresentation = window.MeetUGoIntentPresentation.forEvent(event);
    const savedResponseToastKey = intent === 'together'
      ? currentPresentation.hasOtherPeopleLooking ? 'togetherJoinedToast' : 'togetherToast'
      : event.cloud ? 'cloudResponseSaved' : 'goingToast';
    if (safeEventUrl(event.sourceUrl) && !isSignedIn()) {
      if (account.user) showToast(t('accountServiceUnavailable'));
      else openAccountDialog('eventLinkRequiresAccount');
      return;
    }
    if (event.cloud) {
      if (!isSignedIn()) {
        if (account.user) showToast(t('accountServiceUnavailable'));
        else openAccountDialog('responseRequiresAccount');
        return;
      }
      if (!event.companionActivity) {
        const community = getCommunity(event.communityId);
        if (!community?.joined) {
          showToast(t('joinCommunityToRespond', { name: communityValue(community, 'name') || t('sampleCommunityFallback') }));
          switchView('communities');
          return;
        }
      }
      try {
        if (event.companionActivity) {
          await backend.saveCompanionRsvp(event.id, account.user.id, nextIntent, event.companionVisible !== false);
        } else {
          await backend.saveRsvp(event.id, account.user.id, nextIntent, event.companionVisible !== false);
        }
        await refreshAccountWorkspace(await backend.getSession());
        if (nextIntent) {
          showMySchedule();
          render();
        }
        const reminderShown = nextIntent ? openRegistrationReminder(event) : false;
        if (!reminderShown) showToast(t(nextIntent ? savedResponseToastKey : 'responseRemovedToast'));
      } catch (error) {
        showToast(t(accountErrorKey(error)));
      }
      return;
    }
    event.intent = nextIntent;
    if (!(account.user && event.sample)) saveState();
    if (nextIntent) showMySchedule();
    render();
    const reminderShown = event.intent ? openRegistrationReminder(event) : false;
    if (!reminderShown) {
      showToast(event.intent ? t(savedResponseToastKey) : t('responseRemovedToast'));
    }
  }

  async function setCompanionVisibility(eventId, visible) {
    const event = state.events.find((item) => item.id === eventId);
    if (!event || !isSignedIn()) return;
    if (event.cloud && event.communityId && !event.companionActivity && !event.friendPlan) return;
    if (event.personal && event.userId !== account.user.id) return;
    if (event.cloud && !event.personal && !event.intent) return;
    const previousVisible = event.companionVisible !== false;
    const nextVisible = Boolean(visible);
    event.companionVisible = nextVisible;
    try {
      if (event.personal) {
        await backend.setPersonalPlanCompanionVisibility(event.id, nextVisible);
        await refreshAccountWorkspace(await backend.getSession());
      } else if (event.cloud) {
        if (event.companionActivity) {
          await backend.setCompanionRsvpVisibility(event.id, account.user.id, nextVisible);
        } else {
          await backend.setPlanCompanionVisibility(event.id, account.user.id, nextVisible);
        }
        await refreshAccountWorkspace(await backend.getSession());
      } else {
        saveState();
        render();
      }
      showToast(t('companionVisibilitySaved'));
    } catch (error) {
      event.companionVisible = previousVisible;
      showToast(t(accountErrorKey(error)));
      render();
    }
  }

  async function toggleCommunity(id) {
    const community = getCommunity(id);
    if (!community || community.sample) return;
    if (community.cloud) {
      if (community.status !== 'active') {
        const statusKey = community.status === 'declined' ? 'communityStatusDeclined'
          : community.status === 'archived' ? 'communityStatusArchived' : 'communityStatusPending';
        showToast(t(statusKey));
        return;
      }
      if (!isSignedIn()) {
        if (account.user) showToast(t('accountServiceUnavailable'));
        else openAccountDialog('joinRequiresAccount');
        return;
      }
      try {
        if (community.joined) await backend.leaveCommunity(community.id, account.user.id);
        else await backend.joinCommunity(community.id, account.user.id);
        await refreshAccountWorkspace(await backend.getSession());
        showToast(t('cloudMembershipSaved'));
      } catch (error) {
        showToast(t(accountErrorKey(error)));
      }
      return;
    }
    community.joined = !community.joined;
    if (!(account.user && community.sample)) saveState();
    render();
    showToast(account.user && community.sample
      ? t('sampleMembershipLocal')
      : t(community.joined ? 'communityJoinedToast' : 'communityLeftToast', { name: communityValue(community, 'name') }));
  }

  async function deleteEvent(id) {
    const event = state.events.find((item) => item.id === id);
    if (!event) return;
    if (event.personal) {
      if (!isSignedIn() || event.userId !== account.user.id) {
        showToast(t('authPermissionError'));
        return;
      }
      try {
        await backend.deletePersonalPlan(event.id);
        await refreshAccountWorkspace(await backend.getSession());
        showToast(t('privatePlanDeletedToast'));
      } catch (error) {
        showToast(t(accountErrorKey(error)));
      }
      return;
    }
    if (event.cloud) {
      if (!isSignedIn() || !event.canManage) {
        showToast(t('authPermissionError'));
        return;
      }
      try {
        if (event.friendPlan) {
          await backend.deleteFriendPlan(event.id);
          await refreshAccountWorkspace(await backend.getSession());
          showToast(t('friendPlanDeletedToast'));
        } else if (event.companionActivity) {
          await backend.deleteCompanionPlan(event.id);
          await refreshAccountWorkspace(await backend.getSession());
          showToast(t('companionPlanDeletedToast'));
        } else {
          await backend.deletePlan(event.id);
          await refreshAccountWorkspace(await backend.getSession());
          showToast(t('cloudPlanDeleted'));
        }
      } catch (error) {
        showToast(t(accountErrorKey(error)));
      }
      return;
    }
    if (!event.localCreated) return;
    state.events = state.events.filter((item) => item.id !== id);
    saveState();
    render();
    showToast(t('planRemovedToast'));
  }

  function previewEventLink() {
    const input = $('#eventLinkUrl');
    const button = $('#readEventLink');
    const raw = input.value.trim();
    button.disabled = !raw || isReadingEventLink;
    if (!raw) {
      setLinkImportStatus();
      return;
    }
    const url = safeEventUrl(raw);
    if (!url) {
      setLinkImportStatus(/^https?:\/\//i.test(raw) ? 'eventLinkInvalid' : '', {}, 'error');
      return;
    }
    const provider = eventProvider(url);
    applyEventPrefill(eventDetailsFromUrl(url, provider));
    setLinkImportStatus(provider.supported ? 'eventLinkDetected' : 'eventLinkDetectedUnknown', { provider: provider.label }, 'info');
  }

  async function readEventLinkDetails() {
    const input = $('#eventLinkUrl');
    const button = $('#readEventLink');
    const url = safeEventUrl(input.value);
    if (!url) {
      setLinkImportStatus('eventLinkInvalid', {}, 'error');
      input.focus();
      return;
    }
    const provider = eventProvider(url);
    const urlDetails = eventDetailsFromUrl(url, provider);
    applyEventPrefill(urlDetails);
    if (!provider.supported) {
      setLinkImportStatus('eventLinkUnsupported', { provider: provider.label }, 'info');
      return;
    }

    isReadingEventLink = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    setLinkImportStatus('eventLinkReading', {}, 'loading');
    try {
      const pageDetails = await fetchPublicEventPage(url);
      const currentUrl = safeEventUrl(input.value);
      if (!currentUrl || currentUrl.href !== url.href) return;
      const hasPageDetails = pageDetails && Object.values(pageDetails).some(Boolean);
      if (hasPageDetails) {
        applyEventPrefill({
          title: pageDetails.title || urlDetails.title,
          startsAt: pageDetails.startsAt || urlDetails.startsAt,
          startsAtLocal: pageDetails.startsAt ? pageDetails.startsAtLocal : urlDetails.startsAtLocal,
          location: pageDetails.location || urlDetails.location,
          description: pageDetails.description || urlDetails.description,
        });
        setLinkImportStatus('eventLinkImported', { provider: provider.label }, 'success');
      } else if (Object.values(urlDetails).some(Boolean)) {
        setLinkImportStatus('eventLinkPartial', { provider: provider.label }, 'warning');
      } else {
        setLinkImportStatus('eventLinkReadFailed', {}, 'warning');
      }
    } finally {
      isReadingEventLink = false;
      button.removeAttribute('aria-busy');
      button.disabled = !input.value.trim();
    }
  }

  function makeRegistrationFieldId() {
    if (typeof window.crypto?.randomUUID === 'function') return window.crypto.randomUUID();
    return `field_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }

  function renderRegistrationFieldBuilder() {
    const container = $('#registrationFieldList');
    if (!container) return;
    container.innerHTML = registrationFieldDrafts.map((field, index) => `
      <article class="registration-field-card" data-registration-field="${escapeHTML(field.id)}">
        <div class="registration-field-card-heading"><strong>${escapeHTML(t('registrationFieldLabel'))} ${index + 1}</strong><button class="button button-plain" type="button" data-remove-registration-field="${escapeHTML(field.id)}">${escapeHTML(t('registrationFieldRemove'))}</button></div>
        <label class="field-label"><span>${escapeHTML(t('registrationFieldLabel'))}</span><input class="field-control" data-registration-label maxlength="80" value="${escapeHTML(field.label || '')}" required></label>
        <div class="field-group"><label class="field-label"><span>${escapeHTML(t('registrationFieldType'))}</span><select class="field-control" data-registration-type>
          <option value="text" ${field.type === 'text' ? 'selected' : ''}>${escapeHTML(t('registrationFieldText'))}</option>
          <option value="email" ${field.type === 'email' ? 'selected' : ''}>${escapeHTML(t('registrationFieldEmail'))}</option>
          <option value="select" ${field.type === 'select' ? 'selected' : ''}>${escapeHTML(t('registrationFieldSelect'))}</option>
          <option value="checkbox" ${field.type === 'checkbox' ? 'selected' : ''}>${escapeHTML(t('registrationFieldCheckbox'))}</option>
        </select></label></div>
        <label class="registration-field-required"><input type="checkbox" data-registration-required ${field.required ? 'checked' : ''}><span>${escapeHTML(t('registrationFieldRequired'))}</span></label>
        <div class="field-group" data-registration-options ${field.type === 'select' ? '' : 'hidden'}><label class="field-label"><span>${escapeHTML(t('registrationFieldOptions'))}</span><textarea class="field-control field-textarea" data-registration-options-input maxlength="1700" rows="3" placeholder="${escapeHTML(t('registrationFieldOptionsPlaceholder'))}">${escapeHTML(Array.isArray(field.options) ? field.options.join('\n') : '')}</textarea></label></div>
      </article>`).join('');
    $('#registrationFieldStatus').textContent = '';
  }

  function collectRegistrationFieldDrafts() {
    const rawFields = $$('.registration-field-card', $('#registrationFieldList')).map((card) => {
      const type = $('[data-registration-type]', card)?.value || 'text';
      const field = {
        id: card.dataset.registrationField || makeRegistrationFieldId(),
        label: $('[data-registration-label]', card)?.value.trim() || '',
        type,
        required: Boolean($('[data-registration-required]', card)?.checked),
      };
      if (type === 'select') {
        field.options = String($('[data-registration-options-input]', card)?.value || '')
          .split('\n').map((option) => option.trim()).filter(Boolean);
      }
      return field;
    });
    const normalized = activityRegistration?.normalizeFields(rawFields);
    if (!normalized) {
      $('#registrationFieldStatus').textContent = t('registrationFieldsInvalid');
      return null;
    }
    $('#registrationFieldStatus').textContent = '';
    registrationFieldDrafts = normalized.map((field) => ({ ...field }));
    return normalized;
  }

  function openEventDialog(initialCommunityId = '') {
    if (!isSignedIn()) {
      if (account.user) showToast(t('accountServiceUnavailable'));
      else openAccountDialog('planRequiresAccount');
      return;
    }
    const dialog = $('#eventDialog');
    editingEventId = null;
    $('#eventForm').reset();
    registrationFieldDrafts = [];
    $('#activityVisibilityPublic').checked = true;
    $('#activityRequireApproval').checked = false;
    renderRegistrationFieldBuilder();
    selectedFriendInviteeIds = [];
    mapPicker?.clear();
    eventEndWasAutoFilled = false;
    syncPlanEndTime();
    Object.keys(autoPrefilled).forEach((key) => { delete autoPrefilled[key]; });
    setLinkImportStatus();
    $('#readEventLink').disabled = true;
    // Keep general plan creation private; a community card can preselect an approved community activity.
    planType = initialCommunityId ? 'activity' : 'personal';
    $('#planCompanionVisibility').checked = true;
    renderCommunityFilters();
    syncPlanTypeUI();
    if (initialCommunityId) $('#eventCommunity').value = initialCommunityId;
    dialog.showModal();
    void syncPlanTimeZoneFromNetwork();
    $('#eventTitle').focus();
  }

  function resetEventFormAfterSave(form) {
    form.reset();
    selectedFriendInviteeIds = [];
    mapPicker?.clear();
    planType = 'personal';
    Object.keys(autoPrefilled).forEach((key) => { delete autoPrefilled[key]; });
    setLinkImportStatus();
    $('#readEventLink').disabled = true;
    $('#eventDialog').close();
  }

  function openEventEditDialog(eventId) {
    const plan = state.events.find((event) => event.id === eventId);
    if (!canEditEvent(plan)) {
      showToast(t('authPermissionError'));
      return;
    }
    editingEventId = plan.id;
    planType = eventPlanType(plan);
    selectedFriendInviteeIds = Array.isArray(plan.friendPlanInviteeIds) ? [...plan.friendPlanInviteeIds] : [];
    $('#eventForm').reset();
    registrationFieldDrafts = activityRegistration?.normalizeFields(plan.registrationFields || [])?.map((field) => ({ ...field })) || [];
    const activityVisibilityRadio = { public: 'Public', members: 'Members', link: 'Link' }[plan.visibility] || 'Public';
    $(`#activityVisibility${activityVisibilityRadio}`).checked = true;
    $('#activityRequireApproval').checked = plan.requiresRegistrationApproval === true;
    renderRegistrationFieldBuilder();
    mapPicker?.clear();
    Object.keys(autoPrefilled).forEach((key) => { delete autoPrefilled[key]; });
    setLinkImportStatus();
    renderCommunityFilters();
    syncPlanTypeUI();

    const timeZone = timeZones.resolveTimeZone(plan.timeZone || timeZones.deviceTimeZone());
    $('#eventTitle').value = eventValue(plan, 'title');
    $('#eventLinkUrl').value = safeEventUrl(plan.sourceUrl)?.href || '';
    $('#eventStart').value = plan.startsAt ? toLocalInput(plan.startsAt, timeZone) : '';
    $('#eventEnd').value = plan.endsAt ? toLocalInput(plan.endsAt, timeZone) : '';
    eventEndWasAutoFilled = Boolean(plan.startsAt)
      && (!plan.endsAt || planTimes.isDefaultDuration(plan.startsAt, plan.endsAt));
    $('#eventLocation').value = eventValue(plan, 'location');
    $('#eventDescription').value = eventValue(plan, 'description');
    mapPicker?.setValue(plan.latitude, plan.longitude, eventValue(plan, 'location'));
    $('#eventCommunity').value = plan.communityId || '';
    selectTimeZone(timeZone);
    syncPlanEndTime();
    $('#planCompanionVisibility').checked = plan.companionVisible !== false;
    timeZoneSelectionChanged = false;
    $('#eventTimeZoneStatus').textContent = '';
    $('#readEventLink').disabled = !$('#eventLinkUrl').value.trim();
    $('#eventDialog').showModal();
    $('#eventTitle').focus();
  }

  function openCommunityDialog() {
    if (!canCreateCommunity()) {
      showToast(t('organizerRequired'));
      return;
    }
    $('#communityDialog').showModal();
    $('#communityName').focus();
  }

  function openCommunityEditDialog(communityId) {
    const community = getCommunity(communityId);
    if (!community?.cloud || !hasCommunityPermission(community, 'edit_community') || community.status === 'archived') {
      showToast(t('authPermissionError'));
      return;
    }
    editingCommunityId = community.id;
    $('#communityEditId').value = community.id;
    $('#communityEditName').value = community.name || '';
    $('#communityEditCity').value = community.city || '';
    $('#communityEditTopic').value = community.topic || '';
    $('#communityEditDescription').value = community.description || '';
    $('#communityEditDialog').showModal();
    $('#communityEditName').focus();
  }

  function getSelectedTimeZone() {
    return timeZones.resolveTimeZone($('#eventTimeZone')?.value || timeZones.deviceTimeZone());
  }

  function selectTimeZone(zone) {
    const select = $('#eventTimeZone');
    const timeZone = timeZones.resolveTimeZone(zone);
    if (!select) return;
    if (![...select.options].some((option) => option.value === timeZone)) {
      const option = document.createElement('option');
      option.value = timeZone;
      option.textContent = timeZone;
      select.append(option);
    }
    select.value = timeZone;
  }

  function setTimeZoneFormDefault(zone, applyToCurrentSelection = true) {
    const select = $('#eventTimeZone');
    if (!select || !timeZones.isValidTimeZone(zone)) return;
    const currentSelection = select.value;
    let selectedOption = [...select.options].find((option) => option.value === zone);
    if (!selectedOption) {
      selectedOption = document.createElement('option');
      selectedOption.value = zone;
      selectedOption.textContent = zone;
      select.append(selectedOption);
    }
    [...select.options].forEach((option) => { option.defaultSelected = option === selectedOption; });
    select.value = applyToCurrentSelection ? zone : currentSelection;
  }

  async function syncPlanTimeZoneFromNetwork() {
    if (networkTimeZoneLookupStarted) return networkTimeZoneLookupPromise;
    networkTimeZoneLookupStarted = true;
    const fallbackZone = timeZones.deviceTimeZone();
    const status = $('#eventTimeZoneStatus');
    if (status) status.textContent = t('networkTimeZoneChecking');

    networkTimeZoneLookupPromise = timeZones.networkTimeZone().then((zone) => {
      networkTimeZoneLookupComplete = true;
      if (!zone) {
        if (status) {
          status.textContent = t(timeZoneSelectionChanged ? 'networkTimeZoneManual' : 'networkTimeZoneFallback', { zone: fallbackZone });
        }
        return null;
      }
      networkPlanTimeZone = zone;
      const hasEnteredDate = Boolean($('#eventStart')?.value.trim());
      const applyToCurrentSelection = !editingEventId && !timeZoneSelectionChanged && !hasEnteredDate;
      setTimeZoneFormDefault(zone, applyToCurrentSelection);
      if (status) {
        status.textContent = t(applyToCurrentSelection ? 'networkTimeZoneApplied' : 'networkTimeZonePreserved', { zone });
      }
      return zone;
    }).catch(() => {
      networkTimeZoneLookupComplete = true;
      if (status) {
        status.textContent = t(timeZoneSelectionChanged ? 'networkTimeZoneManual' : 'networkTimeZoneFallback', { zone: fallbackZone });
      }
      return null;
    });
    return networkTimeZoneLookupPromise;
  }

  function initializeMapPicker() {
    if (!window.MeetUGoMapPicker?.create) return;
    mapPicker = window.MeetUGoMapPicker.create({
      map: $('#locationMap'),
      locationInput: $('#eventLocation'),
      latitudeInput: $('#eventLatitude'),
      longitudeInput: $('#eventLongitude'),
      searchInput: $('#locationSearch'),
      searchButton: $('#locationSearchButton'),
      results: $('#locationSearchResults'),
      status: $('#locationSearchStatus'),
      translate: (key, values) => t(key, values),
    });
  }

  function initializeTimeZoneSelect() {
    const select = $('#eventTimeZone');
    if (!select) return;
    const deviceZone = timeZones.deviceTimeZone();
    select.innerHTML = timeZones.supportedTimeZones().map((zone) =>
      `<option value="${escapeHTML(zone)}">${escapeHTML(zone)}</option>`).join('');
    setTimeZoneFormDefault(deviceZone);
  }

  function toLocalInput(isoValue, timeZone = getSelectedTimeZone()) {
    return timeZones.instantToLocalDateTime(isoValue, timeZone);
  }

  function syncPlanEndTime() {
    const start = $('#eventStart');
    const end = $('#eventEnd');
    if (!start || !end) return;
    const startValue = start.value.trim();
    end.disabled = !startValue;
    if (!startValue) {
      end.value = '';
      end.removeAttribute('min');
      eventEndWasAutoFilled = false;
      return;
    }
    end.min = startValue;
    if (eventEndWasAutoFilled || !end.value.trim()) {
      const defaultEnd = planTimes.defaultEndLocalDateTime(startValue, getSelectedTimeZone(), timeZones);
      if (defaultEnd) {
        end.value = defaultEnd;
        eventEndWasAutoFilled = true;
      }
    }
  }

  function bindEvents() {
    $$('[data-view]').forEach((button) => button.addEventListener('click', () => {
      if (button.dataset.view === 'management') openCommunityManager();
      else if (button.dataset.view === 'tools') openToolStore();
      else switchView(button.dataset.view);
    }));
    $$('[data-switch-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.switchView)));
    window.addEventListener('popstate', restoreAppRouteFromLocation);
    $('#languageSelect').addEventListener('change', (event) => setLanguage(event.currentTarget.value));
    $('#openAccountDialog').addEventListener('click', () => openAccountDialog());
    $('#openCommunityManagement').addEventListener('click', () => {
      $('#accountDialog').close();
      openCommunityManager();
    });
    $('#createManagedCommunity').addEventListener('click', openCommunityDialog);
    $('#backToManagedCommunities').addEventListener('click', () => openCommunityManager('', { replaceHistory: true }));
    $('#inviteCommunityManagers').addEventListener('click', () => {
      if (selectedManagedCommunityId) openManagerInvitationDialog('community', selectedManagedCommunityId);
    });
    $('#loadCommunityRoster').addEventListener('click', loadManagedCommunityRoster);
    $('#managerInvitationForm').addEventListener('submit', submitManagerInvitationForm);
    $('#managerInvitationTargetType').addEventListener('change', updateManagerInvitationTargetFields);
    $('#copyManagerInvitation').addEventListener('click', copyManagerInvitationLink);
    $('#managerInvitationDialog').addEventListener('close', () => { managerInvitationDialogContext = null; });
    $('#editManagedCommunity').addEventListener('click', () => {
      if (selectedManagedCommunityId) openCommunityEditDialog(selectedManagedCommunityId);
    });
    $('#createManagedActivity').addEventListener('click', () => {
      if (selectedManagedCommunityId) openEventDialog(selectedManagedCommunityId);
    });
    $$('[data-auth-mode]').forEach((button) => button.addEventListener('click', () => {
      authMode = button.dataset.authMode;
      authView = 'credentials';
      showResendConfirmation = false;
      $('#authPassword').value = '';
      accountMessage = null;
      renderAccount();
      window.setTimeout(() => (authMode === 'signup' ? $('#authDisplayName') : $('#authEmail')).focus(), 0);
    }));
    $('#authForm').addEventListener('submit', handleAuthSubmit);
    $('#forgotPassword').addEventListener('click', () => {
      authMode = 'signin';
      authView = 'reset-request';
      showResendConfirmation = false;
      $('#authPassword').value = '';
      accountMessage = null;
      renderAccount();
      $('#authEmail').focus();
    });
    $('#backToSignIn').addEventListener('click', returnToSignIn);
    $('#confirmationBackToSignIn').addEventListener('click', returnToSignIn);
    $('#resetSentBackToSignIn').addEventListener('click', returnToSignIn);
    $$('[data-resend-confirmation]').forEach((button) => button.addEventListener('click', resendConfirmation));
    $('#resendResetLink').addEventListener('click', () => sendPasswordReset(true));
    $('#authEmail').addEventListener('input', () => {
      if (showResendConfirmation) {
        showResendConfirmation = false;
        renderAccount();
      }
      if (accountMessage?.state === 'error') {
        accountMessage = null;
        renderAccountMessage();
      }
    });
    $('#authPassword').addEventListener('input', () => {
      if (accountMessage?.state === 'error') {
        accountMessage = null;
        renderAccountMessage();
      }
    });
    $('#passwordResetForm').addEventListener('submit', handlePasswordReset);
    $('#toggleOrganizerRequestForm').addEventListener('click', () => {
      organizerRequestFormOpen = !organizerRequestFormOpen;
      renderAccount();
      if (organizerRequestFormOpen) $('#organizerRequestIdea').focus();
    });
    $('#organizerRequestForm').addEventListener('submit', handleOrganizerRequest);
    $('#adminRequestsList').addEventListener('click', handleOrganizerReview);
    $('#adminCommunityRequestsList').addEventListener('click', handleCommunityReview);
    $('#signOutButton').addEventListener('click', async () => {
      try {
        await backend.signOut();
        $('#accountDialog').close();
        await refreshAccountWorkspace(null);
      } catch (error) {
        setAccountMessage(accountErrorKey(error), 'error');
      }
    });
    $('#eventStart').addEventListener('input', syncPlanEndTime);
    $('#eventEnd').addEventListener('input', () => { eventEndWasAutoFilled = false; });
    $('#eventLinkUrl').addEventListener('input', previewEventLink);
    $('#eventLinkUrl').addEventListener('blur', () => {
      const raw = $('#eventLinkUrl').value.trim();
      if (raw && !safeEventUrl(raw)) setLinkImportStatus('eventLinkInvalid', {}, 'error');
    });
    $('#readEventLink').addEventListener('click', readEventLinkDetails);
    $('#eventTimeZone').addEventListener('change', () => {
      timeZoneSelectionChanged = true;
      const status = $('#eventTimeZoneStatus');
      if (status && networkTimeZoneLookupStarted) status.textContent = t('networkTimeZoneManual');
      updateImportedEventTimeForZone();
      syncPlanEndTime();
    });
    $('#eventForm').addEventListener('reset', () => {
      mapPicker?.clear();
      timeZoneSelectionChanged = false;
      const status = $('#eventTimeZoneStatus');
      if (!status) return;
      if (!networkTimeZoneLookupStarted) status.textContent = '';
      else if (!networkTimeZoneLookupComplete) status.textContent = t('networkTimeZoneChecking');
      else if (networkPlanTimeZone) status.textContent = t('networkTimeZoneApplied', { zone: networkPlanTimeZone });
      else status.textContent = t('networkTimeZoneFallback', { zone: timeZones.deviceTimeZone() });
    });
    $('#eventDialog').addEventListener('close', () => {
      if (!editingEventId) return;
      editingEventId = null;
      planType = 'personal';
      syncPlanTypeUI();
    });
    $('#planTypePersonal').addEventListener('change', (event) => {
      if (event.currentTarget.checked) {
        planType = 'personal';
        syncPlanTypeUI();
      }
    });
    $('#planTypeFriends').addEventListener('change', (event) => {
      if (event.currentTarget.checked && !event.currentTarget.disabled) {
        planType = 'friends';
        syncPlanTypeUI();
      }
    });
    $('#friendInviteeList').addEventListener('change', (event) => {
      const inputs = $$('input[name="friendInvitees"]', $('#friendInviteeList'));
      let checked = inputs.filter((input) => input.checked);
      if (checked.length > 50 && event.target instanceof HTMLInputElement) {
        event.target.checked = false;
        checked = inputs.filter((input) => input.checked);
        $('#friendInviteStatus').textContent = t('friendPlanMaxInvitees');
      } else {
        $('#friendInviteStatus').textContent = '';
      }
      selectedFriendInviteeIds = checked.map((input) => input.value);
      syncFriendInviteeLimit();
    });
    $('#planTypeCompanion').addEventListener('change', (event) => {
      if (event.currentTarget.checked && !event.currentTarget.disabled) {
        planType = 'companion';
        syncPlanTypeUI();
      }
    });
    $('#planTypeActivity').addEventListener('change', (event) => {
      if (event.currentTarget.checked && !event.currentTarget.disabled) {
        planType = 'activity';
        syncPlanTypeUI();
      }
    });
    $('#requestOrganizerFromPlan').addEventListener('click', () => {
      $('#eventDialog').close();
      openAccountDialog();
    });
    $('#createCommunityFromPlan').addEventListener('click', () => {
      $('#eventDialog').close();
      openCommunityManager();
    });
    $('#planDetailBack').addEventListener('click', closePlanDetail);
    $('#openEventDialog').addEventListener('click', () => openEventDialog());
    $('#openEventDialogSmall').addEventListener('click', () => openEventDialog());
    $('#openCommunityDialog').addEventListener('click', openCommunityDialog);
    $$('[data-close-dialog]').forEach((button) => button.addEventListener('click', () => $(`#${button.dataset.closeDialog}`).close()));
    $('#registrationReminderDialog').addEventListener('close', clearRegistrationReminder);
    $('#communityFilter').addEventListener('change', renderEvents);
    $('#planModeToggle').addEventListener('click', () => {
      if (!hasPersonalSchedule()) return;
      planListMode = planListMode === 'mine' ? 'discover' : 'mine';
      planListModeChosen = true;
      activePeriod = 'upcoming';
      $('#communityFilter').value = 'all';
      render();
    });
    $$('[data-period]').forEach((button) => button.addEventListener('click', () => {
      activePeriod = button.dataset.period;
      renderStats();
      renderEvents();
    }));

    $('#addRegistrationField').addEventListener('click', () => {
      if (registrationFieldDrafts.length >= activityRegistration.MAX_FIELDS) {
        $('#registrationFieldStatus').textContent = t('registrationFieldMaxReached');
        return;
      }
      registrationFieldDrafts.push({ id: makeRegistrationFieldId(), label: '', type: 'text', required: false });
      renderRegistrationFieldBuilder();
      syncPlanTypeUI();
      $('[data-registration-label]', $('#registrationFieldList')?.lastElementChild)?.focus();
    });
    $('#registrationFieldList').addEventListener('click', (event) => {
      const removeButton = event.target.closest('[data-remove-registration-field]');
      if (!removeButton) return;
      registrationFieldDrafts = registrationFieldDrafts.filter((field) => field.id !== removeButton.dataset.removeRegistrationField);
      renderRegistrationFieldBuilder();
      syncPlanTypeUI();
    });
    $('#registrationFieldList').addEventListener('change', (event) => {
      if (!event.target.matches('[data-registration-type]')) return;
      const card = event.target.closest('.registration-field-card');
      const options = $('[data-registration-options]', card);
      if (options) options.hidden = event.target.value !== 'select';
    });

    $('#eventForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const submittedForm = event.currentTarget;
      const editingEvent = editingEventId ? state.events.find((item) => item.id === editingEventId) : null;
      const isEditing = Boolean(editingEventId);
      const isLocalEdit = Boolean(editingEvent?.localCreated && !editingEvent.cloud);
      if (isEditing && (!editingEvent || !canEditEvent(editingEvent))) {
        showToast(t('authPermissionError'));
        return;
      }
      if (!isEditing && !isSignedIn()) {
        if (account.user) showToast(t('accountServiceUnavailable'));
        else {
          $('#eventDialog').close();
          openAccountDialog('planRequiresAccount');
        }
        return;
      }
      const form = new FormData(submittedForm);
      const selectedType = isEditing ? eventPlanType(editingEvent) : String(form.get('planType') || planType);
      if (!['personal', 'friends', 'companion', 'activity'].includes(selectedType)) return;
      const sourceUrlText = selectedType === 'friends' ? '' : String(form.get('sourceUrl') || '').trim();
      const sourceUrl = sourceUrlText ? safeEventUrl(sourceUrlText) : null;
      if (sourceUrlText && !sourceUrl) {
        setLinkImportStatus('eventLinkInvalid', {}, 'error');
        $('#eventLinkUrl').focus();
        return;
      }
      const startsAtText = String(form.get('startsAt') || '').trim();
      const endsAtText = String(form.get('endsAt') || '').trim();
      if (!startsAtText) {
        showToast(t('eventStartRequired'));
        $('#eventStart').focus();
        return;
      }
      const selectedTimeZone = timeZones.resolveTimeZone(String(form.get('timeZone') || ''));
      const originalTimeZone = editingEvent
        ? timeZones.resolveTimeZone(editingEvent.timeZone || timeZones.deviceTimeZone())
        : '';
      let startsAt = '';
      let endsAt = '';
      if (startsAtText) {
        const unchangedExistingTime = Boolean(editingEvent?.startsAt
          && selectedTimeZone === originalTimeZone
          && startsAtText === toLocalInput(editingEvent.startsAt, originalTimeZone));
        startsAt = unchangedExistingTime
          ? editingEvent.startsAt
          : timeZones.localDateTimeToIso(startsAtText, selectedTimeZone) || '';
        if (!startsAt) {
          showToast(t('invalidTimeInZone'));
          $('#eventStart').focus();
          return;
        }
        if (!isEditing && Date.parse(startsAt) < Date.now()) {
          showToast(t('futureDateToast'));
          return;
        }
        if (!endsAtText || eventEndWasAutoFilled) {
          endsAt = planTimes.defaultEndAt(startsAt);
        } else {
          const unchangedExistingEnd = Boolean(editingEvent?.endsAt
            && selectedTimeZone === originalTimeZone
            && endsAtText === toLocalInput(editingEvent.endsAt, originalTimeZone));
          endsAt = unchangedExistingEnd
            ? editingEvent.endsAt
            : timeZones.localDateTimeToIso(endsAtText, selectedTimeZone) || '';
          if (!endsAt) {
            showToast(t('invalidTimeInZone'));
            $('#eventEnd').focus();
            return;
          }
        }
        if (!planTimes.isValidRange(startsAt, endsAt)) {
          showToast(t('eventEndBeforeStart'));
          $('#eventEnd').focus();
          return;
        }
      }
      const plan = {
        title: String(form.get('title') || '').trim(),
        startsAt,
        endsAt,
        timeZone: selectedTimeZone,
        location: String(form.get('location') || '').trim(),
        latitude: String(form.get('latitude') || '').trim(),
        longitude: String(form.get('longitude') || '').trim(),
        description: String(form.get('description') || '').trim(),
        sourceUrl: selectedType === 'friends' ? '' : sourceUrl?.href || '',
      };
      const publishActivity = selectedType === 'activity' && event.submitter?.value === 'publish';
      if (selectedType === 'activity') {
        const registrationFields = collectRegistrationFieldDrafts();
        if (!registrationFields) {
          $('#registrationFieldStatus').scrollIntoView({ block: 'center' });
          return;
        }
        plan.visibility = String(form.get('activityVisibility') || 'public');
        plan.requiresRegistrationApproval = form.get('requiresRegistrationApproval') === 'on';
        plan.registrationFields = registrationFields;
      }
      const friendInviteeIds = selectedType === 'friends'
        ? form.getAll('friendInvitees').map((id) => String(id).trim()).filter(Boolean)
        : [];
      if (selectedType === 'friends' && (friendInviteeIds.length < 1 || friendInviteeIds.length > 50)) {
        showToast(t('friendPlanInviteRequired'));
        $('#friendInviteField').scrollIntoView({ block: 'center' });
        return;
      }
      const visibilityField = $('#companionVisibilityField');
      const hasCompanionVisibility = !visibilityField.hidden;
      if (hasCompanionVisibility) plan.companionVisible = form.get('companionVisible') === 'on';

      const communityId = String(form.get('communityId') || editingEvent?.communityId || '');
      const selectedCommunity = selectedType === 'activity' ? getCommunity(communityId) : null;
      const mayCreateActivityInCommunity = hasCommunityPermission(selectedCommunity, 'manage_activities');
      const mayEditCurrentActivity = Boolean(isEditing && editingEvent?.communityId === communityId && editingEvent.canEditActivity);
      if (selectedType === 'activity' && !isLocalEdit
        && (!selectedCommunity || selectedCommunity.status !== 'active'
          || (!mayCreateActivityInCommunity && !mayEditCurrentActivity))) {
        showToast(t('organizerRequired'));
        return;
      }

      let createdActivityId = '';
      let resolvedExistingActivity = null;
      let duplicatesMerged = 0;
      try {
        if (isEditing) {
          if (isLocalEdit) {
            Object.assign(editingEvent, plan);
            if (selectedType === 'activity' && communityId) editingEvent.communityId = communityId;
            if (hasCompanionVisibility) editingEvent.companionVisible = plan.companionVisible;
            if (!saveState()) return;
          } else if (selectedType === 'personal') {
            await backend.updatePersonalPlan(editingEvent.id, plan);
            await refreshAccountWorkspace(await backend.getSession());
          } else if (selectedType === 'friends') {
            await backend.updateFriendPlan(editingEvent.id, { ...plan, inviteeIds: friendInviteeIds });
            await refreshAccountWorkspace(await backend.getSession());
          } else if (selectedType === 'companion') {
            const updateResult = await backend.updateCompanionPlan(editingEvent.id, plan);
            if (updateResult.outcome === 'existing') {
              resolvedExistingActivity = updateResult;
            } else if (hasCompanionVisibility && plan.companionVisible !== (editingEvent.companionVisible !== false)) {
              await backend.setCompanionRsvpVisibility(editingEvent.id, account.user.id, plan.companionVisible);
            }
            await refreshAccountWorkspace(await backend.getSession());
          } else {
            const updates = { ...plan };
            if (communityId !== editingEvent.communityId) updates.communityId = communityId;
            await backend.updatePlan(editingEvent.id, updates);
            if (publishActivity || editingEvent.status === 'published') {
              const publication = await backend.setActivityPublicationStatus(editingEvent.id, 'published');
              duplicatesMerged = publication.duplicatesMerged;
            }
            await refreshAccountWorkspace(await backend.getSession());
          }
        } else if (selectedType === 'personal') {
          await backend.createPersonalPlan(plan, account.user.id);
          await refreshAccountWorkspace(await backend.getSession());
        } else if (selectedType === 'friends') {
          await backend.createFriendPlan({ ...plan, inviteeIds: friendInviteeIds });
          await refreshAccountWorkspace(await backend.getSession());
        } else if (selectedType === 'companion') {
          const creationResult = await backend.createCompanionPlan(plan);
          if (creationResult.outcome === 'existing') resolvedExistingActivity = creationResult;
          await refreshAccountWorkspace(await backend.getSession());
        } else {
          const createdActivity = await backend.createPlan({ ...plan, communityId }, account.user.id);
          createdActivityId = createdActivity.id;
          if (publishActivity) {
            const publication = await backend.setActivityPublicationStatus(createdActivityId, 'published');
            duplicatesMerged = publication.duplicatesMerged;
          }
          await refreshAccountWorkspace(await backend.getSession());
        }
      } catch (error) {
        if (createdActivityId) {
          try {
            await refreshAccountWorkspace(await backend.getSession());
            editingEventId = createdActivityId;
            syncPlanTypeUI();
          } catch (_) { /* Keep the original publication error visible. */ }
        }
        showToast(t(accountErrorKey(error)));
        return;
      }

      if (resolvedExistingActivity) {
        resetEventFormAfterSave(submittedForm);
        render();
        if (openResolvedActivity(resolvedExistingActivity)) showToast(t('existingActivityFoundToast'));
        return;
      }

      showMySchedule();
      if (isEditing) {
        const updatedEvent = state.events.find((item) => item.id === editingEvent.id);
        if (updatedEvent?.startsAt) activePeriod = activityEndTime(updatedEvent) < Date.now() ? 'past' : 'upcoming';
      }
      resetEventFormAfterSave(submittedForm);
      render();
      if (isEditing) {
        const updatedKey = isLocalEdit ? 'localPlanUpdatedToast'
          : selectedType === 'personal' ? 'privatePlanUpdatedToast'
            : selectedType === 'friends' ? 'friendPlanUpdatedToast'
              : selectedType === 'companion' ? 'companionPlanUpdatedToast'
                : duplicatesMerged > 0 ? 'activityDuplicateReplacedToast'
                  : publishActivity && editingEvent.status !== 'published' ? 'activityPublishedToast' : 'communityPlanUpdatedToast';
        showToast(t(updatedKey));
      } else {
        showToast(t(selectedType === 'personal'
          ? 'privatePlanCreatedToast'
          : selectedType === 'friends' ? 'friendPlanCreatedToast'
            : selectedType === 'companion' ? 'companionPlanCreatedToast'
              : duplicatesMerged > 0 ? 'activityDuplicateReplacedToast'
                : publishActivity ? 'activityPublishedToast' : 'activityDraftToast'));
      }
    });

    $('#activityRegistrationForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!activityRegistrationContext || !isSignedIn()) return;
      const form = event.currentTarget;
      const { context, fields, shareToken } = activityRegistrationContext;
      const answers = {};
      fields.forEach((field) => {
        const input = $(`[data-registration-answer="${field.id}"]`, form);
        if (!input) return;
        answers[field.id] = field.type === 'checkbox' ? input.checked : input.value;
      });
      if (!activityRegistration.validateAnswers(fields, answers) || !form.checkValidity()) {
        $('#activityRegistrationStatus').hidden = false;
        $('#activityRegistrationStatus').textContent = t('activityRegistrationValidation');
        form.reportValidity();
        return;
      }
      const button = $('#submitActivityRegistration');
      button.disabled = true;
      button.textContent = t('activityRegistrationSending');
      try {
        const result = await backend.submitActivityRegistration(context.id, shareToken, answers);
        const successKey = result.status === 'pending' ? 'activityRegistrationPendingToast' : 'activityRegistrationApprovedToast';
        $('#activityRegistrationDialog').close();
        activityRegistrationContext = null;
        showToast(t(successKey));
        await refreshAccountWorkspace(await backend.getSession());
      } catch (error) {
        console.warn('Activity registration could not be submitted.', error);
        $('#activityRegistrationStatus').hidden = false;
        $('#activityRegistrationStatus').textContent = t(accountErrorKey(error));
      } finally {
        if ($('#activityRegistrationDialog').open) {
          button.disabled = false;
          button.textContent = t('activityRegistrationSubmit');
        }
      }
    });
    $('#activityRegistrationDialog').addEventListener('close', () => { activityRegistrationContext = null; });

    $('#communityForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const submittedForm = event.currentTarget;
      const form = new FormData(submittedForm);
      const name = String(form.get('name')).trim();
      if (!name) return;
      const community = {
        name,
        city: String(form.get('city')).trim() || t('defaultCity'),
        topic: String(form.get('topic')).trim() || t('sampleCommunityFallback'),
        description: String(form.get('description')).trim(),
      };
      if (account.user) {
        if (!canAccessCommunityManager()) {
          showToast(t('organizerRequired'));
          return;
        }
        try {
          await backend.createCommunity(community, account.user.id);
          await refreshAccountWorkspace(await backend.getSession());
        } catch (error) {
          showToast(t(accountErrorKey(error)));
          return;
        }
      } else {
        const id = window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        state.communities.unshift({
          id: `circle-${id}`,
          ...community,
          joined: true,
          localCreated: true,
        });
        saveState();
      }
      submittedForm.reset();
      $('#communityCity').value = t('defaultCity');
      $('#communityDialog').close();
      render();
      showToast(account.user ? t('cloudCommunityCreated') : t('communityCreatedToast', { name }));
    });

    $('#communityEditForm').addEventListener('submit', handleCommunityEdit);
    $('#communityEditDialog').addEventListener('close', () => { editingCommunityId = null; });
    $('#dismissNotice').addEventListener('click', () => {
      $('#dismissNotice').closest('.local-notice').remove();
      try { localStorage.setItem(NOTICE_KEY, '1'); } catch (_) { /* Non-essential preference. */ }
    });
    try {
      if (localStorage.getItem(NOTICE_KEY) === '1') $('.local-notice').remove();
    } catch (_) { /* Keep the notice visible when storage is unavailable. */ }
  }

  function refreshExpiredSamples() {
    let changed = false;
    const now = Date.now();
    state.events.forEach((event, index) => {
      if (event.sample && new Date(event.startsAt).getTime() < now) {
        event.startsAt = dateAt(index + 2, [9, 16, 14][index % 3]);
        event.endsAt = planTimes.defaultEndAt(event.startsAt);
        changed = true;
      }
    });
    if (changed) saveState();
  }

  if (organizerTools?.createController) {
    toolStoreController = organizerTools.createController({
      root: $('#toolMarketplaceRoot'),
      backend,
      getContext: toolStoreContext,
      onAccountRequired: () => openAccountDialog('responseRequiresAccount'),
      onActivityChange: (activityId) => {
        selectedToolActivityId = activityId || '';
        if (currentView === 'tools') updateViewUrl('tools', { replaceHistory: true });
      },
      onOpenManagement: () => openCommunityManager(),
    });
  }

  initializeTimeZoneSelect();
  initializeMapPicker();
  applyTranslations();
  bindEvents();
  refreshExpiredSamples();
  render();
  initializeAccountService();
})();
