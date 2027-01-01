/* SOC Arena — accounts and progress sync (Supabase).
   Everything here is inert until config.js holds a project URL and anon key. */
(function () {
  const cfg = window.SUPABASE || {};
  let client = null;
  let user = null;
  const listeners = [];

  const ready = () => !!(cfg.url && cfg.anonKey && window.supabase && window.supabase.createClient);

  function sb() {
    if (!ready()) return null;
    if (!client) {
      client = window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    }
    return client;
  }

  const emailOf = () => (user && user.email) || "";
  const initials = () => {
    const e = emailOf().split("@")[0] || "";
    return (e.slice(0, 2) || "SH").toUpperCase();
  };

  async function init() {
    const c = sb();
    if (!c) return null;
    try {
      const { data } = await c.auth.getSession();
      user = data.session ? data.session.user : null;
      c.auth.onAuthStateChange((_evt, session) => {
        user = session ? session.user : null;
        listeners.forEach(f => { try { f(user); } catch (e) {} });
      });
    } catch (e) { user = null; }
    return user;
  }

  function onChange(fn) { listeners.push(fn); if (user !== undefined) fn(user); }

  /* ---- pull everything for this user ---- */
  async function pull() {
    const c = sb();
    if (!c || !user) return null;
    const [profile, lessons, tests, practicals, notes] = await Promise.all([
      c.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      c.from("lesson_progress").select("module_id,lesson_index,completed_at").eq("user_id", user.id),
      c.from("test_attempts").select("module_id,score,passed,taken_at").eq("user_id", user.id),
      c.from("practical_submissions").select("practical_id,answer,submitted_at").eq("user_id", user.id),
      c.from("notes").select("module_id,lesson_index,body,updated_at").eq("user_id", user.id)
    ]);
    return {
      profile: profile.data || null,
      lessons: lessons.data || [],
      tests: tests.data || [],
      practicals: practicals.data || [],
      notes: notes.data || []
    };
  }

  /* ---- merge remote into the local state object ---- */
  function merge(S, remote) {
    if (!remote) return false;
    let changed = false;

    (remote.lessons || []).forEach(r => {
      const k = r.module_id + ":" + r.lesson_index;
      if (!S.lessons[k]) { S.lessons[k] = Date.parse(r.completed_at) || Date.now(); changed = true; }
    });

    (remote.tests || []).forEach(r => {
      const prev = S.tests[r.module_id];
      if (prev == null || r.score > prev) { S.tests[r.module_id] = r.score; changed = true; }
    });

    (remote.practicals || []).forEach(r => {
      if (!S.practicals[r.practical_id]) {
        S.practicals[r.practical_id] = { answer: r.answer || "", at: Date.parse(r.submitted_at) || Date.now() };
        changed = true;
      }
    });

    (remote.notes || []).forEach(r => {
      const k = r.module_id + ":" + r.lesson_index;
      if (!S.notes[k] && r.body) { S.notes[k] = r.body; changed = true; }
    });

    if (remote.profile) {
      if (!S.name && remote.profile.display_name) { S.name = remote.profile.display_name; changed = true; }
      if ((remote.profile.xp || 0) > (S.xp || 0)) { S.xp = remote.profile.xp; changed = true; }
      if ((remote.profile.streak_n || 0) > (S.streak.n || 0)) {
        S.streak.n = remote.profile.streak_n;
        S.streak.last = remote.profile.streak_last || S.streak.last;
        changed = true;
      }
    }
    return changed;
  }

  /* ---- push one thing at a time, fire and forget ---- */
  const quiet = (p) => { if (p && typeof p.then === "function") { p.then(() => {}, () => {}); } };

  function pushLesson(moduleId, index) {
    const c = sb(); if (!c || !user) return;
    quiet(c.from("lesson_progress").upsert({
      user_id: user.id, module_id: moduleId, lesson_index: index, completed_at: new Date().toISOString()
    }, { onConflict: "user_id,module_id,lesson_index" }));
  }

  function pushTest(moduleId, score, passed) {
    const c = sb(); if (!c || !user) return;
    quiet(c.from("test_attempts").insert({ user_id: user.id, module_id: moduleId, score, passed }));
  }

  function pushPractical(practicalId, answer) {
    const c = sb(); if (!c || !user) return;
    quiet(c.from("practical_submissions").upsert({
      user_id: user.id, practical_id: practicalId, answer: answer || "", submitted_at: new Date().toISOString()
    }, { onConflict: "user_id,practical_id" }));
  }

  function pushNote(moduleId, index, body) {
    const c = sb(); if (!c || !user) return;
    if (!body) {
      quiet(c.from("notes").delete().eq("user_id", user.id).eq("module_id", moduleId).eq("lesson_index", index));
      return;
    }
    quiet(c.from("notes").upsert({
      user_id: user.id, module_id: moduleId, lesson_index: index, body, updated_at: new Date().toISOString()
    }, { onConflict: "user_id,module_id,lesson_index" }));
  }

  function pushProfile(S) {
    const c = sb(); if (!c || !user) return;
    quiet(c.from("profiles").upsert({
      id: user.id, xp: S.xp || 0, streak_n: S.streak.n || 0, streak_last: S.streak.last || null, display_name: S.name || null
    }, { onConflict: "id" }));
  }

  /* push anything local the server does not have yet, for a first sign-in */
  function pushAll(S) {
    Object.keys(S.lessons).forEach(k => {
      const [id, i] = k.split(":");
      pushLesson(id, Number(i));
    });
    Object.keys(S.tests).forEach(id => pushTest(id, S.tests[id], S.tests[id] >= 80));
    Object.keys(S.practicals).forEach(p => pushPractical(p, (S.practicals[p] || {}).answer));
    Object.keys(S.notes).forEach(k => {
      const [id, i] = k.split(":");
      pushNote(id, Number(i), S.notes[k]);
    });
    pushProfile(S);
  }

  /* ---- auth ---- */
  async function signIn(email, password) {
    const c = sb(); if (!c) throw new Error("Supabase is not configured yet.");
    const { data, error } = await c.auth.signInWithPassword({ email, password });
    if (error) throw error;
    user = data.user;
    return data.user;
  }

  async function signUp(email, password) {
    const c = sb(); if (!c) throw new Error("Supabase is not configured yet.");
    const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname.replace(/[^/]*$/, "") } });
    if (error) throw error;
    user = data.user;
    return data;
  }

  async function magicLink(email) {
    const c = sb(); if (!c) throw new Error("Supabase is not configured yet.");
    const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname.replace(/[^/]*$/, "") } });
    if (error) throw error;
  }

  async function signOut() {
    const c = sb(); if (!c) return;
    await c.auth.signOut();
    user = null;
  }

  function reconcile(S, remote) {
    if (!remote) return;
    const rl = new Set((remote.lessons || []).map(r => r.module_id + ":" + r.lesson_index));
    Object.keys(S.lessons || {}).forEach(k => {
      if (!rl.has(k)) { const [id, i] = k.split(":"); pushLesson(id, Number(i)); }
    });
    const rp = new Set((remote.practicals || []).map(r => r.practical_id));
    Object.keys(S.practicals || {}).forEach(p => { if (!rp.has(p)) pushPractical(p, (S.practicals[p] || {}).answer); });
    const rn = new Set((remote.notes || []).map(r => r.module_id + ":" + r.lesson_index));
    Object.keys(S.notes || {}).forEach(k => { if (!rn.has(k)) { const [id, i] = k.split(":"); pushNote(id, Number(i), S.notes[k]); } });
    const rt = new Set((remote.tests || []).map(r => r.module_id));
    Object.keys(S.tests || {}).forEach(id => { if (!rt.has(id)) pushTest(id, S.tests[id], S.tests[id] >= 80); });
    pushProfile(S);
  }

  /* wipe everything this user has stored, on the server */
  async function resetAll() {
    const cl = sb();
    if (!cl || !user) return false;
    await Promise.all([
      quiet(cl.from("lesson_progress").delete().eq("user_id", user.id)),
      quiet(cl.from("test_attempts").delete().eq("user_id", user.id)),
      quiet(cl.from("practical_submissions").delete().eq("user_id", user.id)),
      quiet(cl.from("notes").delete().eq("user_id", user.id))
    ]);
    await quiet(cl.from("profiles").upsert({ id: user.id, xp: 0, streak_n: 0, streak_last: null, display_name: null }, { onConflict: "id" }));
    return true;
  }

  window.Cloud = {
    ready, init, pull, merge, pushAll, reconcile, onChange,
    pushLesson, pushTest, pushPractical, pushNote, pushProfile, resetAll,
    signIn, signUp, magicLink, signOut,
    get user() { return user; },
    email: emailOf, initials
  };
})();
