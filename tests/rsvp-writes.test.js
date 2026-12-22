const test = require('node:test');
const assert = require('node:assert/strict');
const { saveOwnedRsvp } = require('../app/rsvp-writes.js');

function mockDatabase({ rows = [], raceOnInsert = false, insertError = null } = {}) {
  const data = rows.map((row) => ({ ...row }));
  const calls = [];

  function makeQuery(tableName, operation, values = {}) {
    const filters = {};
    let returning = false;
    const execute = () => {
      calls.push({ tableName, operation, values: { ...values }, filters: { ...filters } });
      const matches = (row) => row.tableName === tableName
        && Object.entries(filters).every(([key, value]) => row[key] === value);

      if (operation === 'update') {
        const row = data.find(matches);
        if (!row) return { data: null, error: null };
        Object.assign(row, values);
        return { data: returning ? { id: row.id } : null, error: null };
      }
      if (operation === 'insert') {
        if (insertError) return { data: null, error: insertError };
        if (data.some((row) => row.tableName === tableName
          && row.plan_id === values.plan_id && row.user_id === values.user_id)) {
          return { data: null, error: { code: '23505', message: 'duplicate key' } };
        }
        if (raceOnInsert) {
          data.push({ tableName, id: 'raced-row', ...values, intent: 'together', companion_visible: false });
          return { data: null, error: { code: '23505', message: 'duplicate key' } };
        }
        data.push({ tableName, id: `row-${data.length + 1}`, ...values });
        return { data: null, error: null };
      }
      if (operation === 'delete') {
        for (let index = data.length - 1; index >= 0; index -= 1) {
          if (matches(data[index])) data.splice(index, 1);
        }
        return { data: null, error: null };
      }
      throw new Error(`Unexpected operation: ${operation}`);
    };

    const query = {
      eq(column, value) {
        filters[column] = value;
        return query;
      },
      select() {
        returning = true;
        return query;
      },
      maybeSingle() {
        return Promise.resolve(execute());
      },
      then(resolve, reject) {
        return Promise.resolve(execute()).then(resolve, reject);
      },
    };
    return query;
  }

  return {
    data,
    calls,
    from(tableName) {
      return {
        update: (values) => makeQuery(tableName, 'update', values),
        insert: (values) => makeQuery(tableName, 'insert', values),
        delete: () => makeQuery(tableName, 'delete'),
      };
    },
  };
}

test('updates existing responses using only the granted response columns', async () => {
  for (const tableName of ['rsvps', 'companion_rsvps']) {
    const db = mockDatabase({ rows: [{
      tableName, id: 'existing', plan_id: 'plan-1', user_id: 'member-1',
      intent: 'together', companion_visible: false,
    }] });

    await saveOwnedRsvp(db, tableName, 'plan-1', 'member-1', 'going', true);

    assert.equal(db.data[0].intent, 'going');
    assert.equal(db.data[0].companion_visible, true);
    assert.deepEqual(db.calls.map(({ operation }) => operation), ['update']);
    assert.deepEqual(db.calls[0].values, { intent: 'going', companion_visible: true });
    assert.deepEqual(db.calls[0].filters, { plan_id: 'plan-1', user_id: 'member-1' });
  }
});

test('inserts a response when the member has not responded yet', async () => {
  const db = mockDatabase();

  await saveOwnedRsvp(db, 'companion_rsvps', 'plan-2', 'member-2', 'together', false);

  assert.deepEqual(db.calls.map(({ operation }) => operation), ['update', 'insert']);
  assert.deepEqual(db.data[0], {
    tableName: 'companion_rsvps', id: 'row-1', plan_id: 'plan-2', user_id: 'member-2',
    intent: 'together', companion_visible: false,
  });
});

test('retries the update if a concurrent request inserts the same response', async () => {
  const db = mockDatabase({ raceOnInsert: true });

  await saveOwnedRsvp(db, 'rsvps', 'plan-3', 'member-3', 'going', true);

  assert.deepEqual(db.calls.map(({ operation }) => operation), ['update', 'insert', 'update']);
  assert.equal(db.data[0].intent, 'going');
  assert.equal(db.data[0].companion_visible, true);
});

test('removes only the signed-in member’s response', async () => {
  const db = mockDatabase({ rows: [
    { tableName: 'rsvps', id: 'mine', plan_id: 'plan-4', user_id: 'member-4', intent: 'going' },
    { tableName: 'rsvps', id: 'theirs', plan_id: 'plan-4', user_id: 'member-5', intent: 'together' },
  ] });

  await saveOwnedRsvp(db, 'rsvps', 'plan-4', 'member-4', '', true);

  assert.deepEqual(db.data.map(({ id }) => id), ['theirs']);
  assert.deepEqual(db.calls[0].filters, { plan_id: 'plan-4', user_id: 'member-4' });
});

test('surfaces insert errors other than a concurrent duplicate', async () => {
  const error = { code: '42501', message: 'row-level security violation' };
  const db = mockDatabase({ insertError: error });

  await assert.rejects(
    saveOwnedRsvp(db, 'rsvps', 'plan-5', 'member-5', 'going'),
    (caught) => caught === error,
  );
});
