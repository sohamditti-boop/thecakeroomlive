import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxukiofahutvydmpfbkp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ';
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
    console.log("Fetching decoratives...");
    const { data, error } = await supabase.from('decoratives').select('*');
    if (error) {
        console.error("Error from API:", error);
    } else {
        console.log("Data:", data);
        console.log("Count:", data?.length);
    }
}
test();
