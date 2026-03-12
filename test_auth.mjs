import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://huifpiiejxamhiorntnt.supabase.co';
const supabaseAnonKey = 'sb_publishable_4gvhV4nmGjx5LhsRdnvkNw_oHE99uyB';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkMembers() {
    const { data, error } = await supabase.from('members').select('*');
    if (error) {
        console.error("Error fetching members:", error);
    } else {
        console.log("Found members:");
        console.log(data);
    }
}

checkMembers();
