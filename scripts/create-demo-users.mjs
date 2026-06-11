import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing required environment variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

const users = [
  {
    email: 'hoang.nam@example.com',
    password: 'MovieParty123!',
    username: 'hoang nam'
  },
  {
    email: 'thu.thuy@example.com',
    password: 'MovieParty123!',
    username: 'thu thúy'
  }
];

const createUser = async ({ email, password, username }) => {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username }
  });

  if (error) {
    console.error(`Failed to create user ${email}:`, error.message);
    return null;
  }

  console.log(`Created auth user: ${email} (${data.user.id})`);
  return data.user.id;
};

const createProfile = async (userId, username, email) => {
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    username,
    email,
    created_at: new Date().toISOString()
  });

  if (error) {
    console.error(`Failed to insert profile for ${username}:`, error.message);
    return;
  }

  console.log(`Created profile for ${username}`);
};

const main = async () => {
  for (const user of users) {
    const userId = await createUser(user);
    if (userId) {
      await createProfile(userId, user.username, user.email);
    }
  }
};

main().catch((err) => {
  console.error('Failed to create demo users:', err);
  process.exit(1);
});
