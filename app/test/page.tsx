'use client'

import { useState } from 'react'
import { useUser, SignedIn, SignedOut } from '@clerk/nextjs'

export default function TestPage() {
  const { user, isLoaded } = useUser()
  const [debugData, setDebugData] = useState(null)
  const [syncResult, setSyncResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const runDebug = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/debug/user')
      const data = await response.json()
      setDebugData(data)
    } catch (error) {
      console.error('Debug error:', error)
    } finally {
      setLoading(false)
    }
  }

  const runSync = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/user/sync', {
        method: 'POST',
      })
      const data = await response.json()
      setSyncResult(data)
      // Run debug again to see the result
      setTimeout(runDebug, 1000)
    } catch (error) {
      console.error('Sync error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded) {
    return <div className="p-8">Loading...</div>
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">User Sync Test Page</h1>
      
      <SignedOut>
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
          Please sign in first to test user sync
        </div>
      </SignedOut>

      <SignedIn>
        <div className="space-y-4">
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            ✅ You are signed in as: {user?.emailAddresses[0]?.emailAddress}
          </div>

          <div className="flex space-x-4">
            <button
              onClick={runDebug}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {loading ? 'Loading...' : 'Check User Status'}
            </button>
            
            <button
              onClick={runSync}
              disabled={loading}
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              {loading ? 'Loading...' : 'Sync User to Database'}
            </button>
          </div>

          {debugData && (
            <div className="bg-gray-100 p-4 rounded">
              <h3 className="font-bold mb-2">Debug Information:</h3>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(debugData, null, 2)}
              </pre>
            </div>
          )}

          {syncResult && (
            <div className="bg-blue-100 p-4 rounded">
              <h3 className="font-bold mb-2">Sync Result:</h3>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(syncResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </SignedIn>
    </div>
  )
}