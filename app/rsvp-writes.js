(() => {
  async function saveOwnedRsvp(db, tableName, planId, userId, intent, companionVisible = true) {
    if (!intent) {
      const { error } = await db.from(tableName).delete()
        .eq('plan_id', planId)
        .eq('user_id', userId);
      if (error) throw error;
      return;
    }

    const responseFields = {
      intent,
      companion_visible: Boolean(companionVisible),
    };
    const { data, error } = await db.from(tableName).update(responseFields)
      .eq('plan_id', planId)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle();
    if (error) throw error;
    if (data) return;

    const { error: insertError } = await db.from(tableName).insert({
      plan_id: planId,
      user_id: userId,
      ...responseFields,
    });
    if (!insertError) return;
    if (insertError.code !== '23505') throw insertError;

    // Another tab/request may have inserted the response after the UPDATE check.
    const { error: retryError } = await db.from(tableName).update(responseFields)
      .eq('plan_id', planId)
      .eq('user_id', userId);
    if (retryError) throw retryError;
  }

  const api = Object.freeze({ saveOwnedRsvp });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.MeetUGoRsvpWrites = api;
})();
