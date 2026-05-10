
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { 
  trips, 
  itineraryData, 
  packingItems, 
  tripNotes, 
  communityPosts 
} from '../src/data/mockData.js';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('🚀 Starting seeding process...');

  // 1. Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    console.error('❌ You must be logged in to seed data. Please login in the app first.');
    return;
  }

  const userId = user.id;
  console.log(`👤 Seeding for user: ${user.email} (${userId})`);

  try {
    // 2. Clear existing data (optional, but good for clean seed)
    // Note: This might fail if RLS is strict, but since we are the owner it should be fine.
    console.log('🧹 Cleaning existing data...');
    await supabase.from('trips').delete().eq('user_id', userId);
    await supabase.from('community_posts').delete().eq('user_id', userId);

    // 3. Seed Trips
    console.log('✈️ Seeding trips...');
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
    console.log(`✅ Inserted ${insertedTrips.length} trips.`);

    const baliTrip = insertedTrips.find(t => t.title === 'Bali Getaway');

    if (baliTrip) {
      // 4. Seed Itinerary Sections for Bali Trip
      console.log('🗺️ Seeding itinerary sections...');
      const sectionsToInsert = itineraryData.days.map((day, idx) => ({
        trip_id: baliTrip.id,
        user_id: userId,
        title: `Day ${day.day}: ${day.activities[0]?.name || 'Exploration'}`,
        description: day.activities.map(a => `${a.time}: ${a.name}`).join('\n'),
        start_date: day.date,
        position: idx,
        budget: day.activities.reduce((sum, a) => sum + a.cost, 0)
      }));

      const { error: sectionError } = await supabase
        .from('itinerary_sections')
        .insert(sectionsToInsert);
      if (sectionError) throw sectionError;
      console.log('✅ Inserted itinerary sections.');

      // 5. Seed Checklist for Bali Trip
      console.log('🎒 Seeding checklist...');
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

      const { error: checkError } = await supabase
        .from('checklist_items')
        .insert(checklistToInsert);
      if (checkError) throw checkError;
      console.log('✅ Inserted checklist items.');

      // 6. Seed Notes for Bali Trip
      console.log('📝 Seeding notes...');
      const notesToInsert = tripNotes.map(n => ({
        trip_id: baliTrip.id,
        user_id: userId,
        title: n.title,
        content: n.body
      }));

      const { error: notesError } = await supabase
        .from('trip_notes')
        .insert(notesToInsert);
      if (notesError) throw notesError;
      console.log('✅ Inserted notes.');
    }

    // 7. Seed Community Posts
    console.log('💬 Seeding community posts...');
    const postsToInsert = communityPosts.map(p => ({
      user_id: userId,
      trip_name: p.tripName,
      description: p.description,
      tags: p.tags,
      likes_count: p.likes,
      comments_count: p.comments
    }));

    const { error: postError } = await supabase
      .from('community_posts')
      .insert(postsToInsert);
    if (postError) throw postError;
    console.log('✅ Inserted community posts.');

    console.log('\n✨ Database seeding completed successfully!');
    console.log('You can now refresh the app to see the data.');

  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  }
}

seed();
