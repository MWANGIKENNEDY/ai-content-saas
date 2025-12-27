// Simple test script to check if user sync is working
// Run this after logging in to your app

async function testSync() {
  try {
    console.log('Testing user sync...')
    
    const response = await fetch('http://localhost:3000/api/user/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    const data = await response.json()
    console.log('Sync response:', data)
    
    if (response.ok) {
      console.log('✅ User sync successful!')
    } else {
      console.log('❌ User sync failed:', data.error)
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

testSync()