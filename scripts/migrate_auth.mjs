import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://huifpiiejxamhiorntnt.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1aWZwaWllanhhbWhpb3JudG50Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc5ODc0NywiZXhwIjoyMDg4Mzc0NzQ3fQ.JMikxZU4NgUGOYJRvGnsceiHd1l0-PNluRqM4ZxMM5g';

// Using the service role key grants full admin access
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

const DEFAULT_PASSWORD = 'Password123!';

async function migrateMembers() {
    console.log("Fetching members from the database...");

    // 1. Fetch all members
    const { data: members, error: fetchError } = await supabase.from('members').select('*');

    if (fetchError) {
        console.error("Error fetching members:", fetchError);
        return;
    }

    if (!members || members.length === 0) {
        console.log("No members found in the 'members' table.");
        return;
    }

    console.log(`Found ${members.length} members to migrate.`);

    for (const member of members) {
        console.log(`\nProcessing member: ${member.email}...`);

        // Check if user already exists in auth
        const { data: { users }, error: checkError } = await supabase.auth.admin.listUsers();

        if (checkError) {
            console.error(`Error checking user list:`, checkError);
            continue;
        }

        const existingUser = users.find(u => (u.email || '').toLowerCase() === (member.email || '').toLowerCase());

        if (existingUser) {
            console.log(`- Auth user already exists for ${member.email}. Updating password to default...`);
            const { error: updateError } = await supabase.auth.admin.updateUserById(
                existingUser.id,
                { password: DEFAULT_PASSWORD, email_confirm: true }
            );
            if (updateError) {
                console.error(`- Error updating password for ${member.email}:`, updateError.message);
            } else {
                console.log(`- Successfully reset password for ${member.email}!`);
            }
            continue;
        }

        console.log(`- Creating auth account for ${member.email}...`);

        // 2. Create the user using admin API (bypasses email confirmation & rate limits)
        const { data: userData, error: createError } = await supabase.auth.admin.createUser({
            email: member.email,
            password: DEFAULT_PASSWORD,
            email_confirm: true, // Forces the email to be confirmed immediately
            user_metadata: { name: member.name }
        });

        if (createError) {
            console.error(`- Error creating auth for ${member.email}:`, createError.message);
        } else {
            console.log(`- Successfully created auth account for ${member.email}! ID: ${userData.user.id}`);
        }
    }

    console.log("\nMigration completed!");
    console.log(`Default password for all migrated users: ${DEFAULT_PASSWORD}`);
}

migrateMembers();
