/**
 * Traveloop – Supabase Data Access Layer
 * All database operations are centralized here.
 */
import { supabase } from './supabase';

// ── TRIPS ─────────────────────────────────────────────────

export async function fetchTrips(userId) {
  const { data, error } = await supabase
    .from('trips')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchTrip(tripId) {
  const { data, error } = await supabase
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .single();
  if (error) throw error;
  return data;
}

export async function createTrip(userId, tripData) {
  const { data, error } = await supabase
    .from('trips')
    .insert([{ user_id: userId, ...tripData }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTrip(tripId, tripData) {
  const { data, error } = await supabase
    .from('trips')
    .update({ ...tripData, updated_at: new Date().toISOString() })
    .eq('id', tripId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTrip(tripId) {
  const { error } = await supabase
    .from('trips')
    .delete()
    .eq('id', tripId);
  if (error) throw error;
}

// ── ITINERARY SECTIONS ────────────────────────────────────

export async function fetchSections(tripId) {
  const { data, error } = await supabase
    .from('itinerary_sections')
    .select('*')
    .eq('trip_id', tripId)
    .order('position', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function fetchAllUserSections(userId) {
  const { data, error } = await supabase
    .from('itinerary_sections')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveSections(userId, tripId, sections) {
  // Delete existing sections for this trip, then re-insert
  await supabase.from('itinerary_sections').delete().eq('trip_id', tripId);
  if (sections.length === 0) return [];
  const rows = sections.map((s, idx) => ({
    trip_id: tripId,
    user_id: userId,
    title: s.title,
    description: s.description,
    start_date: s.startDate || null,
    end_date: s.endDate || null,
    budget: parseFloat(s.budget) || 0,
    position: idx,
    lat: s.lat || null,
    lng: s.lng || null,
  }));
  const { data, error } = await supabase
    .from('itinerary_sections')
    .insert(rows)
    .select();
  if (error) throw error;
  return data;
}

// ── EXPENSES ──────────────────────────────────────────────

export async function fetchExpenses(userId, tripId = null) {
  let query = supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .order('expense_date', { ascending: false });
  if (tripId) query = query.eq('trip_id', tripId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function addExpense(userId, expenseData) {
  const { data, error } = await supabase
    .from('expenses')
    .insert([{ user_id: userId, ...expenseData }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteExpense(expenseId) {
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId);
  if (error) throw error;
}

// ── CHECKLIST ─────────────────────────────────────────────

export async function fetchChecklist(userId, tripId = null) {
  let query = supabase
    .from('checklist_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (tripId) query = query.eq('trip_id', tripId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function addChecklistItem(userId, item) {
  const { data, error } = await supabase
    .from('checklist_items')
    .insert([{ user_id: userId, ...item }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleChecklistItem(itemId, packed) {
  const { data, error } = await supabase
    .from('checklist_items')
    .update({ packed })
    .eq('id', itemId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteChecklistItem(itemId) {
  const { error } = await supabase
    .from('checklist_items')
    .delete()
    .eq('id', itemId);
  if (error) throw error;
}

// ── NOTES ─────────────────────────────────────────────────

export async function fetchNotes(userId, tripId = null) {
  let query = supabase
    .from('trip_notes')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (tripId) query = query.eq('trip_id', tripId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function saveNote(userId, noteData) {
  if (noteData.id) {
    const { data, error } = await supabase
      .from('trip_notes')
      .update({ ...noteData, updated_at: new Date().toISOString() })
      .eq('id', noteData.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('trip_notes')
    .insert([{ user_id: userId, ...noteData }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNote(noteId) {
  const { error } = await supabase
    .from('trip_notes')
    .delete()
    .eq('id', noteId);
  if (error) throw error;
}

// ── PROFILE ───────────────────────────────────────────────

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data;
}

export async function updateProfile(userId, profileData) {
  const { data, error } = await supabase
    .from('profiles')
    .update(profileData)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ── DASHBOARD STATS ───────────────────────────────────────

export async function fetchDashboardStats(userId) {
  const [tripsRes, expensesRes] = await Promise.all([
    supabase.from('trips').select('id, budget, status').eq('user_id', userId),
    supabase.from('expenses').select('amount, category').eq('user_id', userId),
  ]);

  const trips = tripsRes.data || [];
  const expenses = expensesRes.data || [];

  const today = new Date().toISOString().split('T')[0];
  const upcoming = trips.filter((t) => t.status === 'planned' || t.status === 'upcoming').length;
  const totalBudget = trips.reduce((sum, t) => sum + (parseFloat(t.budget) || 0), 0);
  const totalSpent = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

  // Group expenses by category for chart
  const categoryMap = {};
  expenses.forEach((e) => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + parseFloat(e.amount || 0);
  });

  const COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#f97316', '#8b5cf6'];
  const categories = Object.entries(categoryMap).map(([name, amount], i) => ({
    name,
    amount,
    value: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
    color: COLORS[i % COLORS.length],
  }));

  return {
    totalTrips: trips.length,
    upcomingTrips: upcoming,
    totalBudget,
    totalSpent,
    remaining: totalBudget - totalSpent,
    categories,
  };
}

// ── COMMUNITY ─────────────────────────────────────────────

export async function fetchCommunityPosts() {
  const { data, error } = await supabase
    .from('community_posts')
    .select(`
      *,
      profiles:user_id (first_name, last_name, city)
    `)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createCommunityPost(userId, postData) {
  const { data, error } = await supabase
    .from('community_posts')
    .insert([{ user_id: userId, ...postData }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function togglePostLike(postId, userId) {
  // Check if already liked
  const { data: existing } = await supabase
    .from('post_likes')
    .select('*')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .single();

  if (existing) {
    // Unlike
    await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', userId);
    // Decrement likes_count
    await supabase.rpc('decrement_likes', { post_id_val: postId });
    return false;
  } else {
    // Like
    await supabase.from('post_likes').insert([{ post_id: postId, user_id: userId }]);
    // Increment likes_count
    await supabase.rpc('increment_likes', { post_id_val: postId });
    return true;
  }
}

// ── SAVED ITEMS ───────────────────────────────────────────

export async function fetchSavedItems(userId) {
  const { data, error } = await supabase
    .from('saved_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveItem(userId, item) {
  const { data, error } = await supabase
    .from('saved_items')
    .insert([{ user_id: userId, ...item }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function unsaveItem(userId, itemId, type) {
  const { error } = await supabase
    .from('saved_items')
    .delete()
    .eq('user_id', userId)
    .eq('item_id', itemId)
    .eq('type', type);
  if (error) throw error;
}

// ── SEEDING ───────────────────────────────────────────────

export async function seedUserData(userId, mockData) {
  const { trips, itineraryData, packingItems, tripNotes, communityPosts } = mockData;
  
  // 1. Seed Trips
  const tripsToInsert = trips.map(t => ({
    user_id: userId,
    title: t.name,
    destination: t.destination,
    start_date: t.startDate,
    end_date: t.endDate,
    budget: t.budget,
    status: t.status === 'upcoming' ? 'planned' : t.status,
    cover_image: t.coverImage,
    notes: t.description
  }));

  const { data: insertedTrips, error: tripError } = await supabase
    .from('trips')
    .insert(tripsToInsert)
    .select();

  if (tripError) throw tripError;

  const baliTrip = insertedTrips.find(t => t.title === 'Bali Getaway');

  if (baliTrip) {
    // 2. Seed Itinerary Sections
    const sectionsToInsert = itineraryData.days.map((day, idx) => ({
      trip_id: baliTrip.id,
      user_id: userId,
      title: `Day ${day.day}: ${day.activities[0]?.name || 'Exploration'}`,
      description: day.activities.map(a => `${a.time}: ${a.name}`).join('\n'),
      start_date: day.date,
      position: idx,
      budget: day.activities.reduce((sum, a) => sum + a.cost, 0)
    }));
    await supabase.from('itinerary_sections').insert(sectionsToInsert);

    // 3. Seed Checklist
    const checklistToInsert = [];
    packingItems.categories.forEach(cat => {
      cat.items.forEach(item => {
        checklistToInsert.push({
          trip_id: baliTrip.id,
          user_id: userId,
          category: cat.name,
          item: item.name,
          packed: item.packed
        });
      });
    });
    await supabase.from('checklist_items').insert(checklistToInsert);

    // 4. Seed Notes
    const notesToInsert = tripNotes.map(n => ({
      trip_id: baliTrip.id,
      user_id: userId,
      title: n.title,
      content: n.body
    }));
    await supabase.from('trip_notes').insert(notesToInsert);
  }

  // 5. Seed Community Posts
  const postsToInsert = communityPosts.map(p => ({
    user_id: userId,
    trip_name: p.tripName,
    description: p.description,
    tags: p.tags,
    likes_count: p.likes,
    comments_count: p.comments
  }));
  await supabase.from('community_posts').insert(postsToInsert);

  return true;
}



