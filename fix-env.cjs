const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env');

try {
    if (fs.existsSync(envPath)) {
        let content = fs.readFileSync(envPath, 'utf8');
        // Remove BOM if present
        if (content.charCodeAt(0) === 0xFEFF) {
            content = content.slice(1);
        }

        // Ensure standard line endings
        content = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // Write back as standard UTF-8
        fs.writeFileSync(envPath, content, { encoding: 'utf8' });
        console.log('Successfully cleaned .env formatting and encoding.');
    } else {
        console.log('.env file not found.');
    }
} catch (e) {
    console.error('Error fixing .env:', e);
}
