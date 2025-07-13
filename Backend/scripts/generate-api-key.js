const crypto = require('crypto');

// Generate a secure API key
const generateApiKey = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Generate and display the API key
const apiKey = generateApiKey();

console.log('🔐 Generated Secure API Key:');
console.log('='.repeat(50));
console.log(apiKey);
console.log('='.repeat(50));
console.log('\n📝 Instructions:');
console.log('1. Copy this API key');
console.log('2. Add it to your Backend .env file:');
console.log(`   API_KEY=${apiKey}`);
console.log('3. Add it to your Frontend .env file:');
console.log(`   REACT_APP_API_KEY=${apiKey}`);
console.log('\n⚠️  Important:');
console.log('- Keep this key secret');
console.log('- Never commit it to version control');
console.log('- Use different keys for different environments'); 