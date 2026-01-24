const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env');
console.log('Checking .env file at:', envPath);

if (fs.existsSync(envPath)) {
    console.log('.env file exists.');
    const content = fs.readFileSync(envPath, 'utf8');

    const lines = content.split(/\r?\n/);
    lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;

        const parts = trimmed.split('=');
        const key = parts[0].trim();
        const value = parts.slice(1).join('=').trim();

        if (key === 'VITE_SUPABASE_URL') {
            const hasQuote = value.startsWith('"') || value.startsWith("'");
            console.log(`VITE_SUPABASE_URL found. Length: ${value.length}. Quoted: ${hasQuote}. Starts with: ${value.substring(0, 5)}...`);
        } else if (key === 'VITE_SUPABASE_ANON_KEY') {
            const hasQuote = value.startsWith('"') || value.startsWith("'");
            console.log(`VITE_SUPABASE_ANON_KEY found. Length: ${value.length}. Quoted: ${hasQuote}. Starts with: ${value.substring(0, 5)}...`);
        } else if (key === 'VITE_MAPBOX_ACCESS_TOKEN') {
            console.log(`VITE_MAPBOX_ACCESS_TOKEN found.`);
        } else {
            console.log(`Found other key: ${key}`);
        }
    });
} else {
    console.log('ERROR: .env file NOT found.');
}
